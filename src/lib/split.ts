import type { Cents, Expense, Rates } from "../types";
import { toHome } from "./money";

/** Splits an amount in cents into `count` equal shares. */
export function splitEvenly(amount: Cents, count: number): Cents[] {
  if (count <= 0) return [];
  const share = Math.round(amount / count);
  return Array.from({ length: count }, () => share);
}

/**
 * Balance of each traveller in the base currency of `rates`.
 * Positive: the others owe this person. Negative: this person owes the others.
 */
export function computeBalances(
  expenses: Expense[],
  travellerIds: string[],
  rates: Rates,
): Record<string, Cents> {
  const balances: Record<string, Cents> = Object.fromEntries(travellerIds.map((id) => [id, 0]));
  for (const expense of expenses) {
    const value = toHome(expense.amount, expense.currency, rates);
    balances[expense.paidBy] = (balances[expense.paidBy] ?? 0) + value;
    const shares = splitEvenly(value, expense.split.length);
    expense.split.forEach((id, i) => {
      balances[id] = (balances[id] ?? 0) - (shares[i] ?? 0);
    });
  }
  return balances;
}
