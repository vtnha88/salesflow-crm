import * as React from "react";
import { CalendarIcon } from "lucide-react";
import { format, parseISO, subDays, startOfMonth, startOfYear } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Calendar } from "@/shared/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/primitives";
import { Button } from "@/shared/components/ui/button";
import { inputBase } from "@/shared/components/ui/input";
import { cn } from "@/shared/utils/cn";

/** Single date picker. Value is an ISO string. */
export function DatePicker({
  value,
  onChange,
  placeholder = "Pick a date",
  invalid,
  id,
}: {
  value?: string;
  onChange: (iso: string | undefined) => void;
  placeholder?: string;
  invalid?: boolean;
  id?: string;
}) {
  const [open, setOpen] = React.useState(false);
  const date = value ? parseISO(value) : undefined;
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          id={id}
          type="button"
          aria-invalid={invalid || undefined}
          className={cn(inputBase, "h-9 items-center gap-2 px-3 text-left", !date && "text-muted-foreground")}
        >
          <CalendarIcon className="size-4 text-muted-foreground" />
          {date ? format(date, "MMM d, yyyy") : placeholder}
        </button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-2" align="start">
        <Calendar
          mode="single"
          selected={date}
          defaultMonth={date}
          onSelect={(d) => {
            onChange(d?.toISOString());
            setOpen(false);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}

const PRESETS = [
  { label: "Last 7 days", get: () => ({ from: subDays(new Date(), 6), to: new Date() }) },
  { label: "Last 30 days", get: () => ({ from: subDays(new Date(), 29), to: new Date() }) },
  { label: "Last 90 days", get: () => ({ from: subDays(new Date(), 89), to: new Date() }) },
  { label: "Month to date", get: () => ({ from: startOfMonth(new Date()), to: new Date() }) },
  { label: "Year to date", get: () => ({ from: startOfYear(new Date()), to: new Date() }) },
];

/** Date range picker with quick presets. */
export function DateRangePicker({
  value,
  onChange,
  className,
  align = "end",
}: {
  value: DateRange | undefined;
  onChange: (r: DateRange | undefined) => void;
  className?: string;
  align?: "start" | "end";
}) {
  const label = value?.from
    ? value.to
      ? `${format(value.from, "MMM d")} – ${format(value.to, "MMM d, yyyy")}`
      : format(value.from, "MMM d, yyyy")
    : "Pick a date range";
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm" className={cn("justify-start font-normal", className)}>
          <CalendarIcon className="text-muted-foreground" />
          <span className="tabular">{label}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align={align}>
        <div className="flex flex-col sm:flex-row">
          <div className="flex gap-1 relative overflow-x-auto border-b p-2 sm:flex-col sm:border-b-0 sm:border-r">
            {PRESETS.map((p) => (
              <Button key={p.label} variant="ghost" size="sm" className="justify-start whitespace-nowrap" onClick={() => onChange(p.get())}>
                {p.label}
              </Button>
            ))}
          </div>
          <div className="p-2">
            <Calendar mode="range" numberOfMonths={2} selected={value} defaultMonth={value?.from} onSelect={onChange} className="[&_.rdp-months]:flex-col md:[&_.rdp-months]:flex-row" />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

/** Convenience hook holding a default "last 30 days" range. */
export function useDateRange(days = 30) {
  return React.useState<DateRange | undefined>({ from: subDays(new Date(), days - 1), to: new Date() });
}
