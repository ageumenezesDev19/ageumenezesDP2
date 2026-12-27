import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { areas } from "@/business/content";
import { projects } from "@/business/projects";
import { Services } from "@/business/Services";

/** Cards of the page an example may also point to. */
const CARDS = ["por-dentro"];

it("tells of every service who it is for, how each part works and where it can be seen", () => {
  for (const { includes, examples, lead, who, short } of areas) {
    expect(includes).toHaveLength(4);
    expect(who).not.toBe("");
    expect(lead).not.toBe(short);
    // More than a label: a sentence, three lines at most.
    for (const { name, how } of includes) expect([name, how.length > 45, how.length <= 165]).toEqual([name, true, true]);
    expect(examples.length).toBeGreaterThan(0);
    for (const { to, picture = to } of examples) {
      expect([...projects.map(({ id }) => id), ...CARDS]).toContain(to);
      expect(projects.map(({ poster }) => poster)).toContain(`/business/projetos/${picture}.webp`);
    }
  }
});

it("gives each service an address of its own, that no project or card uses", () => {
  const ids = areas.map(({ id }) => id);
  expect(new Set(ids).size).toBe(areas.length);
  for (const id of ids) expect([...projects.map((p) => p.id), "sites", "projetos", ...CARDS]).not.toContain(id);
});

it("keeps all of them in the page, for search engines and for the plain layout", () => {
  const html = renderToString(<Services open={0} onOpen={() => {}} />);
  for (const { lead, who, includes } of areas)
    for (const text of [lead, who, ...includes.flatMap(({ name, how }) => [name, how])]) expect(html).toContain(text);
});

let root: Root;
let host: HTMLElement;
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} });
  host = document.body.appendChild(document.createElement("div"));
  root = createRoot(host);
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.unstubAllGlobals();
});

it("opens one service at a time and asks for the one that was pressed", () => {
  const asked = vi.fn();
  act(() => root.render(<Services open={2} onOpen={asked} />));
  const picks = [...host.querySelectorAll<HTMLButtonElement>(".pick")];
  expect(picks.map((pick) => pick.getAttribute("aria-pressed"))).toEqual(areas.map((_, i) => String(i === 2)));
  expect(host.querySelectorAll(".service[data-on]")).toHaveLength(1);
  act(() => picks[4].click());
  expect(asked).toHaveBeenCalledWith(4);
});
