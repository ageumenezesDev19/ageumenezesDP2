import { describe, expect, it } from "vitest";
import { bit, reaches } from "@/business/binary";

const ROWS = 32;

/** The slow way: every number is the XOR of the two above it, plus a flipped one. */
function compute(flip?: [number, number]) {
  const rows: number[][] = [[1]];
  if (flip && flip[0] === 0) rows[0][0] ^= 1;
  for (let r = 1; r < ROWS; r += 1) {
    const above = rows[r - 1];
    const row = Array.from({ length: r + 1 }, (_, k) => (above[k - 1] ?? 0) ^ (above[k] ?? 0));
    if (flip && flip[0] === r) row[flip[1]] ^= 1;
    rows.push(row);
  }
  return rows;
}

describe("the binary triangle", () => {
  it("gives the same numbers as adding the two above", () => {
    compute().forEach((row, r) => row.forEach((v, k) => expect(bit(r, k)).toBe(v)));
  });

  it("holds both ones and zeros", () => {
    expect(bit(2, 1)).toBe(0);
    expect(bit(3, 1)).toBe(1);
  });

  it.each([[0, 0], [4, 2], [9, 3]] as [number, number][])(
    "flipping number %i,%i changes exactly the ones it reaches",
    (r0, k0) => {
      compute([r0, k0]).forEach((row, r) =>
        row.forEach((v, k) => expect(bit(r, k) ^ (reaches(r - r0, k - k0) ? 1 : 0)).toBe(v)),
      );
    },
  );
});
