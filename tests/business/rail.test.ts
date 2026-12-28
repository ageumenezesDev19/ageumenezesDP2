import { describe, expect, it } from "vitest";
import { aside, placeAt, track } from "@/business/rail";

describe("the cards of a phone, side by side", () => {
  it("rest one card apart and move together, so no empty space or card shows between two", () => {
    expect([aside(-1), aside(0), aside(1)]).toEqual([-1, 0, 1]);
    for (let f = 0; f <= 1; f += 0.1) expect(aside(1 - f) - aside(-f)).toBeCloseTo(1, 6);
  });
  it("keep the card under the finger, wherever it is taken hold of", () => {
    for (const at of [0.04, 1.3, 2.5, 3, 5.92]) {
      expect(track(placeAt(at))).toBeCloseTo(at, 6);
      expect(-aside(3 - placeAt(at))).toBeCloseTo(at - 3, 6);
    }
  });
});
