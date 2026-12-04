/**
 * CRM-specific composite components:
 * ProfileHeader, ContactInfoCard, ActivityTimeline, NotesPanel, TaskCard,
 * DealCard, SalesRepCard, DetailList.
 */
import * as React from "react";
import { Link } from "react-router-dom";
import { CalendarDays, CheckCircle2, Circle, Clock, Copy, MessageSquare, Pin, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader } from "@/shared/components/ui/card";
import { Button } from "@/shared/components/ui/button";
import { Textarea } from "@/shared/components/ui/input";
import { Progress } from "@/shared/components/ui/primitives";
import { EmptyState } from "@/shared/components/ui/empty-state";
import { ACTIVITY_TYPE } from "@/shared/constants/status";
import type { Activity, Deal, Task, User } from "@/shared/types";
import { cn } from "@/shared/utils/cn";
import { formatCurrency, formatDate, formatRelative } from "@/shared/utils/format";
import { EntityAvatar } from "./entity-avatar";
import { PriorityBadge } from "./badges";
import { isPast, parseISO } from "date-fns";

/* ---------------- Profile header ---------------- */
export function ProfileHeader({
  avatar,
  title,
  subtitle,
  badges,
  meta,
  actions,
  cover = true,
}: {
  avatar: React.ReactNode;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  badges?: React.ReactNode;
  meta?: { icon: React.ReactNode; label: React.ReactNode }[];
  actions?: React.ReactNode;
  cover?: boolean;
}) {
  return (
    <Card className="overflow-hidden">
      {cover && <div className="h-20 bg-[radial-gradient(120%_120%_at_0%_0%,var(--primary-soft),transparent_60%),linear-gradient(to_right,var(--surface-muted),var(--card))] sm:h-24" />}
      <div className={cn("flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end sm:justify-between", cover ? "-mt-8" : "pt-5")}>
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end">
          <div className="w-fit rounded-2xl bg-card p-1 shadow-card">{avatar}</div>
          <div className="min-w-0 pb-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-page-title truncate">{title}</h1>
              {badges}
            </div>
            {subtitle && <p className="mt-0.5 text-sm text-muted-foreground">{subtitle}</p>}
            {meta && (
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-muted-foreground">
                {meta.map((m, i) => (
                  <span key={i} className="flex items-center gap-1.5 [&_svg]:size-3.5">
                    {m.icon}
                    {m.label}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>
        {actions && <div className="flex flex-wrap gap-2 pb-1">{actions}</div>}
      </div>
    </Card>
  );
}

/* ---------------- Definition list card ---------------- */
export function DetailList({ items, columns = 1 }: { items: { label: string; value: React.ReactNode; copy?: string }[]; columns?: 1 | 2 }) {
  return (
    <dl className={cn("grid gap-x-6 gap-y-3.5", columns === 2 && "sm:grid-cols-2")}>
      {items.map((i) => (
        <div key={i.label} className="min-w-0">
          <dt className="text-xs text-muted-foreground">{i.label}</dt>
          <dd className="group mt-0.5 flex items-center gap-1.5 text-sm font-medium">
            <span className="min-w-0 truncate">{i.value ?? "—"}</span>
            {i.copy && (
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(i.copy!);
                  toast.success("Copied to clipboard");
                }}
                className="opacity-0 transition group-hover:opacity-100"
                aria-label={`Copy ${i.label}`}
              >
                <Copy className="size-3.5 text-muted-foreground hover:text-foreground" />
              </button>
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

export function ContactInfoCard({
  title = "Contact information",
  items,
  action,
}: {
  title?: string;
  items: { icon: React.ReactNode; label: string; value: React.ReactNode; href?: string }[];
  action?: React.ReactNode;
}) {
  return (
    <Card>
      <CardHeader title={title} action={action} />
      <ul className="space-y-3 p-5 pt-4">
        {items.map((i) => (
          <li key={i.label} className="flex items-start gap-3">
            <span className="grid size-8 shrink-0 place-items-center rounded-lg border bg-surface-muted text-muted-foreground [&_svg]:size-4">{i.icon}</span>
            <span className="min-w-0">
              <span className="block text-xs text-muted-foreground">{i.label}</span>
              {i.href ? (
                <a href={i.href} className="block truncate text-sm font-medium hover:text-primary">
                  {i.value}
                </a>
              ) : (
                <span className="block truncate text-sm font-medium">{i.value}</span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/* ---------------- Activity timeline ---------------- */
export function ActivityTimeline({
  activities,
  users,
  showRelated = true,
  emptyText = "No activity yet",
}: {
  activities: Activity[];
  users: Map<string, User>;
  showRelated?: boolean;
  emptyText?: string;
}) {
  if (!activities.length) return <EmptyState compact icon={Clock} title={emptyText} description="Calls, emails and meetings will appear here." />;
  return (
    <ol className="relative space-y-5 before:absolute before:bottom-2 before:left-[15px] before:top-2 before:w-px before:bg-border">
      {activities.map((a) => {
        const meta = ACTIVITY_TYPE[a.type];
        const Icon = meta.icon;
        const user = users.get(a.userId);
        return (
          <li key={a.id} className="relative flex gap-3.5">
            <span className={cn("relative z-10 grid size-8 shrink-0 place-items-center rounded-full ring-4 ring-card", meta.tone)}>
              <Icon className="size-4" />
            </span>
            <div className="min-w-0 flex-1 pt-0.5">
              <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-0.5">
                <Link to={`/activities/${a.id}`} className="text-sm font-medium hover:text-primary">
                  {a.subject}
                </Link>
                <time className="text-xs text-muted-foreground">{formatRelative(a.date)}</time>
              </div>
              <p className="mt-0.5 text-[13px] text-muted-foreground">
                {user?.name ?? "Someone"} · {meta.label}
                {a.durationMin ? ` · ${a.durationMin} min` : ""}
                {showRelated && (
                  <>
                    {" · "}
                    <Link to={`/${a.related.type === "company" ? "companies" : a.related.type + "s"}/${a.related.id}`} className="text-foreground hover:text-primary">
                      {a.related.name}
                    </Link>
                  </>
                )}
              </p>
              <p className="mt-2 rounded-lg border bg-surface-muted/50 px-3 py-2 text-[13px] leading-relaxed">{a.description}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------------- Notes panel ---------------- */
interface Note {
  id: string;
  body: string;
  author: string;
  hue: number;
  createdAt: string;
  pinned?: boolean;
}

export function NotesPanel({ initialNotes = [], author }: { initialNotes?: Note[]; author: { name: string; hue: number } }) {
  const [notes, setNotes] = React.useState<Note[]>(initialNotes);
  const [draft, setDraft] = React.useState("");
  const add = () => {
    if (!draft.trim()) return;
    setNotes((n) => [{ id: crypto.randomUUID(), body: draft.trim(), author: author.name, hue: author.hue, createdAt: new Date().toISOString() }, ...n]);
    setDraft("");
    toast.success("Note added");
  };
  const sorted = [...notes].sort((a, b) => Number(!!b.pinned) - Number(!!a.pinned));
  return (
    <div className="space-y-4">
      <div className="rounded-xl border bg-surface p-3 shadow-xs focus-within:border-ring">
        <Textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => (e.metaKey || e.ctrlKey) && e.key === "Enter" && add()}
          placeholder="Write a note… (Ctrl+Enter to save)"
          className="min-h-16 border-0 p-0 shadow-none focus-visible:ring-0"
        />
        <div className="mt-2 flex justify-end">
          <Button size="sm" onClick={add} disabled={!draft.trim()}>
            <MessageSquare /> Add note
          </Button>
        </div>
      </div>
      {sorted.length === 0 ? (
        <EmptyState compact icon={MessageSquare} title="No notes yet" description="Capture context for your team." />
      ) : (
        <ul className="space-y-3">
          {sorted.map((n) => (
            <li key={n.id} className={cn("group rounded-xl border bg-card p-3.5", n.pinned && "border-warning/40 bg-warning-soft/40")}>
              <div className="flex items-center gap-2">
                <EntityAvatar name={n.author} hue={n.hue} size="xs" />
                <span className="text-sm font-medium">{n.author}</span>
                <span className="text-xs text-muted-foreground">{formatRelative(n.createdAt)}</span>
                <div className="ml-auto flex gap-0.5 opacity-0 transition group-hover:opacity-100 max-md:opacity-100">
                  <Button variant="ghost" size="icon-xs" aria-label="Pin note" onClick={() => setNotes((all) => all.map((x) => (x.id === n.id ? { ...x, pinned: !x.pinned } : x)))}>
                    <Pin className={cn(n.pinned && "fill-current text-warning")} />
                  </Button>
                  <Button variant="ghost" size="icon-xs" aria-label="Delete note" onClick={() => setNotes((all) => all.filter((x) => x.id !== n.id))}>
                    <Trash2 />
                  </Button>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed">{n.body}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------------- Task card ---------------- */
export function TaskCard({
  task,
  assignee,
  onToggle,
  dragging,
  className,
}: {
  task: Task;
  assignee?: User;
  onToggle?: () => void;
  dragging?: boolean;
  className?: string;
}) {
  const done = task.status === "done";
  const overdue = !done && isPast(parseISO(task.dueDate));
  const completed = task.checklist.filter((c) => c.done).length;
  return (
    <div className={cn("rounded-lg border bg-card p-3 shadow-xs transition", dragging && "rotate-1 shadow-pop ring-2 ring-primary/30", className)}>
      <div className="flex items-start gap-2">
        {onToggle && (
          <button onClick={onToggle} className="mt-0.5 text-muted-foreground hover:text-primary" aria-label={done ? "Mark as not done" : "Mark as done"}>
            {done ? <CheckCircle2 className="size-4 text-success" /> : <Circle className="size-4" />}
          </button>
        )}
        <Link to={`/tasks/${task.id}`} className={cn("flex-1 text-sm font-medium leading-snug hover:text-primary", done && "text-muted-foreground line-through")}>
          {task.title}
        </Link>
      </div>
      {task.related && <p className="mt-1.5 truncate text-xs text-muted-foreground">{task.related.name}</p>}
      <div className="mt-3 flex items-center gap-3">
        <PriorityBadge priority={task.priority} />
        <span className={cn("flex items-center gap-1 text-xs text-muted-foreground", overdue && "font-medium text-danger")}>
          <CalendarDays className="size-3.5" />
          {formatDate(task.dueDate, "MMM d")}
        </span>
        <span className="text-xs text-muted-foreground tabular">
          {completed}/{task.checklist.length}
        </span>
        {assignee && (
          <span className="ml-auto">
            <EntityAvatar name={assignee.name} hue={assignee.avatarHue} size="xs" />
          </span>
        )}
      </div>
    </div>
  );
}

/* ---------------- Deal card ---------------- */
export function DealCard({
  deal,
  companyName,
  owner,
  dragging,
  className,
}: {
  deal: Deal;
  companyName?: string;
  owner?: User;
  dragging?: boolean;
  className?: string;
}) {
  const overdue = deal.status === "open" && isPast(parseISO(deal.expectedCloseDate));
  return (
    <div className={cn("rounded-lg border bg-card p-3 shadow-xs transition hover:border-ring/40", dragging && "rotate-1 shadow-pop ring-2 ring-primary/30", className)}>
      <div className="flex items-start justify-between gap-2">
        <Link to={`/deals/${deal.id}`} className="line-clamp-2 text-sm font-medium leading-snug hover:text-primary">
          {deal.title.split(" – ")[1] ?? deal.title}
        </Link>
      </div>
      <p className="mt-0.5 truncate text-xs text-muted-foreground">{companyName}</p>
      <div className="mt-3 flex items-center justify-between">
        <span className="text-sm font-semibold tabular">{formatCurrency(deal.value)}</span>
        <PriorityBadge priority={deal.priority} className="text-muted-foreground" />
      </div>
      <div className="mt-2.5 flex items-center justify-between border-t pt-2.5">
        <span className={cn("flex items-center gap-1 text-xs text-muted-foreground", overdue && "text-danger")}>
          <CalendarDays className="size-3.5" /> {formatDate(deal.expectedCloseDate, "MMM d")}
        </span>
        {owner && <EntityAvatar name={owner.name} hue={owner.avatarHue} size="xs" />}
      </div>
    </div>
  );
}

/* ---------------- Sales representative card ---------------- */
export function SalesRepCard({ user, rank }: { user: User; rank?: number }) {
  const attainment = user.quota ? Math.round((user.closedRevenue / user.quota) * 100) : 0;
  return (
    <Link to={`/team/${user.id}`} className="block">
      <Card className="h-full p-5 transition hover:border-ring/40 hover:shadow-pop">
        <div className="flex items-start gap-3">
          <EntityAvatar name={user.name} hue={user.avatarHue} size="lg" status={user.status === "active" ? "online" : "offline"} />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{user.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user.title}</p>
          </div>
          {rank && <span className="rounded-md bg-muted px-1.5 py-0.5 text-xs font-semibold tabular text-muted-foreground">#{rank}</span>}
        </div>
        {user.quota > 0 ? (
          <div className="mt-5 space-y-2">
            <div className="flex items-end justify-between">
              <span className="text-lg font-semibold tabular">{formatCurrency(user.closedRevenue, { compact: true })}</span>
              <span className="text-xs text-muted-foreground tabular">of {formatCurrency(user.quota, { compact: true })}</span>
            </div>
            <Progress value={attainment} indicatorClassName={attainment >= 100 ? "bg-success" : undefined} />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>{attainment}% of quota</span>
              <span>{user.dealsWon} deals won</span>
            </div>
          </div>
        ) : (
          <p className="mt-5 text-xs text-muted-foreground">{user.team} · no sales quota</p>
        )}
      </Card>
    </Link>
  );
}

