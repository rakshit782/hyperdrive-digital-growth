import { useEffect, useState, type ReactNode } from "react";
import { Eye, Loader2, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ErrorState, LoadingState, SectionHeader } from "@/components/dashboard/crm/shared";
import { fetchSiteContent, saveSiteContent } from "@/services/siteContent";
import {
  CURRENCIES, REGIONS, amountIn, defaultPricing, formatMoney, planTotal,
  type Currency, type Price, type PricingData, type Region, type ServiceFee,
} from "@/data/pricing";

const copy = (d: PricingData): PricingData => JSON.parse(JSON.stringify(d));

/** Keeps what is being typed ("0.", "") while passing the number, or undefined when empty, to the form. */
function NumField({ value, onChange, ...rest }: { value: number | undefined; onChange: (n: number | undefined) => void; label: string; placeholder?: string; disabled?: boolean; id?: string }) {
  const { label, ...props } = rest;
  const [text, setText] = useState(value == null ? "" : String(value));
  const parsed = text.trim() === "" ? undefined : Number(text);
  useEffect(() => {
    if (value !== parsed) setText(value == null ? "" : String(value));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (
    <Input
      {...props}
      aria-label={label}
      inputMode="decimal"
      value={text}
      className="h-9 tabular-nums"
      onChange={(e) => {
        const next = e.target.value.replace(/[^\d.]/g, "").replace(/(\..*)\./g, "$1");
        setText(next);
        onChange(next === "" || next === "." ? undefined : Number(next));
      }}
    />
  );
}

const Field = ({ label, children }: { label: string; children: ReactNode }) => (
  <label className="block space-y-1.5"><span className="text-xs font-medium text-muted-foreground">{label}</span>{children}</label>
);

function PriceFields({ data, price, currency, name, onChange }: { data: PricingData; price: Price; currency: Currency; name: string; onChange: (p: Price) => void }) {
  const cur = price.percent ? "INR" : currency;
  const set = (key: "price" | "regular", n: number | undefined) => {
    const money = { ...price[key] };
    if (n == null) delete money[cur]; else money[cur] = n;
    onChange({ ...price, [key]: money });
  };
  const auto = (key: "price" | "regular") => {
    const n = cur === "INR" ? null : amountIn(data, { INR: price[key].INR }, cur);
    return n == null ? (key === "regular" ? "None" : "") : `Auto: ${n}`;
  };
  return (
    <div className="grid grid-cols-2 gap-2">
      <Field label={price.percent ? "% of ad spend" : `Price (${cur})`}>
        <NumField label={`${name} price`} value={price.price[cur]} placeholder={auto("price")} onChange={(n) => set("price", n)} />
      </Field>
      <Field label={price.percent ? "Regular %" : "Regular price"}>
        <NumField label={`${name} regular price`} value={price.regular[cur]} placeholder={auto("regular")} onChange={(n) => set("regular", n)} />
      </Field>
    </div>
  );
}

export function PricingSection() {
  const [data, setData] = useState<PricingData>(defaultPricing);
  const [saved, setSaved] = useState("");
  const [published, setPublished] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [currency, setCurrency] = useState<Currency>("INR");

  const show = (value: PricingData | null) => {
    const next = copy(value ?? defaultPricing);
    setData(next);
    setSaved(JSON.stringify(next));
    setPublished(Boolean(value));
  };
  const load = async () => {
    setLoading(true);
    setError("");
    try {
      show((await fetchSiteContent<PricingData>("pricing", true)).value);
    } catch (e: any) {
      setError(e.message || "Couldn't load the pricing page.");
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  /** Applies a change to a copy of the form. */
  const edit = (change: (d: PricingData) => void) => setData((d) => { const next = copy(d); change(next); return next; });
  const dirty = JSON.stringify(data) !== saved;

  const publish = async (value: PricingData | null) => {
    setSaving(true);
    try {
      show((await saveSiteContent<PricingData>("pricing", value)).value);
      toast.success(value ? "The pricing page is updated" : "The pricing page shows the original fees again");
    } catch (e: any) {
      toast.error(e.message || "The pricing page was not saved");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <LoadingState />;
  // No editor without the live prices: saving the originals would replace them.
  if (error) return <ErrorState message={error} onRetry={load} />;

  const sellable = [...data.services, ...data.ads];
  const removeService = (s: ServiceFee) => {
    if (!confirm(`Remove "${s.name || "this service"}" from the pricing page?`)) return;
    edit((d) => {
      d.services = d.services.filter((x) => x.id !== s.id);
      d.plans.forEach((p) => { p.items = p.items.filter((id) => id !== s.id); });
    });
  };
  const addService = () => edit((d) => {
    const empty = (): Price => ({ price: {}, regular: {}, percent: false, note: "" });
    d.services.push({ id: `service-${Date.now()}`, name: "", detail: "", unit: "", group: "one-time", prices: { global: empty(), india: empty() } });
  });

  return (
    <div className="space-y-6 pb-24">
      <SectionHeader
        title="Pricing Page"
        description="Edit the fees, plans and terms on /pricing. The page isn't in the website menu yet, so only people with the link can find it."
        actions={<>
          <Button variant="outline" size="sm" onClick={() => window.open("/pricing", "_blank")}><Eye className="h-4 w-4 mr-1.5" />View page</Button>
          {published && (
            <Button variant="outline" size="sm" disabled={saving} onClick={() => confirm("Remove all your pricing edits and show the original fees?") && publish(null)}>
              Restore original fees
            </Button>
          )}
        </>}
      />

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Exchange rates</CardTitle>
          <CardDescription>Rates don't update by themselves. Change them here and every converted price follows.</CardDescription>
        </CardHeader>
        <CardContent className="grid sm:grid-cols-2 xl:grid-cols-5 gap-4">
          {CURRENCIES.filter((c) => c !== "INR").map((c) => (
            <div key={c} className="grid grid-cols-2 gap-2">
              <Field label={`1 ${c} in ₹`}><NumField label={`${c} rate`} value={data.currencies[c].rate} onChange={(n) => edit((d) => { d.currencies[c].rate = n ?? 0; })} /></Field>
              <Field label="Round to"><NumField label={`${c} rounding`} value={data.currencies[c].step} onChange={(n) => edit((d) => { d.currencies[c].step = n ?? 0; })} /></Field>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="sticky top-0 z-20 rounded-xl border border-border bg-card p-3 flex flex-wrap items-center gap-3 shadow-sm">
        <span className="text-sm font-medium">Edit prices in</span>
        <div className="flex flex-wrap gap-1">
          {CURRENCIES.map((c) => (
            <Button key={c} size="sm" variant={c === currency ? "default" : "outline"} aria-pressed={c === currency} onClick={() => setCurrency(c)}>{c}</Button>
          ))}
        </div>
        <span className="text-sm text-muted-foreground">
          {currency === "INR" ? "Rupee prices are the base for every other currency." : `Leave a box empty to convert from rupees, or type a fixed ${currency} price.`}
        </span>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Plans</CardTitle>
          <CardDescription>A plan's price is the sum of its services, using the lowest ad spend level, minus the discount.</CardDescription>
        </CardHeader>
        <CardContent className="grid lg:grid-cols-2 gap-4">
          {data.plans.map((plan, i) => (
            <div key={plan.id} className="rounded-xl border border-border p-4 space-y-3">
              <div className="grid grid-cols-[1fr_7rem] gap-2">
                <Field label="Plan name"><Input className="h-9" value={plan.name} onChange={(e) => edit((d) => { d.plans[i].name = e.target.value; })} /></Field>
                <Field label="Discount %"><NumField label={`${plan.name} discount`} value={plan.discount} onChange={(n) => edit((d) => { d.plans[i].discount = n ?? 0; })} /></Field>
              </div>
              <Field label="Description"><Input className="h-9" value={plan.description} onChange={(e) => edit((d) => { d.plans[i].description = e.target.value; })} /></Field>
              <fieldset className="space-y-1.5">
                <legend className="text-xs font-medium text-muted-foreground mb-1.5">Included</legend>
                {sellable.filter((s) => !("group" in s) || s.unit === "per quarter" || plan.items.includes(s.id)).map((s) => (
                  <label key={s.id} className="flex items-center gap-2 text-sm">
                    <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={plan.items.includes(s.id)}
                      onChange={(e) => edit((d) => { const p = d.plans[i]; p.items = e.target.checked ? [...p.items, s.id] : p.items.filter((id) => id !== s.id); })} />
                    {s.name}
                  </label>
                ))}
              </fieldset>
              <label className="flex items-center gap-2 text-sm border-t border-border pt-3">
                <input type="checkbox" className="h-4 w-4 accent-blue-600" checked={plan.highlight} onChange={(e) => edit((d) => { d.plans[i].highlight = e.target.checked; })} />
                Highlight this plan
              </label>
              <p className="text-sm text-muted-foreground tabular-nums">
                {REGIONS.map((r) => `${data.regions[r].name}: ${data.currencies[currency].step > 0 && data.currencies[currency].rate > 0 ? formatMoney(planTotal(data, plan, r, currency).pay, currency) : "–"}`).join("  ·  ")}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Ads management</CardTitle>
          <CardDescription>Fees per quarter at each monthly ad spend level.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
          {REGIONS.map((r: Region) => (
            <div key={r} className="space-y-4">
              <h4 className="font-semibold">{data.regions[r].name}</h4>
              <div className="grid lg:grid-cols-3 gap-4">
                {data.regions[r].tiers.map((t, i) => (
                  <Field key={i} label={`Ad spend level ${i + 1}`}><Input className="h-9" value={t} onChange={(e) => edit((d) => { d.regions[r].tiers[i] = e.target.value; })} /></Field>
                ))}
              </div>
              {data.ads.map((ad, a) => (
                <div key={ad.id} className="border-t border-border pt-3">
                  <p className="text-sm font-medium mb-2">{ad.name}</p>
                  <div className="grid lg:grid-cols-3 gap-4">
                    {ad.tiers[r].map((tier, i) => (
                      <PriceFields key={i} data={data} price={tier} currency={currency} name={`${ad.name} ${r} level ${i + 1}`} onChange={(p) => edit((d) => { d.ads[a].tiers[r][i] = p; })} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Single services</CardTitle>
          <CardDescription>The regular price is struck through on the page, and only shows when it's higher than the price.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {data.services.map((s, i) => (
            <div key={s.id} className="rounded-xl border border-border p-4 space-y-3">
              <div className="grid md:grid-cols-[1.4fr_1.6fr_8rem_8rem_auto] gap-2 items-end">
                <Field label="Service"><Input className="h-9" value={s.name} onChange={(e) => edit((d) => { d.services[i].name = e.target.value; })} /></Field>
                <Field label="Detail"><Input className="h-9" value={s.detail} onChange={(e) => edit((d) => { d.services[i].detail = e.target.value; })} /></Field>
                <Field label="Unit"><Input className="h-9" value={s.unit} placeholder="per SKU" onChange={(e) => edit((d) => { d.services[i].unit = e.target.value; })} /></Field>
                <Field label="Type">
                  <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={s.group} onChange={(e) => edit((d) => { d.services[i].group = e.target.value as ServiceFee["group"]; })}>
                    <option value="ongoing">Ongoing</option><option value="one-time">One-time</option>
                  </select>
                </Field>
                <Button variant="ghost" size="icon" className="h-9 w-9 text-destructive" aria-label={`Remove ${s.name}`} onClick={() => removeService(s)}><Trash2 className="h-4 w-4" /></Button>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                {REGIONS.map((r) => (
                  <div key={r} className="space-y-2">
                    <p className="text-sm font-medium">{data.regions[r].name}</p>
                    <PriceFields data={data} price={s.prices[r]} currency={currency} name={`${s.name} ${r}`} onChange={(p) => edit((d) => { d.services[i].prices[r] = p; })} />
                    <Input className="h-9" aria-label={`${s.name} ${r} note`} placeholder="Note (optional)" value={s.prices[r].note} onChange={(e) => edit((d) => { d.services[i].prices[r].note = e.target.value; })} />
                  </div>
                ))}
              </div>
            </div>
          ))}
          <Button variant="outline" onClick={addService}><Plus className="h-4 w-4 mr-1.5" />Add a service</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><CardTitle className="text-lg">Page text</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <Field label="Heading"><Input value={data.heading} onChange={(e) => edit((d) => { d.heading = e.target.value; })} /></Field>
          <Field label="Intro"><Textarea rows={2} value={data.intro} onChange={(e) => edit((d) => { d.intro = e.target.value; })} /></Field>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="Tax note"><Input value={data.taxNote} onChange={(e) => edit((d) => { d.taxNote = e.target.value; })} /></Field>
            <Field label="Currency note (hidden for INR)"><Input value={data.currencyNote} onChange={(e) => edit((d) => { d.currencyNote = e.target.value; })} /></Field>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="pricing-terms" className="text-xs text-muted-foreground">Terms, one per line</Label>
            <Textarea id="pricing-terms" rows={12} value={data.terms.join("\n")} onChange={(e) => edit((d) => { d.terms = e.target.value.split("\n"); })} />
          </div>
        </CardContent>
      </Card>

      <div className="sticky bottom-4 z-20 rounded-xl border border-border bg-card p-3 flex items-center justify-between gap-4 shadow-lg">
        <span className="text-sm text-muted-foreground">{dirty ? "You have changes visitors can't see yet." : published ? "Visitors see these fees." : "Visitors see the original fees."}</span>
        <Button onClick={() => publish(data)} disabled={saving || !dirty}>
          {saving ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Save className="h-4 w-4 mr-2" />}Save and publish
        </Button>
      </div>
    </div>
  );
}
