import { lyingScene, type Scene, tallScene, wideScene } from "./scene";

/** Room for the composed stage and no request for less motion. Otherwise, a plain page. */
export const WIDE = "(min-width: 960px) and (min-height: 560px) and (min-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference)";
/**
 * The same stage standing up, for any window about as tall as it is wide. Without it, or with less motion asked for, a page that scrolls.
 * No phone is three times as tall as it is wide: a window like that is read all at once, as search engines do, and gets the plain page.
 */
export const TALL = "(max-aspect-ratio: 1249/1000) and (min-aspect-ratio: 1/3) and (min-height: 500px) and (prefers-reduced-motion: no-preference)";

/** A phone on its side. */
export const LYING = "(min-width: 560px) and (min-height: 260px) and (max-height: 559px) and (min-aspect-ratio: 5/4) and (prefers-reduced-motion: no-preference)";
/** A phone either way: turning it only moves things to other places. */
export const PHONE = `${TALL}, ${LYING}`;

export function phoneScene(root: HTMLElement) {
  if (matchMedia(TALL).matches) return tallScene();
  const style = getComputedStyle(root);
  const notch = ["--notch-left", "--notch-right"].map((side) => parseFloat(style.getPropertyValue(side)) || 0);
  return lyingScene(window.innerWidth, window.innerHeight, Math.max(...notch));
}

/** Tells the styles which scene it is and its sizes. */
export function dress(root: HTMLElement, { tall, lying, u, left, top, card, portrait, poses, window: pane }: Scene) {
  const sizes = {
    "--u": `${u}px`,
    "--edge": `${left}px`,
    "--rise": `${top}px`,
    "--card-y": card.y,
    "--card-h": card.height,
    "--him-w": portrait.width,
    "--him-h": portrait.height,
    "--pane-w": pane.width,
    "--pane-h": pane.height,
    "--about": poses[5].y - card.y - 2,
    "--last": poses[7].size * portrait.height,
  };
  root.dataset.mode = tall ? "tall" : "wide";
  root.toggleAttribute("data-lying", !!lying);
  root.dataset.staged = "";
  for (const [name, value] of Object.entries(sizes)) root.style.setProperty(name, String(value));
}

/** Runs from the HTML, before anything is painted and long before the rest of the script gets there. */
export function dressFirst(root: HTMLElement) {
  if (matchMedia(WIDE).matches) dress(root, wideScene());
  else if (matchMedia(PHONE).matches) dress(root, phoneScene(root));
  else return;
  // Without the page's own script there is no stage: the plain page shows everything. A blocked visitor counter is not that.
  const undress = ({ target }: Event) => {
    if (!(target instanceof HTMLScriptElement) || target.type !== "module") return;
    delete root.dataset.staged;
    delete root.dataset.mode;
    delete root.dataset.lying;
    delete root.dataset.opening;
    root.removeAttribute("style");
  };
  addEventListener("error", undress, true);
}
