import type { Company, CompanyStatus } from "@/shared/types";
import { createRng, daysAgo, INDUSTRIES, LOCATIONS, phone, TAG_POOL } from "./_seed";

const rng = createRng(202);

const NAMES = [
  "Lumen Analytics", "Northwind Logistics", "VinaTech Solutions", "Saigon Retail Group", "Brightpath Health",
  "Kestrel Fintech", "Orbital Media", "Hanoi Smart Factory", "Acme Robotics", "Bluefin Commerce",
  "Mekong Energy", "Pioneer Education", "Atlas Realty", "Cobalt Security", "Golden Lotus Hospitality",
  "Nimbus Cloud", "Redwood Consulting", "Sakura Mobility", "Helix Biotech", "Vertex Payments",
  "Lotus Pharma", "Quantum Freight", "Starlight Studios", "Evergreen Foods", "Delta Marine",
];

const STATUSES: CompanyStatus[] = ["active", "active", "prospect", "active", "partner", "prospect", "churned"];

export const companiesSeed: Company[] = NAMES.map((name, i) => {
  const loc = rng.pick(LOCATIONS);
  const employees = rng.pick([18, 45, 120, 240, 560, 1200, 3400, 8000]);
  return {
    id: `co-${i + 1}`,
    name,
    domain: name.toLowerCase().replace(/[^a-z]+/g, "") + ".com",
    industry: rng.pick(INDUSTRIES),
    employees,
    annualRevenue: rng.round(employees * rng.int(60, 220) * 1000, 100000),
    country: loc.country,
    city: loc.city,
    phone: phone(rng, loc.phone),
    ownerId: `u-${rng.int(2, 8)}`,
    status: rng.pick(STATUSES),
    description: `${name} is a ${loc.country}-based company operating in a fast-growing market, evaluating tools to scale revenue operations.`,
    tags: rng.pickMany(TAG_POOL, rng.int(0, 2)),
    hue: (i * 47) % 360,
    founded: rng.int(1998, 2021),
    createdAt: daysAgo(rng.int(30, 700)),
  };
});
