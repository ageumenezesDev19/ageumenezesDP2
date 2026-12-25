/**
 * Writes the business page into its HTML after the build: the text shows before the
 * JavaScript arrives, and search engines and link previews can read it.
 */
import { readFile, writeFile } from "node:fs/promises";
import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { createServer } from "vite";

const page = new URL("../dist/business/index.html", import.meta.url);
const vite = await createServer({ server: { middlewareMode: true }, appType: "custom", logLevel: "error" });

try {
  const { Business } = await vite.ssrLoadModule("/src/business/Business.tsx");
  const { WIDE } = await vite.ssrLoadModule("/src/business/stage.ts");
  const html = await readFile(page, "utf8");
  const slot = '<div id="root"></div>';
  if (!html.includes(slot)) throw new Error("dist/business/index.html has no empty root to fill");
  // Chosen before the first paint, or a large screen would show the phone layout for a moment.
  const mode = `<script>matchMedia(${JSON.stringify(WIDE)}).matches&&(document.querySelector(".biz").dataset.mode="wide")</script>`;
  const body = renderToString(createElement(Business));
  await writeFile(page, html.replace(slot, () => `<div id="root">${body}</div>${mode}`));
  console.log(`business page written into the HTML (${Math.round(body.length / 1024)} kB)`);
} finally {
  await vite.close();
}
