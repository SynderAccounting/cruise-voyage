import type { Day, Trip } from "../../types";
import { addDays, toIcsDate, toIcsTime, toIcsTimestamp } from "../../lib/dates";
import { portLabel } from "./route";

const PRODID = "-//Voyage//Itinerary//EN";
const MAX_OCTETS = 75;

/** Central European rules (CET/CEST), shared by Spain, France and Italy. */
function euTimezone(tzid: string): string[] {
  return [
    "BEGIN:VTIMEZONE",
    `TZID:${tzid}`,
    "BEGIN:DAYLIGHT",
    "TZOFFSETFROM:+0100",
    "TZOFFSETTO:+0200",
    "TZNAME:CEST",
    "DTSTART:19700329T020000",
    "RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU",
    "END:DAYLIGHT",
    "BEGIN:STANDARD",
    "TZOFFSETFROM:+0200",
    "TZOFFSETTO:+0100",
    "TZNAME:CET",
    "DTSTART:19701025T030000",
    "RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU",
    "END:STANDARD",
    "END:VTIMEZONE",
  ];
}

const VTIMEZONES: Record<string, string[]> = {
  "Europe/Madrid": euTimezone("Europe/Madrid"),
  "Europe/Paris": euTimezone("Europe/Paris"),
  "Europe/Rome": euTimezone("Europe/Rome"),
};

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

/** Escapes a TEXT value: backslash, semicolon, comma and line breaks. */
export function escapeText(value: string): string {
  return value
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");
}

/** Folds a content line into lines of at most 75 octets, never inside a character. */
export function foldLine(line: string): string {
  const encoder = new TextEncoder();
  const parts: string[] = [];
  let current = "";
  let size = 0;
  for (const char of line) {
    const charSize = encoder.encode(char).length;
    if (size + charSize > MAX_OCTETS) {
      parts.push(current);
      current = " ";
      size = 1;
    }
    current += char;
    size += charSize;
  }
  parts.push(current);
  return parts.join("\r\n");
}

/** "Western Mediterranean" → "western-mediterranean.ics". */
export function calendarFileName(trip: Trip): string {
  const slug = trip.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return `${slug || "itinerary"}.ics`;
}

interface TimedSpan {
  tz: string;
  start: string;
  end: string;
}

/** Start and end in the port's local time, or null for an all-day event. */
function timedSpan(trip: Trip, day: Day): TimedSpan | null {
  if (!day.port || !day.depart) return null;
  const start = day.arrive ?? trip.embarkation.checkIn;
  return { tz: day.port.tz, start, end: day.depart };
}

function dayEvent(trip: Trip, day: Day, stamp: string): string[] {
  const date = toIcsDate(day.date);
  const span = timedSpan(trip, day);
  const lines = ["BEGIN:VEVENT", `UID:${trip.id}-${date}@voyage`, `DTSTAMP:${stamp}`];
  if (span) {
    lines.push(
      `DTSTART;TZID=${span.tz}:${date}T${toIcsTime(span.start)}`,
      `DTEND;TZID=${span.tz}:${date}T${toIcsTime(span.end)}`,
    );
  } else {
    lines.push(`DTSTART;VALUE=DATE:${date}`, `DTEND;VALUE=DATE:${toIcsDate(addDays(day.date, 1))}`);
  }
  lines.push(`SUMMARY:${escapeText(day.port ? portLabel(day.port) : "At sea")}`);
  if (day.port) {
    lines.push(
      `LOCATION:${escapeText(`${portLabel(day.port)}, ${countryName(day.port.country)}`)}`,
    );
  }
  if (day.note) lines.push(`DESCRIPTION:${escapeText(day.note)}`);
  if (!span) lines.push("TRANSP:TRANSPARENT");
  lines.push("END:VEVENT");
  return lines;
}

/** The itinerary as an iCalendar (RFC 5545) file: one event per day of the trip. */
export function buildIcs(trip: Trip, now: Date): string {
  const stamp = toIcsTimestamp(now);
  const zones = [...new Set(trip.days.flatMap((day) => timedSpan(trip, day)?.tz ?? []))].flatMap(
    (tz) => {
      const block = VTIMEZONES[tz];
      if (!block) throw new Error(`No time zone data for "${tz}"`);
      return block;
    },
  );
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:${PRODID}`,
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    `X-WR-CALNAME:${escapeText(trip.name)}`,
    ...zones,
    ...trip.days.flatMap((day) => dayEvent(trip, day, stamp)),
    "END:VCALENDAR",
  ];
  return lines.map(foldLine).join("\r\n") + "\r\n";
}
