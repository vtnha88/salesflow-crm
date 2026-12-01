/**
 * Aggregated time-series used by dashboards and reports.
 * In a real integration these would come from an analytics endpoint.
 */
import { format, subMonths, subDays, subWeeks } from "date-fns";
import { createRng, TODAY } from "./_seed";

const rng = createRng(1201);

const months = Array.from({ length: 12 }, (_, i) => subMonths(TODAY, 11 - i));

export const monthlyRevenue = months.map((m, i) => {
  const base = 210000 + i * 18500;
  const revenue = Math.round(base * (0.9 + rng.next() * 0.22));
  return {
    month: format(m, "MMM"),
    label: format(m, "MMM yyyy"),
    revenue,
    target: Math.round(base * 1.02 / 1000) * 1000,
    lastYear: Math.round(revenue * (0.72 + rng.next() * 0.1)),
    newBusiness: Math.round(revenue * 0.58),
    expansion: Math.round(revenue * 0.27),
    renewal: Math.round(revenue * 0.15),
    deals: rng.int(18, 42),
    mrr: Math.round(68000 + i * 5200 + rng.int(-2500, 2500)),
    churn: Math.round(2200 + rng.int(-900, 1400)),
  };
});

export const weeklyPipeline = Array.from({ length: 12 }, (_, i) => {
  const w = subWeeks(TODAY, 11 - i);
  return {
    week: format(w, "MMM d"),
    created: rng.int(14, 36),
    won: rng.int(4, 14),
    lost: rng.int(2, 9),
    pipelineValue: 1.4e6 + i * 52000 + rng.int(-80000, 80000),
  };
});

export const dailyActivity = Array.from({ length: 30 }, (_, i) => {
  const d = subDays(TODAY, 29 - i);
  const weekend = [0, 6].includes(d.getDay());
  const k = weekend ? 0.25 : 1;
  return {
    day: format(d, "MMM d"),
    weekday: format(d, "EEE"),
    calls: Math.round(rng.int(28, 62) * k),
    emails: Math.round(rng.int(70, 150) * k),
    meetings: Math.round(rng.int(6, 18) * k),
    tasks: Math.round(rng.int(15, 40) * k),
  };
});

export const leadSources = [
  { name: "Website", value: 412 },
  { name: "Referral", value: 268 },
  { name: "LinkedIn", value: 231 },
  { name: "Paid Ads", value: 187 },
  { name: "Event", value: 109 },
  { name: "Cold Call", value: 74 },
];

export const conversionFunnel = [
  { stage: "Visitors", value: 48200 },
  { stage: "Leads", value: 1281 },
  { stage: "MQL", value: 642 },
  { stage: "SQL", value: 318 },
  { stage: "Opportunities", value: 174 },
  { stage: "Customers", value: 61 },
];

export const revenueByRegion = [
  { region: "Vietnam", value: 1.24e6, growth: 32.4 },
  { region: "Southeast Asia", value: 0.86e6, growth: 18.1 },
  { region: "North America", value: 1.62e6, growth: 9.7 },
  { region: "Europe", value: 0.94e6, growth: 12.3 },
  { region: "Japan & Korea", value: 0.41e6, growth: 22.8 },
  { region: "Oceania", value: 0.22e6, growth: -3.1 },
];

export const revenueByProduct = [
  { name: "Subscriptions", value: 3.12e6 },
  { name: "Add-ons", value: 0.88e6 },
  { name: "Services", value: 0.71e6 },
  { name: "Support", value: 0.48e6 },
];

export const activityHeatmap = ["Mon", "Tue", "Wed", "Thu", "Fri"].map((day) => ({
  day,
  slots: [8, 10, 12, 14, 16, 18].map((hour) => ({ hour, value: rng.int(2, 30) })),
}));

export const winLossReasons = [
  { reason: "Product fit", won: 38, lost: 6 },
  { reason: "Pricing", won: 21, lost: 19 },
  { reason: "Timing", won: 14, lost: 15 },
  { reason: "Competition", won: 11, lost: 17 },
  { reason: "Relationship", won: 26, lost: 4 },
];

export const salesCycleByStage = [
  { stage: "Lead In", days: 4.2 },
  { stage: "Qualified", days: 6.8 },
  { stage: "Demo", days: 9.1 },
  { stage: "Proposal", days: 11.4 },
  { stage: "Negotiation", days: 7.6 },
];
