// Content the dashboard edits and visitors see: legal pages, tracking IDs, case studies and pricing.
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

const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AED"];
const REGIONS = ["global", "india"];
const line = (v: unknown, max = 300) => cleanText(String(v ?? "")).trim().slice(0, max);
const list = (v: any, name: string, max: number): any[] => {
  if (!Array.isArray(v)) throw new HttpError(400, `Invalid ${name}.`);
  if (v.length > max) throw new HttpError(400, `Use at most ${max} ${name}.`);
  return v;
};
const byRegion = <T>(fn: (region: string) => T) => Object.fromEntries(REGIONS.map((r) => [r, fn(r)]));

function money(v: any, where: string) {
  const out: Record<string, number> = {};
  for (const c of CURRENCIES) {
    if (v?.[c] == null || v[c] === "") continue;
    const n = Number(v[c]);
    if (!Number.isFinite(n) || n < 0 || n > 1e10) throw new HttpError(400, `${where}: enter a valid ${c} price.`);
    out[c] = Math.round(n * 100) / 100;
  }
  return out;
}

function price(v: any, where: string) {
  const now = money(v?.price, where);
  if (now.INR == null) throw new HttpError(400, `${where}: enter the INR price.`);
  if (v?.percent === true && now.INR > 100) throw new HttpError(400, `${where}: a percentage can't be over 100.`);
  return { price: now, regular: money(v?.regular, where), percent: v?.percent === true, note: line(v?.note) };
}

/** Rebuilds the whole fee card in the shape src/data/pricing.ts describes, so the public page can rely on it. */
function pricing(v: any) {
  const ids = new Set<string>();
  const named = (x: any, kind: string) => {
    const id = line(x?.id, 60), name = line(x?.name, 120);
    if (!name) throw new HttpError(400, `Every ${kind} needs a name.`);
    if (!id || ids.has(id)) throw new HttpError(400, `${name}: this ${kind} is listed twice.`);
    ids.add(id);
    return { id, name };
  };
  const services = list(v?.services, "services", 60).map((s) => {
    const n = named(s, "service");
    return { ...n, detail: line(s.detail), unit: line(s.unit, 60), group: s.group === "ongoing" ? "ongoing" : "one-time",
      prices: byRegion((r) => price(s.prices?.[r], `${n.name} (${r === "india" ? "India" : "USA and others"})`)) };
  });
  const ads = list(v.ads, "ad channels", 20).map((a) => {
    const n = named(a, "ad channel");
    return { ...n, tiers: byRegion((r) => [0, 1, 2].map((i) => price(a.tiers?.[r]?.[i], `${n.name} (${r === "india" ? "India" : "USA and others"}, level ${i + 1})`))) };
  });
  const sellable = new Set(ids);
  const plans = list(v.plans, "plans", 8).map((x) => {
    const n = named({ ...x, id: `plan:${line(x?.id, 50)}` }, "plan");
    const discount = Number(x.discount);
    if (!(discount >= 0 && discount <= 100)) throw new HttpError(400, `${n.name}: the discount must be between 0 and 100%.`);
    const items = [...new Set(list(x.items, "plan services", 80).map(String))].filter((id) => sellable.has(id));
    if (!items.length) throw new HttpError(400, `${n.name}: choose at least one service.`);
    return { ...n, id: line(x.id, 50), description: line(x.description), items, discount, highlight: x.highlight === true };
  });
  const currencies = Object.fromEntries(CURRENCIES.map((c) => {
    const rate = c === "INR" ? 1 : Number(v.currencies?.[c]?.rate), step = Number(v.currencies?.[c]?.step);
    if (!(rate > 0 && rate < 1e6)) throw new HttpError(400, `Enter a valid exchange rate for ${c}.`);
    if (!(step >= 0.01 && step <= 1e6)) throw new HttpError(400, `Enter a valid rounding amount for ${c}.`);
    return [c, { rate, step }];
  }));
  const heading = line(v.heading, 150);
  if (!heading) throw new HttpError(400, "The page needs a heading.");
  return {
    heading, intro: line(v.intro, 600), taxNote: line(v.taxNote), currencyNote: line(v.currencyNote), currencies,
    regions: byRegion((r) => {
      const name = line(v.regions?.[r]?.name, 60);
      if (!name) throw new HttpError(400, "Both regions need a name.");
      return { name, tiers: [0, 1, 2].map((i) => line(v.regions[r].tiers?.[i], 60)) };
    }),
    services, ads, plans,
    terms: list(v.terms, "terms", 40).map((t) => line(t, 1000)).filter(Boolean),
  };
}

const KEYS: Record<string, (v: any) => unknown> = {
  legal_privacy: legal, legal_terms: legal, legal_refund: legal, trackers, case_studies: caseStudies, pricing,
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
