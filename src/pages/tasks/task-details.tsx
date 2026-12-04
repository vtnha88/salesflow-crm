import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { CalendarDays, Link2, Plus, Trash2, User } from "lucide-react";
import { toast } from "sonner";
import { DetailCrumbs } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { Checkbox, Progress } from "@/shared/components/ui/primitives";
import { Field } from "@/shared/components/forms/form-field";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { NotesPanel } from "@/shared/components/crm/crm-widgets";
import { StatusBadge, PriorityBadge } from "@/shared/components/crm/badges";
import { RecordNotFound, useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { PRIORITY, TASK_STATUS, toOptions } from "@/shared/constants/status";
import { useCurrentUser, useLookup, useRecord } from "@/shared/hooks/use-data";
import { taskService } from '@/shared/services';
import { formatDateTime } from "@/shared/utils/format";
import type { Priority, TaskStatus } from "@/shared/types";
import { cn } from "@/shared/utils/cn";

export function TaskDetailsPage() {
  const { id } = useParams();
  const task = useRecord("tasks", id);
  const me = useCurrentUser();
  const users = useLookup("users");
  const [newItem, setNewItem] = useState("");
  const [editingDesc, setEditingDesc] = useState(false);
  const [desc, setDesc] = useState(task?.description ?? "");
  const remove = useDeleteRecords({ entity: "Task", remove: (ids) => taskService.remove(ids), redirectTo: "/tasks" });

  if (!task) return <RecordNotFound entity="Task" backHref="/tasks" />;
  const assignee = users.get(task.assigneeId);
  const done = task.checklist.filter((c) => c.done).length;
  const pct = task.checklist.length ? (done / task.checklist.length) * 100 : 0;
  const relatedHref = task.related ? `/${task.related.type === "company" ? "companies" : task.related.type + "s"}/${task.related.id}` : undefined;
  const update = (p: Parameters<typeof taskService.updateNow>[1]) => taskService.updateNow(task.id, p);

  return (
    <>
      <DetailCrumbs title={task.title} items={[{ label: "Tasks", href: "/tasks" }, { label: task.title }]} />
      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1fr_320px]">
        <div className="min-w-0 space-y-4">
          <Card className="p-6">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge kind="task" value={task.status} />
              <PriorityBadge priority={task.priority} />
            </div>
            <h1 className="text-page-title mt-3">{task.title}</h1>
            {task.related && (
              <Link to={relatedHref!} className="mt-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-primary">
                <Link2 className="size-3.5" /> {task.related.name}
              </Link>
            )}
            <div className="mt-5">
              {editingDesc ? (
                <div className="space-y-2">
                  <Textarea value={desc} onChange={(e) => setDesc(e.target.value)} rows={4} autoFocus />
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => { update({ description: desc }); setEditingDesc(false); toast.success("Description saved"); }}>Save</Button>
                    <Button size="sm" variant="ghost" onClick={() => { setDesc(task.description); setEditingDesc(false); }}>Cancel</Button>
                  </div>
                </div>
              ) : (
                <button onClick={() => setEditingDesc(true)} className="w-full rounded-lg p-2 -m-2 text-left text-sm leading-relaxed text-muted-foreground transition hover:bg-surface-muted">
                  {task.description || "Add a description…"}
                </button>
              )}
            </div>
          </Card>

          <Card>
            <CardHeader title="Checklist" description={`${done} of ${task.checklist.length} completed`} />
            <div className="p-5 pt-4">
              <Progress value={pct} className="mb-4" indicatorClassName={pct === 100 ? "bg-success" : undefined} />
              <ul className="space-y-1">
                {task.checklist.map((c) => (
                  <li key={c.id} className="group flex items-center gap-3 rounded-md px-2 py-1.5 hover:bg-surface-muted">
                    <Checkbox id={c.id} checked={c.done} onCheckedChange={(v) => update({ checklist: task.checklist.map((x) => (x.id === c.id ? { ...x, done: !!v } : x)) })} />
                    <label htmlFor={c.id} className={cn("flex-1 text-sm", c.done && "text-muted-foreground line-through")}>{c.label}</label>
                    <Button variant="ghost" size="icon-xs" className="opacity-0 group-hover:opacity-100 max-md:opacity-100" onClick={() => update({ checklist: task.checklist.filter((x) => x.id !== c.id) })} aria-label="Remove item"><Trash2 /></Button>
                  </li>
                ))}
              </ul>
              <form
                className="mt-3 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newItem.trim()) return;
                  update({ checklist: [...task.checklist, { id: crypto.randomUUID(), label: newItem.trim(), done: false }] });
                  setNewItem("");
                }}
              >
                <Input value={newItem} onChange={(e) => setNewItem(e.target.value)} placeholder="Add checklist item" className="h-8" />
                <Button size="sm" variant="outline" type="submit"><Plus /> Add</Button>
              </form>
            </div>
          </Card>

          <Card>
            <CardHeader title="Comments" />
            <div className="p-5 pt-4"><NotesPanel author={{ name: me.name, hue: me.avatarHue }} /></div>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Properties" />
            <div className="space-y-4 p-5 pt-4">
              <Field label="Status"><Select value={task.status} onValueChange={(v) => { update({ status: v as TaskStatus }); toast.success("Status updated"); }} options={toOptions(TASK_STATUS)} /></Field>
              <Field label="Priority"><Select value={task.priority} onValueChange={(v) => update({ priority: v as Priority })} options={toOptions(PRIORITY)} /></Field>
              <Field label="Due date"><DatePicker value={task.dueDate} onChange={(v) => v && update({ dueDate: v })} /></Field>
              <Field label="Assignee"><Select value={task.assigneeId} onValueChange={(v) => update({ assigneeId: v })} options={[...users.values()].map((u) => ({ value: u.id, label: u.name }))} /></Field>
            </div>
          </Card>
          <Card className="space-y-3 p-5 text-sm">
            {assignee && <p className="flex items-center gap-2"><User className="size-4 text-muted-foreground" /> <EntityAvatar name={assignee.name} hue={assignee.avatarHue} size="xs" /> {assignee.name}</p>}
            <p className="flex items-center gap-2 text-muted-foreground"><CalendarDays className="size-4" /> Created {formatDateTime(task.createdAt)}</p>
          </Card>
          <div className="flex gap-2">
            <Button className="flex-1" onClick={() => { update({ status: task.status === "done" ? "todo" : "done" }); toast.success(task.status === "done" ? "Task reopened" : "Task completed"); }}>
              {task.status === "done" ? "Reopen task" : "Mark complete"}
            </Button>
            <Button variant="outline" className="text-danger" onClick={() => remove([task.id], task.title)} aria-label="Delete task"><Trash2 /></Button>
          </div>
        </div>
      </div>
    </>
  );
}
