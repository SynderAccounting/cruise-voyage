import type { Expense } from "../types";
import { isThemePreference, type ThemePreference } from "./theme";

/**
 * Everything the app saves lives under one versioned key. The site and every PR preview share
 * one origin (synderaccounting.github.io), so they also share this saved state: a new field must
 * be optional, and old saved data must keep loading.
 */
export const STORAGE_KEY = "voyage:v1";

export interface SavedState {
  expenses?: Expense[];
  theme?: ThemePreference;
}

type KeyValueStore = Pick<Storage, "getItem" | "setItem">;

function browserStorage(): KeyValueStore | undefined {
  try {
    return globalThis.localStorage ?? undefined;
  } catch {
    return undefined; // blocked, e.g. by privacy settings
  }
}

export function loadState(storage: KeyValueStore | undefined = browserStorage()): SavedState {
  if (!storage) return {};
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
    const state = parsed as Record<string, unknown>;
    return {
      ...state,
      expenses: Array.isArray(state.expenses) ? (state.expenses as Expense[]) : undefined,
      theme: isThemePreference(state.theme) ? state.theme : undefined,
    };
  } catch {
    return {};
  }
}

/** Saves the given fields and keeps the rest of the saved state as it was. */
export function saveState(
  patch: SavedState,
  storage: KeyValueStore | undefined = browserStorage(),
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify({ ...loadState(storage), ...patch }));
  } catch {
    // Storage is full or blocked: the app keeps working in memory.
  }
}
