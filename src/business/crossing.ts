import { type Cell, clamp, density, easeInOut, lerp, makeStamps, type Stamps, stampCell } from "./digits";

/** One digit's trip, in shares of the scroll between two stops. */
const LEAVE = { from: 0.03, over: 0.2 };
const ARRIVE = { from: 0.72, over: 0.22 };
const TRIP = 0.4;

/** Where the line that turns him into numbers is, and the one that turns numbers into him. */
export const leaving = (f: number) => clamp((f - LEAVE.from) / LEAVE.over);
export const arriving = (f: number) => clamp((f - ARRIVE.from) / ARRIVE.over);

/** A digit sets off after the line has passed it and lands before the other line comes. */
export function trip(y: number, chance: number, f: number) {
  const start = LEAVE.from + LEAVE.over * y + 0.02 + chance * 0.08;
  return easeInOut((f - start) / TRIP);
}

export type Pose = { x: number; y: number; width: number; height: number };
/** `spare` tells which end already has a number in that same place, when one side has fewer. */
type Traveller = { from: Cell; to: Cell; chance: number; bend: number; spare: { from: boolean; to: boolean } };

/** The same draw for the same digit on every frame, with no pattern between neighbours. */
const luck = (i: number) => {
  let n = Math.imul(i + 1, 0x9e3779b1);
  n = Math.imul(n ^ (n >>> 15), 0x85ebca6b);
  return ((n ^ (n >>> 13)) >>> 0) / 2 ** 32;
};

/** Pairs two pictures row by row, so hair goes to hair and shirt to shirt. */
export function pair(from: Cell[], to: Cell[]): Traveller[] {
  const order = (cells: Cell[]) => [...cells].sort((p, q) => p.y - q.y || p.x - q.x);
  const [a, b] = [order(from), order(to)];
  const count = Math.max(a.length, b.length);
  const at = (cells: Cell[], i: number) => Math.floor((i * cells.length) / count);
  return Array.from({ length: count }, (_, i) => ({
    from: a[at(a, i)],
    to: b[at(b, i)],
    spare: { from: i > 0 && at(a, i) === at(a, i - 1), to: i > 0 && at(b, i) === at(b, i - 1) },
    chance: ((i * 7919) % 997) / 997,
    bend: (((i * 104729) % 1009) / 1009 - 0.5) * 2,
  }));
}

/** A drawing has far fewer numbers than a photo: the rest come out of them, or go into them. */
const thin = (spare: Traveller["spare"], way: number) => (spare.from ? clamp(way / 0.35) : 1) * (spare.to ? 1 - clamp((way - 0.6) / 0.35) : 1);

type Spot = { x: number; y: number };
/**
 * Where a number is on its way from one picture to the next. In the same place they open
 * out from his face and close on the new one; to another place they go straight there.
 */
export function onTheWay(a: Spot, b: Spot, from: Pose, to: Pose, way: number, bend: number): Spot {
  const width = lerp(from.width, to.width, way);
  const height = lerp(from.height, to.height, way);
  const lift = Math.sin(Math.PI * way);
  const still = Math.hypot(from.x - to.x, from.y - to.y) < 1;
  const open = still ? lift * 0.42 : 0;
  return {
    x: lerp(from.x + a.x * from.width, to.x + b.x * to.width, way) + (lerp(a.x, b.x, way) - 0.5) * open * width + bend * lift * width * 0.06,
    y: lerp(from.y + a.y * from.height, to.y + b.y * to.height, way) + (lerp(a.y, b.y, way) - 0.5) * open * height,
  };
}

/** Size of a number at each end, and whether a line has to undo or make a photo there. */
export type Ends = { size: [number, number]; photo: [boolean, boolean] };

/** Where his name is, and how loud numbers may be there: silent while it can be read. `shown` is for all of them. */
export type Name = { top: number; bottom: number; loud: number; shown: number };

