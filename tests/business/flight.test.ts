import { expect, it } from "vitest";
import { PITCH, placeAt } from "@/business/rail";
import { type Scene, tallScene, wideScene } from "@/business/scene";
import { type Slot, Windows } from "@/business/windows";

const SVG = "http://www.w3.org/2000/svg";
const still = { x: 0, y: 0 };

function flight(scene: Scene, seats: Slot[]) {
  const net = document.createElementNS(SVG, "svg");
  const add = (name: string, mark: string) => net.appendChild(document.createElementNS(SVG, name)).setAttribute(mark, "");
  for (let i = 0; i < 7; i += 1) [add("path", "data-line"), add("circle", "data-port")];
  add("circle", "data-light");
  const els = Array.from({ length: 7 }, () => document.createElement("button"));
  const windows = new Windows(els, net, () => scene);
  windows.setSlots(seats);
  return (place: number, leave = still) => {
    windows.draw(place, Infinity, leave, still);
    return els.slice(0, 6);
  };
}

const parts = (el: HTMLElement) => {
  const [x, y] = el.style.transform.match(/-?[\d.]+(?:e-\d+)?(?=px)/g)!.map(Number);
  return { x, y, size: Number(el.style.transform.match(/scale\(([\d.]+)/)![1]) };
};
const written = (el: HTMLElement) =>
  `${el.style.transform.replace(/-?\d+\.\d+/g, (v) => Number(v).toFixed(3))} ${Number(el.style.opacity).toFixed(2)}`;

/** The way from the opening into the first card is his favourite part of the page: it may not change by accident. */
it.each([
  ["a laptop", wideScene(1440, 789), 3, 0.889],
  ["a phone", tallScene(390, 664), 2, 1.4331084],
])("flies the windows into the card the way it always has, on %s", (_, scene, across, size) => {
  const at = flight(scene, Array.from({ length: 6 }, (_, i) => ({ x: 14.6 + (i % across) * 17.8, y: 24 + Math.floor(i / across) * 17.4, size })));
  const steps = Object.fromEntries([0, 0.15, 0.3, 0.5, 0.7, 0.85, 0.95, 1].map((place) => [place, at(place).map(written)]));
  expect(steps).toMatchSnapshot();
});

const column = Array.from({ length: 6 }, (_, i) => ({ x: 11.5, y: 23 + i * 6.2, size: 0.48 }));

it("lands them where they stay: one movement, and nothing after it", () => {
  const scene = wideScene(1440, 789);
  const at = flight(scene, column);
  const down = [0, 0.3, 0.6, 1].map((place) => at(place).map(parts)).at(-1)!;
  const { u, left, top, window: pane } = scene;
  down.forEach(({ x, y, size }, i) => {
    expect((x - left) / u + pane.width / 2).toBeCloseTo(column[i].x, 2);
    expect((y - top) / u + pane.height / 2).toBeCloseTo(column[i].y, 2);
    expect(size).toBeCloseTo(column[i].size, 3);
  });
  for (let i = 0; i < 90; i += 1) expect(at(1).map(parts)).toEqual(down);
});

it("follows the finger back to the opening without running ahead of it", () => {
  const scene = tallScene(390, 844);
  const at = flight(scene, Array.from({ length: 6 }, (_, i) => ({ x: 20 + (i % 3) * 30, y: 45 + Math.floor(i / 3) * 24, size: 0.82 })));
  let before = at(1).map(parts);
  let far = 0;
  // Ten pixels of the finger at a time, over the width of the card.
  for (let way = 1; way > 0; way -= 10 / (PITCH * scene.u)) {
    const now = at(placeAt(way)).map(parts);
    now.forEach(({ x, y }, i) => (far = Math.max(far, Math.hypot(x - before[i].x, y - before[i].y))));
    before = now;
  }
  expect(far).toBeLessThan(45);
});

it("stops the work when the card is gone, up or to the side", () => {
  const at = flight(wideScene(1440, 789), column);
  for (const leave of [{ x: 0, y: -90 }, { x: -100, y: 0 }]) {
    expect(at(1).every((el) => el.hasAttribute("data-docked"))).toBe(true);
    expect(at(1, leave).some((el) => el.hasAttribute("data-docked"))).toBe(false);
  }
});

it("hides the name on a window that landed, because the menu has it beside", () => {
  const at = flight(wideScene(1440, 789), column);
  expect(at(0).some((el) => el.hasAttribute("data-docked"))).toBe(false);
  expect(at(1).every((el) => el.hasAttribute("data-docked"))).toBe(true);
  expect(at(0).some((el) => el.hasAttribute("data-docked"))).toBe(false);
});
