import { useNavigate, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { addDays } from "date-fns";
import { PageHeader } from "@/shared/components/navigation/page-header";
import { Card } from "@/shared/components/ui/card";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField, FormSection } from "@/shared/components/forms/form-field";
import { Combobox, TagInput } from "@/shared/components/forms/inputs";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { FormActions } from "@/shared/components/crm/record-helpers";
import { PRIORITY, TASK_STATUS, toOptions } from "@/shared/constants/status";
import { useCollection, useEntityOptions } from "@/shared/hooks/use-data";
import { taskService } from '@/shared/services';
import type { TaskStatus } from "@/shared/types";
import { cn } from "@/shared/utils/cn";

const schema = z.object({
  title: z.string().min(3, "Give the task a clear title"),
  description: z.string(),
  status: z.enum(["todo", "in_progress", "review", "done"]),
  priority: z.enum(["low", "medium", "high", "urgent"]),
  dueDate: z.string().min(1, "Pick a due date"),
  assigneeId: z.string().min(1, "Choose an assignee"),
  relatedKey: z.string(),
  tags: z.array(z.string()),
  checklist: z.string(),
});
type Values = z.infer<typeof schema>;

export function TaskCreatePage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const opts = useEntityOptions();
  const deals = useCollection("deals");
  const leads = useCollection("leads");
  const related = [
    ...deals.map((d) => ({ value: `deal:${d.id}`, label: `Deal · ${d.title}` })),
    ...leads.map((l) => ({ value: `lead:${l.id}`, label: `Lead · ${l.name}` })),
  ];
  const initialStatus = (params.get("status") as TaskStatus) || "todo";
  const { control, handleSubmit, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "", description: "", status: initialStatus in TASK_STATUS ? initialStatus : "todo", priority: "medium",
      dueDate: addDays(new Date(), 2).toISOString(), assigneeId: "u-1", relatedKey: "", tags: [], checklist: "",
    },
  });

  const submit = handleSubmit(async (v) => {
    const [type, id] = v.relatedKey.split(":");
    const rel = related.find((r) => r.value === v.relatedKey);
    const task = await taskService.create({
      title: v.title,
      description: v.description,
      status: v.status,
      priority: v.priority,
      dueDate: v.dueDate,
      assigneeId: v.assigneeId,
      related: type && id ? { type: type as "deal" | "lead", id, name: rel!.label.split(" · ")[1]! } : undefined,
      tags: v.tags,
      checklist: v.checklist.split("\n").map((s) => s.trim()).filter(Boolean).map((label, i) => ({ id: `c${i}`, label, done: false })),
    });
    toast.success("Task created");
    navigate(`/tasks/${task.id}`);
  });

  return (
    <>
      <PageHeader title="Create task" description="Plan follow-ups and to-dos for your team." breadcrumbs={[{ label: "Tasks", href: "/tasks" }, { label: "Create" }]} />
      <Card className="p-5 sm:p-8">
        <form onSubmit={submit} noValidate>
          <FormSection title="Task" description="What needs to be done?">
            <FormField control={control} name="title" label="Title" required className="sm:col-span-2" render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="Follow up on proposal" />} />
            <FormField control={control} name="description" label="Description" className="sm:col-span-2" render={(f) => <Textarea {...f} rows={4} />} />
            <FormField control={control} name="checklist" label="Checklist" hint="One item per line" className="sm:col-span-2" render={(f) => <Textarea {...f} rows={3} placeholder={"Review account history\nPrepare deck"} />} />
          </FormSection>
          <FormSection title="Planning" description="Owner, timing and importance.">
            <FormField control={control} name="assigneeId" label="Assignee" required render={(f, inv) => <Combobox id={f.id} value={f.value} onChange={f.onChange} invalid={inv} options={opts.users} />} />
            <FormField control={control} name="dueDate" label="Due date" required render={(f, inv) => <DatePicker value={f.value} onChange={(v) => f.onChange(v ?? "")} invalid={inv} />} />
            <FormField control={control} name="status" label="Status" render={(f) => <Select id={f.id} value={f.value} onValueChange={f.onChange} options={toOptions(TASK_STATUS)} />} />
            <FormField
              control={control}
              name="priority"
              label="Priority"
              render={(f) => (
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-muted p-1">
                  {toOptions(PRIORITY).map((p) => (
                    <button key={p.value} type="button" onClick={() => f.onChange(p.value)} className={cn("rounded-md py-1.5 text-xs font-medium text-muted-foreground transition", f.value === p.value && "bg-surface text-foreground shadow-xs")}>
                      {p.label}
                    </button>
                  ))}
                </div>
              )}
            />
          </FormSection>
          <FormSection title="Context" description="Link the task to a deal or lead.">
            <FormField control={control} name="relatedKey" label="Related record" className="sm:col-span-2" render={(f) => <Combobox id={f.id} value={f.value} onChange={f.onChange} options={related} placeholder="Search deals or leads…" />} />
            <FormField control={control} name="tags" label="Tags" className="sm:col-span-2" render={(f) => <TagInput value={f.value} onChange={f.onChange} />} />
          </FormSection>
          <FormActions cancelHref="/tasks" submitting={formState.isSubmitting} submitLabel="Create task" />
        </form>
      </Card>
    </>
  );
}
