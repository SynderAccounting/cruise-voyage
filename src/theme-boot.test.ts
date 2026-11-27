import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { STORAGE_KEY } from "./lib/storage";

// AC4: no flash of the wrong theme when the page loads.
// index.html sets data-theme with an inline script before the app's module script runs.

const html = readFileSync(join(import.meta.dirname, "..", "index.html"), "utf8");
const head = html.slice(0, html.indexOf("</head>"));
const inline = /<script>([\s\S]*?)<\/script>/.exec(head);

interface Boot {
  saved?: string | null;
  systemDark?: boolean;
  storageThrows?: boolean;
  noMatchMedia?: boolean;
}

function boot({ saved = null, systemDark = false, storageThrows, noMatchMedia }: Boot) {
  const localStorage = {
    getItem(key: string) {
      if (storageThrows) throw new Error("blocked");
      return key === STORAGE_KEY ? saved : null;
    },
  };
  const matchMedia = noMatchMedia
    ? undefined
    : (query: string) => ({ matches: systemDark && query === "(prefers-color-scheme: dark)" });
  const document = { documentElement: { dataset: {} as Record<string, string> } };
  const run = new Function("localStorage", "matchMedia", "document", inline?.[1] ?? "");
  run(localStorage, matchMedia, document);
  return document.documentElement.dataset.theme;
}

const saved = (theme: unknown) => JSON.stringify({ expenses: [], theme });

describe("theme boot script", () => {
  it("is inline in <head>, before the module script", () => {
    expect(inline).not.toBeNull();
    expect(html.indexOf(inline?.[0] ?? "")).toBeLessThan(html.indexOf('type="module"'));
  });

  it("reads the same key as storage.ts", () => {
    expect(inline?.[1]).toContain(`"${STORAGE_KEY}"`);
  });

  it("uses a saved explicit choice over the system", () => {
    expect(boot({ saved: saved("dark"), systemDark: false })).toBe("dark");
    expect(boot({ saved: saved("light"), systemDark: true })).toBe("light");
  });

  it("follows the system for system, nothing or an unknown value", () => {
    expect(boot({ saved: saved("system"), systemDark: true })).toBe("dark");
    expect(boot({ saved: null, systemDark: true })).toBe("dark");
    expect(boot({ saved: null, systemDark: false })).toBe("light");
    expect(boot({ saved: saved("blue"), systemDark: true })).toBe("dark");
  });

  it("follows the system when saved data is broken or storage is blocked", () => {
    expect(boot({ saved: "{not json", systemDark: true })).toBe("dark");
    expect(boot({ saved: "null", systemDark: true })).toBe("dark");
    expect(boot({ storageThrows: true, systemDark: true })).toBe("dark");
    expect(boot({ storageThrows: true, systemDark: false })).toBe("light");
  });

  it("falls back to light without matchMedia", () => {
    expect(boot({ noMatchMedia: true })).toBe("light");
    expect(boot({ storageThrows: true, noMatchMedia: true })).toBe("light");
  });
});
