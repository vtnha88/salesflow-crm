import { useMemo, useState } from "react";
import { Search, Trophy } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Input } from "@/shared/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { SalesRepCard } from "@/shared/components/crm/crm-widgets";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { InviteMemberDialog } from "@/shared/components/crm/invite-member-dialog";
import { useCollection } from "@/shared/hooks/use-data";
import { leaderboard } from "@/shared/services/analytics";
import { formatCurrency } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

const TEAMS = ["All", "Enterprise", "Mid-Market", "SMB", "Customer Success", "Operations"];

export function TeamMembersPage() {
  const users = useCollection("users");
  const [team, setTeam] = useState("All");
  const [q, setQ] = useState("");
  const ranked = leaderboard(users);
  const rank = new Map(ranked.map((u, i) => [u.id, i + 1]));
  const filtered = useMemo(
    () => users.filter((u) => (team === "All" || u.team === team) && `${u.name} ${u.title}`.toLowerCase().includes(q.toLowerCase())),
    [users, team, q]
  );
  const podium = ranked.slice(0, 3);
  const totalQuota = ranked.reduce((s, u) => s + u.quota, 0);
  const totalClosed = ranked.reduce((s, u) => s + u.closedRevenue, 0);

  return (
    <>
      <PageHeader
        title="Team Members"
        description={`${users.length} people · ${Math.round((totalClosed / totalQuota) * 100)}% of team quota achieved`}
        breadcrumbs={[{ label: "Team" }]}
        actions={<InviteMemberDialog />}
      />

      {/* Podium */}
      <Card className="mb-6 overflow-hidden">
        <CardHeader title="Top performers this quarter" action={<Trophy className="size-4 text-warning" />} />
        <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3">
          {podium.map((u, i) => (
            <div key={u.id} className={cn("relative flex items-center gap-3 rounded-xl border p-4", i === 0 && "border-warning/40 bg-warning-soft/50")}>
              <span className={cn("absolute right-3 top-3 text-2xl font-semibold tabular", i === 0 ? "text-warning" : "text-muted-foreground/50")}>#{i + 1}</span>
              <EntityAvatar name={u.name} hue={u.avatarHue} size="xl" />
              <div className="min-w-0">
                <p className="truncate font-semibold">{u.name}</p>
                <p className="text-xs text-muted-foreground">{u.team}</p>
                <p className="mt-1 text-lg font-semibold tabular">{formatCurrency(u.closedRevenue, { compact: true })}</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center lg:justify-between">
        <Tabs value={team} onValueChange={setTeam} className="max-w-full relative overflow-x-auto no-scrollbar">
          <TabsList>
            {TEAMS.map((t) => <TabsTrigger key={t} value={t}>{t}</TabsTrigger>)}
          </TabsList>
        </Tabs>
        <div className="lg:w-64"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search people…" leftIcon={<Search />} /></div>
      </div>

      {filtered.length === 0 ? (
        <Card><EmptyState title="No team members" description="Nobody matches this filter." /></Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {filtered.map((u) => <SalesRepCard key={u.id} user={u} rank={rank.get(u.id)} />)}
        </div>
      )}
    </>
  );
}
