import type { Trip } from "../types";
import type { Countdown } from "../features/countdown/countdown";
import { tripStats } from "../features/itinerary/route";
import { formatDay, formatRange } from "../lib/dates";

interface BoardingPassProps {
  trip: Trip;
  countdown: Countdown;
}

export function BoardingPass({ trip, countdown }: BoardingPassProps) {
  const stats = tripStats(trip.days);
  const first = trip.days[0];
  const last = trip.days[trip.days.length - 1];
  const kind = [trip.ship, `${stats.nights} nights`, stats.roundTrip ? "round trip" : null]
    .filter(Boolean)
    .join(" · ");

  return (
    <section className="pass" aria-label="Trip summary">
      <span className="notch top" aria-hidden="true" />
      <span className="notch bottom" aria-hidden="true" />
      <div className="pass-main">
        <div className="eyebrow">{kind}</div>
        <h1>{trip.name}</h1>
        <ol className="route" aria-label="Route">
          {stats.route.map((name, i) => (
            <li key={`${name}-${i}`}>{name}</li>
          ))}
        </ol>
        <dl className="facts">
          {first && last ? <Fact label="Dates" value={formatRange(first.date, last.date)} /> : null}
          <Fact label="Ports" value={String(stats.ports)} />
          <Fact label="Sea days" value={String(stats.seaDays)} />
          <Fact label="Distance" value={`${stats.distanceNm.toLocaleString("en-GB")} nm`} />
        </dl>
      </div>
      <div className="pass-stub">
        <div className="big-count">
          {countdown.big}
          <small>{countdown.caption}</small>
        </div>
        <dl className="stubs">
          {first ? (
            <div className="stub-row">
              <dt>Embark</dt>
              <dd>
                {formatDay(first.date)} · {trip.embarkation.boarding}
              </dd>
            </div>
          ) : null}
          {first?.port ? (
            <div className="stub-row">
              <dt>Port</dt>
              <dd>
                {first.port.locode} · {trip.embarkation.terminal}
              </dd>
            </div>
          ) : null}
          <div className="stub-row">
            <dt>All aboard</dt>
            <dd>{trip.embarkation.allAboard}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="eyebrow">{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
