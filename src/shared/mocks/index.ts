/**
 * Central entry for all seed data. The demo data layer (services/mock-db.ts)
 * loads these on first run and persists changes in localStorage.
 */
import type { Collections } from "@/shared/types";
import { usersSeed } from "./users";
import { companiesSeed } from "./companies";
import { contactsSeed } from "./contacts";
import { leadsSeed } from "./leads";
import { customersSeed } from "./customers";
import { dealsSeed, stagesSeed } from "./deals";
import { tasksSeed } from "./tasks";
import { activitiesSeed } from "./activities";
import { meetingsSeed } from "./meetings";
import { productsSeed } from "./products";
import { rolesSeed } from "./roles";
import { notificationsSeed } from "./notifications";

export type SeedData = { [K in keyof Collections]: Collections[K][] };

export const seedData: SeedData = {
  users: usersSeed,
  companies: companiesSeed,
  contacts: contactsSeed,
  leads: leadsSeed,
  customers: customersSeed,
  deals: dealsSeed,
  stages: stagesSeed,
  tasks: tasksSeed,
  activities: activitiesSeed,
  meetings: meetingsSeed,
  products: productsSeed,
  roles: rolesSeed,
  notifications: notificationsSeed,
};

export { CURRENT_USER_ID } from "./users";
export { contactName } from "./contacts";
export { PERMISSION_ACTIONS, PERMISSION_MODULES } from "./roles";
export * as analytics from "./dashboard";
