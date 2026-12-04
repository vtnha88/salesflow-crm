import type { Deal, PipelineStage, Priority } from "@/shared/types";
import { companiesSeed } from "./companies";
import { contactsSeed } from "./contacts";
import { createRng, daysAgo, daysFromNow, SOURCES, TAG_POOL } from "./_seed";
import type { LeadSource } from "@/shared/types";

export const stagesSeed: PipelineStage[] = [
  { id: "st-lead", name: "Lead In", probability: 10, color: "#8b8fa3", order: 0, rottingDays: 14 },
  { id: "st-qualified", name: "Qualified", probability: 25, color: "#6366f1", order: 1, rottingDays: 14 },
  { id: "st-demo", name: "Demo Scheduled", probability: 40, color: "#0ea5e9", order: 2, rottingDays: 10 },
  { id: "st-proposal", name: "Proposal Sent", probability: 60, color: "#f59e0b", order: 3, rottingDays: 10 },
  { id: "st-negotiation", name: "Negotiation", probability: 80, color: "#a855f7", order: 4, rottingDays: 7 },
  { id: "st-won", name: "Closed Won", probability: 100, color: "#10b981", order: 5, rottingDays: 0 },
  { id: "st-lost", name: "Closed Lost", probability: 0, color: "#ef4444", order: 6, rottingDays: 0 },
];

const rng = createRng(606);
const DEAL_TYPES = [
  "Annual Platform License", "Sales Cloud Expansion", "Onboarding Package", "Analytics Add-on",
  "Multi-year Renewal", "Pilot Program", "Enterprise Rollout", "Support Upgrade", "API Access Tier",
  "Regional Expansion",
];
const OPEN_STAGES = ["st-lead", "st-qualified", "st-qualified", "st-demo", "st-demo", "st-proposal", "st-proposal", "st-negotiation"];
const PRIORITIES: Priority[] = ["low", "medium", "medium", "high", "urgent"];
const LOST_REASONS = ["Budget constraints", "Chose competitor", "No decision", "Timing", "Missing features"];

export const dealsSeed: Deal[] = Array.from({ length: 50 }, (_, i) => {
  const company = companiesSeed[i % companiesSeed.length]!;
  const contact = contactsSeed.find((c) => c.companyId === company.id) ?? contactsSeed[0]!;
  const roll = rng.next();
  const stageId = roll < 0.2 ? "st-won" : roll < 0.3 ? "st-lost" : rng.pick(OPEN_STAGES);
  const stage = stagesSeed.find((s) => s.id === stageId)!;
  const status = stageId === "st-won" ? "won" : stageId === "st-lost" ? "lost" : "open";
  const closed = status !== "open";
  return {
    id: `dl-${i + 1}`,
    title: `${company.name} – ${rng.pick(DEAL_TYPES)}`,
    companyId: company.id,
    contactId: contact.id,
    ownerId: company.ownerId,
    value: rng.round(rng.int(6, 240) * 1000, 500),
    stageId,
    probability: stage.probability,
    status,
    priority: rng.pick(PRIORITIES),
    source: rng.pick(SOURCES) as LeadSource,
    expectedCloseDate: closed ? daysAgo(rng.int(1, 170)) : daysFromNow(rng.int(3, 120)),
    productIds: [`pr-${rng.int(1, 10)}`, `pr-${rng.int(11, 30)}`],
    description: "Customer wants to consolidate tools and needs SSO, advanced reporting and onboarding for the regional team.",
    lostReason: status === "lost" ? rng.pick(LOST_REASONS) : undefined,
    tags: rng.pickMany(TAG_POOL, rng.int(0, 2)),
    createdAt: daysAgo(rng.int(5, 200)),
  };
});
