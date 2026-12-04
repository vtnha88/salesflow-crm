/**
 * Chart library – thin, themed wrappers around Recharts.
 * Line, Area, Bar, StackedBar, Donut, Pie, Funnel, Radial, Progress (ring), Comparison.
 */
import * as React from "react";
import {
  Area, AreaChart as RAreaChart, Bar, BarChart as RBarChart, CartesianGrid, Cell, Legend, Line, LineChart as RLineChart,
  Pie, PieChart as RPieChart, PolarAngleAxis, RadialBar, RadialBarChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import { axisProps, CHART_COLORS, ChartLegend, ChartTooltip, gridProps } from "./chart-theme";
import { cn } from "@/shared/utils/cn";

export interface Series {
  key: string;
  label: string;
  color?: string;
  dashed?: boolean;
}

type Fmt = (v: number) => string;
const id = () => Math.random().toString(36).slice(2, 8);

/* ---------------- Line ---------------- */
export function LineChart({
  data, xKey, series, height = 280, valueFormatter = String, yFormatter, showLegend = true,
}: { data: object[]; xKey: string; series: Series[]; height?: number; valueFormatter?: Fmt; yFormatter?: Fmt; showLegend?: boolean }) {
  return (
    <div>
      {showLegend && <ChartLegend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: s.color ?? CHART_COLORS[i]! }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RLineChart data={data} margin={{ top: 5, right: 8, left: -8, bottom: 0 }}>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey={xKey} {...axisProps} />
          <YAxis {...axisProps} tickFormatter={yFormatter ?? valueFormatter} width={56} />
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} cursor={{ stroke: "var(--border)" }} />
          {series.map((s, i) => (
            <Line
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stroke={s.color ?? CHART_COLORS[i]}
              strokeWidth={2}
              strokeDasharray={s.dashed ? "5 5" : undefined}
              dot={false}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
            />
          ))}
        </RLineChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- Area ---------------- */
export function AreaChart({
  data, xKey, series, height = 280, valueFormatter = String, yFormatter, stacked, showLegend = true,
}: { data: object[]; xKey: string; series: Series[]; height?: number; valueFormatter?: Fmt; yFormatter?: Fmt; stacked?: boolean; showLegend?: boolean }) {
  const [uid] = React.useState(id);
  return (
    <div>
      {showLegend && <ChartLegend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: s.color ?? CHART_COLORS[i]! }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RAreaChart data={data} margin={{ top: 5, right: 8, left: -8, bottom: 0 }}>
          <defs>
            {series.map((s, i) => (
              <linearGradient key={s.key} id={`${uid}-${s.key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0.28} />
                <stop offset="95%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0} />
              </linearGradient>
            ))}
          </defs>
          <CartesianGrid {...gridProps} />
          <XAxis dataKey={xKey} {...axisProps} />
          <YAxis {...axisProps} tickFormatter={yFormatter ?? valueFormatter} width={56} />
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} cursor={{ stroke: "var(--border)" }} />
          {series.map((s, i) => (
            <Area
              key={s.key}
              type="monotone"
              dataKey={s.key}
              name={s.label}
              stackId={stacked ? "1" : undefined}
              stroke={s.color ?? CHART_COLORS[i]}
              strokeWidth={2}
              strokeDasharray={s.dashed ? "5 5" : undefined}
              fill={s.dashed ? "transparent" : `url(#${uid}-${s.key})`}
              activeDot={{ r: 4, strokeWidth: 2, stroke: "var(--card)" }}
            />
          ))}
        </RAreaChart>
      </ResponsiveContainer>
    </div>
  );
}

/* ---------------- Bar / Stacked bar ---------------- */
export function BarChart({
  data, xKey, series, height = 280, valueFormatter = String, yFormatter, stacked, horizontal, showLegend = true, barSize, radius = 4,
}: {
  data: object[]; xKey: string; series: Series[]; height?: number; valueFormatter?: Fmt; yFormatter?: Fmt;
  stacked?: boolean; horizontal?: boolean; showLegend?: boolean; barSize?: number; radius?: number;
}) {
  return (
    <div>
      {showLegend && series.length > 1 && <ChartLegend className="mb-3" items={series.map((s, i) => ({ label: s.label, color: s.color ?? CHART_COLORS[i]! }))} />}
      <ResponsiveContainer width="100%" height={height}>
        <RBarChart data={data} layout={horizontal ? "vertical" : "horizontal"} margin={{ top: 5, right: 8, left: horizontal ? 8 : -8, bottom: 0 }} barGap={4}>
          <CartesianGrid {...gridProps} vertical={horizontal} horizontal={!horizontal} />
          {horizontal ? (
            <>
              <XAxis type="number" {...axisProps} tickFormatter={yFormatter ?? valueFormatter} />
              <YAxis type="category" dataKey={xKey} {...axisProps} width={96} />
            </>
          ) : (
            <>
              <XAxis dataKey={xKey} {...axisProps} />
              <YAxis {...axisProps} tickFormatter={yFormatter ?? valueFormatter} width={56} />
            </>
          )}
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} cursor={{ fill: "var(--muted)", opacity: 0.6 }} />
          {series.map((s, i) => {
            const last = i === series.length - 1;
            const r = stacked && !last ? 0 : radius;
            return (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                stackId={stacked ? "a" : undefined}
                fill={s.color ?? CHART_COLORS[i]}
                barSize={barSize}
                radius={horizontal ? [0, r, r, 0] : [r, r, 0, 0]}
              />
            );
          })}
        </RBarChart>
      </ResponsiveContainer>
    </div>
  );
}

export const StackedBarChart = (props: Omit<React.ComponentProps<typeof BarChart>, "stacked">) => <BarChart {...props} stacked />;

/* ---------------- Donut / Pie ---------------- */
export function DonutChart({
  data, height = 220, valueFormatter = String, centerLabel, centerValue, pie, showLegend = true, colors = CHART_COLORS,
}: {
  data: { name: string; value: number; color?: string }[]; height?: number; valueFormatter?: Fmt;
  centerLabel?: string; centerValue?: React.ReactNode; pie?: boolean; showLegend?: boolean; colors?: string[];
}) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="@container">
    <div className="flex flex-col items-center gap-4 @md:flex-row @md:items-center">
      <div className="relative w-full max-w-[220px] shrink-0" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <RPieChart>
            <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} />} />
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              innerRadius={pie ? 0 : "68%"}
              outerRadius="100%"
              paddingAngle={pie ? 1 : 2}
              stroke="var(--card)"
              strokeWidth={2}
              cornerRadius={pie ? 0 : 4}
            >
              {data.map((d, i) => (
                <Cell key={d.name} fill={d.color ?? colors[i % colors.length]} />
              ))}
            </Pie>
          </RPieChart>
        </ResponsiveContainer>
        {!pie && (centerValue || centerLabel) && (
          <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
            <span className="text-xl font-semibold tabular">{centerValue ?? valueFormatter(total)}</span>
            {centerLabel && <span className="text-xs text-muted-foreground">{centerLabel}</span>}
          </div>
        )}
      </div>
      {showLegend && (
        <ul className="w-full flex-1 space-y-2.5">
          {data.map((d, i) => (
            <li key={d.name} className="flex min-w-0 items-center gap-2 text-sm">
              <span className="size-2.5 shrink-0 rounded-sm" style={{ background: d.color ?? colors[i % colors.length] }} />
              <span className="flex-1 truncate text-muted-foreground">{d.name}</span>
              <span className="font-medium tabular">{valueFormatter(d.value)}</span>
              <span className="w-11 text-right text-xs text-muted-foreground tabular">{((d.value / total) * 100).toFixed(1)}%</span>
            </li>
          ))}
        </ul>
      )}
    </div>
    </div>
  );
}

