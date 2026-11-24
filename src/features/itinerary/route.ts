import type { Day, Port } from "../../types";
import { hoursBetween } from "../../lib/dates";

/** How a port is named in the itinerary: "Civitavecchia (Rome)". */
export function portLabel(port: Port): string {
  return port.city && port.city !== port.name ? `${port.name} (${port.city})` : port.name;
}

/** How a port is named in the route line: "Rome". */
export function portShortName(port: Port): string {
  return port.city ?? port.name;
}

export function isSeaDay(day: Day): boolean {
  return day.port === null;
}

export interface TripStats {
  nights: number;
  /** Distinct ports, the home port counted once. */
  ports: number;
  seaDays: number;
  distanceNm: number;
  roundTrip: boolean;
  /** Port names in order of calls, e.g. Barcelona → … → Barcelona. */
  route: string[];
}

export function tripStats(days: Day[]): TripStats {
  const calls = days.flatMap((d) => (d.port ? [d.port] : []));
  const first = calls[0];
  const last = calls[calls.length - 1];
  return {
    nights: Math.max(0, days.length - 1),
    ports: new Set(calls.map((p) => p.locode)).size,
    seaDays: days.filter(isSeaDay).length,
    distanceNm: days.reduce((sum, d) => sum + (d.legNm ?? 0), 0),
    roundTrip: calls.length > 1 && first?.locode === last?.locode,
    route: calls.map(portShortName),
  };
}

export interface Leg {
  from: Port;
  to: Port;
  nm: number;
  /** From departure to the next arrival. */
  hours: number | null;
}

/** The leg with the most nautical miles between two ports. */
export function longestLeg(days: Day[]): Leg | null {
  let best: Leg | null = null;
  days.forEach((day, i) => {
    if (!day.port || !day.legNm) return;
    const nextIndex = days.findIndex((d, j) => j > i && d.port);
    const next = days[nextIndex];
    if (!next?.port) return;
    if (best && best.nm >= day.legNm) return;
    const hours =
      day.depart && next.arrive ? hoursBetween(day.date, day.depart, next.date, next.arrive) : null;
    best = { from: day.port, to: next.port, nm: day.legNm, hours };
  });
  return best;
}
