import { describe, expect, it } from "vitest";
import { Gesture } from "@/business/gesture";

/** Feeds wheel events and returns the turns they asked for. */
const turns = (events: [delta: number, time: number][]) => {
  const gesture = new Gesture();
  return events.map(([delta, time]) => gesture.feed(delta, time)).filter(Boolean);
};
/** A trackpad flick: the fingers push, then the momentum fades for over a second. */
const flick = (start: number, way = 1): [number, number][] =>
  Array.from({ length: 75 }, (_, i) => [way * (i < 5 ? 15 * (i + 1) : 75 * 0.94 ** (i - 5)), start + i * 16]);

describe("one gesture, one card", () => {
  it("turns once for a flick, however long its momentum lasts", () => expect(turns(flick(0))).toEqual([1]));
  it("turns once for a notch of the wheel", () => expect(turns([[120, 0]])).toEqual([1]));
  it("turns once per notch when they are apart", () => expect(turns([[120, 0], [120, 300], [120, 600]])).toEqual([1, 1, 1]));
  it("hears a second flick over the momentum of the first", () => {
    expect(turns([...flick(0).slice(0, 45), ...flick(720)])).toEqual([1, 1]);
  });
  it("turns back at once when the direction changes", () => {
    expect(turns([...flick(0).slice(0, 20), ...flick(320, -1)])).toEqual([1, -1]);
  });
  it("ignores a brush of the fingers", () => expect(turns([[2, 0], [3, 16], [2, 32]])).toEqual([]));

  it("keeps the card while the momentum of reading its text runs out", () => {
    const gesture = new Gesture();
    const [reading, rest] = [flick(0).slice(0, 20), flick(0).slice(20)];
    for (const [delta, time] of reading) gesture.read(delta, time);
    expect(rest.map(([delta, time]) => gesture.feed(delta, time)).filter(Boolean)).toEqual([]);
    expect(flick(1500).map(([delta, time]) => gesture.feed(delta, time)).filter(Boolean)).toEqual([1]);
  });
});
