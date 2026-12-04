import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { CalendarDays, ChevronDown, Plus, Search, Trash2 } from "lucide-react";
import { isPast, isThisWeek, isToday, parseISO } from "date-fns";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Input } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { Checkbox, Collapsible, CollapsibleContent, CollapsibleTrigger, Tabs, TabsList, TabsTrigger } from "@/shared/components/ui/primitives";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { EntityAvatar } from "@/shared/components/crm/entity-avatar";
import { PriorityBadge, StatusBadge } from "@/shared/components/crm/badges";
import { useDeleteRecords } from "@/shared/components/crm/record-helpers";
import { FadeIn } from "@/shared/components/motion";
import { PRIORITY, toOptions } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { useDebounced } from "@/shared/hooks/use-misc";
import { taskService } from '@/shared/services';
import { formatDate } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";
import type { Task } from "@/shared/types";
import { TaskViewSwitcher } from "./task-shared";

type Scope = "all" | "mine" | "today" | "overdue";

function group(tasks: Task[]) {
  const g: Record<string, Task[]> = { Overdue: [], Today: [], "This week": [], Later: [], Completed: [] };
  tasks.forEach((t) => {
    const d = parseISO(t.dueDate);
    if (t.status === "done") g.Completed!.push(t);
    else if (isToday(d)) g.Today!.push(t);
    else if (isPast(d)) g.Overdue!.push(t);
    else if (isThisWeek(d, { weekStartsOn: 1 })) g["This week"]!.push(t);
    else g.Later!.push(t);
  });
  return Object.entries(g).filter(([, v]) => v.length);
}

