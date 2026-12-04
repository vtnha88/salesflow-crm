/**
 * Domain types for SalesFlow CRM.
 * These interfaces describe the shape your backend API should return.
 */

export type ID = string;
export type ISODate = string;

export interface BaseEntity {
  id: ID;
  createdAt: ISODate;
  updatedAt?: ISODate;
}

/* ---------- Team / users ---------- */
export type UserRole = "admin" | "manager" | "sales_rep" | "sdr" | "support";
export type UserStatus = "active" | "invited" | "suspended";

export interface User extends BaseEntity {
  name: string;
  email: string;
  phone: string;
  title: string;
  role: UserRole;
  roleId: ID;
  team: "Enterprise" | "Mid-Market" | "SMB" | "Customer Success" | "Operations";
  status: UserStatus;
  location: string;
  timezone: string;
  avatarHue: number;
  quota: number;
  closedRevenue: number;
  dealsWon: number;
  lastActiveAt: ISODate;
  bio: string;
}

/* ---------- Companies ---------- */
export type CompanyStatus = "prospect" | "active" | "partner" | "churned";
export interface Company extends BaseEntity {
  name: string;
  domain: string;
  industry: string;
  employees: number;
  annualRevenue: number;
  country: string;
  city: string;
  phone: string;
  ownerId: ID;
  status: CompanyStatus;
  description: string;
  tags: string[];
  hue: number;
  founded: number;
}

/* ---------- Contacts ---------- */
export type ContactStatus = "active" | "inactive" | "lead";
export interface Contact extends BaseEntity {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  title: string;
  companyId: ID;
  ownerId: ID;
  status: ContactStatus;
  source: LeadSource;
  city: string;
  country: string;
  tags: string[];
  lastContactedAt: ISODate;
  avatarHue: number;
  linkedin: string;
}

/* ---------- Leads ---------- */
export type LeadStatus = "new" | "contacted" | "qualified" | "proposal" | "unqualified" | "converted";
export type LeadSource = "Website" | "Referral" | "LinkedIn" | "Cold Call" | "Event" | "Paid Ads" | "Partner";
export interface Lead extends BaseEntity {
  name: string;
  email: string;
  phone: string;
  companyName: string;
  title: string;
  source: LeadSource;
  status: LeadStatus;
  score: number;
  estimatedValue: number;
  ownerId: ID;
  city: string;
  country: string;
  industry: string;
  tags: string[];
  notes: string;
  lastActivityAt: ISODate;
  avatarHue: number;
}

/* ---------- Customers ---------- */
export type CustomerStatus = "active" | "onboarding" | "at_risk" | "churned";
export type CustomerPlan = "Starter" | "Growth" | "Business" | "Enterprise";
export interface Customer extends BaseEntity {
  name: string;
  email: string;
  phone: string;
  companyId: ID;
  contactId: ID;
  ownerId: ID;
  plan: CustomerPlan;
  status: CustomerStatus;
  mrr: number;
  lifetimeValue: number;
  healthScore: number;
  customerSince: ISODate;
  renewalDate: ISODate;
  country: string;
  seats: number;
  avatarHue: number;
}

/* ---------- Deals & pipeline ---------- */
export type DealStatus = "open" | "won" | "lost";
export type Priority = "low" | "medium" | "high" | "urgent";
export interface PipelineStage {
  id: ID;
  name: string;
  probability: number;
  color: string;
  order: number;
  rottingDays: number;
}
export interface Deal extends BaseEntity {
  title: string;
  companyId: ID;
  contactId: ID;
  ownerId: ID;
  value: number;
  stageId: ID;
  probability: number;
  status: DealStatus;
  priority: Priority;
  source: LeadSource;
  expectedCloseDate: ISODate;
  productIds: ID[];
  description: string;
  lostReason?: string;
  tags: string[];
}

/* ---------- Tasks ---------- */
export type TaskStatus = "todo" | "in_progress" | "review" | "done";
export type RelatedType = "lead" | "contact" | "company" | "deal" | "customer";
export interface RelatedRef {
  type: RelatedType;
  id: ID;
  name: string;
}
export interface ChecklistItem {
  id: ID;
  label: string;
  done: boolean;
}
export interface Task extends BaseEntity {
  title: string;
  description: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: ISODate;
  assigneeId: ID;
  related?: RelatedRef;
  tags: string[];
  checklist: ChecklistItem[];
}

/* ---------- Activities ---------- */
export type ActivityType = "call" | "email" | "meeting" | "note" | "task" | "deal";
export interface Activity extends BaseEntity {
  type: ActivityType;
  subject: string;
  description: string;
  userId: ID;
  related: RelatedRef;
  date: ISODate;
  durationMin?: number;
  outcome?: "positive" | "neutral" | "negative";
}

/* ---------- Calendar ---------- */
export type MeetingType = "meeting" | "call" | "demo" | "internal" | "follow_up";
export interface Meeting extends BaseEntity {
  title: string;
  type: MeetingType;
  start: ISODate;
  end: ISODate;
  location: string;
  videoLink?: string;
  organizerId: ID;
  attendeeIds: ID[];
  contactIds: ID[];
  dealId?: ID;
  description: string;
  agenda: string[];
}

/* ---------- Products ---------- */
export type ProductStatus = "active" | "draft" | "archived";
export type BillingCycle = "one_time" | "monthly" | "yearly";
export interface Product extends BaseEntity {
  name: string;
  sku: string;
  category: string;
  price: number;
  cost: number;
  billing: BillingCycle;
  status: ProductStatus;
  description: string;
  unitsSold: number;
  revenue: number;
  features: string[];
  hue: number;
}

/* ---------- Roles ---------- */
export type PermissionAction = "view" | "create" | "edit" | "delete" | "export";
export type PermissionModule =
  | "leads" | "contacts" | "companies" | "customers" | "deals" | "pipeline"
  | "tasks" | "calendar" | "products" | "reports" | "team" | "settings";
export interface Role extends BaseEntity {
  name: string;
  description: string;
  color: string;
  system: boolean;
  permissions: Record<PermissionModule, PermissionAction[]>;
}

/* ---------- Notifications ---------- */
export interface AppNotification {
  id: ID;
  title: string;
  body: string;
  type: "deal" | "task" | "mention" | "system" | "lead";
  read: boolean;
  createdAt: ISODate;
  href?: string;
}

/** Map of every persisted collection in the demo data layer. */
export interface Collections {
  users: User;
  companies: Company;
  contacts: Contact;
  leads: Lead;
  customers: Customer;
  deals: Deal;
  stages: PipelineStage;
  tasks: Task;
  activities: Activity;
  meetings: Meeting;
  products: Product;
  roles: Role;
  notifications: AppNotification;
}
export type CollectionName = keyof Collections;
