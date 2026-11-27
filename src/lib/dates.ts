import type { IsoDate, LocalTime } from "../types";

const DAY_MS = 24 * 60 * 60 * 1000;
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false;
  return !Number.isNaN(parseDate(value).getTime());
}

/** Turns "2027-06-12" into a Date for that calendar day. */
export function parseDate(iso: IsoDate): Date {
  return new Date(iso);
}

/** Calendar date of a Date in the computer's time zone. */
export function toIsoDate(date: Date): IsoDate {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** "2027-06-12" → "Sat 12 Jun". */
export function formatDay(iso: IsoDate): string {
  return parseDate(iso).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

/** "2027-06-12" → "12 Jun". */
export function formatShort(iso: IsoDate): string {
  return parseDate(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

/** "2027-06-12", "2027-06-19" → "12–19 Jun 2027"; across months "30 Jun – 2 Jul 2027". */
export function formatRange(start: IsoDate, end: IsoDate): string {
  const a = parseDate(start);
  const b = parseDate(end);
  const month = (d: Date) => d.toLocaleDateString("en-GB", { month: "short" });
  if (a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth()) {
    return `${a.getDate()}–${b.getDate()} ${month(b)} ${b.getFullYear()}`;
  }
  if (a.getFullYear() === b.getFullYear()) {
    return `${a.getDate()} ${month(a)} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
  }
  return `${a.getDate()} ${month(a)} ${a.getFullYear()} – ${b.getDate()} ${month(b)} ${b.getFullYear()}`;
}

/** Whole days from `from` to `to`; negative when `to` is earlier. */
export function daysBetween(from: IsoDate, to: IsoDate): number {
  return Math.round((parseDate(to).getTime() - parseDate(from).getTime()) / DAY_MS);
}

/** Hours between two local date-times, e.g. a departure and the next arrival. */
export function hoursBetween(
  fromDate: IsoDate,
  fromTime: LocalTime,
  toDate: IsoDate,
  toTime: LocalTime,
): number {
  const minutes = (t: LocalTime) => {
    const [h = 0, m = 0] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const total = daysBetween(fromDate, toDate) * 24 * 60 + minutes(toTime) - minutes(fromTime);
  return total / 60;
}

/**
 * Today's date. `?today=YYYY-MM-DD` in the page address replaces it, so reviewers can check
 * anything that depends on the date without changing the computer's clock.
 */
export function resolveToday(search: string, now: Date = new Date()): IsoDate {
  const override = new URLSearchParams(search).get("today");
  if (override && isIsoDate(override)) return override;
  return toIsoDate(now);
}

/** "2027-06-30", 1 → "2027-07-01". Works on the calendar date only, in any time zone. */
export function addDays(iso: IsoDate, days: number): IsoDate {
  const [y = 0, m = 1, d = 1] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${date.getUTCFullYear()}-${month}-${day}`;
}

/** "2027-06-14" → "20270614", an iCalendar DATE. */
export function toIcsDate(iso: IsoDate): string {
  return iso.replaceAll("-", "");
}

/** "08:00" → "080000", an iCalendar local TIME. */
export function toIcsTime(time: LocalTime): string {
  const [h = 0, m = 0] = time.split(":").map(Number);
  return `${String(h).padStart(2, "0")}${String(m).padStart(2, "0")}00`;
}

/** A moment as an iCalendar UTC DATE-TIME, e.g. "20261127T090503Z". */
export function toIcsTimestamp(date: Date): string {
  return date
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");
}
