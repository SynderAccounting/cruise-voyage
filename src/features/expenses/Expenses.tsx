import { useEffect, useRef, useState } from "react";
import type { Rates, Trip } from "../../types";
import { formatMoney } from "../../lib/money";
import type { ExpensesState } from "./useExpenses";
import { newExpenseId } from "./useExpenses";
import { ExpenseForm } from "./ExpenseForm";
import { ExpenseTable } from "./ExpenseTable";
import { Balances } from "./Balances";
import "./expenses.css";

interface ExpensesProps {
  trip: Trip;
  rates: Rates;
  state: ExpensesState;
}

export function Expenses({ trip, rates, state }: ExpensesProps) {
  /** "new" while adding, the expense id while editing, null when no form is open. */
  const [editing, setEditing] = useState<string | null>(null);
  const addButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const current =
    editing !== null && editing !== "new"
      ? state.expenses.find((e) => e.id === editing)
      : undefined;
  const formOpen = editing === "new" || current !== undefined;

  useEffect(() => {
    if (editing !== null || !returnFocus.current) return;
    returnFocus.current = false;
    addButtonRef.current?.focus();
  }, [editing]);

  function close() {
    returnFocus.current = true;
    setEditing(null);
  }

  const first = trip.days[0]?.date ?? "";
  const last = trip.days[trip.days.length - 1]?.date ?? first;
  const foreign = Object.entries(rates.rates).filter(([code]) => code !== rates.base);

  return (
    <div className="grid">
      <h2 className="visually-hidden">Expenses</h2>
      <div className="card">
        <div className="exp-head">
          <h3>All expenses</h3>
          {!formOpen ? (
            <button
              type="button"
              className="btn primary"
              ref={addButtonRef}
              onClick={() => setEditing("new")}
            >
              + Add expense
            </button>
          ) : null}
        </div>
        {formOpen ? (
          <ExpenseForm
            key={editing}
            travellers={trip.travellers}
            currencies={Object.keys(rates.rates)}
            homeCurrency={trip.homeCurrency}
            dateRange={[first, last]}
            initial={current}
            onSubmit={(draft) => {
              if (current) state.update({ ...draft, id: current.id });
              else state.add({ id: newExpenseId(), ...draft });
              close();
            }}
            onCancel={close}
            onDelete={
              current
                ? () => {
                    state.remove(current.id);
                    close();
                  }
                : undefined
            }
          />
        ) : null}
        <ExpenseTable
          expenses={state.expenses}
          travellers={trip.travellers}
          rates={rates}
          homeCurrency={trip.homeCurrency}
          onEdit={setEditing}
        />
      </div>
      <aside className="side">
        <Balances
          expenses={state.expenses}
          travellers={trip.travellers}
          rates={rates}
          homeCurrency={trip.homeCurrency}
        />
        <section className="card">
          <h3>Exchange rates</h3>
          {foreign.map(([code, rate]) => (
            <dl className="kv" key={code}>
              <dt>1 {code}</dt>
              <dd>{formatMoney(Math.round(rate * 100), rates.base)}</dd>
            </dl>
          ))}
          <p className="note">Fixed rates from rates.json, set before the trip.</p>
        </section>
      </aside>
    </div>
  );
}
