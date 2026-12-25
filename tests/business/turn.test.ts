import { expect, it } from "vitest";
import { onTheWay } from "@/business/crossing";

const seat = { x: 100, y: 10, width: 50, height: 66 };
const [a, b] = [{ x: 0.3, y: 0.4 }, { x: 0.6, y: 0.7 }];

it("changes the picture where he is: no number jumps, and none ends up on the other side", () => {
  let last = onTheWay(a, b, seat, seat, 0, 0);
  for (let way = 0; way <= 1; way += 0.01) {
    const now = onTheWay(a, b, seat, seat, way, 0);
    expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(2);
    expect(Math.abs(now.x - (seat.x + seat.width / 2))).toBeLessThan(seat.width * 0.75);
    last = now;
  }
});
it("opens evenly to both sides, so the change has no direction", () => {
  const left = onTheWay({ x: 0.2, y: 0.5 }, { x: 0.2, y: 0.5 }, seat, seat, 0.5, 0);
  const right = onTheWay({ x: 0.8, y: 0.5 }, { x: 0.8, y: 0.5 }, seat, seat, 0.5, 0);
  expect((left.x + right.x) / 2).toBeCloseTo(seat.x + seat.width / 2, 6);
});
