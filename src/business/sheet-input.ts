const OWN = ["touchstart", "touchmove", "touchend", "wheel", "keydown"];
const keep = (event: Event) => event.stopPropagation();

/** The page behind turns its cards with these: over a sheet they belong to the sheet. Returns the way to undo it. */
export function keepInput(sheet: HTMLElement) {
  OWN.forEach((type) => sheet.addEventListener(type, keep, { passive: true }));
  return () => OWN.forEach((type) => sheet.removeEventListener(type, keep));
}

const SCROLLS = ["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End"];
/** For a sheet with nothing to scroll: the browser would scroll the page behind it, and turn its cards. */
export function holdPage(sheet: HTMLElement) {
  const wheel = (event: WheelEvent) => {
    if (!event.ctrlKey) event.preventDefault();
  };
  const key = (event: KeyboardEvent) => {
    const pressed = event.key === " " && (event.target as Element).closest("a, button");
    if (SCROLLS.includes(event.key) || (event.key === " " && !pressed)) event.preventDefault();
  };
  sheet.addEventListener("wheel", wheel, { passive: false });
  sheet.addEventListener("keydown", key);
  return () => {
    sheet.removeEventListener("wheel", wheel);
    sheet.removeEventListener("keydown", key);
  };
}
