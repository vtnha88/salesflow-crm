import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { List } from "lucide-react";
import { format, isToday, isYesterday, parseISO } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/select";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ActivityTimeline } from "@/shared/components/crm/crm-widgets";
import { ACTIVITY_TYPE } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { countBy } from "@/shared/services/analytics";
import { cn } from "@/shared/utils/cn";
import type { ActivityType } from "@/shared/types";

const dayLabel = (iso: string) => {
  const d = parseISO(iso);
  return isToday(d) ? "Today" : isYesterday(d) ? "Yesterday" : format(d, "EEEE, MMMM d");
};

export function ActivityTimelinePage() {
  const activities = useCollection("activities");
  const users = useCollection("users");
  const userMap = useLookup("users");
  const [types, setTypes] = useState<ActivityType[]>([]);
  const [user, setUser] = useState("all");
  const [limit, setLimit] = useState(20);

  const filtered = useMemo(
    () =>
      [...activities]
        .sort((a, b) => b.date.localeCompare(a.date))
        .filter((a) => (types.length === 0 || types.includes(a.type)) && (user === "all" || a.userId === user)),
    [activities, types, user]
  );
  const shown = filtered.slice(0, limit);
  const grouped = shown.reduce<Record<string, typeof shown>>((acc, a) => {
    (acc[dayLabel(a.date)] ??= []).push(a);
    return acc;
  }, {});
  const counts = countBy(activities, (a) => a.type);

  return (
    <>
      <PageHeader
        title="Activity Timeline"
        description="A chronological feed of every interaction with your customers."
        breadcrumbs={[{ label: "Activities" }]}
        actions={<Button variant="outline" size="sm" asChild><Link to="/activities/list"><List /> List view</Link></Button>}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[240px_1fr]">
        <aside className="space-y-5 lg:sticky lg:top-20 lg:self-start">
          <div>
            <p className="text-overline mb-2">Type</p>
            <div className="flex flex-wrap gap-1.5 lg:flex-col">
              {(Object.keys(ACTIVITY_TYPE) as ActivityType[]).map((t) => {
                const meta = ACTIVITY_TYPE[t];
                const on = types.includes(t);
                return (
                  <button
                    key={t}
                    onClick={() => setTypes((s) => (on ? s.filter((x) => x !== t) : [...s, t]))}
                    className={cn("flex items-center gap-2 rounded-lg border px-2.5 py-1.5 text-sm transition hover:bg-accent", on && "border-primary bg-primary-soft text-primary")}
                  >
                    <span className={cn("grid size-6 place-items-center rounded-md", meta.tone)}><meta.icon className="size-3.5" /></span>
                    <span className="flex-1 text-left">{meta.label}</span>
                    <span className="text-xs text-muted-foreground tabular">{counts.find((c) => c.name === t)?.value ?? 0}</span>
                  </button>
                );
              })}
            </div>
          </div>
          <div>
            <p className="text-overline mb-2">Team member</p>
            <Select value={user} onValueChange={setUser} options={[{ value: "all", label: "Everyone" }, ...users.map((u) => ({ value: u.id, label: u.name }))]} />
          </div>
          {(types.length > 0 || user !== "all") && (
            <Button variant="ghost" size="sm" onClick={() => { setTypes([]); setUser("all"); }}>Clear filters</Button>
          )}
        </aside>

        <div className="min-w-0 space-y-6">
          {Object.keys(grouped).length === 0 && <Card><EmptyState title="No activity" description="No interactions match these filters." /></Card>}
          {Object.entries(grouped).map(([day, list]) => (
            <section key={day}>
              <h2 className="sticky top-14 z-[5] -mx-1 mb-3 bg-background/90 px-1 py-1.5 text-sm font-semibold backdrop-blur">
                {day} <span className="ml-1 text-xs font-normal text-muted-foreground">{list.length} activities</span>
              </h2>
              <Card className="p-5">
                <ActivityTimeline activities={list} users={userMap} />
              </Card>
            </section>
          ))}
          {limit < filtered.length && (
            <div className="text-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + 20)}>Load more ({filtered.length - limit} remaining)</Button>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
