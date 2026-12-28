import { type RefObject, useEffect, useState } from "react";
import { turnOf } from "./Art";
import { areas } from "./content";

/** On the opening they take turns, from one side of him to the other. */
const CODE = areas.length;
const ORDER = [0, CODE, 1, 4, 2, 5, 3];
/** Seconds to write the few lines of the triangle and run them, as timed in business.css. */
const WRITING = 6;
type Where = "home" | "card" | null;

/** Which window is at work: one at a time on the opening, unless someone chose one, and the open service in the card. */
export function useWork(group: RefObject<HTMLElement | null>, area: number, service: number) {
  const [where, setWhere] = useState<Where>(null);
  const [turn, setTurn] = useState(0);
  const now = ORDER[turn];

  useEffect(() => {
    const windows = [...group.current!.querySelectorAll("[data-window]:not([data-code])")];
    const look = () => setWhere(windows.every((el) => el.hasAttribute("data-home")) ? "home" : windows[service].hasAttribute("data-docked") ? "card" : null);
    look();
    const flight = new MutationObserver(look);
    for (const el of windows) flight.observe(el, { attributes: true, attributeFilter: ["data-home", "data-docked"] });
    return () => flight.disconnect();
  }, [group, service]);

  const resting = where === "home" && area < 0;
  useEffect(() => {
    if (!resting) return;
    // A phone has no room for the code.
    const coded = now !== CODE || group.current!.querySelector("[data-code]")!.hasAttribute("data-home");
    const takes = now === CODE ? WRITING : turnOf(now);
    const done = window.setTimeout(() => setTurn((last) => (last + 1) % ORDER.length), coded ? takes * 1000 : 0);
    return () => window.clearTimeout(done);
  }, [group, resting, now]);

  if (where === "card") return service;
  return where === "home" ? (area < 0 ? now : area) : -1;
}
