"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search, SlidersHorizontal, Sparkles, ArrowUpRight, X } from "lucide-react";
import { Strategy, StrategyCategoryId, DifficultyLevel } from "@/types/strategy";
import { CATEGORIES } from "@/data/categories";
import { StrategyCard } from "@/components/StrategyCard";

interface DirectoryClientProps {
  strategies: Strategy[];
  initialCategory?: StrategyCategoryId | "all";
}

type SortKey = "popular" | "cagr" | "drawdown" | "sharpe";

export function DirectoryClient({
  strategies,
  initialCategory = "all",
}: DirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<StrategyCategoryId | "all">(
    initialCategory
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "all">("all");
  const [sortBy, setSortBy] = useState<SortKey>("popular");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = strategies.filter((s) => {
      if (category !== "all" && s.category !== category) return false;
      if (difficulty !== "all" && s.difficulty !== difficulty) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.shortName.toLowerCase().includes(q) ||
        s.tagline.toLowerCase().includes(q) ||
        s.tickers.some((t) => t.toLowerCase().includes(q)) ||
        s.tags.some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "cagr":
          return b.metrics.cagr - a.metrics.cagr;
        case "drawdown":
          return b.metrics.maxDrawdown - a.metrics.maxDrawdown; // less negative first
        case "sharpe":
          return b.metrics.sharpe - a.metrics.sharpe;
        case "popular":
        default:
          return b.upvotes - a.upvotes;
      }
    });
  }, [strategies, query, category, difficulty, sortBy]);

  return (
    <div className="space-y-6">
      {/* Search & Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            id="strategy-search"
            name="q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search strategies, tickers (SPY, TQQQ, GLD), or concepts (RSI, 200-SMA)..."
            className="h-10 w-full rounded-xl bg-zinc-50 pl-10 pr-9 text-sm text-zinc-900 outline-none ring-1 ring-inset ring-zinc-200/80 transition-all placeholder:text-zinc-400 focus:bg-white focus:ring-emerald-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-400 hover:text-zinc-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-400" />
            <label htmlFor="difficulty-select" className="sr-only">
              Difficulty
            </label>
            <select
              id="difficulty-select"
              value={difficulty}
              onChange={(e) =>
                setDifficulty(e.target.value as DifficultyLevel | "all")
              }
              className="cursor-pointer bg-transparent font-medium text-zinc-800 outline-none"
            >
              <option value="all">All Levels</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Advanced">Advanced</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-600">
            <span className="text-zinc-400">Sort:</span>
            <label htmlFor="sort-select" className="sr-only">
              Sort by
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="cursor-pointer bg-transparent font-medium text-zinc-800 outline-none"
            >
              <option value="popular">Most Popular</option>
              <option value="sharpe">Highest Sharpe</option>
              <option value="cagr">Highest Ref CAGR</option>
              <option value="drawdown">Lowest Drawdown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            category === "all"
              ? "bg-zinc-950 text-white shadow-2xs"
              : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
          }`}
        >
          All Strategies ({strategies.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = strategies.filter((s) => s.category === cat.id).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "bg-zinc-950 text-white shadow-2xs"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:text-zinc-950"
              }`}
            >
              {cat.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-zinc-500">
        <span>
          Showing <strong className="font-semibold text-zinc-900">{filtered.length}</strong>{" "}
          {filtered.length === 1 ? "strategy" : "strategies"}
        </span>
        {(query || category !== "all" || difficulty !== "all") && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setDifficulty("all");
            }}
            className="cursor-pointer font-medium text-emerald-700 hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Grid with Native Sponsored Card in Slot 3 */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-zinc-900">
            No strategies match your filters.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Try clearing your search or switching to another category.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filtered.slice(0, 2).map((strategy) => (
            <StrategyCard key={strategy.slug} strategy={strategy} />
          ))}

          {/* Native Sponsored Card (OpenAlternative / AgentUseCases style) */}
          <Link
            href="/sponsor"
            className="group flex flex-col justify-between rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-emerald-800">
                  <Sparkles className="h-3 w-3" />
                  Sponsored Slot
                </span>
                <span className="font-mono text-xs font-semibold text-emerald-700">
                  $350/wk
                </span>
              </div>
              <h3 className="mt-3 text-base font-semibold tracking-tight text-zinc-950 group-hover:text-emerald-700">
                Put Your Broker, Data API, or Backtest Tool Here
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                Reach systematic US stock & ETF traders actively researching
                Python backtests, TradingView scripts, and quantitative models.
              </p>
            </div>
            <div className="mt-5 flex items-center justify-between border-t border-emerald-100 pt-4 text-xs font-semibold text-emerald-700">
              <span>Reserve this native slot</span>
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </div>
          </Link>

          {filtered.slice(2).map((strategy) => (
            <StrategyCard key={strategy.slug} strategy={strategy} />
          ))}
        </div>
      )}
    </div>
  );
}
