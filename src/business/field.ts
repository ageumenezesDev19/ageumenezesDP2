import { bit, reaches } from "./binary";
import { type Cell, clamp, density, easeOut, makeStamps, stampCell, type Stamps } from "./digits";

const ONE = "#C9D5F2";
const ZERO = "#6478AC";
const AMBER = "#F59E0B";

/** Rows of numbers in the pyramid. */
const ROWS = 32;
/** Seconds from the start of the opening. */
const TIME = { row: 0.05, scramble: 0.24, fly: 1.5, flight: 0.85, scan: 3.25, scanned: 4.25 };
/** Delay between a flipped number and the row below it, and how long it stays flipped. */
const WAVE = { row: 0.045, hold: 1.5 };

export type Box = { x: number; y: number; width: number; height: number };
export type Layout = {
  width: number;
  height: number;
  portrait: Box;
  /** Where the triangle starts, how tall it is and the distance between two digits. */
  triangle: { top: number; height: number; across: number };
  /** Share of full strength at a given x: keeps digits from running under text. */
  shade: (x: number) => number;
  rows: number;
};

type Pulse = { row: number; k: number; at: number };
type Flying = Cell & { delay: number; row: number; k: number };

/** The triangle that works itself out behind him, and the numbers that become his face. */
export class Field {
  private layout: Layout | null = null;
  private cells: Flying[] = [];
  private triangle!: Stamps;
  private face!: Stamps;
  private pulses: Pulse[] = [];
  private lastPulse = 0;
  private frame = 0;
  /** Seconds into the opening, counted by frames drawn: a stalled tab must not skip it. */
  private time = Infinity;
  private last = 0;
  private revealed = -1;
  private faceOn = true;
  private running = false;
  /** Numbers above this height, and how much of them shows. */
  private tip = { below: 0, shown: 1 };

  constructor(
    private back: HTMLCanvasElement,
    private front: HTMLCanvasElement,
    /** 0 to 1 while the photo is being uncovered; 1 when the opening is over. */
    private onReveal: (share: number) => void,
    /** Runs before each frame, with the seconds since the opening began. */
    private onFrame: (time: number) => void = () => {},
  ) {}

  setLayout(layout: Layout) {
    this.layout = layout;
    const ratio = density();
    for (const canvas of [this.back, this.front]) {
      canvas.width = Math.round(layout.width * ratio);
      canvas.height = Math.round(layout.height * ratio);
      canvas.style.width = `${layout.width}px`;
      canvas.style.height = `${layout.height}px`;
    }
    this.triangle = makeStamps((layout.triangle.height / ROWS) * 0.94, ratio);
    this.face = makeStamps((layout.portrait.height / layout.rows) * 1.08, ratio);
    this.draw(performance.now());
  }

  setCells(cells: Cell[]) {
    this.cells = cells.map((cell) => {
      const row = Math.floor(Math.random() * ROWS);
      return { ...cell, row, k: Math.floor(Math.random() * (row + 1)), delay: cell.y * 0.6 + Math.random() * 0.3 };
    });
  }

  /** Empty stage, while the picture and the font arrive. */
  hold() {
    this.time = -1;
    this.draw(performance.now());
  }

  get clock() {
    return this.time;
  }

  get opening() {
    return this.time < TIME.scanned;
  }

  open() {
    this.time = 0;
    this.pulses = [];
  }

  /** Straight to the end of the opening, for a reload half-way down the page. */
  skip() {
    this.time = Infinity;
    this.draw(performance.now());
  }

  run(on: boolean) {
    this.running = on;
    cancelAnimationFrame(this.frame);
    this.last = performance.now();
    if (on) this.frame = requestAnimationFrame(this.tick);
  }

  /** The top of the triangle leaves its place to the drawing that stands over a card. */
  fadeTip(below: number, shown: number) {
    if (this.tip.below === below && this.tip.shown === shown) return;
    this.tip = { below, shown };
    if (!this.running) this.draw(performance.now());
  }

  select(area: number) {
    if (area >= 0) this.flip(2 + area * 3, 1 + area);
  }

  /** Works the whole triangle out again from its tip, as the lines in triangulo.ts say. */
  recount() {
    this.pulses = [];
    this.flip(0, 0);
  }

  /** Flips the number under the pointer, if there is one. */
  touch(x: number, y: number) {
    if (!this.layout || performance.now() - this.lastPulse < 140) return;
    const { triangle, portrait } = this.layout;
    const row = Math.round((y - triangle.top) / (triangle.height / ROWS));
    const k = Math.round((x - portrait.x - portrait.width / 2) / triangle.across + row / 2);
    if (row >= 0 && row < ROWS && k >= 0 && k <= row) this.flip(row, k);
  }

  destroy() {
    this.run(false);
  }

  private flip(row: number, k: number) {
    this.lastPulse = performance.now();
    this.pulses.push({ row, k, at: this.lastPulse });
    if (this.pulses.length > 6) this.pulses.shift();
  }

