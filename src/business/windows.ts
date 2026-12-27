import { clamp, easeInOut, easeOut, lerp } from "./digits";
import type { Scene } from "./scene";

/** The tilt of his cover: every window faces the same way, so they share one space. */
const TILT = { x: 8, y: -21 };
const EYE = 90;
/** Seconds the light takes to run along a wire. */
const RUN = 0.9;
/** Closer to the opening than this, the line that makes his photo is through. */
const WHOLE = 0.02;
/** Seconds into the opening when the windows come out, one after the other, connect and get to work. */
const ARRIVAL = { start: 2.75, step: 0.08, span: 0.8, wired: 3.7, working: 5.2 };

export type Point = { x: number; y: number };
export type Slot = Point & { size: number };
type Now = { x: number; y: number; size: number; turn: number };

/** The corners of a wire, from behind him to the port of its window. */
export function wirePoints({ places, home }: Pick<Scene, "places" | "home">, i: number, port: Point): Point[] {
  const { rise, bend, from = 0 } = places[i].route;
  if (rise !== undefined) return [{ x: rise, y: from }, { x: rise, y: port.y }, port];
  if (bend !== undefined) return [{ x: home.x, y: from }, { x: bend, y: from }, { x: bend, y: port.y }, port];
  return [{ x: home.x, y: port.y }, port];
}

/** The same corners as a path, rounded. */
function drawn(points: Point[], radius: number) {
  let d = `M${points[0].x} ${points[0].y}`;
  for (let i = 1; i < points.length - 1; i += 1) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const toward = (p: Point) => {
      const far = Math.hypot(p.x - b.x, p.y - b.y) || 1;
      const k = Math.min(radius, far / 2) / far;
      return `${b.x + (p.x - b.x) * k} ${b.y + (p.y - b.y) * k}`;
    };
    d += `L${toward(a)}Q${b.x} ${b.y} ${toward(c)}`;
  }
  const end = points[points.length - 1];
  return `${d}L${end.x} ${end.y}`;
}

/** The floating windows: out from behind him, then into the card as he moves aside. */
export class Windows {
  private now: Now[];
  private near: number[];
  private dim: number[];
  private slots: Slot[] = [];
  private since = 0;
  private lit = -1;
  /** Without him there is nothing to hang from. Once he is back, the wires come out of him again. */
  private away = false;
  private back = -Infinity;
  private wires: SVGPathElement[];
  private ports: SVGCircleElement[];
  private light: SVGCircleElement;
  chosen = -1;

  constructor(
    private els: HTMLElement[],
    private net: SVGElement,
    private scene: () => Scene,
  ) {
    this.now = els.map(() => ({ ...scene().home, size: 0, turn: 1 }));
    this.near = els.map(() => 0);
    this.dim = els.map(() => 0);
    this.wires = [...net.querySelectorAll<SVGPathElement>("[data-line]")];
    this.ports = [...net.querySelectorAll<SVGCircleElement>("[data-port]")];
    this.light = net.querySelector("[data-light]")!;
  }

  /** Centres of the empty frames in the card, and how large a window is in each, in board units. */
  setSlots(slots: Slot[]) {
    this.slots = slots;
  }

