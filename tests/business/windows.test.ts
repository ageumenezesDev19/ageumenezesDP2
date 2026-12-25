import { expect, it } from "vitest";
import { type Scene, tallScene, wideScene } from "@/business/scene";
import { Windows } from "@/business/windows";

it("leaves no wire behind when a window has no place in the new size", () => {
  const svg = (name: string, mark: string) => {
    const el = document.createElementNS("http://www.w3.org/2000/svg", name);
    el.setAttribute(mark, "");
    return el;
  };
  const net = svg("svg", "data-net");
  for (let i = 0; i < 7; i += 1) net.append(svg("path", "data-line"), svg("circle", "data-port"));
  net.append(svg("circle", "data-light"));
  const panes = Array.from({ length: 7 }, () => document.createElement("div"));
  const draw = (scene: Scene) => {
    new Windows(panes, net, () => scene).draw(0, 60, { x: 0, y: 0 }, { x: 0, y: 0 });
    return [...net.querySelectorAll<SVGPathElement>("[data-line]")].filter((wire) => wire.style.visibility !== "hidden").length;
  };
  expect(draw(wideScene(1440, 800))).toBe(7);
  expect(draw(tallScene(975, 925))).toBe(6);
  expect(draw(wideScene(1440, 800))).toBe(7);
});
