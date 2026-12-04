import type { Meeting, MeetingType } from "@/shared/types";
import { dealsSeed } from "./deals";
import { atTime, createRng } from "./_seed";

const rng = createRng(909);
const TITLES: Record<MeetingType, string[]> = {
  meeting: ["Stakeholder alignment", "Executive sponsor meeting", "Contract walkthrough"],
  call: ["Discovery call", "Pricing call", "Check-in call"],
  demo: ["Product demo", "Analytics deep-dive", "Technical demo"],
  internal: ["Pipeline review", "Forecast call", "Team standup", "Deal desk"],
  follow_up: ["Proposal follow-up", "Onboarding follow-up", "Renewal follow-up"],
};
const TYPES: MeetingType[] = ["meeting", "call", "demo", "internal", "follow_up", "call", "demo"];

export const meetingsSeed: Meeting[] = Array.from({ length: 42 }, (_, i): Meeting => {
  const type = rng.pick(TYPES);
  const deal = dealsSeed[rng.int(0, dealsSeed.length - 1)]!;
  const day = rng.int(-18, 24);
  const hour = rng.int(8, 16);
  const { start, end } = atTime(day, hour, rng.pick([0, 30]), rng.pick([0.5, 1, 1, 1.5]));
  const external = type !== "internal";
  return {
    id: `mt-${i + 1}`,
    title: `${rng.pick(TITLES[type])}${external ? ` · ${deal.title.split(" – ")[0]}` : ""}`,
    type,
    start,
    end,
    location: rng.pick(["Google Meet", "Zoom", "Office · Room Lotus", "Customer HQ", "Microsoft Teams"]),
    videoLink: "https://meet.example.com/abc-defg-hij",
    organizerId: deal.ownerId,
    attendeeIds: rng.pickMany(["u-1", "u-2", "u-3", "u-4", "u-5", "u-8"], rng.int(1, 3)),
    contactIds: external ? [deal.contactId] : [],
    dealId: external ? deal.id : undefined,
    description: external
      ? "Align on requirements, walk through the proposed solution and confirm next steps and timeline."
      : "Weekly internal sync to review pipeline health, risks and upcoming closes.",
    agenda: external
      ? ["Introductions & goals (5 min)", "Solution walkthrough (25 min)", "Pricing & timeline (15 min)", "Next steps (5 min)"]
      : ["Wins from last week", "At-risk deals", "Forecast changes", "Action items"],
    createdAt: start,
  };
}).concat([
  // Guarantee events today for a lively calendar
  { ...atTime(0, 9, 0, 0.5), id: "mt-today-1", title: "Team standup", type: "internal", location: "Google Meet", organizerId: "u-1", attendeeIds: ["u-1", "u-2", "u-3", "u-4"], contactIds: [], description: "Daily pipeline standup.", agenda: ["Yesterday", "Today", "Blockers"], createdAt: atTime(0, 9).start },
  { ...atTime(0, 11, 0, 1), id: "mt-today-2", title: "Product demo · Lumen Analytics", type: "demo", location: "Zoom", videoLink: "https://meet.example.com/xyz", organizerId: "u-3", attendeeIds: ["u-1", "u-3"], contactIds: ["ct-1"], dealId: "dl-1", description: "Demo of forecasting and pipeline analytics.", agenda: ["Goals", "Demo", "Q&A"], createdAt: atTime(0, 11).start },
  { ...atTime(0, 14, 30, 1), id: "mt-today-3", title: "Contract walkthrough · Kestrel Fintech", type: "meeting", location: "Customer HQ", organizerId: "u-1", attendeeIds: ["u-1", "u-2"], contactIds: ["ct-6"], dealId: "dl-6", description: "Review contract terms with legal.", agenda: ["Terms", "Redlines", "Signature timeline"], createdAt: atTime(0, 14).start },
] as Meeting[]);
