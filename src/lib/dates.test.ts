import { describe, expect, it } from "vitest";
import {
  addDays,
  daysBetween,
  formatDay,
  formatRange,
  formatShort,
  hoursBetween,
  isIsoDate,
  resolveToday,
  toIcsDate,
  toIcsTime,
  toIcsTimestamp,
  toIsoDate,
} from "./dates";

describe("formatting", () => {
  it("formats a day of the trip", () => {
    expect(formatDay("2027-06-12")).toBe("Sat 12 Jun");
    expect(formatDay("2027-06-19")).toBe("Sat 19 Jun");
    expect(formatShort("2027-06-14")).toBe("14 Jun");
  });

  it("formats a date range", () => {
    expect(formatRange("2027-06-12", "2027-06-19")).toBe("12–19 Jun 2027");
    expect(formatRange("2027-06-30", "2027-07-02")).toBe("30 Jun – 2 Jul 2027");
    expect(formatRange("2027-12-30", "2028-01-02")).toBe("30 Dec 2027 – 2 Jan 2028");
  });
});

describe("daysBetween", () => {
  it("counts whole days", () => {
    expect(daysBetween("2026-11-24", "2027-06-12")).toBe(200);
    expect(daysBetween("2027-06-12", "2027-06-12")).toBe(0);
    expect(daysBetween("2027-06-14", "2027-06-12")).toBe(-2);
  });
});

describe("hoursBetween", () => {
  it("measures a leg from departure to the next arrival", () => {
    expect(hoursBetween("2027-06-17", "18:00", "2027-06-19", "06:00")).toBe(36);
    expect(hoursBetween("2027-06-15", "17:00", "2027-06-16", "07:00")).toBe(14);
  });
});

describe("today", () => {
  it("uses the computer's date", () => {
    expect(toIsoDate(new Date(2026, 10, 24, 23, 30))).toBe("2026-11-24");
    expect(resolveToday("", new Date(2026, 10, 24, 9, 0))).toBe("2026-11-24");
  });

  it("can be replaced with ?today=", () => {
    expect(resolveToday("?today=2027-06-11", new Date(2026, 10, 24))).toBe("2027-06-11");
  });

  it("ignores a broken ?today=", () => {
    expect(resolveToday("?today=next-week", new Date(2026, 10, 24))).toBe("2026-11-24");
    expect(resolveToday("?today=2027-13-45", new Date(2026, 10, 24))).toBe("2026-11-24");
  });

  it("recognises calendar dates", () => {
    expect(isIsoDate("2027-06-12")).toBe(true);
    expect(isIsoDate("2027-6-12")).toBe(false);
    expect(isIsoDate("2027-06-12T00:00")).toBe(false);
  });
});

describe("addDays", () => {
  it("moves a calendar date by whole days", () => {
    expect(addDays("2027-06-13", 1)).toBe("2027-06-14");
    expect(addDays("2027-06-30", 1)).toBe("2027-07-01");
    expect(addDays("2027-12-31", 1)).toBe("2028-01-01");
    expect(addDays("2027-03-01", -1)).toBe("2027-02-28");
  });
});

describe("iCalendar values", () => {
  it("writes a calendar date", () => {
    expect(toIcsDate("2027-06-14")).toBe("20270614");
  });

  it("writes a local time", () => {
    expect(toIcsTime("08:00")).toBe("080000");
    expect(toIcsTime("8:05")).toBe("080500");
  });

  it("writes a UTC time stamp", () => {
    expect(toIcsTimestamp(new Date("2026-11-27T09:05:03Z"))).toBe("20261127T090503Z");
  });
});
