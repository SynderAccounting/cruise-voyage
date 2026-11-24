import type { Day, PackingCategory } from "../../types";
import { formatDay } from "../../lib/dates";
import type { PackingState } from "./usePacking";
import { PackingItem } from "./PackingItem";
import "./packing.css";

interface PackingProps {
  categories: PackingCategory[];
  days: Day[];
  state: PackingState;
  /** e.g. "Departs in 200 days" */
  countdownLabel: string;
}

export function Packing({ categories, days, state, countdownLabel }: PackingProps) {
  const percent = state.total ? Math.round((state.packed / state.total) * 100) : 0;
  const formalNight = days.find((d) => d.tags?.includes("formal"));

  return (
    <div className="grid">
      <h2 className="visually-hidden">Packing</h2>
      <div className="card">
        <div className="progress">
          <div className="row">
            <b>
              {state.packed} of {state.total} packed
            </b>
            <span className="note">
              {percent}% · {countdownLabel}
            </span>
          </div>
          <div className="meter" aria-hidden="true">
            <i style={{ width: `${percent}%` }} />
          </div>
        </div>
        <div className="cats">
          {categories.map((c) => {
            const done = c.items.filter((item) => state.isPacked(c.category, item)).length;
            return (
              <section className="cat" key={c.category}>
                <header>
                  <h3>{c.category}</h3>
                  <span>
                    {done}/{c.items.length}
                  </span>
                </header>
                {c.items.map((item) => (
                  <PackingItem
                    key={item}
                    name={item}
                    packed={state.isPacked(c.category, item)}
                    onToggle={() => state.toggle(c.category, item)}
                  />
                ))}
              </section>
            );
          })}
        </div>
      </div>
      <aside className="side">
        <section className="card">
          <h3>Still to pack</h3>
          {categories.map((c) => (
            <dl className="kv" key={c.category}>
              <dt>{c.category}</dt>
              <dd>{c.items.filter((item) => !state.isPacked(c.category, item)).length}</dd>
            </dl>
          ))}
          <button type="button" className="btn" onClick={state.reset}>
            Reset list
          </button>
        </section>
        {formalNight ? (
          <section className="card">
            <h3>Formal night</h3>
            <p className="note">
              {formatDay(formalNight.date)} is a gala dinner. Pack the outfit in your carry-on in
              case luggage is late to the cabin.
            </p>
          </section>
        ) : null}
      </aside>
    </div>
  );
}
