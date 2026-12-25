import { describe, expect, it } from "vitest";
import { arriving, leaving, pair, trip } from "@/business/crossing";
import type { Cell } from "@/business/digits";

const cell = (x: number, y: number): Cell => ({ x, y, light: 0.5, alpha: 1, value: 1 });
const steps = Array.from({ length: 101 }, (_, i) => i / 100);

describe("turning into numbers between two photos", () => {
  it("is the whole photo at both ends", () => {
    expect([leaving(0), arriving(0)]).toEqual([0, 0]);
    expect([leaving(1), arriving(1)]).toEqual([1, 1]);
  });

  it("never shows the two photos at once", () => {
    steps.forEach((f) => expect(leaving(f) < 1 && arriving(f) > 0).toBe(false));
  });

  it("moves a number only after the line has passed it", () => {
    for (const y of [0, 0.5, 1])
      steps.filter((f) => leaving(f) < y).forEach((f) => expect(trip(y, 0, f)).toBe(0));
  });

  it("lands every number before the photo uncovers it", () => {
    for (const y of [0, 0.5, 1])
      for (const chance of [0, 1])
        steps.filter((f) => arriving(f) > y).forEach((f) => expect(trip(y, chance, f)).toBe(1));
  });

  it("uses every number of both pictures, top to top and bottom to bottom", () => {
    const a = [cell(0, 0.9), cell(0, 0.1)];
    const b = [cell(0, 0.2), cell(0, 0.4), cell(0, 0.6), cell(0, 0.8)];
    const pairs = pair(a, b);
    expect(pairs).toHaveLength(4);
    expect(pairs.map((p) => p.from.y)).toEqual([0.1, 0.1, 0.9, 0.9]);
    expect(new Set(pairs.map((p) => p.to.y)).size).toBe(4);
  });
});
