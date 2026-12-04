import type { Lead, LeadSource, LeadStatus } from "@/shared/types";
import { createRng, daysAgo, INDUSTRIES, LOCATIONS, personName, phone, slug, SOURCES, TAG_POOL, TITLES } from "./_seed";

const rng = createRng(404);

const COMPANY_NAMES = [
  "Aurora Labs", "Phoenix Apparel", "Sông Hồng Trading", "Clearwater Dental", "Ironclad Systems", "Tân Phú Logistics",
  "Summit Travel", "Mosaic Interiors", "Riverstone Capital", "Bamboo Learning", "Polaris Drones", "Highland Coffee Co.",
  "Silverline Insurance", "Fjord Analytics", "Mai Linh Mart", "Crescent Hotels", "Zenith Apparel", "Orion Biotech",
  "Pacific Shipping", "Ember Games", "Kite Mobility", "Cedar Legal", "Trường An Construction", "Nova Fitness",
  "Apex Agritech",
];
const STATUSES: LeadStatus[] = ["new", "new", "contacted", "contacted", "qualified", "qualified", "proposal", "unqualified", "converted"];

export const leadsSeed: Lead[] = Array.from({ length: 50 }, (_, i) => {
  const n = personName(rng);
  const loc = rng.pick(LOCATIONS);
  const companyName = COMPANY_NAMES[i % COMPANY_NAMES.length]!;
  const status = rng.pick(STATUSES);
  const baseScore = { new: 35, contacted: 50, qualified: 70, proposal: 82, unqualified: 18, converted: 92 }[status];
  return {
    id: `ld-${i + 1}`,
    name: n.full,
    email: `${slug(n.firstName.split(" ").pop()!)}@${companyName.toLowerCase().replace(/[^a-z]+/g, "")}.com`,
    phone: phone(rng, loc.phone),
    companyName,
    title: rng.pick(TITLES),
    source: rng.pick(SOURCES) as LeadSource,
    status,
    score: Math.min(99, Math.max(5, baseScore + rng.int(-12, 12))),
    estimatedValue: rng.round(rng.int(4, 180) * 1000, 500),
    ownerId: `u-${rng.int(2, 8)}`,
    city: loc.city,
    country: loc.country,
    industry: rng.pick(INDUSTRIES),
    tags: rng.pickMany(TAG_POOL, rng.int(0, 2)),
    notes: "Interested in automating pipeline reporting. Asked for a pricing breakdown for 25+ seats.",
    lastActivityAt: daysAgo(rng.int(0, 20), rng.int(8, 18), rng),
    avatarHue: rng.int(0, 359),
    createdAt: daysAgo(rng.int(0, 90), rng.int(8, 18), rng),
  };
});
