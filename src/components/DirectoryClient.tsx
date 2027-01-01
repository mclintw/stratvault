"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  Search,
  SlidersHorizontal,
  Sparkles,
  ArrowUpRight,
  X,
  Clock,
  CheckCircle2,
} from "lucide-react";
import {
  Strategy,
  StrategyCategoryId,
  DifficultyLevel,
  RebalanceFrequency,
} from "@/types/strategy";
import { CATEGORIES } from "@/data/categories";
import { StrategyCard } from "@/components/StrategyCard";

interface DirectoryClientProps {
  strategies: Strategy[];
  initialCategory?: StrategyCategoryId | "all";
}

type SortKey = "popular" | "cagr" | "drawdown" | "sharpe";
type DataFilter = "all" | "yahoo";

const COMMON_TYPOS: Record<string, string> = {
  duel: "dual",
  momemtum: "momentum",
  mometum: "momentum",
  reversoin: "reversion",
  divdend: "dividend",
  bolinger: "bollinger",
  volatilty: "volatility",
  allweather: "all weather",
};

function matchesWordPrefix(text: string, token: string): boolean {
  const lower = text.toLowerCase();
  if (lower.startsWith(token)) return true;
  // Split into alphanumeric tokens so "rsi" does not match "aversion" or "version"
  const words = lower.split(/[^a-z0-9]+/).filter(Boolean);
  return words.some((w) => w.startsWith(token));
}

function matchesStrategyQuery(s: Strategy, rawQuery: string): boolean {
  const trimmed = rawQuery.trim().toLowerCase();
  if (!trimmed) return true;
  const tokens = trimmed
    .split(/\s+/)
    .map((t) => COMMON_TYPOS[t] ?? t)
    .flatMap((t) => t.split(/\s+/))
    .filter(Boolean);

  const haystack = [
    s.name,
    s.shortName,
    s.tagline,
    s.frequency,
    s.assetClass,
    s.authorOrSource,
    ...s.tickers,
    ...s.tags,
  ];

  return tokens.every((tok) =>
    haystack.some((field) => matchesWordPrefix(field, tok))
  );
}

