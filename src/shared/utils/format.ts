import { format, formatDistanceToNowStrict, isToday, isYesterday, parseISO } from "date-fns";
import { APP_CONFIG } from "@/shared/constants/app";

const toDate = (d: string | Date) => (typeof d === "string" ? parseISO(d) : d);

export function formatCurrency(value: number, opts: { compact?: boolean; currency?: string; decimals?: number } = {}) {
  const { compact = false, currency = APP_CONFIG.currency, decimals } = opts;
  return new Intl.NumberFormat(APP_CONFIG.locale, {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: decimals ?? (compact ? 1 : 0),
    minimumFractionDigits: decimals ?? 0,
  }).format(value);
}

export function formatNumber(value: number, compact = false) {
  return new Intl.NumberFormat(APP_CONFIG.locale, {
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 0,
  }).format(value);
}

export function formatPercent(value: number, decimals = 1) {
  return `${value.toFixed(decimals)}%`;
}

export function formatDate(d: string | Date, pattern = "MMM d, yyyy") {
  return format(toDate(d), pattern);
}

export function formatDateTime(d: string | Date) {
  return format(toDate(d), "MMM d, yyyy · h:mm a");
}

export function formatTime(d: string | Date) {
  return format(toDate(d), "h:mm a");
}

export function formatRelative(d: string | Date) {
  const date = toDate(d);
  if (isToday(date)) return `Today, ${format(date, "h:mm a")}`;
  if (isYesterday(date)) return `Yesterday, ${format(date, "h:mm a")}`;
  return formatDistanceToNowStrict(date, { addSuffix: true });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

export function titleCase(s: string) {
  return s.replace(/[-_]/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}
