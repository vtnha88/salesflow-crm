/**
 * Analytics service – aggregated metrics for dashboards and reports.
 * Mock implementation returns precomputed series from src/mocks/dashboard.ts
 * plus aggregates derived from live CRM data in the store.
 *
 * API INTEGRATION: point these to your analytics endpoints.
 */
import { analytics } from '@/shared/mocks';
import type { Deal, Lead, PipelineStage, User } from "@/shared/types";

export const analyticsService = {
  monthlyRevenue: () => analytics.monthlyRevenue,
  weeklyPipeline: () => analytics.weeklyPipeline,
  dailyActivity: () => analytics.dailyActivity,
  leadSources: () => analytics.leadSources,
  conversionFunnel: () => analytics.conversionFunnel,
  revenueByRegion: () => analytics.revenueByRegion,
  revenueByProduct: () => analytics.revenueByProduct,
  activityHeatmap: () => analytics.activityHeatmap,
  winLossReasons: () => analytics.winLossReasons,
  salesCycleByStage: () => analytics.salesCycleByStage,
};

/* ---------- Aggregations over live CRM data ---------- */

export function pipelineByStage(deals: Deal[], stages: PipelineStage[]) {
  return [...stages]
    .sort((a, b) => a.order - b.order)
    .map((s) => {
      const inStage = deals.filter((d) => d.stageId === s.id);
      const value = inStage.reduce((sum, d) => sum + d.value, 0);
      return { id: s.id, stage: s.name, color: s.color, count: inStage.length, value, weighted: Math.round((value * s.probability) / 100), probability: s.probability };
    });
}

export function dealStats(deals: Deal[]) {
  const open = deals.filter((d) => d.status === "open");
  const won = deals.filter((d) => d.status === "won");
  const lost = deals.filter((d) => d.status === "lost");
  const sum = (arr: Deal[]) => arr.reduce((s, d) => s + d.value, 0);
  return {
    openCount: open.length,
    openValue: sum(open),
    weightedValue: Math.round(open.reduce((s, d) => s + (d.value * d.probability) / 100, 0)),
    wonCount: won.length,
    wonValue: sum(won),
    lostCount: lost.length,
    winRate: won.length + lost.length ? (won.length / (won.length + lost.length)) * 100 : 0,
    avgDealSize: won.length ? sum(won) / won.length : 0,
  };
}

export function leadStats(leads: Lead[]) {
  const by = (s: Lead["status"]) => leads.filter((l) => l.status === s).length;
  return {
    total: leads.length,
    newCount: by("new"),
    qualified: by("qualified") + by("proposal"),
    converted: by("converted"),
    conversionRate: leads.length ? (by("converted") / leads.length) * 100 : 0,
    avgScore: leads.length ? Math.round(leads.reduce((s, l) => s + l.score, 0) / leads.length) : 0,
  };
}

export function leaderboard(users: User[]) {
  return users
    .filter((u) => u.quota > 0)
    .map((u) => ({ ...u, attainment: Math.round((u.closedRevenue / u.quota) * 100) }))
    .sort((a, b) => b.closedRevenue - a.closedRevenue);
}

export function countBy<T>(items: T[], key: (t: T) => string) {
  const map = new Map<string, number>();
  items.forEach((i) => map.set(key(i), (map.get(key(i)) ?? 0) + 1));
  return Array.from(map, ([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
}
