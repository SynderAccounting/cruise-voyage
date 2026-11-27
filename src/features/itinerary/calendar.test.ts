import { describe, expect, it } from "vitest";
import { sampleTrip } from "../../data";
import type { Trip } from "../../types";
import { buildIcs, calendarFileName, escapeText, foldLine } from "./calendar";

const now = new Date("2026-11-27T09:00:00Z");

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

const expectedLines = [
  "BEGIN:VCALENDAR",
  "VERSION:2.0",
  "PRODID:-//Voyage//Itinerary//EN",
  "CALSCALE:GREGORIAN",
  "METHOD:PUBLISH",
  "X-WR-CALNAME:Western Mediterranean",
  ...euTimezone("Europe/Madrid"),
  ...euTimezone("Europe/Paris"),
  ...euTimezone("Europe/Rome"),
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270612@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;TZID=Europe/Madrid:20270612T110000",
  "DTEND;TZID=Europe/Madrid:20270612T170000",
  "SUMMARY:Barcelona",
  "LOCATION:Barcelona\\, Spain",
  "DESCRIPTION:Embarkation",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270613@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;VALUE=DATE:20270613",
  "DTEND;VALUE=DATE:20270614",
  "SUMMARY:At sea",
  "DESCRIPTION:Gala dinner · dress code formal",
  "TRANSP:TRANSPARENT",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270614@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;TZID=Europe/Paris:20270614T080000",
  "DTEND;TZID=Europe/Paris:20270614T180000",
  "SUMMARY:Marseille",
  "LOCATION:Marseille\\, France",
  "DESCRIPTION:Calanques boat tour 09:30",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270615@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;TZID=Europe/Rome:20270615T070000",
  "DTEND;TZID=Europe/Rome:20270615T170000",
  "SUMMARY:Genoa",
  "LOCATION:Genoa\\, Italy",
  "DESCRIPTION:Old town walk · aquarium",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270616@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;TZID=Europe/Rome:20270616T070000",
  "DTEND;TZID=Europe/Rome:20270616T190000",
  "SUMMARY:Civitavecchia (Rome)",
  "LOCATION:Civitavecchia (Rome)\\, Italy",
  "DESCRIPTION:Colosseum tickets 11:15",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270617@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;TZID=Europe/Rome:20270617T080000",
  "DTEND;TZID=Europe/Rome:20270617T180000",
  "SUMMARY:Naples",
  "LOCATION:Naples\\, Italy",
  "DESCRIPTION:Pompeii by taxi",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270618@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;VALUE=DATE:20270618",
  "DTEND;VALUE=DATE:20270619",
  "SUMMARY:At sea",
  "DESCRIPTION:Spa day · pack bags tonight",
  "TRANSP:TRANSPARENT",
  "END:VEVENT",
  "BEGIN:VEVENT",
  "UID:western-med-2027-20270619@voyage",
  "DTSTAMP:20261127T090000Z",
  "DTSTART;VALUE=DATE:20270619",
  "DTEND;VALUE=DATE:20270620",
  "SUMMARY:Barcelona",
  "LOCATION:Barcelona\\, Spain",
  "DESCRIPTION:Disembark by 09:00",
  "TRANSP:TRANSPARENT",
  "END:VEVENT",
  "END:VCALENDAR",
];

function octets(text: string): number {
  return new TextEncoder().encode(text).length;
}

function events(text: string): string[] {
  return text.split("BEGIN:VEVENT").slice(1);
}

