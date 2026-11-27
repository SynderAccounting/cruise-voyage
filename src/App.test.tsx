// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { App } from "./App";

function goTo(address: string) {
  window.history.replaceState(null, "", address);
}

function navigate(hash: string) {
  act(() => {
    window.history.replaceState(null, "", hash);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  localStorage.clear();
  delete document.documentElement.dataset.theme;
  goTo("/?today=2026-11-24");
});
afterEach(cleanup);

describe("App", () => {
  it("shows the trip on the boarding pass", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 1, name: "Western Mediterranean" })).toBeDefined();
    expect(screen.getByText("Departs in 200 days")).toBeDefined();
    expect(screen.getByText("12–19 Jun 2027")).toBeDefined();
    expect(screen.getByText("1,265 nm")).toBeDefined();
  });

  it("opens Itinerary by default", () => {
    render(<App />);
    expect(screen.getByRole("heading", { level: 2, name: "Itinerary" })).toBeDefined();
    expect(screen.getByRole("link", { name: /Itinerary/ }).getAttribute("aria-current")).toBe(
      "page",
    );
    expect(screen.getAllByText("At sea")).toHaveLength(2);
  });

  it("switches tabs with the address hash", () => {
    render(<App />);
    navigate("#packing");
    expect(screen.getByRole("heading", { level: 2, name: "Packing" })).toBeDefined();
    expect(screen.getByText("11 of 20 packed")).toBeDefined();

    navigate("#expenses");
    expect(screen.getByRole("heading", { level: 2, name: "Expenses" })).toBeDefined();
    expect(screen.getAllByText("€727.80").length).toBeGreaterThan(0);
  });

  it("falls back to Itinerary for an unknown hash", () => {
    goTo("/#nowhere");
    render(<App />);
    expect(screen.getByRole("heading", { level: 2, name: "Itinerary" })).toBeDefined();
  });

  // AC5: a control in the header switches the theme and the choice survives a reload
  it("switches the theme from the header and remembers it", () => {
    const first = render(<App />);
    expect(screen.getByRole("radiogroup", { name: "Theme" })).toBeDefined();
    expect((screen.getByRole("radio", { name: "System" }) as HTMLInputElement).checked).toBe(true);

    fireEvent.click(screen.getByRole("radio", { name: "Dark" }));
    expect(document.documentElement.dataset.theme).toBe("dark");
    expect(JSON.parse(localStorage.getItem("voyage:v1") ?? "{}").theme).toBe("dark");
    first.unmount();

    render(<App />);
    expect((screen.getByRole("radio", { name: "Dark" }) as HTMLInputElement).checked).toBe(true);
    expect(document.documentElement.dataset.theme).toBe("dark");
  });
});
