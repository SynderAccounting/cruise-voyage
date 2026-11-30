// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, renderHook } from "@testing-library/react";
import { useTheme } from "./useTheme";
import { loadState } from "../../lib/storage";

type Listener = (event: { matches: boolean }) => void;

function fakeSystem(initiallyDark: boolean) {
  const listeners = new Set<Listener>();
  const media = {
    matches: initiallyDark,
    addEventListener: (_type: string, listener: Listener) => void listeners.add(listener),
    removeEventListener: (_type: string, listener: Listener) => void listeners.delete(listener),
  };
  vi.stubGlobal("matchMedia", () => media);
  return {
    listeners,
    setDark(dark: boolean) {
      media.matches = dark;
      act(() => listeners.forEach((listener) => listener({ matches: dark })));
    },
  };
}

const applied = () => document.documentElement.dataset.theme;

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("useTheme", () => {
  it("follows the system by default", () => {
    const system = fakeSystem(true);
    const { result } = renderHook(() => useTheme());
    expect(result.current.theme).toBe("system");
    expect(applied()).toBe("dark");

    system.setDark(false);
    expect(applied()).toBe("light");
  });

  it("stops following the system after an explicit choice", () => {
    const system = fakeSystem(false);
    const { result } = renderHook(() => useTheme());
    act(() => result.current.setTheme("dark"));

    expect(result.current.theme).toBe("dark");
    expect(applied()).toBe("dark");
    expect(system.listeners.size).toBe(0);
    system.setDark(false);
    expect(applied()).toBe("dark");
  });

  it("saves the choice and starts from it next time (AC5)", () => {
    fakeSystem(false);
    const first = renderHook(() => useTheme());
    act(() => first.result.current.setTheme("dark"));
    expect(loadState().theme).toBe("dark");
    first.unmount();

    const second = renderHook(() => useTheme());
    expect(second.result.current.theme).toBe("dark");
    expect(applied()).toBe("dark");
  });

  it("works without matchMedia", () => {
    vi.stubGlobal("matchMedia", undefined);
    renderHook(() => useTheme());
    expect(applied()).toBe("light");
  });
});
