import Link from "next/link";
import { ArrowUpRight, Flame } from "lucide-react";
import { Strategy } from "@/types/strategy";
import { getCategoryById } from "@/data/categories";
import { Sparkline } from "@/components/Sparkline";

export function StrategyCard({ strategy }: { strategy: Strategy }) {
  const category = getCategoryById(strategy.category);
  const isYahoo =
    strategy.dataSource === "yahoo-backtest" ||
    strategy.metrics.period.includes("Yahoo");

  return (
    <Link
      href={`/strategies/${strategy.slug}`}
      className="group flex flex-col justify-between rounded-2xl border border-zinc-200/90 bg-white p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-zinc-300 hover:shadow-md"
    >
      <div>
        {/* Top Row: Category + Frequency + Data Provenance */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-700">
              {category?.shortName ?? strategy.category}
            </span>
            <span className="rounded-md bg-zinc-50 px-2 py-0.5 text-xs font-medium text-zinc-600 ring-1 ring-inset ring-zinc-200/80">
              {strategy.frequency}
            </span>
            {isYahoo && (
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200/80">
                Yahoo Backtest
              </span>
            )}
          </div>
          {strategy.featured && (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-xs font-semibold text-amber-800 ring-1 ring-inset ring-amber-200/80">
              <Flame className="h-3 w-3" />
              Popular
            </span>
          )}
        </div>

        {/* Title & Tagline */}
        <div className="mt-3 flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold tracking-tight text-zinc-950 transition-colors group-hover:text-emerald-700">
            {strategy.shortName}
          </h3>
          <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-zinc-500 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-emerald-600" />
        </div>
        <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-zinc-600">
          {strategy.tagline}
        </p>

        {/* Tickers */}
        <div className="mt-3.5 flex flex-wrap gap-1.5">
          {strategy.tickers.slice(0, 4).map((ticker) => (
            <span
              key={ticker}
              className="rounded-md border border-zinc-200/80 bg-zinc-50 px-1.5 py-0.5 font-mono text-xs font-medium text-zinc-700"
            >
              {ticker}
            </span>
          ))}
          {strategy.tickers.length > 4 && (
            <span className="px-1 py-0.5 font-mono text-xs text-zinc-600">
              +{strategy.tickers.length - 4}
            </span>
          )}
        </div>
      </div>

      {/* Bottom Metrics + Sparkline */}
      <div className="mt-5 border-t border-zinc-100 pt-4">
        <div className="flex items-end justify-between gap-3">
          <div className="grid grid-cols-3 gap-3">
            <div>
              <div className="text-xs font-medium text-zinc-600">
                {isYahoo ? "CAGR" : "Ref CAGR"}
              </div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-emerald-700">
                +{strategy.metrics.cagr.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-zinc-600">Max DD</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-rose-600">
                {strategy.metrics.maxDrawdown.toFixed(1)}%
              </div>
            </div>
            <div>
              <div className="text-xs font-medium text-zinc-600">Sharpe</div>
              <div className="mt-0.5 font-mono text-sm font-semibold tabular-nums text-zinc-800">
                {strategy.metrics.sharpe.toFixed(2)}
              </div>
            </div>
          </div>

          <Sparkline
            data={strategy.equityCurve}
            width={88}
            height={34}
            className="w-20 shrink-0"
          />
        </div>
      </div>
    </Link>
  );
}
