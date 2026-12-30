import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  Clock,
  BarChart3,
  Layers,
  GitCompareArrows,
} from "lucide-react";
import { UpvoteButton } from "@/components/UpvoteButton";
import {
  getAllStrategies,
  getStrategyBySlug,
  getRelatedStrategies,
} from "@/lib/strategies";
import { getCategoryById } from "@/data/categories";
import { HOMEPAGE_SPONSOR, SIDEBAR_SPONSORS } from "@/data/sponsors";
import { Sparkline } from "@/components/Sparkline";
import { CodeTabs } from "@/components/CodeTabs";
import { SponsorBanner } from "@/components/SponsorBanner";
import { StrategyCard } from "@/components/StrategyCard";
import { NewsletterBox } from "@/components/NewsletterBox";

export function generateStaticParams() {
  return getAllStrategies().map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const strategy = getStrategyBySlug(slug);
  if (!strategy) return { title: "Strategy Not Found" };

  return {
    title: `${strategy.name} — Rules, Backtest & Python/Pine Code`,
    description: `${strategy.tagline} Ref CAGR: +${strategy.metrics.cagr}%, Max Drawdown: ${strategy.metrics.maxDrawdown}%. Includes plain-English entry/exit rules, Python yfinance code, and TradingView Pine Script.`,
  };
}

