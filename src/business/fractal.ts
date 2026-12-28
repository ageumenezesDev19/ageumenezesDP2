/** The A of the mark, in the coordinates of the official 512 x 512 drawing. */
export const MARK = { x: 162, y: 187.58, side: 158 };
export const TALL = Math.sqrt(3) / 2;

/** Tip, side, and how open the hole in the middle is: 0 is solid, 1 is three triangles. */
export type Triangle = { x: number; y: number; side: number; hole: number };

/** A fractional depth is the moment between two levels, with every hole part open. */
export function triangles(depth: number, at = MARK): Triangle[] {
  const { x, y, side } = at;
  if (depth < 0.999) return [{ x, y, side, hole: depth > 0.001 ? depth : 0 }];
  const half = side / 2;
  const drop = half * TALL;
  return [
    ...triangles(depth - 1, { x, y, side: half }),
    ...triangles(depth - 1, { x: x - half / 2, y: y + drop, side: half }),
    ...triangles(depth - 1, { x: x + half / 2, y: y + drop, side: half }),
  ];
}

const n = (v: number) => v.toFixed(2);

export function toPath(list: Triangle[]) {
  let d = "";
  for (const { x, y, side, hole } of list) {
    const base = y + side * TALL;
    d += `M${n(x)} ${n(y)}L${n(x + side / 2)} ${n(base)}H${n(x - side / 2)}Z`;
    if (!hole) continue;
    const w = (side / 2) * hole;
    const middle = y + (side * TALL * 2) / 3;
    d += `M${n(x - w / 2)} ${n(middle - (w * TALL) / 3)}H${n(x + w / 2)}L${n(x)} ${n(middle + (w * TALL * 2) / 3)}Z`;
  }
  return d;
}
