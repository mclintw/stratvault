import { CategoryMeta } from "@/types/strategy";

export const CATEGORIES: CategoryMeta[] = [
  {
    id: "momentum",
    name: "Momentum & Rotation",
    shortName: "Momentum",
    description:
      "Capitalize on persistent relative strength across US equities, sectors, and global ETFs with systematic rotation rules.",
    seoTitle: "Best Momentum Trading Strategies for US Stocks & ETFs",
    seoDescription:
      "Explore backtested momentum and sector rotation strategies including Dual Momentum (GEM), 12-1 Cross-Sectional Momentum, and Protective Asset Allocation with Python & Pine Script code.",
  },
  {
    id: "mean-reversion",
    name: "Mean Reversion",
    shortName: "Mean Reversion",
    description:
      "Buy short-term panic pullbacks in structural uptrends and exit on rapid bounces back toward equilibrium.",
    seoTitle: "Best Mean Reversion Stock Trading Strategies (RSI, Pairs & Pullbacks)",
    seoDescription:
      "Discover systematic US stock and ETF mean reversion strategies like Connors RSI(2), Statistical Pairs Trading, and Bollinger Band pullbacks with rules and runnable code.",
  },
  {
    id: "asset-allocation",
    name: "Asset Allocation & Risk Parity",
    shortName: "Asset Allocation",
    description:
      "All-weather, low-drawdown ETF portfolios engineered to survive inflation, deflation, booms, and recessions.",
    seoTitle: "Best ETF Asset Allocation & Risk Parity Portfolio Strategies",
    seoDescription:
      "Compare All Weather Portfolio, Golden Butterfly, Permanent Portfolio, and Ivy 5 allocations with historical drawdown profiles and rebalancing rules.",
  },
  {
    id: "trend-following",
    name: "Trend Following & Breakouts",
    shortName: "Trend Following",
    description:
      "Ride prolonged bull trends and step into cash or Treasuries before secular bear markets compound losses.",
    seoTitle: "Best Trend Following & Breakout Strategies for US Stocks & ETFs",
    seoDescription:
      "Review Meb Faber's 200-Day SMA GTAA, Turtle Donchian Breakouts, and Leveraged ETF 200-SMA rotation rules with Python and TradingView scripts.",
  },
  {
    id: "factor-investing",
    name: "Factor & Fundamental Quant",
    shortName: "Factor / Value",
    description:
      "Academic risk premia combining quality, value, low volatility, and dividend growth for long-horizon compounding.",
    seoTitle: "Best Quant Factor & Fundamental Stock Investing Strategies",
    seoDescription:
      "Study Joel Greenblatt's Magic Formula, Quality Minus Junk (QMJ), Low Volatility Anomaly, and Dividend Aristocrats strategies with structured screening rules.",
  },
  {
    id: "volatility-event",
    name: "Volatility & Calendar Effects",
    shortName: "Volatility / Event",
    description:
      "Exploit structural market anomalies including earnings drift, overnight returns, turn-of-the-month flows, and VIX contango.",
    seoTitle: "Best Volatility, Calendar & Event-Driven US Stock Strategies",
    seoDescription:
      "Analyze Turn of the Month Effect, Post-Earnings Announcement Drift (PEAD), Overnight Drift, and VIX Volatility Risk Premium strategies with historical context.",
  },
];

export function getCategoryById(id: string): CategoryMeta | undefined {
  return CATEGORIES.find((c) => c.id === id);
}
