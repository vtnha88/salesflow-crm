import { Link } from "react-router-dom";
import { AtSign, Bell, CheckCheck, CheckSquare, Handshake, Info, Sparkles } from "lucide-react";
import { Button } from "@/shared/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/shared/components/ui/primitives";
import { useCollection } from "@/shared/hooks/use-data";
import { useDataStore } from "@/shared/stores/data-store";
import { formatRelative } from "@/shared/utils/format";
import { cn } from "@/shared/utils/cn";
import type { AppNotification } from "@/shared/types";

const ICONS: Record<AppNotification["type"], { icon: typeof Bell; tone: string }> = {
  deal: { icon: Handshake, tone: "bg-success-soft text-success" },
  task: { icon: CheckSquare, tone: "bg-warning-soft text-warning" },
  mention: { icon: AtSign, tone: "bg-primary-soft text-primary" },
  system: { icon: Info, tone: "bg-info-soft text-info" },
  lead: { icon: Sparkles, tone: "bg-primary-soft text-primary" },
};

export function NotificationsMenu() {
  const items = useCollection("notifications");
  const patch = useDataStore((s) => s.patch);
  const unread = items.filter((n) => !n.read).length;
  const markAll = () => items.forEach((n) => !n.read && patch("notifications", n.id, { read: true }));

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative" aria-label={`Notifications (${unread} unread)`}>
          <Bell />
          {unread > 0 && (
            <span className="absolute right-1.5 top-1.5 grid min-w-4 place-items-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-4 text-white ring-2 ring-background">
              {unread}
            </span>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-[min(380px,calc(100vw-1.5rem))] p-0">
        <div className="flex items-center justify-between border-b px-4 py-3">
          <div>
            <p className="text-sm font-semibold">Notifications</p>
            <p className="text-xs text-muted-foreground">{unread ? `${unread} unread` : "You're all caught up"}</p>
          </div>
          <Button variant="ghost" size="xs" onClick={markAll} disabled={!unread}>
            <CheckCheck /> Mark all read
          </Button>
        </div>
        <ul className="max-h-[380px] divide-y overflow-y-auto scrollbar-thin">
          {items.map((n) => {
            const meta = ICONS[n.type];
            const Icon = meta.icon;
            return (
              <li key={n.id}>
                <Link
                  to={n.href ?? "#"}
                  onClick={() => patch("notifications", n.id, { read: true })}
                  className={cn("flex gap-3 px-4 py-3 transition-colors hover:bg-accent", !n.read && "bg-primary-soft/40")}
                >
                  <span className={cn("grid size-8 shrink-0 place-items-center rounded-full", meta.tone)}>
                    <Icon className="size-4" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex items-center gap-2 text-sm font-medium">
                      {n.title}
                      {!n.read && <span className="size-1.5 rounded-full bg-primary" />}
                    </span>
                    <span className="mt-0.5 line-clamp-2 block text-[13px] text-muted-foreground">{n.body}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">{formatRelative(n.createdAt)}</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="border-t p-2">
          <Button asChild variant="ghost" size="sm" className="w-full">
            <Link to="/settings/notifications">Notification settings</Link>
          </Button>
        </div>
      </PopoverContent>
    </Popover>
  );
}
