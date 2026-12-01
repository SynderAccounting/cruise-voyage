// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { App } from "../../App";
import { STORAGE_KEY } from "../../lib/storage";

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/?today=2026-11-24#expenses");
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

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

function saved(): { expenses: Array<Record<string, unknown>> } {
  return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "{}");
}

function balances(): Record<string, string> {
  const card = screen.getByRole("heading", { name: "Balances" }).closest("section") as HTMLElement;
  return Object.fromEntries(
    [...card.querySelectorAll("li.bal")].map((li) => [
      li.querySelector("span")?.textContent ?? "",
      li.querySelector(".amt")?.textContent ?? "",
    ]),
  );
}

function openEdit(what: string) {
  fireEvent.click(screen.getByRole("button", { name: `Edit ${what}` }));
  return screen.getByRole("form", { name: "Edit expense" });
}

function setAmount(form: HTMLElement, value: string) {
  fireEvent.change(within(form).getByLabelText("Amount"), { target: { value } });
}

function rowOf(text: string): HTMLElement {
  return screen.getByText(text).closest("tr") as HTMLElement;
}

describe("Edit expense", () => {
  it("opens the form filled in with Save, Cancel and Delete", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");

    expect(within(form).getByLabelText("What")).toHaveProperty("value", "Taxi to Pompeii");
    expect(within(form).getByLabelText("Date")).toHaveProperty("value", "2027-06-17");
    expect(within(form).getByLabelText("Amount")).toHaveProperty("value", "45.00");
    expect(within(form).getByLabelText("Currency")).toHaveProperty("value", "EUR");
    expect(within(form).getByLabelText("Paid by")).toHaveProperty("value", "dan");
    for (const name of ["Anna", "Ben", "Chloe", "Dan"]) {
      expect(within(form).getByLabelText(name)).toHaveProperty("checked", true);
    }
    for (const name of ["Save", "Cancel", "Delete"]) {
      expect(within(form).getByRole("button", { name })).toBeDefined();
    }
    expect(screen.queryByRole("button", { name: "+ Add expense" })).toBeNull();
  });

  it("AC1, AC2: saves a new amount and updates the total and balances right away", () => {
    render(<App />);
    expect(balances()).toEqual({ Anna: "+97.85", Ben: "+57.72", Chloe: "−129.88", Dan: "−25.68" });
    const form = openEdit("Taxi to Pompeii");
    setAmount(form, "60.00");
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));

    expect(screen.queryByRole("form", { name: "Edit expense" })).toBeNull();
    expect(within(rowOf("Taxi to Pompeii")).getByText("€60.00")).toBeDefined();
    expect(screen.getAllByText("€742.80").length).toBeGreaterThan(0);
    expect(balances()).toEqual({ Anna: "+94.10", Ben: "+53.97", Chloe: "−133.63", Dan: "−14.43" });

    const list = saved().expenses;
    expect(list).toHaveLength(7);
    expect(list.find((e) => e.id === "e6")).toMatchObject({ amount: 6000, note: "Naples, return" });
  });

  it("AC1: changes description, date, currency, payer and split", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.change(within(form).getByLabelText("What"), {
      target: { value: "Taxi to Sorrento" },
    });
    fireEvent.change(within(form).getByLabelText("Date"), { target: { value: "2027-06-18" } });
    setAmount(form, "60.00");
    fireEvent.change(within(form).getByLabelText("Currency"), { target: { value: "GBP" } });
    fireEvent.change(within(form).getByLabelText("Paid by"), { target: { value: "anna" } });
    fireEvent.click(within(form).getByLabelText("Ben"));
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));

    expect(screen.queryByText("Taxi to Pompeii")).toBeNull();
    const row = rowOf("Taxi to Sorrento");
    expect(within(row).getByText("GBP")).toBeDefined();
    expect(within(row).getByText("≈ €70.20")).toBeDefined();
    expect(saved().expenses.find((e) => e.id === "e6")).toEqual({
      id: "e6",
      what: "Taxi to Sorrento",
      note: "Naples, return",
      date: "2027-06-18",
      amount: 6000,
      currency: "GBP",
      paidBy: "anna",
      split: ["anna", "chloe", "dan"],
    });
  });

  it("AC4: the change survives a reload", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    setAmount(form, "60.00");
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));
    cleanup();

    render(<App />);
    const row = rowOf("Taxi to Pompeii");
    expect(within(row).getByText("€60.00")).toBeDefined();
    expect(within(row).queryByText("€45.00")).toBeNull();
  });

  it("AC1: checks the fields in edit mode too", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.change(within(form).getByLabelText("What"), { target: { value: " " } });
    setAmount(form, "0");
    for (const name of ["Anna", "Ben", "Chloe", "Dan"]) {
      fireEvent.click(within(form).getByLabelText(name));
    }
    fireEvent.click(within(form).getByRole("button", { name: "Save" }));

    expect(within(form).getByText("Describe the expense.")).toBeDefined();
    expect(within(form).getByText("Enter an amount, for example 12.50.")).toBeDefined();
    expect(within(form).getByText("Pick at least one person to share the cost.")).toBeDefined();
    expect(screen.getByRole("form", { name: "Edit expense" })).toBeDefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("Cancel leaves the expense as it was", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    setAmount(form, "60.00");
    fireEvent.click(within(form).getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("form", { name: "Edit expense" })).toBeNull();
    expect(within(rowOf("Taxi to Pompeii")).getByText("€45.00")).toBeDefined();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("opens the form when another cell of the row is clicked", () => {
    render(<App />);
    fireEvent.click(within(rowOf("Taxi to Pompeii")).getByText("€45.00"));

    const form = screen.getByRole("form", { name: "Edit expense" });
    expect(within(form).getByLabelText("What")).toHaveProperty("value", "Taxi to Pompeii");
  });

  it("shows the values of the row picked last", () => {
    render(<App />);
    openEdit("Taxi to Pompeii");
    fireEvent.click(screen.getByRole("button", { name: "Edit Spa day" }));

    const form = screen.getByRole("form", { name: "Edit expense" });
    expect(within(form).getByLabelText("What")).toHaveProperty("value", "Spa day");
    expect(within(form).getByLabelText("Amount")).toHaveProperty("value", "120.00");
    expect(within(form).getByLabelText("Currency")).toHaveProperty("value", "USD");
  });
});

