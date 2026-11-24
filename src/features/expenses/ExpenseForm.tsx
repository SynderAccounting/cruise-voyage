import { useId, useState, type FormEvent } from "react";
import type { CurrencyCode, Expense, IsoDate, Traveller } from "../../types";
import { isIsoDate } from "../../lib/dates";
import { parseAmount } from "../../lib/money";

export type ExpenseDraft = Omit<Expense, "id">;

interface ExpenseFormProps {
  travellers: Traveller[];
  currencies: CurrencyCode[];
  homeCurrency: CurrencyCode;
  /** First and last day of the trip. */
  dateRange: [IsoDate, IsoDate];
  onSubmit: (draft: ExpenseDraft) => void;
  onCancel: () => void;
}

type Field = "what" | "date" | "amount" | "split";
type Errors = Partial<Record<Field, string>>;

export function ExpenseForm({
  travellers,
  currencies,
  homeCurrency,
  dateRange,
  onSubmit,
  onCancel,
}: ExpenseFormProps) {
  const id = useId();
  const [what, setWhat] = useState("");
  const [date, setDate] = useState<IsoDate>(dateRange[0]);
  const [amount, setAmount] = useState("");
  const [currency, setCurrency] = useState<CurrencyCode>(homeCurrency);
  const [paidBy, setPaidBy] = useState(travellers[0]?.id ?? "");
  const [split, setSplit] = useState<string[]>(travellers.map((t) => t.id));
  const [errors, setErrors] = useState<Errors>({});

  function toggleSplit(travellerId: string) {
    setSplit((prev) =>
      prev.includes(travellerId) ? prev.filter((x) => x !== travellerId) : [...prev, travellerId],
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const cents = parseAmount(amount);
    const found: Errors = {};
    if (!what.trim()) found.what = "Describe the expense.";
    if (!isIsoDate(date)) found.date = "Pick a date.";
    if (cents === null || cents <= 0) found.amount = "Enter an amount, for example 12.50.";
    if (split.length === 0) found.split = "Pick at least one person to share the cost.";
    setErrors(found);
    if (Object.keys(found).length > 0 || cents === null) return;

    onSubmit({
      date,
      what: what.trim(),
      paidBy,
      split: travellers.map((t) => t.id).filter((tid) => split.includes(tid)),
      amount: cents,
      currency,
    });
  }

  const fieldId = (name: string) => `${id}-${name}`;
  const errorProps = (name: Field) =>
    errors[name]
      ? { "aria-invalid": true, "aria-describedby": fieldId(`${name}-error`) }
      : undefined;
  const errorText = (name: Field) =>
    errors[name] ? (
      <p className="field-error" id={fieldId(`${name}-error`)}>
        {errors[name]}
      </p>
    ) : null;

  return (
    <form className="expense-form" onSubmit={handleSubmit} noValidate aria-label="Add expense">
      <div className="field wide">
        <label htmlFor={fieldId("what")}>What</label>
        <input
          id={fieldId("what")}
          value={what}
          onChange={(e) => setWhat(e.target.value)}
          placeholder="Dinner in Marseille"
          autoComplete="off"
          autoFocus
          {...errorProps("what")}
        />
        {errorText("what")}
      </div>
      <div className="field">
        <label htmlFor={fieldId("date")}>Date</label>
        <input
          id={fieldId("date")}
          type="date"
          value={date}
          min={dateRange[0]}
          max={dateRange[1]}
          onChange={(e) => setDate(e.target.value)}
          {...errorProps("date")}
        />
        {errorText("date")}
      </div>
      <div className="field">
        <label htmlFor={fieldId("amount")}>Amount</label>
        <div className="amount-row">
          <input
            id={fieldId("amount")}
            inputMode="decimal"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="0.00"
            autoComplete="off"
            {...errorProps("amount")}
          />
          <select
            aria-label="Currency"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            {currencies.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        {errorText("amount")}
      </div>
      <div className="field">
        <label htmlFor={fieldId("paid-by")}>Paid by</label>
        <select id={fieldId("paid-by")} value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {travellers.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>
      <fieldset className="field wide" {...errorProps("split")}>
        <legend>Split between</legend>
        <div className="split-options">
          {travellers.map((t) => (
            <label key={t.id} className="split-option">
              <input
                type="checkbox"
                checked={split.includes(t.id)}
                onChange={() => toggleSplit(t.id)}
              />
              {t.name}
            </label>
          ))}
        </div>
        {errorText("split")}
      </fieldset>
      <div className="form-actions wide">
        <button type="submit" className="btn primary">
          Add expense
        </button>
        <button type="button" className="btn" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
