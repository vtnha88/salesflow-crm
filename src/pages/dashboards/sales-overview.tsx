import { Link } from "react-router-dom";
import { ArrowRight, CircleDollarSign, Handshake, Sparkles, Target, Trophy } from "lucide-react";
import { format, isToday, parseISO } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { StatCard } from "@/shared/components/crm/stat-card";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, ProgressRing } from "@/shared/components/charts/charts";
import { DateRangePicker, useDateRange } from "@/shared/components/forms/date-pickers";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { EntityAvatar, CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, TaskCard } from "@/shared/components/crm/crm-widgets";
import { StatusBadge } from "@/shared/components/crm/badges";
import { FadeIn, StaggerContainer, StaggerItem } from "@/shared/components/motion";
import { useCollection, useCurrentUser, useLookup } from "@/shared/hooks/use-data";
import { useSimulatedLoading } from "@/shared/hooks/use-misc";
import { analyticsService, dealStats, leadStats, leaderboard, pipelineByStage } from "@/shared/services/analytics";
import { taskService } from '@/shared/services';
import { formatCurrency } from "@/shared/utils/format";
import { useState } from "react";

export function SalesOverviewPage() {
  const me = useCurrentUser();
  const deals = useCollection("deals");
  const leads = useCollection("leads");
  const stages = useCollection("stages");
  const users = useCollection("users");
  const tasks = useCollection("tasks");
  const activities = useCollection("activities");
  const userMap = useLookup("users");
  const companyMap = useLookup("companies");
  const [range, setRange] = useDateRange(30);
  const [period, setPeriod] = useState<"6" | "12">("12");
  const loading = useSimulatedLoading();

  const ds = dealStats(deals);
  const ls = leadStats(leads);
  const revenue = analyticsService.monthlyRevenue();
  const series = period === "6" ? revenue.slice(-6) : revenue;
  const quarterTarget = 1_250_000;
  const quarterClosed = revenue.slice(-3).reduce((s, m) => s + m.revenue, 0);
  const pipeline = pipelineByStage(deals.filter((d) => d.status === "open"), stages.filter((s) => s.probability > 0 && s.probability < 100));
  const maxStage = Math.max(...pipeline.map((p) => p.value), 1);
  const topDeals = [...deals].filter((d) => d.status === "open").sort((a, b) => b.value - a.value).slice(0, 5);
  const reps = leaderboard(users).slice(0, 5);
  const myTasks = tasks.filter((t) => t.status !== "done").sort((a, b) => a.dueDate.localeCompare(b.dueDate)).slice(0, 4);
  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title={`${greeting}, ${me.name.split(" ")[0]}`}
          description={`Here's what's happening with your pipeline · ${format(new Date(), "EEEE, MMMM d")}`}
          breadcrumbs={[{ label: "Dashboards", href: "/dashboards/sales" }, { label: "Sales Overview" }]}
          actions={
            <>
              <DateRangePicker value={range} onChange={setRange} />
              <Button size="sm" asChild>
                <Link to="/reports/sales">View report</Link>
              </Button>
            </>
          }
        />
      </FadeIn>

      <StaggerContainer delayChildren={0.3} staggerDelay={0.08}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard loading={loading} label="Revenue (MTD)" value={formatCurrency(revenue.at(-1)!.revenue, { compact: true })} change={12.4} hint="vs last month" icon={CircleDollarSign} spark={revenue.map((r) => r.revenue)} />
          </StaggerItem>
          <StaggerItem>
            <StatCard loading={loading} label="Open pipeline" value={formatCurrency(ds.openValue, { compact: true })} change={8.1} hint={`${ds.openCount} deals`} icon={Handshake} spark={analyticsService.weeklyPipeline().map((w) => w.pipelineValue)} />
          </StaggerItem>
          <StaggerItem>
            <StatCard loading={loading} label="Win rate" value={`${ds.winRate.toFixed(1)}%`} change={3.2} hint={`${ds.wonCount} won · ${ds.lostCount} lost`} icon={Trophy} />
          </StaggerItem>
          <StaggerItem>
            <StatCard loading={loading} label="New leads" value={ls.total} change={-2.4} hint={`avg. score ${ls.avgScore}`} icon={Sparkles} />
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.5} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <StaggerItem>
            <ChartCard
              className="xl:col-span-2"
              title="Revenue vs. target"
              description="Monthly closed-won revenue compared with plan"
              data={series}
              action={
                <Tabs value={period} onValueChange={(v) => setPeriod(v as "6" | "12")}>
                  <TabsList className="h-8">
                    <TabsTrigger value="6" className="text-xs">6M</TabsTrigger>
                    <TabsTrigger value="12" className="text-xs">12M</TabsTrigger>
                  </TabsList>
                </Tabs>
              }
            >
              <AreaChart
                data={series}
                xKey="month"
                height={290}
                valueFormatter={(v) => formatCurrency(v, { compact: true })}
                series={[
                  { key: "revenue", label: "Revenue" },
                  { key: "target", label: "Target", color: "var(--muted-foreground)", dashed: true },
                ]}
              />
            </ChartCard>
          </StaggerItem>

          <StaggerItem>
            <Card className="flex flex-col">
              <CardHeader title="Quarterly quota" description="Team attainment this quarter" />
              <div className="flex flex-1 flex-col items-center justify-center gap-4 p-5">
                <ProgressRing value={(quarterClosed / quarterTarget) * 100} size={168} stroke={14} sublabel="of target" />
                <div className="grid w-full grid-cols-2 gap-3 text-center">
                  <div className="rounded-lg bg-surface-muted p-3">
                    <p className="text-xs text-muted-foreground">Closed</p>
                    <p className="mt-0.5 font-semibold tabular">{formatCurrency(quarterClosed, { compact: true })}</p>
                  </div>
                  <div className="rounded-lg bg-surface-muted p-3">
                    <p className="text-xs text-muted-foreground">Target</p>
                    <p className="mt-0.5 font-semibold tabular">{formatCurrency(quarterTarget, { compact: true })}</p>
                  </div>
                </div>
                <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
                  <Target className="size-3.5" /> {formatCurrency(Math.max(0, quarterTarget - quarterClosed), { compact: true })} remaining to goal
                </p>
              </div>
            </Card>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.7} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-5">
          <StaggerItem>
            <Card className="xl:col-span-2">
              <CardHeader title="Pipeline by stage" description="Open deal value per stage" action={<Button variant="ghost" size="xs" asChild><Link to="/pipeline">Board <ArrowRight /></Link></Button>} />
              <div className="space-y-4 p-5">
                {pipeline.map((p) => (
                  <div key={p.id}>
                    <div className="mb-1.5 flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2">
                        <span className="size-2 rounded-full" style={{ background: p.color }} />
                        {p.stage}
                        <span className="text-xs text-muted-foreground">{p.count}</span>
                      </span>
                      <span className="font-medium tabular">{formatCurrency(p.value, { compact: true })}</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted">
                      <div className="h-full rounded-full" style={{ width: `${(p.value / maxStage) * 100}%`, background: p.color }} />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card className="xl:col-span-3">
              <CardHeader title="Top open deals" description="Largest opportunities in play" action={<Button variant="ghost" size="xs" asChild><Link to="/deals">All deals <ArrowRight /></Link></Button>} />
              <div className="relative overflow-x-auto p-2 pt-3">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-left text-xs text-muted-foreground">
                      <th className="px-3 py-2 font-medium">Deal</th>
                      <th className="px-3 py-2 font-medium">Stage</th>
                      <th className="px-3 py-2 font-medium">Owner</th>
                      <th className="px-3 py-2 text-right font-medium">Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topDeals.map((d) => {
                      const company = companyMap.get(d.companyId);
                      const owner = userMap.get(d.ownerId);
                      const stage = stages.find((s) => s.id === d.stageId);
                      return (
                        <tr key={d.id} className="border-t transition hover:bg-surface-muted/60">
                          <td className="px-3 py-2.5">
                            <Link to={`/deals/${d.id}`} className="group flex items-center gap-2.5">
                              {company && <CompanyLogo name={company.name} hue={company.hue} size="sm" />}
                              <span className="min-w-0">
                                <span className="block max-w-[220px] truncate font-medium group-hover:text-primary">{d.title.split(" – ")[1]}</span>
                                <span className="block truncate text-xs text-muted-foreground">{company?.name}</span>
                              </span>
                            </Link>
                          </td>
                          <td className="whitespace-nowrap px-3 py-2.5">
                            <span className="inline-flex items-center gap-1.5 text-xs">
                              <span className="size-2 rounded-full" style={{ background: stage?.color }} /> {stage?.name}
                            </span>
                          </td>
                          <td className="px-3 py-2.5">{owner && <EntityAvatar name={owner.name} hue={owner.avatarHue} size="xs" />}</td>
                          <td className="px-3 py-2.5 text-right font-semibold tabular">{formatCurrency(d.value)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </Card>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.9} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-2 xl:grid-cols-3">
          <StaggerItem>
            <Card>
              <CardHeader title="Leaderboard" description="Closed revenue this quarter" action={<Button variant="ghost" size="xs" asChild><Link to="/team">Team <ArrowRight /></Link></Button>} />
              <ul className="space-y-1 p-3">
                {reps.map((r, i) => (
                  <li key={r.id}>
                    <Link to={`/team/${r.id}`} className="flex items-center gap-3 rounded-lg px-2 py-2 transition hover:bg-surface-muted">
                      <span className="w-4 text-center text-xs font-semibold text-muted-foreground tabular">{i + 1}</span>
                      <EntityAvatar name={r.name} hue={r.avatarHue} size="md" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">{r.name}</span>
                        <span className="block text-xs text-muted-foreground">{r.attainment}% of quota</span>
                      </span>
                      <span className="text-sm font-semibold tabular">{formatCurrency(r.closedRevenue, { compact: true })}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card>
              <CardHeader title="Upcoming tasks" description={`${tasks.filter((t) => t.status !== "done").length} open tasks`} action={<Button variant="ghost" size="xs" asChild><Link to="/tasks">All <ArrowRight /></Link></Button>} />
              <div className="space-y-2.5 p-5 pt-4">
                {myTasks.map((t) => (
                  <TaskCard
                    key={t.id}
                    task={t}
                    assignee={userMap.get(t.assigneeId)}
                    onToggle={() => taskService.updateNow(t.id, { status: t.status === "done" ? "todo" : "done" })}
                    className={isToday(parseISO(t.dueDate)) ? "border-warning/40" : undefined}
                  />
                ))}
              </div>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <Card className="lg:col-span-2 xl:col-span-1">
              <CardHeader title="Recent activity" action={<Button variant="ghost" size="xs" asChild><Link to="/activities">Timeline <ArrowRight /></Link></Button>} />
              <div className="p-5 pt-4">
                <ActivityTimeline activities={activities.slice(0, 4)} users={userMap} />
              </div>
            </Card>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <FadeIn delay={1.1} duration={0.5}>
        <Card className="mt-4">
          <CardHeader title="Newest leads" description="Most recent inbound and outbound leads" action={<Button variant="ghost" size="xs" asChild><Link to="/leads">All leads <ArrowRight /></Link></Button>} />
          <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-4">
            {[...leads].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((l) => (
              <Link key={l.id} to={`/leads/${l.id}`} className="rounded-lg border p-3.5 transition hover:border-ring/40 hover:bg-surface-muted/40">
                <div className="flex items-center gap-2.5">
                  <EntityAvatar name={l.name} hue={l.avatarHue} />
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-medium">{l.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{l.companyName}</span>
                  </span>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <StatusBadge kind="lead" value={l.status} />
                  <span className="text-sm font-semibold tabular">{formatCurrency(l.estimatedValue, { compact: true })}</span>
                </div>
              </Link>
            ))}
          </div>
        </Card>
      </FadeIn>
    </>
  );
}
