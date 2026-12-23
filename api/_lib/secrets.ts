// Resend key storage in site_settings: "enc:v2:<iv hex>:<ciphertext+tag hex>", AES-256-GCM with a key
// derived from JWT_SECRET, so a copy of the database can't be decrypted without the Vercel settings.
// If JWT_SECRET changes, enter the Resend key again in Dashboard > Settings.
// "enc:v1:" values used a fixed phrase from this (public) file. They are still read, and
// readResendKey() replaces them.
import { createCipheriv, createDecipheriv, createHash, hkdfSync, randomBytes } from "node:crypto";
import type { Db } from "./db.js";

const V1 = "enc:v1:";
const V2 = "enc:v2:";

function keyFor(prefix: string): Buffer {
  if (prefix === V1) return createHash("sha256").update("amz_secure_credentials_v1_site_settings_vault").digest();
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not set in the Vercel project.");
  return Buffer.from(hkdfSync("sha256", secret, "", "amz-site-settings-v2", 32));
}

export function decryptSecret(v: string | null | undefined): string | null {
  if (!v) return null;
  const prefix = [V1, V2].find((p) => v.startsWith(p));
  if (!prefix) return v;
  try {
    const [ivHex, dataHex] = v.slice(prefix.length).split(":");
    const data = Buffer.from(dataHex, "hex");
    const d = createDecipheriv("aes-256-gcm", keyFor(prefix), Buffer.from(ivHex, "hex"));
    d.setAuthTag(data.subarray(data.length - 16));
    return Buffer.concat([d.update(data.subarray(0, data.length - 16)), d.final()]).toString("utf8");
  } catch {
    console.warn("The stored Resend key can't be decrypted. Enter it again in Dashboard > Settings.");
    return null;
  }
}

export function encryptSecret(plain: string): string {
  if (!plain || plain.startsWith(V1) || plain.startsWith(V2)) return plain;
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", keyFor(V2), iv);
  const out = Buffer.concat([c.update(plain, "utf8"), c.final(), c.getAuthTag()]);
  return `${V2}${iv.toString("hex")}:${out.toString("hex")}`;
}

/** Decrypt the stored key, and re-encrypt it if it is still in the old format or in plain text.
 *  Production only: a preview deployment may have another JWT_SECRET, and production couldn't read the result. */
export async function readResendKey(db: Db, stored: string | null | undefined): Promise<string | null> {
  const key = decryptSecret(stored);
  if (key && stored && !stored.startsWith(V2) && process.env.VERCEL_ENV === "production") {
    try {
      await db.q("UPDATE public.site_settings SET resend_api_key = $1 WHERE id = 1 AND resend_api_key = $2", [encryptSecret(key), stored]);
    } catch (e) {
      console.warn("Resend key not re-encrypted:", String(e));
    }
  }
  return key;
}

export const maskKey = (k: string | null) => (k && k.length > 8 ? `${k.slice(0, 5)}...${k.slice(-4)}` : k);

export const escapeHtml = (v: unknown) =>
  String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!));

/** Sender for all emails. amzadscout.com is verified in Resend, so any address on it can send to anyone.
 *  RESEND_FROM in Vercel overrides it (must also be on a verified domain; onboarding@resend.dev only
 *  delivers to the Resend account owner). */
export const resendFrom = () => (process.env.RESEND_FROM || "").trim() || "AMZ Ad Scout Leads <leads@amzadscout.com>";

export async function sendResend(key: string, to: string[], subject: string, html: string, doFetch: typeof fetch = fetch) {
  let res: Response;
  try {
    res = await doFetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: resendFrom(), to, subject, html }),
    });
  } catch (e) {
    throw new Error(`Resend could not be reached: ${String(e)}`);
  }
  if (!res.ok) {
    const d: any = await res.json().catch(() => ({}));
    // Prefixed "Resend" so admin-core passes the real reason (unverified domain, test-sender limits, bad key) to the dashboard.
    throw new Error(`Resend (${res.status}): ${d.message || d.error || "request failed"} [sender: ${resendFrom()}]`);
  }
}
