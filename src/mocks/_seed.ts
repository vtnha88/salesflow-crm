/**
 * Deterministic helpers for generating realistic demo data.
 * A seeded PRNG keeps the dataset identical on every load, while dates
 * are generated relative to "today" so the demo always looks current.
 */
import { addDays, addHours, setHours, setMinutes, startOfDay, subDays } from "date-fns";

export function createRng(seed: number) {
  let s = seed >>> 0;
  const next = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    int: (min: number, max: number) => Math.floor(next() * (max - min + 1)) + min,
    pick: <T>(arr: readonly T[]): T => arr[Math.floor(next() * arr.length)]!,
    pickMany: <T>(arr: readonly T[], n: number): T[] => {
      const copy = [...arr];
      const out: T[] = [];
      while (out.length < n && copy.length) out.push(copy.splice(Math.floor(next() * copy.length), 1)[0]!);
      return out;
    },
    bool: (p = 0.5) => next() < p,
    round: (n: number, step: number) => Math.round(n / step) * step,
  };
}

export const TODAY = startOfDay(new Date());
export const daysAgo = (n: number, hour = 10, rng?: ReturnType<typeof createRng>) =>
  setMinutes(setHours(subDays(TODAY, n), hour), rng ? rng.pick([0, 15, 30, 45]) : 0).toISOString();
export const daysFromNow = (n: number, hour = 10) => setHours(addDays(TODAY, n), hour).toISOString();
export const atTime = (dayOffset: number, hour: number, minute = 0, durationH = 1) => {
  const start = setMinutes(setHours(addDays(TODAY, dayOffset), hour), minute);
  return { start: start.toISOString(), end: addHours(start, durationH).toISOString() };
};

export const slug = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ".")
    .replace(/(^\.|\.$)/g, "");

/** People names: Vietnamese and international. */
export const FIRST_NAMES = [
  "Minh", "Linh", "Huy", "Thảo", "Quang", "Ngọc", "Tuấn", "Phương", "Khoa", "Hà",
  "Olivia", "James", "Sophia", "Lucas", "Emma", "Noah", "Ava", "Liam", "Mia", "Ethan",
  "Hiroshi", "Yuki", "Priya", "Arjun", "Chloé", "Mateo", "Lena", "Daniel", "Sara", "Omar",
  "Trang", "Bảo", "Vy", "Nam", "Hương", "Isabella", "Elijah", "Hannah", "Kenji", "Amara",
];
export const LAST_NAMES = [
  "Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Võ", "Đặng", "Bùi", "Đỗ", "Vũ",
  "Smith", "Johnson", "Williams", "Brown", "Garcia", "Martinez", "Anderson", "Taylor", "Thomas", "Moore",
  "Tanaka", "Sato", "Patel", "Sharma", "Dubois", "Rossi", "Müller", "Kim", "Chen", "Haddad",
];
/** Vietnamese names are written family-name first. */
export const VN_LAST = new Set(["Nguyễn", "Trần", "Lê", "Phạm", "Hoàng", "Võ", "Đặng", "Bùi", "Đỗ", "Vũ"]);
const VN_FIRST = new Set(["Minh", "Linh", "Huy", "Thảo", "Quang", "Ngọc", "Tuấn", "Phương", "Khoa", "Hà", "Trang", "Bảo", "Vy", "Nam", "Hương"]);

export function personName(rng: ReturnType<typeof createRng>) {
  const vietnamese = rng.bool(0.4);
  if (vietnamese) {
    const first = rng.pick([...VN_FIRST]);
    const last = rng.pick([...VN_LAST]);
    const middle = rng.pick(["Văn", "Thị", "Đức", "Thanh", "Minh", "Hoài", "Gia"]);
    return { firstName: `${middle} ${first}`, lastName: last, full: `${last} ${middle} ${first}`, vn: true };
  }
  const intlFirst = FIRST_NAMES.filter((n) => !VN_FIRST.has(n));
  const intlLast = LAST_NAMES.filter((n) => !VN_LAST.has(n));
  const firstName = rng.pick(intlFirst);
  const lastName = rng.pick(intlLast);
  return { firstName, lastName, full: `${firstName} ${lastName}`, vn: false };
}

export const LOCATIONS = [
  { city: "Ho Chi Minh City", country: "Vietnam", phone: "+84 28" },
  { city: "Hanoi", country: "Vietnam", phone: "+84 24" },
  { city: "Da Nang", country: "Vietnam", phone: "+84 236" },
  { city: "Singapore", country: "Singapore", phone: "+65" },
  { city: "San Francisco", country: "United States", phone: "+1 415" },
  { city: "New York", country: "United States", phone: "+1 212" },
  { city: "Austin", country: "United States", phone: "+1 512" },
  { city: "London", country: "United Kingdom", phone: "+44 20" },
  { city: "Berlin", country: "Germany", phone: "+49 30" },
  { city: "Paris", country: "France", phone: "+33 1" },
  { city: "Tokyo", country: "Japan", phone: "+81 3" },
  { city: "Sydney", country: "Australia", phone: "+61 2" },
  { city: "Bangalore", country: "India", phone: "+91 80" },
  { city: "Toronto", country: "Canada", phone: "+1 416" },
] as const;

export function phone(rng: ReturnType<typeof createRng>, prefix: string) {
  return `${prefix} ${rng.int(200, 999)} ${rng.int(1000, 9999)}`;
}

export const INDUSTRIES = [
  "SaaS", "Fintech", "E-commerce", "Healthcare", "Logistics", "Manufacturing",
  "Education", "Real Estate", "Media", "Hospitality", "Energy", "Consulting",
] as const;

export const SOURCES = ["Website", "Referral", "LinkedIn", "Cold Call", "Event", "Paid Ads", "Partner"] as const;

export const TITLES = [
  "CEO", "CTO", "Head of Sales", "VP Marketing", "Operations Manager", "Procurement Lead",
  "Product Manager", "Founder", "Finance Director", "IT Manager", "Growth Lead", "Customer Success Manager",
];

export const TAG_POOL = ["Hot", "Enterprise", "Q4 Target", "Upsell", "Renewal", "VIP", "Inbound", "Partner", "APAC", "EMEA"];
