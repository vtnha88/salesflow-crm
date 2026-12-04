import { Link, useParams } from "react-router-dom";
import { Clock, Mail, MapPin, Phone, Settings, Target } from "lucide-react";
import { format, subMonths } from "date-fns";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ActivityTimeline, DealCard, ProfileHeader, TaskCard } from "@/shared/components/crm/crm-widgets";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { ChartCard } from "@/shared/components/charts/chart-card";
import { AreaChart, ProgressRing } from "@/shared/components/charts/charts";
import { FadeIn } from "@/shared/components/motion";
import { useCollection, useLookup, useRecord } from "@/shared/hooks/use-data";
import { formatCurrency, formatRelative } from "@/shared/utils/format";

export function MemberDetailsPage() {
  const { id } = useParams();
  const user = useRecord("users", id);
  const deals = useCollection("deals");
  const tasks = useCollection("tasks");
  const activities = useCollection("activities");
  const users = useLookup("users");
  const companies = useLookup("companies");
  if (!user) return <RecordNotFound entity="Team member" backHref="/team" />;

  const mine = deals.filter((d) => d.ownerId === user.id);
  const open = mine.filter((d) => d.status === "open");
  const myTasks = tasks.filter((t) => t.assigneeId === user.id && t.status !== "done");
  const myActivity = activities.filter((a) => a.userId === user.id);
  const attainment = user.quota ? Math.round((user.closedRevenue / user.quota) * 100) : 0;
  const monthly = Array.from({ length: 6 }, (_, i) => ({
    month: format(subMonths(new Date(), 5 - i), "MMM"),
    closed: Math.round((user.closedRevenue / 6) * (0.6 + ((i * 7 + user.avatarHue) % 9) / 10)),
    target: Math.round(user.quota / 6),
  }));

  return (
    <>
      <DetailCrumbs title={user.name} items={[{ label: "Team", href: "/team" }, { label: user.name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <ProfileHeader
          avatar={<EntityAvatar name={user.name} hue={user.avatarHue} size="2xl" status={user.status === "active" ? "online" : "offline"} />}
          title={user.name}
          badges={<Badge variant="outline">{user.team}</Badge>}
          subtitle={user.title}
          meta={[
            { icon: <Mail />, label: user.email },
            { icon: <MapPin />, label: user.location },
            { icon: <Clock />, label: `${user.timezone} · active ${formatRelative(user.lastActiveAt)}` },
          ]}
          actions={
            <>
              <Button variant="outline" size="sm" asChild><a href={`mailto:${user.email}`}><Mail /> Message</a></Button>
              {user.phone && <Button variant="outline" size="sm" asChild><a href={`tel:${user.phone}`}><Phone /> Call</a></Button>}
              <Button variant="outline" size="sm" asChild><Link to={`/users/${user.id}`}><Settings /> Account</Link></Button>
            </>
          }
        />
      </FadeIn>

      <FadeIn delay={0.2} duration={0.5}>
        <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-[320px_1fr]">
        <Card className="flex flex-col items-center p-6 text-center">
          <p className="text-section-title">Quota attainment</p>
          <p className="text-caption">This quarter</p>
          <div className="my-5"><ProgressRing value={attainment} size={150} stroke={12} color={attainment >= 100 ? "var(--success)" : "var(--primary)"} sublabel="of quota" /></div>
          <div className="grid w-full grid-cols-2 gap-3">
            <div className="rounded-lg bg-surface-muted p-3"><p className="text-xs text-muted-foreground">Closed</p><p className="font-semibold tabular">{formatCurrency(user.closedRevenue, { compact: true })}</p></div>
            <div className="rounded-lg bg-surface-muted p-3"><p className="text-xs text-muted-foreground">Quota</p><p className="font-semibold tabular">{user.quota ? formatCurrency(user.quota, { compact: true }) : "—"}</p></div>
            <div className="rounded-lg bg-surface-muted p-3"><p className="text-xs text-muted-foreground">Deals won</p><p className="font-semibold tabular">{user.dealsWon}</p></div>
            <div className="rounded-lg bg-surface-muted p-3"><p className="text-xs text-muted-foreground">Open pipeline</p><p className="font-semibold tabular">{formatCurrency(open.reduce((s, d) => s + d.value, 0), { compact: true })}</p></div>
          </div>
          <p className="mt-5 text-sm text-muted-foreground">{user.bio}</p>
        </Card>
        <div className="min-w-0 space-y-4">
          <ChartCard title="Monthly performance" description="Closed revenue vs. monthly target" data={monthly} action={<Target className="size-4 text-muted-foreground" />}>
            <AreaChart data={monthly} xKey="month" height={220} valueFormatter={(v) => formatCurrency(v, { compact: true })} series={[{ key: "closed", label: "Closed" }, { key: "target", label: "Target", color: "var(--muted-foreground)", dashed: true }]} />
          </ChartCard>
          <Card>
            <Tabs defaultValue="deals">
              <div className="px-5 pt-2">
                <TabsList variant="line">
                  <TabsTrigger value="deals">Open deals <span className="text-xs text-muted-foreground">{open.length}</span></TabsTrigger>
                  <TabsTrigger value="tasks">Tasks <span className="text-xs text-muted-foreground">{myTasks.length}</span></TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                </TabsList>
              </div>
              <TabsContent value="deals" className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2">
                {open.length ? open.map((d) => <DealCard key={d.id} deal={d} companyName={companies.get(d.companyId)?.name} />) : <p className="text-sm text-muted-foreground">No open deals.</p>}
              </TabsContent>
              <TabsContent value="tasks" className="space-y-2.5 p-5">
                {myTasks.length ? myTasks.map((t) => <TaskCard key={t.id} task={t} />) : <p className="text-sm text-muted-foreground">No open tasks.</p>}
              </TabsContent>
              <TabsContent value="activity" className="p-5"><ActivityTimeline activities={myActivity.slice(0, 8)} users={users} /></TabsContent>
            </Tabs>
          </Card>
        </div>
      </div>
      <Card className="mt-4">
        <CardHeader title="Contact" />
        <div className="grid grid-cols-1 gap-4 p-5 pt-4 text-sm sm:grid-cols-3">
          <p className="flex items-center gap-2"><Mail className="size-4 text-muted-foreground" />{user.email}</p>
          <p className="flex items-center gap-2"><Phone className="size-4 text-muted-foreground" />{user.phone || "—"}</p>
          <p className="flex items-center gap-2"><MapPin className="size-4 text-muted-foreground" />{user.location}</p>
        </div>
      </Card>
      </FadeIn>
    </>
  );
}