describe("Delete expense", () => {
  it("AC3: asks inside the form before deleting, without browser dialogs", () => {
    const confirm = vi.spyOn(window, "confirm");
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));

    expect(within(form).getByText("Delete this expense?")).toBeDefined();
    expect(within(form).getByRole("button", { name: "Yes, delete" })).toBeDefined();
    expect(within(form).getByRole("button", { name: "Keep" })).toBeDefined();
    expect(rowOf("Taxi to Pompeii")).not.toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(confirm).not.toHaveBeenCalled();
  });

  it("AC3: Keep and Escape go back without deleting", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(form).getByRole("button", { name: "Keep" }));
    expect(within(form).queryByText("Delete this expense?")).toBeNull();

    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    fireEvent.keyDown(within(form).getByRole("button", { name: "Keep" }), { key: "Escape" });
    expect(within(form).queryByText("Delete this expense?")).toBeNull();
    expect(within(form).getByRole("button", { name: "Delete" })).toBeDefined();

    expect(rowOf("Taxi to Pompeii")).not.toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it("AC2, AC3, AC4: Yes, delete removes the row, updates balances and survives a reload", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(form).getByRole("button", { name: "Yes, delete" }));

    expect(screen.queryByRole("form", { name: "Edit expense" })).toBeNull();
    expect(screen.queryByText("Taxi to Pompeii")).toBeNull();
    expect(screen.getAllByText("€682.80").length).toBeGreaterThan(0);
    expect(balances()).toEqual({
      Anna: "+109.10",
      Ben: "+68.97",
      Chloe: "−118.63",
      Dan: "−59.43",
    });
    const list = saved().expenses;
    expect(list).toHaveLength(6);
    expect(list.some((e) => e.id === "e6")).toBe(false);

    cleanup();
    render(<App />);
    expect(screen.queryByText("Taxi to Pompeii")).toBeNull();
  });

  it("AC4: deleting the only expense stays empty after a reload", () => {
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
    const form = openEdit("Only this");
    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(form).getByRole("button", { name: "Yes, delete" }));

    expect(screen.queryByText("Only this")).toBeNull();
    expect(saved().expenses).toEqual([]);

    cleanup();
    render(<App />);
    expect(screen.queryByText("Only this")).toBeNull();
    expect(screen.queryByText("Ship Wi-Fi package")).toBeNull();
  });
});

describe("Keyboard", () => {
  it("AC5: every step uses real buttons and focus follows the flow", () => {
    render(<App />);
    const rowButton = screen.getByRole("button", { name: "Edit Taxi to Pompeii" });
    expect(rowButton.tagName).toBe("BUTTON");
    rowButton.focus();
    expect(document.activeElement).toBe(rowButton);
    fireEvent.click(rowButton);

    const form = screen.getByRole("form", { name: "Edit expense" });
    expect(document.activeElement).toBe(within(form).getByLabelText("What"));
    for (const name of ["Save", "Cancel", "Delete"]) {
      expect(within(form).getByRole("button", { name }).tagName).toBe("BUTTON");
    }

    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    const keep = within(form).getByRole("button", { name: "Keep" });
    expect(within(form).getByRole("button", { name: "Yes, delete" }).tagName).toBe("BUTTON");
    expect(document.activeElement).toBe(keep);

    fireEvent.keyDown(keep, { key: "Escape" });
    expect(document.activeElement).toBe(within(form).getByRole("button", { name: "Delete" }));

    setAmount(form, "60.00");
    fireEvent.submit(form);
    expect(screen.queryByRole("form", { name: "Edit expense" })).toBeNull();
    expect(saved().expenses.find((e) => e.id === "e6")).toMatchObject({ amount: 6000 });
    expect(document.activeElement).toBe(screen.getByRole("button", { name: "+ Add expense" }));
  });

  it("AC5: Keep returns focus to Delete", () => {
    render(<App />);
    const form = openEdit("Taxi to Pompeii");
    fireEvent.click(within(form).getByRole("button", { name: "Delete" }));
    fireEvent.click(within(form).getByRole("button", { name: "Keep" }));
    expect(document.activeElement).toBe(within(form).getByRole("button", { name: "Delete" }));
  });
});
