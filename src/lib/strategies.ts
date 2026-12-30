import strategiesData from "@/data/strategies.json";
import { Strategy, StrategyCategoryId } from "@/types/strategy";

export const STRATEGIES: Strategy[] = strategiesData as Strategy[];

export function getAllStrategies(): Strategy[] {
  return STRATEGIES;
}

export function getStrategyBySlug(slug: string): Strategy | undefined {
  return STRATEGIES.find((s) => s.slug === slug);
}

export function getStrategiesByCategory(category: StrategyCategoryId): Strategy[] {
  return STRATEGIES.filter((s) => s.category === category);
}

export function getRelatedStrategies(strategy: Strategy, limit = 3): Strategy[] {
  return STRATEGIES.filter(
    (s) => s.slug !== strategy.slug && s.category === strategy.category
  ).slice(0, limit);
}

export function getDirectoryStats() {
  const totalStrategies = STRATEGIES.length;
  const avgSharpe =
    STRATEGIES.reduce((acc, s) => acc + s.metrics.sharpe, 0) / totalStrategies;
  const uniqueTickers = new Set(STRATEGIES.flatMap((s) => s.tickers)).size;
  return {
    totalStrategies,
    avgSharpe: Number(avgSharpe.toFixed(2)),
    uniqueTickers,
  };
}
