// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { App } from "../../App";
import { STORAGE_KEY } from "../../lib/storage";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/?today=2026-11-24#expenses");
});
afterEach(cleanup);

function openForm() {
  fireEvent.click(screen.getByRole("button", { name: "+ Add expense" }));
  return screen.getByRole("form", { name: "Add expense" });
}

describe("Add expense", () => {
  it("adds an expense, updates the total and saves it", () => {
    render(<App />);
    const form = openForm();
    fireEvent.change(within(form).getByLabelText("What"), { target: { value: "Gelato" } });
    fireEvent.change(within(form).getByLabelText("Date"), { target: { value: "2027-06-15" } });
    fireEvent.change(within(form).getByLabelText("Amount"), { target: { value: "12.20" } });
    fireEvent.change(within(form).getByLabelText("Paid by"), { target: { value: "chloe" } });
    fireEvent.click(within(form).getByLabelText("Dan"));
    fireEvent.click(within(form).getByRole("button", { name: "Add expense" }));

    expect(screen.queryByRole("form", { name: "Add expense" })).toBeNull();
    const row = screen.getByText("Gelato").closest("tr");
    expect(row).not.toBeNull();
    expect(within(row as HTMLElement).getByText("€12.20")).toBeDefined();
    expect(screen.getAllByText("€740.00").length).toBeGreaterThan(0);

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
    expect(saved.expenses).toHaveLength(8);
    expect(saved.expenses[7]).toMatchObject({
      what: "Gelato",
      date: "2027-06-15",
      amount: 1220,
      currency: "EUR",
      paidBy: "chloe",
      split: ["anna", "ben", "chloe"],
    });
  });

  it("explains what is missing", () => {
    render(<App />);
    const form = openForm();
    fireEvent.click(within(form).getByLabelText("Anna"));
    fireEvent.click(within(form).getByLabelText("Ben"));
    fireEvent.click(within(form).getByLabelText("Chloe"));
    fireEvent.click(within(form).getByLabelText("Dan"));
    fireEvent.click(within(form).getByRole("button", { name: "Add expense" }));

    expect(within(form).getByText("Describe the expense.")).toBeDefined();
    expect(within(form).getByText("Enter an amount, for example 12.50.")).toBeDefined();
    expect(within(form).getByText("Pick at least one person to share the cost.")).toBeDefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("loads saved expenses instead of the sample", () => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        expenses: [
          {
            id: "x1",
            date: "2027-06-12",
            what: "Only this",
            paidBy: "anna",
            split: ["anna"],
            amount: 500,
            currency: "EUR",
          },
        ],
      }),
    );
    render(<App />);
    expect(screen.getByText("Only this")).toBeDefined();
    expect(screen.queryByText("Ship Wi-Fi package")).toBeNull();
  });
});
