import type { Priority, Task, TaskStatus } from "@/shared/types";
import { dealsSeed } from "./deals";
import { leadsSeed } from "./leads";
import { createRng, daysAgo, daysFromNow, TAG_POOL } from "./_seed";

const rng = createRng(707);
const TITLES = [
  "Send revised proposal", "Prepare QBR deck", "Follow up after demo", "Schedule technical deep-dive",
  "Confirm budget with finance", "Review contract redlines", "Update CRM opportunity notes", "Call decision maker",
  "Share security questionnaire", "Book onboarding kickoff", "Draft renewal quote", "Send case study",
  "Qualify inbound lead", "Plan regional event follow-ups", "Verify billing contact",
];
const STATUSES: TaskStatus[] = ["todo", "todo", "in_progress", "in_progress", "review", "done", "done"];
const PRIORITIES: Priority[] = ["low", "medium", "medium", "high", "urgent"];

export const tasksSeed: Task[] = Array.from({ length: 30 }, (_, i) => {
  const useDeal = rng.bool(0.65);
  const deal = dealsSeed[rng.int(0, dealsSeed.length - 1)]!;
  const lead = leadsSeed[rng.int(0, leadsSeed.length - 1)]!;
  const status = rng.pick(STATUSES);
  const offset = rng.int(-6, 18);
  return {
    id: `tk-${i + 1}`,
    title: TITLES[i % TITLES.length]!,
    description: "Coordinate with the account team, capture next steps in the CRM and confirm the timeline with the customer.",
    status,
    priority: rng.pick(PRIORITIES),
    dueDate: offset < 0 ? daysAgo(-offset, 17) : daysFromNow(offset, 17),
    assigneeId: `u-${rng.int(1, 8)}`,
    related: useDeal ? { type: "deal", id: deal.id, name: deal.title } : { type: "lead", id: lead.id, name: lead.name },
    tags: rng.pickMany(TAG_POOL, rng.int(0, 1)),
    checklist: [
      { id: `${i}-a`, label: "Review account history", done: status !== "todo" },
      { id: `${i}-b`, label: "Prepare materials", done: status === "review" || status === "done" },
      { id: `${i}-c`, label: "Log outcome in CRM", done: status === "done" },
    ],
    createdAt: daysAgo(rng.int(1, 30)),
  };
});
