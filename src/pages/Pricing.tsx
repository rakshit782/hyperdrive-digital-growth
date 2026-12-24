import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import { useSiteContent } from "@/services/siteContent";
import {
  CURRENCIES, REGIONS, defaultPricing, formatMoney, planTotal, priceText,
  type Currency, type Price, type PricingData, type Region, type ServiceFee,
} from "@/data/pricing";

const CURRENCY_NAMES: Record<Currency, string> = {
  USD: "US dollar", EUR: "Euro", GBP: "British pound", INR: "Indian rupee", JPY: "Japanese yen", AED: "UAE dirham",
};
const PARTNER_LINKS = [
  { label: "Amazon SPN profile", href: "https://sellercentral.amazon.in/tsba/provider-details/Account%20Management/cf6d466e-79f6-4269-a2e2-0966397b4657" },
  { label: "Amazon Ads partner profile", href: "https://advertising.amazon.com/partners/directory/details/amzn1.ads1.ma1.dspc6lp65lyixfrwl0focrtxh/AMZ-AD-SCOUT" },
];

const Fee = ({ data, price, currency, suffix }: { data: PricingData; price: Price; currency: Currency; suffix?: string }) => {
  const { now, was } = priceText(data, price, currency);
  return (
    <span className="block tabular-nums">
      {was && (
        <s className="block text-sm text-slate-500">
          <span className="sr-only">Regular price </span>{was}
        </s>
      )}
      <span className="text-lg font-bold text-slate-900 whitespace-nowrap">{now}</span>
      {suffix && <span className="text-sm text-slate-500"> {suffix}</span>}
      {price.note && <span className="block text-sm text-slate-500 mt-0.5">{price.note}</span>}
    </span>
  );
};

