import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, KanbanSquare, Pencil, Plus, Trash2, Trophy } from "lucide-react";
import { toast } from "sonner";
import { isPast, parseISO } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { Card } from "@/shared/components/ui/card";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/shared/components/ui/dropdown-menu";
import { CompanyCell, OwnerCell } from "@/shared/components/crm/cells";
import { PriorityBadge, StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { DEAL_STATUS, PRIORITY, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { dealService } from '@/shared/services';
import { dealStats } from "@/shared/services/analytics";
import type { Deal } from "@/shared/types";
import { formatCurrency, formatDate } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

export function DealListPage() {
  const deals = useCollection("deals");
  const stages = useCollection("stages");
  const stageMap = useLookup("stages");
  const companies = useLookup("companies");
  const users = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Deal", remove: (ids) => dealService.remove(ids) });
  const s = dealStats(deals);

  const moveTo = async (ids: string[], stageId: string) => {
    const st = stageMap.get(stageId)!;
    await Promise.all(
      ids.map((id) => dealService.update(id, { stageId, probability: st.probability, status: stageId === "st-won" ? "won" : stageId === "st-lost" ? "lost" : "open" }))
    );
    toast.success(`Moved ${ids.length} deal${ids.length > 1 ? "s" : ""} to ${st.name}`);
  };

  const columns = useMemo<ColumnDef<Deal, any>[]>(
    () => [
      selectColumn<Deal>(),
      {
        accessorKey: "title",
        meta: { label: "Deal" },
        header: ({ column }) => <SortableHeader column={column} title="Deal" />,
        cell: ({ row }) => (
          <Link to={`/deals/${row.original.id}`} className="block max-w-[260px]">
            <span className="block truncate font-medium hover:text-primary">{row.original.title.split(" – ")[1] ?? row.original.title}</span>
            <span className="block text-xs text-muted-foreground">{row.original.source}</span>
          </Link>
        ),
      },
      {
        id: "company",
        accessorFn: (r) => companies.get(r.companyId)?.name ?? "",
        meta: { label: "Company" },
        header: ({ column }) => <SortableHeader column={column} title="Company" />,
        cell: ({ row }) => <CompanyCell company={companies.get(row.original.companyId)} />,
      },
      {
        accessorKey: "value",
        meta: { label: "Value" },
        header: ({ column }) => <SortableHeader column={column} title="Value" />,
        cell: ({ getValue }) => <span className="font-semibold tabular">{formatCurrency(getValue())}</span>,
      },
      {
        accessorKey: "stageId",
        meta: { label: "Stage", exportValue: (r) => stageMap.get(r.stageId)?.name },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Stage" />,
        cell: ({ getValue }) => {
          const st = stageMap.get(getValue());
          return (
            <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm">
              <span className="size-2 rounded-full" style={{ background: st?.color }} />
              {st?.name}
            </span>
          );
        },
      },
      {
        accessorKey: "probability",
        meta: { label: "Probability" },
        header: ({ column }) => <SortableHeader column={column} title="Prob." />,
        cell: ({ getValue }) => <span className="tabular text-muted-foreground">{getValue()}%</span>,
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Status" />,
        cell: ({ getValue }) => <StatusBadge kind="deal" value={getValue()} />,
      },
      {
        accessorKey: "priority",
        meta: { label: "Priority" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Priority" />,
        cell: ({ getValue }) => <PriorityBadge priority={getValue()} />,
      },
      {
        accessorKey: "expectedCloseDate",
        meta: { label: "Close date" },
        header: ({ column }) => <SortableHeader column={column} title="Close date" />,
        cell: ({ row, getValue }) => {
          const overdue = row.original.status === "open" && isPast(parseISO(getValue()));
          return <span className={cn("tabular", overdue ? "font-medium text-danger" : "text-muted-foreground")}>{formatDate(getValue())}</span>;
        },
      },
      {
        id: "owner",
        accessorFn: (r) => users.get(r.ownerId)?.name ?? "",
        meta: { label: "Owner" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={users.get(row.original.ownerId)} />,
      },
      actionsColumn<Deal>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/deals/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/deals/${r.id}/edit`) },
        { label: "Mark as won", icon: <Trophy />, onSelect: (r) => moveTo([r.id], "st-won") },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.title) },
      ]),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [companies, users, stageMap, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Deals"
          description="Every opportunity in one sortable, filterable list."
          breadcrumbs={[{ label: "Deals" }]}
          actions={
            <>
              <Button variant="outline" size="sm" asChild><Link to="/pipeline"><KanbanSquare /> Board view</Link></Button>
              <Button size="sm" asChild><Link to="/deals/new"><Plus /> New deal</Link></Button>
            </>
          }
        />
      </FadeIn>
      <Card className="mb-4 grid grid-cols-2 divide-x divide-y lg:grid-cols-4 lg:divide-y-0">
        {[
          { label: "Open pipeline", value: formatCurrency(s.openValue, { compact: true }), sub: `${s.openCount} open deals` },
          { label: "Weighted forecast", value: formatCurrency(s.weightedValue, { compact: true }), sub: "by stage probability" },
          { label: "Won", value: formatCurrency(s.wonValue, { compact: true }), sub: `${s.wonCount} deals` },
          { label: "Avg. deal size", value: formatCurrency(s.avgDealSize, { compact: true }), sub: `${s.winRate.toFixed(0)}% win rate` },
        ].map((k) => (
          <div key={k.label} className="p-4">
            <p className="text-xs text-muted-foreground">{k.label}</p>
            <p className="mt-1 text-xl font-semibold tabular">{k.value}</p>
            <p className="text-xs text-muted-foreground">{k.sub}</p>
          </div>
        ))}
      </Card>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={deals}
          columns={columns}
          searchPlaceholder="Search deals…"
          exportFileName="deals"
          initialSorting={[{ id: "value", desc: true }]}
          initialVisibility={{ probability: false }}
          onRowClick={(r) => navigate(`/deals/${r.id}`)}
          filters={[
            { columnId: "stageId", title: "Stage", options: [...stages].sort((a, b) => a.order - b.order).map((st) => ({ value: st.id, label: st.name })) },
            { columnId: "status", title: "Status", options: toOptions(DEAL_STATUS) },
            { columnId: "priority", title: "Priority", options: toOptions(PRIORITY) },
          ]}
          bulkActions={(rows, clear) => (
            <>
              <DropdownMenu>
                <DropdownMenuTrigger asChild><Button size="xs" variant="outline">Move to stage</Button></DropdownMenuTrigger>
                <DropdownMenuContent>
                  {[...stages].sort((a, b) => a.order - b.order).map((st) => (
                    <DropdownMenuItem key={st.id} onSelect={() => moveTo(rows.map((r) => r.id), st.id).then(clear)}>
                      <span className="size-2 rounded-full" style={{ background: st.color }} /> {st.name}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Button size="xs" variant="outline" className="text-danger" onClick={() => remove(rows.map((r) => r.id)).then((ok) => ok && clear())}>
                <Trash2 /> Delete
              </Button>
            </>
          )}
        />
      </FadeIn>
    </>
  );
}
