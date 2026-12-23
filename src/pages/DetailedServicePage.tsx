import React from 'react';
import { useParams, Link } from 'react-router-dom';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SEOHead from '@/components/SEOHead';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ArrowRight, CheckCircle, TrendingUp, Award, Users, Target, FileText, Shield, Sparkles } from 'lucide-react';
import { useServiceData } from '@/hooks/useServiceData';
import { getCaseStudiesBySlug, FormattedCaseStudy } from '@/data/bulkCaseStudiesAdapter';
import { useCaseStudies } from "@/hooks/useCaseStudies";
import { IllustrativeBadge, IllustrativeNote } from "@/components/CaseStudyLabels";
import CaseStudyPopup from '@/components/CaseStudyPopup';

const serviceConfigs: Record<string, {
  title: string;
  subtitle: string;
  description: string;
  seoTitle?: string;
  metaDescription?: string;
  crossLink?: { before: string; anchor: string; href: string; after: string };
  features: string[];
  benefits: string[];
  gradient: string;
}> = {
  'amazon-advertising': {
    title: 'Amazon Advertising Agency - Expert PPC Management Service',
    subtitle: 'Amazon Ads Expert | Amazon DSP Agency | Amazon Sponsored Products Management',
    description: 'Leading Amazon Advertising Agency specializing in Amazon PPC Management Service, Amazon DSP campaigns, and Amazon Sponsored Products Management. Our Amazon Ads Experts deliver proven PPC audit and optimization strategies that drive 350% average sales growth.',
    seoTitle: "Amazon PPC & Advertising Management Agency | AMZ AD SCOUT",
    metaDescription: "Get Amazon PPC managed end to end: Sponsored Products and Sponsored Brands campaigns, keyword research and ongoing bid optimization. Request a free audit today.",
    features: [
      'Amazon PPC Management Service - Campaign setup and optimization',
      'Amazon Ads Expert - Advanced keyword research and competitive analysis',
      'Amazon Listing Optimization Service - Maximum conversion rates',
      'A+ Content Creation and Optimization - Enhanced Brand Content',
      'Amazon DSP Agency - Display and video advertising',
      'Amazon Sponsored Products Management - Real-time bid optimization',
      'Amazon PPC Audit and Optimization - Detailed performance analytics',
      'Amazon SEO for Product Listings - Organic ranking improvements'
    ],
    benefits: [
      '350% average sales increase within 90 days',
      '45% reduction in advertising cost of sales (ACoS)',
      'Top 3 organic rankings for target keywords',
      '24/7 Amazon PPC campaign monitoring and optimization',
      'Dedicated Amazon Ads Expert specialist',
      'Transparent reporting and regular strategy calls'
    ],
    gradient: 'from-orange-500 to-yellow-500'
  },
  'google-advertising': {
    title: 'Google Advertising Management',
    subtitle: 'Drive Targeted Traffic & Conversions with Google Ads',
    description: 'Maximize your ROI with strategic Google Ads campaigns designed to drive qualified traffic and conversions. Our certified Google Ads specialists manage every aspect of your campaigns to ensure optimal performance and continuous growth.',
    seoTitle: "Google Ads Management for E-commerce | AMZ AD SCOUT",
    metaDescription: "Reach shoppers with Google Search, Shopping, Display and YouTube campaigns, backed by conversion tracking and ongoing optimization. Request a free audit today.",
    features: [
      'Google Search Ads campaign management',
      'Shopping Ads optimization for e-commerce',
      'Display advertising for brand awareness',
      'YouTube video advertising campaigns',
      'Remarketing and audience targeting strategies',
      'Conversion rate optimization and landing page testing',
      'Advanced keyword research and competitor analysis',
      'Google Analytics integration and tracking setup'
    ],
    benefits: [
      '650% average return on ad spend (ROAS)',
      '87% improvement in conversion rates',
      '45% reduction in cost per click (CPC)',
      '9.2/10 average quality score across accounts',
      'Google Ads certified specialists',
      'Weekly performance reports and optimization'
    ],
    gradient: 'from-blue-500 to-indigo-500'
  },
  'meta-advertising': {
    title: 'Meta Advertising (Facebook & Instagram)',
    subtitle: 'Scale Your Business with Social Media Advertising',
    description: 'Leverage the power of Facebook and Instagram advertising to reach your ideal customers. Our Meta advertising experts create campaigns that drive engagement, conversions, and measurable business growth through strategic targeting and creative optimization.',
    seoTitle: "Meta Ads Management: Facebook & Instagram | AMZ AD SCOUT",
    metaDescription: "Grow sales with Facebook and Instagram ads: audience targeting, creative testing, catalog and retargeting campaigns run by one team. Let's discuss your goals.",
    features: [
      'Facebook and Instagram Ads campaign management',
      'Advanced audience targeting and lookalike audiences',
      'Creative testing and ad copy optimization',
      'Instagram Shopping and product catalog integration',
      'Facebook Pixel implementation and tracking',
      'Messenger and WhatsApp advertising campaigns',
      'Retargeting and customer journey optimization',
      'Influencer partnership coordination'
    ],
    benefits: [
      '340% average reach increase',
      '12.5% average engagement rate',
      '38% reduction in cost per thousand impressions',
      '8.9% average click-through rate',
      'Meta Blueprint certified specialists',
      'Daily campaign monitoring and creative refresh'
    ],
    gradient: 'from-purple-500 to-pink-500'
  },
  'walmart-advertising': {
    title: 'Walmart Advertising Agency - Walmart Connect Partner',
    subtitle: 'Walmart Sponsored Products Expert | Walmart Performance Ads Management',
    description: 'Certified Walmart Advertising Agency and Walmart Connect Partner specializing in Walmart Sponsored Products, Walmart Performance Ads Management, and comprehensive Walmart Advertising Strategy. Expert Walmart Marketplace Ad Agency services.',
    seoTitle: "Walmart Advertising Management Agency | AMZ AD SCOUT",
    metaDescription: "Grow on Walmart Marketplace with Sponsored Products campaigns, keyword and bid optimization, and listing fixes that support your ads. Get a free Walmart audit.",
    features: [
      'Walmart Connect Partner - Official advertising campaign management',
      'Walmart Sponsored Products Expert - Optimization and scaling',
      'Walmart Performance Ads Management - ROI-focused strategies',
      'Walmart Advertising Strategy - Competitive positioning',
      'Walmart Marketplace Ad Agency - Item performance score improvement',
      'Product listing optimization for Walmart marketplace',
      'Walmart DSP advertising for brand awareness',
      'Performance analytics and ROI tracking'
    ],
    benefits: [
      '425% average revenue growth on Walmart',
      '78% improvement in item performance score',
      '340% increase in Walmart search visibility',
      '55% reduction in wasted ad spend',
      'Dedicated Walmart Connect Partner specialist',
      'Access to exclusive Walmart beta features'
    ],
    gradient: 'from-blue-600 to-blue-400'
  },
  'website-development': {
    title: 'Website Development Services',
    subtitle: 'Build High-Performance Websites That Convert',
    description: 'Create stunning, high-performance websites that drive results. Our expert developers build custom websites optimized for speed, SEO, and conversions using the latest technologies and best practices.',
    features: [
      'Custom website design and development',
      'Responsive mobile-first design',
      'SEO optimization and technical SEO',
      'Page speed optimization (95+ scores)',
      'E-commerce integration and payment processing',
      'Content management system (CMS) setup',
      'Security implementation and SSL certificates',
      'Ongoing maintenance and support packages'
    ],
    benefits: [
      '95/100 average PageSpeed Insights score',
      '92/100 average SEO optimization score',
      '96% WCAG accessibility compliance',
      '4.9/5 average client satisfaction',
      'Fast turnaround times (2-6 weeks)',
      'Post-launch support and training'
    ],
    gradient: 'from-green-500 to-emerald-500'
  },
  'shopify-development': {
    title: 'Shopify Development Partner - Professional Shopify Developers',
    subtitle: 'Custom Shopify Theme Development | Shopify Plus Development Experts',
    description: 'Certified Shopify Development Partner with Professional Shopify Developers specializing in Custom Shopify Theme Development Agency services, Shopify E-commerce Store Development, Shopify Store Migration Services, and Shopify Plus Development for enterprise brands.',
    seoTitle: "Shopify Store Development & Custom Themes | AMZ AD SCOUT",
    metaDescription: "Build or upgrade your Shopify store with custom theme development, store setup, Shopify Plus builds and migrations from other platforms. Start your project now.",
    crossLink: {
      before: "Need a website that is not built on Shopify? Explore our ",
      anchor: "custom website development",
      href: "/services/website-development",
      after: " services.",
    },
    features: [
      'Custom Shopify Theme Development Agency - Unique designs',
      'Shopify Plus Development Experts - Enterprise solutions',
      'Shopify E-commerce Store Development - Complete setups',
      'Shopify Store Migration Services - Platform transfers',
      'Professional Shopify Developers - Custom app integration',
      'Shopify Development Partner - Official certification',
      'Mobile-responsive Shopify theme optimization',
      'Performance optimization and speed improvements'
    ],
    benefits: [
      '4.8% average store conversion rate',
      '98% mobile performance score',
      '2.1s average page load time',
      '99.5% security and compliance rating',
      'Certified Shopify Development Partner team',
      'Unlimited revisions during development'
    ],
    gradient: 'from-green-600 to-teal-500'
  },
  'shopify-integration': {
    title: 'Multi-Marketplace Integration Agency',
    subtitle: 'Integrate Shopify with Amazon FBA | Multi-Channel E-commerce Integration',
    description: 'Leading Multi-Marketplace Integration Agency offering comprehensive Multi-Channel E-commerce Integration Service. Expert in Integrate Shopify with Amazon FBA, Walmart to Shopify Product Sync Solution, and Best Multi-Marketplace Sync Software for E-commerce Channel Management Solutions.',
    seoTitle: "Shopify to Amazon & Walmart Integration | AMZ AD SCOUT",
    metaDescription: "Connect your Shopify store with Amazon and Walmart to keep inventory, orders and product data in sync across channels with less manual work. Book a free call.",
    features: [
      'Multi-Marketplace Integration Agency - Amazon, Walmart, eBay',
      'Integrate Shopify with Amazon FBA - Real-time inventory sync',
      'Walmart to Shopify Product Sync Solution - Order fulfillment',
      'Multi-Channel E-commerce Integration Service - Centralized management',
      'E-commerce Channel Management Solutions - Unified dashboard',
      'Best Multi-Marketplace Sync Software - Automated operations',
      'Product catalog mapping and attribute synchronization',
      'Multi-channel pricing strategy and dynamic repricing'
    ],
    benefits: [
      '450% average sales increase from multi-channel selling',
      '99.7% inventory accuracy across all platforms',
      'Real-time sync within 5 minutes',
      '78% reduction in overselling and stockouts',
      '92% faster order processing time',
      'Single dashboard for all marketplace operations',
      'Dedicated Multi-Marketplace Integration specialist',
      '24/7 monitoring and instant error alerts'
    ],
    gradient: 'from-cyan-500 to-blue-500'
  },
  'account-management': {
    title: 'Dedicated Account Management',
    subtitle: 'Expert Management for Sustained Business Growth',
    description: 'Get a dedicated account manager who acts as an extension of your team. Our account management services ensure consistent growth, strategic optimization, and proactive support across all your marketing channels.',
    seoTitle: "Dedicated E-commerce Account Management | AMZ AD SCOUT",
    metaDescription: "Get a dedicated account manager who coordinates your campaigns across channels, with weekly strategy calls and clear reporting. Let's talk about your goals.",
    features: [
      'Dedicated senior account manager',
      'Weekly strategy calls and performance reviews',
      'Multi-channel campaign coordination',
      'Custom reporting and analytics dashboards',
      'Proactive optimization recommendations',
      'Budget management and forecasting',
      'Competitive analysis and market insights',
      'Priority support and rapid response times'
    ],
    benefits: [
      '98% annual client retention rate',
      '< 2hrs average response time',
      '156% average client business growth',
      '4.8/5 client satisfaction score',
      'Direct access to senior specialists',
      'Quarterly business review meetings'
    ],
    gradient: 'from-indigo-500 to-purple-500'
  },
  'amazon-integration': {
    title: 'Amazon Integration & Automation Services',
    subtitle: 'Streamline Operations & Scale Your Amazon Business',
    description: 'Comprehensive Amazon automation solutions that save time and maximize profits. From product cataloging to repricing automation, we help brands streamline operations and scale efficiently on Amazon marketplace.',
    seoTitle: "Amazon Integration & Automation Services | AMZ AD SCOUT",
    metaDescription: "Automate Amazon operations: catalog setup, listing optimization, repricing, inventory alerts and ads automation, all handled by one team. Book a consultation.",
    features: [
      'Amazon Product Cataloging - Complete catalog setup and management',
      'Listing Optimization - SEO-focused titles, bullets, and descriptions',
      'Repricing Automation - Dynamic competitive pricing strategies',
      'Inventory Management - Real-time stock monitoring and alerts',
      'Amazon Ads Automation - Automated campaign optimization and bidding',
      'Buy Box Optimization - Strategies to win and maintain Buy Box',
      'FBA & FBM Management - Fulfillment strategy optimization',
      'Multi-Account Management - Centralized control for multiple accounts'
    ],
    benefits: [
      '85% reduction in manual catalog management time',
      '40% average increase in Buy Box win rate',
      '99.5% inventory accuracy with real-time alerts',
      '35% improvement in profit margins through smart repricing',
      '60% time saved on advertising management',
      'Zero stockouts with predictive inventory alerts'
    ],
    gradient: 'from-orange-500 to-amber-500'
  }
};

