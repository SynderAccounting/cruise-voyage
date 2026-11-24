import { describe, expect, it } from "vitest";
import { loadState, saveState, STORAGE_KEY } from "./storage";
import type { Expense } from "../types";

function memoryStorage(initial: Record<string, string> = {}) {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    raw: (key: string) => data.get(key),
  };
}

const taxi: Expense = {
  id: "e6",
  date: "2027-06-17",
  what: "Taxi to Pompeii",
  paidBy: "dan",
  split: ["anna", "ben", "chloe", "dan"],
  amount: 4500,
  currency: "EUR",
};

describe("storage", () => {
  it("returns an empty state when nothing is saved", () => {
    expect(loadState(memoryStorage())).toEqual({});
  });

  it("saves and loads expenses", () => {
    const storage = memoryStorage();
    saveState({ expenses: [taxi] }, storage);
    expect(loadState(storage).expenses).toEqual([taxi]);
    expect(JSON.parse(storage.raw(STORAGE_KEY) ?? "")).toEqual({ expenses: [taxi] });
  });

  it("keeps fields it does not know about", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ somethingElse: 1 }) });
    saveState({ expenses: [] }, storage);
    expect(JSON.parse(storage.raw(STORAGE_KEY) ?? "")).toEqual({ somethingElse: 1, expenses: [] });
  });

  it("survives broken saved data", () => {
    expect(loadState(memoryStorage({ [STORAGE_KEY]: "{not json" }))).toEqual({});
    expect(loadState(memoryStorage({ [STORAGE_KEY]: "[1,2]" }))).toEqual({});
    expect(
      loadState(memoryStorage({ [STORAGE_KEY]: '{"expenses":"x"}' })).expenses,
    ).toBeUndefined();
  });

  it("does nothing without storage", () => {
    expect(loadState(undefined)).toEqual({});
    expect(() => saveState({ expenses: [] }, undefined)).not.toThrow();
  });
});
