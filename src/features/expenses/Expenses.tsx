import { useState } from "react";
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
  const [adding, setAdding] = useState(false);
  const first = trip.days[0]?.date ?? "";
  const last = trip.days[trip.days.length - 1]?.date ?? first;
  const foreign = Object.entries(rates.rates).filter(([code]) => code !== rates.base);

  return (
    <div className="grid">
      <h2 className="visually-hidden">Expenses</h2>
      <div className="card">
        <div className="exp-head">
          <h3>All expenses</h3>
          {!adding ? (
            <button type="button" className="btn primary" onClick={() => setAdding(true)}>
              + Add expense
            </button>
          ) : null}
        </div>
        {adding ? (
          <ExpenseForm
            travellers={trip.travellers}
            currencies={Object.keys(rates.rates)}
            homeCurrency={trip.homeCurrency}
            dateRange={[first, last]}
            onSubmit={(draft) => {
              state.add({ id: newExpenseId(), ...draft });
              setAdding(false);
            }}
            onCancel={() => setAdding(false)}
          />
        ) : null}
        <ExpenseTable
          expenses={state.expenses}
          travellers={trip.travellers}
          rates={rates}
          homeCurrency={trip.homeCurrency}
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
