import { Suspense } from "react";
import type { Metadata } from "next";
import { getAllStrategies } from "@/lib/strategies";
import { CompareClient } from "@/components/CompareClient";

export const metadata: Metadata = {
  title: "Compare US Stock & ETF Trading Strategies Side-by-Side",
  description:
    "Overlay equity curves and compare CAGR, Max Drawdown, Sharpe ratio, rebalance frequency, and market-regime risks across top US stock and ETF strategies.",
};

export default function ComparePage() {
  const strategies = getAllStrategies();

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
          Interactive Head-to-Head
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-zinc-950 sm:text-4xl">
          Compare US Stock &amp; ETF Strategies
        </h1>
        <p className="mt-3 text-base leading-relaxed text-zinc-600">
          Put up to three systematic strategies side-by-side to evaluate
          drawdowns, risk-adjusted returns, ticker universes, and failure modes.
        </p>
      </div>

      <div className="mt-8">
        <Suspense
          fallback={
            <div className="h-96 animate-pulse rounded-2xl bg-zinc-100" />
          }
        >
          <CompareClient strategies={strategies} />
        </Suspense>
      </div>
    </div>
  );
}
