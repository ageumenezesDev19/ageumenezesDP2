import { describe, expect, it } from "vitest";
import { MARK, triangles } from "@/business/fractal";

describe("the mark's triangle", () => {
  it.each([[0, 1], [1, 3], [2, 9], [3, 27]])("at depth %i has %i triangles", (depth, count) => {
    expect(triangles(depth)).toHaveLength(count);
  });

  it("at depth 3 matches the official drawing", () => {
    const drawn = triangles(3);
    for (const [x, y] of [[162, 187.58], [152.12, 204.69], [92.88, 307.31], [231.12, 307.31]]) {
      expect(drawn.some((t) => Math.hypot(t.x - x, t.y - y) < 0.02)).toBe(true);
    }
  });

  it("opens the hole gradually between two depths", () => {
    const half = triangles(2.5);
    expect(half).toHaveLength(9);
    half.forEach((t) => expect(t.hole).toBeCloseTo(0.5));
  });

  it("dives without a seam: the top corner, twice as large, is the mark again", () => {
    const corner = triangles(4).slice(0, 27);
    triangles(3).forEach((t, i) => {
      expect(MARK.x + (corner[i].x - MARK.x) * 2).toBeCloseTo(t.x);
      expect(MARK.y + (corner[i].y - MARK.y) * 2).toBeCloseTo(t.y);
    });
  });
});
