// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { applyTheme, isThemePreference, resolveTheme, systemPrefersDark } from "./theme";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("resolveTheme", () => {
  it.each([
    ["light", false, "light"],
    ["light", true, "light"],
    ["dark", false, "dark"],
    ["dark", true, "dark"],
    ["system", false, "light"],
    ["system", true, "dark"],
  ] as const)("%s with system dark %s gives %s", (pref, systemDark, applied) => {
    expect(resolveTheme(pref, systemDark)).toBe(applied);
  });
});

describe("isThemePreference", () => {
  it("accepts the three choices", () => {
    expect(isThemePreference("light")).toBe(true);
    expect(isThemePreference("dark")).toBe(true);
    expect(isThemePreference("system")).toBe(true);
  });

  it("rejects anything else", () => {
    for (const value of ["blue", "", 1, null, undefined, {}]) {
      expect(isThemePreference(value)).toBe(false);
    }
  });
});

describe("systemPrefersDark", () => {
  it("is false without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    expect(systemPrefersDark()).toBe(false);
  });

  it("follows the dark color scheme query", () => {
    vi.stubGlobal("matchMedia", (query: string) => ({
      matches: query === "(prefers-color-scheme: dark)",
    }));
    expect(systemPrefersDark()).toBe(true);
  });
});

describe("applyTheme", () => {
  it("sets data-theme on the given element", () => {
    const root = document.createElement("html");
    applyTheme("dark", root);
    expect(root.dataset.theme).toBe("dark");
    applyTheme("light", root);
    expect(root.dataset.theme).toBe("light");
  });

  it("uses the document element by default", () => {
    applyTheme("dark");
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
