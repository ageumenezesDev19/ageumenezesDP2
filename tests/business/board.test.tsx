import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Board } from "@/business/Board";
import { layers } from "@/business/content";

type Call = { frames: Keyframe[]; options: KeyframeAnimationOptions; play: { startTime?: number | null } };
let calls: Call[];
let host: HTMLElement;
let root: Root;
const calm = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches, addEventListener() {}, removeEventListener() {} }));
const show = (part: number, step: number, live = true) => {
  calls = [];
  act(() => root.render(<Board part={part} step={step} live={live} style={{}} />));
  return calls;
};

let now = 0;
beforeEach(() => {
  calls = [];
  Object.defineProperty(document, "timeline", { configurable: true, get: () => ({ currentTime: now }) });
  calm(false);
  Element.prototype.animate = function (frames, options) {
    const play = { cancel() {} } as Animation;
    calls.push({ frames: frames as Keyframe[], options: options as KeyframeAnimationOptions, play });
    now += 40;
    return play;
  };
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const steps = layers.flatMap(({ title, steps }, part) => steps.map((_, step) => [`${title} ${step + 1}`, part, step] as const));

it.each(steps)("%s works in a loop, all of it in the same time, and with no seam", (_, part, step) => {
  const acts = show(part, step);
  expect(acts.length).toBeGreaterThan(3);
  expect(new Set(acts.map(({ options }) => options.duration)).size).toBe(1);
  // One clock for the whole scene, however late a part gets going.
  expect(new Set(acts.map(({ play }) => play.startTime)).size).toBe(1);
  expect(acts[0].play.startTime).toEqual(expect.any(Number));
  for (const { frames, options } of acts) {
    expect(options.iterations).toBe(Infinity);
    const [first, last] = [frames[0], frames.at(-1)!];
    expect([first.offset, last.offset]).toEqual([0, 1]);
    expect({ ...last, offset: 0 }).toEqual(first);
    const times = frames.map(({ offset }) => offset as number);
    expect(times).toEqual([...times].sort((a, b) => a - b));
  }
});

it("rests while the card is closed, and for anyone who asked for less motion", () => {
  expect(show(0, 0, false)).toHaveLength(0);
  calm(true);
  expect(show(4, 2)).toHaveLength(0);
});
