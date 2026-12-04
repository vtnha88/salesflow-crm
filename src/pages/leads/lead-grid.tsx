import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Mail, MapPin, MoreHorizontal, Phone, Plus, Search, Upload } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { ScoreBar, StatusBadge } from "@/shared/components/crm/badges";
import { GridPager, GridToolbar, useDeleteRecords, usePaged } from "@/shared/components/crm/record-helpers";
import { LEAD_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { useDebounced } from "@/shared/hooks/use-misc";
import { leadService } from '@/shared/services';
import { formatCurrency } from "@/shared/utils/format";
import { LeadViewSwitcher } from "./lead-list";

const SORTS = [
  { value: "newest", label: "Newest first" },
  { value: "score", label: "Highest score" },
  { value: "value", label: "Highest value" },
  { value: "name", label: "Name A–Z" },
];

export function LeadGridPage() {
  const leads = useCollection("leads");
  const users = useLookup("users");
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("newest");
  const query = useDebounced(q);
  const remove = useDeleteRecords({ entity: "Lead", remove: (ids) => leadService.remove(ids) });

  const filtered = useMemo(() => {
    const list = leads.filter(
      (l) =>
        (status === "all" || l.status === status) &&
        `${l.name} ${l.companyName} ${l.email}`.toLowerCase().includes(query.toLowerCase())
    );
    return [...list].sort((a, b) =>
      sort === "score" ? b.score - a.score : sort === "value" ? b.estimatedValue - a.estimatedValue : sort === "name" ? a.name.localeCompare(b.name) : b.createdAt.localeCompare(a.createdAt)
    );
  }, [leads, status, sort, query]);
  const paged = usePaged(filtered, 12);

  return (
    <>
      <PageHeader
        title="Leads"
        description="Card view of your lead inbox."
        breadcrumbs={[{ label: "Leads", href: "/leads" }, { label: "Grid" }]}
        actions={
          <>
            <LeadViewSwitcher />
            <Button variant="outline" size="sm" asChild>
              <Link to="/leads/import"><Upload /> Import</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/leads/new"><Plus /> New lead</Link>
            </Button>
          </>
        }
      />
      <GridToolbar>
        <div className="sm:w-72">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, company, email…" leftIcon={<Search />} />
        </div>
        <Select className="sm:w-44" value={status} onValueChange={setStatus} options={[{ value: "all", label: "All statuses" }, ...toOptions(LEAD_STATUS)]} />
        <Select className="sm:ml-auto sm:w-44" value={sort} onValueChange={setSort} options={SORTS} />
      </GridToolbar>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState icon={Search} title="No leads match" description="Try a different search term or status." action={<Button variant="outline" onClick={() => { setQ(""); setStatus("all"); }}>Clear filters</Button>} />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {paged.items.map((l) => {
            const owner = users.get(l.ownerId);
            return (
              <Card key={l.id} className="group flex flex-col p-5 transition hover:border-ring/40 hover:shadow-pop">
                <div className="flex items-start justify-between gap-2">
                  <Link to={`/leads/${l.id}`} className="flex min-w-0 items-center gap-3">
                    <EntityAvatar name={l.name} hue={l.avatarHue} size="lg" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold group-hover:text-primary">{l.name}</span>
                      <span className="block truncate text-xs text-muted-foreground">{l.title} · {l.companyName}</span>
                    </span>
                  </Link>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost" size="icon-xs" aria-label="Lead actions"><MoreHorizontal /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem asChild><Link to={`/leads/${l.id}`}>View</Link></DropdownMenuItem>
                      <DropdownMenuItem asChild><Link to={`/leads/${l.id}/edit`}>Edit</Link></DropdownMenuItem>
                      <DropdownMenuItem destructive onSelect={() => remove([l.id], l.name)}>Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
                <div className="mt-4 space-y-1.5 text-[13px] text-muted-foreground">
                  <p className="flex items-center gap-2 truncate"><Mail className="size-3.5 shrink-0" /> {l.email}</p>
                  <p className="flex items-center gap-2"><Phone className="size-3.5 shrink-0" /> {l.phone}</p>
                  <p className="flex items-center gap-2"><MapPin className="size-3.5 shrink-0" /> {l.city}, {l.country}</p>
                </div>
                <div className="mt-4 flex items-center justify-between">
                  <StatusBadge kind="lead" value={l.status} />
                  <ScoreBar value={l.score} />
                </div>
                <div className="mt-4 flex items-center justify-between border-t pt-3">
                  <span>
                    <span className="block text-[11px] text-muted-foreground">Est. value</span>
                    <span className="font-semibold tabular">{formatCurrency(l.estimatedValue)}</span>
                  </span>
                  {owner && <EntityAvatar name={owner.name} hue={owner.avatarHue} size="sm" />}
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <GridPager page={paged.page} pages={paged.pages} setPage={paged.setPage} total={filtered.length} />
    </>
  );
}
