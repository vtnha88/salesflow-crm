import type { Customer, CustomerPlan, CustomerStatus } from "@/shared/types";
import { companiesSeed } from "./companies";
import { contactsSeed, contactName } from "./contacts";
import { createRng, daysAgo, daysFromNow } from "./_seed";

const rng = createRng(505);
const PLANS: CustomerPlan[] = ["Starter", "Growth", "Growth", "Business", "Enterprise"];
const STATUSES: CustomerStatus[] = ["active", "active", "active", "active", "onboarding", "at_risk", "churned"];
const PLAN_MRR: Record<CustomerPlan, [number, number]> = {
  Starter: [99, 400],
  Growth: [450, 1800],
  Business: [1800, 6000],
  Enterprise: [6000, 24000],
};

export const customersSeed: Customer[] = Array.from({ length: 40 }, (_, i) => {
  const contact = contactsSeed[i % contactsSeed.length]!;
  const company = companiesSeed.find((c) => c.id === contact.companyId)!;
  const plan = rng.pick(PLANS);
  const status = rng.pick(STATUSES);
  const [lo, hi] = PLAN_MRR[plan];
  const mrr = rng.round(rng.int(lo, hi), 10);
  const monthsActive = rng.int(2, 40);
  return {
    id: `cu-${i + 1}`,
    name: i < companiesSeed.length ? company.name : contactName(contact),
    email: contact.email,
    phone: contact.phone,
    companyId: company.id,
    contactId: contact.id,
    ownerId: company.ownerId,
    plan,
    status,
    mrr: status === "churned" ? 0 : mrr,
    lifetimeValue: mrr * monthsActive,
    healthScore: status === "at_risk" ? rng.int(22, 45) : status === "churned" ? rng.int(5, 20) : rng.int(62, 98),
    customerSince: daysAgo(monthsActive * 30),
    renewalDate: daysFromNow(rng.int(5, 330)),
    country: company.country,
    seats: rng.pick([5, 10, 15, 25, 40, 80, 150]),
    avatarHue: (i * 29) % 360,
    createdAt: daysAgo(monthsActive * 30),
  };
});
