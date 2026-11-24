import { useCallback, useState } from "react";
import type { Expense } from "../../types";
import { loadState, saveState } from "../../lib/storage";

export interface ExpensesState {
  expenses: Expense[];
  add: (expense: Expense) => void;
}

/** Expenses of the trip: saved ones if there are any, otherwise the sample from trip.json. */
export function useExpenses(sample: Expense[]): ExpensesState {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadState().expenses ?? sample);

  const add = useCallback(
    (expense: Expense) => {
      const next = [...expenses, expense];
      setExpenses(next);
      saveState({ expenses: next });
    },
    [expenses],
  );

  return { expenses, add };
}

export function newExpenseId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `e-${Date.now().toString(36)}`;
}
