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

/** One number between a photo and a drawing. Many share a place in the drawing: only the first of them is seen there. */
type Drop = { face: Cell; mark: Cell; chance: number; bend: number; first: boolean };

/** Each number of the photo with the one of the drawing it is closest to, so that no two ways cross. */
export function pour(face: Cell[], drawing: Cell[]): Drop[] {
  const rank = (cells: Cell[]) => {
    const order = [...cells].sort((p, q) => p.y - q.y);
    return new Map(order.map((cell, i) => [cell, i / cells.length]));
  };
  const [high, low] = [rank(face), rank(drawing)];
  const drops = face.map((cell, i): Drop => {
    const far = (mark: Cell) => (mark.x - cell.x) ** 2 + (low.get(mark)! - high.get(cell)!) ** 2;
    const mark = drawing.reduce((best, other) => (far(other) < far(best) ? other : best));
    return { face: cell, mark, chance: luck(i), bend: (luck(i + 7919) - 0.5) * 2, first: false };
  });
  // The last to leave the drawing is the one that stands there until then.
  for (const mark of drawing) {
    const here = drops.filter((drop) => drop.mark === mark);
    if (here.length) here.reduce((a, b) => (setsOff(b) < setsOff(a) ? b : a)).first = true;
    else drops.push({ face: face[Math.floor(low.get(mark)! * face.length)], mark, chance: 0, bend: 0, first: true });
  }
  return drops;
}

/** Counted from the photo, when a number leaves it: soon after the line has passed its row. */
const setsOff = ({ face, chance }: Pick<Drop, "face" | "chance">) => 0.05 + 0.24 * face.y + chance * 0.08;
/** Back to the opening, when each column sets off, counted from his photo. */
const SWEEP = { from: 0.14, over: 0.2 };
/** How far a number is from the photo, 0 to 1. */
export const fallen = (drop: Pick<Drop, "face" | "chance">, far: number) => easeInOut((far - setsOff(drop)) / 0.42);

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

/** The colour of the page around his name, as the outline of each number: white ones would be lost on its white letters. */
const BEHIND = "#17213b";

/** Draws what is only numbers. Solid photo before the line, solid photo after it. */
export class Crossing {
  private stamps: Stamps | null = null;
  /** One set for each size on a phone: drawn as they are, never stretched, they stay sharp. */
  private exact = new Map<number, Stamps>();
  private pairs = new Map<string, Traveller[]>();
  private drops = new Map<string, Drop[]>();
  private shown = false;

  constructor(
    private canvas: HTMLCanvasElement,
    private rows: number,
  ) {}

  /** Largest height a portrait takes: stamps are made for it and only ever shrink. */
  resize(portrait: number) {
    this.stamps = makeStamps((portrait / this.rows) * 1.08, density());
    this.exact.clear();
  }

