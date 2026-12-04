import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, CalendarClock, CheckSquare, Mail, Phone, Video } from "lucide-react";
import { isAfter, parseISO } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { StatCard } from "@/shared/components/crm/stat-card";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, RadialChart } from "@/shared/components/charts/charts";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { ActivityTimeline } from "@/shared/components/crm/crm-widgets";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { FadeIn, StaggerContainer, StaggerItem } from "@/shared/components/motion";
import { MEETING_TYPE } from "@/shared/constants/status";
import { analyticsService } from "@/shared/services/analytics";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { formatDate, formatTime } from "@/shared/utils/format";
import type { ActivityType } from "@/shared/types";
import { cn } from "@/shared/utils/cn";

const FILTERS: { value: "all" | ActivityType; label: string }[] = [
  { value: "all", label: "All" },
  { value: "call", label: "Calls" },
  { value: "email", label: "Emails" },
  { value: "meeting", label: "Meetings" },
  { value: "note", label: "Notes" },
];

export function ActivityDashboardPage() {
  const daily = analyticsService.dailyActivity();
  const activities = useCollection("activities");
  const meetings = useCollection("meetings");
  const users = useCollection("users");
  const userMap = useLookup("users");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const sum = (k: "calls" | "emails" | "meetings" | "tasks") => daily.reduce((s, d) => s + d[k], 0);
  const feed = useMemo(() => activities.filter((a) => filter === "all" || a.type === filter).slice(0, 6), [activities, filter]);
  const upcoming = meetings.filter((m) => isAfter(parseISO(m.start), new Date())).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 5);

  const repActivity = users
    .filter((u) => u.quota > 0)
    .map((u) => {
      const mine = activities.filter((a) => a.userId === u.id);
      return {
        user: u,
        calls: mine.filter((a) => a.type === "call").length * 7 + (u.dealsWon % 9),
        emails: mine.filter((a) => a.type === "email").length * 18 + u.dealsWon,
        meetings: mine.filter((a) => a.type === "meeting").length * 3 + (u.dealsWon % 5),
      };
    })
    .sort((a, b) => b.calls + b.emails - (a.calls + a.emails));
  const maxTotal = Math.max(...repActivity.map((r) => r.calls + r.emails + r.meetings));

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="CRM Activity"
          description="Team engagement across calls, emails, meetings and tasks – last 30 days."
          breadcrumbs={[{ label: "Dashboards", href: "/dashboards/sales" }, { label: "CRM Activity" }]}
          actions={
            <Button size="sm" variant="outline" asChild>
              <Link to="/activities/list">Activity log</Link>
            </Button>
          }
        />
      </FadeIn>

      <StaggerContainer delayChildren={0.3} staggerDelay={0.08}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StaggerItem>
            <StatCard label="Calls logged" value={sum("calls").toLocaleString()} change={6.4} icon={Phone} spark={daily.map((d) => d.calls)} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Emails sent" value={sum("emails").toLocaleString()} change={11.2} icon={Mail} spark={daily.map((d) => d.emails)} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Meetings held" value={sum("meetings").toLocaleString()} change={-3.1} icon={Video} spark={daily.map((d) => d.meetings)} />
          </StaggerItem>
          <StaggerItem>
            <StatCard label="Tasks completed" value={sum("tasks").toLocaleString()} change={4.7} icon={CheckSquare} spark={daily.map((d) => d.tasks)} />
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.5} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-3">
          <StaggerItem>
            <ChartCard className="xl:col-span-2" title="Daily activity" description="Stacked volume by channel" data={daily}>
          <AreaChart
            data={daily}
            xKey="day"
            stacked
            height={280}
            series={[
              { key: "emails", label: "Emails", color: "var(--chart-2)" },
              { key: "calls", label: "Calls", color: "var(--chart-1)" },
              { key: "tasks", label: "Tasks", color: "var(--chart-4)" },
              { key: "meetings", label: "Meetings", color: "var(--chart-3)" },
            ]}
          />
            </ChartCard>
          </StaggerItem>
          <StaggerItem>
            <ChartCard title="Goal completion" description="Weekly activity targets">
              <RadialChart
                height={210}
                data={[
                  { name: "Calls", value: 86 },
                  { name: "Emails", value: 72, color: "var(--chart-2)" },
                  { name: "Meetings", value: 58, color: "var(--chart-3)" },
                ]}
              />
            </ChartCard>
          </StaggerItem>
        </div>
      </StaggerContainer>

      <StaggerContainer delayChildren={0.7} staggerDelay={0.1}>
        <div className="mt-4 grid grid-cols-1 gap-4 xl:grid-cols-5">
          <StaggerItem>
            <Card className="xl:col-span-3">
          <CardHeader
            title="Activity feed"
            description="Latest interactions across the team"
            action={
              <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)}>
                <TabsList className="h-8">
                  {FILTERS.map((f) => (
                    <TabsTrigger key={f.value} value={f.value} className="px-2 text-xs">
                      {f.label}
                    </TabsTrigger>
                  ))}
                </TabsList>
              </Tabs>
            }
          />
          <div className="p-5 pt-5">
            <ActivityTimeline activities={feed} users={userMap} emptyText="No activity of this type" />
            </div>
            </Card>
          </StaggerItem>

          <StaggerItem>
            <div className="space-y-4 xl:col-span-2">
              <Card>
                <CardHeader title="Upcoming meetings" action={<Button variant="ghost" size="xs" asChild><Link to="/calendar/week">Calendar <ArrowRight /></Link></Button>} />
                <ul className="space-y-2 p-5 pt-4">
                  {upcoming.map((m) => (
                    <li key={m.id}>
                      <Link to={`/calendar/meetings/${m.id}`} className="flex gap-3 rounded-lg border p-3 transition hover:border-ring/40 hover:bg-surface-muted/40">
                        <span className="w-12 shrink-0 text-center">
                          <span className="block text-[11px] font-medium uppercase text-muted-foreground">{formatDate(m.start, "MMM")}</span>
                          <span className="block text-lg font-semibold leading-tight tabular">{formatDate(m.start, "d")}</span>
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium">{m.title}</span>
                          <span className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                            <CalendarClock className="size-3.5" /> {formatTime(m.start)} · {m.location}
                          </span>
                        </span>
                        <span className={cn("h-fit rounded-md border px-1.5 py-0.5 text-[11px] font-medium", MEETING_TYPE[m.type].className)}>{MEETING_TYPE[m.type].label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </Card>

              <Card>
                <CardHeader title="Activity by rep" description="Calls · emails · meetings" />
                <ul className="space-y-3 p-5 pt-4">
                  {repActivity.map((r) => {
                const total = r.calls + r.emails + r.meetings;
                return (
                  <li key={r.user.id} className="flex items-center gap-3">
                    <EntityAvatar name={r.user.name} hue={r.user.avatarHue} size="sm" />
                    <div className="min-w-0 flex-1">
                      <div className="flex justify-between text-sm">
                        <span className="truncate">{r.user.name}</span>
                        <span className="font-medium tabular">{total}</span>
                      </div>
                      <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-muted" style={{ width: `${(total / maxTotal) * 100}%` }}>
                        <span className="bg-chart-1" style={{ width: `${(r.calls / total) * 100}%` }} />
                        <span className="bg-chart-2" style={{ width: `${(r.emails / total) * 100}%` }} />
                        <span className="bg-chart-3" style={{ width: `${(r.meetings / total) * 100}%` }} />
                      </div>
                    </div>
                  </li>
                  );
                })}
                </ul>
              </Card>
            </div>
          </StaggerItem>
        </div>
      </StaggerContainer>
    </>
  );
}
