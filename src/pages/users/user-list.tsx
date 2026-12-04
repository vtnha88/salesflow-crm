import { useMemo } from "react";
import { useNavigate } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { Ban, Eye, KeyRound, Mail, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { DataTable } from "@/shared/components/tables/data-table";
import { actionsColumn, facetFilter, selectColumn, SortableHeader } from "@/shared/components/tables/columns";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { PersonCell } from "@/shared/components/crm/cells";
import { StatusBadge } from "@/shared/components/crm/badges";
import { InviteMemberDialog } from "@/shared/components/crm/invite-member-dialog";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { USER_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { userService } from '@/shared/services';
import { CURRENT_USER_ID } from '@/shared/mocks';
import type { User } from "@/shared/types";
import { formatDate, formatRelative } from "@/shared/utils/format";

export function UserListPage() {
  const users = useCollection("users");
  const roles = useLookup("roles");
  const navigate = useNavigate();
  const remove = useDeleteRecords({ entity: "User", remove: (ids) => userService.remove(ids.filter((i) => i !== CURRENT_USER_ID)) });

  const columns = useMemo<ColumnDef<User, any>[]>(
    () => [
      selectColumn<User>(),
      {
        accessorKey: "name",
        meta: { label: "User" },
        header: ({ column }) => <SortableHeader column={column} title="User" />,
        cell: ({ row }) => <PersonCell name={row.original.name} subtitle={row.original.email} hue={row.original.avatarHue} href={`/users/${row.original.id}`} />,
      },
      {
        accessorKey: "roleId",
        meta: { label: "Role", exportValue: (r) => roles.get(r.roleId)?.name },
        filterFn: facetFilter,
        header: ({ column }) => <SortableHeader column={column} title="Role" />,
        cell: ({ getValue }) => {
          const role = roles.get(getValue());
          return role ? (
            <span className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium">
              <span className="size-1.5 rounded-full" style={{ background: role.color }} />
              {role.name}
            </span>
          ) : null;
        },
      },
      { accessorKey: "team", meta: { label: "Team" }, filterFn: facetFilter, header: ({ column }) => <SortableHeader column={column} title="Team" /> },
      { accessorKey: "status", meta: { label: "Status" }, filterFn: facetFilter, header: ({ column }) => <SortableHeader column={column} title="Status" />, cell: ({ getValue }) => <StatusBadge kind="user" value={getValue()} /> },
      { accessorKey: "lastActiveAt", meta: { label: "Last active" }, header: ({ column }) => <SortableHeader column={column} title="Last active" />, cell: ({ getValue }) => <span className="text-muted-foreground">{formatRelative(getValue())}</span> },
      { accessorKey: "createdAt", meta: { label: "Joined" }, header: ({ column }) => <SortableHeader column={column} title="Joined" />, cell: ({ getValue }) => <span className="text-muted-foreground tabular">{formatDate(getValue())}</span> },
      {
        id: "mfa",
        accessorFn: (r) => (r.role === "admin" || r.role === "manager" ? "Enabled" : "Off"),
        meta: { label: "2FA" },
        header: "2FA",
        cell: ({ getValue }) => <Badge variant={getValue() === "Enabled" ? "success" : "neutral"}>{getValue()}</Badge>,
      },
      actionsColumn<User>([
        { label: "View", icon: <Eye />, onSelect: (r) => navigate(`/users/${r.id}`) },
        { label: "Reset password", icon: <KeyRound />, onSelect: (r) => toast.success(`Password reset email sent to ${r.email}`) },
        { label: "Resend invite", icon: <Mail />, onSelect: (r) => toast.success(`Invite re-sent to ${r.email}`) },
        { label: "Suspend", icon: <Ban />, onSelect: (r) => userService.update(r.id, { status: "suspended" }).then(() => toast.success(`${r.name} suspended`)) },
        { label: "Remove", icon: <Trash2 />, destructive: true, separatorBefore: true, onSelect: (r) => (r.id === CURRENT_USER_ID ? toast.error("You can't remove yourself") : remove([r.id], r.name)) },
      ]),
    ],
    [roles, navigate, remove]
  );

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Users"
          description="Manage workspace access, roles and account status."
          breadcrumbs={[{ label: "Users" }]}
          actions={
            <>
              <Button variant="outline" size="sm" onClick={() => navigate("/roles")}><ShieldCheck /> Roles</Button>
              <InviteMemberDialog />
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <DataTable
          data={users}
          columns={columns}
          searchPlaceholder="Search users…"
          exportFileName="users"
          onRowClick={(r) => navigate(`/users/${r.id}`)}
          filters={[
            { columnId: "roleId", title: "Role", options: [...roles.values()].map((r) => ({ value: r.id, label: r.name })) },
            { columnId: "status", title: "Status", options: toOptions(USER_STATUS) },
          ]}
          bulkActions={(rows, clear) => (
            <>
              <Button size="xs" variant="outline" onClick={() => Promise.all(rows.map((r) => userService.update(r.id, { status: "active" }))).then(() => { toast.success("Users activated"); clear(); })}>Activate</Button>
              <Button size="xs" variant="outline" onClick={() => Promise.all(rows.filter((r) => r.id !== CURRENT_USER_ID).map((r) => userService.update(r.id, { status: "suspended" }))).then(() => { toast.success("Users suspended"); clear(); })}><Ban /> Suspend</Button>
            </>
          )}
        />
      </FadeIn>
    </>
  );
}