  draw(place: number, clock: number, leave: Point, swing: Point, docks = true, him = place) {
    const { u, left, top, places, home, window: pane, header, tall } = this.scene();
    // With no card to dock in, they go back behind him the way they came.
    const time = docks ? clock : Math.min(clock, ARRIVAL.start + 1.3 * (1 - clamp(place / 0.32)));
    this.els.forEach((el, i) => {
      const at = places[i];
      if (!at) {
        el.style.visibility = "hidden";
        return;
      }
      const slot = docks ? this.slots[i] : undefined;
      const born = easeOut((time - ARRIVAL.start - i * ARRIVAL.step) / ARRIVAL.span);
      const fly = easeInOut((place - i * 0.035) / 0.72);
      const wanted = this.chosen === i && place < 0.15 ? 1 : 0;
      this.near[i] += (wanted - this.near[i]) * 0.16;
      const near = this.near[i];
      const drift = (1 - fly) * at.depth;
      const now = this.now[i];
      // The chosen one grows away from him, so its wire only gets clearer.
      const aside = near * pane.width * 0.05 * (at.port === "left" ? 1 : -1) * (tall ? 0 : 1);
      now.x = lerp(home.x, at.x, born) - swing.x * 1.1 * drift + aside;
      now.y = lerp(home.y, at.y, born) - swing.y * 0.8 * drift;
      now.size = lerp(0.3, 1, born) * (1 + near * (tall ? 0.06 : 0.12));
      // Both columns face him.
      now.turn = lerp(1.5, tall ? 0.45 : 0.8, born) * (at.port === "left" ? 1 : -1) * (1 - near * 0.72);
      let shown = clamp(born * 3);
      this.dim[i] += ((this.chosen >= 0 && place < 0.15 && !wanted ? 0.42 : 0) - this.dim[i]) * 0.16;
      if (slot) {
        now.x = lerp(now.x, slot.x, fly) + leave.x;
        now.y = lerp(now.y, slot.y, fly) + leave.y;
        now.size = lerp(now.size, slot.size, fly);
        now.turn *= 1 - fly;
        // Same edge as the text of the card it is docked in.
        if (leave.y < 0) shown *= clamp((now.y - pane.height * 0.4 + top / u - header) / 4);
      } else shown *= 1 - clamp(place * 3);
      const x = left + (now.x - pane.width / 2) * u;
      const y = top + (now.y - pane.height / 2) * u;
      el.style.transform = `translate3d(${x}px, ${y}px, 0) perspective(${EYE * u}px) rotateY(${TILT.y * now.turn}deg) rotateX(${TILT.x * Math.abs(now.turn)}deg) scale(${now.size})`;
      el.style.opacity = String(shown);
      el.style.setProperty("--dim", this.dim[i].toFixed(3));
      el.style.visibility = shown < 0.01 ? "hidden" : "visible";
      // In its place, and with the card in sight: a card that left takes the work with it.
      el.toggleAttribute("data-docked", !!slot && fly > 0.6 && shown > 0.01 && Math.abs(leave.x) < 60);
      el.toggleAttribute("data-home", place < WHOLE && time > ARRIVAL.working);
      el.style.zIndex = near > 0.3 ? "59" : String(45 + (i % 2));
      el.style.pointerEvents = place < 0.15 && time > ARRIVAL.start + 0.5 ? "" : "none";
    });
    this.connect(place, time, him);
  }

  /**
   * One network with one rule: every window hangs from him. The wires lie under all the
   * windows and run through the gaps, so nothing ever covers one but its own two ends.
   */
  private connect(place: number, time: number, him: number) {
    const { u, left, top, places } = this.scene();
    const shown = 1 - clamp(place * 9);
    if (shown === 0) this.away = true;
    else if (this.away && him <= WHOLE) {
      this.away = false;
      this.back = performance.now();
    }
    this.net.style.visibility = shown > 0 && !this.away && time > ARRIVAL.wired ? "visible" : "hidden";
    if (this.net.style.visibility === "hidden") return;
    this.net.style.opacity = String(shown);
    if (this.chosen !== this.lit) {
      this.lit = this.chosen;
      this.since = performance.now();
      this.wires.forEach((wire, i) => {
        wire.toggleAttribute("data-on", i === this.lit);
        this.ports[i].toggleAttribute("data-on", i === this.lit);
      });
      this.light.style.visibility = this.lit < 0 ? "hidden" : "inherit";
    }
    const since = Math.min(time - ARRIVAL.wired, (performance.now() - this.back) / 1000);
    this.wires.forEach((wire, i) => {
      // A phone has no room for triangulo.ts, nor for its wire.
      wire.style.visibility = this.ports[i].style.visibility = places[i] ? "inherit" : "hidden";
      if (!places[i]) return;
      const port = this.port(i);
      const px = (p: Point) => ({ x: left + p.x * u, y: top + p.y * u });
      const points = wirePoints(this.scene(), i, port).map(px);
      wire.setAttribute("d", drawn(points, 1.3 * u));
      wire.style.strokeDashoffset = String(1 - easeInOut((since - i * 0.06) / 0.6));
      const end = points[points.length - 1];
      this.ports[i].setAttribute("cx", String(end.x));
      this.ports[i].setAttribute("cy", String(end.y));
      this.ports[i].style.opacity = String(clamp((since - i * 0.06 - 0.5) / 0.2));
      if (i !== this.lit) return;
      const run = ((performance.now() - this.since) / 1000 / RUN) % 1;
      const dot = wire.getPointAtLength(wire.getTotalLength() * run);
      this.light.setAttribute("cx", String(dot.x));
      this.light.setAttribute("cy", String(dot.y));
    });
  }

  /** Middle of the side that faces him, through the browser's own projection. */
  private port(i: number): Point {
    const { places, window: pane } = this.scene();
    const { x, y, size, turn } = this.now[i];
    const angle = (TILT.y * turn * Math.PI) / 180;
    const dx = (places[i].port === "left" ? -0.5 : 0.5) * pane.width * size;
    const k = EYE / (EYE + dx * Math.sin(angle));
    return { x: x + dx * Math.cos(angle) * k, y };
  }
}
