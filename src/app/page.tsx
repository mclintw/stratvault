import { Suspense } from "react";
import { getAllStrategies, getDirectoryStats } from "@/lib/strategies";
import { HOMEPAGE_SPONSOR } from "@/data/sponsors";
import { NewsletterBox } from "@/components/NewsletterBox";
import { SponsorBanner } from "@/components/SponsorBanner";
import { DirectoryClient } from "@/components/DirectoryClient";
import { Database, Code2, ShieldCheck } from "lucide-react";

export default function HomePage() {
  const strategies = getAllStrategies();
  const stats = getDirectoryStats();
  const yahooCount = strategies.filter(
    (s) => s.dataSource === "yahoo-backtest" || s.metrics.period.includes("Yahoo")
  ).length;
  const lastUpdated =
    strategies.find((s) => s.lastUpdated)?.lastUpdated ?? "2026-12-31";

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
      {/* Hero Section */}
      <section className="mx-auto max-w-3xl text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-2xs">
          <span className="h-2 w-2 rounded-full bg-emerald-500" />
          <span>
            {stats.totalStrategies} Public US Stock &amp; ETF Strategies ({yahooCount}{" "}
            Yahoo Backtested) · Updated {lastUpdated}
          </span>
        </div>

        <h1 className="mt-5 text-3xl font-bold tracking-tight text-zinc-950 sm:text-5xl sm:leading-[1.12]">
          The Open Directory of{" "}
          <span className="bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent">
            US Stock &amp; ETF
          </span>{" "}
          Trading Strategies
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-zinc-600 sm:text-lg">
          Browse structured entry/exit rules, underwater drawdown profiles, and
          downloadable Python &amp; Pine Script starter templates—built for
          systematic traders and quantitative researchers.
        </p>

        {/* Newsletter Capture */}
        <div className="mt-7">
          <NewsletterBox />
          <p className="mt-2.5 text-xs text-zinc-600">
            Free weekly quant brief. 1 newly added US equity or ETF strategy
            breakdown every weekend. Unsubscribe anytime.
          </p>
        </div>

        {/* Trust / Stats Strip */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 text-xs font-medium text-zinc-600">
          <div className="flex items-center gap-1.5">
            <Database className="h-4 w-4 text-emerald-600" />
            <span>{stats.uniqueTickers}+ US Tickers &amp; ETFs Covered</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Code2 className="h-4 w-4 text-emerald-600" />
            <span>Downloadable Python &amp; Pine v5 Templates</span>
          </div>
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-4 w-4 text-emerald-600" />
            <span>100% Open Research — No Signals or Hype</span>
          </div>
        </div>
      </section>

      {/* Featured Sponsor Banner */}
      <section className="mt-10">
        <SponsorBanner sponsor={HOMEPAGE_SPONSOR} />
      </section>

      {/* Main Interactive Directory */}
      <section className="mt-8">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl bg-zinc-100" />
          }
        >
          <DirectoryClient strategies={strategies} />
        </Suspense>
      </section>
    </div>
  );
}
