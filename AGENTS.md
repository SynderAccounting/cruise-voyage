# AGENTS.md

Voyage is a small web app for planning one cruise with friends: itinerary, packing list and shared
expenses. Vite, React and TypeScript, no backend. It is the demo project that Cruise works on in
public, so every change ships as a small PR with a live preview.

A map of the code is in [llm-context.md](llm-context.md).

## Commands

Node 24 (see `.nvmrc`) and npm.

| Command             | What it does                                                       |
| ------------------- | ------------------------------------------------------------------ |
| `npm ci`            | Install exactly what `package-lock.json` says                      |
| `npm run dev`       | Dev server on http://localhost:5173                                |
| `npm test`          | Unit and component tests (Vitest), a few seconds                   |
| `npm run lint`      | ESLint                                                             |
| `npm run typecheck` | `tsc --noEmit`                                                     |
| `npm run format`    | Prettier, writes files                                             |
| `npm run build`     | Production build into `dist/`                                      |
| `npm run check`     | Everything CI runs: format check, lint, typecheck, tests and build |

Run `npm run format` and `npm run check` before you push. CI runs the same steps as the one
required check, `ci`.

## Rules

- **Money** is integer cents. Parse, convert and format it only with `src/lib/money.ts`. No floats
  for amounts, no `toFixed` on money.
- **Dates** without time are `"YYYY-MM-DD"` strings, port times are local `"HH:mm"` strings.
  Parse, compare and format them only with `src/lib/dates.ts`.
- **Today** comes from `resolveToday()`. The `?today=YYYY-MM-DD` address parameter replaces it, so
  anything that depends on the date can be checked on a preview.
- **Saved data** goes through `src/lib/storage.ts`, under the key `voyage:v1`. The site and all PR
  previews share one origin and therefore one `localStorage`: new fields must be optional and old
  saved data must keep loading.
- **Colors, fonts and radii** come from tokens in `src/styles/tokens.css`. No hard-coded colors in
  components or feature CSS.
- **Every bug fix comes with a test** that fails without the fix.
- **No new dependencies** unless the issue needs one and the platform cannot do it.
- **Do not edit `.github/workflows/`.** The pipeline that deploys the public site is changed by
  people only.
- Keep the change to what the issue asks. Other issues run in parallel and touch nearby files.
- User-facing text is in English, short and plain.
- Check the UI at 390 px and 1280 px wide.

## Pull requests

- Title says what changed, e.g. `Fix: equal split loses a cent`.
- The description has `Closes #<issue>` and the steps to check the change on the preview.
- Each PR gets a preview at
  `https://synderaccounting.github.io/cruise-voyage/pr-preview/pr-<number>/`, linked by a bot
  comment a minute after the push.
