import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { BOARD, PANEL, places, view } from "@/business/camera";
import { layers } from "@/business/content";
import { System } from "@/business/System";

it("tells every part in four steps", () => {
  layers.forEach(({ steps, calls }) => {
    expect(steps).toHaveLength(4);
    // One call for each step still to come; the last button leads to the next part.
    expect(calls).toHaveLength(3);
  });
  expect(places).toHaveLength(layers.length);
});

it("keeps the camera on the sheet it talks about", () => {
  layers.forEach(({ steps }, part) =>
    steps.forEach((_, step) => {
      const { x, y, width } = view(part, step, true);
      const [left, top] = places[part];
      expect(x).toBeGreaterThanOrEqual(left - 12);
      expect(x + width).toBeLessThanOrEqual(left + PANEL.width + 12);
      expect(y).toBeGreaterThanOrEqual(top - 12);
      expect(y + width / 1.6).toBeLessThanOrEqual(top + PANEL.height + 12);
      expect(x + width).toBeLessThanOrEqual(BOARD.width);
    }),
  );
});

let host: HTMLElement;
let root: Root;
const tabs = () => [...host.querySelectorAll<HTMLElement>(".layers button")];
const steps = () => [...host.querySelectorAll<HTMLElement>(".steps button")];
const chosen = () => tabs().findIndex((b) => b.getAttribute("aria-pressed") === "true");
const current = () => steps().findIndex((b) => b.getAttribute("aria-current") === "step");
const tap = (x: number) =>
  act(() => {
    const frame = host.querySelector<HTMLElement>(".scene")!;
    frame.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
    frame.dispatchEvent(new MouseEvent("click", { bubbles: true, clientX: x }));
  });
beforeEach(() => {
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<System />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
});

it("opens the part of the button pressed, from its first step", () => {
  act(() => steps()[2].click());
  act(() => tabs()[1].click());
  expect([chosen(), current()]).toEqual([1, 0]);
});

it("takes its time between parts, and answers at once inside one", () => {
  const travels = () => host.querySelector(".system")!.hasAttribute("data-travel");
  act(() => tabs()[1].click());
  expect(travels()).toBe(true);
  act(() => steps()[1].click());
  expect(travels()).toBe(false);
  act(() => steps()[0].click());
  tap(20);
  expect([chosen(), travels()]).toEqual([0, true]);
});

it("never moves on its own", () => {
  vi.useFakeTimers();
  act(() => void vi.advanceTimersByTime(60_000));
  expect([chosen(), current()]).toEqual([0, 0]);
  vi.useRealTimers();
});

it("reads the picture like a story: right goes on, left goes back", () => {
  for (let i = 0; i < 4; i++) tap(250);
  expect([chosen(), current()]).toEqual([1, 0]);
  tap(20);
  expect([chosen(), current()]).toEqual([0, 3]);
  tap(20);
  expect(current()).toBe(2);
});

it("waits for a click: the mouse crosses the steps on its way to the button", () => {
  vi.useFakeTimers();
  // React hears "enter" through "over".
  const over = Object.assign(new MouseEvent("pointerover", { bubbles: true }), { pointerType: "mouse" });
  act(() => void steps()[2].dispatchEvent(over));
  act(() => void vi.advanceTimersByTime(1000));
  expect(current()).toBe(0);
  vi.useRealTimers();
});

it("says where the button leads, and calls for it only until it is used", () => {
  const next = () => host.querySelector<HTMLElement>(".next")!;
  expect(next().textContent).toBe(layers[0].calls[0]);
  expect(host.querySelector(".system")!.hasAttribute("data-fresh")).toBe(true);
  for (let i = 0; i < 3; i++) act(() => next().click());
  expect(host.querySelector(".system")!.hasAttribute("data-fresh")).toBe(false);
  expect(next().textContent).toBe("Ir para Estoque");
  act(() => next().click());
  expect([chosen(), current()]).toEqual([1, 0]);
});
