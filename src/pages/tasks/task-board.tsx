import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Button } from "@/shared/components/ui/button";
import { Select } from "@/shared/components/ui/select";
import { KanbanBoard } from "@/shared/components/crm/kanban";
import { TaskCard } from "@/shared/components/crm/crm-widgets";
import { FadeIn } from "@/shared/components/motion";
import { TASK_STATUS } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { taskService } from '@/shared/services';
import type { Task, TaskStatus } from "@/shared/types";
import { TaskViewSwitcher } from "./task-shared";

export function TaskBoardPage() {
  const tasks = useCollection("tasks");
  const users = useCollection("users");
  const userMap = useLookup("users");
  const [assignee, setAssignee] = useState("all");
  const visible = useMemo(() => tasks.filter((t) => assignee === "all" || t.assigneeId === assignee), [tasks, assignee]);
  const columns = (Object.keys(TASK_STATUS) as TaskStatus[]).map((s) => ({ id: s, title: TASK_STATUS[s].label, color: TASK_STATUS[s].color }));

  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Task Board"
          description="Drag tasks across columns to update their status."
          breadcrumbs={[{ label: "Tasks", href: "/tasks" }, { label: "Board" }]}
          actions={
            <>
              <TaskViewSwitcher />
              <Button size="sm" asChild><Link to="/tasks/new"><Plus /> New task</Link></Button>
            </>
          }
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <div className="mb-4">
          <Select className="h-8 sm:w-52" value={assignee} onValueChange={setAssignee} options={[{ value: "all", label: "Everyone" }, ...users.map((u) => ({ value: u.id, label: u.name }))]} />
        </div>
        <KanbanBoard<Task>
          columns={columns}
          items={visible}
          getColumnId={(t) => t.status}
          columnClassName="w-[300px]"
          onMove={(id, status) => {
            taskService.updateNow(id, { status: status as TaskStatus });
            toast.success(`Moved to ${TASK_STATUS[status as TaskStatus].label}`);
          }}
          renderHeader={(col, items) => (
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-semibold">
                <span className="size-2 rounded-full" style={{ background: col.color }} />
                {col.title}
                <span className="rounded-full bg-muted px-1.5 text-xs font-medium text-muted-foreground tabular">{items.length}</span>
              </h3>
              <Button variant="ghost" size="icon-xs" asChild aria-label={`Add task to ${col.title}`}>
                <Link to={`/tasks/new?status=${col.id}`}><Plus /></Link>
              </Button>
            </div>
          )}
          renderCard={(t, dragging) => (
            <TaskCard
              task={t}
              assignee={userMap.get(t.assigneeId)}
              dragging={dragging}
              onToggle={() => taskService.updateNow(t.id, { status: t.status === "done" ? "todo" : "done" })}
            />
          )}
        />
      </FadeIn>
    </>
  );
}
