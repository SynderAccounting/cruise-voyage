import type { Day, IsoDate } from "../../types";
import { daysBetween } from "../../lib/dates";

export interface Countdown {
  /** Short text for the header pill, e.g. "Departs in 200 days". */
  label: string;
  /** Big number on the boarding pass. */
  big: string;
  /** Caption under the big number. */
  caption: string;
}

export function countdown(today: IsoDate, days: Day[]): Countdown {
  const departure = days[0]?.date ?? today;
  const left = Math.max(0, daysBetween(today, departure));
  return {
    label: `Departs in ${left} days`,
    big: String(left),
    caption: "days to departure",
  };
}
