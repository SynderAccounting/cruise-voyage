import { describe, expect, it } from "vitest";
import { computeBalances, splitEvenly } from "./split";
import { rates } from "../data";
import type { Expense } from "../types";

const expense = (over: Partial<Expense>): Expense => ({
  id: "x",
  date: "2027-06-12",
  what: "Test",
  paidBy: "anna",
  split: ["anna", "ben"],
  amount: 1000,
  currency: "EUR",
  ...over,
});

describe("splitEvenly", () => {
  it("splits an amount that divides exactly", () => {
    expect(splitEvenly(6400, 4)).toEqual([1600, 1600, 1600, 1600]);
    expect(splitEvenly(9600, 3)).toEqual([3200, 3200, 3200]);
  });

  it("gives the whole amount to a single person", () => {
    expect(splitEvenly(4500, 1)).toEqual([4500]);
  });

  it("returns nothing for nobody", () => {
    expect(splitEvenly(4500, 0)).toEqual([]);
  });
});

describe("computeBalances", () => {
  it("credits the payer and charges everyone in the split", () => {
    const balances = computeBalances(
      [expense({ paidBy: "anna", split: ["anna", "ben"], amount: 1000 })],
      ["anna", "ben", "chloe"],
      rates,
    );
    expect(balances).toEqual({ anna: 500, ben: -500, chloe: 0 });
  });

  it("converts foreign currency to EUR first", () => {
    const balances = computeBalances(
      [expense({ paidBy: "ben", split: ["anna", "ben"], amount: 12000, currency: "USD" })],
      ["anna", "ben"],
      rates,
    );
    expect(balances).toEqual({ anna: -5520, ben: 5520 });
  });

  it("lets a payer cover others without sharing the cost", () => {
    const balances = computeBalances(
      [expense({ paidBy: "chloe", split: ["anna", "ben"], amount: 2000 })],
      ["anna", "ben", "chloe"],
      rates,
    );
    expect(balances).toEqual({ anna: -1000, ben: -1000, chloe: 2000 });
  });
});
