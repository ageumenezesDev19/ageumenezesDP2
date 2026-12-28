import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ProjectGallery } from "@/business/ProjectGallery";
import { projects } from "@/business/projects";

let box: HTMLDivElement;
let root: Root;
const show = (group: "site" | "sistema") => {
  const page = { current: document.createElement("div") };
  act(() => root.render(<ProjectGallery projects={projects.filter((p) => p.group === group)} root={page} />));
};

beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("matchMedia", () => ({ matches: false, addEventListener() {}, removeEventListener() {} }));
  vi.stubGlobal("IntersectionObserver", class { observe() {} disconnect() {} });
  box = document.body.appendChild(document.createElement("div"));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
  vi.unstubAllGlobals();
});

it("says beside the link that each site is a demonstration", () => {
  show("site");
  const sites = [...box.querySelectorAll<HTMLButtonElement>("[data-project]")];
  expect(sites).toHaveLength(3);
  for (const site of sites) {
    act(() => site.click());
    const link = box.querySelector("a.link")!;
    expect(link.textContent).toBe(`Abrir ${site.textContent}`);
    expect(link.nextElementSibling?.textContent).toBe("Demonstração");
  }
});

it("does not say it of the systems", () => {
  show("sistema");
  for (const system of box.querySelectorAll<HTMLButtonElement>("[data-project]")) {
    act(() => system.click());
    expect(box.querySelector(".tag")).toBeNull();
  }
});

it("says under the film of the client's system, and of no other, that it is not the real one", () => {
  show("sistema");
  for (const { id, title, short } of projects.filter((p) => p.group === "sistema")) {
    act(() => box.querySelector<HTMLButtonElement>(`[data-project="${id}"]`)!.click());
    expect([short ?? title, !!box.querySelector(".sample")]).toEqual([short ?? title, id === "crm"]);
  }
});