  private tick = (now: number) => {
    this.time += Math.min(now - this.last, 50) / 1000;
    this.last = now;
    this.onFrame(this.time);
    this.draw(now);
    if (this.time > TIME.scanned + 1 && now - this.lastPulse > 3400) {
      const row = 2 + Math.floor(Math.random() * 8);
      this.flip(row, Math.floor(Math.random() * (row + 1)));
    }
    if (this.running) this.frame = requestAnimationFrame(this.tick);
  };

  private place(row: number, k: number) {
    const { triangle, portrait } = this.layout!;
    return [
      portrait.x + portrait.width / 2 + (k - row / 2) * triangle.across,
      triangle.top + (row * triangle.height) / ROWS,
    ] as const;
  }

  private draw(now: number) {
    if (!this.layout) return;
    const ratio = density();
    const { time } = this;
    const c = this.back.getContext("2d")!;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    c.clearRect(0, 0, this.layout.width, this.layout.height);
    this.drawTriangle(c, now, time);
    this.drawFace(time, ratio);
    this.pulses = this.pulses.filter((p) => now - p.at < (WAVE.hold + ROWS * WAVE.row + 0.5) * 1000);
  }

  private drawTriangle(c: CanvasRenderingContext2D, now: number, time: number) {
    const { shade } = this.layout!;
    const { size } = this.triangle;
    c.strokeStyle = AMBER;
    c.lineWidth = 0.8;
    for (let row = 0; row < ROWS; row += 1) {
      const age = time - row * TIME.row;
      if (age < 0) break;
      for (let k = 0; k <= row; k += 1) {
        let value: number = bit(row, k);
        let heat = clamp(1 - age / 0.42);
        for (const pulse of this.pulses) {
          if (!reaches(row - pulse.row, k - pulse.k)) continue;
          const since = (now - pulse.at) / 1000 - (row - pulse.row) * WAVE.row;
          if (since > 0 && since < WAVE.hold) {
            value ^= 1;
            heat = Math.max(heat, 1 - since / 0.6);
          } else if (since >= WAVE.hold && since < WAVE.hold + 0.4) heat = Math.max(heat, 0.35);
        }
        if (age < TIME.scramble) value = Math.random() < 0.5 ? 1 : 0;
        const [x, y] = this.place(row, k);
        const strength = shade(x) * (y < this.tip.below ? this.tip.shown : 1);
        if (!strength) continue;
        if (heat > 0.05 && row > 0) {
          c.globalAlpha = heat * 0.45 * strength;
          c.beginPath();
          for (const above of [k - 1, k]) {
            if (above < 0 || above >= row) continue;
            const from = this.place(row - 1, above);
            c.moveTo(from[0], from[1] + size * 0.42);
            c.lineTo(x, y - size * 0.42);
          }
          c.stroke();
        }
        c.globalAlpha = strength * (value ? 0.62 : 0.55);
        c.drawImage(this.triangle.of(value, value ? ONE : ZERO), x - size / 2, y - size / 2, size, size);
        if (heat > 0) {
          c.globalAlpha = heat * strength;
          c.drawImage(this.triangle.of(value, AMBER), x - size / 2, y - size / 2, size, size);
        }
      }
    }
  }

  private drawFace(time: number, ratio: number) {
    const c = this.front.getContext("2d")!;
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    const share = clamp((time - TIME.scan) / (TIME.scanned - TIME.scan));
    if (share !== this.revealed) {
      this.revealed = share;
      this.onReveal(share);
    }
    const flying = time >= TIME.fly && time < TIME.scanned;
    if (!flying && !this.faceOn) return;
    this.faceOn = flying;
    this.front.style.visibility = flying ? "visible" : "hidden";
    c.clearRect(0, 0, this.layout!.width, this.layout!.height);
    if (!flying) return;
    const { portrait } = this.layout!;
    const line = portrait.y + portrait.height * share;
    for (const cell of this.cells) {
      const way = easeOut((time - TIME.fly - cell.delay) / TIME.flight);
      const x = portrait.x + cell.x * portrait.width;
      const y = portrait.y + cell.y * portrait.height;
      if (way <= 0 || (share > 0 && y < line)) continue;
      if (way === 1) stampCell(c, this.face, cell, x, y, 1);
      else {
        const [fromX, fromY] = this.place(cell.row, cell.k);
        stampCell(c, this.face, cell, fromX + (x - fromX) * way, fromY + (y - fromY) * way, Math.min(1, way * 2));
      }
    }
    if (share > 0 && share < 1) {
      const glow = c.createLinearGradient(portrait.x, 0, portrait.x + portrait.width, 0);
      glow.addColorStop(0.1, "rgba(245,158,11,0)");
      glow.addColorStop(0.5, "#FFD27A");
      glow.addColorStop(0.9, "rgba(245,158,11,0)");
      c.globalAlpha = 1;
      c.fillStyle = glow;
      c.fillRect(portrait.x, line - 1, portrait.width, 2);
    }
  }
}
