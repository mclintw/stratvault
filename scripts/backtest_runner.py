#!/usr/bin/env python3
"""
StratVault Zero-Dependency US ETF Backtest Engine (Monthly + Daily)
Fetches adjusted US ETF history from Yahoo Finance's public chart endpoint
(no pip install required) and computes real CAGR, Max Drawdown, Sharpe, Win Rate,
and 12-point normalized equity curves for 22+ core strategies.

Usage:
  python3 scripts/backtest_runner.py          # print computed metrics JSON
  python3 scripts/backtest_runner.py --apply  # update src/data/strategies.json in place
"""

import json
import math
import statistics
import sys
import urllib.request
from datetime import datetime, timezone
from pathlib import Path

DATA_PATH = Path(__file__).resolve().parent.parent / "src" / "data" / "strategies.json"


def fetch_yahoo_chart(ticker: str, range_str: str = "15y", interval: str = "1mo") -> list[dict]:
    url = f"https://query1.finance.yahoo.com/v8/finance/chart/{ticker}?range={range_str}&interval={interval}&includeAdjustedClose=true"
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 StratVault/1.0"})
    with urllib.request.urlopen(req, timeout=20) as resp:
        payload = json.loads(resp.read().decode("utf-8"))
    result = payload["chart"]["result"][0]
    timestamps = result["timestamp"]
    quote = result["indicators"]["quote"][0]
    adj = result["indicators"].get("adjclose", [{}])[0].get("adjclose") or quote["close"]

    rows = []
    for i, ts in enumerate(timestamps):
        c = quote["close"][i]
        a = adj[i]
        o = quote["open"][i]
        h = quote["high"][i]
        l = quote["low"][i]
        if a is None or c is None or a <= 0 or c <= 0:
            continue
        dt = datetime.fromtimestamp(ts, tz=timezone.utc)
        scale = a / c
        rows.append({
            "date": dt.strftime("%Y-%m-%d"),
            "ym": dt.strftime("%Y-%m"),
            "dow": dt.weekday(),  # 0=Mon, 1=Tue
            "open": float(o) * scale if o else float(a),
            "high": float(h) * scale if h else float(a),
            "low": float(l) * scale if l else float(a),
            "close": float(a),
        })
    return rows


def fetch_monthly_adjclose(ticker: str, years: str = "15y") -> dict[str, float]:
    rows = fetch_yahoo_chart(ticker, years, "1mo")
    return {r["ym"]: r["close"] for r in rows}


def align_series(series_map: dict[str, dict[str, float]]) -> tuple[list[str], dict[str, list[float]]]:
    common = sorted(set.intersection(*(set(v.keys()) for v in series_map.values())))
    aligned = {k: [series_map[k][m] for m in common] for k in series_map}
    return common, aligned


def summarize_returns(rets: list[float], periods_per_year: float, start_year: str, end_year: str, bench_cagr: float) -> dict:
    equity = [100.0]
    for r in rets:
        equity.append(equity[-1] * (1.0 + r))

    n = len(rets)
    years = n / periods_per_year
    cagr = ((equity[-1] / equity[0]) ** (1.0 / years) - 1.0) * 100.0 if years > 0 else 0.0

    peak = equity[0]
    max_dd = 0.0
    for val in equity:
        if val > peak:
            peak = val
        dd = (val / peak - 1.0) * 100.0
        if dd < max_dd:
            max_dd = dd

    mean_r = statistics.mean(rets)
    std_r = statistics.stdev(rets) if n > 1 else 0.0
    sharpe = (mean_r / std_r) * math.sqrt(periods_per_year) if std_r > 0 else 0.0

    active_rets = [r for r in rets if abs(r) > 1e-9]
    win_rate = (sum(1 for r in active_rets if r > 0) / len(active_rets) * 100.0) if active_rets else 50.0

    # Sample 16 points AND preserve BOTH the exact max-drawdown peak AND trough
    # so the underwater drawdown chart always hits the exact reported Max Drawdown.
    step = (len(equity) - 1) / 15.0
    indices = sorted(set([round(i * step) for i in range(16)]))

    peak_so_far = equity[0]
    peak_so_far_idx = 0
    worst_dd = 0.0
    best_peak_idx = 0
    trough_idx = 0
    for idx_e, val in enumerate(equity):
        if val > peak_so_far:
            peak_so_far = val
            peak_so_far_idx = idx_e
        dd = val / peak_so_far - 1.0
        if dd < worst_dd:
            worst_dd = dd
            best_peak_idx = peak_so_far_idx
            trough_idx = idx_e

    for must_idx in (best_peak_idx, trough_idx):
        if must_idx not in indices:
            indices.append(must_idx)
    indices = sorted(set(indices))
    curve = [round(equity[i], 1) for i in indices]

    return {
        "metrics": {
            "cagr": round(cagr, 1),
            "maxDrawdown": round(max_dd, 1),
            "sharpe": round(sharpe, 2),
            "winRate": round(win_rate),
            "period": f"{start_year}–{end_year} (Yahoo Backtest)",
            "benchmarkCagr": round(bench_cagr, 1),
        },
        "equityCurve": curve,
    }


