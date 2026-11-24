import type { CurrencyCode, Expense, Rates, Traveller } from "../../types";
import { formatSigned } from "../../lib/money";
import { computeBalances } from "../../lib/split";

interface BalancesProps {
  expenses: Expense[];
  travellers: Traveller[];
  rates: Rates;
  homeCurrency: CurrencyCode;
}

export function Balances({ expenses, travellers, rates, homeCurrency }: BalancesProps) {
  const balances = computeBalances(
    expenses,
    travellers.map((t) => t.id),
    rates,
  );
  const largest = Math.max(1, ...Object.values(balances).map(Math.abs));

  return (
    <section className="card">
      <h3>Balances</h3>
      <ul className="balances">
        {travellers.map((t) => {
          const value = balances[t.id] ?? 0;
          const width = (Math.abs(value) / largest) * 50;
          const owed = value >= 0;
          return (
            <li className="bal" key={t.id}>
              <span>{t.name}</span>
              <span className="track" aria-hidden="true">
                <b
                  className={owed ? "pos-bar" : "neg-bar"}
                  style={
                    owed
                      ? { left: "50%", width: `${width}%` }
                      : { right: "50%", width: `${width}%` }
                  }
                />
              </span>
              <span className={owed ? "amt pos" : "amt neg"}>{formatSigned(value)}</span>
            </li>
          );
        })}
      </ul>
      <p className="note">Green is owed money, red owes. Amounts in {homeCurrency}.</p>
    </section>
  );
}
