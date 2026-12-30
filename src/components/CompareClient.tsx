"use client";

import { useMemo, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  GitCompareArrows,
  Share2,
  Check,
  Plus,
  X,
  ArrowUpRight,
  Trophy,
} from "lucide-react";
import { Strategy } from "@/types/strategy";
import { getCategoryById } from "@/data/categories";

const SERIES_COLORS = [
  { stroke: "#059669", bg: "bg-emerald-500", text: "text-emerald-700", ring: "ring-emerald-200" },
  { stroke: "#4f46e5", bg: "bg-indigo-500", text: "text-indigo-700", ring: "ring-indigo-200" },
  { stroke: "#d97706", bg: "bg-amber-500", text: "text-amber-700", ring: "ring-amber-200" },
];

const PRESETS = [
  {
    label: "Dual Momentum vs All Weather",
    slugs: ["dual-momentum-gem", "all-weather-portfolio"],
  },
  {
    label: "200-SMA TQQQ vs Connors RSI(2)",
    slugs: ["leveraged-etf-200sma-rotation", "connors-rsi2-mean-reversion"],
  },
  {
    label: "Golden Butterfly vs Permanent vs GTAA-5",
    slugs: ["golden-butterfly-portfolio", "permanent-portfolio-browne", "meb-faber-gtaa-200sma"],
  },
  {
    label: "PEAD vs VIX Contango",
    slugs: ["pead-post-earnings-drift", "vix-volatility-risk-premium"],
  },
];

