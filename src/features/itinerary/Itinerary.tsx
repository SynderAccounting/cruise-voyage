import type { Day, Trip } from "../../types";
import { formatDay } from "../../lib/dates";
import { buildIcs, calendarFileName } from "./calendar";
import { isSeaDay, longestLeg, portLabel, portShortName } from "./route";
import "./itinerary.css";

const HIGHLIGHT_TAGS = ["embark", "disembark"];

interface ItineraryProps {
  trip: Trip;
}

export function Itinerary({ trip }: ItineraryProps) {
  const first = trip.days[0];
  const leg = longestLeg(trip.days);

  return (
    <div className="grid">
      <h2 className="visually-hidden">Itinerary</h2>
      <ol className="card days">
        {trip.days.map((day, i) => (
          <DayRow key={day.date} day={day} number={i + 1} />
        ))}
      </ol>
      <aside className="side">
        <button type="button" className="btn" onClick={() => downloadCalendar(trip)}>
          Add to calendar
        </button>
        {first ? (
          <section className="card">
            <h3>Next up</h3>
            <dl className="kv">
              <dt>Embarkation</dt>
              <dd>{formatDay(first.date)}</dd>
            </dl>
            <dl className="kv">
              <dt>Check-in opens</dt>
              <dd>{trip.embarkation.checkIn}</dd>
            </dl>
            <dl className="kv">
              <dt>All aboard</dt>
              <dd>{trip.embarkation.allAboard}</dd>
            </dl>
            <p className="note">Times are local to each port.</p>
          </section>
        ) : null}
        {leg ? (
          <section className="card">
            <h3>Longest leg</h3>
            <dl className="kv">
              <dt>
                {portShortName(leg.from)} → {portShortName(leg.to)}
              </dt>
              <dd>{leg.nm} nm</dd>
            </dl>
            {leg.hours !== null ? (
              <dl className="kv">
                <dt>Time at sea</dt>
                <dd>~{Math.round(leg.hours)} h</dd>
              </dl>
            ) : null}
          </section>
        ) : null}
      </aside>
    </div>
  );
}

function DayRow({ day, number }: { day: Day; number: number }) {
  const date = formatDay(day.date);
  const when = (
    <div className="when">
      <b>Day {number}</b>
      <span>{date}</span>
    </div>
  );
  const inlineDate = <span className="inline-date">{`Day ${number} · ${date} · `}</span>;

  if (isSeaDay(day) || !day.port) {
    return (
      <li className="day sea">
        {when}
        <div className="rail" aria-hidden="true">
          <i />
        </div>
        <div className="port">
          <div className="name">At sea</div>
          <div className="sub">
            {inlineDate}
            {day.note}
          </div>
        </div>
        <div className="times" />
      </li>
    );
  }

  const highlighted = day.tags?.some((t) => HIGHLIGHT_TAGS.includes(t)) ?? false;
  return (
    <li className={highlighted ? "day home" : "day"}>
      {when}
      <div className="rail" aria-hidden="true">
        <i />
      </div>
      <div className="port">
        <div className="name">
          {portLabel(day.port)}{" "}
          <abbr className="code" title={`UN/LOCODE, ${countryName(day.port.country)}`}>
            {day.port.locode}
          </abbr>
        </div>
        <div className="sub">
          {inlineDate}
          {highlighted ? <span className="chip">{day.note}</span> : day.note}
        </div>
      </div>
      <dl className="times">
        <div>
          <dt>Arrive</dt>
          <dd>{day.arrive ?? "—"}</dd>
        </div>
        <div>
          <dt>Depart</dt>
          <dd>{day.depart ?? "—"}</dd>
        </div>
      </dl>
    </li>
  );
}

const regionNames = new Intl.DisplayNames(["en"], { type: "region" });

function countryName(code: string): string {
  try {
    return regionNames.of(code) ?? code;
  } catch {
    return code;
  }
}

function downloadCalendar(trip: Trip) {
  const blob = new Blob([buildIcs(trip, new Date())], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = calendarFileName(trip);
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
