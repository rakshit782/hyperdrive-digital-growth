import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SEOHead from "@/components/SEOHead";
import { Button } from "@/components/ui/button";
import {
  Shield,
  Target,
  Users,
  Award,
  CheckCircle2,
  Star,
  ArrowRight,
  TrendingUp,
  Zap,
  BarChart3,
  Layers,
  ArrowUpRight,
  Check,
  Compass,
} from "lucide-react";

const About = () => {
  const currentYear = new Date().getFullYear();
  const yearsExperience = `${Math.max(10, currentYear - 2016)}+`;

  const aboutData = {
    heroTitle: "We help brands sell more on marketplaces, and keep more of it",
    heroSubtitle: "900+ Global Sellers & Brands",
    heroDescription: `AMZ AD SCOUT runs advertising, listings, catalogs and stores for e-commerce brands. We have spent ${yearsExperience} years working on Amazon, and today we also cover Walmart Connect, Meta, Google and Shopify.`,
    missionText: "To make advertising pay for itself. We want every brand we work with to know what it spends, what it earns on each product, and what we plan to do next.",
    visionText: "To be the team brands call first when they want to sell on a new channel or in a new country, because the last launch went well.",
  };

  const stats = [
    { value: "900+", label: "Brands & Sellers Scaled", change: "Across 14 Marketplaces", icon: Users },
    { value: "$50M+", label: "Ad Spend Managed", change: "With Strict P&L Control", icon: BarChart3 },
    { value: "4.8x", label: "Average ROAS", change: "Top-Tier Account Average", icon: TrendingUp },
    { value: yearsExperience, label: "Years Experience", change: "Since 2016", icon: Award }
  ];

  const pillars = [
    {
      icon: Shield,
      title: "You see what we see",
      description: "Reports cover profit per SKU, TACoS and net margin. When a month goes badly, the report says so and says why.",
    },
    {
      icon: Target,
      title: "Ads for every stage of the sale",
      description: "Sponsored Products bring in ready buyers, video introduces the brand, and Amazon DSP brings back shoppers who left without buying.",
    },
    {
      icon: Layers,
      title: "Ads and listings improve together",
      description: "A better listing makes every click worth more. The people working on your copy, A+ Content and catalog talk to the people running your ads.",
    },
    {
      icon: Zap,
      title: "Rules do the routine work",
      description: "Automated rules adjust bids and spread the budget across the day, so it isn't used up during hours when few people buy.",
    },
  ];

  const milestones = [
    {
      year: "2016",
      title: "Founded with Single Mission",
      description: "Started as a dedicated Amazon PPC consultancy helping early-stage brand owners cut through algorithm shifts and rising CPCs."
    },
    {
      year: "2019",
      title: "Amazon Ads Verified Partner",
      description: "Earned official partner standing, managing enterprise catalogs and deploying custom bidding technology."
    },
    {
      year: "2021",
      title: "Multi-Marketplace Expansion",
      description: "Expanded capabilities to Walmart Connect, Meta Ads, and Shopify DTC integration for omnichannel dominance."
    },
    {
      year: "2024+",
      title: "900+ Brands & Global Reach",
      description: "Managing international accounts across US, UK, EU, CA, AU, and UAE with continuous profit optimization systems."
    }
  ];

  const processSteps = [
    {
      step: "01",
      title: "Look at the account",
      desc: "We go through search terms, keywords, listings and SKU margins to find wasted spend and missed sales."
    },
    {
      step: "02",
      title: "Agree on the plan",
      desc: "Together we set a target TACoS, a budget for each product group, and dates for seasonal pushes and stock."
    },
    {
      step: "03",
      title: "Rebuild the campaigns",
      desc: "Search terms that sell get their own campaigns. Search terms that only cost money are blocked."
    },
    {
      step: "04",
      title: "Review every week",
      desc: "We adjust bids, placements and ad schedules, then add new channels when the numbers support it."
    }
  ];

  const marketplaceExpertise = [
    { name: "Amazon", detail: "Sponsored Products, Sponsored Brands Video, Sponsored Display and DSP across 10+ regions" },
    { name: "Walmart Connect", detail: "Sponsored Products and search ads for brands selling on Walmart" },
    { name: "Meta ads", detail: "Reels, creator videos and catalog ads that bring shoppers back" },
    { name: "Shopify and websites", detail: "Fast custom stores that stay in sync with your marketplaces" },
    { name: "Listings and A+ Content", detail: "Keywords, infographics and brand stores that explain the product" },
    { name: "Catalog and account health", detail: "Suppressed listings, variation problems and policy issues" }
  ];

  return (
    <>
      <SEOHead 
        title="About Us: How We Grow E-commerce Brands | AMZ AD SCOUT"
        description="Meet AMZ AD SCOUT, the team behind Amazon, Walmart, Meta and Shopify growth for 900+ brands. See how we work, what we cover and where we started."
        keywords="about amz ad scout, e-commerce advertising specialists, amazon ppc agency, walmart marketplace management, shopify growth agency, marketplace advertising experts"
        canonical={typeof window !== "undefined" ? window.location.href : ""}
      />
      <Header />

      <div className="min-h-screen bg-slate-50 text-slate-900 selection:bg-blue-600 selection:text-white">
        
        {/* HERO SECTION */}
        <section className="relative pt-24 pb-20 md:pt-32 md:pb-28 overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-800 text-white">
          {/* Subtle background glow */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-96 bg-blue-600/15 blur-[120px] rounded-full pointer-events-none" />
          <div className="absolute inset-0 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px] opacity-10 pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-6 text-center">
            
            {/* Badges / Happy Clients Status */}
            <div className="inline-flex items-center justify-center gap-2 px-5 py-2 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-xs sm:text-sm font-medium mb-8 shadow-inner">
              <span className="flex items-center gap-1.5 text-amber-300">
                <Star className="w-4 h-4 fill-amber-300" />
                {aboutData.heroSubtitle}
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight max-w-4xl mx-auto leading-[1.15] mb-6">
              {aboutData.heroTitle}
            </h1>

            <p className="text-lg sm:text-xl text-slate-300 max-w-3xl mx-auto leading-relaxed mb-10 font-normal">
              {aboutData.heroDescription}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                asChild
                size="lg" 
                className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-6 rounded-xl shadow-lg shadow-blue-600/30 text-base group"
              >
                <Link to="/contact">
                  Get Free Marketplace Audit
                  <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button 
                asChild
                size="lg" 
                variant="outline"
                className="border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold px-8 py-6 rounded-xl text-base"
              >
                <Link to="/case-studies">
                  View Case Studies
                  <ArrowUpRight className="ml-2 w-4 h-4 text-slate-400" />
                </Link>
              </Button>
            </div>

            {/* Stats Bar */}
            <div className="mt-16 sm:mt-20 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 max-w-5xl mx-auto">
              {stats.map((stat, idx) => {
                const Icon = stat.icon;
                return (
                  <div 
                    key={idx}
                    className="p-6 rounded-2xl bg-white/5 backdrop-blur-md border border-white/10 text-left hover:border-blue-500/40 transition-all hover:-translate-y-1"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-500/20 text-blue-400 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">{stat.value}</div>
                    <div className="text-sm font-semibold text-slate-200 mt-1">{stat.label}</div>
                    <div className="text-xs text-slate-400 mt-0.5">{stat.change}</div>
                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* MISSION & VISION */}
        <section className="py-20 md:py-28 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="grid md:grid-cols-2 gap-8 lg:gap-12">
              
              <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-blue-50/80 via-slate-50 to-white border border-blue-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center mb-6 shadow-md shadow-blue-600/20">
                  <Target className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h3>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                  {aboutData.missionText}
                </p>
              </div>

              <div className="p-8 sm:p-10 rounded-3xl bg-gradient-to-br from-indigo-50/80 via-slate-50 to-white border border-indigo-100 shadow-sm relative overflow-hidden group hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center mb-6 shadow-md shadow-indigo-600/20">
                  <Compass className="w-6 h-6" />
                </div>
                <h3 className="text-2xl font-bold text-slate-900 mb-4">Our Vision</h3>
                <p className="text-slate-600 text-base sm:text-lg leading-relaxed">
                  {aboutData.visionText}
                </p>
              </div>

            </div>
          </div>
        </section>

        {/* PILLARS / VALUES */}
        <section className="py-20 md:py-28 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                How we like to work
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Four habits that shape every account we manage.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-6 lg:gap-8">
              {pillars.map((pillar, idx) => {
                const Icon = pillar.icon;
                return (
                  <div 
                    key={idx}
                    className="p-8 rounded-3xl bg-white border border-slate-200 shadow-sm hover:shadow-xl hover:border-blue-300 transition-all group flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Icon className="w-6 h-6" />
                        </div>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-blue-600 transition-colors">
                        {pillar.title}
                      </h3>
                      <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                        {pillar.description}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* OUR PROVEN 4-STEP METHODOLOGY */}
        <section className="py-20 md:py-28 bg-slate-900 text-white">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight mb-4 text-white">
                What happens when you join us
              </h2>
              <p className="text-slate-400 text-base sm:text-lg">
                The four steps we follow with a new account.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {processSteps.map((step, idx) => (
                <div 
                  key={idx} 
                  className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-blue-400/50 transition-all hover:-translate-y-1 flex flex-col justify-between"
                >
                  <div>
                    <span className="text-3xl font-black text-blue-400/80 mb-4 block font-mono">
                      {step.step}
                    </span>
                    <h3 className="text-lg font-bold text-white mb-2">
                      {step.title}
                    </h3>
                    <p className="text-slate-400 text-sm leading-relaxed">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* OUR JOURNEY TIMELINE */}
        <section className="py-20 md:py-28 bg-white border-b border-slate-200">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                How we got here
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                We started with Amazon PPC in 2016, then added Walmart, Meta and Shopify.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {milestones.map((m, idx) => (
                <div 
                  key={idx}
                  className="p-6 rounded-2xl bg-slate-50 border border-slate-200 hover:border-blue-300 transition-all flex flex-col justify-between"
                >
                  <div>
                    <span className="inline-block px-3 py-1 rounded-full bg-blue-600 text-white font-mono text-xs font-bold mb-4">
                      {m.year}
                    </span>
                    <h3 className="text-lg font-bold text-slate-900 mb-2">
                      {m.title}
                    </h3>
                    <p className="text-slate-600 text-sm leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FULL SPECTRUM MARKETPLACE SERVICES */}
        <section className="py-20 md:py-28 bg-slate-50">
          <div className="max-w-6xl mx-auto px-6">
            <div className="text-center max-w-3xl mx-auto mb-16">
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mb-4">
                What we can take off your plate
              </h2>
              <p className="text-slate-600 text-base sm:text-lg">
                Use us for one of these or for all of them.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {marketplaceExpertise.map((srv, idx) => (
                <div 
                  key={idx}
                  className="p-6 rounded-2xl bg-white border border-slate-200 hover:border-blue-400 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-green-100 text-green-700 flex items-center justify-center shrink-0 mt-0.5">
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-base group-hover:text-blue-600 transition-colors mb-1">
                        {srv.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                        {srv.detail}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* FINAL HIGH-IMPACT CTA */}
        <section className="py-20 md:py-24 bg-gradient-to-br from-blue-900 via-indigo-900 to-slate-900 text-white relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
          <div className="relative max-w-4xl mx-auto px-6 text-center">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold mb-6 tracking-tight">
              Want a second opinion on your account?
            </h2>

            <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed">
              Book a 30-minute call. We will go through your account with you and point out where money is being wasted.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                asChild
                size="lg" 
                className="bg-blue-500 hover:bg-blue-400 text-white font-bold px-8 py-6 rounded-xl shadow-xl shadow-blue-500/25 text-base w-full sm:w-auto"
              >
                <Link to="/contact">
                  Request Free Account Audit
                  <ArrowRight className="ml-2 w-4 h-4" />
                </Link>
              </Button>
              <Button 
                asChild
                size="lg" 
                variant="outline"
                className="border-white/20 bg-white/5 hover:bg-white/10 text-white font-semibold px-8 py-6 rounded-xl text-base w-full sm:w-auto"
              >
                <Link to="/case-studies">
                  View Case Studies
                </Link>
              </Button>
            </div>

            <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs sm:text-sm text-slate-400">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                Verified Amazon Partner
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                No Long-Term Lock-in
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-green-400" />
                100% Transparent Reporting
              </span>
            </div>
          </div>
        </section>

      </div>

      <Footer />
    </>
  );
};

export default About;
