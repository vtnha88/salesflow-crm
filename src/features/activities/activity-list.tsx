import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, GitCommitVertical, Trash2 } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { OwnerCell } from "@/shared/components/crm/cells";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { LogActivityDialog } from "@/shared/components/crm/log-activity-dialog";
import { FadeIn } from "@/shared/components/motion";
import { ACTIVITY_TYPE } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { activityService } from '@/shared/services';
import type { Activity } from "@/shared/types";
import { formatDateTime } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

export function ActivityListPage() {
  const activities = useCollection("activities");
  const users = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Activity", remove: (ids) => activityService.remove(ids) });

  const columns = useMemo<ColumnDef<Activity, any>[]>(
    () => [
      selectColumn<Activity>(),
      {
        accessorKey: "type",
        meta: { label: "Type" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Type" />,
        cell: ({ getValue }) => {
          const type = getValue() as Activity["type"];
          return (
            <span className={cn("text-xs font-medium px-2 py-1 rounded", ACTIVITY_TYPE[type].tone)}>
              {ACTIVITY_TYPE[type].label}
            </span>
          );
        },
      },
      {
        accessorKey: "note",
        meta: { label: "Note" },
        header: ({ column }) => <SortableHeader column={column} title="Note" />,
        cell: ({ getValue, row }) => (
          <Link to={`/activities/${row.original.id}`} className="max-w-xs truncate hover:text-primary">
            {getValue()}
          </Link>
        ),
      },
      {
        accessorKey: "entityType",
        meta: { label: "Entity" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Entity" />,
        cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>,
      },
      {
        accessorKey: "entityName",
        meta: { label: "Name" },
        header: ({ column }) => <SortableHeader column={column} title="Name" />,
      },
      {
        accessorKey: "durationMin",
        meta: { label: "Duration" },
        header: ({ column }) => <SortableHeader column={column} title="Duration" />,
        cell: ({ getValue }) => <span className="text-muted-foreground">{getValue() ? `${getValue()}m` : "–"}</span>,
      },
      {
        id: "owner",
        accessorFn: (r) => r.userId,
        meta: { label: "Owner" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={users.get(row.original.userId)} />,
      },
      {
        accessorKey: "date",
        meta: { label: "Date" },
        header: ({ column }) => <SortableHeader column={column} title="Date" />,
        cell: ({ getValue }) => <span className="text-muted-foreground tabular">{formatDateTime(getValue())}</span>,
      },
      actionsColumn<Activity>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/activities/${r.id}`) },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.type) },
      ]),
    ],
    [users, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Activity Log"
          description="Searchable log of calls, emails, meetings and notes."
          breadcrumbs={[{ label: "Activities", href: "/activities" }, { label: "List" }]}
          actions={
            <>
              <Button variant="outline" size="sm" asChild><Link to="/activities"><GitCommitVertical /> Timeline</Link></Button>
              <LogActivityDialog related={{ type: "company", id: "co-1", name: "Lumen Analytics" }} />
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={activities}
          columns={columns}
          searchPlaceholder="Search activities…"
          exportFileName="activities"
          initialSorting={[{ id: "date", desc: true }]}
          initialVisibility={{ durationMin: false }}
          onRowClick={(r) => navigate(`/activities/${r.id}`)}
          filters={[{ columnId: "type", title: "Type", options: (Object.keys(ACTIVITY_TYPE) as Activity["type"][]).map((t) => ({ value: t, label: ACTIVITY_TYPE[t].label })) }]}
          bulkActions={(rows, clear) => (
            <Button size="xs" variant="outline" className="text-danger" onClick={() => remove(rows.map((r) => r.id)).then((ok) => ok && clear())}>
              <Trash2 /> Delete
            </Button>
          )}
        />
      </FadeIn>
    </>
  );
}
