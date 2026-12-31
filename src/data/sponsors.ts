import { SponsorSlot } from "@/types/strategy";

// Open sponsor slots — replace with active sponsor creative once booked.
export const HOMEPAGE_SPONSOR: SponsorSlot = {
  id: "featured-banner",
  name: "Exclusive Top Banner Slot — Open",
  tagline:
    "Reach systematic US stock & ETF traders researching Python backtests, Pine Script templates, and quantitative models.",
  badge: "Sponsor Slot Open · $500/wk",
  ctaText: "Reserve Top Banner",
  href: "/sponsor?plan=banner#book",
  accent: "emerald",
};

export const SIDEBAR_SPONSORS: SponsorSlot[] = [
  {
    id: "data-api-slot",
    name: "Market Data & Quant API Slot",
    tagline:
      "Place your OHLCV data feed, fundamental API, or backtesting platform directly beside runnable Python & Pine Script code.",
    badge: "Open Slot · $350/wk",
    ctaText: "Book Sidebar Slot",
    href: "/sponsor?plan=card#book",
    accent: "indigo",
  },
  {
    id: "broker-slot",
    name: "Brokerage & Execution Partner Slot",
    tagline:
      "Ideal for US stock/ETF brokers, API trading platforms, and charting tools targeting active self-directed investors.",
    badge: "Open Slot · $350/wk",
    ctaText: "Reserve Partner Slot",
    href: "/sponsor?plan=card#book",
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
      "100% share of voice across all 60+ strategy pages",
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
    slotsPerWeek: "1 sponsor per week",
    description:
      "Dedicated top-of-email feature sent to systematic traders, Python quants, and self-directed US ETF investors.",
    features: [
      "150-word native write-up + banner image + CTA",
      "Sent every weekend before Monday US market open",
      "Archived permanently on the website",
      "Bundle 4 issues for 15% off",
    ],
    highlighted: false,
  },
];