const ServiceList = ({ title, services, data, region, currency }: {
  title: string; services: ServiceFee[]; data: PricingData; region: Region; currency: Currency;
}) => services.length === 0 ? null : (
  <div>
    <h3 className="text-xl font-bold text-slate-900 mb-2">{title}</h3>
    <ul className="divide-y divide-slate-200 border-y border-slate-200">
      {services.map((s) => (
        <li key={s.id} className="py-5 flex items-start justify-between gap-6">
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">{s.name}</p>
            {s.detail && <p className="text-sm text-slate-600 mt-1">{s.detail}</p>}
          </div>
          <div className="text-right shrink-0 max-w-[50%]">
            <Fee data={data} price={s.prices[region]} currency={currency} suffix={s.unit} />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

const Pricing = () => {
  const data = useSiteContent<PricingData>("pricing")?.value ?? defaultPricing;
  const [region, setRegion] = useState<Region>("global");
  const [currency, setCurrency] = useState<Currency>("USD");
  const [currencyChosen, setCurrencyChosen] = useState(false);

  const chooseRegion = (r: Region) => {
    setRegion(r);
    if (!currencyChosen) setCurrency(r === "india" ? "INR" : "USD");
  };

  return (
    <>
      {/* noindex until the page is added to the menu; then also take /pricing out of SITEMAP_EXCLUDE */}
      <SEOHead
        title="Pricing: Amazon, Meta and Google Ads Management | AMZ AD SCOUT"
        description="See AMZ AD SCOUT fees for Amazon account management, Amazon Ads, Meta ads, Google and YouTube ads, listings, A+ content and reinstatement."
        canonical="/pricing"
        robots="noindex"
      />
      <Header />
      <main className="bg-slate-50 text-slate-900">
        <section className="pt-16 md:pt-24 pb-10 px-6">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-balance mb-5">{data.heading}</h1>
            <p className="text-lg text-slate-600 leading-relaxed text-balance">{data.intro}</p>
          </div>

          <div className="max-w-7xl mx-auto mt-10 flex flex-col lg:flex-row items-stretch lg:items-end justify-center gap-6 lg:gap-10">
            <fieldset>
              <legend className="text-sm font-semibold text-slate-700 mb-2">Where do you sell?</legend>
              <div className="grid grid-cols-[auto_1fr] sm:inline-grid rounded-xl bg-slate-200/70 p-1">
                {[...REGIONS].reverse().map((r) => (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={region === r}
                    onClick={() => chooseRegion(r)}
                    className={`min-h-11 px-4 rounded-lg text-sm font-semibold transition-colors ${region === r ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                  >
                    {data.regions[r].name}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset>
              <legend className="text-sm font-semibold text-slate-700 mb-2">Show prices in</legend>
              <div className="grid grid-cols-6 sm:inline-grid rounded-xl bg-slate-200/70 p-1">
                {CURRENCIES.map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={currency === c}
                    aria-label={CURRENCY_NAMES[c]}
                    title={CURRENCY_NAMES[c]}
                    onClick={() => { setCurrency(c); setCurrencyChosen(true); }}
                    className={`min-h-11 px-2 sm:px-4 rounded-lg text-sm font-semibold transition-colors ${currency === c ? "bg-white text-slate-900 shadow-sm" : "text-slate-600 hover:text-slate-900"}`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </section>

        <section className="px-6 pb-20" aria-label="Plans">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
              {data.plans.map((plan) => {
                const { lines, total, pay, saving } = planTotal(data, plan, region, currency);
                const dark = plan.highlight;
                return (
                  <div
                    key={plan.id}
                    className={`rounded-3xl p-7 flex flex-col ${dark ? "bg-gradient-to-br from-blue-600 to-indigo-800 text-white" : "bg-white border border-slate-200"}`}
                  >
                    <h2 className="text-xl font-bold">{plan.name}</h2>
                    <p className={`text-sm mt-1.5 xl:min-h-10 ${dark ? "text-blue-100" : "text-slate-600"}`}>{plan.description}</p>
                    <p className="mt-6 tabular-nums">
                      {saving > 0 && (
                        <s className={`block text-base ${dark ? "text-blue-200" : "text-slate-500"}`}>
                          <span className="sr-only">Total before discount </span>{formatMoney(total, currency)}
                        </s>
                      )}
                      <span className="text-3xl font-extrabold tracking-tight">{formatMoney(pay, currency)}</span>
                      <span className={`block text-sm mt-1 ${dark ? "text-blue-100" : "text-slate-500"}`}>per quarter</span>
                    </p>
                    {saving > 0 && (
                      <p className={`mt-3 self-start rounded-lg px-2.5 py-1 text-sm font-semibold ${dark ? "bg-white/15 text-white" : "bg-emerald-50 text-emerald-800"}`}>
                        Save {formatMoney(saving, currency)} ({plan.discount}%)
                      </p>
                    )}
                    <ul className="mt-6 mb-8 space-y-3">
                      {lines.map((l) => (
                        <li key={l.id} className="flex gap-2.5 text-sm">
                          <Check className={`w-4 h-4 mt-0.5 shrink-0 ${dark ? "text-blue-200" : "text-blue-600"}`} aria-hidden="true" />
                          <span>
                            {l.name}
                            <span className={`block tabular-nums ${dark ? "text-blue-200" : "text-slate-500"}`}>{formatMoney(l.amount, currency)}</span>
                          </span>
                        </li>
                      ))}
                    </ul>
                    <Button asChild size="lg" className={`mt-auto w-full rounded-xl ${dark ? "bg-white text-blue-700 hover:bg-blue-50" : "bg-slate-900 text-white hover:bg-slate-800"}`}>
                      <Link to="/contact">Talk to us<span className="sr-only"> about {plan.name}</span><ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" /></Link>
                    </Button>
                  </div>
                );
              })}
            </div>
            <p className="mt-6 text-sm text-slate-600 text-center text-balance">
              Plan prices use the lowest ad spend level for each channel. {data.taxNote} {currency !== "INR" && data.currencyNote}
            </p>
          </div>
        </section>

        {data.ads.length > 0 && (
          <section className="px-6 py-20 bg-white border-y border-slate-200">
            <div className="max-w-5xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-3">Ads management</h2>
              <p className="text-slate-600 mb-8 max-w-2xl">
                The fee is per quarter and depends on how much you spend on that platform each month. Percentages are of ad spend.
              </p>

              <table className="hidden md:table w-full text-left">
                <thead>
                  <tr className="border-b-2 border-slate-900">
                    <th scope="col" className="py-3 pr-4 text-sm font-semibold text-slate-600">Monthly ad spend</th>
                    {data.regions[region].tiers.map((t, i) => <th key={i} scope="col" className="py-3 px-4 text-sm font-semibold">{t}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {data.ads.map((ad) => (
                    <tr key={ad.id} className="border-b border-slate-200 align-bottom">
                      <th scope="row" className="py-5 pr-4 font-semibold">{ad.name}</th>
                      {ad.tiers[region].map((t, i) => <td key={i} className="py-5 px-4"><Fee data={data} price={t} currency={currency} /></td>)}
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="md:hidden space-y-8">
                {data.ads.map((ad) => (
                  <div key={ad.id}>
                    <h3 className="text-lg font-bold mb-1">{ad.name}</h3>
                    <dl className="divide-y divide-slate-200 border-y border-slate-200">
                      {ad.tiers[region].map((t, i) => (
                        <div key={i} className="py-3 flex items-end justify-between gap-4">
                          <dt className="text-sm text-slate-600">{data.regions[region].tiers[i]}</dt>
                          <dd className="text-right"><Fee data={data} price={t} currency={currency} /></dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        <section className="px-6 py-20">
          <div className="max-w-7xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight mb-10">Single services</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-start">
              <ServiceList title="Ongoing" services={data.services.filter((s) => s.group === "ongoing")} {...{ data, region, currency }} />
              <ServiceList title="One-time" services={data.services.filter((s) => s.group === "one-time")} {...{ data, region, currency }} />
            </div>
          </div>
        </section>

        <section className="px-6 py-20 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[1fr_1.6fr] gap-10 lg:gap-16 items-start">
            <div className="rounded-3xl bg-slate-900 text-white p-8">
              <h2 className="text-2xl font-bold mb-3">Not sure which one fits?</h2>
              <p className="text-slate-300 mb-6">Tell us what you sell and where. We will suggest a plan and confirm the price.</p>
              <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-500 text-white rounded-xl">
                <Link to="/contact">Get a free strategy call<ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" /></Link>
              </Button>
              <p className="mt-8 pt-6 border-t border-white/15 text-sm text-slate-300">
                We are an Amazon SPN and Amazon Ads partner. All Amazon services are onboarded through Amazon SPN.
              </p>
              <ul className="mt-4 space-y-2 text-sm">
                {PARTNER_LINKS.map((l) => (
                  <li key={l.href}><a href={l.href} target="_blank" rel="noopener noreferrer" className="text-blue-300 underline underline-offset-4 hover:text-white">{l.label}</a></li>
                ))}
              </ul>
            </div>
            {data.terms.length > 0 && (
              <div>
                <h2 className="text-2xl font-bold mb-4">Terms</h2>
                <ul className="list-disc pl-5 space-y-3 text-slate-600 leading-relaxed">
                  {data.terms.map((t, i) => <li key={i}>{t}</li>)}
                </ul>
              </div>
            )}
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default Pricing;
