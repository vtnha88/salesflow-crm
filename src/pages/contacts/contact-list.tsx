import { useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Eye, LayoutGrid, List, Mail, Pencil, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader, ViewSwitcher } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { CompanyCell, OwnerCell, PersonCell, TagList } from "@/shared/components/crm/cells";
import { StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { CONTACT_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { contactService } from '@/shared/services';
import { contactName } from '@/shared/mocks';
import type { Contact } from "@/shared/types";
import { formatRelative } from "@/shared/utils/format";

export function ContactViewSwitcher() {
  return (
    <ViewSwitcher
      items={[
        { label: "List", href: "/contacts", icon: <List /> },
        { label: "Grid", href: "/contacts/grid", icon: <LayoutGrid /> },
      ]}
    />
  );
}

export function ContactListPage() {
  const contacts = useCollection("contacts");
  const companies = useLookup("companies");
  const users = useLookup("users");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "Contact", remove: (ids) => contactService.remove(ids) });

  const columns = useMemo<ColumnDef<Contact, any>[]>(
    () => [
      selectColumn<Contact>(),
      {
        id: "name",
        accessorFn: (r) => contactName(r),
        meta: { label: "Name" },
        header: ({ column }) => <SortableHeader column={column} title="Name" />,
        cell: ({ row }) => <PersonCell name={contactName(row.original)} subtitle={row.original.title} hue={row.original.avatarHue} href={`/contacts/${row.original.id}`} />,
      },
      {
        accessorKey: "email",
        meta: { label: "Email" },
        header: ({ column }) => <SortableHeader column={column} title="Email" />,
        cell: ({ getValue }) => <a href={`mailto:${getValue()}`} className="text-muted-foreground hover:text-primary">{getValue()}</a>,
      },
      {
        id: "company",
        accessorFn: (r) => companies.get(r.companyId)?.name ?? "",
        meta: { label: "Company" },
        header: ({ column }) => <SortableHeader column={column} title="Company" />,
        cell: ({ row }) => <CompanyCell company={companies.get(row.original.companyId)} />,
      },
      { accessorKey: "phone", meta: { label: "Phone" }, header: "Phone", cell: ({ getValue }) => <span className="tabular text-muted-foreground">{getValue()}</span> },
      {
        accessorKey: "status",
        meta: { label: "Status" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Status" />,
        cell: ({ getValue }) => <StatusBadge kind="contact" value={getValue()} />,
      },
      {
        accessorKey: "country",
        meta: { label: "Country" },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Country" />,
      },
      { accessorKey: "tags", meta: { label: "Tags" }, header: "Tags", enableSorting: false, cell: ({ getValue }) => <TagList tags={getValue()} /> },
      {
        id: "owner",
        accessorFn: (r) => users.get(r.ownerId)?.name ?? "",
        meta: { label: "Owner" },
        header: ({ column }) => <SortableHeader column={column} title="Owner" />,
        cell: ({ row }) => <OwnerCell user={users.get(row.original.ownerId)} />,
      },
      {
        accessorKey: "lastContactedAt",
        meta: { label: "Last contacted" },
        header: ({ column }) => <SortableHeader column={column} title="Last contacted" />,
        cell: ({ getValue }) => <span className="text-muted-foreground">{formatRelative(getValue())}</span>,
      },
      actionsColumn<Contact>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/contacts/${r.id}`) },
        { label: "Edit", icon: <Pencil />, onSelect: (r) => navigate(`/contacts/${r.id}/edit`) },
        { label: "Send email", icon: <Mail />, onSelect: (r) => (window.location.href = `mailto:${r.email}`) },
        { label: "Delete", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => remove([r.id], contactName(r)) },
      ]),
    ],
    [companies, users, navigate, remove]
  );

  const countries = Array.from(new Set(contacts.map((c) => c.country))).map((c) => ({ value: c, label: c }));

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Contacts"
          description={`${contacts.length} people across ${companies.size} companies.`}
          breadcrumbs={[{ label: "Contacts" }]}
          actions={
            <>
              <ContactViewSwitcher />
              <Button size="sm" asChild>
                <Link to="/contacts/new"><Plus /> New contact</Link>
              </Button>
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={contacts}
          columns={columns}
          searchPlaceholder="Search contacts…"
          exportFileName="contacts"
          initialVisibility={{ phone: false, tags: false }}
          onRowClick={(r) => navigate(`/contacts/${r.id}`)}
          filters={[
            { columnId: "status", title: "Status", options: toOptions(CONTACT_STATUS) },
            { columnId: "country", title: "Country", options: countries },
          ]}
          bulkActions={(rows, clear) => (
            <>
              <Button
                size="xs"
                variant="outline"
                onClick={() => {
                  navigator.clipboard?.writeText(rows.map((r) => r.email).join(", "));
                  toast.success(`${rows.length} emails copied`);
                }}
              >
                <Mail /> Copy emails
              </Button>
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
