import { describe, expect, it } from "vitest";
import { columns, glowAt, isSign, marksOf, ROWS, type Sign } from "@/business/signs";

const ALL: Sign[] = ["code", "play", "bars", "screens", "steps", "person", "chat"];
const times = Array.from({ length: 72 }, (_, i) => i / 10);

describe.each(ALL)("the drawing of the %s", (sign) => {
  it("fills its box, with every number inside it", () => {
    const marks = marksOf(sign);
    expect(marks.length).toBeGreaterThan(20);
    for (const { x, y } of marks) {
      expect(x > 0 && x < 1).toBe(true);
      expect(y > 0 && y < 1).toBe(true);
    }
    const rows = marks.map(({ y }) => y * ROWS);
    expect([Math.min(...rows), Math.max(...rows)]).toEqual([0.5, ROWS - 0.5]);
    expect(columns(sign)).toBeLessThanOrEqual(17);
  });

  it("keeps its shape while it moves, so the numbers in flight always find it", () => {
    const places = (at: number) => marksOf(sign, at).map(({ x, y }) => [x, y]);
    for (const t of times) expect(places(t)).toEqual(places(0));
  });

  it("is always moving, and never dark", () => {
    const glows = times.map((t) => marksOf(sign, t).map(({ glow }) => glow).join(""));
    expect(new Set(glows).size).toBeGreaterThan(1);
    for (const glow of glows) expect(glow).toMatch(/[12]/);
  });
});

it("tells a drawing from a photo", () => {
  expect(ALL.every(isSign)).toBe(true);
  expect(["smile", "light", "mono"].some(isSign)).toBe(false);
});

it("starts every loop where the last one ended", () => {
  const dot = { row: 3, column: 4, part: "a" };
  for (const sign of ALL) expect(glowAt(sign, dot, 0)).toBe(glowAt(sign, dot, 3.6));
});
