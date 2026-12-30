import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "StratVault — Curated US Stock & ETF Trading Strategies Directory",
    template: "%s | StratVault",
  },
  description:
    "Discover backtested US stock and ETF trading strategies with plain-English rules, historical drawdown profiles, Python code, and TradingView Pine Script.",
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
      "Open research directory of systematic US stock & ETF strategies with rules, historical metrics, and runnable Python / Pine Script code.",
    type: "website",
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
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
