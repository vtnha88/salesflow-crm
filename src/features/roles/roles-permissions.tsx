import { useEffect, useState } from "react";
import { Copy, Lock, Plus, ShieldCheck, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Badge } from "@/shared/components/ui/badge";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Checkbox } from "@/shared/components/ui/primitives";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Field } from "@/shared/components/forms/form-field";
import { AvatarGroup } from "@/shared/components/crm/entity-avatar";
import { confirm } from "@/shared/components/ui/confirm-dialog";
import { useCollection } from "@/shared/hooks/use-data";
import { roleService } from '@/shared/services';
import { PERMISSION_ACTIONS, PERMISSION_MODULES } from '@/shared/mocks';
import type { PermissionAction, PermissionModule, Role } from "@/shared/types";
import { titleCase } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";

const empty = () => Object.fromEntries(PERMISSION_MODULES.map((m) => [m, [] as PermissionAction[]])) as Record<PermissionModule, PermissionAction[]>;

export function RolesPermissionsPage() {
  const roles = useCollection("roles");
  const users = useCollection("users");
  const [selectedId, setSelectedId] = useState(roles[0]?.id ?? "");
  const selected = roles.find((r) => r.id === selectedId) ?? roles[0]!;
  const [draft, setDraft] = useState(selected.permissions);
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");

  useEffect(() => setDraft(selected.permissions), [selected]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(selected.permissions);
  const locked = selected.id === "role-admin";
  const members = users.filter((u) => u.roleId === selected.id);

  const toggle = (m: PermissionModule, a: PermissionAction) =>
    setDraft((d) => ({ ...d, [m]: d[m].includes(a) ? d[m].filter((x) => x !== a) : [...d[m], a] }));
  const toggleRow = (m: PermissionModule, on: boolean) => setDraft((d) => ({ ...d, [m]: on ? [...PERMISSION_ACTIONS] : [] }));
  const toggleCol = (a: PermissionAction, on: boolean) =>
    setDraft((d) => Object.fromEntries(PERMISSION_MODULES.map((m) => [m, on ? Array.from(new Set([...d[m], a])) : d[m].filter((x) => x !== a)])) as typeof d);

  const create = async (base?: Role) => {
    const role = await roleService.create({
      name: base ? `${base.name} (copy)` : newName,
      description: base ? base.description : newDesc,
      color: ["#ec4899", "#14b8a6", "#f97316", "#84cc16"][roles.length % 4]!,
      system: false,
      permissions: base ? structuredClone(base.permissions) : empty(),
    });
    setSelectedId(role.id);
    setCreateOpen(false);
    setNewName("");
    setNewDesc("");
    toast.success(`Role “${role.name}” created`);
  };

  return (
    <>
      <PageHeader
        title="Roles & Permissions"
        description="Control what each role can see and do across the CRM. (UI only – enforce permissions in your backend.)"
        breadcrumbs={[{ label: "Administration" }, { label: "Roles & Permissions" }]}
        actions={<Button size="sm" onClick={() => setCreateOpen(true)}><Plus /> New role</Button>}
      />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[300px_1fr]">
        <div className="space-y-2">
          {roles.map((r) => {
            const count = users.filter((u) => u.roleId === r.id).length;
            return (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={cn("w-full rounded-xl border bg-card p-4 text-left shadow-card transition hover:border-ring/40", r.id === selected.id && "border-primary ring-1 ring-primary")}
              >
                <div className="flex items-center gap-2">
                  <span className="grid size-8 place-items-center rounded-lg text-white" style={{ background: r.color }}><ShieldCheck className="size-4" /></span>
                  <span className="flex-1 font-semibold">{r.name}</span>
                  {r.system && <Badge variant="neutral"><Lock /> System</Badge>}
                </div>
                <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{r.description}</p>
                <p className="mt-2 flex items-center gap-1 text-xs text-muted-foreground"><Users className="size-3.5" /> {count} member{count === 1 ? "" : "s"}</p>
              </button>
            );
          })}
        </div>

        <Card className="min-w-0">
          <CardHeader
            title={selected.name}
            description={selected.description}
            action={
              <>
                <Button variant="outline" size="sm" onClick={() => create(selected)}><Copy /> Duplicate</Button>
                {!selected.system && (
                  <Button
                    variant="outline"
                    size="icon-sm"
                    className="text-danger"
                    aria-label="Delete role"
                    onClick={async () => {
                      if (members.length) return toast.error("Reassign members before deleting this role");
                      if (await confirm({ title: `Delete “${selected.name}”?`, destructive: true, confirmText: "Delete" })) {
                        await roleService.remove(selected.id);
                        setSelectedId(roles[0]!.id);
                        toast.success("Role deleted");
                      }
                    }}
                  >
                    <Trash2 />
                  </Button>
                )}
              </>
            }
          />
          <div className="flex items-center gap-3 px-5 pt-3">
            {members.length > 0 ? <AvatarGroup people={members.map((m) => ({ name: m.name, hue: m.avatarHue }))} max={6} /> : <span className="text-xs text-muted-foreground">No members assigned</span>}
            {locked && <span className="text-xs text-muted-foreground">Administrator permissions cannot be edited.</span>}
          </div>
          <div className="relative overflow-x-auto p-5 scrollbar-thin">
            <table className="w-full min-w-[620px] text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th className="py-2.5 pr-3 text-left font-medium">Module</th>
                  {PERMISSION_ACTIONS.map((a) => {
                    const all = PERMISSION_MODULES.every((m) => draft[m].includes(a));
                    return (
                      <th key={a} className="w-20 px-2 py-2.5 text-center font-medium">
                        <label className="inline-flex flex-col items-center gap-1.5 capitalize">
                          {a}
                          <Checkbox disabled={locked} checked={all} onCheckedChange={(v) => toggleCol(a, !!v)} aria-label={`Toggle ${a} for all`} />
                        </label>
                      </th>
                    );
                  })}
                  <th className="w-20 px-2 py-2.5 text-center font-medium">All</th>
                </tr>
              </thead>
              <tbody>
                {PERMISSION_MODULES.map((m) => (
                  <tr key={m} className="border-b last:border-0 hover:bg-surface-muted/50">
                    <td className="py-2.5 pr-3 font-medium">{titleCase(m)}</td>
                    {PERMISSION_ACTIONS.map((a) => (
                      <td key={a} className="px-2 py-2.5 text-center">
                        <Checkbox disabled={locked} checked={draft[m].includes(a)} onCheckedChange={() => toggle(m, a)} aria-label={`${a} ${m}`} />
                      </td>
                    ))}
                    <td className="px-2 py-2.5 text-center">
                      <Checkbox
                        disabled={locked}
                        checked={draft[m].length === PERMISSION_ACTIONS.length ? true : draft[m].length ? "indeterminate" : false}
                        onCheckedChange={(v) => toggleRow(m, !!v)}
                        aria-label={`All ${m}`}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex justify-end gap-2 border-t px-5 py-3">
            <Button variant="ghost" size="sm" disabled={!dirty} onClick={() => setDraft(selected.permissions)}>Discard</Button>
            <Button size="sm" disabled={!dirty || locked} onClick={() => roleService.update(selected.id, { permissions: draft }).then(() => toast.success("Permissions saved"))}>Save permissions</Button>
          </div>
        </Card>
      </div>

      <Dialog open={createOpen} onOpenChange={setCreateOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Create role</DialogTitle><DialogDescription>Start with no permissions and grant what's needed.</DialogDescription></DialogHeader>
          <div className="space-y-4">
            <Field label="Role name" required><Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="e.g. Partner Manager" /></Field>
            <Field label="Description"><Textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} rows={3} /></Field>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>Cancel</Button>
            <Button disabled={newName.trim().length < 2} onClick={() => create()}>Create role</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
