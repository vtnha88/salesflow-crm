import * as React from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField } from "@/shared/components/forms/form-field";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { ACTIVITY_TYPE } from "@/shared/constants/status";
import { activityService } from '@/shared/services';
import { CURRENT_USER_ID } from '@/shared/mocks';
import type { ActivityType, RelatedRef } from "@/shared/types";
import { cn } from "@/shared/utils/cn";

const schema = z.object({
  type: z.enum(["call", "email", "meeting", "note", "task", "deal"]),
  subject: z.string().min(3, "Subject is required"),
  description: z.string().min(3, "Add a short summary"),
  date: z.string(),
  durationMin: z.number().optional(),
  outcome: z.enum(["positive", "neutral", "negative"]).optional(),
});
type Values = z.infer<typeof schema>;

/** Dialog to log a call, email, meeting or note against any record. */
export function LogActivityDialog({ related, trigger }: { related: RelatedRef; trigger?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const { control, handleSubmit, reset, watch, setValue, formState } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { type: "call", subject: "", description: "", date: new Date().toISOString(), durationMin: 15, outcome: "positive" },
  });
  const type = watch("type");

  const submit = handleSubmit(async (v) => {
    await activityService.create({ ...v, userId: CURRENT_USER_ID, related, date: v.date });
    toast.success(`${ACTIVITY_TYPE[v.type].label} logged`);
    reset();
    setOpen(false);
  });

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger ?? (
          <Button size="sm" variant="outline">
            <Plus /> Log activity
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Log activity</DialogTitle>
          <DialogDescription>Record an interaction with {related.name}.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {(["call", "email", "meeting", "note"] as ActivityType[]).map((t) => {
              const meta = ACTIVITY_TYPE[t];
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setValue("type", t)}
                  className={cn(
                    "flex flex-col items-center gap-1.5 rounded-lg border p-2.5 text-xs font-medium transition hover:bg-accent",
                    type === t && "border-primary bg-primary-soft text-primary"
                  )}
                >
                  <meta.icon className="size-4" />
                  {meta.label}
                </button>
              );
            })}
          </div>
          <FormField control={control} name="subject" label="Subject" required render={(f, inv) => <Input {...f} aria-invalid={inv} placeholder="e.g. Discovery call" />} />
          <FormField control={control} name="description" label="Summary" required render={(f, inv) => <Textarea {...f} aria-invalid={inv} placeholder="What happened? Next steps?" />} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField control={control} name="date" label="Date" render={(f) => <DatePicker value={f.value} onChange={(v) => f.onChange(v ?? new Date().toISOString())} />} />
            {(type === "call" || type === "meeting") && (
              <FormField
                control={control}
                name="outcome"
                label="Outcome"
                render={(f) => (
                  <Select
                    value={f.value}
                    onValueChange={f.onChange}
                    options={[
                      { value: "positive", label: "Positive" },
                      { value: "neutral", label: "Neutral" },
                      { value: "negative", label: "Negative" },
                    ]}
                  />
                )}
              />
            )}
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" loading={formState.isSubmitting}>
              Save activity
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