describe("buildIcs", () => {
  // AC 4: a unit test checks the generated file for the sample trip.
  it("writes the calendar file for the sample trip", () => {
    expect(buildIcs(sampleTrip, now)).toBe(expectedLines.join("\r\n") + "\r\n");
  });

  // AC 1: CRLF line ends.
  it("ends every line with CRLF", () => {
    const text = buildIcs(sampleTrip, now);
    expect(text.endsWith("\r\n")).toBe(true);
    for (const line of text.split("\r\n")) {
      expect(line).not.toMatch(/[\r\n]/);
    }
  });

  // AC 1: lines folded at 75 octets.
  it("keeps every line within 75 octets", () => {
    const longTrip: Trip = {
      ...sampleTrip,
      days: sampleTrip.days.map((day) => ({ ...day, note: `${day.note ?? ""} · `.repeat(12) })),
    };
    for (const line of buildIcs(longTrip, now).split("\r\n")) {
      expect(octets(line)).toBeLessThanOrEqual(75);
    }
  });

  // AC 1: a UID and DTSTAMP per event.
  it("gives every event one UID and one DTSTAMP", () => {
    const list = events(buildIcs(sampleTrip, now));
    expect(list).toHaveLength(sampleTrip.days.length);
    const uids = list.map((event) => {
      expect(event.match(/^UID:/gm)).toHaveLength(1);
      expect(event.match(/^DTSTAMP:20261127T090000Z$/gm)).toHaveLength(1);
      return /^UID:(.*)$/m.exec(event)?.[1];
    });
    expect(new Set(uids).size).toBe(uids.length);
  });

  // AC 2: port events carry the port's time zone.
  it("puts the port's time zone on timed events", () => {
    const text = buildIcs(sampleTrip, now);
    const list = events(text);
    sampleTrip.days.forEach((day, i) => {
      const event = list[i] ?? "";
      if (!day.port || !day.depart) {
        expect(event).not.toContain("TZID=");
        return;
      }
      expect(event).toMatch(new RegExp(`^DTSTART;TZID=${day.port.tz}:`, "m"));
      expect(event).toMatch(new RegExp(`^DTEND;TZID=${day.port.tz}:`, "m"));
      expect(text).toContain(`BEGIN:VTIMEZONE\r\nTZID:${day.port.tz}\r\n`);
    });
  });

  // AC 2: the issue's check, Marseille 08:00–18:00 Paris time.
  it("shows Marseille from 08:00 to 18:00 Paris time", () => {
    const text = buildIcs(sampleTrip, now);
    expect(text).toContain("DTSTART;TZID=Europe/Paris:20270614T080000\r\n");
    expect(text).toContain("DTEND;TZID=Europe/Paris:20270614T180000\r\n");
  });

  it("makes sea days and the disembark day all-day events", () => {
    const list = events(buildIcs(sampleTrip, now));
    for (const i of [1, 6, 7]) {
      const date = sampleTrip.days[i]?.date.replaceAll("-", "");
      expect(list[i]).toContain(`DTSTART;VALUE=DATE:${date}\r\n`);
    }
    expect(list[7]).toContain("DTEND;VALUE=DATE:20270620\r\n");
  });

  it("refuses a time zone it has no rules for", () => {
    const [first, ...rest] = sampleTrip.days;
    if (!first?.port) throw new Error("sample trip starts in a port");
    const trip: Trip = {
      ...sampleTrip,
      days: [{ ...first, port: { ...first.port, tz: "Mars/Olympus" } }, ...rest],
    };
    expect(() => buildIcs(trip, now)).toThrow('No time zone data for "Mars/Olympus"');
  });
});

describe("foldLine", () => {
  it("leaves a short line alone", () => {
    const line = "x".repeat(75);
    expect(foldLine(line)).toBe(line);
  });

  it("folds a long line at 75 octets", () => {
    const line = "DESCRIPTION:" + "a".repeat(200);
    const parts = foldLine(line).split("\r\n");
    expect(parts.length).toBeGreaterThan(1);
    expect(parts[0]).toHaveLength(75);
    parts.forEach((part, i) => {
      expect(octets(part)).toBeLessThanOrEqual(75);
      if (i > 0) expect(part.startsWith(" ")).toBe(true);
    });
    expect(foldLine(line).replace(/\r\n /g, "")).toBe(line);
  });

  it("never splits a multi-byte character", () => {
    const line = "DESCRIPTION:" + "·→".repeat(60);
    const folded = foldLine(line);
    for (const part of folded.split("\r\n")) {
      expect(octets(part)).toBeLessThanOrEqual(75);
    }
    expect(folded.replace(/\r\n /g, "")).toBe(line);
  });
});

describe("escapeText", () => {
  it("escapes commas, semicolons, backslashes and line breaks", () => {
    expect(escapeText("a,b;c\\d\ne\r\nf")).toBe("a\\,b\\;c\\\\d\\ne\\nf");
  });
});

describe("calendarFileName", () => {
  it("names the file after the trip", () => {
    expect(calendarFileName(sampleTrip)).toBe("western-mediterranean.ics");
  });
});
