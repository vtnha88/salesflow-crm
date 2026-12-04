import type { Activity, ActivityType, RelatedRef } from "@/shared/types";
import { dealsSeed } from "./deals";
import { contactsSeed, contactName } from "./contacts";
import { leadsSeed } from "./leads";
import { createRng, daysAgo } from "./_seed";

const rng = createRng(808);

const TEMPLATES: Record<ActivityType, { subject: string; description: string }[]> = {
  call: [
    { subject: "Discovery call", description: "Discussed current tooling, team size and reporting pain points. Strong interest in forecasting." },
    { subject: "Pricing follow-up call", description: "Walked through tiered pricing. Customer will review with finance this week." },
  ],
  email: [
    { subject: "Sent proposal v2", description: "Shared updated proposal including onboarding services and annual discount." },
    { subject: "Intro email", description: "Introduced SalesFlow and proposed a 30-minute demo next week." },
  ],
  meeting: [
    { subject: "Product demo", description: "Live demo for the sales leadership team. Questions about SSO and data residency." },
    { subject: "Quarterly business review", description: "Reviewed adoption metrics and agreed on expansion to the support team." },
  ],
  note: [
    { subject: "Internal note", description: "Champion is moving to a new role next quarter – identify a second sponsor." },
    { subject: "Competitive intel", description: "Prospect is also evaluating two competitors; key differentiator is pipeline analytics." },
  ],
  task: [
    { subject: "Completed task: security review", description: "Security questionnaire submitted and approved by IT." },
    { subject: "Completed task: contract draft", description: "Contract draft sent to legal for review." },
  ],
  deal: [
    { subject: "Deal moved to Negotiation", description: "Stage updated after verbal commitment from the economic buyer." },
    { subject: "Deal value updated", description: "Deal value increased after adding 20 additional seats." },
  ],
};
const TYPES: ActivityType[] = ["call", "call", "email", "email", "meeting", "note", "task", "deal"];

function related(i: number): RelatedRef {
  if (i % 3 === 0) {
    const l = leadsSeed[i % leadsSeed.length]!;
    return { type: "lead", id: l.id, name: l.name };
  }
  if (i % 3 === 1) {
    const c = contactsSeed[i % contactsSeed.length]!;
    return { type: "contact", id: c.id, name: contactName(c) };
  }
  const d = dealsSeed[i % dealsSeed.length]!;
  return { type: "deal", id: d.id, name: d.title };
}

export const activitiesSeed: Activity[] = Array.from({ length: 50 }, (_, i) => {
  const type = rng.pick(TYPES);
  const t = rng.pick(TEMPLATES[type]);
  const date = daysAgo(Math.floor(i / 3), rng.int(8, 18), rng);
  return {
    id: `ac-${i + 1}`,
    type,
    subject: t.subject,
    description: t.description,
    userId: `u-${rng.int(1, 8)}`,
    related: related(i),
    date,
    durationMin: type === "call" ? rng.pick([10, 15, 25, 40]) : type === "meeting" ? rng.pick([30, 45, 60]) : undefined,
    outcome: type === "call" || type === "meeting" ? rng.pick(["positive", "positive", "neutral", "negative"] as const) : undefined,
    createdAt: date,
  };
});
