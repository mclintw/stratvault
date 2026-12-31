"use client";

import { useMemo, useState } from "react";
import { BarChart3, TrendingDown, CheckCircle2, BookOpen } from "lucide-react";

interface PerformanceChartsProps {
  equityCurve: number[];
  cagr: number;
  maxDrawdown: number;
  period: string;
  dataSource?: "yahoo-backtest" | "literature-ref";
  lastUpdated?: string;
}

export function PerformanceCharts({
  equityCurve,
  cagr,
  maxDrawdown,
  period,
  dataSource,
  lastUpdated,
}: PerformanceChartsProps) {
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);

  const isYahoo = dataSource === "yahoo-backtest" || period.includes("Yahoo");

  // Compute underwater drawdown series (%) from equity curve
  const drawdowns = useMemo(() => {
    let peak = equityCurve[0] || 100;
    return equityCurve.map((val) => {
      if (val > peak) peak = val;
      return Number((((val - peak) / peak) * 100).toFixed(1));
    });
  }, [equityCurve]);

  const W = 680;
  const eqH = 170;
  const ddH = 92;
  const padL = 48;
  const padR = 16;
  const padT = 14;
  const padB = 24;

  const minEq = Math.min(90, ...equityCurve);
  const maxEq = Math.max(115, ...equityCurve);
  const eqRange = maxEq - minEq || 1;

  const eqPoints = equityCurve.map((val, i) => {
    const x = padL + (i / (equityCurve.length - 1)) * (W - padL - padR);
    const y = padT + (1 - (val - minEq) / eqRange) * (eqH - padT - padB);
    return { x, y, val, dd: drawdowns[i] };
  });

  const eqLine = eqPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const eqArea = `${eqLine} L ${eqPoints[eqPoints.length - 1].x.toFixed(1)} ${(eqH - padB).toFixed(1)} L ${eqPoints[0].x.toFixed(1)} ${(eqH - padB).toFixed(1)} Z`;

  const worstDd = Math.min(-5, ...drawdowns, maxDrawdown);
  const ddRange = Math.abs(worstDd) || 10;

  const ddPoints = drawdowns.map((dd, i) => {
    const x = padL + (i / (drawdowns.length - 1)) * (W - padL - padR);
    const y = padT + (Math.abs(dd) / ddRange) * (ddH - padT - padB);
    return { x, y, dd };
  });

  const ddLine = ddPoints
    .map((p, i) => `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ");
  const ddArea = `M ${ddPoints[0].x.toFixed(1)} ${padT} ${ddPoints
    .map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
    .join(" ")} L ${ddPoints[ddPoints.length - 1].x.toFixed(1)} ${padT} Z`;

  const activeIdx = hoverIdx ?? eqPoints.length - 1;
  const activePt = eqPoints[activeIdx];
  const eqYTicks = [minEq, minEq + eqRange * 0.5, maxEq];

  // Parse start/end years from period string if present
  const yearMatch = period.match(/(\d{4})[–-](\d{4})/);
  const xStartLabel = isYahoo && yearMatch ? yearMatch[1] : "Year 0";
  const xMidLabel =
    isYahoo && yearMatch
      ? String(Math.round((Number(yearMatch[1]) + Number(yearMatch[2])) / 2))
      : "Year 5";
  const xEndLabel = isYahoo && yearMatch ? yearMatch[2] : "Year 10";

  return (
    <div className="space-y-5">
      {/* Clear, Non-Contradictory Data Provenance Header */}
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          <BarChart3 className="h-4.5 w-4.5 text-emerald-600" />
          <h2 className="text-base font-semibold text-zinc-950">
            {isYahoo
              ? "Yahoo Finance Historical Backtest"
              : "10-Year Literature Reference Profile"}
          </h2>
          {isYahoo ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-800 ring-1 ring-inset ring-emerald-200">
              <CheckCircle2 className="h-3 w-3" />
              Backtested · Updated {lastUpdated ?? "2026-12-31"}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-medium text-zinc-700">
              <BookOpen className="h-3 w-3" />
              Literature Reference
            </span>
          )}
        </div>
        <span className="text-xs text-zinc-600">
          Historical simulation only · Past performance ≠ future results
        </span>
      </div>

      {/* Interactive Equity Curve */}
      <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-medium text-zinc-700">
            {isYahoo
              ? `Equity Curve (${period}, Base = 100)`
              : `10-Year Normalized Trajectory (Base = 100, +${cagr.toFixed(1)}% CAGR)`}
          </span>
          <div className="flex items-center gap-3 font-mono tabular-nums">
            <span className="font-semibold text-emerald-700">
              Equity: {activePt.val.toFixed(1)}
            </span>
            <span className="font-semibold text-rose-600">
              Drawdown: {activePt.dd.toFixed(1)}%
            </span>
          </div>
        </div>

        <svg
          viewBox={`0 0 ${W} ${eqH}`}
          className="h-44 w-full select-none"
          fill="none"
          onMouseLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`Equity curve ending at ${equityCurve[equityCurve.length - 1]}`}
        >
          <defs>
            <linearGradient id="eqGradDetail" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
            </linearGradient>
          </defs>

          {eqYTicks.map((tick, idx) => {
            const y = padT + (1 - (tick - minEq) / eqRange) * (eqH - padT - padB);
            return (
              <g key={idx}>
                <line
                  x1={padL}
                  x2={W - padR}
                  y1={y}
                  y2={y}
                  stroke="#e4e4e7"
                  strokeDasharray="3 3"
                />
                <text
                  x={padL - 8}
                  y={y + 4}
                  textAnchor="end"
                  fill="#52525b"
                  fontSize="10"
                  fontFamily="ui-monospace, monospace"
                >
                  {Math.round(tick)}
                </text>
              </g>
            );
          })}

          <path d={eqArea} fill="url(#eqGradDetail)" />
          <path
            d={eqLine}
            stroke="#059669"
            strokeWidth="2.25"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Active indicator */}
          <line
            x1={activePt.x}
            x2={activePt.x}
            y1={padT}
            y2={eqH - padB}
            stroke="#a1a1aa"
            strokeDasharray="2 2"
          />
          <circle cx={activePt.x} cy={activePt.y} r="4.5" fill="#059669" stroke="#ffffff" strokeWidth="2" />

          {/* X-axis labels */}
          <text x={padL} y={eqH - 6} fill="#52525b" fontSize="10" fontFamily="ui-monospace, monospace">
            {xStartLabel}
          </text>
          <text x={(padL + W - padR) / 2} y={eqH - 6} textAnchor="middle" fill="#52525b" fontSize="10" fontFamily="ui-monospace, monospace">
            {xMidLabel}
          </text>
          <text x={W - padR} y={eqH - 6} textAnchor="end" fill="#52525b" fontSize="10" fontFamily="ui-monospace, monospace">
            {xEndLabel}
          </text>

          {/* Invisible hover columns */}
          {eqPoints.map((p, i) => {
            const colW = (W - padL - padR) / eqPoints.length;
            return (
              <rect
                key={i}
                x={p.x - colW / 2}
                y={padT}
                width={colW}
                height={eqH - padT - padB}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>

      {/* Dedicated Underwater Drawdown Chart */}
      <div className="rounded-xl border border-zinc-200/80 bg-zinc-50/50 p-4">
        <div className="mb-1.5 flex items-center justify-between text-xs">
          <span className="inline-flex items-center gap-1.5 font-medium text-zinc-700">
            <TrendingDown className="h-3.5 w-3.5 text-rose-600" />
            Historical Underwater Drawdown Profile (%)
          </span>
          <span className="font-mono font-semibold text-rose-600 tabular-nums">
            Max Drawdown: {maxDrawdown.toFixed(1)}%
          </span>
        </div>

        <svg
          viewBox={`0 0 ${W} ${ddH}`}
          className="h-24 w-full select-none"
          fill="none"
          onMouseLeave={() => setHoverIdx(null)}
          role="img"
          aria-label={`Underwater drawdown chart with maximum drawdown ${maxDrawdown}%`}
        >
          <line x1={padL} x2={W - padR} y1={padT} y2={padT} stroke="#d4d4d8" />
          <text x={padL - 8} y={padT + 4} textAnchor="end" fill="#52525b" fontSize="10" fontFamily="ui-monospace, monospace">
            0%
          </text>
          <line
            x1={padL}
            x2={W - padR}
            y1={ddH - padB}
            y2={ddH - padB}
            stroke="#fecdd3"
            strokeDasharray="3 3"
          />
          <text x={padL - 8} y={ddH - padB + 4} textAnchor="end" fill="#e11d48" fontSize="10" fontFamily="ui-monospace, monospace">
            {Math.round(worstDd)}%
          </text>

          <path d={ddArea} fill="#ffe4e6" opacity="0.8" />
          <path d={ddLine} stroke="#e11d48" strokeWidth="1.75" strokeLinejoin="round" />

          <circle
            cx={ddPoints[activeIdx].x}
            cy={ddPoints[activeIdx].y}
            r="3.5"
            fill="#e11d48"
            stroke="#ffffff"
            strokeWidth="1.5"
          />

          {ddPoints.map((p, i) => {
            const colW = (W - padL - padR) / ddPoints.length;
            return (
              <rect
                key={i}
                x={p.x - colW / 2}
                y={padT}
                width={colW}
                height={ddH - padT - padB}
                fill="transparent"
                onMouseEnter={() => setHoverIdx(i)}
              />
            );
          })}
        </svg>
      </div>
    </div>
  );
}
