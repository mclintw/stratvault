import { SponsorSlot } from "@/types/strategy";

// Replace hrefs with real affiliate / direct sponsor URLs once live.
export const HOMEPAGE_SPONSOR: SponsorSlot = {
  id: "featured-banner",
  name: "TradingView Pro+",
  tagline:
    "Test Pine Script strategies on 20+ years of US equity & ETF intraday data with instant Strategy Tester reports.",
  badge: "Featured Sponsor",
  ctaText: "Start Free Trial",
  href: "/sponsor#book",
  accent: "emerald",
};

export const SIDEBAR_SPONSORS: SponsorSlot[] = [
  {
    id: "data-api-slot",
    name: "Polygon.io Market Data",
    tagline:
      "Institutional-grade tick, OHLCV, and corporate action APIs for Python backtesting.",
    badge: "Partner",
    ctaText: "Explore API",
    href: "/sponsor#book",
    accent: "indigo",
  },
  {
    id: "broker-slot",
    name: "Alpaca Trading API",
    tagline:
      "Commission-free US stock & ETF paper trading and automated Python execution.",
    badge: "Sponsor Slot Open",
    ctaText: "Book This Slot ($350/wk)",
    href: "/sponsor#book",
    accent: "amber",
  },
];

export const SPONSOR_PACKAGES = [
  {
    id: "banner",
    name: "Homepage & Strategy Top Banner",
    price: "$500",
    cadence: "/ week",
    slotsPerWeek: "1 exclusive slot",
    description:
      "Prime above-the-fold placement across the homepage directory and every individual strategy detail page.",
    features: [
      "100% share of voice across all strategy pages",
      "Custom brand logo, 1-line pitch & direct CTA button",
      "Dofollow sponsor attribution link",
      "Weekly click & impression summary report",
    ],
    highlighted: true,
  },
  {
    id: "card",
    name: "Native Sponsored Card",
    price: "$350",
    cadence: "/ week",
    slotsPerWeek: "2 slots available",
    description:
      "Blends seamlessly into the strategy grid and sidebar alongside high-intent backtesting code snippets.",
    features: [
      "Pinned in top row of the directory grid",
      "Displayed next to Python & Pine Script code blocks",
      "Ideal for brokers, data APIs, and backtest SaaS",
      "Swap copy or landing URL anytime during the week",
    ],
    highlighted: false,
  },
  {
    id: "newsletter",
    name: "Weekly Quant Brief Sponsorship",
    price: "$400",
    cadence: "/ issue",
    slotsPerWeek: "1 sponsor per Sunday",
    description:
      "Dedicated top-of-email feature sent to systematic traders, Python quants, and self-directed US ETF investors.",
    features: [
      "150-word native write-up + banner image + CTA",
      "Sent every Sunday before US market open",
      "Archived permanently on the website",
      "Bundle 4 issues for 15% off",
    ],
    highlighted: false,
  },
];
