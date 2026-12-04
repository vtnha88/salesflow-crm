import * as React from "react";
import { ArrowDownRight, ArrowUpRight, type LucideIcon } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer } from "recharts";
import { Card } from "@/shared/components/ui/card";
import { Skeleton } from "@/shared/components/ui/primitives";
import { cn } from "@/shared/utils/cn";

export function TrendBadge({ value, inverse = false, className }: { value: number; inverse?: boolean; className?: string }) {
  const positive = inverse ? value < 0 : value >= 0;
  const Icon = value >= 0 ? ArrowUpRight : ArrowDownRight;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-xs font-semibold tabular",
        positive ? "bg-success-soft text-success" : "bg-danger-soft text-danger",
        className
      )}
    >
      <Icon className="size-3" />
      {Math.abs(value).toFixed(1)}%
    </span>
  );
}

/** KPI card. Variants: default (with optional sparkline) and "compact". */
export function StatCard({
  label,
  value,
  change,
  icon: Icon,
  hint,
  spark,
  inverse,
  loading,
  className,
  footer,
}: {
  label: string;
  value: React.ReactNode;
  change?: number;
  icon?: LucideIcon;
  hint?: string;
  spark?: number[];
  inverse?: boolean;
  loading?: boolean;
  className?: string;
  footer?: React.ReactNode;
}) {
  const id = React.useId().replace(/:/g, "");
  return (
    <Card className={cn("relative overflow-hidden p-5", className)}>
      <div className="flex items-center justify-between gap-2">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        {Icon && (
          <span className="grid size-8 place-items-center rounded-lg border bg-surface-muted text-muted-foreground">
            <Icon className="size-4" />
          </span>
        )}
      </div>
      {loading ? (
        <div className="mt-3 space-y-2">
          <Skeleton className="h-7 w-28" />
          <Skeleton className="h-4 w-20" />
        </div>
      ) : (
        <>
          <div className="mt-2 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="text-metric truncate">{value}</p>
              <div className="mt-1.5 flex items-center gap-2">
                {change !== undefined && <TrendBadge value={change} inverse={inverse} />}
                {hint && <span className="truncate text-xs text-muted-foreground">{hint}</span>}
              </div>
            </div>
            {spark && (
              <div className="h-10 w-24 shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={spark.map((v, i) => ({ i, v }))} margin={{ top: 2, bottom: 2, left: 0, right: 0 }}>
                    <defs>
                      <linearGradient id={`spark-${id}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.3} />
                        <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <Area type="monotone" dataKey="v" stroke="var(--chart-1)" strokeWidth={1.75} fill={`url(#spark-${id})`} isAnimationActive={false} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>
          {footer && <div className="mt-4 border-t pt-3">{footer}</div>}
        </>
      )}
    </Card>
  );
}