export function TaskListPage() {
  const tasks = useCollection("tasks");
  const users = useLookup("users");
  const [scope, setScope] = useState<Scope>("all");
  const [q, setQ] = useState("");
  const [priority, setPriority] = useState("all");
  const [selected, setSelected] = useState<string[]>([]);
  const query = useDebounced(q);
  const remove = useDeleteRecords({ entity: "Task", remove: (ids) => taskService.remove(ids) });

  const filtered = useMemo(
    () =>
      [...tasks]
        .filter((t) => {
          const d = parseISO(t.dueDate);
          if (scope === "mine" && t.assigneeId !== "u-1") return false;
          if (scope === "today" && !isToday(d)) return false;
          if (scope === "overdue" && !(isPast(d) && !isToday(d) && t.status !== "done")) return false;
          if (priority !== "all" && t.priority !== priority) return false;
          return `${t.title} ${t.related?.name ?? ""}`.toLowerCase().includes(query.toLowerCase());
        })
        .sort((a, b) => a.dueDate.localeCompare(b.dueDate)),
    [tasks, scope, priority, query]
  );
  const groups = group(filtered);
  const toggle = (t: Task) => {
    taskService.updateNow(t.id, { status: t.status === "done" ? "todo" : "done" });
    if (t.status !== "done") toast.success("Task completed", { action: { label: "Undo", onClick: () => taskService.updateNow(t.id, { status: t.status }) } });
  };

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Tasks"
          description={`${tasks.filter((t) => t.status !== "done").length} open · ${tasks.filter((t) => t.status !== "done" && isPast(parseISO(t.dueDate)) && !isToday(parseISO(t.dueDate))).length} overdue`}
          breadcrumbs={[{ label: "Tasks" }]}
          actions={
            <>
              <TaskViewSwitcher />
              <Button size="sm" asChild><Link to="/tasks/new"><Plus /> New task</Link></Button>
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <div className="mb-4 flex flex-col gap-2 lg:flex-row lg:items-center">
          <Tabs value={scope} onValueChange={(v) => setScope(v as Scope)}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="mine">Assigned to me</TabsTrigger>
              <TabsTrigger value="today">Today</TabsTrigger>
              <TabsTrigger value="overdue">Overdue</TabsTrigger>
            </TabsList>
          </Tabs>
          <div className="flex flex-1 flex-col gap-2 sm:flex-row lg:justify-end">
            <div className="sm:w-64"><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search tasks…" leftIcon={<Search />} /></div>
            <Select className="sm:w-40" value={priority} onValueChange={setPriority} options={[{ value: "all", label: "Any priority" }, ...toOptions(PRIORITY)]} />
          </div>
        </div>

        {selected.length > 0 && (
          <div className="mb-3 flex items-center gap-2 rounded-lg border border-primary/25 bg-primary-soft px-3 py-2 text-sm">
            <span className="font-medium text-primary">{selected.length} selected</span>
            <Button size="xs" variant="outline" onClick={() => { selected.forEach((id) => taskService.updateNow(id, { status: "done" })); toast.success("Tasks completed"); setSelected([]); }}>Mark done</Button>
            <Button size="xs" variant="outline" className="text-danger" onClick={() => remove(selected).then((ok) => ok && setSelected([]))}><Trash2 /> Delete</Button>
            <Button size="xs" variant="ghost" className="ml-auto" onClick={() => setSelected([])}>Clear</Button>
          </div>
        )}

        {groups.length === 0 ? (
          <Card><EmptyState title="No tasks here" description="Nothing matches this view. Enjoy the calm, or create a new task." action={<Button asChild><Link to="/tasks/new">Create task</Link></Button>} /></Card>
        ) : (
          <div className="space-y-4">
            {groups.map(([label, list]) => (
              <Collapsible key={label} defaultOpen={label !== "Completed"}>
                <Card className="overflow-hidden">
                  <CollapsibleTrigger className="group flex w-full items-center gap-2 px-4 py-3 text-left">
                    <ChevronDown className="size-4 text-muted-foreground transition group-data-[state=closed]:-rotate-90" />
                    <span className={cn("text-sm font-semibold", label === "Overdue" && "text-danger")}>{label}</span>
                    <span className="rounded-full bg-muted px-2 text-xs font-medium text-muted-foreground tabular">{list.length}</span>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <ul className="divide-y border-t">
                      {list.map((t) => {
                        const user = users.get(t.assigneeId);
                        const overdue = label === "Overdue";
                        return (
                          <li key={t.id} className={cn("flex items-center gap-3 px-4 py-3 transition hover:bg-surface-muted/50", selected.includes(t.id) && "bg-primary-soft/40")}>
                            <Checkbox checked={selected.includes(t.id)} onCheckedChange={(v) => setSelected((s) => (v ? [...s, t.id] : s.filter((x) => x !== t.id)))} aria-label="Select task" />
                            <button
                              onClick={() => toggle(t)}
                              className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2 transition", t.status === "done" ? "border-success bg-success text-white" : "border-input hover:border-primary")}
                              aria-label={t.status === "done" ? "Mark incomplete" : "Mark complete"}
                            >
                              {t.status === "done" && <svg viewBox="0 0 12 12" className="size-3"><path d="M2.5 6.5l2.2 2.2 4.8-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>}
                            </button>
                            <div className="min-w-0 flex-1">
                              <Link to={`/tasks/${t.id}`} className={cn("block truncate text-sm font-medium hover:text-primary", t.status === "done" && "text-muted-foreground line-through")}>{t.title}</Link>
                              {t.related && <p className="truncate text-xs text-muted-foreground">{t.related.name}</p>}
                            </div>
                            <div className="hidden items-center gap-4 md:flex">
                              <StatusBadge kind="task" value={t.status} />
                              <PriorityBadge priority={t.priority} className="w-16" />
                            </div>
                            <span className={cn("flex w-20 items-center justify-end gap-1 text-xs tabular", overdue ? "font-medium text-danger" : "text-muted-foreground")}>
                              <CalendarDays className="size-3.5" />{formatDate(t.dueDate, "MMM d")}
                            </span>
                            {user && <EntityAvatar name={user.name} hue={user.avatarHue} size="xs" />}
                          </li>
                        );
                      })}
                    </ul>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
          </div>
        )}
      </FadeIn>
    </>
  );
}
