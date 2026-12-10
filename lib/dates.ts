export const COMPANY_TIME_ZONE = "Asia/Kolkata";

const DATE_ONLY_RE = /^\d{4}-\d{2}-\d{2}$/;
const MONTH_RE = /^\d{4}-(0[1-9]|1[0-2])$/;

/** Today's date in the company timezone, as YYYY-MM-DD. */
export function todayISO(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: COMPANY_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

/** Current local time in the company timezone, as HH:mm (24h). */
export function currentTimeHM(): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: COMPANY_TIME_ZONE,
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date());
}

export function isISODate(value: unknown): value is string {
  if (typeof value !== "string" || !DATE_ONLY_RE.test(value)) return false;
  const date = isoToUTCDate(value);
  return dateToISO(date) === value;
}

export function isMonthISO(value: unknown): value is string {
  return typeof value === "string" && MONTH_RE.test(value);
}

/** Parse a YYYY-MM-DD string into a UTC-midnight Date (safe for SQLite date keys). */
export function isoToUTCDate(iso: string): Date {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

/** Format a UTC date key as YYYY-MM-DD. */
export function dateToISO(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function addDaysISO(iso: string, days: number): string {
  const date = isoToUTCDate(iso);
  date.setUTCDate(date.getUTCDate() + days);
  return dateToISO(date);
}

export function daysInclusive(startISO: string, endISO: string): number {
  const start = isoToUTCDate(startISO).getTime();
  const end = isoToUTCDate(endISO).getTime();
  if (Number.isNaN(start) || Number.isNaN(end) || end < start) return 0;
  return Math.floor((end - start) / 86_400_000) + 1;
}

export function eachDateISO(startISO: string, endISO: string): string[] {
  const dates: string[] = [];
  let cursor = startISO;
  let guard = 0;
  while (cursor <= endISO && guard < 366) {
    dates.push(cursor);
    cursor = addDaysISO(cursor, 1);
    guard += 1;
  }
  return dates;
}

export function formatDate(
  value: Date | string,
  options: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" },
): string {
  const iso = typeof value === "string" ? value : dateToISO(value);
  return new Intl.DateTimeFormat("en-GB", { ...options, timeZone: "UTC" }).format(isoToUTCDate(iso));
}

export function formatDateLong(value: Date | string): string {
  return formatDate(value, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
}

export function formatShortDate(value: Date | string): string {
  return formatDate(value, { day: "2-digit", month: "short" });
}

export function formatDateTime(value: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    timeZone: COMPANY_TIME_ZONE,
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(value);
}

export function currentMonthISO(): string {
  return todayISO().slice(0, 7);
}

export function monthBounds(month: string): { startISO: string; endISO: string } {
  const [year, monthNum] = month.split("-").map(Number);
  const lastDay = new Date(Date.UTC(year, monthNum, 0)).getUTCDate();
  return { startISO: `${month}-01`, endISO: `${month}-${String(lastDay).padStart(2, "0")}` };
}

export function formatMonth(month: string): string {
  return new Intl.DateTimeFormat("en-GB", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(isoToUTCDate(`${month}-01`));
}

export function monthOptions(count = 6): { value: string; label: string }[] {
  const now = currentMonthISO();
  const [year, monthNum] = now.split("-").map(Number);
  const options: { value: string; label: string }[] = [];
  for (let i = 0; i < count; i += 1) {
    const date = new Date(Date.UTC(year, monthNum - 1 - i, 1));
    const value = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    options.push({ value, label: formatMonth(value) });
  }
  return options;
}

export function isSunday(iso: string): boolean {
  return isoToUTCDate(iso).getUTCDay() === 0;
}

export function dayLabel(iso: string): string {
  if (iso === todayISO()) return "Today";
  return formatDate(iso, { weekday: "short", day: "numeric", month: "short" });
}