def run_monthly_backtests() -> dict[str, dict]:
    tickers = [
        "SPY", "VEU", "AGG", "BIL", "EFA", "EEM", "LQD", "IEF", "VNQ", "DBC",
        "VTI", "TLT", "GLD", "VBR", "SHY", "QQQ", "TQQQ", "IWM", "VEA", "VWO",
        "TIP", "VXUS", "BND",
    ]
    raw = {t: fetch_monthly_adjclose(t, "15y") for t in tickers}
    results: dict[str, dict] = {}

    def spy_cagr(months: list[str]) -> float:
        p0, p1 = raw["SPY"][months[0]], raw["SPY"][months[-1]]
        yrs = (len(months) - 1) / 12.0
        return ((p1 / p0) ** (1.0 / yrs) - 1.0) * 100.0

    def weighted_portfolio(weights: dict[str, float]) -> dict:
        months, p = align_series({k: raw[k] for k in weights})
        rets = [sum(w * (p[k][i] / p[k][i - 1] - 1) for k, w in weights.items()) for i in range(1, len(months))]
        return summarize_returns(rets, 12.0, months[0][:4], months[-1][:4], spy_cagr(months))

    # 1. Dual Momentum (GEM)
    months, p = align_series({k: raw[k] for k in ["SPY", "VEU", "AGG", "BIL"]})
    rets = []
    for i in range(12, len(months) - 1):
        spy_12 = p["SPY"][i] / p["SPY"][i - 12] - 1
        veu_12 = p["VEU"][i] / p["VEU"][i - 12] - 1
        bil_12 = p["BIL"][i] / p["BIL"][i - 12] - 1
        asset = ("SPY" if spy_12 >= veu_12 else "VEU") if spy_12 > bil_12 else "AGG"
        rets.append(p[asset][i + 1] / p[asset][i] - 1)
    results["dual-momentum-gem"] = summarize_returns(rets, 12.0, months[12][:4], months[-1][:4], spy_cagr(months[12:]))

    # 2. VAA-G4
    months, p = align_series({k: raw[k] for k in ["SPY", "EFA", "EEM", "AGG", "LQD", "IEF", "SHY"]})
    rets = []
    off = ["SPY", "EFA", "EEM", "AGG"]
    defn = ["LQD", "IEF", "SHY"]
    for i in range(12, len(months) - 1):
        scores = {
            k: 12 * (p[k][i] / p[k][i - 1] - 1)
            + 4 * (p[k][i] / p[k][i - 3] - 1)
            + 2 * (p[k][i] / p[k][i - 6] - 1)
            + (p[k][i] / p[k][i - 12] - 1)
            for k in off + defn
        }
        pick = max(off, key=lambda k: scores[k]) if all(scores[k] > 0 for k in off) else max(defn, key=lambda k: scores[k])
        rets.append(p[pick][i + 1] / p[pick][i] - 1)
    results["vigilant-asset-allocation-vaa"] = summarize_returns(rets, 12.0, months[12][:4], months[-1][:4], spy_cagr(months[12:]))

    # 3. GTAA-5
    months, p = align_series({k: raw[k] for k in ["SPY", "EFA", "IEF", "VNQ", "DBC", "BIL"]})
    rets = []
    for i in range(10, len(months) - 1):
        r_m = 0.0
        for s in ["SPY", "EFA", "IEF", "VNQ", "DBC"]:
            sma10 = sum(p[s][i - 9 : i + 1]) / 10.0
            r_m += 0.2 * ((p[s][i + 1] / p[s][i] - 1) if p[s][i] > sma10 else (p["BIL"][i + 1] / p["BIL"][i] - 1))
        rets.append(r_m)
    results["meb-faber-gtaa-200sma"] = summarize_returns(rets, 12.0, months[10][:4], months[-1][:4], spy_cagr(months[10:]))

    # 4. 200-SMA Leveraged ETF Rotation
    months, p = align_series({k: raw[k] for k in ["QQQ", "TQQQ", "BIL"]})
    rets = []
    for i in range(10, len(months) - 1):
        sma10 = sum(p["QQQ"][i - 9 : i + 1]) / 10.0
        rets.append((p["TQQQ"][i + 1] / p["TQQQ"][i] - 1) if p["QQQ"][i] > sma10 else (p["BIL"][i + 1] / p["BIL"][i] - 1))
    results["leveraged-etf-200sma-rotation"] = summarize_returns(rets, 12.0, months[10][:4], months[-1][:4], spy_cagr(months[10:]))

    # 5. Small vs Large Cap Rotation
    months, p = align_series({k: raw[k] for k in ["SPY", "IWM", "SHY"]})
    rets = []
    for i in range(6, len(months) - 1):
        r_spy = p["SPY"][i] / p["SPY"][i - 6] - 1
        r_iwm = p["IWM"][i] / p["IWM"][i - 6] - 1
        r_shy = p["SHY"][i] / p["SHY"][i - 6] - 1
        best = "SPY" if r_spy >= r_iwm else "IWM"
        pick = best if max(r_spy, r_iwm) > r_shy else "SHY"
        rets.append(p[pick][i + 1] / p[pick][i] - 1)
    results["small-cap-vs-large-cap-rotation"] = summarize_returns(rets, 12.0, months[6][:4], months[-1][:4], spy_cagr(months[6:]))

    # 6. Halloween Effect (Nov–Apr SPY, May–Oct SHY)
    months, p = align_series({k: raw[k] for k in ["SPY", "SHY"]})
    rets = []
    for i in range(1, len(months)):
        m_num = int(months[i].split("-")[1])
        asset = "SPY" if (m_num >= 11 or m_num <= 4) else "SHY"
        rets.append(p[asset][i] / p[asset][i - 1] - 1)
    results["halloween-effect-sell-in-may"] = summarize_returns(rets, 12.0, months[0][:4], months[-1][:4], spy_cagr(months))

    # 7–14. Static & Factor Allocation Portfolios
    results["all-weather-portfolio"] = weighted_portfolio({"VTI": 0.30, "TLT": 0.40, "IEF": 0.15, "GLD": 0.075, "DBC": 0.075})
    results["golden-butterfly-portfolio"] = weighted_portfolio({"VTI": 0.2, "VBR": 0.2, "TLT": 0.2, "SHY": 0.2, "GLD": 0.2})
    results["permanent-portfolio-browne"] = weighted_portfolio({"VTI": 0.25, "TLT": 0.25, "SHY": 0.25, "GLD": 0.25})
    results["classic-60-40-benchmark"] = weighted_portfolio({"SPY": 0.60, "AGG": 0.40})
    results["ivy-5-portfolio"] = weighted_portfolio({"VTI": 0.2, "VEU": 0.2, "IEF": 0.2, "VNQ": 0.2, "DBC": 0.2})
    results["swensen-yale-endowment"] = weighted_portfolio({"VTI": 0.30, "VEA": 0.15, "VWO": 0.05, "VNQ": 0.20, "TLT": 0.15, "TIP": 0.15})
    results["bogleheads-three-fund"] = weighted_portfolio({"VTI": 0.50, "VXUS": 0.25, "BND": 0.25})
    results["bernstein-no-brainer-portfolio"] = weighted_portfolio({"SPY": 0.25, "IWM": 0.25, "EFA": 0.25, "SHY": 0.25})

    return results