export default async function StrategyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const strategy = getStrategyBySlug(slug);
  if (!strategy) notFound();

  const category = getCategoryById(strategy.category);
  const related = getRelatedStrategies(strategy, 3);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-zinc-500">
        <div className="flex items-center gap-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-zinc-600 hover:text-zinc-950"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>All Strategies</span>
          </Link>
          <span>/</span>
          {category && (
            <Link
              href={`/categories/${category.id}`}
              className="hover:text-zinc-950"
            >
              {category.name}
            </Link>
          )}
        </div>
        <span className="font-mono text-[11px] text-zinc-400">
          Ref Period: {strategy.metrics.period}
        </span>
      </div>

      {/* Top Sponsor Banner */}
      <div className="mt-5">
        <SponsorBanner sponsor={HOMEPAGE_SPONSOR} />
      </div>

      {/* Main 2-Column Content */}
      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Column: Strategy Breakdown */}
        <article className="space-y-8 lg:col-span-8">
          {/* Header Card */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs sm:p-8">
            <div className="flex flex-wrap items-center gap-2">
              {category && (
                <Link
                  href={`/categories/${category.id}`}
                  className="rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200/80"
                >
                  {category.name}
                </Link>
              )}
              <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                <Clock className="h-3 w-3 text-zinc-500" />
                {strategy.frequency}
              </span>
              <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2.5 py-1 text-xs font-medium text-zinc-700">
                <Layers className="h-3 w-3 text-zinc-500" />
                {strategy.assetClass}
              </span>
              <span className="rounded-md bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200">
                {strategy.difficulty}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
              <h1 className="text-2xl font-bold tracking-tight text-zinc-950 sm:text-3xl">
                {strategy.name}
              </h1>
              <div className="flex shrink-0 items-center gap-2">
                <UpvoteButton
                  slug={strategy.slug}
                  initialCount={strategy.upvotes}
                />
                <Link
                  href={`/compare?s=${strategy.slug},all-weather-portfolio`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-800 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
                >
                  <GitCompareArrows className="h-3.5 w-3.5" />
                  <span>Compare</span>
                </Link>
              </div>
            </div>
            <p className="mt-3 text-base leading-relaxed text-zinc-600">
              {strategy.summary}
            </p>

            {/* Tickers */}
            <div className="mt-5 flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                Universe:
              </span>
              {strategy.tickers.map((t) => (
                <span
                  key={t}
                  className="rounded-lg border border-zinc-200 bg-zinc-50 px-2.5 py-1 font-mono text-xs font-semibold text-zinc-800"
                >
                  {t}
                </span>
              ))}
            </div>

            {/* Source Citation */}
            <div className="mt-5 flex items-center gap-2 border-t border-zinc-100 pt-4 text-xs text-zinc-500">
              <BookOpen className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
              <span>
                <strong className="font-medium text-zinc-700">Source:</strong>{" "}
                {strategy.authorOrSource}
              </span>
            </div>
          </div>

          {/* Metrics & Equity Curve */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
              <div className="flex items-center gap-2">
                <BarChart3 className="h-4.5 w-4.5 text-emerald-600" />
                <h2 className="text-base font-semibold text-zinc-950">
                  Published Historical Reference Profile
                </h2>
              </div>
              <span className="text-xs text-zinc-400">
                Illustrative literature benchmark · Not live performance
              </span>
            </div>

            <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Ref CAGR
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-emerald-700">
                  +{strategy.metrics.cagr.toFixed(1)}%
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-400">
                  vs SPY +{strategy.metrics.benchmarkCagr.toFixed(1)}%
                </div>
              </div>

              <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Max Drawdown
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-rose-600">
                  {strategy.metrics.maxDrawdown.toFixed(1)}%
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-400">
                  Peak-to-trough
                </div>
              </div>

              <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Sharpe Ratio
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-zinc-900">
                  {strategy.metrics.sharpe.toFixed(2)}
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-400">
                  Risk-adjusted
                </div>
              </div>

              <div className="rounded-xl border border-zinc-100 bg-zinc-50/70 p-3.5">
                <div className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                  Win Rate
                </div>
                <div className="mt-1 font-mono text-xl font-bold tabular-nums text-zinc-900">
                  {strategy.metrics.winRate}%
                </div>
                <div className="mt-0.5 text-[11px] text-zinc-400">
                  {strategy.frequency} periods
                </div>
              </div>
            </div>

            <div className="mt-6 rounded-xl border border-zinc-100 bg-zinc-50/50 p-4">
              <div className="mb-2 flex items-center justify-between text-xs text-zinc-500">
                <span>Normalized Equity Trajectory (Base = 100)</span>
                <span className="font-mono font-medium text-emerald-700">
                  {strategy.equityCurve[strategy.equityCurve.length - 1]} pts
                </span>
              </div>
              <Sparkline
                data={strategy.equityCurve}
                width={640}
                height={120}
                className="h-28 w-full"
              />
            </div>
          </div>

          {/* Plain-English Rules */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-emerald-700">
                Entry Rules
              </h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700">
                {strategy.entryRules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-mono text-xs font-semibold text-emerald-700">
                      {i + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>

            <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-rose-700">
                Exit &amp; Risk Rules
              </h2>
              <ol className="mt-4 space-y-3 text-sm leading-relaxed text-zinc-700">
                {strategy.exitRules.map((rule, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-rose-50 font-mono text-xs font-semibold text-rose-700">
                      {i + 1}
                    </span>
                    <span>{rule}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* Position Sizing */}
          <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-900">
              Position Sizing &amp; Execution Notes
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-zinc-700">
              {strategy.positionSizing}
            </p>
          </div>

          {/* When It Works vs When It Fails */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-emerald-900">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>When This Strategy Works Best</span>
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-emerald-950/80">
                {strategy.whenItWorks.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200/80 bg-amber-50/40 p-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-amber-900">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <span>When It Fails / Key Risks</span>
              </div>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-amber-950/80">
                {strategy.whenItFails.map((item, i) => (
                  <li key={i}>• {item}</li>
                ))}
              </ul>
            </div>
          </div>

          {/* Runnable Code Templates */}
          <div className="space-y-3">
            <div>
              <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
                Starter Code (Python &amp; TradingView Pine Script)
              </h2>
              <p className="mt-1 text-xs text-zinc-500">
                Copy and run locally with <code className="font-mono">yfinance</code> or paste directly into TradingView Pine Editor to test custom parameters.
              </p>
            </div>
            <CodeTabs
              pythonCode={strategy.pythonCode}
              pineScript={strategy.pineScript}
            />
          </div>
        </article>

        {/* Right Sidebar: Sponsors & Newsletter */}
        <aside className="space-y-5 lg:col-span-4">
          <div className="sticky top-22 space-y-5">
            {SIDEBAR_SPONSORS.map((sp) => (
              <div
                key={sp.id}
                className="rounded-2xl border border-zinc-200 bg-white p-5 shadow-2xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-md bg-zinc-100 px-2 py-0.5 text-[11px] font-semibold text-zinc-700">
                    <Sparkles className="h-3 w-3 text-amber-500" />
                    {sp.badge}
                  </span>
                </div>
                <h3 className="mt-3 text-sm font-semibold text-zinc-950">
                  {sp.name}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-zinc-600">
                  {sp.tagline}
                </p>
                <Link
                  href={sp.href}
                  className="mt-4 inline-flex w-full items-center justify-center gap-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs font-semibold text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-100"
                >
                  <span>{sp.ctaText}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            ))}

            {/* Sidebar Newsletter */}
            <div className="rounded-2xl border border-zinc-200 bg-zinc-950 p-5 text-white shadow-sm">
              <h3 className="text-sm font-semibold">
                Get 1 Backtested US Strategy Every Sunday
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-400">
                Clean rules, drawdown autopsy, and Python notebook included.
                Zero spam.
              </p>
              <div className="mt-4">
                <NewsletterBox compact />
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Related Strategies */}
      {related.length > 0 && (
        <section className="mt-16 border-t border-zinc-200 pt-10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold tracking-tight text-zinc-950">
              More {category?.name} Strategies
            </h2>
            {category && (
              <Link
                href={`/categories/${category.id}`}
                className="text-xs font-semibold text-emerald-700 hover:underline"
              >
                View all →
              </Link>
            )}
          </div>
          <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-3">
            {related.map((s) => (
              <StrategyCard key={s.slug} strategy={s} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
