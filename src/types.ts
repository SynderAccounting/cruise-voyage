/** Calendar date without time, "YYYY-MM-DD". Always handle through src/lib/dates.ts. */
export type IsoDate = string;
/** Local time in a port, "HH:mm". */
export type LocalTime = string;
/** Money in integer cents (minor units). Always handle through src/lib/money.ts. */
export type Cents = number;
export type CurrencyCode = string;

export interface Traveller {
  id: string;
  name: string;
}

export interface Port {
  name: string;
  /** City the port serves when it differs from the port name, e.g. Civitavecchia → Rome. */
  city?: string;
  /** ISO 3166-1 alpha-2 country code. */
  country: string;
  /** UN/LOCODE, e.g. "ESBCN". */
  locode: string;
  /** IANA time zone of the port, e.g. "Europe/Paris". Arrive and depart are in this zone. */
  tz: string;
}

export interface Day {
  date: IsoDate;
  /** null for a day at sea. */
  port: Port | null;
  arrive?: LocalTime | null;
  depart?: LocalTime | null;
  tags?: string[];
  note?: string;
  /** Distance to the next port, nautical miles. */
  legNm?: number;
}

export interface PackingCategory {
  category: string;
  items: string[];
  /** Items already packed in the sample trip. */
  packed?: string[];
}

export interface Expense {
  id: string;
  date: IsoDate;
  what: string;
  note?: string;
  /** Traveller id. */
  paidBy: string;
  /** Traveller ids that share the cost. */
  split: string[];
  /** In cents of `currency`. */
  amount: Cents;
  currency: CurrencyCode;
}

export interface Embarkation {
  checkIn: LocalTime;
  boarding: LocalTime;
  allAboard: LocalTime;
  terminal: string;
}

export interface Trip {
  id: string;
  name: string;
  ship: string;
  homeCurrency: CurrencyCode;
  travellers: Traveller[];
  embarkation: Embarkation;
  days: Day[];
  packing: PackingCategory[];
  expenses: Expense[];
}

export interface Rates {
  base: CurrencyCode;
  /** Value of one unit of the currency in the base currency. */
  rates: Record<CurrencyCode, number>;
}
