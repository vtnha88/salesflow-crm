// Deals feature hooks
import { useMemo } from "react";
import { useCollection, useLookup } from "@/shared/hooks";

/**
 * Hook: useDealList
 * - Fetches all deals and groups by pipeline stage
 * - Used by pipeline board for Kanban layout
 */
export function useDealList() {
  const deals = useCollection("deals");
  const stages = useCollection("stages");
  const companyLookup = useLookup("companies");

  return useMemo(() => ({
    deals,
    byStage: Object.fromEntries(
      stages.map(stage => [
        stage.id,
        deals.filter(d => d.stageId === stage.id)
          .sort((a, b) => (b.probability - a.probability)) // Higher probability first
      ])
    ),
    totalValue: deals.reduce((sum, d) => sum + (d.value || 0), 0),
    companyLookup,
  }), [deals, stages, companyLookup]);
}

/**
 * Hook: useDealStats
 * - Calculates deal statistics for dashboard/analytics
 * - e.g., win rate, average deal size, pipeline health
 */
export function useDealStats() {
  const deals = useCollection("deals");
  const wonDeals = deals.filter(d => d.status === "won");
  const totalValue = deals.reduce((sum, d) => sum + (d.value || 0), 0);
  const wonValue = wonDeals.reduce((sum, d) => sum + (d.value || 0), 0);

  return useMemo(() => ({
    total: deals.length,
    won: wonDeals.length,
    winRate: deals.length > 0 ? Math.round((wonDeals.length / deals.length) * 100) : 0,
    totalValue,
    wonValue,
    avgDealSize: deals.length > 0 ? Math.round(totalValue / deals.length) : 0,
  }), [deals, wonDeals, totalValue, wonValue]);
}
