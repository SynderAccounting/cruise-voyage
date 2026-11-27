import { THEME_PREFERENCES, type ThemePreference } from "../lib/theme";

const LABELS: Record<ThemePreference, string> = {
  light: "Light",
  dark: "Dark",
  system: "System",
};

interface ThemeSwitchProps {
  value: ThemePreference;
  onChange: (next: ThemePreference) => void;
}

export function ThemeSwitch({ value, onChange }: ThemeSwitchProps) {
  return (
    <div className="theme-switch" role="radiogroup" aria-label="Theme">
      {THEME_PREFERENCES.map((pref) => (
        <label key={pref}>
          <input
            type="radio"
            className="visually-hidden"
            name="theme"
            value={pref}
            checked={value === pref}
            onChange={() => onChange(pref)}
          />
          <span>{LABELS[pref]}</span>
        </label>
      ))}
    </div>
  );
}
