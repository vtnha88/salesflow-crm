import { useMemo, useState } from "react";
import { Clock, Gauge, Percent, Target } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { BarChart, ComparisonChart, DonutChart, FunnelChart, LineChart } from "@/shared/components/charts/charts";
import { DateRangePicker, useDateRange } from "@/shared/components/forms/date-pickers";
import { Select } from "@/shared/components/ui/select";
import { Card } from "@/shared/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { TrendBadge } from "@/shared/components/crm/stat-card";
import { FadeIn, StaggerContainer, StaggerItem } from "@/shared/components/motion";
import { analyticsService, countBy } from "@/shared/services/analytics";
import { useCollection } from "@/shared/hooks/use-data";
import { formatNumber } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

const TEAMS = [
  { value: "all", label: "All teams" },
  { value: "Enterprise", label: "Enterprise" },
  { value: "Mid-Market", label: "Mid-Market" },
  { value: "SMB", label: "SMB" },
];

/** Compact metric used in the analytics header strip. */
function Metric({ icon: Icon, label, value, change, inverse }: { icon: typeof Clock; label: string; value: string; change: number; inverse?: boolean }) {
  return (
    <div className="flex items-center gap-3 p-4">
      <span className="grid size-10 place-items-center rounded-lg bg-primary-soft text-primary">
        <Icon className="size-5" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-muted-foreground">{label}</p>
        <div className="flex items-center gap-2">
          <span className="text-lg font-semibold tabular">{value}</span>
          <TrendBadge value={change} inverse={inverse} />
        </div>
      </div>
    </div>
  );
}

