import { useMemo, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import {
  addDays, addMonths, addWeeks, differenceInMinutes, eachDayOfInterval, endOfMonth, endOfWeek, format, isSameDay, isSameMonth,
  isToday, parseISO, startOfDay, startOfMonth, startOfWeek, subDays, subMonths, subWeeks,
} from "date-fns";
import { ChevronLeft, ChevronRight, Clock, MapPin, Plus } from "lucide-react";
import { PageHeader, ViewSwitcher } from "@/shared/components/navigation/page-header";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Calendar } from "@/shared/components/ui/calendar";
import { Checkbox, Label } from "@/shared/components/ui/primitives";
import { AvatarGroup } from "@/shared/components/crm/entity-avatar";
import { FadeIn } from "@/shared/components/motion";
import { MEETING_TYPE } from "@/shared/constants/status";
import { useCollection, useLookup } from "@/shared/hooks/use-data";
import { formatTime } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";
import type { Meeting, MeetingType } from "@/shared/types";
import { EventDialog } from "./event-dialog";

type View = "month" | "week" | "day";
const HOURS = Array.from({ length: 13 }, (_, i) => i + 7); // 7:00 – 19:00
const HOUR_PX = 56;

/** Shared state: current date in ?date=, type filters and the create dialog. */
function useCalendarState(view: View) {
  const [params, setParams] = useSearchParams();
  const date = params.get("date") ? parseISO(params.get("date")!) : new Date();
  const setDate = (d: Date) => setParams({ date: format(d, "yyyy-MM-dd") }, { replace: true });
  const step = (dir: 1 | -1) => {
    const fn = view === "month" ? (dir > 0 ? addMonths : subMonths) : view === "week" ? (dir > 0 ? addWeeks : subWeeks) : dir > 0 ? addDays : subDays;
    setDate(fn(date, 1));
  };
  return { date, setDate, step, qs: `?date=${format(date, "yyyy-MM-dd")}` };
}

function useFilteredMeetings(types: MeetingType[]) {
  const meetings = useCollection("meetings");
  return useMemo(() => meetings.filter((m) => types.includes(m.type)).sort((a, b) => a.start.localeCompare(b.start)), [meetings, types]);
}

function EventChip({ m, compact }: { m: Meeting; compact?: boolean }) {
  const meta = MEETING_TYPE[m.type];
  return (
    <Link
      to={`/calendar/meetings/${m.id}`}
      onClick={(e) => e.stopPropagation()}
      className={cn("flex items-center gap-1.5 truncate rounded-md px-1.5 py-0.5 text-[11px] font-medium transition hover:opacity-80", compact ? "" : "border", meta.className)}
      title={`${formatTime(m.start)} ${m.title}`}
    >
      <span className={cn("size-1.5 shrink-0 rounded-full", meta.dot)} />
      <span className="tabular opacity-80">{format(parseISO(m.start), "H:mm")}</span>
      <span className="truncate">{m.title}</span>
    </Link>
  );
}

function CalendarShell({
  view,
  title,
  children,
  side,
}: {
  view: View;
  title: string;
  children: React.ReactNode;
  side?: React.ReactNode;
}) {
  const { date, setDate, step, qs } = useCalendarState(view);
  const [open, setOpen] = useState(false);
  return (
    <>
      <FadeIn delay={0.1} duration={0.5}>
        <PageHeader
          title="Calendar"
          description="Meetings, calls and demos across your team."
          breadcrumbs={[{ label: "Calendar", href: "/calendar" }, { label: view[0]!.toUpperCase() + view.slice(1) }]}
          actions={<Button size="sm" onClick={() => setOpen(true)}><Plus /> New event</Button>}
        />
      </FadeIn>
      <FadeIn delay={0.2} duration={0.5}>
        <Card className="overflow-hidden">
          <div className="flex flex-col gap-3 border-b p-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setDate(new Date())}>Today</Button>
              <div className="flex">
                <Button variant="ghost" size="icon-sm" onClick={() => step(-1)} aria-label="Previous"><ChevronLeft /></Button>
                <Button variant="ghost" size="icon-sm" onClick={() => step(1)} aria-label="Next"><ChevronRight /></Button>
              </div>
              <h2 className="text-base font-semibold tabular">{title}</h2>
            </div>
            <ViewSwitcher
              items={[
                { label: "Month", href: `/calendar${qs}` },
                { label: "Week", href: `/calendar/week${qs}` },
                { label: "Day", href: `/calendar/day${qs}` },
              ]}
            />
          </div>
          <div className={cn(side && "grid lg:grid-cols-[1fr_300px]")}>
            <div className="min-w-0">{children}</div>
            {side && <aside className="border-t lg:border-l lg:border-t-0">{side}</aside>}
          </div>
        </Card>
      </FadeIn>
      <EventDialog open={open} onOpenChange={setOpen} initialDate={date} />
    </>
  );
}

