import tripJson from "./trip.json";
import ratesJson from "./rates.json";
import type { Rates, Trip } from "../types";

/** The one trip the app shows. Edit trip.json, not this file. */
export const sampleTrip: Trip = tripJson;

/** Fixed exchange rates to the trip's home currency, set before the trip. */
export const rates: Rates = ratesJson;