def run_daily_backtests() -> dict[str, dict]:
    spy = fetch_yahoo_chart("SPY", "10y", "1d")
    qqq = fetch_yahoo_chart("QQQ", "10y", "1d")
    results: dict[str, dict] = {}

    closes = [r["close"] for r in spy]
    spy_years = len(spy) / 252.0
    spy_bench = ((closes[-1] / closes[0]) ** (1.0 / spy_years) - 1.0) * 100.0
    s_yr, e_yr = spy[0]["date"][:4], spy[-1]["date"][:4]

    # Helpers: SMA & Wilder RSI(2)
    def sma(arr: list[float], n: int) -> list[float | None]:
        out: list[float | None] = [None] * len(arr)
        s = 0.0
        for i, v in enumerate(arr):
            s += v
            if i >= n:
                s -= arr[i - n]
            if i >= n - 1:
                out[i] = s / n
        return out

    sma200 = sma(closes, 200)
    sma50 = sma(closes, 50)
    sma5 = sma(closes, 5)

    # Wilder RSI(2)
    rsi2: list[float | None] = [None] * len(closes)
    avg_g, avg_l = 0.0, 0.0
    for i in range(1, len(closes)):
        diff = closes[i] - closes[i - 1]
        g, l = max(diff, 0.0), max(-diff, 0.0)
        avg_g = (avg_g + g) / 2.0
        avg_l = (avg_l + l) / 2.0
        if i >= 2:
            rsi2[i] = 100.0 if avg_l == 0 else 100.0 - 100.0 / (1.0 + avg_g / avg_l)

    # 1. Connors RSI(2) Mean Reversion
    pos, rets = 0.0, []
    for i in range(200, len(spy) - 1):
        if pos == 0.0 and sma200[i] and rsi2[i] is not None and closes[i] > sma200[i] and rsi2[i] < 10.0:
            pos = 1.0
        elif pos == 1.0 and sma5[i] and closes[i] > sma5[i]:
            pos = 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["connors-rsi2-mean-reversion"] = summarize_returns(rets, 252.0, spy[200]["date"][:4], e_yr, spy_bench)

    # 2. IBS Mean Reversion
    pos, rets = 0.0, []
    for i in range(200, len(spy) - 1):
        rng = max(spy[i]["high"] - spy[i]["low"], 1e-6)
        ibs = (spy[i]["close"] - spy[i]["low"]) / rng
        if pos == 0.0 and sma200[i] and closes[i] > sma200[i] and ibs < 0.20:
            pos = 1.0
        elif pos == 1.0 and ibs > 0.80:
            pos = 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["ibs-internal-bar-strength"] = summarize_returns(rets, 252.0, spy[200]["date"][:4], e_yr, spy_bench)

    # 3. Three Down Days Pullback
    pos, rets = 0.0, []
    for i in range(200, len(spy) - 1):
        down3 = closes[i] < closes[i - 1] < closes[i - 2] < closes[i - 3]
        if pos == 0.0 and sma200[i] and closes[i] > sma200[i] and down3:
            pos = 1.0
        elif pos == 1.0 and closes[i] > spy[i - 1]["high"]:
            pos = 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["three-down-days-reversion"] = summarize_returns(rets, 252.0, spy[200]["date"][:4], e_yr, spy_bench)

    # 4. Turn of the Month (TOM)
    rets = []
    for i in range(1, len(spy) - 1):
        is_last = spy[i]["ym"] != spy[i + 1]["ym"]
        is_first3 = i >= 3 and (spy[i]["ym"] != spy[i - 1]["ym"] or spy[i - 1]["ym"] != spy[i - 2]["ym"] or spy[i - 2]["ym"] != spy[i - 3]["ym"])
        pos = 1.0 if (is_last or is_first3) else 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["turn-of-the-month-effect"] = summarize_returns(rets, 252.0, s_yr, e_yr, spy_bench)

    # 5. Overnight Drift (Close-to-Open)
    on_rets = [spy[i]["open"] / spy[i - 1]["close"] - 1.0 for i in range(1, len(spy))]
    results["overnight-drift-effect"] = summarize_returns(on_rets, 252.0, s_yr, e_yr, spy_bench)

    # 6. Golden Cross 50/200
    rets = []
    for i in range(200, len(spy) - 1):
        pos = 1.0 if (sma50[i] and sma200[i] and sma50[i] > sma200[i]) else 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["golden-cross-50-200"] = summarize_returns(rets, 252.0, spy[200]["date"][:4], e_yr, spy_bench)

    # 7. Turnaround Tuesday
    rets = []
    for i in range(200, len(spy) - 1):
        mon_down = spy[i]["dow"] == 0 and closes[i] < closes[i - 1] and sma200[i] and closes[i] > sma200[i]
        pos = 1.0 if mon_down else 0.0
        rets.append(pos * (closes[i + 1] / closes[i] - 1.0))
    results["turnaround-tuesday-reversion"] = summarize_returns(rets, 252.0, spy[200]["date"][:4], e_yr, spy_bench)

    # 8. Dual EMA 10/50 on QQQ
    qc = [r["close"] for r in qqq]
    ema10, ema50 = qc[0], qc[0]
    k10, k50 = 2.0 / 11.0, 2.0 / 51.0
    rets = []
    for i in range(1, len(qc) - 1):
        ema10 = qc[i] * k10 + ema10 * (1 - k10)
        ema50 = qc[i] * k50 + ema50 * (1 - k50)
        if i >= 50:
            pos = 1.0 if ema10 > ema50 else 0.0
            rets.append(pos * (qc[i + 1] / qc[i] - 1.0))
    results["dual-ema-10-50-trend"] = summarize_returns(rets, 252.0, qqq[50]["date"][:4], qqq[-1]["date"][:4], spy_bench)

    return results


def main() -> None:
    results = {}
    results.update(run_monthly_backtests())
    results.update(run_daily_backtests())

    if "--apply" in sys.argv:
        existing = json.loads(DATA_PATH.read_text(encoding="utf-8"))
        updated = 0
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        for item in existing:
            if item["slug"] in results:
                item["metrics"] = results[item["slug"]]["metrics"]
                item["equityCurve"] = results[item["slug"]]["equityCurve"]
                item["dataSource"] = "yahoo-backtest"
                item["lastUpdated"] = today_str
                updated += 1
        DATA_PATH.write_text(json.dumps(existing, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
        print(f"Updated {updated} strategies (monthly + daily) with live Yahoo Finance backtests.")
    else:
        print(json.dumps(results, indent=2))


if __name__ == "__main__":
    main()
