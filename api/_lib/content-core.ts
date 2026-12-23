// Content the dashboard edits and visitors see: legal pages, tracking IDs and case studies.
// Stored in amz_crm.site_content. A missing row means "use the version built into the site".
import { cleanText, HttpError, type Db } from "./db.js";

const MAX_JSON = 3_500_000; // Vercel rejects request bodies over 4.5 MB

/** Tracking IDs end up inside script URLs, so only exact formats are accepted.
 *  Keep in step with TRACKER_ID_PATTERNS in src/services/trackingManager.ts. */
const TRACKER_IDS: Record<string, RegExp> = {
  "ga4": /^G-[A-Z0-9]{4,20}$/,
  "meta-pixel": /^\d{10,20}$/,
  "hotjar": /^\d{4,10}$/,
  "clarity": /^[a-z0-9]{6,20}$/,
  "gtm": /^GTM-[A-Z0-9]{4,12}$/,
  "google-ads": /^AW-\d{6,15}$/,
  "tiktok": /^[A-Z0-9]{10,30}$/,
  "linkedin": /^\d{4,12}$/,
};

function legal(v: any) {
  const html = typeof v?.html === "string" ? cleanText(v.html).trim() : "";
  if (html.length > 200_000) throw new HttpError(400, "This page is too long (limit 200,000 characters).");
  return html ? { html } : null;
}

function trackers(v: any) {
  if (!Array.isArray(v)) throw new HttpError(400, "Invalid tracker list.");
  return v.filter((t) => TRACKER_IDS[t?.id]).map((t) => {
    const trackingId = String(t.trackingId ?? "").trim();
    if (trackingId && !TRACKER_IDS[t.id].test(trackingId)) {
      throw new HttpError(400, `"${trackingId.slice(0, 40)}" isn't a valid ID for ${String(t.name || t.id).slice(0, 60)}.`);
    }
    return { id: t.id, enabled: t.enabled === true, trackingId };
  });
}

const TEXT_FIELDS = ["id", "caseId", "title", "service", "serviceCategory", "client_name", "industry", "channel", "platform",
  "durationMonths", "challenge", "solution", "description", "dataStatus", "imageUrl", "image_url"];
const text = (v: unknown) => cleanText(String(v ?? "").slice(0, 5000));
const pair = (m: any) => ({ label: text(m?.label), value: text(m?.value) });

/** Rebuilds every study with all the fields the pages read, so a bad row can't crash the public site. */
function caseStudies(v: any) {
  if (!Array.isArray(v)) throw new HttpError(400, "Invalid case study list.");
  if (v.length > 1000) throw new HttpError(400, "Publish at most 1000 case studies.");
  return v.map((s, i) => {
    if (!s?.title) throw new HttpError(400, `Case study ${i + 1} has no title.`);
    return {
      ...Object.fromEntries(TEXT_FIELDS.map((k) => [k, text(s[k])])),
      keySuccessFactors: (Array.isArray(s.keySuccessFactors) ? s.keySuccessFactors : []).slice(0, 30).map(text),
      metrics: (Array.isArray(s.metrics) ? s.metrics : []).slice(0, 30).map(pair),
      results: { metric1: pair(s.results?.metric1), metric2: pair(s.results?.metric2), metric3: pair(s.results?.metric3) },
    };
  });
}

const KEYS: Record<string, (v: any) => unknown> = {
  legal_privacy: legal, legal_terms: legal, legal_refund: legal, trackers, case_studies: caseStudies,
};
const checkKey = (key: unknown) => {
  if (typeof key !== "string" || !Object.hasOwn(KEYS, key)) throw new HttpError(400, "Unknown content.");
  return key;
};

let ready = false;
async function tableExists(db: Db) {
  if (!ready) ready = Boolean((await db.q<{ t: string | null }>("SELECT to_regclass('amz_crm.site_content')::text AS t"))[0]?.t);
  return ready;
}

/** Public. `value` is null when nothing was published. */
export async function getContent(db: Db, rawKey: unknown) {
  const key = checkKey(rawKey);
  if (!(await tableExists(db))) return { value: null, updated_at: null };
  const r = (await db.q("SELECT value, updated_at FROM amz_crm.site_content WHERE key = $1", [key]))[0];
  return { value: r?.value ?? null, updated_at: r?.updated_at ?? null };
}

/** Admin only. Saving null removes the published version, which brings back the built-in one. */
export async function saveContent(db: Db, rawKey: unknown, value: unknown) {
  const key = checkKey(rawKey);
  const clean = value == null ? null : KEYS[key](value);
  const json = JSON.stringify(clean);
  if (json.length > MAX_JSON) throw new HttpError(400, "That's too much content to publish at once.");
  if (!(await tableExists(db))) {
    await db.q("CREATE SCHEMA IF NOT EXISTS amz_crm");
    await db.q(`CREATE TABLE IF NOT EXISTS amz_crm.site_content (
      key TEXT PRIMARY KEY, value JSONB NOT NULL, updated_at TIMESTAMPTZ NOT NULL DEFAULT now())`);
  }
  if (clean === null) await db.q("DELETE FROM amz_crm.site_content WHERE key = $1", [key]);
  else {
    await db.q(`INSERT INTO amz_crm.site_content (key, value, updated_at) VALUES ($1, $2::jsonb, now())
                ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`, [key, json]);
  }
  return getContent(db, key);
}