// Slug list shared with the prerender route table. Constant export is intentional.
// eslint-disable-next-line react-refresh/only-export-components
export const detailedServiceSlugs = Object.keys(serviceConfigs);

const DetailedServicePage = () => {
  const { serviceType } = useParams<{ serviceType: string }>();
  const config = serviceConfigs[serviceType || ''];
  const { stats } = useServiceData(serviceType || '');
  const [selectedCaseStudy, setSelectedCaseStudy] = React.useState<any>(null);
  const [isPopupOpen, setIsPopupOpen] = React.useState(false);

  // Load bulk case studies uploaded for this service
  const allStudies = useCaseStudies();
  const caseStudies = React.useMemo(() => {
    return getCaseStudiesBySlug(serviceType || '', allStudies);
  }, [serviceType, allStudies]);

  const handleCaseStudyClick = (study: FormattedCaseStudy) => {
    setSelectedCaseStudy({
      id: study.id,
      title: study.title,
      description: study.description,
      industry: study.industry,
      client_name: study.client_name,
      data_status: study.dataStatus,
      image_url: study.imageUrl,
      results: {
        [study.results.metric1.label]: study.results.metric1.value,
        [study.results.metric2.label]: study.results.metric2.value,
        [study.results.metric3.label]: study.results.metric3.value,
      },
    });
    setIsPopupOpen(true);
  };

  if (!config) {
    return (
      <>
        <Header />
        <div className="min-h-screen flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-4xl font-bold mb-4">Service Not Found</h1>
            <Button asChild>
              <Link to="/services">View All Services</Link>
            </Button>
          </div>
        </div>
        <Footer />
      </>
    );
  }

  const organizationProvider = {
    "@type": "Organization",
    "@id": "https://www.amzadscout.com/#organization",
    "name": "AMZ AD SCOUT",
    "url": "https://www.amzadscout.com/"
  };

  const serviceSchemas: Record<string, any> = {
    'amazon-advertising': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/amazon-advertising#service",
      "name": "Amazon Advertising (PPC) Management",
      "serviceType": "Amazon PPC management",
      "url": "https://www.amzadscout.com/services/amazon-advertising",
      "provider": organizationProvider,
      "areaServed": "Worldwide",
      "description": "Amazon Advertising Agency - Amazon PPC Management Service, Amazon Ads Expert, Amazon DSP Agency"
    },
    'walmart-advertising': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/walmart-advertising#service",
      "name": "Walmart Advertising Management",
      "serviceType": "Walmart Connect advertising management",
      "url": "https://www.amzadscout.com/services/walmart-advertising",
      "provider": organizationProvider,
      "areaServed": "Worldwide",
      "description": "Walmart Advertising Agency - Walmart Connect Partner, Walmart Sponsored Products Expert"
    },
    'google-advertising': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/google-advertising#service",
      "name": "Google Ads Management",
      "serviceType": "Google Ads management",
      "url": "https://www.amzadscout.com/services/google-advertising",
      "provider": organizationProvider
    },
    'meta-advertising': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/meta-advertising#service",
      "name": "Meta (Facebook & Instagram) Advertising Management",
      "serviceType": "Meta ads management",
      "url": "https://www.amzadscout.com/services/meta-advertising",
      "provider": organizationProvider
    },
    'shopify-development': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/shopify-development#service",
      "name": "Shopify Store Development",
      "serviceType": "Shopify development",
      "url": "https://www.amzadscout.com/services/shopify-development",
      "provider": organizationProvider,
      "areaServed": "Worldwide",
      "description": "Shopify Development Partner - Custom Shopify Theme Development, Shopify Plus Development"
    },
    'shopify-integration': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/shopify-integration#service",
      "name": "Shopify Multi-Marketplace Integration",
      "serviceType": "Multi-marketplace integration",
      "url": "https://www.amzadscout.com/services/shopify-integration",
      "provider": organizationProvider,
      "areaServed": "Worldwide",
      "description": "Multi-Marketplace Integration Agency - Integrate Shopify with Amazon FBA"
    },
    'account-management': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/account-management#service",
      "name": "Complete Marketplace Account Management",
      "serviceType": "Marketplace account management",
      "url": "https://www.amzadscout.com/services/account-management",
      "provider": organizationProvider
    },
    'amazon-integration': {
      "@context": "https://schema.org",
      "@type": "Service",
      "@id": "https://www.amzadscout.com/services/amazon-integration#service",
      "name": "Amazon Integration & Automation",
      "serviceType": "Amazon automation",
      "url": "https://www.amzadscout.com/services/amazon-integration",
      "provider": organizationProvider,
      "areaServed": "Worldwide",
      "description": "Amazon Integration & Automation Services - Cataloging, Listing Optimization, Repricing, Inventory Management, Ads Automation"
    }
  };

  const serviceKeywords: Record<string, string> = {
    'amazon-advertising': 'Amazon Advertising Agency, Amazon PPC Management Service, Amazon Ads Expert, Amazon DSP Agency, Amazon Sponsored Products Management, Amazon PPC Audit and Optimization, Amazon Listing Optimization Service, A+ Content Creation and Optimization, Amazon SEO for Product Listings, amazon ppc agency, amazon advertising management, sponsored products ads, sponsored brands ads, sponsored display ads, amazon dsp campaigns, amazon video ads, amazon ppc optimization, amazon advertising strategy, amazon ads consultant, amazon marketing services, amazon seller central ads, amazon vendor central ads, amazon advertising api, amazon attribution, amazon marketing stream, amazon brand analytics, amazon search terms report, amazon advertising console, bulk operations amazon, campaign manager amazon, portfolio management amazon, negative keywords amazon, keyword harvesting amazon, product targeting amazon, category targeting amazon, asin targeting amazon, audience targeting amazon, remarketing amazon, lookalike audiences amazon, in market audiences amazon, lifestyle audiences amazon, views remarketing amazon, amazon stores, brand store optimization, posts on amazon, manage your experiments amazon, sponsored brands video, moderation amazon ads, budget rules amazon, dayparting amazon ads, placement optimization amazon, top of search amazon, product pages amazon, rest of search amazon, bid optimization amazon, dynamic bidding amazon, fixed bids amazon, rule based bidding amazon, placement multipliers amazon, sponsored products reporting, sponsored brands reporting, sponsored display reporting, advertising cost of sales acos, return on ad spend roas, total advertising cost of sales tacos, impression share amazon, click through rate ctr amazon, conversion rate amazon, cost per click cpc amazon, advertising attributed sales',
    'google-advertising': 'Google Advertising Management, Google Ads Agency, Google PPC Management, Google Search Ads, Google Shopping Ads, Google Display Ads, YouTube Advertising, Google Ads Expert, google ads management, google adwords, ppc management, search engine marketing sem, pay per click advertising, google ads campaign, google shopping campaign, display advertising, video advertising youtube, remarketing campaigns, google remarketing, google analytics, conversion tracking google, google tag manager, google ads api, google ads editor, google keyword planner, quality score optimization, ad rank optimization, google ads bidding strategies, target cpa bidding, target roas bidding, maximize conversions google, maximize clicks google, manual cpc bidding, enhanced cpc google, portfolio bid strategy, smart bidding google, automated bidding google, responsive search ads, expanded text ads, call only ads, dynamic search ads, local service ads google, performance max campaigns, discovery ads google, demand gen campaigns, app campaigns google, smart campaigns google, location extensions google, call extensions google, sitelink extensions google, callout extensions google, structured snippets google, price extensions google, promotion extensions google, image extensions google, lead form extensions google, seller ratings google, merchant promotions google, product ratings google, dynamic remarketing google, customer match google, similar audiences google, in market audiences google, affinity audiences google, custom intent audiences google, life events targeting google, demographic targeting google, household income targeting, parental status targeting, device targeting google, location targeting google, radius targeting google, language targeting google, ad scheduling google, dayparting google ads',
    'meta-advertising': 'Meta Advertising, Facebook Advertising, Instagram Advertising, Facebook Ads Management, Instagram Ads Agency, Social Media Advertising, Facebook Marketing, Instagram Marketing, Meta Ads Expert, facebook ads agency, instagram ads management, facebook campaign, instagram campaign, meta business suite, facebook ads manager, instagram ads manager, facebook pixel, meta pixel, conversion api facebook, facebook catalog, instagram shopping, facebook shops, instagram shops, dynamic product ads, collection ads facebook, carousel ads facebook, video ads facebook, story ads instagram, reels ads instagram, facebook messenger ads, whatsapp business ads, audience network facebook, facebook gaming ads, instant experience ads, lead generation ads facebook, facebook lead forms, page likes campaign, post engagement campaign, event responses facebook, video views campaign, brand awareness facebook, reach campaign facebook, traffic campaign facebook, app installs facebook, conversions campaign facebook, catalog sales campaign, store traffic campaign, messages campaign facebook, lookalike audiences facebook, custom audiences facebook, saved audiences facebook, detailed targeting facebook, interest targeting facebook, behavior targeting facebook, demographic targeting facebook, location targeting facebook, age targeting facebook, gender targeting facebook, language targeting facebook, connection targeting facebook, exclusion targeting facebook, page engagement targeting, app activity targeting, offline activity targeting, website custom audiences, customer list audiences, app activity audiences, offline activity audiences, engagement custom audiences, instagram engagement audiences, facebook page engagement, video engagement audiences, lead form audiences, instant experience audiences, shopping audiences facebook, facebook creator audiences',
    'walmart-advertising': 'Walmart Advertising, Walmart Connect, Walmart Marketplace Advertising, Walmart PPC, Walmart Sponsored Products, Walmart Display Ads, Walmart Search Ads, Walmart Advertising Agency, walmart connect agency, walmart marketplace, walmart seller center, walmart advertising platform, walmart retail media, walmart sponsored products, walmart product ads, walmart search brand amplifier, walmart onsite display, walmart offsite display, walmart native banner, walmart video ads walmart, walmart streaming tv ads, walmart audio ads, walmart walmart dsp, walmart audience targeting, walmart demographic targeting, walmart behavioral targeting, walmart in market audiences walmart, walmart purchase based audiences, walmart walmart data, walmart spark reviewer program, walmart rich media content, walmart enhanced content walmart, walmart item specifications, walmart product images walmart, walmart product videos walmart, walmart product reviews walmart, walmart seller ratings walmart, walmart search ranking walmart, walmart category ranking, walmart browse ranking walmart, walmart conversion rate walmart, walmart add to cart rate, walmart purchase rate walmart, walmart basket size walmart, walmart average order value walmart, walmart customer reviews walmart, walmart questions answers walmart, walmart free shipping walmart, walmart two day shipping, walmart next day delivery, walmart pickup today, walmart curbside pickup, walmart store fulfillment, walmart walmart fulfillment services wfs, walmart marketplace integration, walmart api integration walmart, walmart product feed walmart, walmart inventory sync walmart, walmart order management walmart, walmart walmart growth partners, walmart strategic seller walmart, walmart pro seller walmart',
    'shopify-development': 'Shopify Development Partner, Custom Shopify Theme Development, Shopify Plus Development, Shopify E-commerce Store Development, Shopify Store Migration Services, Professional Shopify Developers, Shopify Plus Development Experts, shopify development agency, shopify developer, custom shopify store, shopify theme customization, shopify liquid development, shopify app development, shopify integration services, shopify pos integration, shopify migration services, shopify store setup, shopify design services, shopify conversion optimization, shopify seo services, shopify speed optimization, shopify checkout optimization, shopify payment gateway, shopify shipping setup, shopify inventory management, shopify multivendor marketplace, shopify b2b store, shopify wholesale store, shopify subscription app, shopify membership site, shopify dropshipping, shopify print on demand, shopify custom app development, shopify private app, shopify public app, shopify api integration, erp integration shopify, crm integration shopify, email marketing shopify, klaviyo integration, mailchimp shopify, omnisend shopify, social media integration shopify, facebook shop integration, instagram shopping shopify, tiktok shopping integration, pinterest shopping, google shopping feed, amazon fba integration, walmart marketplace shopify, ebay integration shopify, shipping carrier integration, shipstation shopify, shipsurance integration, aftership tracking, route protection shopify, shopify analytics, google analytics shopify, facebook pixel shopify, tiktok pixel shopify, snapchat pixel shopify, pinterest tag shopify, hotjar integration shopify, lucky orange shopify, review apps shopify, yotpo reviews, judge me reviews, loox reviews shopify, loyalty program shopify, smile io integration, referral program shopify, abandoned cart recovery, back in stock notifications, product recommendations shopify, upsell apps shopify, cross sell shopify, bundle app shopify, quantity breaks shopify, tiered pricing shopify, volume discounts shopify, shopify subscription apps, recharge subscriptions, bold subscriptions shopify, membership app shopify, customer accounts shopify, wishlist app shopify, size chart app, ar try on shopify, 3d product viewer, zoom image shopify, color swatches shopify, variant options shopify, product options shopify, custom product builder, product customizer shopify, live chat shopify, chatbot integration, helpdesk integration shopify, zendesk shopify, gorgias support shopify, tidio live chat, popup apps shopify, email popup shopify, exit intent popup, spin wheel popup, announcement bar shopify, sticky cart shopify, free shipping bar, countdown timer shopify, stock countdown, urgency timer shopify, page builder shopify, gemchild pages, shogun page builder, pagefly shopify, zipify pages shopify, landing page builder, blog customization shopify, mega menu shopify, navigation menu shopify, search autocomplete shopify, predictive search shopify, collection filters shopify, product filter app, ajax search shopify, video background shopify, image slider shopify, product slider shopify, testimonial slider, instagram feed shopify, social proof shopify, trust badges shopify, payment icons shopify, security badges, shipping calculator shopify, delivery date picker, gift message shopify, gift wrap option, product personalization, custom fields shopify, checkout customization shopify, checkout upsell, thank you page, post purchase upsell, one click upsell, cart upsell shopify, product bundles shopify, frequently bought together, complete the look, recommended products shopify, related products shopify, recently viewed shopify, new arrivals section, featured collection shopify, best sellers section, sale collection shopify, clearance section shopify, seasonal collection, holiday collection shopify, gift guide shopify, shop by category, shop by brand, shop by price, advanced filtering shopify, multi currency shopify, currency converter, geolocation app shopify, language translator shopify, multi language store, international shipping, duties calculator shopify, tax calculator shopify, vat calculator, price localization shopify, local payment methods, international checkout, global ecommerce shopify, cross border selling',
    'amazon-integration': 'Amazon Integration, Amazon Automation, Amazon Cataloging, Amazon Listing Optimization, Amazon Repricing, Amazon Inventory Management, Amazon Ads Automation, Amazon FBA Management, amazon catalog management, amazon product listing, amazon listing services, amazon product cataloging, amazon flat file upload, amazon bulk listing, amazon inventory sync, amazon inventory alerts, amazon low stock alerts, amazon restock alerts, amazon inventory forecasting, amazon demand planning, amazon repricing software, amazon dynamic pricing, amazon competitive pricing, amazon buy box optimization, amazon buy box strategy, amazon price automation, amazon automated repricing, amazon smart repricing, amazon ads automation, amazon ppc automation, amazon campaign automation, amazon bid automation, amazon keyword automation, amazon advertising automation, amazon sponsored products automation, amazon sponsored brands automation, amazon fba management, amazon fbm management, amazon fulfillment management, amazon multi-account management, amazon seller tools, amazon seller software, amazon marketplace automation, amazon operations automation, amazon business automation, amazon workflow automation, amazon listing optimization service, amazon seo optimization, amazon keyword optimization, amazon search optimization, amazon ranking optimization, amazon conversion optimization, amazon a+ content, amazon enhanced brand content, amazon product images, amazon product videos, amazon bullet points optimization, amazon title optimization, amazon backend keywords, amazon search terms, amazon category optimization, amazon browse node optimization, amazon product data management, amazon attribute mapping, amazon variation listing, amazon parent child listing, amazon bundle listing, amazon multipack listing, amazon inventory tracking, amazon stock management, amazon warehouse management, amazon shipment tracking, amazon inbound shipments, amazon stranded inventory, amazon aged inventory, amazon removal orders, amazon liquidation, amazon disposal orders, amazon inventory reports, amazon sales reports, amazon performance metrics, amazon account health, amazon policy compliance, amazon suppressed listings, amazon listing errors, amazon product quality issues, amazon customer feedback, amazon review management, amazon return management, amazon refund management, amazon customer service automation, amazon messaging automation, amazon order management, amazon order processing, amazon shipment automation'
  };

  return (
    <>
      <SEOHead 
        title={config.seoTitle ?? `${config.title} | Expert E-commerce Digital Marketing Services`}
        description={config.metaDescription ?? config.description}
        keywords={serviceKeywords[serviceType || ''] || `${config.title}, ${config.subtitle}, E-commerce Digital Marketing Agency`}
        canonical={typeof window !== 'undefined' ? window.location.href : ''}
        schema={serviceSchemas[serviceType || '']}
      />
      <Header />
      
      <div className="min-h-screen bg-gradient-to-b from-slate-50 via-blue-50/20 to-white text-slate-900 selection:bg-blue-500/20 selection:text-blue-900">
        
        {/* HERO SECTION */}
        <section className="relative pt-20 pb-16 md:pt-28 md:pb-24 overflow-hidden border-b border-slate-200/60 bg-gradient-to-br from-blue-600/[0.04] via-indigo-500/[0.03] to-sky-500/[0.02]">
          {/* Ambient Lighting Accents */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[850px] h-[450px] bg-gradient-to-tr from-blue-400/20 via-sky-300/15 to-indigo-300/10 blur-[130px] pointer-events-none" />
          <div className="absolute -top-10 right-10 w-96 h-96 bg-blue-400/10 rounded-full blur-[100px] pointer-events-none" />
          <div className="absolute inset-0 bg-[linear-gradient(rgba(15,23,42,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(15,23,42,0.03)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none" />

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2.5 px-4 py-2 rounded-full bg-blue-50 border border-blue-200/80 backdrop-blur-md mb-6 shadow-xs">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600 animate-pulse" />
              <span className="text-xs font-bold uppercase tracking-wider text-blue-800">
                Enterprise Marketplace Services • High-Growth Engineering
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 mb-6 leading-[1.12]">
              {config.title}
            </h1>

            <p className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent mb-6">
              {config.subtitle}
            </p>

            <p className="text-lg text-slate-600 max-w-3xl mx-auto mb-10 leading-relaxed font-normal">
              {config.description}
            </p>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button 
                asChild
                size="lg" 
                className={`w-full sm:w-auto bg-gradient-to-r ${config.gradient} hover:opacity-95 text-white font-semibold px-8 py-6 text-base rounded-xl shadow-lg shadow-blue-500/25 transition-all hover:scale-[1.02]`}
              >
                <Link to="/contact" aria-label={`Get Started Today — ${config.title}`}>
                  Get Started Today
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Link>
              </Button>
              <Button 
                asChild
                size="lg" 
                variant="outline" 
                className="w-full sm:w-auto border-slate-300 bg-white/90 hover:bg-slate-50 text-slate-800 px-8 py-6 text-base rounded-xl backdrop-blur-md shadow-xs transition-all hover:border-slate-400"
              >
                <Link to="/contact" aria-label={`Schedule Consultation — ${config.title}`}>
                  Schedule Free Strategy Call
                </Link>
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="mt-12 pt-8 border-t border-slate-200/80 flex flex-wrap items-center justify-center gap-8 text-xs font-semibold text-slate-600">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Verified SPN & Ads Certified Partner</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-blue-600" />
                <span>Dedicated Senior Growth Lead</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                <span>Custom Weekly BI Reporting</span>
              </div>
            </div>
          </div>
        </section>

        {/* STATS SECTION */}
        {stats.length > 0 && (
          <section className="py-14 border-b border-slate-200/60 bg-white">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 lg:gap-8">
                {stats.map((stat) => (
                  <div 
                    key={stat.id} 
                    className="p-6 rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-200/80 shadow-xs text-center hover:border-blue-400/50 hover:shadow-md transition-all"
                  >
                    <div className="text-3xl sm:text-4xl font-extrabold bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-600 bg-clip-text text-transparent mb-1">
                      {stat.stat_value}
                    </div>
                    <div className="text-sm font-bold text-slate-900 mb-1">
                      {stat.stat_label}
                    </div>
                    <div className="text-xs text-slate-500 leading-snug">
                      {stat.stat_description}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* FEATURES SECTION (WHAT'S INCLUDED) */}
        <section className="py-20 md:py-28 bg-slate-50/50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <span className="inline-block px-3.5 py-1 rounded-full bg-blue-100 text-blue-800 text-xs font-bold uppercase tracking-wider mb-3">
                Deliverables & Scope
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
                What's Included in the Program
              </h2>
              <p className="text-slate-600 max-w-2xl mx-auto text-base sm:text-lg">
                Engineered for maximum ROI and sustained multi-channel marketplace dominance.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {config.features.map((feature, index) => (
                <div 
                  key={index} 
                  className="p-6 rounded-2xl bg-white border border-slate-200/90 shadow-xs hover:shadow-md flex items-start gap-4 hover:border-blue-300 transition-all"
                >
                  <div className="w-8 h-8 rounded-lg bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 shrink-0 mt-0.5">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                  </div>
                  <span className="text-slate-800 font-semibold text-sm sm:text-base leading-relaxed">
                    {feature}
                  </span>
                </div>
              ))}
            </div>

            {config.crossLink && (
              <p className="text-center text-slate-600 mt-12 text-sm sm:text-base">
                {config.crossLink.before}
                <Link to={config.crossLink.href} className="text-blue-600 underline hover:text-blue-800 font-semibold">
                  {config.crossLink.anchor}
                </Link>
                {config.crossLink.after}
              </p>
            )}
          </div>
        </section>

        {/* BENEFITS SECTION (WHY CHOOSE US) */}
        <section className="py-20 bg-white border-y border-slate-200/60">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
              <span className="inline-block px-3.5 py-1 rounded-full bg-indigo-100 text-indigo-800 text-xs font-bold uppercase tracking-wider mb-3">
                The Competitive Advantage
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
                Why Top Brands Partner with Us
              </h2>
              <p className="text-slate-600 max-w-xl mx-auto text-base">
                Data-driven execution backed by senior practitioners and battle-tested SOPs.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {config.benefits.map((benefit, index) => {
                const icons = [TrendingUp, Award, Users, Target, CheckCircle, Award];
                const Icon = icons[index % icons.length];
                return (
                  <div 
                    key={index} 
                    className="p-7 rounded-2xl bg-gradient-to-b from-slate-50 to-white border border-slate-200/80 shadow-xs text-center hover:border-blue-400/50 hover:shadow-lg transition-all hover:-translate-y-1"
                  >
                    <div className={`w-14 h-14 bg-gradient-to-r ${config.gradient} rounded-2xl flex items-center justify-center mx-auto mb-5 shadow-md`}>
                      <Icon className="w-7 h-7 text-white" />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 leading-relaxed">
                      {benefit}
                    </h3>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* CASE STUDIES SECTION */}
        {caseStudies.length > 0 && (
          <section className="py-20 md:py-28 bg-slate-50/50">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="text-center mb-16">
                <span className="inline-block px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold uppercase tracking-wider mb-3">
                  Our Approach
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-4">
                  Case Studies ({caseStudies.length})
                </h2>
                <p className="text-slate-600 max-w-xl mx-auto text-base">
                  How we approach {config.title.split('-')[0].trim()}: the challenge, the strategy and the outcome.
                </p>
                <IllustrativeNote studies={caseStudies} />
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {caseStudies.slice(0, 6).map((study) => (
                  <div 
                    key={study.id} 
                    onClick={() => handleCaseStudyClick(study)}
                    className="group rounded-3xl bg-white border border-slate-200/90 shadow-sm overflow-hidden hover:border-blue-400/60 hover:shadow-xl transition-all duration-300 hover:-translate-y-1.5 cursor-pointer flex flex-col justify-between"
                  >
                      <div className="p-7">
                        <div className="flex items-center justify-between gap-2 mb-3">
                          <div className="flex items-center gap-2">
                            <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                              {study.industry}
                            </span>
                            <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-gradient-to-r ${config.gradient} text-white`}>
                              {study.client_name}
                            </span>
                            <IllustrativeBadge status={study.dataStatus} />
                          </div>
                          <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            {study.channel}
                          </span>
                        </div>
                        <h3 className="text-xl font-bold text-slate-900 mb-2 group-hover:text-blue-600 transition-colors">
                          {study.title}
                        </h3>
                        <p className="text-sm text-slate-600 mb-4 leading-relaxed line-clamp-2">
                          {study.challenge}
                        </p>
                        <p className="text-xs text-slate-500 mb-6 leading-relaxed line-clamp-2 bg-slate-50 p-3 rounded-xl border border-slate-100">
                          <span className="font-semibold text-slate-700">Solution: </span>{study.solution}
                        </p>
                      </div>

                    <div className="px-7 pb-7">
                      <div className="grid grid-cols-3 gap-3 pt-4 border-t border-slate-100 mb-4">
                        <div className="text-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-base sm:text-lg font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                            {study.results.metric1.value}
                          </div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5 truncate">
                            {study.results.metric1.label}
                          </div>
                        </div>
                        <div className="text-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-base sm:text-lg font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
                            {study.results.metric2.value}
                          </div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5 truncate">
                            {study.results.metric2.label}
                          </div>
                        </div>
                        <div className="text-center p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                          <div className="text-base sm:text-lg font-bold bg-gradient-to-r from-orange-600 to-amber-600 bg-clip-text text-transparent">
                            {study.results.metric3.value}
                          </div>
                          <div className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold mt-0.5 truncate">
                            {study.results.metric3.label}
                          </div>
                        </div>
                      </div>

                      <Button 
                        variant="outline"
                        className="w-full border-slate-200 group-hover:border-blue-400 group-hover:bg-blue-50/50 text-slate-700 group-hover:text-blue-700 font-semibold text-xs py-2 rounded-xl"
                      >
                        Read Full Case Study
                        <ArrowRight className="ml-1.5 w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {caseStudies.length > 6 && (
                <div className="text-center mt-12">
                  <Button asChild size="lg" className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl px-8">
                    <Link to="/case-studies">
                      Explore All {caseStudies.length} {config.title.split('-')[0].trim()} Case Studies
                      <ArrowRight className="ml-2 w-4 h-4" />
                    </Link>
                  </Button>
                </div>
              )}
            </div>
          </section>
        )}

        {/* AMZ CoPilot Legal Links - Only for amazon-integration */}
        {serviceType === 'amazon-integration' && (
          <section className="py-12 border-t border-slate-200/60 bg-white">
            <div className="max-w-4xl mx-auto px-6">
              <div className="p-8 rounded-3xl bg-slate-50 border border-slate-200/90 text-center">
                <h3 className="text-xl font-bold text-slate-900 mb-2">AMZ CoPilot Legal Documentation</h3>
                <p className="text-slate-600 text-sm mb-6 max-w-xl mx-auto">
                  Review the official End User License Agreement and Privacy Policy governing AMZ CoPilot software services.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50 gap-2"
                  >
                    <Link to="/eula">
                      <FileText className="w-4 h-4 text-blue-600" />
                      End User License Agreement
                    </Link>
                  </Button>
                  <Button
                    asChild
                    variant="outline"
                    size="lg"
                    className="border-slate-300 bg-white text-slate-800 hover:bg-slate-50 gap-2"
                  >
                    <Link to="/amz-copilot-privacy">
                      <Shield className="w-4 h-4 text-emerald-600" />
                      CoPilot Privacy Policy
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* HIGH-CONVERSION CTA */}
        <section className="py-20 pb-28 bg-white">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${config.gradient} p-8 sm:p-14 text-center shadow-xl shadow-blue-500/10`}>
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-white/20 via-transparent to-black/10 pointer-events-none" />
              
              <div className="relative z-10">
                <span className="inline-block px-3.5 py-1 rounded-full bg-white/20 text-white font-semibold text-xs tracking-wider uppercase mb-4 backdrop-blur-sm">
                  Complimentary Opportunity Assessment
                </span>
                <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
                  Ready to Accelerate Your Brand's Growth?
                </h2>
                <p className="text-white/95 text-base sm:text-lg max-w-2xl mx-auto mb-8 leading-relaxed font-light">
                  Let's dive into your metrics, identify high-intent revenue opportunities, and engineer a customized roadmap for your marketplace channels.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <Button 
                    asChild
                    size="lg"
                    className="w-full sm:w-auto bg-white text-slate-900 hover:bg-slate-100 font-bold px-8 py-6 text-base rounded-xl shadow-xl transition-all hover:scale-105"
                  >
                    <Link to="/contact">
                      Claim Your Free Audit
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </Link>
                  </Button>
                  <Button 
                    asChild
                    size="lg"
                    variant="outline"
                    className="w-full sm:w-auto border-white/50 bg-white/10 hover:bg-white/20 text-white hover:text-white font-semibold px-8 py-6 text-base rounded-xl backdrop-blur-md"
                  >
                    <Link to="/contact">
                      Schedule a Strategy Call
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

      </div>
      
      <CaseStudyPopup 
        caseStudy={selectedCaseStudy}
        isOpen={isPopupOpen}
        onClose={() => {
          setIsPopupOpen(false);
          setSelectedCaseStudy(null);
        }}
      />

      <Footer />
    </>
  );
};

export default DetailedServicePage;
