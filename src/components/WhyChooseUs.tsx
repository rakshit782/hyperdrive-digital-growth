import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Link2, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

/** `size` sets how wide a part is drawn. The bars explain an idea and are not client data, so no figures are shown. */
interface Part {
  label: string;
  size: number;
  color: string;
}

const budgetParts: Part[] = [
  { label: "Amazon", size: 40, color: "bg-orange-400" },
  { label: "Walmart", size: 22, color: "bg-yellow-300" },
  { label: "Google", size: 20, color: "bg-emerald-400" },
  { label: "Meta", size: 18, color: "bg-sky-400" },
];

const priceParts: Part[] = [
  { label: "Product cost", size: 32, color: "bg-slate-300" },
  { label: "Marketplace fees", size: 24, color: "bg-slate-400" },
  { label: "Ad spend", size: 18, color: "bg-slate-500" },
  { label: "What you keep", size: 26, color: "bg-blue-600" },
];

const SplitBar = ({ caption, parts, dark = false }: { caption: string; parts: Part[]; dark?: boolean }) => (
  <div className="mt-10">
    <p className={`text-sm font-medium mb-3 ${dark ? "text-slate-300" : "text-slate-500"}`}>{caption}</p>
    <div className="flex gap-1 h-14 sm:h-16" aria-hidden="true">
      {parts.map((p) => (
        <div key={p.label} className={`${p.color} first:rounded-l-xl last:rounded-r-xl`} style={{ width: `${p.size}%` }} />
      ))}
    </div>
    <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
      {parts.map((p) => (
        <li key={p.label} className={`flex items-center gap-2 text-sm ${dark ? "text-slate-200" : "text-slate-700"}`}>
          <span className={`w-2.5 h-2.5 rounded-sm ${p.color}`} aria-hidden="true" />
          {p.label}
        </li>
      ))}
    </ul>
  </div>
);

const services = [
  {
    title: "Listings that earn the click",
    description: "Titles, images and A+ Content built around the searches that already convert in your ads.",
    href: "/services/listing-optimization",
    icon: FileText,
    tint: "bg-orange-100 text-orange-700",
  },
  {
    title: "A catalog that stays live",
    description: "We fix variations, suppressed listings and account health issues, so best sellers stay on sale.",
    href: "/services/product-cataloging",
    icon: ShieldCheck,
    tint: "bg-emerald-100 text-emerald-700",
  },
  {
    title: "A store of your own",
    description: "Shopify and WordPress stores, so your brand can also sell outside the marketplaces.",
    href: "/services/website-development",
    icon: Store,
    tint: "bg-sky-100 text-sky-700",
  },
  {
    title: "Systems that stay in sync",
    description: "Inventory, pricing and orders update together across Amazon, Walmart and Shopify.",
    href: "/services/shopify-integration",
    icon: Link2,
    tint: "bg-blue-100 text-blue-700",
  },
];

const WhyChooseUs: React.FC = () => {
  return (
    <section className="py-20 md:py-24 bg-slate-50 border-y border-slate-200/60">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 lg:items-end gap-6 lg:gap-5 mb-12">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight text-balance">
            What AMZ AD SCOUT brings to you
          </h2>
          <div className="lg:pl-10">
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-5">
              Ads, listings, catalog and store all affect each other. We run them together, so you have one team to call
              and one plan to follow.
            </p>
            <Button asChild size="lg" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl px-7">
              <Link to="/contact">
                Get a free strategy call
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-slate-900 p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">Ads planned as one budget</h3>
              <p className="text-base text-slate-300 leading-relaxed max-w-lg">
                The same team runs all your campaigns, so money can move to the channel that is selling.
              </p>
            </div>
            <SplitBar caption="Your ad budget" parts={budgetParts} dark />
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-7 sm:p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">Decisions made on margin</h3>
              <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                We look at what each SKU earns after ad spend. Products that lose money get fixed or paused first.
              </p>
            </div>
            <SplitBar caption="Your selling price" parts={priceParts} />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mt-5">
          {services.map(({ title, description, href, icon: Icon, tint }) => (
            <Link
              key={title}
              to={href}
              className="group rounded-3xl bg-white border border-slate-200 p-6 sm:p-7 flex flex-col hover:border-blue-300 hover:shadow-lg transition-[border-color,box-shadow] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <span className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-6 ${tint}`}>
                <Icon className="w-6 h-6" aria-hidden="true" />
              </span>
              <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
              <p className="text-sm text-slate-600 leading-relaxed mb-6">{description}</p>
              <span className="mt-auto inline-flex items-center text-sm font-semibold text-blue-600">
                See the service
                <ArrowRight className="ml-1.5 h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
};

export default WhyChooseUs;
