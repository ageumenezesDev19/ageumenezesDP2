import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { Business } from "@/business/Business";
import { areas, pitch, triangle } from "@/business/content";

vi.mock("@/business/stage", () => ({ startStage: () => () => {} }));

let host: HTMLElement;
let root: Root;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  for (const name of ["ResizeObserver", "IntersectionObserver"]) vi.stubGlobal(name, class { observe() {} disconnect() {} });
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
  act(() => root.render(<Business />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

const sentence = () => host.querySelector(".pitch")!.textContent;
/** What a finger does: it gets there, leaves, and only then comes the click. */
const tap = (what: string) => {
  const el = host.querySelector(what)!;
  act(() => {
    for (const type of ["pointerover", "pointerout"]) {
      const event = new MouseEvent(type, { bubbles: true });
      Object.defineProperty(event, "pointerType", { value: "touch" });
      el.dispatchEvent(event);
    }
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
  });
};
const walk = (share: number) => act(() => void host.querySelector(".biz")!.dispatchEvent(new CustomEvent("walk", { detail: share })));

it("tells about the triangle when the mark is tapped, and takes it back on the next tap", () => {
  expect(sentence()).toBe(pitch);
  tap(".home");
  expect(sentence()).toBe(triangle);
  tap(".home");
  expect(sentence()).toBe(pitch);
});

it("gives way to the window that is chosen, and to the cards", () => {
  tap(".home");
  tap(".window");
  expect(sentence()).toBe(areas[0].short);
  tap(".home");
  expect(sentence()).toBe(triangle);
  walk(0.2);
  expect(sentence()).toBe(pitch);
  // From a card, the mark only leads back to the opening.
  tap(".home");
  expect(sentence()).toBe(pitch);
});
