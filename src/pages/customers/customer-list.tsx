import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { AlertTriangle, Eye, HeartPulse, Pencil, Plus, Repeat, Trash2, Users } from "lucide-react";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { StatCard } from "@/shared/components/crm/stat-card";
import { OwnerCell } from "@/shared/components/crm/cells";
import { CompanyLogo } from "@/shared/components/crm/entity-avatar";
import { ScoreBar, StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { CUSTOMER_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { customerService } from '@/shared/services';
import type { Customer } from "@/shared/types";
import { formatCurrency, formatDate } from "@/shared/utils/format";
import { differenceInDays, parseISO } from "date-fns";

const PLANS = ["Starter", "Growth", "Business", "Enterprise"].map((p) => ({ value: p, label: p }));

export function CustomerListPage() {
  const customers = useCollection("customers");
  const companies = useLookup("companies");
  const users = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Customer", remove: (ids) => customerService.remove(ids) });

  const active = customers.filter((c) => c.status !== "churned");
  const mrr = active.reduce((s, c) => s + c.mrr, 0);
  const atRisk = customers.filter((c) => c.status === "at_risk").length;
  const renewingSoon = customers.filter((c) => differenceInDays(parseISO(c.renewalDate), new Date()) <= 30).length;

  const columns = useMemo<ColumnDef<Customer, any>[]>(
    () => [
      selectColumn<Customer>(),
      {
        accessorKey: "name",
        meta: { label: "Customer" },
        header: ({ column }) => <SortableHeader column={column} title="Customer" />,
        cell: ({ row }) => (
          <Link to={`/customers/${row.original.id}`} className="group flex items-center gap-2.5">
            <CompanyLogo name={row.original.name} hue={companies.get(row.original.companyId)?.hue ?? row.original.avatarHue} size="sm" />
            <span>
              <span className="block font-medium group-hover:text-primary">{row.original.name}</span>
              <span className="block text-xs text-muted-foreground">{row.original.email}</span>
            </span>
          </Link>
        ),
      },
      { accessorKey: "plan", meta: { label: "Plan" }, filterFn: facetFilter, header: ({ column }) => <SortableHeader column={column} title="Plan" /> },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Status" />,
        cell: ({ getValue }) => <StatusBadge kind="customer" value={getValue()} />,
      },
      {
        accessorKey: "mrr",
        meta: { label: "MRR" },
        header: ({ column }) => <SortableHeader column={column} title="MRR" />,
        cell: ({ getValue }) => <span className="font-semibold tabular">{formatCurrency(getValue())}</span>,
      },
      {
        accessorKey: "healthScore",
        meta: { label: "Health" },
        header: ({ column }) => <SortableHeader column={column} title="Health" />,
        cell: ({ getValue }) => <ScoreBar value={getValue()} />,
      },
      { accessorKey: "seats", meta: { label: "Seats" }, header: ({ column }) => <SortableHeader column={column} title="Seats" /> },
      {
        accessorKey: "renewalDate",
        meta: { label: "Renewal" },
        header: ({ column }) => <SortableHeader column={column} title="Renewal" />,
        cell: ({ getValue }) => {
          const days = differenceInDays(parseISO(getValue()), new Date());
          return (
            <span className={days <= 30 ? "font-medium text-warning" : "text-muted-foreground"}>
              {formatDate(getValue())} <span className="text-xs">({days}d)</span>
            </span>
          );
        },
      },
      {
        accessorKey: "lifetimeValue",
        meta: { label: "Lifetime value" },
        header: ({ column }) => <SortableHeader column={column} title="LTV" />,
        cell: ({ getValue }) => <span className="tabular">{formatCurrency(getValue(), { compact: true })}</span>,
      },
      {
        id: "owner",
        accessorFn: (r) => users.get(r.ownerId)?.name ?? "",
        meta: { label: "CSM" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={users.get(row.original.ownerId)} compact />,
      },
      actionsColumn<Customer>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/customers/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/customers/${r.id}/edit`) },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.name) },
      ]),
    ],
    [companies, users, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Customers"
          description="Paying accounts, subscriptions and health."
          breadcrumbs={[{ label: "Customers" }]}
          actions={<Button size="sm" asChild><Link to="/customers/new"><Plus /> New customer</Link></Button>}
        />
      </FadeIn>
      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active customers" value={active.length} icon={Users} change={4.2} hint="vs last month" />
        <StatCard label="Total MRR" value={formatCurrency(mrr, { compact: true })} icon={Repeat} change={6.8} hint="recurring" />
        <StatCard label="At risk" value={atRisk} icon={AlertTriangle} change={-12.5} inverse hint="health < 45" />
        <StatCard label="Renewing in 30 days" value={renewingSoon} icon={HeartPulse} hint="prepare QBRs" />
      </div>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={customers}
          columns={columns}
          searchPlaceholder="Search customers…"
          exportFileName="customers"
          initialSorting={[{ id: "mrr", desc: true }]}
          initialVisibility={{ lifetimeValue: false, seats: false }}
          onRowClick={(r) => navigate(`/customers/${r.id}`)}
          filters={[
            { columnId: "status", title: "Status", options: toOptions(CUSTOMER_STATUS) },
            { columnId: "plan", title: "Plan", options: PLANS },
          ]}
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
