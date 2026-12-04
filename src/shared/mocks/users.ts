import type { User } from "@/shared/types";
import { createRng, daysAgo } from "./_seed";

const rng = createRng(101);

const TEAM: Array<Pick<User, "name" | "title" | "role" | "roleId" | "team" | "location" | "timezone">> = [
  { name: "Alex Morgan", title: "VP of Sales", role: "admin", roleId: "role-admin", team: "Operations", location: "San Francisco, US", timezone: "PST" },
  { name: "Nguyễn Minh Anh", title: "Sales Manager · APAC", role: "manager", roleId: "role-manager", team: "Enterprise", location: "Ho Chi Minh City, VN", timezone: "ICT" },
  { name: "Daniel Kim", title: "Senior Account Executive", role: "sales_rep", roleId: "role-rep", team: "Enterprise", location: "Singapore", timezone: "SGT" },
  { name: "Trần Thu Hà", title: "Account Executive", role: "sales_rep", roleId: "role-rep", team: "Mid-Market", location: "Hanoi, VN", timezone: "ICT" },
  { name: "Sophia Rossi", title: "Account Executive", role: "sales_rep", roleId: "role-rep", team: "Mid-Market", location: "London, UK", timezone: "GMT" },
  { name: "Lê Quang Huy", title: "Sales Development Rep", role: "sdr", roleId: "role-sdr", team: "SMB", location: "Da Nang, VN", timezone: "ICT" },
  { name: "Priya Patel", title: "Sales Development Rep", role: "sdr", roleId: "role-sdr", team: "SMB", location: "Bangalore, IN", timezone: "IST" },
  { name: "Lucas Müller", title: "Account Executive", role: "sales_rep", roleId: "role-rep", team: "Enterprise", location: "Berlin, DE", timezone: "CET" },
  { name: "Phạm Ngọc Vy", title: "Customer Success Lead", role: "support", roleId: "role-support", team: "Customer Success", location: "Ho Chi Minh City, VN", timezone: "ICT" },
  { name: "Emma Johnson", title: "Sales Operations Analyst", role: "manager", roleId: "role-manager", team: "Operations", location: "New York, US", timezone: "EST" },
];

const emailOf = (name: string) =>
  name
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .split(" ")
    .filter(Boolean)
    .join(".") + "@salesflow.io";

export const usersSeed: User[] = TEAM.map((m, i) => {
  const quota = [0, 900000, 750000, 520000, 520000, 180000, 180000, 680000, 0, 0][i]!;
  return {
    id: `u-${i + 1}`,
    ...m,
    email: emailOf(m.name),
    phone: `+1 (555) ${rng.int(100, 999)}-${rng.int(1000, 9999)}`,
    status: i === 6 ? "invited" : "active",
    avatarHue: (i * 37 + 250) % 360,
    quota,
    closedRevenue: quota ? Math.round(quota * (0.45 + rng.next() * 0.6)) : 0,
    dealsWon: quota ? rng.int(6, 34) : 0,
    lastActiveAt: daysAgo(rng.int(0, 3), rng.int(8, 18)),
    createdAt: daysAgo(rng.int(120, 900)),
    bio: `${m.title} focused on building long-term customer relationships and a predictable pipeline.`,
  };
});

/** The signed-in demo user. */
export const CURRENT_USER_ID = "u-1";
