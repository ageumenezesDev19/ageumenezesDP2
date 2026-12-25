import { act, createRef } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { whatsapp } from "@/business/content";
import { Menu, SECTIONS } from "@/business/Menu";
import { tallScene } from "@/business/scene";
import { isSign } from "@/business/signs";

vi.mock("@/business/sign-board", () => ({
  SignBoard: class {
    show() {}
    still() {}
    stop() {}
  },
}));

let root: Root;
let page: HTMLElement;
const sheet = () => page.querySelector("dialog")!;
const press = (el: Element) => act(() => el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true })) && undefined);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false }));
  Object.defineProperty(document, "fonts", { value: { load: () => Promise.resolve() }, configurable: true });
  // jsdom has the element, not what it does.
  HTMLDialogElement.prototype.showModal = function () {
    this.setAttribute("open", "");
  };
  HTMLDialogElement.prototype.close = function () {
    this.removeAttribute("open");
    this.dispatchEvent(new Event("close"));
  };
  page = document.createElement("div");
  document.body.append(page);
  const ref = createRef<HTMLElement>() as { current: HTMLElement };
  ref.current = page;
  root = createRoot(page.appendChild(document.createElement("header")));
  act(() => root.render(<Menu root={ref} />));
});
afterEach(() => {
  act(() => root.unmount());
  page.remove();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

const open = () => press(page.querySelector('[aria-haspopup="dialog"]')!);
const over = () => act(() => vi.advanceTimersByTime(200) && undefined);

it("opens, tells the page, and closes with the cross", () => {
  const told: boolean[] = [];
  page.addEventListener("menu", (event) => told.push((event as CustomEvent<boolean>).detail));
  open();
  expect(sheet().open).toBe(true);
  press(sheet().querySelector('[aria-label="Fechar menu"]')!);
  over();
  expect(sheet().open).toBe(false);
  expect(told).toEqual([true, false]);
});

it("lists the cards in the order of the page, each with a drawing of its own", () => {
  open();
  const links = [...sheet().querySelectorAll("nav a")].map((a) => a.getAttribute("href"));
  expect(links).toEqual(SECTIONS.map(({ id }) => `#${id}`));
  expect(new Set(SECTIONS.map(({ sign }) => sign)).size).toBe(SECTIONS.length);
  // The same drawing that stands over the card, where there is one.
  tallScene(440, 793).poses.slice(1).forEach(({ face }, i) => isSign(face) && expect(SECTIONS[i].sign).toBe(face));
});

it("marks the card he is on, and closes when another is chosen", () => {
  act(() => page.dispatchEvent(new CustomEvent("walk", { detail: 3 / 7 })) && undefined);
  open();
  const current = sheet().querySelectorAll("[aria-current]");
  expect(current).toHaveLength(1);
  expect(current[0].getAttribute("href")).toBe("#projetos");
  press(sheet().querySelector('a[href="#contato"]')!);
  over();
  expect(sheet().open).toBe(false);
});

it("has WhatsApp inside, and closes with a touch outside or with Escape", () => {
  open();
  expect(sheet().querySelector(`a[href="${whatsapp}"]`)).not.toBeNull();
  press(sheet());
  over();
  expect(sheet().open).toBe(false);
  open();
  act(() => sheet().dispatchEvent(new Event("cancel", { cancelable: true })) && undefined);
  over();
  expect(sheet().open).toBe(false);
});

it("keeps swipes and keys from turning the cards behind it", () => {
  const heard = vi.fn();
  const types = ["touchstart", "touchmove", "wheel", "keydown"];
  types.forEach((type) => window.addEventListener(type, heard));
  open();
  types.forEach((type) => sheet().querySelector("nav")!.dispatchEvent(new Event(type, { bubbles: true })));
  types.forEach((type) => window.removeEventListener(type, heard));
  expect(heard).not.toHaveBeenCalled();
});
