import type { Cents, CurrencyCode, Expense, Rates } from "../types";

const SYMBOLS: Record<CurrencyCode, string> = { EUR: "€", USD: "$", GBP: "£" };
const MINUS = "−";

export function currencySymbol(code: CurrencyCode): string {
  return SYMBOLS[code] ?? `${code} `;
}

/** 72780 → "727.80", 123456 → "1,234.56", -500 → "−5.00". */
export function formatAmount(cents: Cents): string {
  const sign = cents < 0 ? MINUS : "";
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100).toLocaleString("en-GB");
  const fraction = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${fraction}`;
}

/** 72780, "EUR" → "€727.80"; -500, "EUR" → "−€5.00". */
export function formatMoney(cents: Cents, currency: CurrencyCode): string {
  const sign = cents < 0 ? MINUS : "";
  return `${sign}${currencySymbol(currency)}${formatAmount(Math.abs(cents))}`;
}

/** 9785 → "+97.85", -12988 → "−129.88", 0 → "0.00". Used for balances. */
export function formatSigned(cents: Cents): string {
  if (cents > 0) return `+${formatAmount(cents)}`;
  return formatAmount(cents);
}

/**
 * Parses what a person typed into an amount field: "12", "12.5", "12.50", "12,50", "1,234.50".
 * Returns cents, or null when the text is not a positive-or-zero amount with at most 2 decimals.
 */
export function parseAmount(text: string): Cents | null {
  let s = text.trim().replace(/\s/g, "");
  if (/^\d{1,3}(,\d{3})+(\.\d{1,2})?$/.test(s)) s = s.replace(/,/g, "");
  else s = s.replace(",", ".");
  const match = /^(\d+)(?:\.(\d{1,2}))?$/.exec(s);
  if (!match) return null;
  const whole = Number(match[1]);
  const fraction = Number((match[2] ?? "").padEnd(2, "0"));
  return whole * 100 + fraction;
}

/** Converts an amount to the base currency of `rates`, rounded to whole cents. */
export function toHome(amount: Cents, currency: CurrencyCode, rates: Rates): Cents {
  const rate = rates.rates[currency];
  if (rate === undefined) throw new Error(`No exchange rate for ${currency}`);
  return Math.round(amount * rate);
}

/** Sum of all expenses in the base currency of `rates`. */
export function totalInHome(expenses: Expense[], rates: Rates): Cents {
  return expenses.reduce((sum, e) => sum + toHome(e.amount, e.currency, rates), 0);
}
