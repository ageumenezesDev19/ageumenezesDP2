/**
 * Writes the business page into its HTML after the build: the text shows before the
 * JavaScript arrives, and search engines and link previews can read it.
 */
import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { build, createServer } from "vite";

const page = new URL("../dist/business/index.html", import.meta.url);
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });

/** The sizes of the stage as a script of its own, small enough to go inside the HTML. */
async function sizes() {
  const entry = fileURLToPath(new URL("../src/business/dress.ts", import.meta.url));
  const lib = { entry, formats: ["iife"], name: "dress" };
  const [{ output }] = [await build({ configFile: false, publicDir: false, logLevel: "error", build: { write: false, lib } })].flat();
  return output[0].code.trim();
}

try {
  const { Business } = await vite.ssrLoadModule("/src/business/Business.tsx");
  const html = await readFile(page, "utf8");
  const slot = '<div id="root"></div>';
  if (!html.includes(slot)) throw new Error("dist/business/index.html has no empty root to fill");
  // First thing in the page, and gone before React looks at it: nothing is painted in the wrong place.
  const first = `<script>{const me=document.currentScript;${await sizes()}dress.dressFirst(me.parentNode);me.remove()}</script>`;
  const body = renderToString(createElement(Business)).replace(/^<div[^>]*>/, (root) => root + first);
  if (!body.includes(first)) throw new Error("the page has no root element to dress");
  await writeFile(page, html.replace(slot, () => `<div id="root">${body}</div>`));
  console.log(`business page written into the HTML (${Math.round(body.length / 1024)} kB, ${(first.length / 1024).toFixed(1)} of them script)`);
} finally {
  await vite.close();
}