function TypeFilters({ types, setTypes }: { types: MeetingType[]; setTypes: (t: MeetingType[]) => void }) {
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-2 px-1">
      {(Object.keys(MEETING_TYPE) as MeetingType[]).map((t) => (
        <div key={t} className="flex items-center gap-2">
          <Checkbox id={`f-${t}`} checked={types.includes(t)} onCheckedChange={(v) => setTypes(v ? [...types, t] : types.filter((x) => x !== t))} />
          <Label htmlFor={`f-${t}`} className="flex items-center gap-1.5 font-normal">
            <span className={cn("size-2 rounded-full", MEETING_TYPE[t].dot)} /> {MEETING_TYPE[t].label}
          </Label>
        </div>
      ))}
    </div>
  );
}

const ALL_TYPES = Object.keys(MEETING_TYPE) as MeetingType[];

/* ---------------- Month ---------------- */
export function CalendarMonthPage() {
  const { date, setDate } = useCalendarState("month");
  const navigate = useNavigate();
  const [types, setTypes] = useState<MeetingType[]>(ALL_TYPES);
  const meetings = useFilteredMeetings(types);
  const [createOn, setCreateOn] = useState<Date | null>(null);
  const days = eachDayOfInterval({ start: startOfWeek(startOfMonth(date), { weekStartsOn: 1 }), end: endOfWeek(endOfMonth(date), { weekStartsOn: 1 }) });

  return (
    <CalendarShell view="month" title={format(date, "MMMM yyyy")}>
      <div className="border-b px-4 py-2.5"><TypeFilters types={types} setTypes={setTypes} /></div>
      <div className="grid grid-cols-7 border-b bg-surface-muted/50 text-center text-xs font-medium text-muted-foreground">
        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <div key={d} className="py-2">{d}</div>)}
      </div>
      <div className="grid grid-cols-7">
        {days.map((d) => {
          const dayEvents = meetings.filter((m) => isSameDay(parseISO(m.start), d));
          const inMonth = isSameMonth(d, date);
          return (
            <div
              key={d.toISOString()}
              role="button"
              tabIndex={0}
              onClick={() => setCreateOn(d)}
              onDoubleClick={() => navigate(`/calendar/day?date=${format(d, "yyyy-MM-dd")}`)}
              onKeyDown={(e) => e.key === "Enter" && setCreateOn(d)}
              className={cn(
                "group min-h-[92px] cursor-pointer border-b border-r p-1.5 text-left transition hover:bg-surface-muted/40 sm:min-h-[118px] [&:nth-child(7n)]:border-r-0",
                !inMonth && "bg-surface-muted/30 text-muted-foreground"
              )}
            >
              <div className="mb-1 flex items-center justify-between">
                <button
                  onClick={(e) => { e.stopPropagation(); setDate(d); navigate(`/calendar/day?date=${format(d, "yyyy-MM-dd")}`); }}
                  className={cn("grid size-6 place-items-center rounded-full text-xs font-medium tabular hover:bg-accent", isToday(d) && "bg-primary text-primary-foreground hover:bg-primary")}
                >
                  {format(d, "d")}
                </button>
                <Plus className="size-3.5 text-muted-foreground opacity-0 group-hover:opacity-100" />
              </div>
              <div className="space-y-0.5 max-sm:hidden">
                {dayEvents.slice(0, 3).map((m) => <EventChip key={m.id} m={m} compact />)}
                {dayEvents.length > 3 && <p className="px-1.5 text-[11px] font-medium text-muted-foreground">+{dayEvents.length - 3} more</p>}
              </div>
              <div className="flex flex-wrap gap-0.5 sm:hidden">
                {dayEvents.slice(0, 4).map((m) => <span key={m.id} className={cn("size-1.5 rounded-full", MEETING_TYPE[m.type].dot)} />)}
              </div>
            </div>
          );
        })}
      </div>
      <EventDialog open={!!createOn} onOpenChange={(o) => !o && setCreateOn(null)} initialDate={createOn ?? undefined} />
    </CalendarShell>
  );
}

