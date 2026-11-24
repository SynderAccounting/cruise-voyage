import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";

// Tests read and format calendar dates, so they run in UTC unless TZ is set explicitly,
// e.g. `TZ=America/Los_Angeles npm test`.
process.env.TZ ??= "UTC";

// `base` stays "/" for local work. CI passes --base for GitHub Pages:
//   site:    --base=/cruise-voyage/
//   preview: --base=/cruise-voyage/pr-preview/pr-N/
export default defineConfig({
  plugins: [react()],
  test: {
    environment: "node",
    include: ["src/**/*.test.{ts,tsx}"],
    restoreMocks: true,
  },
});
