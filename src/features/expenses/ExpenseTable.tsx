import type { CurrencyCode, Expense, Rates, Traveller } from "../../types";
import { formatShort } from "../../lib/dates";
import { formatAmount, formatMoney, toHome, totalInHome } from "../../lib/money";
import { TravellerAvatar, travellerColor } from "../../components/TravellerAvatar";

interface ExpenseTableProps {
  expenses: Expense[];
  travellers: Traveller[];
  rates: Rates;
  homeCurrency: CurrencyCode;
}

export function ExpenseTable({ expenses, travellers, rates, homeCurrency }: ExpenseTableProps) {
  const byDate = [...expenses].sort((a, b) => a.date.localeCompare(b.date));
  const indexOf = (id: string) => travellers.findIndex((t) => t.id === id);
  const nameOf = (id: string) => travellers[indexOf(id)]?.name ?? id;

  return (
    <table className="expense-table">
      <thead>
        <tr>
          <th scope="col">Date</th>
          <th scope="col">What</th>
          <th scope="col">Paid by</th>
          <th scope="col">Split</th>
          <th scope="col" className="num">
            Amount
          </th>
        </tr>
      </thead>
      <tbody>
        {byDate.map((e) => {
          const payer = travellers[indexOf(e.paidBy)];
          return (
            <tr key={e.id}>
              <td>{formatShort(e.date)}</td>
              <td>
                <div>{e.what}</div>
                {e.note ? <div className="sub">{e.note}</div> : null}
              </td>
              <td>
                <span className="who">
                  {payer ? <TravellerAvatar traveller={payer} index={indexOf(e.paidBy)} /> : null}
                  {nameOf(e.paidBy)}
                </span>
              </td>
              <td>
                <span className="split" role="img" aria-label={e.split.map(nameOf).join(", ")}>
                  {e.split.map((id) => (
                    <span key={id} style={{ background: travellerColor(indexOf(id)) }} />
                  ))}
                </span>
              </td>
              <td className="num">
                {e.currency === homeCurrency ? (
                  formatMoney(e.amount, e.currency)
                ) : (
                  <>
                    {formatAmount(e.amount)}
                    <span className="ccy">{e.currency}</span>
                    <div className="sub">
                      ≈ {formatMoney(toHome(e.amount, e.currency, rates), homeCurrency)}
                    </div>
                  </>
                )}
              </td>
            </tr>
          );
        })}
      </tbody>
      <tfoot>
        <tr>
          <td />
          <th scope="row">Trip total</th>
          <td />
          <td />
          <td className="num">{formatMoney(totalInHome(expenses, rates), homeCurrency)}</td>
        </tr>
      </tfoot>
    </table>
  );
}
