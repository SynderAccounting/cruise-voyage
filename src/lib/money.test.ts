import { describe, expect, it } from "vitest";
import { formatAmount, formatMoney, formatSigned, parseAmount, toHome, totalInHome } from "./money";
import { rates, sampleTrip } from "../data";

describe("formatAmount", () => {
  it("formats cents with two decimals and thousands separators", () => {
    expect(formatAmount(72780)).toBe("727.80");
    expect(formatAmount(123456)).toBe("1,234.56");
    expect(formatAmount(5)).toBe("0.05");
    expect(formatAmount(0)).toBe("0.00");
    expect(formatAmount(-500)).toBe("−5.00");
  });
});

describe("formatMoney", () => {
  it("puts the currency symbol before the amount", () => {
    expect(formatMoney(72780, "EUR")).toBe("€727.80");
    expect(formatMoney(12000, "USD")).toBe("$120.00");
    expect(formatMoney(999, "GBP")).toBe("£9.99");
    expect(formatMoney(-500, "EUR")).toBe("−€5.00");
  });
});

describe("formatSigned", () => {
  it("marks positive balances with a plus", () => {
    expect(formatSigned(9785)).toBe("+97.85");
    expect(formatSigned(-12988)).toBe("−129.88");
    expect(formatSigned(0)).toBe("0.00");
  });
});

describe("parseAmount", () => {
  it.each([
    ["12", 1200],
    ["12.5", 1250],
    ["12.50", 1250],
    ["12,50", 1250],
    [" 7.05 ", 705],
    ["1,234.50", 123450],
    ["0", 0],
  ])("parses %j as %i cents", (text, cents) => {
    expect(parseAmount(text)).toBe(cents);
  });

  it.each(["", "abc", "-5", "1.234", "12.", "1e3"])("refuses %j", (text) => {
    expect(parseAmount(text)).toBeNull();
  });
});

describe("toHome", () => {
  it("converts with the fixed rates", () => {
    expect(toHome(12000, "USD", rates)).toBe(11040);
    expect(toHome(10000, "GBP", rates)).toBe(11700);
    expect(toHome(6400, "EUR", rates)).toBe(6400);
  });

  it("refuses an unknown currency", () => {
    expect(() => toHome(100, "JPY", rates)).toThrow(/JPY/);
  });
});

describe("totalInHome", () => {
  it("adds up the sample trip in EUR", () => {
    expect(totalInHome(sampleTrip.expenses, rates)).toBe(72780);
  });
});
