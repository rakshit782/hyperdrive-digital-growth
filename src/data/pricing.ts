// The agency fee card. INR is the base price; other currencies are converted with the rates below
// unless a price has its own figure for that currency. Everything here can be edited in the dashboard
// (Pricing Page), which stores a copy as site content "pricing" (checked in api/_lib/content-core.ts).

export const CURRENCIES = ["USD", "EUR", "GBP", "INR", "JPY", "AED"] as const;
export type Currency = (typeof CURRENCIES)[number];
export type Money = Partial<Record<Currency, number>>;
export const REGIONS = ["global", "india"] as const;
export type Region = (typeof REGIONS)[number];

export interface Price {
  price: Money;
  /** Usual price, struck through. Only shown when it is higher than `price`. */
  regular: Money;
  /** The figures are a percentage of ad spend, the same in every currency. */
  percent: boolean;
  note: string;
}
export interface ServiceFee { id: string; name: string; detail: string; unit: string; group: "ongoing" | "one-time"; prices: Record<Region, Price> }
export interface AdFee { id: string; name: string; tiers: Record<Region, Price[]> }
export interface Plan { id: string; name: string; description: string; items: string[]; discount: number; highlight: boolean }
export interface PricingData {
  heading: string;
  intro: string;
  taxNote: string;
  currencyNote: string;
  /** `rate`: how many rupees one unit costs. `step`: converted prices are rounded to a multiple of this. */
  currencies: Record<Currency, { rate: number; step: number }>;
  regions: Record<Region, { name: string; tiers: string[] }>;
  services: ServiceFee[];
  ads: AdFee[];
  plans: Plan[];
  terms: string[];
}

const p = (price: number, regular?: number, note = ""): Price =>
  ({ price: { INR: price }, regular: regular ? { INR: regular } : {}, percent: false, note });
const share = (price: number, regular: number): Price =>
  ({ price: { INR: price }, regular: { INR: regular }, percent: true, note: "" });