export function DirectoryClient({
  strategies,
  initialCategory = "all",
}: DirectoryClientProps) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<StrategyCategoryId | "all">(
    initialCategory
  );
  const [difficulty, setDifficulty] = useState<DifficultyLevel | "all">("all");
  const [frequency, setFrequency] = useState<RebalanceFrequency | "all">("all");
  const [dataFilter, setDataFilter] = useState<DataFilter>("all");
  const [sortBy, setSortBy] = useState<SortKey>("popular");
  const [visibleCount, setVisibleCount] = useState(18);
  const hydrated = useRef(false);

  // Hydrate filters from URL on client mount without triggering Next.js SSR Suspense bailout
  useEffect(() => {
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get("q");
    if (q) setQuery(q);
    const cat = sp.get("cat");
    if (cat && CATEGORIES.some((c) => c.id === cat)) {
      setCategory(cat as StrategyCategoryId);
    }
    const diff = sp.get("diff") as DifficultyLevel | null;
    if (diff && ["Beginner", "Intermediate", "Advanced"].includes(diff)) {
      setDifficulty(diff);
    }
    const freq = sp.get("freq") as RebalanceFrequency | null;
    if (freq && ["Intraday", "Daily", "Weekly", "Monthly", "Quarterly", "Annual"].includes(freq)) {
      setFrequency(freq);
    }
    if (sp.get("data") === "yahoo") setDataFilter("yahoo");
    const sort = sp.get("sort") as SortKey | null;
    if (sort && ["popular", "cagr", "drawdown", "sharpe"].includes(sort)) {
      setSortBy(sort);
    }
    hydrated.current = true;
  }, []);

  // Sync active filters to URL so Back button & shared URLs preserve state
  useEffect(() => {
    if (!hydrated.current) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (category !== initialCategory && category !== "all") params.set("cat", category);
    if (difficulty !== "all") params.set("diff", difficulty);
    if (frequency !== "all") params.set("freq", frequency);
    if (dataFilter !== "all") params.set("data", dataFilter);
    if (sortBy !== "popular") params.set("sort", sortBy);

    const qs = params.toString();
    const target = qs ? `${window.location.pathname}?${qs}` : window.location.pathname;
    window.history.replaceState(null, "", target);
  }, [query, category, difficulty, frequency, dataFilter, sortBy, initialCategory]);

  // Base list after search, difficulty, frequency, and dataSource (used for dynamic category counts!)
  const baseFiltered = useMemo(() => {
    return strategies.filter((s) => {
      if (difficulty !== "all" && s.difficulty !== difficulty) return false;
      if (frequency !== "all" && s.frequency !== frequency) return false;
      if (dataFilter === "yahoo") {
        const isYahoo =
          s.dataSource === "yahoo-backtest" || s.metrics.period.includes("Yahoo");
        if (!isYahoo) return false;
      }
      return matchesStrategyQuery(s, query);
    });
  }, [strategies, query, difficulty, frequency, dataFilter]);

  const filtered = useMemo(() => {
    const list =
      category === "all"
        ? baseFiltered
        : baseFiltered.filter((s) => s.category === category);

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case "cagr":
          return b.metrics.cagr - a.metrics.cagr;
        case "drawdown":
          return b.metrics.maxDrawdown - a.metrics.maxDrawdown;
        case "sharpe":
          return b.metrics.sharpe - a.metrics.sharpe;
        case "popular":
        default:
          return b.upvotes - a.upvotes;
      }
    });
  }, [baseFiltered, category, sortBy]);

  const hasActiveFilters =
    Boolean(query.trim()) ||
    category !== "all" ||
    difficulty !== "all" ||
    frequency !== "all" ||
    dataFilter !== "all";

  const displayed = hasActiveFilters ? filtered : filtered.slice(0, visibleCount);

  return (
    <div className="space-y-6">
      {/* Search & Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-zinc-200 bg-white p-3 shadow-2xs lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <label htmlFor="strategy-search" className="sr-only">
            Search US stock and ETF strategies
          </label>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
          <input
            id="strategy-search"
            name="q"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search strategies, tickers (SPY, TQQQ, GLD), or concepts (RSI, 200-SMA)..."
            className="h-10 w-full rounded-xl bg-zinc-50 pl-10 pr-9 text-sm text-zinc-900 outline-none ring-1 ring-inset ring-zinc-200/80 transition-all placeholder:text-zinc-500 focus:bg-white focus:ring-emerald-500"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer text-zinc-500 hover:text-zinc-800"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
            <SlidersHorizontal className="h-3.5 w-3.5 text-zinc-500" />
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

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
            <Clock className="h-3.5 w-3.5 text-zinc-500" />
            <label htmlFor="frequency-select" className="sr-only">
              Trading Frequency
            </label>
            <select
              id="frequency-select"
              value={frequency}
              onChange={(e) =>
                setFrequency(e.target.value as RebalanceFrequency | "all")
              }
              className="cursor-pointer bg-transparent font-medium text-zinc-800 outline-none"
            >
              <option value="all">All Frequencies</option>
              <option value="Intraday">Intraday</option>
              <option value="Daily">Daily</option>
              <option value="Monthly">Monthly</option>
              <option value="Quarterly">Quarterly</option>
              <option value="Annual">Annual</option>
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              setDataFilter((prev) => (prev === "yahoo" ? "all" : "yahoo"))
            }
            aria-pressed={dataFilter === "yahoo"}
            className={`inline-flex cursor-pointer items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
              dataFilter === "yahoo"
                ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
            }`}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            <span>Yahoo Backtested</span>
          </button>

          <div className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-zinc-50 px-3 py-2 text-xs text-zinc-700">
            <span className="text-zinc-600">Sort:</span>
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
              <option value="cagr">Highest CAGR</option>
              <option value="drawdown">Lowest Drawdown</option>
            </select>
          </div>
        </div>
      </div>

      {/* Category Pills with Dynamic Counts */}
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setCategory("all")}
          className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
            category === "all"
              ? "bg-zinc-950 text-white shadow-2xs"
              : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950"
          }`}
        >
          All Strategies ({baseFiltered.length})
        </button>
        {CATEGORIES.map((cat) => {
          const count = baseFiltered.filter((s) => s.category === cat.id).length;
          const active = category === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setCategory(cat.id)}
              className={`cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                active
                  ? "bg-zinc-950 text-white shadow-2xs"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:text-zinc-950"
              }`}
            >
              {cat.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-zinc-600">
        <span>
          Showing{" "}
          <strong className="font-semibold text-zinc-900">
            {displayed.length}
          </strong>{" "}
          of{" "}
          <strong className="font-semibold text-zinc-900">
            {filtered.length}
          </strong>{" "}
          {filtered.length === 1 ? "strategy" : "strategies"}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setDifficulty("all");
              setFrequency("all");
              setDataFilter("all");
            }}
            className="cursor-pointer font-semibold text-emerald-700 hover:underline"
          >
            Reset all filters
          </button>
        )}
      </div>

      {/* Grid with Honest Native Sponsored Card */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 bg-white p-12 text-center">
          <p className="text-sm font-medium text-zinc-900">
            No strategies match your filters.
          </p>
          <p className="mt-1 text-xs text-zinc-600">
            Try clearing your search or switching to another category.
          </p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {displayed.slice(0, 2).map((strategy) => (
              <StrategyCard key={strategy.slug} strategy={strategy} />
            ))}

            {/* Native Sponsored Card linking directly to $350 card package */}
            <Link
              href="/sponsor?plan=card#book"
              className="group flex flex-col justify-between rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50/70 via-white to-teal-50/50 p-5 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-emerald-300 hover:shadow-md"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 rounded-md bg-emerald-100 px-2 py-0.5 text-xs font-semibold uppercase tracking-wide text-emerald-800">
                    <Sparkles className="h-3 w-3" />
                    Sponsor Slot Open
                  </span>
                  <span className="font-mono text-xs font-semibold text-emerald-800">
                    $350/wk
                  </span>
                </div>
                <h3 className="mt-3 text-base font-semibold tracking-tight text-zinc-950 group-hover:text-emerald-700">
                  Put Your Broker, Data API, or Backtest Tool Here
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                  Reach systematic US stock &amp; ETF traders actively researching
                  Python backtests, TradingView scripts, and quantitative models.
                </p>
              </div>
              <div className="mt-5 flex items-center justify-between border-t border-emerald-100 pt-4 text-xs font-semibold text-emerald-800">
                <span>Reserve this $350/wk native slot</span>
                <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </div>
            </Link>

            {displayed.slice(2).map((strategy) => (
              <StrategyCard key={strategy.slug} strategy={strategy} />
            ))}
          </div>

          {!hasActiveFilters && visibleCount < filtered.length && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="cursor-pointer rounded-xl border border-zinc-200 bg-white px-6 py-2.5 text-sm font-semibold text-zinc-800 shadow-2xs transition-colors hover:border-zinc-300 hover:bg-zinc-50"
              >
                Show All {filtered.length} Strategies
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
