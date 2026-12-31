export type StrategyCategoryId =
  | "momentum"
  | "mean-reversion"
  | "asset-allocation"
  | "trend-following"
  | "factor-investing"
  | "volatility-event";

export type AssetClass = "US ETFs" | "US Equities" | "Multi-Asset";
export type RebalanceFrequency = "Intraday" | "Daily" | "Weekly" | "Monthly" | "Quarterly" | "Annual";
export type DifficultyLevel = "Beginner" | "Intermediate" | "Advanced";

export interface StrategyMetrics {
  cagr: number; // % e.g. 14.2
  maxDrawdown: number; // % negative e.g. -17.8
  sharpe: number; // e.g. 0.96
  winRate: number; // % e.g. 64
  period: string; // e.g. "2005–2025 (Ref)"
  benchmarkCagr: number; // SPY ref e.g. 10.4
}

export interface Strategy {
  slug: string;
  name: string;
  shortName: string;
  tagline: string;
  summary: string;
  category: StrategyCategoryId;
  assetClass: AssetClass;
  tickers: string[];
  frequency: RebalanceFrequency;
  difficulty: DifficultyLevel;
  featured?: boolean;
  upvotes: number;
  authorOrSource: string;
  dataSource?: "yahoo-backtest" | "literature-ref";
  lastUpdated?: string;
  metrics: StrategyMetrics;
  equityCurve: number[]; // 12 normalized points starting at 100
  entryRules: string[];
  exitRules: string[];
  positionSizing: string;
  whenItWorks: string[];
  whenItFails: string[];
  pythonCode: string;
  pineScript: string;
  tags: string[];
}

export interface CategoryMeta {
  id: StrategyCategoryId;
  name: string;
  shortName: string;
  description: string;
  seoTitle: string;
  seoDescription: string;
}

export interface SponsorSlot {
  id: string;
  name: string;
  tagline: string;
  badge: string;
  ctaText: string;
  href: string;
  accent: "emerald" | "indigo" | "amber";
}
