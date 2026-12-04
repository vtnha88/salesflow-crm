import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, LayoutGrid, List, Pencil, Plus, Trash2, Upload, UserPlus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ViewSwitcher } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger,
} from "@/shared/components/ui/dropdown-menu";
import { PersonCell, OwnerCell } from "@/shared/components/crm/cells";
import { ScoreBar, StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { LEAD_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { leadService } from '@/shared/services';
import { SOURCES } from "@/shared/mocks/_seed";
import type { Lead, LeadStatus } from "@/shared/types";
import { formatCurrency, formatDate } from "@/shared/utils/format";

export function LeadViewSwitcher() {
  return (
    <ViewSwitcher
      items={[
        { label: "List", href: "/leads", icon: <List /> },
        { label: "Grid", href: "/leads/grid", icon: <LayoutGrid /> },
      ]}
    />
  );
}

export function LeadListPage() {
  const leads = useCollection("leads");
  const users = useCollection("users");
  const userMap = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Lead", remove: (ids) => leadService.remove(ids) });

  const setStatus = async (ids: string[], status: LeadStatus) => {
    await Promise.all(ids.map((id) => leadService.update(id, { status })));
    toast.success(`${ids.length} lead${ids.length > 1 ? "s" : ""} marked as ${LEAD_STATUS[status].label}`);
  };
  const assign = async (ids: string[], ownerId: string) => {
    await Promise.all(ids.map((id) => leadService.update(id, { ownerId })));
    toast.success(`Assigned to ${userMap.get(ownerId)?.name}`);
  };

  const columns = useMemo<ColumnDef<Lead, any>[]>(
    () => [
      selectColumn<Lead>(),
      {
        accessorKey: "name",
        meta: { label: "Name" },
        header: ({ column }) => <SortableHeader column={column} title="Lead" />,
        cell: ({ row }) => <PersonCell name={row.original.name} subtitle={row.original.email} hue={row.original.avatarHue} href={`/leads/${row.original.id}`} />,
      },
      {
        accessorKey: "companyName",
        meta: { label: "Company" },
        header: ({ column }) => <SortableHeader column={column} title="Company" />,
        cell: ({ row }) => (
          <div>
            <p className="font-medium">{row.original.companyName}</p>
            <p className="text-xs text-muted-foreground">{row.original.title}</p>
          </div>
        ),
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Status" />,
        cell: ({ getValue }) => <StatusBadge kind="lead" value={getValue()} />,
      },
      {
        accessorKey: "score",
        meta: { label: "Score" },
        header: ({ column }) => <SortableHeader column={column} title="Score" />,
        cell: ({ getValue }) => <ScoreBar value={getValue()} />,
      },
      {
        accessorKey: "estimatedValue",
        meta: { label: "Est. value", className: "text-right" },
        header: ({ column }) => <SortableHeader column={column} title="Est. value" />,
        cell: ({ getValue }) => <span className="font-medium tabular">{formatCurrency(getValue())}</span>,
      },
      {
        accessorKey: "source",
        meta: { label: "Source" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Source" />,
        cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>,
      },
      {
        id: "owner",
        accessorFn: (r) => userMap.get(r.ownerId)?.name ?? "",
        meta: { label: "Owner" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={userMap.get(row.original.ownerId)} />,
      },
      {
        accessorKey: "country",
        meta: { label: "Country" },
        header: ({ column }) => <SortableHeader column={column} title="Country" />,
      },
      {
        accessorKey: "createdAt",
        meta: { label: "Created" },
        header: ({ column }) => <SortableHeader column={column} title="Created" />,
        cell: ({ getValue }) => <span className="text-muted-foreground tabular">{formatDate(getValue())}</span>,
      },
      actionsColumn<Lead>([
        { label: "View details", icon: <Eye />, onSelect: (r) => navigate(`/leads/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/leads/${r.id}/edit`) },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.name) },
      ]),
    ],
    [userMap, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Leads"
          description={`${leads.length} leads · track, qualify and convert prospects.`}
          breadcrumbs={[{ label: "Leads" }]}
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
      </FadeIn>
      <FadeIn delay={0.3} duration={0.6}>
        <DataTable
        data={leads}
        columns={columns}
        searchPlaceholder="Search leads…"
        exportFileName="leads"
        initialVisibility={{ country: false }}
        initialSorting={[{ id: "createdAt", desc: true }]}
        onRowClick={(r) => navigate(`/leads/${r.id}`)}
        filters={[
          { columnId: "status", title: "Status", options: toOptions(LEAD_STATUS) },
          { columnId: "source", title: "Source", options: SOURCES.map((s) => ({ value: s, label: s })) },
        ]}
        bulkActions={(rows, clear) => (
          <>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="xs" variant="outline">Change status</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                {toOptions(LEAD_STATUS).map((o) => (
                  <DropdownMenuItem key={o.value} onSelect={() => setStatus(rows.map((r) => r.id), o.value).then(clear)}>
                    {o.label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button size="xs" variant="outline"><UserPlus /> Assign</Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Assign owner</DropdownMenuLabel>
                {users.map((u) => (
                  <DropdownMenuItem key={u.id} onSelect={() => assign(rows.map((r) => r.id), u.id).then(clear)}>
                    {u.name}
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
