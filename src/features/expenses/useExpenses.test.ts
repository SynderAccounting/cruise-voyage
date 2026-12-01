// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import type { Expense } from "../../types";
import { STORAGE_KEY } from "../../lib/storage";
import { useExpenses } from "./useExpenses";

const taxi: Expense = {
  id: "a",
  date: "2027-06-17",
  what: "Taxi",
  note: "Naples, return",
  paidBy: "dan",
  split: ["anna", "dan"],
  amount: 4500,
  currency: "EUR",
};
const spa: Expense = { ...taxi, id: "b", what: "Spa", note: undefined, amount: 12000 };

function saved(): Expense[] {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}").expenses;
}

beforeEach(() => localStorage.clear());
afterEach(cleanup);

describe("useExpenses", () => {
  it("update replaces the matching expense in place and saves the list (AC1, AC4)", () => {
    const { result } = renderHook(() => useExpenses([taxi, spa]));
    act(() => result.current.update({ ...taxi, amount: 6000 }));

    expect(result.current.expenses.map((e) => [e.id, e.amount])).toEqual([
      ["a", 6000],
      ["b", 12000],
    ]);
    expect(saved().map((e) => [e.id, e.amount])).toEqual([
      ["a", 6000],
      ["b", 12000],
    ]);
  });

  it("update with an unknown id does not append", () => {
    const { result } = renderHook(() => useExpenses([taxi]));
    act(() => result.current.update({ ...spa, id: "missing" }));

    expect(result.current.expenses).toEqual([taxi]);
  });

  it("remove drops the expense and saves the list (AC4)", () => {
    const { result } = renderHook(() => useExpenses([taxi, spa]));
    act(() => result.current.remove("a"));

    expect(result.current.expenses.map((e) => e.id)).toEqual(["b"]);
    expect(saved().map((e) => e.id)).toEqual(["b"]);
  });

  it("removing the last expense saves an empty list (AC4)", () => {
    const { result } = renderHook(() => useExpenses([taxi]));
    act(() => result.current.remove("a"));

    expect(result.current.expenses).toEqual([]);
    expect(saved()).toEqual([]);
  });
});
