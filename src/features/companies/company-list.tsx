import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, Globe, LayoutGrid, List, Pencil, Plus, Trash2 } from "lucide-react";
import { PageHeader, ViewSwitcher } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { CompanyCell, OwnerCell } from "@/shared/components/crm/cells";
import { StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { COMPANY_STATUS, toOptions } from "@/shared/constants/status";
import { INDUSTRIES } from "@/shared/mocks/_seed";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { companyService } from '@/shared/services';
import type { Company } from "@/shared/types";
import { formatCurrency, formatNumber } from "@/shared/utils/format";

export function CompanyViewSwitcher() {
  return (
    <ViewSwitcher
      items={[
        { label: "List", href: "/companies", icon: <List /> },
        { label: "Grid", href: "/companies/grid", icon: <LayoutGrid /> },
      ]}
    />
  );
}

export function CompanyListPage() {
  const companies = useCollection("companies");
  const contacts = useCollection("contacts");
  const deals = useCollection("deals");
  const users = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Company", remove: (ids) => companyService.remove(ids) });

  const stats = useMemo(() => {
    const m = new Map<string, { contacts: number; pipeline: number }>();
    companies.forEach((c) => m.set(c.id, { contacts: 0, pipeline: 0 }));
    contacts.forEach((c) => m.get(c.companyId) && m.get(c.companyId)!.contacts++);
    deals.filter((d) => d.status === "open").forEach((d) => m.get(d.companyId) && (m.get(d.companyId)!.pipeline += d.value));
    return m;
  }, [companies, contacts, deals]);

  const columns = useMemo<ColumnDef<Company, any>[]>(
    () => [
      selectColumn<Company>(),
      {
        accessorKey: "name",
        meta: { label: "Company" },
        header: ({ column }) => <SortableHeader column={column} title="Company" />,
        cell: ({ row }) => <CompanyCell company={row.original} subtitle={row.original.domain} />,
      },
      {
        accessorKey: "industry",
        meta: { label: "Industry" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Industry" />,
      },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Status" />,
        cell: ({ getValue }) => <StatusBadge kind="company" value={getValue()} />,
      },
      {
        accessorKey: "employees",
        meta: { label: "Employees" },
        header: ({ column }) => <SortableHeader column={column} title="Employees" />,
        cell: ({ getValue }) => <span className="tabular">{formatNumber(getValue())}</span>,
      },
      {
        accessorKey: "annualRevenue",
        meta: { label: "Annual revenue" },
        header: ({ column }) => <SortableHeader column={column} title="Revenue" />,
        cell: ({ getValue }) => <span className="tabular">{formatCurrency(getValue(), { compact: true })}</span>,
      },
      {
        id: "pipeline",
        accessorFn: (r) => stats.get(r.id)?.pipeline ?? 0,
        meta: { label: "Open pipeline" },
        header: ({ column }) => <SortableHeader column={column} title="Pipeline" />,
        cell: ({ getValue }) => <span className="font-medium tabular">{getValue() ? formatCurrency(getValue(), { compact: true }) : "—"}</span>,
      },
      {
        id: "contacts",
        accessorFn: (r) => stats.get(r.id)?.contacts ?? 0,
        meta: { label: "Contacts" },
        header: ({ column }) => <SortableHeader column={column} title="Contacts" />,
      },
      {
        id: "location",
        accessorFn: (r) => `${r.city}, ${r.country}`,
        meta: { label: "Location" },
        header: ({ column }) => <SortableHeader column={column} title="Location" />,
        cell: ({ getValue }) => <span className="text-muted-foreground">{getValue()}</span>,
      },
      {
        id: "owner",
        accessorFn: (r) => users.get(r.ownerId)?.name ?? "",
        meta: { label: "Owner" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={users.get(row.original.ownerId)} compact />,
      },
      actionsColumn<Company>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/companies/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/companies/${r.id}/edit`) },
        { label: "Visit website", icon: <Globe />, onSelect: (r) => window.open(`https://${r.domain}`, "_blank", "noopener") },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], r.name) },
      ]),
    ],
    [stats, users, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Companies"
          description="Accounts you sell to, partner with or support."
          breadcrumbs={[{ label: "Companies" }]}
          actions={
            <>
              <CompanyViewSwitcher />
              <Button size="sm" asChild>
                <Link to="/companies/new"><Plus /> New company</Link>
              </Button>
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={companies}
          columns={columns}
          searchPlaceholder="Search companies…"
          exportFileName="companies"
          initialSorting={[{ id: "pipeline", desc: true }]}
          initialVisibility={{ location: false }}
          onRowClick={(r) => navigate(`/companies/${r.id}`)}
          filters={[
            { columnId: "status", title: "Status", options: toOptions(COMPANY_STATUS) },
            { columnId: "industry", title: "Industry", options: INDUSTRIES.map((i) => ({ value: i, label: i })) },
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