/* ---------------- Time grid (week/day) ---------------- */
function TimeGrid({ days, meetings, onSlot }: { days: Date[]; meetings: Meeting[]; onSlot: (d: Date, hour: number) => void }) {
  const users = useLookup("users");
  const now = new Date();
  const nowTop = ((now.getHours() - HOURS[0]!) * 60 + now.getMinutes()) * (HOUR_PX / 60);
  return (
    <div className="relative overflow-x-auto scrollbar-thin">
      <div style={{ minWidth: days.length > 1 ? 720 : undefined }}>
        <div className="grid border-b bg-surface-muted/50" style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)` }}>
          <div />
          {days.map((d) => (
            <div key={d.toISOString()} className="border-l py-2 text-center">
              <p className="text-[11px] font-medium uppercase text-muted-foreground">{format(d, "EEE")}</p>
              <p className={cn("mx-auto mt-0.5 grid size-7 place-items-center rounded-full text-sm font-semibold tabular", isToday(d) && "bg-primary text-primary-foreground")}>{format(d, "d")}</p>
            </div>
          ))}
        </div>
        <div className="relative grid" style={{ gridTemplateColumns: `56px repeat(${days.length}, 1fr)` }}>
          <div>
            {HOURS.map((h) => (
              <div key={h} className="relative border-b text-right" style={{ height: HOUR_PX }}>
                <span className="absolute -top-2 right-2 text-[11px] text-muted-foreground tabular">{format(new Date(2020, 0, 1, h), "h a")}</span>
              </div>
            ))}
          </div>
          {days.map((d) => {
            const dayEvents = meetings.filter((m) => isSameDay(parseISO(m.start), d));
            return (
              <div key={d.toISOString()} className={cn("relative border-l", isToday(d) && "bg-primary-soft/20")}>
                {HOURS.map((h) => (
                  <button key={h} onClick={() => onSlot(d, h)} className="block w-full border-b transition hover:bg-surface-muted/60" style={{ height: HOUR_PX }} aria-label={`Create event ${format(d, "EEE MMM d")} ${h}:00`} />
                ))}
                {dayEvents.map((m) => {
                  const s = parseISO(m.start);
                  const top = ((s.getHours() - HOURS[0]!) * 60 + s.getMinutes()) * (HOUR_PX / 60);
                  const height = Math.max(24, differenceInMinutes(parseISO(m.end), s) * (HOUR_PX / 60) - 2);
                  if (top < 0) return null;
                  const meta = MEETING_TYPE[m.type];
                  return (
                    <Link
                      key={m.id}
                      to={`/calendar/meetings/${m.id}`}
                      className={cn("absolute inset-x-1 overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-xs shadow-xs transition hover:z-10 hover:shadow-pop", meta.className)}
                      style={{ top: top + 1, height }}
                    >
                      <p className="truncate font-semibold">{m.title}</p>
                      {height > 36 && <p className="truncate opacity-80 tabular">{formatTime(m.start)} – {formatTime(m.end)}</p>}
                      {height > 60 && days.length === 1 && (
                        <div className="mt-1.5 flex items-center gap-3">
                          <span className="flex items-center gap-1 opacity-80"><MapPin className="size-3" />{m.location}</span>
                          <AvatarGroup size="xs" people={m.attendeeIds.map((id) => ({ name: users.get(id)?.name ?? "?", hue: users.get(id)?.avatarHue }))} />
                        </div>
                      )}
                    </Link>
                  );
                })}
                {isToday(d) && nowTop > 0 && nowTop < HOURS.length * HOUR_PX && (
                  <div className="pointer-events-none absolute inset-x-0 z-10 flex items-center" style={{ top: nowTop }}>
                    <span className="-ml-1 size-2 rounded-full bg-danger" />
                    <span className="h-px flex-1 bg-danger" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function CalendarWeekPage() {
  const { date } = useCalendarState("week");
  const [types, setTypes] = useState<MeetingType[]>(ALL_TYPES);
  const meetings = useFilteredMeetings(types);
  const [slot, setSlot] = useState<{ d: Date; h: number } | null>(null);
  const start = startOfWeek(date, { weekStartsOn: 1 });
  const days = eachDayOfInterval({ start, end: addDays(start, 6) });
  return (
    <CalendarShell view="week" title={`${format(start, "MMM d")} – ${format(days[6]!, "MMM d, yyyy")}`}>
      <div className="border-b px-4 py-2.5"><TypeFilters types={types} setTypes={setTypes} /></div>
      <TimeGrid days={days} meetings={meetings} onSlot={(d, h) => setSlot({ d, h })} />
      <EventDialog open={!!slot} onOpenChange={(o) => !o && setSlot(null)} initialDate={slot?.d} initialHour={slot?.h} />
    </CalendarShell>
  );
}

export function CalendarDayPage() {
  const { date, setDate } = useCalendarState("day");
  const [types, setTypes] = useState<MeetingType[]>(ALL_TYPES);
  const meetings = useFilteredMeetings(types);
  const [slot, setSlot] = useState<{ d: Date; h: number } | null>(null);
  const today = meetings.filter((m) => isSameDay(parseISO(m.start), date));
  const allMeetings = useCollection("meetings");
  const busyDays = allMeetings.map((m) => startOfDay(parseISO(m.start)));

  return (
    <CalendarShell
      view="day"
      title={format(date, "EEEE, MMMM d, yyyy")}
      side={
        <div className="space-y-5 p-4">
          <Calendar
            mode="single"
            selected={date}
            month={date}
            onMonthChange={(m) => setDate(m)}
            onSelect={(d) => d && setDate(d)}
            modifiers={{ busy: busyDays }}
            modifiersClassNames={{ busy: "[&>button]:underline [&>button]:decoration-primary [&>button]:decoration-2 [&>button]:underline-offset-4" }}
            className="mx-auto w-fit"
          />
          <TypeFilters types={types} setTypes={setTypes} />
          <Card className="shadow-none">
            <CardHeader title="Agenda" description={`${today.length} events`} />
            <ul className="space-y-2 p-4 pt-3">
              {today.length === 0 && <li className="py-4 text-center text-sm text-muted-foreground">Nothing scheduled</li>}
              {today.map((m) => (
                <li key={m.id}>
                  <Link to={`/calendar/meetings/${m.id}`} className="flex gap-2.5 rounded-lg p-2 transition hover:bg-surface-muted">
                    <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", MEETING_TYPE[m.type].dot)} />
                    <span className="min-w-0">
                      <span className="block truncate text-sm font-medium">{m.title}</span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground"><Clock className="size-3" />{formatTime(m.start)} – {formatTime(m.end)}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      }
    >
      <TimeGrid days={[date]} meetings={meetings} onSlot={(d, h) => setSlot({ d, h })} />
      <EventDialog open={!!slot} onOpenChange={(o) => !o && setSlot(null)} initialDate={slot?.d} initialHour={slot?.h} />
    </CalendarShell>
  );
}