/** Draws what is only numbers. Solid photo before the line, solid photo after it. */
export class Crossing {
  private stamps: Stamps | null = null;
  private pairs = new Map<string, Traveller[]>();
  private shown = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private rows: number,
  ) {}

  /** Largest height a portrait takes: stamps are made for it and only ever shrink. */
  resize(portrait: number) {
    this.stamps = makeStamps((portrait / this.rows) * 1.08, density());
  }

  forget() {
    this.pairs.clear();
  }

  clear() {
    if (!this.shown) return;
    this.shown = false;
    this.wipe();
    this.canvas.style.visibility = "hidden";
  }

  draw(key: string, cells: [Cell[], Cell[]], from: Pose, to: Pose, f: number, full: number, { size, photo }: Ends) {
    if (!this.stamps || !cells[0]?.length || !cells[1]?.length) return;
    let list = this.pairs.get(key);
    if (!list) this.pairs.set(key, (list = pair(...cells)));
    this.shown = true;
    this.canvas.style.visibility = "visible";
    const c = this.canvas.getContext("2d")!;
    const ratio = density();
    this.wipe();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const [out, back] = [leaving(f), arriving(f)];
    const spread = Math.min(from.width, to.width) * 0.12 + full * 0.03;
    for (const { from: a, to: b, chance, bend, spare } of list) {
      if (out < 1 && a.y > out) continue;
      if (back > 0 && b.y < back) continue;
      const way = trip(a.y, chance, f);
      const arc = Math.sin(Math.PI * way) * spread;
      const x = lerp(from.x + a.x * from.width, to.x + b.x * to.width, way) + bend * arc;
      const y = lerp(from.y + a.y * from.height, to.y + b.y * to.height, way) + (chance - 0.5) * arc;
      const fade = thin(spare, way);
      if (fade > 0.02) stampCell(c, this.stamps, way < 0.5 ? a : b, x, y, fade, lerp(size[0], size[1], way) / this.stamps.size);
    }
    if (photo[0] && out > 0 && out < 1) this.line(c, from, out);
    if (photo[1] && back > 0 && back < 1) this.line(c, to, back);
  }

  /** On a phone: what there was comes apart, and its numbers become what is next. */
  turn(key: string, cells: [Cell[], Cell[]], from: Pose, to: Pose, { f, undone, made, go, span }: { f: number; undone: number; made: number; go: number; span: number }, { size, photo }: Ends, name: Name) {
    if (!this.stamps || !cells[0]?.length || !cells[1]?.length) return;
    let list = this.pairs.get(key);
    if (!list) this.pairs.set(key, (list = pair(...cells)));
    this.shown = true;
    this.canvas.style.visibility = "visible";
    this.wipe();
    const c = this.canvas.getContext("2d")!;
    const ratio = density();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    list.forEach(({ from: a, to: b, bend, spare }, i) => {
      if (undone < 1 && a.y > undone) return;
      if (made > 0 && b.y < made) return;
      const way = easeInOut((f - go - luck(i) * 0.025) / span);
      const cell = way < 0.5 ? a : b;
      const { x, y } = onTheWay(a, b, from, to, way, bend);
      const fade = thin(spare, way) * name.shown * (y > name.top && y < name.bottom ? name.loud : 1);
      if (fade > 0.02) stampCell(c, this.stamps!, cell, x, y, fade, lerp(size[0], size[1], way) / this.stamps!.size);
    });
    if (undone > 0 && undone < 1 && photo[0]) this.line(c, from, undone, name.shown);
    if (made > 0 && made < 1 && photo[1]) this.line(c, to, made, name.shown);
  }

  /** In the canvas's own pixels: with the browser zoomed out they are fewer than the page's. */
  private wipe() {
    const c = this.canvas.getContext("2d")!;
    c.resetTransform();
    c.clearRect(0, 0, this.canvas.width, this.canvas.height);
  }

  private line(c: CanvasRenderingContext2D, at: Pose, share: number, shown = 1) {
    const glow = c.createLinearGradient(at.x, 0, at.x + at.width, 0);
    glow.addColorStop(0.08, "rgba(245,158,11,0)");
    glow.addColorStop(0.5, "#FFD27A");
    glow.addColorStop(0.92, "rgba(245,158,11,0)");
    c.globalAlpha = shown;
    c.fillStyle = glow;
    c.fillRect(at.x, at.y + at.height * share - 1, at.width, 2);
  }
}
