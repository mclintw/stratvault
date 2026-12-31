import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://stratvault.leadhigh.ai";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "StratVault — Curated US Stock & ETF Trading Strategies Directory",
    template: "%s | StratVault",
  },
  description:
    "Discover systematic US stock and ETF trading strategies with plain-English rules, underwater drawdown charts, Yahoo Finance backtests, and downloadable Python & Pine Script starter templates.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "US stock trading strategies",
    "ETF rotation strategy",
    "dual momentum backtest",
    "RSI 2 mean reversion",
    "quantitative trading library",
    "python backtesting",
    "pine script strategies",
  ],
  openGraph: {
    title: "StratVault — Curated US Stock & ETF Trading Strategies",
    description:
      "Open research directory of systematic US stock & ETF strategies with rules, underwater drawdown profiles, and downloadable Python / Pine Script starter templates.",
    type: "website",
    url: SITE_URL,
    images: [
      {
        url: "/og-image.svg",
        width: 1200,
        height: 630,
        alt: "StratVault — US Stock & ETF Trading Strategies Directory",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "StratVault — US Stock & ETF Trading Strategies Directory",
    description:
      "60+ public US stock & ETF strategies with structured rules, drawdown charts, and downloadable Python & Pine Script templates.",
    images: ["/og-image.svg"],
  },
};

const JSON_LD = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "StratVault",
  url: SITE_URL,
  description:
    "Open research directory of systematic US stock and ETF trading strategies with plain-English rules, historical drawdown charts, and Python/Pine Script starter templates.",
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col font-sans bg-zinc-50 text-zinc-950 selection:bg-emerald-100 selection:text-emerald-950">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(JSON_LD) }}
        />
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
