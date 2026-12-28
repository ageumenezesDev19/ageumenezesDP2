import type { Pose } from "./crossing";
import { makeStamps, stampCell, type Stamps } from "./digits";
import { marksOf, ROWS, type Sign, SPREAD } from "./signs";

/** Milliseconds between two looks at the drawing: numbers change, they do not glide. */
const BEAT = 80;
const AMBER = "#FFB42E";

/** The drawing over a card of the phone. It comes alive once the numbers have put it together. */
export class SignBoard {
  private stamps: Stamps | null = null;
  private sign: Sign | null = null;
  private box: Pose | null = null;
  private since = 0;
  private drawn = 0;
  private frame = 0;

  constructor(private canvas: HTMLCanvasElement) {}

  show(sign: Sign | null, box?: Pose, shown: [number, number] = [0, 1]) {
    if (!sign || !box) {
      this.stop();
      return;
    }
    const { style } = this.canvas;
    const whole = shown[0] <= 0 && shown[1] >= 1;
    if (sign !== this.sign || box.height !== this.box?.height || box.x !== this.box?.x) {
      this.fit(box);
      this.sign = sign;
      this.since = 0;
      this.draw(0);
    }
    style.opacity = "1";
    style.clipPath = whole ? "" : `inset(${shown[0] * 100}% 0 ${(1 - shown[1]) * 100}% 0)`;
    if (whole && !this.frame) {
      this.since = performance.now();
      this.frame = requestAnimationFrame(this.tick);
    }
    // Leaving, it goes back to what the numbers in flight start from.
    if (!whole && this.frame) {
      this.rest();
      this.draw(0);
    }
  }

  /** Only the drawing, at rest. */
  still(sign: Sign, box: Pose) {
    this.rest();
    this.fit(box);
    this.sign = sign;
    this.draw(0);
    this.canvas.style.opacity = "1";
  }

  stop() {
    this.rest();
    this.sign = null;
    this.canvas.style.opacity = "0";
  }

  private rest() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
  }

  private fit(box: Pose) {
    // Small numbers need every pixel the phone has.
    const ratio = Math.min(window.devicePixelRatio || 1, 3);
    if (box.height !== this.box?.height || !this.stamps) this.stamps = makeStamps((box.height / ROWS) * SPREAD, ratio);
    this.box = box;
    this.canvas.width = Math.round(box.width * ratio);
    this.canvas.height = Math.round(box.height * ratio);
    Object.assign(this.canvas.style, { width: `${box.width}px`, height: `${box.height}px`, transform: `translate3d(${box.x}px, ${box.y}px, 0)` });
    this.canvas.getContext("2d")!.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  private tick = (now: number) => {
    this.frame = requestAnimationFrame(this.tick);
    if (now - this.drawn < BEAT) return;
    this.drawn = now;
    this.draw(Math.max(now - this.since, 0) / 1000);
  };

  private draw(seconds: number) {
    if (!this.sign || !this.stamps || !this.box) return;
    const c = this.canvas.getContext("2d")!;
    const { width, height } = this.box;
    c.clearRect(0, 0, width, height);
    for (const mark of marksOf(this.sign, seconds)) {
      const [x, y] = [mark.x * width, mark.y * height];
      if (mark.glow < 2) stampCell(c, this.stamps, mark, x, y, 1);
      else {
        c.globalAlpha = 1;
        const { size } = this.stamps;
        c.drawImage(this.stamps.of(mark.value, AMBER), x - size / 2, y - size / 2, size, size);
      }
    }
  }
}
