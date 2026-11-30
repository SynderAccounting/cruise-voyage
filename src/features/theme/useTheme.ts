import { useCallback, useEffect, useState } from "react";
import { loadState, saveState } from "../../lib/storage";
import {
  applyTheme,
  DARK_QUERY,
  resolveTheme,
  systemPrefersDark,
  type ThemePreference,
} from "../../lib/theme";

export interface ThemeState {
  theme: ThemePreference;
  setTheme: (next: ThemePreference) => void;
}

/** The saved theme choice. Applies it to the page and follows the OS while it is "system". */
export function useTheme(): ThemeState {
  const [theme, setThemeState] = useState<ThemePreference>(() => loadState().theme ?? "system");

  useEffect(() => {
    applyTheme(resolveTheme(theme, systemPrefersDark()));
    if (theme !== "system" || typeof globalThis.matchMedia !== "function") return;

    const media = globalThis.matchMedia(DARK_QUERY);
    const onChange = (event: { matches: boolean }) =>
      applyTheme(resolveTheme("system", event.matches));
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, [theme]);

  const setTheme = useCallback((next: ThemePreference) => {
    setThemeState(next);
    saveState({ theme: next });
  }, []);

  return { theme, setTheme };
}
