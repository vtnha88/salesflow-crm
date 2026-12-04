import type { AppNotification } from "@/shared/types";
import { subMinutes, subHours, subDays } from "date-fns";

const now = new Date();

export const notificationsSeed: AppNotification[] = [
  { id: "n-1", type: "deal", title: "Deal won 🎉", body: "Daniel Kim closed Lumen Analytics – Annual Platform License ($84,000).", read: false, createdAt: subMinutes(now, 12).toISOString(), href: "/deals/dl-1" },
  { id: "n-2", type: "mention", title: "Nguyễn Minh Anh mentioned you", body: "“@Alex can you join the Kestrel contract call at 2:30?”", read: false, createdAt: subMinutes(now, 48).toISOString(), href: "/calendar/meetings/mt-today-3" },
  { id: "n-3", type: "lead", title: "New high-score lead", body: "Aurora Labs scored 91 – assigned to Lê Quang Huy.", read: false, createdAt: subHours(now, 3).toISOString(), href: "/leads/ld-1" },
  { id: "n-4", type: "task", title: "Task due today", body: "Send revised proposal to Kestrel Fintech.", read: true, createdAt: subHours(now, 6).toISOString(), href: "/tasks/tk-1" },
  { id: "n-5", type: "system", title: "Weekly report ready", body: "Your pipeline report for last week is ready to view.", read: true, createdAt: subDays(now, 1).toISOString(), href: "/reports/sales" },
  { id: "n-6", type: "deal", title: "Deal at risk", body: "Atlas Realty – Pilot Program has had no activity for 12 days.", read: true, createdAt: subDays(now, 2).toISOString(), href: "/deals/dl-13" },
];
