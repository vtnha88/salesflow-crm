/**
 * Label + color mapping for every enum in the app.
 * Change labels or badge colors here and they update everywhere.
 */
import type { BadgeVariant } from "@/shared/components/ui/badge";
import type {
  ActivityType, BillingCycle, CompanyStatus, ContactStatus, CustomerStatus, DealStatus, LeadStatus,
  MeetingType, Priority, ProductStatus, TaskStatus, UserRole, UserStatus,
} from "@/shared/types";
import {
  CalendarClock, CheckSquare, FileText, Handshake, Mail, Phone, type LucideIcon,
} from "lucide-react";

type Meta = { label: string; variant: BadgeVariant };

export const LEAD_STATUS: Record<LeadStatus, Meta> = {
  new: { label: "New", variant: "info" },
  contacted: { label: "Contacted", variant: "default" },
  qualified: { label: "Qualified", variant: "success" },
  proposal: { label: "Proposal", variant: "warning" },
  unqualified: { label: "Unqualified", variant: "neutral" },
  converted: { label: "Converted", variant: "solid" },
};

export const CONTACT_STATUS: Record<ContactStatus, Meta> = {
  active: { label: "Active", variant: "success" },
  inactive: { label: "Inactive", variant: "neutral" },
  lead: { label: "Lead", variant: "info" },
};

export const COMPANY_STATUS: Record<CompanyStatus, Meta> = {
  prospect: { label: "Prospect", variant: "info" },
  active: { label: "Active", variant: "success" },
  partner: { label: "Partner", variant: "default" },
  churned: { label: "Churned", variant: "danger" },
};

export const CUSTOMER_STATUS: Record<CustomerStatus, Meta> = {
  active: { label: "Active", variant: "success" },
  onboarding: { label: "Onboarding", variant: "info" },
  at_risk: { label: "At risk", variant: "warning" },
  churned: { label: "Churned", variant: "danger" },
};

export const DEAL_STATUS: Record<DealStatus, Meta> = {
  open: { label: "Open", variant: "info" },
  won: { label: "Won", variant: "success" },
  lost: { label: "Lost", variant: "danger" },
};

export const PRIORITY: Record<Priority, Meta & { color: string }> = {
  low: { label: "Low", variant: "neutral", color: "var(--muted-foreground)" },
  medium: { label: "Medium", variant: "info", color: "var(--info)" },
  high: { label: "High", variant: "warning", color: "var(--warning)" },
  urgent: { label: "Urgent", variant: "danger", color: "var(--danger)" },
};

export const TASK_STATUS: Record<TaskStatus, Meta & { color: string }> = {
  todo: { label: "To do", variant: "neutral", color: "var(--muted-foreground)" },
  in_progress: { label: "In progress", variant: "info", color: "var(--info)" },
  review: { label: "In review", variant: "warning", color: "var(--warning)" },
  done: { label: "Done", variant: "success", color: "var(--success)" },
};

export const ACTIVITY_TYPE: Record<ActivityType, { label: string; icon: LucideIcon; tone: string }> = {
  call: { label: "Call", icon: Phone, tone: "bg-success-soft text-success" },
  email: { label: "Email", icon: Mail, tone: "bg-info-soft text-info" },
  meeting: { label: "Meeting", icon: CalendarClock, tone: "bg-primary-soft text-primary" },
  note: { label: "Note", icon: FileText, tone: "bg-warning-soft text-warning" },
  task: { label: "Task", icon: CheckSquare, tone: "bg-muted text-muted-foreground" },
  deal: { label: "Deal update", icon: Handshake, tone: "bg-danger-soft text-danger" },
};

export const MEETING_TYPE: Record<MeetingType, { label: string; className: string; dot: string }> = {
  meeting: { label: "Meeting", className: "bg-primary-soft text-primary border-primary/30", dot: "bg-primary" },
  call: { label: "Call", className: "bg-success-soft text-success border-success/30", dot: "bg-success" },
  demo: { label: "Demo", className: "bg-info-soft text-info border-info/30", dot: "bg-info" },
  internal: { label: "Internal", className: "bg-muted text-muted-foreground border-border", dot: "bg-muted-foreground" },
  follow_up: { label: "Follow-up", className: "bg-warning-soft text-warning border-warning/30", dot: "bg-warning" },
};

export const PRODUCT_STATUS: Record<ProductStatus, Meta> = {
  active: { label: "Active", variant: "success" },
  draft: { label: "Draft", variant: "neutral" },
  archived: { label: "Archived", variant: "danger" },
};

export const BILLING_CYCLE: Record<BillingCycle, string> = {
  one_time: "One-time",
  monthly: "Monthly",
  yearly: "Yearly",
};

export const USER_STATUS: Record<UserStatus, Meta> = {
  active: { label: "Active", variant: "success" },
  invited: { label: "Invited", variant: "info" },
  suspended: { label: "Suspended", variant: "danger" },
};

export const USER_ROLE: Record<UserRole, string> = {
  admin: "Administrator",
  manager: "Sales Manager",
  sales_rep: "Account Executive",
  sdr: "Sales Development",
  support: "Customer Success",
};

export const toOptions = <T extends string>(map: Record<T, { label: string } | string>) =>
  (Object.keys(map) as T[]).map((value) => {
    const m = map[value];
    return { value, label: typeof m === "string" ? m : m.label };
  });
