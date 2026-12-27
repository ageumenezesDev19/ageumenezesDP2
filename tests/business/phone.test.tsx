import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { layers } from "@/business/content";
import { FRAME } from "@/business/phone/kit";
import { PhoneBoard, places, scenes } from "@/business/phone/PhoneBoard";

type Call = { frames: Keyframe[]; options: KeyframeAnimationOptions; play: { startTime?: number | null } };
let calls: Call[];
let host: HTMLElement;
let root: Root;

beforeEach(() => {
  calls = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  Object.defineProperty(document, "timeline", { configurable: true, get: () => ({ currentTime: 40 * calls.length }) });
  Element.prototype.animate = function (frames, options) {
    const play = { cancel() {} } as Animation;
    calls.push({ frames: frames as Keyframe[], options: options as KeyframeAnimationOptions, play });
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

/** The part in front. */
const open = () => host.querySelector(".phone-panel[data-on]")!;
const steps = layers.flatMap(({ title, steps }, part) => steps.map((_, step) => [`${title} ${step + 1}`, part, step] as const));

it("has a drawing of its own for each step", () => {
  expect(scenes.map((part) => part.length)).toEqual(layers.map(({ steps }) => steps.length));
});

it.each(steps)("%s works in a loop on a phone, on one clock and with no seam", (_, part, step) => {
  act(() => root.render(<PhoneBoard part={part} step={step} live />));
  expect(calls.length).toBeGreaterThan(3);
  expect(new Set(calls.map(({ options }) => options.duration)).size).toBe(1);
  expect(new Set(calls.map(({ play }) => play.startTime)).size).toBe(1);
  for (const { frames } of calls) {
    const { easing: _first, ...start } = frames[0];
    const { easing: _last, ...end } = frames.at(-1)!;
    expect({ ...end, offset: 0 }).toEqual(start);
    const times = frames.map(({ offset }) => offset as number);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-2)).toBeLessThan(1);
  }
});

it.each(steps)("%s has everything inside the frame, in letters a phone can show", (_, part, step) => {
  act(() => root.render(<PhoneBoard part={part} step={step} live={false} />));
  for (const box of open().querySelectorAll(":scope > svg > rect, :scope > svg > g > rect")) {
    const [x, y, w, h] = ["x", "y", "width", "height"].map((name) => Number(box.getAttribute(name)));
    if (box.closest("[transform], [opacity='0']")) continue;
    expect([x >= 0, y >= 0, x + w <= FRAME.width, y + h <= FRAME.height]).toEqual([true, true, true, true]);
  }
  for (const text of open().querySelectorAll("text")) expect(Number(text.getAttribute("font-size"))).toBeGreaterThanOrEqual(8);
});

it("keeps the five parts on one map, and goes from one to the next along the wire they share", () => {
  vi.useFakeTimers();
  const map = () => host.querySelector<HTMLElement>(".phone-map")!;
  act(() => root.render(<PhoneBoard part={0} step={3} live />));
  expect(host.querySelectorAll(".phone-panel")).toHaveLength(layers.length);
  expect(map().hasAttribute("data-moving")).toBe(false);

  act(() => root.render(<PhoneBoard part={1} step={0} live travel />));
  expect(map().hasAttribute("data-moving")).toBe(true);
  expect(map().style.transform).toContain(`${(-places[1][0] * 100).toFixed(2)}%`);
  expect(host.querySelectorAll(".phone-wires [data-live]")).toHaveLength(1);
  expect(host.querySelector(".phone-parcel")).not.toBeNull();

  act(() => vi.advanceTimersByTime(1500));
  expect(map().hasAttribute("data-moving")).toBe(false);
  expect(host.querySelector(".phone-parcel")).toBeNull();
  // Another step of the same part is not a trip.
  act(() => root.render(<PhoneBoard part={1} step={1} live />));
  expect(map().hasAttribute("data-moving")).toBe(false);
  vi.useRealTimers();
});
