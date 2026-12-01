import { useCallback, useState } from "react";
import type { Expense } from "../../types";
import { loadState, saveState } from "../../lib/storage";

export interface ExpensesState {
  expenses: Expense[];
  add: (expense: Expense) => void;
  /** Replaces the expense with the same id. */
  update: (expense: Expense) => void;
  remove: (id: string) => void;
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

  const update = useCallback(
    (expense: Expense) => {
      const next = expenses.map((e) => (e.id === expense.id ? expense : e));
      setExpenses(next);
      saveState({ expenses: next });
    },
    [expenses],
  );

  const remove = useCallback(
    (id: string) => {
      const next = expenses.filter((e) => e.id !== id);
      setExpenses(next);
      saveState({ expenses: next });
    },
    [expenses],
  );

  return { expenses, add, update, remove };
}

export function newExpenseId(): string {
  return globalThis.crypto?.randomUUID?.() ?? `e-${Date.now().toString(36)}`;
}
