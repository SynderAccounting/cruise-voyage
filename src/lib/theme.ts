/** The theme the user picks in the header. "system" follows the OS setting. */
export type ThemePreference = "light" | "dark" | "system";
/** The theme the page is drawn in, set as data-theme on <html>. */
export type AppliedTheme = "light" | "dark";

export const THEME_PREFERENCES: readonly ThemePreference[] = ["light", "dark", "system"];
export const DARK_QUERY = "(prefers-color-scheme: dark)";

export function isThemePreference(value: unknown): value is ThemePreference {
  return THEME_PREFERENCES.includes(value as ThemePreference);
}

export function resolveTheme(pref: ThemePreference, systemDark: boolean): AppliedTheme {
  if (pref === "system") return systemDark ? "dark" : "light";
  return pref;
}

/** false when matchMedia is missing (jsdom, old browsers). */
export function systemPrefersDark(): boolean {
  return typeof globalThis.matchMedia === "function" && globalThis.matchMedia(DARK_QUERY).matches;
}

export function applyTheme(
  theme: AppliedTheme,
  root: HTMLElement = document.documentElement,
): void {
  root.dataset.theme = theme;
}
