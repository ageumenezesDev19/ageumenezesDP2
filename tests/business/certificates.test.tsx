import { existsSync, readFileSync } from "node:fs";
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { CertificateRow } from "@/business/CertificateRow";
import { certificates } from "@/business/certificates";

let box: HTMLDivElement;
let root: Root;
let see: (sight: { isIntersecting: boolean }[]) => void;
const row = () => box.querySelector<HTMLElement>(".certs")!;
const dialog = () => box.querySelector("dialog")!;
const now = () => row().querySelector("[data-now] b")!.textContent;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  vi.stubGlobal(
    "IntersectionObserver",
    class {
      constructor(look: typeof see) {
        see = look;
      }
      observe() {}
      disconnect() {}
    },
  );
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true;
  };
  HTMLDialogElement.prototype.close = function () {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
  box = document.body.appendChild(document.createElement("div"));
  root = createRoot(box);
  act(() => root.render(<CertificateRow />));
  act(() => see([{ isIntersecting: true }]));
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

it("has both pictures of each certificate and where to check it", () => {
  expect(new Set(certificates.map(({ id }) => id)).size).toBe(certificates.length);
  expect(new Set(certificates.map(({ check }) => check)).size).toBe(certificates.length);
  for (const { id, check } of certificates) {
    expect(check).toMatch(/^https:\/\//);
    for (const file of [id, `${id}-mini`]) expect([file, existsSync(`public/business/certificados/${file}.webp`)]).toEqual([file, true]);
  }
});

it("offers each one once to the keyboard and to a screen reader", () => {
  const open = [...row().querySelectorAll("li:not([aria-hidden]) button")];
  expect(open.map((button) => button.getAttribute("aria-label"))).toEqual(certificates.map(({ name, school }) => `Ver certificado: ${name}, ${school}`));
  for (const again of row().querySelectorAll("li[aria-hidden] button")) expect(again.getAttribute("tabindex")).toBe("-1");
});

it("goes by while it is in sight, and waits for the keyboard and for the open one", () => {
  expect(now()).toBe(certificates[0].name);
  act(() => vi.advanceTimersByTime(2400));
  expect(now()).toBe(certificates[1].name);
  act(() => row().querySelector("button")!.click());
  act(() => vi.advanceTimersByTime(9000));
  expect([now(), row().hasAttribute("data-moving")]).toEqual([certificates[1].name, false]);
  act(() => dialog().close());
  act(() => vi.advanceTimersByTime(2400));
  expect(now()).toBe(certificates[2].name);
  act(() => see([{ isIntersecting: false }]));
  act(() => vi.advanceTimersByTime(9000));
  expect(now()).toBe(certificates[2].name);
});

it("does not let the page behind scroll while one is open", () => {
  act(() => row().querySelector("button")!.click());
  const turned = vi.fn();
  window.addEventListener("wheel", turned);
  const wheel = new WheelEvent("wheel", { deltaY: 300, bubbles: true, cancelable: true });
  const key = new KeyboardEvent("keydown", { key: "ArrowDown", bubbles: true, cancelable: true });
  for (const event of [wheel, key]) dialog().querySelector("figure")!.dispatchEvent(event);
  window.removeEventListener("wheel", turned);
  expect([wheel.defaultPrevented, key.defaultPrevented, turned.mock.calls.length]).toEqual([true, true, 0]);
});

it("opens the one that was tapped, with the way to check it, and closes", () => {
  act(() => row().querySelectorAll("button")[1].click());
  const { name, check } = certificates[1];
  expect(dialog().open).toBe(true);
  expect(dialog().querySelector("b")!.textContent).toBe(name);
  expect(dialog().querySelector("a")!.getAttribute("href")).toBe(check);
  act(() => dialog().querySelector<HTMLButtonElement>(".shut")!.click());
  act(() => vi.advanceTimersByTime(200));
  expect(dialog().open).toBe(false);
});

it("never shows a part of a card while the cards are still hidden", () => {
  const styles = readFileSync("src/business/business.css", "utf8");
  expect(styles).not.toMatch(/visibility:\s*visible/);
});
