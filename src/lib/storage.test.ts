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

// AC5: the theme choice survives a reload
describe("storage: theme", () => {
  it("saves and loads the theme", () => {
    const storage = memoryStorage();
    saveState({ theme: "dark" }, storage);
    expect(loadState(storage).theme).toBe("dark");
  });

  it("keeps expenses and theme when they are saved separately", () => {
    const storage = memoryStorage();
    saveState({ expenses: [taxi] }, storage);
    saveState({ theme: "light" }, storage);
    saveState({ expenses: [taxi, taxi] }, storage);
    const state = loadState(storage);
    expect(state.theme).toBe("light");
    expect(state.expenses).toEqual([taxi, taxi]);
  });

  it("ignores an unknown theme", () => {
    for (const theme of ["blue", 1]) {
      const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ theme }) });
      expect(loadState(storage).theme).toBeUndefined();
    }
  });

  it("loads old saved data without a theme", () => {
    const storage = memoryStorage({ [STORAGE_KEY]: JSON.stringify({ expenses: [taxi] }) });
    const state = loadState(storage);
    expect(state.theme).toBeUndefined();
    expect(state.expenses).toEqual([taxi]);
  });
});