export function SalesAnalyticsPage() {
  const [range, setRange] = useDateRange(90);
  const [team, setTeam] = useState("all");
  const deals = useCollection("deals");
  const weekly = analyticsService.weeklyPipeline();
  const monthly = analyticsService.monthlyRevenue();
  // Team filter scales the demo series so the control is visibly interactive
  const factor = team === "all" ? 1 : team === "Enterprise" ? 0.46 : team === "Mid-Market" ? 0.34 : 0.2;
  const scaled = useMemo(
    () => weekly.map((w) => ({ ...w, created: Math.round(w.created * factor), won: Math.round(w.won * factor), lost: Math.round(w.lost * factor) })),
    [weekly, factor]
  );
  const winRate = monthly.map((m, i) => ({ month: m.month, winRate: 26 + i * 0.9 + ((i * 7) % 5), benchmark: 30 }));
  const funnel = analyticsService.conversionFunnel().map((f) => ({ ...f, value: Math.round(f.value * factor) }));
  const sources = analyticsService.leadSources().map((s) => ({ ...s, value: Math.round(s.value * factor) }));
  const bySource = countBy(deals.filter((d) => d.status === "won"), (d) => d.source);

  const heat = analyticsService.activityHeatmap();
  const maxHeat = Math.max(...heat.flatMap((d) => d.slots.map((s) => s.value)));

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Sales Analytics"
          description="Understand conversion, velocity and what drives wins."
          breadcrumbs={[{ label: "Dashboards", href: "/dashboards/sales" }, { label: "Sales Analytics" }]}
          actions={
            <>
              <Select className="h-8 w-36" value={team} onValueChange={setTeam} options={TEAMS} />
              <DateRangePicker value={range} onChange={setRange} />
            </>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <Card className="grid grid-cols-1 divide-y sm:grid-cols-2 sm:divide-y-0 xl:grid-cols-4 xl:divide-x [&>*:nth-child(2)]:sm:border-l [&>*:nth-child(3)]:sm:border-t [&>*:nth-child(4)]:sm:border-t [&>*:nth-child(4)]:sm:border-l xl:[&>*]:!border-t-0">
          <Metric icon={Percent} label="Lead → customer" value="4.8%" change={0.6} />
          <Metric icon={Target} label="Avg. win rate" value="34.2%" change={2.1} />
          <Metric icon={Clock} label="Sales cycle" value="39 days" change={-4.3} inverse />
          <Metric icon={Gauge} label="Pipeline velocity" value="$18.4K/day" change={6.7} />
        </Card>
      </FadeIn>

      <StaggerContainer delayChildren={0.4} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <StaggerItem>
            <ChartCard className="xl:col-span-2" title="Deal flow" description="Deals created, won and lost per week" data={scaled}>
          <Tabs defaultValue="flow">
            <TabsList className="mb-4">
              <TabsTrigger value="flow">Created vs. closed</TabsTrigger>
              <TabsTrigger value="winrate">Win rate trend</TabsTrigger>
            </TabsList>
            <TabsContent value="flow">
              <BarChart
                data={scaled}
                xKey="week"
                height={270}
                barSize={10}
                series={[
                  { key: "created", label: "Created" },
                  { key: "won", label: "Won", color: "var(--chart-3)" },
                  { key: "lost", label: "Lost", color: "var(--chart-5)" },
                ]}
              />
            </TabsContent>
            <TabsContent value="winrate">
              <LineChart
                data={winRate}
                xKey="month"
                height={270}
                valueFormatter={(v) => `${v.toFixed(1)}%`}
                series={[
                  { key: "winRate", label: "Win rate" },
                  { key: "benchmark", label: "Benchmark", color: "var(--muted-foreground)", dashed: true },
                ]}
              />
            </TabsContent>
          </Tabs>
        </ChartCard>
          </StaggerItem>

          <StaggerItem>
            <ChartCard title="Lead sources" description="Where new leads come from" data={sources}>
              <DonutChart data={sources} height={190} centerLabel="leads" valueFormatter={(v) => formatNumber(v)} />
            </ChartCard>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.6} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2">
          <StaggerItem>
            <ChartCard title="Conversion funnel" description="Stage-to-stage conversion, last 90 days" data={funnel}>
              <FunnelChart data={funnel} valueFormatter={(v) => formatNumber(v, true)} />
            </ChartCard>
          </StaggerItem>
          <StaggerItem>
            <ChartCard title="Days in stage" description="Average time a deal spends in each stage" data={analyticsService.salesCycleByStage()}>
              <BarChart
                data={analyticsService.salesCycleByStage()}
                xKey="stage"
                horizontal
                height={250}
                barSize={18}
                valueFormatter={(v) => `${v} d`}
                series={[{ key: "days", label: "Days", color: "var(--chart-2)" }]}
              />
            </ChartCard>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.8} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <StaggerItem>
            <ChartCard className="xl:col-span-2" title="Win / loss drivers" description="Primary reason recorded on closed deals" data={analyticsService.winLossReasons()}>
              <ComparisonChart
                data={analyticsService.winLossReasons()}
                xKey="reason"
                currentKey="won"
                previousKey="lost"
                currentLabel="Won"
                previousLabel="Lost"
                height={260}
              />
            </ChartCard>
          </StaggerItem>

          <StaggerItem>
            <ChartCard title="Best time to reach prospects" description="Connect rate by weekday and hour">
              <div className="relative overflow-x-auto">
                <div className="grid min-w-[300px] grid-cols-[36px_repeat(6,1fr)] gap-1.5 text-[11px]">
                  <span />
                  {heat[0]!.slots.map((s) => (
                    <span key={s.hour} className="text-center text-muted-foreground">{s.hour}h</span>
                  ))}
                  {heat.map((d) => (
                    <div key={d.day} className="contents">
                      <span className="self-center text-muted-foreground">{d.day}</span>
                      {d.slots.map((s) => (
                        <span
                          key={s.hour}
                          title={`${d.day} ${s.hour}:00 – ${s.value}% connect rate`}
                          className="aspect-square rounded-md"
                          style={{ background: `color-mix(in oklch, var(--primary) ${Math.round((s.value / maxHeat) * 90) + 6}%, transparent)` }}
                        />
                      ))}
                    </div>
                  ))}
                </div>
              </div>
              <div className="mt-4 flex items-center justify-end gap-2 text-[11px] text-muted-foreground">
                Low
                {[10, 30, 55, 80, 96].map((p) => (
                  <span key={p} className="size-3 rounded-sm" style={{ background: `color-mix(in oklch, var(--primary) ${p}%, transparent)` }} />
                ))}
                High
              </div>
            </ChartCard>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <FadeIn delay={1.0} duration={0.5}>
        <Card className="mt-4 p-5">
          <h3 className="text-section-title">Won deals by source</h3>
          <p className="text-caption">Count of closed-won deals per lead source</p>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-7">
            {bySource.map((s, i) => (
              <div key={s.name} className={cn("rounded-lg border p-3", i === 0 && "border-primary/30 bg-primary-soft/50")}>
                <p className="truncate text-xs text-muted-foreground">{s.name}</p>
                <p className="mt-1 text-xl font-semibold tabular">{s.value}</p>
              </div>
            ))}
          </div>
        </Card>
      </FadeIn>
    </>
  );
}