export function CompareClient({ strategies }: { strategies: Strategy[] }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const initialSlugs = useMemo(() => {
    const param = searchParams.get("s");
    if (param) {
      const valid = param
        .split(",")
        .filter((slug) => strategies.some((s) => s.slug === slug))
        .slice(0, 3);
      if (valid.length >= 2) return valid;
      if (valid.length === 1) {
        const second =
          strategies.find((s) => s.slug !== valid[0])?.slug ?? valid[0];
        return [valid[0], second];
      }
    }
    return ["dual-momentum-gem", "all-weather-portfolio"];
  }, [searchParams, strategies]);

  const [selectedSlugs, setSelectedSlugs] = useState<string[]>(initialSlugs);
  const [copied, setCopied] = useState(false);

  const selected = useMemo(
    () =>
      selectedSlugs
        .map((slug) => strategies.find((s) => s.slug === slug))
        .filter((s): s is Strategy => Boolean(s)),
    [selectedSlugs, strategies]
  );

  function updateSlugs(next: string[]) {
    setSelectedSlugs(next);
    const params = new URLSearchParams();
    params.set("s", next.join(","));
    router.replace(`/compare?${params.toString()}`, { scroll: false });
  }

  function handleSelectChange(index: number, newSlug: string) {
    const next = [...selectedSlugs];
    next[index] = newSlug;
    updateSlugs(next);
  }

  function addThirdSlot() {
    if (selectedSlugs.length >= 3) return;
    const candidate = strategies.find((s) => !selectedSlugs.includes(s.slug));
    if (candidate) updateSlugs([...selectedSlugs, candidate.slug]);
  }

  function removeSlot(index: number) {
    if (selectedSlugs.length <= 2) return;
    updateSlugs(selectedSlugs.filter((_, i) => i !== index));
  }

  async function copyShareLink() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore
    }
  }

  // Multi-line SVG chart geometry
  const chartW = 760;
  const chartH = 240;
  const padL = 44;
  const padR = 20;
  const padT = 16;
  const padB = 28;

  const allPoints = selected.flatMap((s) => s.equityCurve);
  const minVal = Math.min(95, ...allPoints);
  const maxVal = Math.max(120, ...allPoints);
  const range = maxVal - minVal || 1;

  const yTicks = [minVal, minVal + range * 0.33, minVal + range * 0.66, maxVal];

  const bestCagr = Math.max(...selected.map((s) => s.metrics.cagr));
  const bestDd = Math.max(...selected.map((s) => s.metrics.maxDrawdown)); // least negative
  const bestSharpe = Math.max(...selected.map((s) => s.metrics.sharpe));
  const bestWinRate = Math.max(...selected.map((s) => s.metrics.winRate));

  return (
    <div className="space-y-8">
      {/* Quick Presets */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
            Popular Matchups:
          </span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => updateSlugs(p.slugs)}
              className="cursor-pointer rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700 transition-colors hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-800"
            >
              {p.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={copyShareLink}
          className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-zinc-700 shadow-2xs transition-colors hover:bg-zinc-50"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-emerald-600" />
              <span className="text-emerald-700">Link Copied</span>
            </>
          ) : (
            <>
              <Share2 className="h-3.5 w-3.5" />
              <span>Share Comparison</span>
            </>
          )}
        </button>
      </div>

      {/* Strategy Selectors */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        {selectedSlugs.map((slug, idx) => {
          const color = SERIES_COLORS[idx];
          return (
            <div
              key={idx}
              className="flex items-center gap-2.5 rounded-2xl border border-zinc-200 bg-white p-3.5 shadow-2xs"
            >
              <span className={`h-3 w-3 shrink-0 rounded-full ${color.bg}`} />
              <select
                aria-label={`Select strategy ${idx + 1}`}
                value={slug}
                onChange={(e) => handleSelectChange(idx, e.target.value)}
                className="w-full cursor-pointer bg-transparent text-sm font-semibold text-zinc-950 outline-none"
              >
                {strategies.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.shortName} ({s.metrics.cagr >= 0 ? "+" : ""}
                    {s.metrics.cagr}% CAGR)
                  </option>
                ))}
              </select>
              {selectedSlugs.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeSlot(idx)}
                  aria-label="Remove strategy"
                  className="cursor-pointer rounded-lg p-1 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
          );
        })}

        {selectedSlugs.length < 3 && (
          <button
            type="button"
            onClick={addThirdSlot}
            className="flex cursor-pointer items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/70 p-3.5 text-sm font-medium text-zinc-600 transition-colors hover:border-emerald-400 hover:bg-emerald-50/50 hover:text-emerald-800"
          >
            <Plus className="h-4 w-4" />
            <span>Add 3rd Strategy</span>
          </button>
        )}
      </div>

      {/* Multi-Line Equity Curve Overlay Chart */}
      <div className="rounded-2xl border border-zinc-200 bg-white p-6 shadow-2xs">
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div className="flex items-center gap-2">
            <GitCompareArrows className="h-4.5 w-4.5 text-emerald-600" />
            <h2 className="text-base font-semibold text-zinc-950">
              Normalized Equity Trajectory Overlay (Base = 100)
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs">
            {selected.map((s, idx) => (
              <div key={s.slug} className="flex items-center gap-1.5 font-medium text-zinc-700">
                <span className={`h-2.5 w-2.5 rounded-full ${SERIES_COLORS[idx].bg}`} />
                <span>{s.shortName}</span>
                <span className="font-mono text-zinc-400">
                  ({s.equityCurve[s.equityCurve.length - 1]} pts)
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-5 overflow-x-auto">
          <svg
            viewBox={`0 0 ${chartW} ${chartH}`}
            className="h-60 w-full min-w-[520px]"
            fill="none"
          >
            {/* Horizontal grid lines & Y labels */}
            {yTicks.map((tick, i) => {
              const y =
                padT + (1 - (tick - minVal) / range) * (chartH - padT - padB);
              return (
                <g key={i}>
                  <line
                    x1={padL}
                    x2={chartW - padR}
                    y1={y}
                    y2={y}
                    stroke="#e4e4e7"
                    strokeDasharray="3 3"
                  />
                  <text
                    x={padL - 8}
                    y={y + 4}
                    textAnchor="end"
                    fill="#71717a"
                    fontSize="10"
                    fontFamily="ui-monospace, monospace"
                  >
                    {Math.round(tick)}
                  </text>
                </g>
              );
            })}

            {/* Curves */}
            {selected.map((s, idx) => {
              const pts = s.equityCurve.map((val, i) => {
                const x =
                  padL +
                  (i / (s.equityCurve.length - 1)) * (chartW - padL - padR);
                const y =
                  padT + (1 - (val - minVal) / range) * (chartH - padT - padB);
                return { x, y };
              });
              const d = pts
                .map(
                  (p, i) =>
                    `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`
                )
                .join(" ");
              const last = pts[pts.length - 1];
              return (
                <g key={s.slug}>
                  <path
                    d={d}
                    stroke={SERIES_COLORS[idx].stroke}
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle
                    cx={last.x}
                    cy={last.y}
                    r="4"
                    fill={SERIES_COLORS[idx].stroke}
                  />
                </g>
              );
            })}
          </svg>
        </div>
        <p className="mt-2 text-[11px] text-zinc-400">
          Illustrative literature reference trajectories normalized to 100 at period start. Always verify on identical date ranges before live allocation.
        </p>
      </div>

      {/* Side-by-Side Comparison Matrix */}
      <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xs">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <thead>
              <tr className="border-b border-zinc-200 bg-zinc-50/80">
                <th className="w-44 px-5 py-4 text-xs font-semibold uppercase tracking-wider text-zinc-500">
                  Metric / Rule
                </th>
                {selected.map((s, idx) => (
                  <th key={s.slug} className="px-5 py-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={`h-2.5 w-2.5 rounded-full ${SERIES_COLORS[idx].bg}`}
                        />
                        <Link
                          href={`/strategies/${s.slug}`}
                          className="font-semibold text-zinc-950 hover:text-emerald-700"
                        >
                          {s.shortName}
                        </Link>
                      </div>
                      <Link
                        href={`/strategies/${s.slug}`}
                        className="text-zinc-400 hover:text-emerald-600"
                        title="Open full strategy"
                      >
                        <ArrowUpRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Ref CAGR
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5 font-mono font-bold tabular-nums">
                    <span
                      className={
                        s.metrics.cagr === bestCagr
                          ? "inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700"
                          : "text-zinc-800"
                      }
                    >
                      +{s.metrics.cagr.toFixed(1)}%
                      {s.metrics.cagr === bestCagr && (
                        <Trophy className="h-3 w-3 text-emerald-600" />
                      )}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Max Drawdown
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5 font-mono font-bold tabular-nums">
                    <span
                      className={
                        s.metrics.maxDrawdown === bestDd
                          ? "inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700"
                          : "text-rose-600"
                      }
                    >
                      {s.metrics.maxDrawdown.toFixed(1)}%
                      {s.metrics.maxDrawdown === bestDd && (
                        <Trophy className="h-3 w-3 text-emerald-600" />
                      )}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Sharpe Ratio
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5 font-mono font-bold tabular-nums">
                    <span
                      className={
                        s.metrics.sharpe === bestSharpe
                          ? "inline-flex items-center gap-1 rounded-md bg-emerald-50 px-2 py-0.5 text-emerald-700"
                          : "text-zinc-800"
                      }
                    >
                      {s.metrics.sharpe.toFixed(2)}
                      {s.metrics.sharpe === bestSharpe && (
                        <Trophy className="h-3 w-3 text-emerald-600" />
                      )}
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Win Rate
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5 font-mono font-semibold tabular-nums">
                    <span
                      className={
                        s.metrics.winRate === bestWinRate
                          ? "text-emerald-700"
                          : "text-zinc-800"
                      }
                    >
                      {s.metrics.winRate}%
                    </span>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Category &amp; Freq
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5 text-xs text-zinc-700">
                    {getCategoryById(s.category)?.shortName} ·{" "}
                    <span className="font-medium text-zinc-900">{s.frequency}</span> ·{" "}
                    {s.difficulty}
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-3.5 text-xs font-semibold text-zinc-500">
                  Tickers
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-3.5">
                    <div className="flex flex-wrap gap-1">
                      {s.tickers.slice(0, 5).map((t) => (
                        <span
                          key={t}
                          className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[11px] text-zinc-700"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-4 align-top text-xs font-semibold text-zinc-500">
                  When It Works
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-4 align-top text-xs leading-relaxed text-zinc-700">
                    <ul className="space-y-1.5">
                      {s.whenItWorks.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>

              <tr>
                <td className="px-5 py-4 align-top text-xs font-semibold text-zinc-500">
                  Key Risks / Failure
                </td>
                {selected.map((s) => (
                  <td key={s.slug} className="px-5 py-4 align-top text-xs leading-relaxed text-zinc-700">
                    <ul className="space-y-1.5">
                      {s.whenItFails.map((w, i) => (
                        <li key={i}>• {w}</li>
                      ))}
                    </ul>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
