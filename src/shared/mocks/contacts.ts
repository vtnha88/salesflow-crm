import type { Contact, ContactStatus, LeadSource } from "@/shared/types";
import { companiesSeed } from "./companies";
import { createRng, daysAgo, personName, phone, slug, SOURCES, TAG_POOL, TITLES, LOCATIONS, VN_LAST } from "./_seed";

const rng = createRng(303);
const STATUSES: ContactStatus[] = ["active", "active", "active", "inactive", "lead"];

export const contactsSeed: Contact[] = Array.from({ length: 40 }, (_, i) => {
  const n = personName(rng);
  const company = companiesSeed[i % companiesSeed.length]!;
  const loc = LOCATIONS.find((l) => l.city === company.city) ?? LOCATIONS[0];
  return {
    id: `ct-${i + 1}`,
    firstName: n.firstName,
    lastName: n.lastName,
    email: `${slug(n.firstName.split(" ").pop()!)}.${slug(n.lastName)}@${company.domain}`,
    phone: phone(rng, loc.phone),
    title: rng.pick(TITLES),
    companyId: company.id,
    ownerId: company.ownerId,
    status: rng.pick(STATUSES),
    source: rng.pick(SOURCES) as LeadSource,
    city: company.city,
    country: company.country,
    tags: rng.pickMany(TAG_POOL, rng.int(0, 2)),
    lastContactedAt: daysAgo(rng.int(0, 45), rng.int(8, 18), rng),
    avatarHue: rng.int(0, 359),
    linkedin: `linkedin.com/in/${slug(n.full)}`,
    createdAt: daysAgo(rng.int(20, 500)),
  };
});

/** Vietnamese names are displayed family-name first. */
export const contactName = (c: Pick<Contact, "firstName" | "lastName">) =>
  VN_LAST.has(c.lastName) ? `${c.lastName} ${c.firstName}` : `${c.firstName} ${c.lastName}`;
