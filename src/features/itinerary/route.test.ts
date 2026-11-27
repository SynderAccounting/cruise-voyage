import { describe, expect, it } from "vitest";
import { longestLeg, portLabel, tripStats } from "./route";
import { sampleTrip } from "../../data";

describe("tripStats", () => {
  it("describes the sample trip", () => {
    expect(tripStats(sampleTrip.days)).toEqual({
      nights: 7,
      ports: 5,
      seaDays: 2,
      distanceNm: 1265,
      roundTrip: true,
      route: ["Barcelona", "Marseille", "Genoa", "Rome", "Naples", "Barcelona"],
    });
  });
});

describe("longestLeg", () => {
  it("finds Naples → Barcelona", () => {
    const leg = longestLeg(sampleTrip.days);
    expect(leg?.from.name).toBe("Naples");
    expect(leg?.to.name).toBe("Barcelona");
    expect(leg?.nm).toBe(540);
    expect(leg?.hours).toBe(36);
  });

  it("returns null without legs", () => {
    expect(longestLeg([])).toBeNull();
  });
});

describe("portLabel", () => {
  it("adds the city a port serves", () => {
    expect(
      portLabel({
        name: "Civitavecchia",
        city: "Rome",
        country: "IT",
        locode: "ITCVV",
        tz: "Europe/Rome",
      }),
    ).toBe("Civitavecchia (Rome)");
    expect(portLabel({ name: "Genoa", country: "IT", locode: "ITGOA", tz: "Europe/Rome" })).toBe(
      "Genoa",
    );
  });
});
