import { act, useRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { AreaArt, turnOf } from "@/business/Art";
import { areas } from "@/business/content";
import { useWork } from "@/business/work";

type Call = { frames: Keyframe[]; options: KeyframeAnimationOptions; play: { startTime?: number | null } };
let calls: Call[];
let host: HTMLElement;
let root: Root;
const calm = (matches: boolean) => vi.stubGlobal("matchMedia", () => ({ matches, addEventListener() {}, removeEventListener() {} }));

beforeEach(() => {
  calls = [];
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  Object.defineProperty(document, "timeline", { configurable: true, get: () => ({ currentTime: 40 * calls.length }) });
  calm(false);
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
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it.each(areas.map(({ title }, i) => [title, i] as const))("%s works in a loop, on one clock and with no seam", (_, area) => {
  act(() => root.render(<AreaArt area={area} live />));
  expect(calls.length).toBeGreaterThan(12);
  expect(new Set(calls.map(({ options }) => options.duration)).size).toBe(1);
  expect(new Set(calls.map(({ play }) => play.startTime)).size).toBe(1);
  for (const { frames } of calls) {
    const { easing: _first, ...start } = frames[0];
    const { easing: _last, ...end } = frames.at(-1)!;
    expect({ ...end, offset: 0 }).toEqual(start);
    const times = frames.map(({ offset }) => offset as number);
    expect(times).toEqual([...times].sort((a, b) => a - b));
    expect(times.at(-1)).toBe(1);
    expect(times.at(-2)).toBeLessThan(1);
  }
});

it("rests when it is not its turn, and for anyone who asked for less motion", () => {
  act(() => root.render(<AreaArt area={1} />));
  expect(calls).toHaveLength(0);
  calm(true);
  act(() => root.render(<AreaArt area={1} live />));
  expect(calls).toHaveLength(0);
});

function Group({ area = -1, service = 0 }: { area?: number; service?: number }) {
  const group = useRef<HTMLDivElement>(null);
  const working = useWork(group, area, service);
  return (
    <div ref={group} data-working={working}>
      {areas.map(({ id }) => (
        <i key={id} data-window="" />
      ))}
      <i data-window="" data-code="" />
    </div>
  );
}
const working = () => Number(host.firstElementChild!.getAttribute("data-working"));
const mark = async (name: string, on: boolean) => {
  await act(async () => {
    for (const el of host.querySelectorAll("[data-window]")) el.toggleAttribute(name, on);
  });
};

it("takes turns on the opening, gives way to the chosen one and stops on the way to the card", async () => {
  vi.useFakeTimers();
  act(() => root.render(<Group service={3} />));
  expect(working()).toBe(-1);

  await mark("data-home", true);
  const seen: number[] = [];
  for (let i = 0; i <= areas.length; i += 1) {
    seen.push(working());
    act(() => vi.advanceTimersByTime((areas[working()] ? turnOf(working()) : 6) * 1000 + 5));
  }
  // The six services and the code.
  expect([...seen].sort()).toEqual([...areas.map((_, i) => i), areas.length]);

  act(() => root.render(<Group area={2} service={3} />));
  expect(working()).toBe(2);
  act(() => root.render(<Group service={3} />));

  await mark("data-home", false);
  expect(working()).toBe(-1);
  await mark("data-docked", true);
  expect(working()).toBe(3);
});