export const defaultPricing: PricingData = {
  heading: "Clear fees for every channel",
  intro: "Choose a plan, or pick single services. Ad spend is separate, and you pay it directly to each platform.",
  taxNote: "All fees exclude 18% GST.",
  currencyNote: "Our fees are set in Indian rupees. Prices in other currencies are converted and rounded.",
  // Market rates on 24 December 2026
  currencies: {
    USD: { rate: 92.86, step: 1 },
    EUR: { rate: 99.25, step: 1 },
    GBP: { rate: 118.61, step: 1 },
    INR: { rate: 1, step: 1 },
    JPY: { rate: 0.5738, step: 100 },
    AED: { rate: 25.29, step: 5 },
  },
  regions: {
    global: { name: "USA and other marketplaces", tiers: ["Below $5,000", "$5,000–10,000", "Above $10,000"] },
    india: { name: "India", tiers: ["Below ₹3 lakh", "₹3–7.5 lakh", "Above ₹7.5 lakh"] },
  },
  services: [
    { id: "account-management", name: "Amazon account management", detail: "", unit: "per quarter", group: "ongoing", prices: { global: p(45000, 60000), india: p(30000, 45000) } },
    { id: "website-management", name: "Website management", detail: "Add-on", unit: "per quarter", group: "ongoing", prices: { global: p(30000, 45000), india: p(30000, 45000) } },
    { id: "creator-connect", name: "Creator connect", detail: "", unit: "per month", group: "ongoing", prices: { global: p(25000), india: p(25000) } },
    { id: "dsp", name: "Amazon DSP or DVA+", detail: "", unit: "per month", group: "ongoing", prices: { global: p(95000, undefined, "Minimum ad spend $3,000 a month"), india: p(80000, undefined, "Minimum ad spend ₹2,00,000 a month") } },
    { id: "listing-fixes", name: "Listing fixes", detail: "Titles, bullets, backend and claims check. Up to 3 variants included.", unit: "per SKU", group: "one-time", prices: { global: p(3500, 5000), india: p(2000, 3500) } },
    { id: "listing-images", name: "Listing images", detail: "7 images", unit: "per SKU", group: "one-time", prices: { global: p(10000, 15000), india: p(10000, 15000) } },
    { id: "a-plus", name: "A+ content", detail: "", unit: "each", group: "one-time", prices: { global: p(20000), india: p(10000, 16000) } },
    { id: "premium-a-plus", name: "Premium A+ content", detail: "", unit: "each", group: "one-time", prices: { global: p(25000, 40000), india: p(17000, 25000) } },
    { id: "brand-store", name: "Brand Store", detail: "New or redesign. 6 pages including the homepage.", unit: "per store", group: "one-time", prices: { global: p(30000), india: p(15000) } },
    { id: "listing-reinstatement", name: "Listing suspension and reinstatement", detail: "", unit: "per listing", group: "one-time", prices: { global: p(17500), india: p(10000) } },
    { id: "account-reinstatement", name: "Account suspension and reinstatement", detail: "Appeal and plan of action", unit: "per account", group: "one-time", prices: { global: p(175000, 200000), india: p(90000, 125000) } },
  ],
  ads: [
    { id: "amazon-ads", name: "Amazon Ads", tiers: { global: [p(135000, 150000), p(150000, 180000), share(7, 10)], india: [p(90000, 135000), p(135000, 150000), share(7, 10)] } },
    { id: "meta-ads", name: "Meta ads", tiers: { global: [p(105000, 150000), p(150000, 180000), share(7, 10)], india: [p(75000, 90000), p(120000, 145000), share(7, 10)] } },
    { id: "google-ads", name: "Google and YouTube ads", tiers: { global: [p(75000, 90000), p(105000), share(7, 10)], india: [p(60000, 135000), p(120000, 145000), share(7, 10)] } },
  ],
  plans: [
    { id: "amazon", name: "Amazon only", description: "Your Amazon account and ads, managed together.", items: ["account-management", "amazon-ads"], discount: 5, highlight: false },
    { id: "meta", name: "Meta only", description: "Facebook and Instagram ads.", items: ["meta-ads"], discount: 5, highlight: false },
    { id: "google", name: "Google and YouTube", description: "Search, Shopping and video ads.", items: ["google-ads"], discount: 5, highlight: false },
    { id: "all-in-one", name: "All-in-one", description: "Every channel, run as one budget.", items: ["account-management", "amazon-ads", "meta-ads", "google-ads"], discount: 10, highlight: true },
  ],
  terms: [
    "Fees are billed quarterly in advance. Fees for a new marketplace start in the quarter its listings go live.",
    "One-time services, add-ons and Amazon DSP are not in any plan total and are quoted per account.",
    "Each Amazon account or marketplace is priced separately. Marketplaces outside India, such as the USA, UAE or UK, are charged at the USA rates, including one-time services.",
    "The client pays platform and third-party charges directly. These include ad spend, Amazon programme fees such as Vine, freight, customs duty and broker fees, product testing, trademark costs and warehouse partners.",
    "Creator fees and product samples are billed at cost.",
    "The client supplies images and video unless the listing image or A+ services are taken.",
    "Reinstatement fees cover the investigation, appeal and plan of action. The final decision rests with Amazon, so reinstatement cannot be guaranteed.",
    "All fees are non-refundable and exclude 18% GST.",
  ],
};

const roundTo = (n: number, step: number) => Math.round(n / step) * step;

/** The figure for one currency: its own price if set, otherwise converted from rupees. */
export function amountIn(data: PricingData, money: Money, currency: Currency): number | null {
  const own = money[currency];
  if (own != null) return own;
  if (money.INR == null) return null;
  const { rate, step } = data.currencies[currency];
  return money.INR > 0 ? Math.max(step, roundTo(money.INR / rate, step)) : 0;
}

export function formatMoney(amount: number, currency: Currency): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency", currency, currencyDisplay: "narrowSymbol", minimumFractionDigits: 0, maximumFractionDigits: 2,
  }).format(amount);
}

export function priceText(data: PricingData, price: Price, currency: Currency): { now: string; was: string | null } {
  const now = price.percent ? price.price.INR ?? 0 : amountIn(data, price.price, currency) ?? 0;
  const was = price.percent ? price.regular.INR ?? null : amountIn(data, price.regular, currency);
  const show = (n: number) => (price.percent ? `${n}%` : formatMoney(n, currency));
  return { now: show(now), was: was != null && was > now ? show(was) : null };
}

/** Adds up the plan's items (first ad-spend tier) in the chosen currency and takes off the discount. */
export function planTotal(data: PricingData, plan: Plan, region: Region, currency: Currency) {
  const lines = plan.items.flatMap((id) => {
    const service = data.services.find((s) => s.id === id);
    const ad = data.ads.find((a) => a.id === id);
    const price = service?.prices[region] ?? ad?.tiers[region][0];
    if (!price || price.percent) return [];
    return [{ id, name: (service ?? ad)!.name, amount: amountIn(data, price.price, currency) ?? 0 }];
  });
  const total = lines.reduce((sum, l) => sum + l.amount, 0);
  const pay = roundTo(total * (1 - plan.discount / 100), data.currencies[currency].step);
  return { lines, total, pay, saving: total - pay };
}
