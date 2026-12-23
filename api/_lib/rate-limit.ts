// Request limits shared by all function instances, counted in amz_crm.rate_limits.
// If the counter itself fails, requests are allowed: a broken limiter must never block a lead or a login.
import { createHash } from "node:crypto";
import type { Db } from "./db.js";

export interface Limit { max: number; seconds: number }

export const LIMITS = {
  loginIp: { max: 10, seconds: 15 * 60 },
  // Across all IPs. High on purpose, so a stranger can't easily lock the real user out.
  loginAccount: { max: 100, seconds: 60 * 60 },
  lead: { max: 10, seconds: 10 * 60 },
  newsletter: { max: 10, seconds: 10 * 60 },
  visitorLog: { max: 100, seconds: 10 * 60 },
  securityLog: { max: 30, seconds: 10 * 60 },
} satisfies Record<string, Limit>;

let ready = false;
async function ensureTable(db: Db) {
  if (ready) return;
  if (!(await db.q<{ t: string | null }>("SELECT to_regclass('amz_crm.rate_limits')::text AS t"))[0]?.t) {
    await db.q("CREATE SCHEMA IF NOT EXISTS amz_crm");
    await db.q(`CREATE TABLE IF NOT EXISTS amz_crm.rate_limits (
      key TEXT PRIMARY KEY, hits INT NOT NULL, expires_at TIMESTAMPTZ NOT NULL)`);
  }
  ready = true;
}

/** Keys are hashed so the table holds no IP addresses or emails. */
const keyFor = (name: string, id: string) => `${name}:${createHash("sha256").update(id).digest("hex").slice(0, 32)}`;

/** Count one request. Returns false once `id` has used up its limit. */
export async function allow(db: Db, name: keyof typeof LIMITS, id: string | undefined): Promise<boolean> {
  if (!id) return true;
  const { max, seconds } = LIMITS[name];
  try {
    await ensureTable(db);
    const rows = await db.q<{ hits: number }>(
      `INSERT INTO amz_crm.rate_limits AS r (key, hits, expires_at) VALUES ($1, 1, now() + make_interval(secs => $2))
       ON CONFLICT (key) DO UPDATE SET
         hits = CASE WHEN r.expires_at <= now() THEN 1 ELSE r.hits + 1 END,
         expires_at = CASE WHEN r.expires_at <= now() THEN EXCLUDED.expires_at ELSE r.expires_at END
       RETURNING hits`, [keyFor(name, id), seconds]);
    if (Math.random() < 0.01) await db.q("DELETE FROM amz_crm.rate_limits WHERE expires_at < now()");
    return Number(rows[0]?.hits ?? 0) <= max;
  } catch (e) {
    console.warn("rate limit skipped:", String(e));
    return true;
  }
}

/** Forget earlier attempts, e.g. after a successful sign-in. */
export async function clearLimit(db: Db, name: keyof typeof LIMITS, id: string | undefined) {
  if (!id) return;
  try { await db.q("DELETE FROM amz_crm.rate_limits WHERE key = $1", [keyFor(name, id)]); }
  catch (e) { console.warn("rate limit not cleared:", String(e)); }
}