  forget() {
    this.pairs.clear();
    this.drops.clear();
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

  /** On a phone: what there was comes apart, and its numbers become what is next. `shown` is how much of them is there, `solid` whether each hides what it passes over, `sweeps` whether they come down as one sheet. */
  turn(key: string, cells: [Cell[], Cell[]], from: Pose, to: Pose, { f, undone, made, go, span }: { f: number; undone: number; made: number; go: number; span: number }, { size, photo }: Ends, shown = 1, solid = false, sweeps = false) {
    if (!this.stamps || !cells[0]?.length || !cells[1]?.length) return;
    this.shown = true;
    this.canvas.style.visibility = "visible";
    this.wipe();
    const c = this.canvas.getContext("2d")!;
    const ratio = density();
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    if (photo[0] !== photo[1]) {
      const [face, mark] = photo[0] ? [0, 1] : [1, 0];
      let drops = this.drops.get(key);
      if (!drops) this.drops.set(key, (drops = pour(cells[face], cells[mark])));
      const poses = [from, to];
      const covered = [(cell: Cell) => undone < 1 && cell.y > undone, (cell: Cell) => made > 0 && cell.y < made];
      const far = photo[0] ? f : 1 - f;
      const seen = drops.filter((drop) => !covered[face](drop.face) && !covered[mark](drop.mark));
      if (sweeps) this.sweep(c, seen, poses[face], poses[mark], far, [size[face], size[mark]]);
      else this.fall(c, seen, poses[face], poses[mark], far, [size[face], size[mark]], shown, solid);
      if (undone > 0 && undone < 1 && photo[0]) this.line(c, from, undone, shown);
      if (made > 0 && made < 1 && photo[1]) this.line(c, to, made, shown);
      return;
    }
    let list = this.pairs.get(key);
    if (!list) this.pairs.set(key, (list = pair(...cells)));
    const pixel = (v: number) => Math.round(v * ratio) / ratio;
    list.forEach(({ from: a, to: b, bend, spare }, i) => {
      if (undone < 1 && a.y > undone) return;
      if (made > 0 && b.y < made) return;
      const way = easeInOut((f - go - luck(i) * 0.025) / span);
      const cell = way < 0.5 ? a : b;
      const { x, y } = onTheWay(a, b, from, to, way, bend);
      const digit = lerp(size[0], size[1], way);
      const fade = thin(spare, way) * shown;
      if (fade <= 0.02) return;
      const stamps = this.sized(digit, ratio);
      const [left, top] = [pixel(x - stamps.size / 2), pixel(y - stamps.size / 2)];
      stampCell(c, stamps, cell, left + stamps.size / 2, top + stamps.size / 2, fade);
    });
    if (undone > 0 && undone < 1 && photo[0]) this.line(c, from, undone, shown);
    if (made > 0 && made < 1 && photo[1]) this.line(c, to, made, shown);
  }

  /** Between his photo and a drawing, the way it is on a computer: each number in its turn, straight to its own place. */
  private fall(c: CanvasRenderingContext2D, drops: Drop[], him: Pose, drawing: Pose, far: number, size: [number, number], shown: number, solid: boolean) {
    const ratio = density();
    const pixel = (v: number) => Math.round(v * ratio) / ratio;
    const spread = him.width * 0.12 + him.height * 0.03;
    for (const { face, mark, chance, bend, first } of drops) {
      const way = fallen({ face, chance }, far);
      if (way === 1 && !first) continue;
      const arc = Math.sin(Math.PI * way) * spread;
      const x = lerp(him.x + face.x * him.width, drawing.x + mark.x * drawing.width, way) + bend * arc;
      const y = lerp(him.y + face.y * him.height, drawing.y + mark.y * drawing.height, way) + (chance - 0.5) * arc;
      const stamps = this.sized(lerp(size[0], size[1], way), ratio);
      const [left, top] = [pixel(x - stamps.size / 2), pixel(y - stamps.size / 2)];
      // Those that share a place in the drawing come out of it, instead of piling up on it.
      const fade = shown * (first ? 1 : clamp((1 - way) / 0.22));
      if (solid) {
        c.globalAlpha = fade * Math.min(1, way * 6, first ? 1 : (1 - way) * 6);
        c.drawImage(stamps.of(face.value, BEHIND, true), left, top, stamps.size, stamps.size);
      }
      // From one colour to the other little by little, never at once.
      const white = clamp((way - 0.35) / 0.5);
      const look = way === 1 ? mark : { ...mark, value: face.value };
      if (white > 0) stampCell(c, stamps, look, left + stamps.size / 2, top + stamps.size / 2, fade * white);
      if (white < 1) stampCell(c, stamps, face, left + stamps.size / 2, top + stamps.size / 2, fade * (1 - white));
    }
  }

  /**
   * Back to the opening: the passage of a computer, turned to come from above. There they go sideways
   * and set off row by row; here they come down and set off column by column, so they bend as one sheet.
   */
  private sweep(c: CanvasRenderingContext2D, drops: Drop[], him: Pose, drawing: Pose, far: number, size: [number, number]) {
    const ratio = density();
    const pixel = (v: number) => Math.round(v * ratio) / ratio;
    const spread = him.width * 0.12 + him.height * 0.03;
    drops.forEach(({ face, mark, chance, bend, first }, i) => {
      const way = easeInOut((far - SWEEP.from - SWEEP.over * (1 - face.x) - chance * 0.05) / TRIP);
      if (way === 1 && !first) return;
      // The sheet is as small as the drawing up there: it has room for more numbers as it opens.
      // It opens to the sides first, so what passes over his name is already wide.
      const folded = way ** 3;
      const [width, height] = [lerp(him.width, drawing.width, folded), lerp(him.height, drawing.height, way)];
      const room = ((width * height) / (him.width * him.height)) * 1.5;
      const fade = first ? 1 : clamp((room - luck(i + 104729)) / 0.15) * clamp((1 - way) / 0.06);
      if (fade <= 0.02) return;
      const arc = Math.sin(Math.PI * way) * spread;
      const [endX, endY] = first ? [mark.x, mark.y] : [face.x, face.y];
      const x = lerp(him.x + face.x * him.width, drawing.x + endX * drawing.width, folded) + bend * arc;
      const y = lerp(him.y + face.y * him.height, drawing.y + endY * drawing.height, way) + (chance - 0.5) * arc;
      const stamps = this.sized(lerp(size[0], size[1], way), ratio);
      const [left, top] = [pixel(x - stamps.size / 2), pixel(y - stamps.size / 2)];
      c.globalAlpha = fade * Math.min(1, way * 6);
      c.drawImage(stamps.of(face.value, BEHIND, true), left, top, stamps.size, stamps.size);
      const white = clamp((way - 0.3) / 0.5);
      const look = way === 1 ? mark : { ...mark, value: face.value };
      if (white > 0) stampCell(c, stamps, look, left + stamps.size / 2, top + stamps.size / 2, fade * white);
      if (white < 1) stampCell(c, stamps, face, left + stamps.size / 2, top + stamps.size / 2, fade * (1 - white));
    });
  }

  private sized(digit: number, ratio: number) {
    const pixels = Math.max(1, Math.round(digit * ratio));
    let stamps = this.exact.get(pixels);
    if (!stamps) this.exact.set(pixels, (stamps = makeStamps(pixels / ratio, ratio)));
    return stamps;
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
