import { describe, expect, it } from "vitest";
import { restingStop } from "@/business/stops";

const at = (y: number, from: number) => restingStop({ y, from, step: 800, last: 6 });

describe("where the scroll comes to rest", () => {
  it("stays when it is already on a stop", () => expect(at(1600, 1600)).toBe(2));
  it("goes on to the next card after one notch of the wheel", () => expect(at(900, 800)).toBe(2));
  it("does the same on a tall monitor, where a notch is a smaller share", () =>
    expect(restingStop({ y: 1389, from: 1289, step: 1289, last: 6 })).toBe(2));
  it("does not run past a card a long flick barely crossed", () => expect(at(2440, 0)).toBe(3));
  it("comes back after an accidental nudge", () => expect(at(830, 800)).toBe(1));
  it("goes to the previous card when scrolling up", () => expect(at(700, 800)).toBe(0));
  it("lands on the card a long flick was heading to", () => expect(at(2500, 0)).toBe(4));
  it("never leaves the page", () => {
    expect(at(9000, 4800)).toBe(6);
    expect(at(-50, 0)).toBe(0);
  });
});
