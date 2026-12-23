import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, FileText, Link2, ShieldCheck, Store, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";

const channels = ["Amazon Ads", "Walmart Ads", "Google Ads", "Meta Ads"];

/** One budget feeding four channels. The curves end at the middle of each channel row. */
const BudgetFlow = () => (
  <div className="relative mt-10 grid grid-cols-[minmax(0,5fr)_minmax(0,3fr)_minmax(0,7fr)] items-center">
    <div className="rounded-2xl bg-white px-3 py-6 sm:py-8 text-center shadow-xl shadow-blue-950/30">
      <Wallet className="w-7 h-7 mx-auto mb-2 text-blue-600" aria-hidden="true" />
      <p className="text-sm sm:text-base font-bold text-slate-900 leading-tight">Your ad budget</p>
    </div>
    <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true">
      {[12.5, 37.5, 62.5, 87.5].map((y) => (
        <path
          key={y}
          d={`M0 50 C 55 50, 45 ${y}, 100 ${y}`}
          stroke="white"
          strokeOpacity="0.7"
          strokeWidth="2"
          strokeDasharray="6 6"
          vectorEffect="non-scaling-stroke"
          className="motion-safe:animate-[line-flow_1.6s_linear_infinite]"
        />
      ))}
    </svg>
    <ul className="grid grid-rows-4">
      {channels.map((name) => (
        <li key={name} className="py-1.5">
          <span className="flex items-center h-12 rounded-xl bg-white/15 border border-white/25 px-4 text-sm sm:text-base font-semibold text-white">
            {name}
          </span>
        </li>
      ))}
    </ul>
  </div>
);

/** A selling price with each cost taken off. Widths only explain the idea: no figures, because this is not client data. */
const marginSteps = [
  { label: "Selling price", from: 0, to: 100, bar: "bg-slate-800" },
  { label: "Product cost", from: 68, to: 100, bar: "bg-slate-300" },
  { label: "Marketplace fees", from: 46, to: 68, bar: "bg-slate-300" },
  { label: "Ad spend", from: 30, to: 46, bar: "bg-slate-300" },
];

const MarginSteps = () => (
  <div className="mt-10">
    <ul className="space-y-3">
      {marginSteps.map(({ label, from, to, bar }) => (
        <li key={label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3">
          <span className="text-sm sm:text-base text-slate-600">{label}</span>
          <span className="relative h-8 rounded-lg bg-slate-100" aria-hidden="true">
            <span className={`absolute inset-y-0 rounded-lg ${bar}`} style={{ left: `${from}%`, width: `${to - from}%` }} />
          </span>
        </li>
      ))}
      <li className="grid grid-cols-[8.5rem_minmax(0,1fr)] items-center gap-3 border-t border-slate-200 pt-4">
        <span className="text-sm sm:text-base font-bold text-blue-700">What you keep</span>
        <span className="relative h-12" aria-hidden="true">
          <span className="absolute inset-y-0 left-0 w-[30%] rounded-lg bg-blue-600" />
        </span>
      </li>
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
        <div className="max-w-3xl mx-auto text-center mb-12 md:mb-14">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight text-balance mb-5">
            What AMZ AD SCOUT brings to you
          </h2>
          <p className="text-base sm:text-lg text-slate-600 leading-relaxed max-w-2xl mx-auto mb-7">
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-800 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white tracking-tight mb-3">Ads planned as one budget</h3>
              <p className="text-base text-blue-100 leading-relaxed max-w-lg">
                The same team runs all your campaigns, so money can move to the channel that is selling.
              </p>
            </div>
            <BudgetFlow />
          </div>

          <div className="rounded-3xl bg-white border border-slate-200 p-6 sm:p-10 flex flex-col justify-between">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight mb-3">Decisions made on margin</h3>
              <p className="text-base text-slate-600 leading-relaxed max-w-lg">
                We look at what each SKU earns after ad spend. Products that lose money get fixed or paused first.
              </p>
            </div>
            <MarginSteps />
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
