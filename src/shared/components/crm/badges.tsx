import { Badge } from "@/shared/components/ui/badge";
import {
  COMPANY_STATUS, CONTACT_STATUS, CUSTOMER_STATUS, DEAL_STATUS, LEAD_STATUS, PRIORITY, PRODUCT_STATUS, TASK_STATUS, USER_STATUS,
} from "@/shared/constants/status";
import type {
  CompanyStatus, ContactStatus, CustomerStatus, DealStatus, LeadStatus, Priority, ProductStatus, TaskStatus, UserStatus,
} from "@/shared/types";
import { cn } from "@/shared/utils/cn";

const MAPS = {
  lead: LEAD_STATUS,
  contact: CONTACT_STATUS,
  company: COMPANY_STATUS,
  customer: CUSTOMER_STATUS,
  deal: DEAL_STATUS,
  product: PRODUCT_STATUS,
  task: TASK_STATUS,
  user: USER_STATUS,
} as const;

type Kind = keyof typeof MAPS;
type ValueOf<K extends Kind> = K extends "lead" ? LeadStatus : K extends "contact" ? ContactStatus : K extends "company" ? CompanyStatus
  : K extends "customer" ? CustomerStatus : K extends "deal" ? DealStatus : K extends "product" ? ProductStatus : K extends "task" ? TaskStatus : UserStatus;

/** Status badge for any entity: <StatusBadge kind="lead" value="qualified" /> */
export function StatusBadge<K extends Kind>({ kind, value, className }: { kind: K; value: ValueOf<K>; className?: string }) {
  const meta = (MAPS[kind] as Record<string, { label: string; variant: Parameters<typeof Badge>[0]["variant"] }>)[value];
  if (!meta) return null;
  return (
    <Badge variant={meta.variant} dot className={className}>
      {meta.label}
    </Badge>
  );
}

/** Lead status badge (alias kept for readability in docs). */
export const LeadStatusBadge = ({ status }: { status: LeadStatus }) => <StatusBadge kind="lead" value={status} />;

const PRIORITY_LEVEL: Record<Priority, number> = { low: 1, medium: 2, high: 3, urgent: 3 };

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const p = PRIORITY[priority];
  const level = PRIORITY_LEVEL[priority];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-xs font-medium", className)}>
      <span className="flex items-end gap-[2px]" aria-hidden>
        {[0, 1, 2].map((i) => (
          <span key={i} className="w-[3px] rounded-full" style={{ height: 5 + i * 3, background: i < level ? p.color : "var(--border)" }} />
        ))}
      </span>
      {p.label}
    </span>
  );
}

/** Horizontal score bar 0-100 (lead score, health score…). */
export function ScoreBar({ value, className, showValue = true }: { value: number; className?: string; showValue?: boolean }) {
  const color = value >= 75 ? "var(--success)" : value >= 45 ? "var(--warning)" : "var(--danger)";
  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <span className="h-1.5 w-16 overflow-hidden rounded-full bg-muted">
        <span className="block h-full rounded-full" style={{ width: `${value}%`, background: color }} />
      </span>
      {showValue && <span className="w-6 text-xs font-medium tabular">{value}</span>}
    </span>
  );
}
