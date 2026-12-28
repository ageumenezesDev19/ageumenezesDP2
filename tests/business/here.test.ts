import { afterEach, beforeEach, expect, it } from "vitest";
import { whereabouts } from "@/business/here";

let root: HTMLElement;
const current = () => [...root.querySelectorAll('nav [aria-current="true"]')].map((a) => a.textContent);
const address = () => window.location.pathname + window.location.search + window.location.hash;

beforeEach(() => {
  history.replaceState(null, "", "/business?ref=x");
  root = document.createElement("div");
  root.innerHTML = `
    <header class="bar"><nav><a href="#sites">Sites</a><a href="#contato">Contato</a></nav></header>
    <section id="sites"><button data-project="casa-avenca"></button></section>
    <section id="por-dentro"></section>
    <section id="contato"></section>`;
  document.body.append(root);
});
afterEach(() => root.remove());

it("lights the link of the card in sight, and only that one", () => {
  const here = whereabouts(root);
  here.pass("sites");
  expect(current()).toEqual(["Sites"]);
  here.pass("contato");
  expect(current()).toEqual(["Contato"]);
  // A card with no link of its own leaves the menu with none lit.
  here.pass("por-dentro");
  expect(current()).toEqual([]);
});

it("keeps the address on the card he stopped at", () => {
  const here = whereabouts(root);
  history.replaceState(null, "", "#sites");
  here.stand("contato");
  expect(address()).toBe("/business?ref=x#contato");
  here.stand("inicio");
  expect(address()).toBe("/business?ref=x");
});

it("does not replace the address of a project with the one of its card", () => {
  const here = whereabouts(root);
  history.replaceState(null, "", "#casa-avenca");
  here.stand("sites");
  expect(window.location.hash).toBe("#casa-avenca");
  here.stand("contato");
  here.stand("sites");
  expect(window.location.hash).toBe("#sites");
});

it("never adds a step to the way back", () => {
  const here = whereabouts(root);
  const steps = history.length;
  for (const id of ["sites", "contato", "inicio"]) here.stand(id);
  expect(history.length).toBe(steps);
});