export const PieChart = (props: Omit<React.ComponentProps<typeof DonutChart>, "pie">) => <DonutChart {...props} pie />;

/* ---------------- Funnel (custom, responsive) ---------------- */
export function FunnelChart({
  data, valueFormatter = String, color = "var(--chart-1)",
}: { data: { stage: string; value: number }[]; valueFormatter?: Fmt; color?: string }) {
  const max = data[0]?.value ?? 1;
  return (
    <div className="space-y-2">
      {data.map((d, i) => {
        const pct = (d.value / max) * 100;
        const conv = i > 0 ? (d.value / data[i - 1]!.value) * 100 : 100;
        return (
          <div key={d.stage} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 text-sm max-sm:grid-cols-[80px_1fr_auto]">
            <span className="truncate text-muted-foreground">{d.stage}</span>
            <div className="relative h-8 overflow-hidden rounded-md bg-muted/60">
              <div
                className="absolute inset-y-0 left-1/2 -translate-x-1/2 rounded-md transition-all duration-700"
                style={{ width: `${Math.max(pct, 4)}%`, background: color, opacity: 1 - i * 0.12 }}
              />
              <span className="absolute inset-0 grid place-items-center text-xs font-semibold tabular text-foreground mix-blend-normal">
                <span className="rounded bg-card/80 px-1.5 py-0.5 backdrop-blur-sm">{valueFormatter(d.value)}</span>
              </span>
            </div>
            <span className={cn("w-14 text-right text-xs font-medium tabular", i === 0 ? "text-muted-foreground" : "text-foreground")}>
              {i === 0 ? "—" : `${conv.toFixed(1)}%`}
            </span>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Radial (multi-ring) ---------------- */
export function RadialChart({
  data, height = 240, valueFormatter = (v) => `${v}%`,
}: { data: { name: string; value: number; color?: string }[]; height?: number; valueFormatter?: Fmt }) {
  const items = data.map((d, i) => ({ ...d, fill: d.color ?? CHART_COLORS[i % CHART_COLORS.length] }));
  return (
    <div>
      <ResponsiveContainer width="100%" height={height}>
        <RadialBarChart data={items} innerRadius="30%" outerRadius="100%" startAngle={90} endAngle={-270} barSize={12}>
          <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
          <RadialBar dataKey="value" background={{ fill: "var(--muted)" }} cornerRadius={8} />
          <Tooltip content={<ChartTooltip valueFormatter={valueFormatter} labelKey="name" />} />
          <Legend content={() => null} />
        </RadialBarChart>
      </ResponsiveContainer>
      <ChartLegend className="justify-center" items={items.map((d) => ({ label: d.name, color: d.fill, value: valueFormatter(d.value) }))} />
    </div>
  );
}

/* ---------------- Progress ring ---------------- */
export function ProgressRing({
  value, size = 120, stroke = 10, label, sublabel, color = "var(--primary)",
}: { value: number; size?: number; stroke?: number; label?: React.ReactNode; sublabel?: string; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const v = Math.min(100, Math.max(0, value));
  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--muted)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (v / 100) * c}
          style={{ transition: "stroke-dashoffset 0.8s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        <span className="text-xl font-semibold tabular">{label ?? `${Math.round(v)}%`}</span>
        {sublabel && <span className="text-[11px] text-muted-foreground">{sublabel}</span>}
      </div>
    </div>
  );
}

/* ---------------- Comparison (current vs previous) ---------------- */
export function ComparisonChart({
  data, xKey, currentKey, previousKey, currentLabel = "This period", previousLabel = "Previous period", height = 280, valueFormatter = String,
}: {
  data: object[]; xKey: string; currentKey: string; previousKey: string; currentLabel?: string; previousLabel?: string; height?: number; valueFormatter?: Fmt;
}) {
  return (
    <BarChart
      data={data}
      xKey={xKey}
      height={height}
      valueFormatter={valueFormatter}
      barSize={10}
      series={[
        { key: previousKey, label: previousLabel, color: "color-mix(in oklch, var(--muted-foreground) 35%, transparent)" },
        { key: currentKey, label: currentLabel, color: "var(--chart-1)" },
      ]}
    />
  );
}

/* ---------------- Mini bar list (horizontal bars with labels) ---------------- */
export function BarList({
  data, valueFormatter = String, color = "var(--primary)",
}: { data: { name: string; value: number; hint?: React.ReactNode }[]; valueFormatter?: Fmt; color?: string }) {
  const max = Math.max(...data.map((d) => d.value), 1);
  return (
    <ul className="space-y-3">
      {data.map((d) => (
        <li key={d.name} className="space-y-1.5">
          <div className="flex items-center justify-between gap-2 text-sm">
            <span className="truncate">{d.name}</span>
            <span className="flex items-center gap-2 font-medium tabular">
              {d.hint}
              {valueFormatter(d.value)}
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full transition-all duration-700" style={{ width: `${(d.value / max) * 100}%`, background: color }} />
          </div>
        </li>
      ))}
    </ul>
  );
}
