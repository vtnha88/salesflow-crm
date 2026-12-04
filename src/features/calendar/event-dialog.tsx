import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { format, parseISO, setHours, setMinutes } from "date-fns";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/shared/components/ui/dialog";
import { Button } from "@/shared/components/ui/button";
import { Input, Textarea } from "@/shared/components/ui/input";
import { Select } from "@/shared/components/ui/select";
import { FormField } from "@/shared/components/forms/form-field";
import { DatePicker } from "@/shared/components/forms/date-pickers";
import { MultiSelect } from "@/shared/components/forms/inputs";
import { MEETING_TYPE, toOptions } from "@/shared/constants/status";
import { useEntityOptions } from "@/shared/hooks/use-data";
import { meetingService } from '@/shared/services';
import { CURRENT_USER_ID } from '@/shared/mocks';
import type { Meeting } from "@/shared/types";

const TIMES = Array.from({ length: 28 }, (_, i) => {
  const h = 7 + Math.floor(i / 2);
  const m = i % 2 ? 30 : 0;
  return { value: `${String(h).padStart(2, "0")}:${m ? "30" : "00"}`, label: format(setMinutes(setHours(new Date(), h), m), "h:mm a") };
});

const schema = z
  .object({
    title: z.string().min(2, "Title is required"),
    type: z.enum(["meeting", "call", "demo", "internal", "follow_up"]),
    date: z.string(),
    start: z.string(),
    end: z.string(),
    location: z.string().min(1, "Add a location or link"),
    attendeeIds: z.array(z.string()),
    description: z.string(),
  })
  .refine((v) => v.end > v.start, { message: "End time must be after start time", path: ["end"] });
type Values = z.infer<typeof schema>;

const combine = (dateIso: string, hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return setMinutes(setHours(parseISO(dateIso), h!), m!).toISOString();
};

/** Create or reschedule a calendar event. */
export function EventDialog({
  open,
  onOpenChange,
  initialDate,
  initialHour,
  meeting,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  initialDate?: Date;
  initialHour?: number;
  meeting?: Meeting;
}) {
  const opts = useEntityOptions();
  const { control, handleSubmit, reset, formState } = useForm<Values>({ resolver: zodResolver(schema) });

  useEffect(() => {
    if (!open) return;
    if (meeting) {
      reset({
        title: meeting.title, type: meeting.type, date: meeting.start, start: format(parseISO(meeting.start), "HH:mm"),
        end: format(parseISO(meeting.end), "HH:mm"), location: meeting.location, attendeeIds: meeting.attendeeIds, description: meeting.description,
      });
    } else {
      const h = Math.min(Math.max(initialHour ?? 10, 7), 19);
      reset({
        title: "", type: "meeting", date: (initialDate ?? new Date()).toISOString(), start: `${String(h).padStart(2, "0")}:00`,
        end: `${String(h + 1).padStart(2, "0")}:00`, location: "Google Meet", attendeeIds: [CURRENT_USER_ID], description: "",
      });
    }
  }, [open, meeting, initialDate, initialHour, reset]);

  const submit = handleSubmit(async (v) => {
    const payload = {
      title: v.title, type: v.type, start: combine(v.date, v.start), end: combine(v.date, v.end), location: v.location,
      attendeeIds: v.attendeeIds, description: v.description,
    };
    if (meeting) {
      await meetingService.update(meeting.id, payload);
      toast.success("Event updated");
    } else {
      await meetingService.create({ ...payload, organizerId: CURRENT_USER_ID, contactIds: [], agenda: [], videoLink: "https://meet.example.com/new-meeting" });
      toast.success("Event created", { description: `${format(parseISO(payload.start), "EEE, MMM d · h:mm a")}` });
    }
    onOpenChange(false);
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>{meeting ? "Edit event" : "New event"}</DialogTitle>
          <DialogDescription>{meeting ? "Reschedule or update details." : "Schedule a meeting, call or demo."}</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-4" noValidate>
          <FormField control={control} name="title" label="Title" required render={(f, inv) => <Input {...f} value={f.value ?? ""} aria-invalid={inv} placeholder="Product demo" autoFocus />} />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField control={control} name="type" label="Type" render={(f) => <Select value={f.value} onValueChange={f.onChange} options={toOptions(MEETING_TYPE)} />} />
            <FormField control={control} name="date" label="Date" render={(f) => <DatePicker value={f.value} onChange={(v) => v && f.onChange(v)} />} />
            <FormField control={control} name="start" label="Start" render={(f) => <Select value={f.value} onValueChange={f.onChange} options={TIMES} />} />
            <FormField control={control} name="end" label="End" render={(f, inv) => <Select value={f.value} onValueChange={f.onChange} options={TIMES} invalid={inv} />} />
          </div>
          <FormField control={control} name="location" label="Location" required render={(f, inv) => <Input {...f} value={f.value ?? ""} aria-invalid={inv} />} />
          <FormField control={control} name="attendeeIds" label="Attendees" render={(f) => <MultiSelect value={f.value ?? []} onChange={f.onChange} options={opts.users} />} />
          <FormField control={control} name="description" label="Notes" render={(f) => <Textarea {...f} value={f.value ?? ""} rows={3} />} />
          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" loading={formState.isSubmitting}>{meeting ? "Save" : "Create event"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
