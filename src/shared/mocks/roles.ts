import type { PermissionAction, PermissionModule, Role } from "@/shared/types";
import { daysAgo } from "./_seed";

export const PERMISSION_MODULES: PermissionModule[] = [
  "leads", "contacts", "companies", "customers", "deals", "pipeline",
  "tasks", "calendar", "products", "reports", "team", "settings",
];
export const PERMISSION_ACTIONS: PermissionAction[] = ["view", "create", "edit", "delete", "export"];

const all = (actions: PermissionAction[]) =>
  Object.fromEntries(PERMISSION_MODULES.map((m) => [m, actions])) as Record<PermissionModule, PermissionAction[]>;

export const rolesSeed: Role[] = [
  {
    id: "role-admin", name: "Administrator", color: "#6366f1", system: true,
    description: "Full access to every module, billing and workspace settings.",
    permissions: all(PERMISSION_ACTIONS), createdAt: daysAgo(900),
  },
  {
    id: "role-manager", name: "Sales Manager", color: "#0ea5e9", system: true,
    description: "Manages the team, pipeline and forecasts. Cannot change workspace settings.",
    permissions: { ...all(["view", "create", "edit", "delete", "export"]), settings: ["view"], team: ["view", "edit"] },
    createdAt: daysAgo(900),
  },
  {
    id: "role-rep", name: "Account Executive", color: "#10b981", system: false,
    description: "Works their own leads, deals and accounts.",
    permissions: { ...all(["view", "create", "edit"]), reports: ["view"], team: ["view"], settings: [], products: ["view"] },
    createdAt: daysAgo(600),
  },
  {
    id: "role-sdr", name: "Sales Development", color: "#f59e0b", system: false,
    description: "Prospects and qualifies leads before handing off to AEs.",
    permissions: { ...all(["view"]), leads: ["view", "create", "edit"], contacts: ["view", "create", "edit"], tasks: ["view", "create", "edit"], settings: [], team: [] },
    createdAt: daysAgo(400),
  },
  {
    id: "role-support", name: "Customer Success", color: "#a855f7", system: false,
    description: "Manages onboarding, renewals and customer health.",
    permissions: { ...all(["view"]), customers: ["view", "create", "edit", "export"], tasks: ["view", "create", "edit"], settings: [] },
    createdAt: daysAgo(300),
  },
];
