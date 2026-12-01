import { useEffect, useId, useRef, useState, type FormEvent, type KeyboardEvent } from "react";
import type { CurrencyCode, Expense, IsoDate, Traveller } from "../../types";
import { isIsoDate } from "../../lib/dates";
import { formatAmount, parseAmount } from "../../lib/money";

export type ExpenseDraft = Omit<Expense, "id">;

interface ExpenseFormProps {
  travellers: Traveller[];
  currencies: CurrencyCode[];
  homeCurrency: CurrencyCode;
  /** First and last day of the trip. */
  dateRange: [IsoDate, IsoDate];
  onSubmit: (draft: ExpenseDraft) => void;
  onCancel: () => void;
  /** The expense to edit. Without it the form adds a new one. */
  initial?: Expense;
  /** Shown as a Delete button, with a confirmation, when editing. */
  onDelete?: () => void;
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
  initial,
  onDelete,
}: ExpenseFormProps) {
  const id = useId();
  const editing = initial !== undefined;
  const [what, setWhat] = useState(initial?.what ?? "");
  const [date, setDate] = useState<IsoDate>(initial?.date ?? dateRange[0]);
  const [amount, setAmount] = useState(initial ? formatAmount(initial.amount) : "");
  const [currency, setCurrency] = useState<CurrencyCode>(initial?.currency ?? homeCurrency);
  const [paidBy, setPaidBy] = useState(initial?.paidBy ?? travellers[0]?.id ?? "");
  const [split, setSplit] = useState<string[]>(initial?.split ?? travellers.map((t) => t.id));
  const [errors, setErrors] = useState<Errors>({});
  const [confirming, setConfirming] = useState(false);
  const deleteRef = useRef<HTMLButtonElement>(null);
  const keepRef = useRef<HTMLButtonElement>(null);
  const askedToDelete = useRef(false);

  useEffect(() => {
    if (confirming) {
      askedToDelete.current = true;
      keepRef.current?.focus();
    } else if (askedToDelete.current) {
      askedToDelete.current = false;
      deleteRef.current?.focus();
    }
  }, [confirming]);

  function handleConfirmKey(event: KeyboardEvent) {
    if (event.key !== "Escape") return;
    event.preventDefault();
    setConfirming(false);
  }

  function toggleSplit(travellerId: string) {
    setSplit((prev) =>
      prev.includes(travellerId) ? prev.filter((x) => x !== travellerId) : [...prev, travellerId],
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (confirming) return;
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
      ...(initial?.note !== undefined ? { note: initial.note } : {}),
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
    <form
      className="expense-form"
      onSubmit={handleSubmit}
      noValidate
      aria-label={editing ? "Edit expense" : "Add expense"}
    >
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
      {confirming ? (
        <div
          className="confirm-delete wide"
          role="group"
          aria-labelledby={fieldId("confirm")}
          onKeyDown={handleConfirmKey}
        >
          <p id={fieldId("confirm")}>Delete this expense?</p>
          <button type="button" className="btn danger-strong" onClick={onDelete}>
            Yes, delete
          </button>
          <button type="button" className="btn" ref={keepRef} onClick={() => setConfirming(false)}>
            Keep
          </button>
        </div>
      ) : (
        <div className="form-actions wide">
          <button type="submit" className="btn primary">
            {editing ? "Save" : "Add expense"}
          </button>
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
          {editing && onDelete ? (
            <button
              type="button"
              className="btn danger"
              ref={deleteRef}
              onClick={() => setConfirming(true)}
            >
              Delete
            </button>
          ) : null}
        </div>
      )}
    </form>
  );
}
