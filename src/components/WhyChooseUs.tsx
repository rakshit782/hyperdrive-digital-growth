import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Calculator, FileText, Link2, Megaphone, ShieldCheck, Store } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Offering {
  title: string;
  description: string;
  icon: React.ElementType;
}

const offerings: Offering[] = [
  {
    title: "Ads planned as one budget",
    description:
      "Amazon, Walmart, Google and Meta campaigns sit with the same team, so money can move to the channel that is selling.",
    icon: Megaphone,
  },
  {
    title: "Decisions made on margin",
    description:
      "We look at what each SKU earns after ad spend, not just at sales. Products that lose money get fixed or paused before they get more budget.",
    icon: Calculator,
  },
  {
    title: "Listings that earn the click",
    description:
      "Titles, bullets, images and A+ Content are written around the searches your ads already show are converting.",
    icon: FileText,
  },
  {
    title: "A catalog that stays live",
    description:
      "We sort out variations, suppressed listings and account health issues, so your best sellers stay available to buy.",
    icon: ShieldCheck,
  },
  {
    title: "A store of your own",
    description:
      "We design and build Shopify and WordPress stores, so your brand can also sell outside the marketplaces.",
    icon: Store,
  },
  {
    title: "Systems that talk to each other",
    description:
      "Inventory, pricing and orders sync between Amazon, Walmart and Shopify, which means less copying between spreadsheets.",
    icon: Link2,
  },
];

const WhyChooseUs: React.FC = () => {
  return (
    <section className="py-24 bg-slate-50/70 border-y border-slate-200/60">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-5">
          <div className="lg:sticky lg:top-52">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-slate-900 tracking-tight mb-5">
              What AMZ AD SCOUT brings to you
            </h2>
            <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-8 max-w-xl">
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

        <ul className="lg:col-span-7 divide-y divide-slate-200 border-y border-slate-200">
          {offerings.map(({ title, description, icon: Icon }) => (
            <li key={title} className="flex items-start gap-5 py-6 sm:py-7">
              <Icon className="w-6 h-6 mt-1 text-blue-600 shrink-0" aria-hidden="true" />
              <div>
                <h3 className="text-lg sm:text-xl font-semibold text-slate-900 mb-1.5">{title}</h3>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{description}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default WhyChooseUs;
