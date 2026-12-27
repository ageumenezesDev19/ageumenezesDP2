import { describe, expect, it } from "vitest";
import { arriving, fallen, leaving, pair, pour, trip } from "@/business/crossing";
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

describe("between his photo and a drawing on a phone", () => {
  const face = Array.from({ length: 400 }, (_, i) => cell((i % 20) / 20, Math.floor(i / 20) / 20));
  const drawing = Array.from({ length: 24 }, (_, i) => cell((i % 8) / 8, Math.floor(i / 8) / 3));
  const drops = pour(face, drawing);

  it("keeps the drawing whole until its last number leaves, with nothing twice in a place", () => {
    for (const mark of drawing) {
      const here = drops.filter((drop) => drop.mark === mark);
      expect(here.filter(({ first }) => first)).toHaveLength(1);
      const last = here.find(({ first }) => first)!;
      steps.forEach((far) => here.forEach((drop) => expect(fallen(last, far)).toBeGreaterThanOrEqual(fallen(drop, far))));
    }
  });

  it("goes a row at a time, not as one block: his shoulders are there while his hair is still falling", () => {
    const at = (y: number, far = 0.34) => fallen({ face: cell(0.5, y), chance: 0.5 }, far);
    expect(at(1)).toBeLessThan(0.02);
    expect(at(0)).toBeGreaterThan(0.6);
  });

  it("is his whole photo at one end and the whole drawing at the other", () => {
    drops.forEach((drop) => expect([fallen(drop, 0.05), fallen(drop, 0.8)]).toEqual([0, 1]));
  });
});
