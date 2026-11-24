import { describe, expect, it } from "vitest";
import { countdown } from "./countdown";
import { sampleTrip } from "../../data";

describe("countdown", () => {
  it("counts the days to departure", () => {
    expect(countdown("2026-11-24", sampleTrip.days)).toEqual({
      label: "Departs in 200 days",
      big: "200",
      caption: "days to departure",
    });
  });

  it("works a few days before departure", () => {
    expect(countdown("2027-06-05", sampleTrip.days).label).toBe("Departs in 7 days");
  });
});
