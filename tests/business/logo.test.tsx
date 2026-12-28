import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Logo } from "@/business/Logo";

let root: Root;
let page: HTMLElement;
let calm = false;
const mount = () => {
  root = createRoot(page);
  act(() => root.render(<a href="#inicio"><Logo /></a>));
  // The opening splits the mark on its own.
  vi.advanceTimersByTime(3000);
};
const diving = () => page.querySelector("[data-shape]")!.getAttribute("transform") !== "" && page.querySelector("[data-shape]")!.hasAttribute("transform");
const tap = (detail = 1) => page.querySelector("a")!.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, detail }));
const walk = (share: number) => page.dispatchEvent(new CustomEvent("walk", { detail: share }));

beforeEach(() => {
  calm = false;
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance"] });
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: calm }));
  page = document.createElement("div");
  page.className = "biz";
  document.body.append(page);
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it("dives for a moment when it is tapped on the opening", () => {
  mount();
  walk(0);
  expect(diving()).toBe(false);
  tap();
  vi.advanceTimersByTime(400);
  expect(diving()).toBe(true);
  vi.advanceTimersByTime(2600);
  expect(diving()).toBe(false);
});

it("dives all the way home when it is tapped on a card, and no longer", () => {
  mount();
  walk(5 / 7);
  tap();
  for (let i = 24; i > 0; i -= 1) {
    walk((5 / 7) * (i / 24));
    vi.advanceTimersByTime(100);
    if (i < 23) expect(diving(), `${i} left`).toBe(true);
  }
  walk(0);
  vi.advanceTimersByTime(900);
  expect(diving()).toBe(false);
});

it("lets go when he turns to another card half-way", () => {
  mount();
  walk(0.6);
  tap();
  vi.advanceTimersByTime(1500);
  walk(0.4);
  vi.advanceTimersByTime(100);
  walk(0.5);
  vi.advanceTimersByTime(1200);
  expect(diving()).toBe(false);
});

it("stays still for the keyboard and for those who asked for less motion", () => {
  mount();
  tap(0);
  vi.advanceTimersByTime(400);
  expect(diving()).toBe(false);
  act(() => root.unmount());
  calm = true;
  mount();
  tap();
  vi.advanceTimersByTime(400);
  expect(diving()).toBe(false);
});
