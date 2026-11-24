# Voyage

Plan a cruise with friends: the itinerary day by day, a shared packing list and who paid for what.

**Live site:** https://synderaccounting.github.io/cruise-voyage/

Voyage is the demo project of [Cruise](https://app.trycruise.ai). Cruise picks up the issues in this
repository, writes the code, opens a pull request with a live preview and answers review comments.
The starter version ships with a few small, known bugs on purpose: each of them is one of the
starter issues.

The trip, the ship and the people are made up.

## Run it

Node 24 and npm.

```sh
npm ci
npm run dev        # http://localhost:5173
npm run check      # format check, lint, typecheck, tests and build, as in CI
```

Add `?today=2027-06-11` to the address to see the app as it looks on another day.

More commands and the rules for changing code are in [AGENTS.md](AGENTS.md); a map of the code is in
[llm-context.md](llm-context.md).

## How it is deployed

GitHub Pages serves the `gh-pages` branch.

| Workflow          | When                                   | What it does                                                                          |
| ----------------- | -------------------------------------- | ------------------------------------------------------------------------------------- |
| `ci.yml`          | PRs and pushes to `main`               | Prettier, ESLint, `tsc`, Vitest, build. The one required check, `ci`                  |
| `deploy.yml`      | Push to `main`                         | Builds with `--base=/cruise-voyage/` and publishes to the root of `gh-pages`          |
| `preview.yml`     | PR opened, updated, reopened or closed | Publishes `pr-preview/pr-<number>/` and links it in a PR comment; removes it on close |
| `seed-issues.yml` | By hand                                | Creates the labels and the 15 starter issues from `demo/`                             |
| `reset-demo.yml`  | By hand, after typing `RESET`          | Opens a PR back to the `baseline` tag, closes open PRs and issues, seeds again        |

### One-time setup

1. Push `main`. `deploy.yml` creates the `gh-pages` branch.
2. Settings → Pages → Build and deployment: **Deploy from a branch**, `gh-pages`, `/ (root)`.
3. Settings → Actions → General → Workflow permissions: **Read repository contents** by default,
   and allow GitHub Actions to create pull requests (needed by `reset-demo.yml`).
4. Tag the starter version: `git tag baseline <sha> && git push origin baseline`.
5. Rules for `main`: pull requests only, one approval, required check `ci`, squash merge, no force
   push; delete branches after merge.
6. Run `seed-issues` from the Actions tab.

## Issues

Anyone can open an issue with the Bug or Feature form. A form issue gets the `triage` label and
waits for the team: Cruise only works on issues with the `cruise` label, which the team sets.
