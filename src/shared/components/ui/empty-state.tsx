import * as React from "react";
import { Inbox, type LucideIcon } from "lucide-react";
import { cn } from "@/shared/utils/cn";

export function EmptyState({
  icon: Icon = Inbox,
  title,
  description,
  action,
  className,
  compact,
}: {
  icon?: LucideIcon;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex flex-col items-center justify-center text-center", compact ? "py-8" : "py-16", className)}>
      <div className="relative mb-4">
        <div className="absolute inset-0 -m-3 rounded-full bg-primary-soft/60 blur-xl" />
        <div className="relative grid size-12 place-items-center rounded-xl border bg-surface shadow-card">
          <Icon className="size-5 text-primary" />
        </div>
      </div>
      <h3 className="text-section-title">{title}</h3>
      {description && <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-5 flex gap-2">{action}</div>}
    </div>
  );
}
