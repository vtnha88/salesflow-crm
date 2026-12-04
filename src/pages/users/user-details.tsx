import { Link, useParams } from "react-router-dom";
import { Ban, CheckCircle2, KeyRound, Laptop, LogOut, Smartphone, UserCog } from "lucide-react";
import { toast } from "sonner";
import { subHours, subDays } from "date-fns";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/select";
import { Switch, Label } from "@/shared/components/ui/primitives";
import { Field } from "@/shared/components/forms/form-field";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { DetailList } from "@/shared/components/crm/crm-widgets";
import { StatusBadge } from "@/shared/components/crm/badges";
import { RecordNotFound } from "@/shared/components/crm/record-helpers";
import { confirm } from "@/shared/components/ui/confirm-dialog";
import { FadeIn } from "@/shared/components/motion";
import { useCollection, useRecord } from "@/shared/hooks/use-data";
import { userService } from '@/shared/services';
import { USER_ROLE } from "@/shared/constants/status";
import { formatDate, formatRelative } from "@/shared/utils/format";
import type { User } from "@/shared/types";

export function UserDetailsPage() {
  const { id } = useParams();
  const user = useRecord("users", id);
  const roles = useCollection("roles");
  if (!user) return <RecordNotFound entity="User" backHref="/users" />;
  const role = roles.find((r) => r.id === user.roleId);
  const sessions = [
    { device: "MacBook Pro · Chrome", location: user.location, icon: Laptop, at: subHours(new Date(), 1).toISOString(), current: true },
    { device: "iPhone 15 · SalesFlow app", location: user.location, icon: Smartphone, at: subDays(new Date(), 1).toISOString(), current: false },
  ];
  const audit = [
    { text: "Signed in", at: subHours(new Date(), 1).toISOString() },
    { text: "Exported 120 leads to CSV", at: subHours(new Date(), 5).toISOString() },
    { text: `Role changed to ${role?.name}`, at: subDays(new Date(), 12).toISOString() },
    { text: "Enabled two-factor authentication", at: subDays(new Date(), 40).toISOString() },
  ];
  const update = (p: Partial<User>, msg: string) => userService.update(user.id, p).then(() => toast.success(msg));

  return (
    <>
      <DetailCrumbs title={user.name} items={[{ label: "Users", href: "/users" }, { label: user.name }]} />
      <FadeIn delay={0.1} duration={0.5}>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_360px]">
          <div className="min-w-0 space-y-4">
          <Card className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center">
            <EntityAvatar name={user.name} hue={user.avatarHue} size="xl" />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2"><h1 className="text-page-title">{user.name}</h1><StatusBadge kind="user" value={user.status} /></div>
              <p className="text-sm text-muted-foreground">{user.email} · {user.title}</p>
            </div>
            <Button variant="outline" size="sm" asChild><Link to={`/team/${user.id}`}><UserCog /> Team profile</Link></Button>
          </Card>
          <Card>
            <CardHeader title="Account details" />
            <div className="p-5 pt-4">
              <DetailList
                columns={2}
                items={[
                  { label: "Email", value: user.email, copy: user.email },
                  { label: "Phone", value: user.phone || "—" },
                  { label: "Team", value: user.team },
                  { label: "System role", value: USER_ROLE[user.role] },
                  { label: "Location", value: user.location },
                  { label: "Timezone", value: user.timezone },
                  { label: "Joined", value: formatDate(user.createdAt) },
                  { label: "Last active", value: formatRelative(user.lastActiveAt) },
                ]}
              />
            </div>
          </Card>
          <Card>
            <CardHeader title="Active sessions" description="Devices currently signed in" action={<Button variant="outline" size="xs" onClick={() => toast.success("Signed out of all other sessions")}><LogOut /> Sign out all</Button>} />
            <ul className="divide-y px-5 pb-2 pt-2">
              {sessions.map((s) => (
                <li key={s.device} className="flex items-center gap-3 py-3">
                  <span className="grid size-9 place-items-center rounded-lg bg-surface-muted"><s.icon className="size-4 text-muted-foreground" /></span>
                  <div className="min-w-0 flex-1"><p className="text-sm font-medium">{s.device}</p><p className="text-xs text-muted-foreground">{s.location} · {formatRelative(s.at)}</p></div>
                  {s.current ? <span className="text-xs font-medium text-success">This device</span> : <Button variant="ghost" size="xs" onClick={() => toast.success("Session revoked")}>Revoke</Button>}
                </li>
              ))}
            </ul>
          </Card>
          <Card>
            <CardHeader title="Audit log" />
            <ol className="space-y-3 p-5 pt-4">
              {audit.map((a) => (
                <li key={a.text} className="flex items-start gap-3 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 text-muted-foreground" />
                  <span className="flex-1">{a.text}</span>
                  <span className="text-xs text-muted-foreground">{formatRelative(a.at)}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
        <div className="space-y-4">
          <Card>
            <CardHeader title="Access" />
            <div className="space-y-4 p-5 pt-4">
              <Field label="Role" hint={role?.description}>
                <Select value={user.roleId} onValueChange={(v) => update({ roleId: v }, "Role updated")} options={roles.map((r) => ({ value: r.id, label: r.name }))} />
              </Field>
              <Field label="Team">
                <Select value={user.team} onValueChange={(v) => update({ team: v as User["team"] }, "Team updated")} options={["Enterprise", "Mid-Market", "SMB", "Customer Success", "Operations"].map((t) => ({ value: t, label: t }))} />
              </Field>
              <div className="flex items-center justify-between">
                <Label htmlFor="active">Account active</Label>
                <Switch id="active" checked={user.status === "active"} onCheckedChange={(v) => update({ status: v ? "active" : "suspended" }, v ? "Account activated" : "Account suspended")} />
              </div>
            </div>
          </Card>
          <Card className="space-y-2 p-5">
            <Button variant="outline" className="w-full justify-start" onClick={() => toast.success(`Password reset link sent to ${user.email}`)}><KeyRound /> Send password reset</Button>
            <Button
              variant="outline"
              className="w-full justify-start text-danger"
              onClick={async () => {
                if (await confirm({ title: `Suspend ${user.name}?`, description: "They will immediately lose access to the workspace.", destructive: true, confirmText: "Suspend" }))
                  update({ status: "suspended" }, "User suspended");
              }}
            >
              <Ban /> Suspend user
            </Button>
          </Card>
        </div>
      </div>
      </FadeIn>
    </>
  );
}
