import * as React from "react";
import { cn } from "@/shared/utils/cn";

/** Chart palette – reads CSS variables so charts follow the theme. */
export const CHART_COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)", "var(--chart-6)"];

export const axisProps = {
  stroke: "var(--muted-foreground)",
  fontSize: 11,
  tickLine: false,
  axisLine: false,
  tickMargin: 8,
} as const;

export const gridProps = {
  stroke: "var(--chart-grid)",
  strokeDasharray: "3 3",
  vertical: false,
} as const;

export interface TooltipItem {
  name?: string | number;
  value?: number | string | (number | string)[];
  color?: string;
  dataKey?: string | number | ((obj: unknown) => unknown);
  payload?: Record<string, unknown>;
}

/** Shared tooltip for all Recharts charts. */
export function ChartTooltip({
  active,
  payload,
  label,
  valueFormatter = (v) => String(v),
  labelKey,
}: {
  active?: boolean;
  payload?: TooltipItem[];
  label?: string | number;
  valueFormatter?: (v: number) => string;
  labelKey?: string;
}) {
  if (!active || !payload?.length) return null;
  const title = labelKey ? String(payload[0]?.payload?.[labelKey] ?? label) : label;
  return (
    <div className="min-w-36 rounded-lg border bg-popover px-3 py-2 text-xs shadow-pop">
      {title !== undefined && <p className="mb-1.5 font-medium text-foreground">{title}</p>}
      <div className="space-y-1">
        {payload.map((p, i) => (
          <div key={i} className="flex items-center justify-between gap-4">
            <span className="flex items-center gap-1.5 text-muted-foreground">
              <span className="size-2 rounded-sm" style={{ background: p.color ?? (p.payload?.fill as string) }} />
              {p.name}
            </span>
            <span className="font-medium tabular text-foreground">{valueFormatter(Number(p.value))}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ChartLegend({ items, className }: { items: { label: string; color: string; value?: React.ReactNode }[]; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs", className)}>
      {items.map((i) => (
        <span key={i.label} className="flex items-center gap-1.5 text-muted-foreground">
          <span className="size-2 rounded-full" style={{ background: i.color }} />
          {i.label}
          {i.value !== undefined && <span className="font-medium text-foreground tabular">{i.value}</span>}
        </span>
      ))}
    </div>
  );
}
