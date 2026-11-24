# Voyage code map

One trip, three tabs. Data comes from JSON files in the repo, user changes are saved in
`localStorage`. No backend, no external APIs. Rules for changing code are in
[AGENTS.md](AGENTS.md).

## Flow

```
index.html → src/main.tsx (fonts, global CSS) → src/App.tsx
App.tsx
  reads:    data/trip.json, data/rates.json (via src/data/index.ts)
            ?today= from the address (lib/dates.ts → resolveToday)
            #itinerary | #packing | #expenses from the hash (components/Tabs.tsx → tabFromHash)
  state:    usePacking (features/packing) — ticks, in memory only
            useExpenses (features/expenses) — expenses, saved through lib/storage.ts
  renders:  Header, BoardingPass, Tabs, then the screen of the current tab
```

## Files

| Path                                     | What it holds                                                              |
| ---------------------------------------- | -------------------------------------------------------------------------- |
| `src/types.ts`                           | Trip, Day, Port, Expense, Rates; `Cents`, `IsoDate`, `LocalTime`           |
| `src/data/trip.json`                     | The sample trip: travellers, 8 days, packing list, 7 expenses              |
| `src/data/rates.json`                    | Fixed exchange rates to EUR                                                |
| `src/data/index.ts`                      | Typed `sampleTrip` and `rates`                                             |
| `src/lib/money.ts`                       | Parse, format and convert cents; trip total                                |
| `src/lib/split.ts`                       | Equal split of an expense; balance per traveller                           |
| `src/lib/dates.ts`                       | Parse and format calendar dates, day differences, `resolveToday`           |
| `src/lib/storage.ts`                     | `loadState` / `saveState` under the key `voyage:v1`                        |
| `src/components/Header.tsx`              | App bar: logo, trip name, countdown pill, traveller avatars                |
| `src/components/BoardingPass.tsx`        | Navy pass: route, dates, ports, sea days, distance, big countdown, stub    |
| `src/components/Tabs.tsx`                | Tab links and hash routing helpers                                         |
| `src/components/TravellerAvatar.tsx`     | Colored initial of a traveller; color token by position in trip.json       |
| `src/features/countdown/countdown.ts`    | Countdown texts for the pill and the boarding pass                         |
| `src/features/itinerary/Itinerary.tsx`   | Day list with the route rail, "Next up" and "Longest leg" cards            |
| `src/features/itinerary/route.ts`        | Trip stats, port names, longest leg                                        |
| `src/features/packing/Packing.tsx`       | Progress, categories, "Still to pack", "Reset list", formal night note     |
| `src/features/packing/PackingItem.tsx`   | One packing item                                                           |
| `src/features/packing/usePacking.ts`     | Tick state and counts                                                      |
| `src/features/expenses/Expenses.tsx`     | Expenses screen layout, "Add expense" toggle, exchange rates card          |
| `src/features/expenses/ExpenseTable.tsx` | Table of expenses with the trip total                                      |
| `src/features/expenses/ExpenseForm.tsx`  | Add expense form with validation                                           |
| `src/features/expenses/Balances.tsx`     | Balance bars per traveller                                                 |
| `src/features/expenses/useExpenses.ts`   | Expenses state, loading and saving                                         |
| `src/styles/tokens.css`                  | Every color, font and radius                                               |
| `src/styles/app.css`                     | Page shell: app bar, pass, tabs, cards, buttons; phone layout below 600 px |
| `src/features/*/*.css`                   | Styles of one screen, imported by its component                            |

## Data model

- Money: integer cents of the expense's own currency. Convert with `toHome(amount, currency,
rates)`; the trip's home currency is EUR.
- Balance: positive means the others owe this traveller, negative means the traveller owes.
- Day: `port: null` is a day at sea. `legNm` is the distance to the next port. `tags` may hold
  `embark`, `disembark`, `formal`.
- Packing: an item is identified by category and name. `packed` in trip.json lists what the sample
  trip starts with.
- Saved state (`voyage:v1`): `{ "expenses": Expense[] }`. Unknown fields are kept on save.

## Tests

- Vitest. Tests sit next to the code as `*.test.ts(x)`.
- Logic tests run in Node; component tests start with `// @vitest-environment jsdom` and use
  Testing Library.
- Tests run in UTC unless `TZ` is set: `TZ=America/Los_Angeles npm test`.

## Delivery

- `ci.yml`: format check, lint, typecheck, tests, build. The required check is `ci`.
- `deploy.yml`: main → root of the `gh-pages` branch → https://synderaccounting.github.io/cruise-voyage/
- `preview.yml`: each PR → `gh-pages/pr-preview/pr-<number>/`, removed when the PR closes.
- `seed-issues.yml` and `reset-demo.yml` manage the demo issues; they are run by people.
