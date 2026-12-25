import { useEffect, useRef } from "react";
import { clamp, easeInOut } from "./digits";
import { MARK, TALL, toPath, triangles } from "./fractal";

const WHOLE = toPath(triangles(3));
const OUTLINE = toPath(triangles(0));
/** Lit from the base up, one by one. */
const PIECES = triangles(3)
  .sort((a, b) => b.y - a.y || a.x - b.x)
  .map((t) => toPath([t]));
const CORNERS = [
  [MARK.x, MARK.y],
  [MARK.x - MARK.side / 2, MARK.y + MARK.side * TALL],
  [MARK.x + MARK.side / 2, MARK.y + MARK.side * TALL],
];
const OPENING = 2.2;
/** A finger has no way to rest on it: a tap dives this many seconds, or for as long as the way home takes. */
const TAP = 1.5;
const LONGEST = 5;

/**
 * The official mark. It splits into itself on arrival, dives into itself under the
 * pointer or after a tap, and lights up with how much of the page has gone by.
 */
export function Logo() {
  const ref = useRef<SVGSVGElement>(null);

  useEffect(() => {
    const svg = ref.current!;
    const part = <T extends Element>(name: string) => svg.querySelector<T>(`[data-${name}]`)!;
    const [shape, lit, ghost, typed, cursor] = ["shape", "lit", "ghost", "typed", "cursor"].map((n) => part(n));
    const link = svg.closest("a")!;
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let start = calm || window.scrollY > 4 ? -Infinity : performance.now();
    let inside = false;
    let dive = 0;
    let corner = 0;
    let haze = 0;
    let last = 0;
    let frame = 0;

    /** When a tap runs out, and whether it is taking him home. */
    let until = -Infinity;
    let homeward = false;
    let share = 0;
    let walked: number | null = null;
    const light = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      const before = share;
      share = walked ?? (room > 0 ? clamp(window.scrollY / room) : 0);
      // There already, or off to another card.
      if (homeward && (share < 0.002 || share > before)) {
        homeward = false;
        until = -Infinity;
      }
      lit.setAttribute("d", PIECES.slice(0, Math.round(share * PIECES.length)).join(""));
    };

    const tick = (now: number) => {
      const time = (now - start) / 1000;
      const elapsed = Math.min(40, now - last) / 1000;
      last = now;
      if (time < OPENING) {
        const depth = [0, 1, 2].reduce((sum, i) => sum + easeInOut((time - 0.1 - i * 0.36) / 0.44), 0);
        const at = 258 + easeInOut((time - 1.25) / 0.5) * 125;
        shape.setAttribute("d", toPath(triangles(depth)));
        typed.setAttribute("width", String(Math.max(0, at - 264)));
        cursor.setAttribute("x", String(at));
        frame = requestAnimationFrame(tick);
        return;
      }
      typed.setAttribute("width", "115");
      cursor.setAttribute("x", "383");
      const held = inside || now < until;
      const diving = held || dive > 0;
      haze += ((diving ? 0.2 : 0) - haze) * 0.14;
      ghost.setAttribute("opacity", haze.toFixed(3));
      lit.setAttribute("opacity", diving ? "0" : "1");
      if (diving) {
        dive += elapsed * (inside ? 0.7 : held ? 1.1 : 1.6);
        if (dive >= 1) {
          corner = (corner + 1) % CORNERS.length;
          dive = held ? dive - 1 : 0;
        }
      }
      const [x, y] = CORNERS[corner];
      shape.setAttribute("d", dive ? toPath(triangles(3 + dive)) : WHOLE);
      shape.setAttribute("transform", dive ? `translate(${x} ${y}) scale(${2 ** dive}) translate(${-x} ${-y})` : "");
      frame = diving || haze > 0.004 ? requestAnimationFrame(tick) : 0;
    };

    const wake = () => {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(tick);
    };
    const enter = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || calm) return;
      inside = true;
      wake();
    };
    const tap = (event: MouseEvent) => {
      // A mouse is over it already, and a keyboard has no use for it.
      if (inside || calm || !event.detail) return;
      homeward = share >= 0.002;
      until = performance.now() + (homeward ? LONGEST : TAP) * 1000;
      wake();
    };
    const leave = () => {
      inside = false;
    };

    light();
    if (start > 0) frame = requestAnimationFrame(tick);
    link.addEventListener("pointerenter", enter);
    link.addEventListener("pointerleave", leave);
    link.addEventListener("click", tap);
    // The stage says how far he has walked: a phone turns cards without scrolling the page.
    const page = svg.closest(".biz");
    const walk = (event: Event) => {
      walked = (event as CustomEvent<number>).detail;
      light();
    };
    page?.addEventListener("walk", walk);
    window.addEventListener("scroll", light, { passive: true });
    window.addEventListener("resize", light);
    return () => {
      cancelAnimationFrame(frame);
      link.removeEventListener("pointerenter", enter);
      link.removeEventListener("pointerleave", leave);
      link.removeEventListener("click", tap);
      page?.removeEventListener("walk", walk);
      window.removeEventListener("scroll", light);
      window.removeEventListener("resize", light);
    };
  }, []);

  return (
    <svg ref={ref} viewBox="83 187.58 346 136.84" className="logo" aria-hidden="true">
      <clipPath id="logo-a">
        <path d={OUTLINE} />
      </clipPath>
      <clipPath id="logo-m">
        <rect data-typed="" x="258" y="187.58" width="115" height="136.84" />
      </clipPath>
      <path data-ghost="" d={OUTLINE} fill="#F5F7FA" opacity="0" />
      <g clipPath="url(#logo-a)">
        <path data-shape="" d={WHOLE} fill="#F5F7FA" fillRule="evenodd" />
      </g>
      <path data-lit="" d="" fill="#F59E0B" />
      <path
        clipPath="url(#logo-m)"
        d="M273 334.42V187.58L315 270.42L357 187.58V334.42"
        fill="none"
        stroke="#F59E0B"
        strokeWidth="28"
        strokeMiterlimit="10"
      />
      <rect data-cursor="" className="cursor" x="383" y="302" width="46" height="22.4" fill="#F59E0B" />
    </svg>
  );
}
