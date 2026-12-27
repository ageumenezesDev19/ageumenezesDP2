export const clamp = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);
export const easeOut = (t: number) => 1 - (1 - clamp(t)) ** 3;
export const easeInOut = (t: number) => {
  const c = clamp(t);
  return c < 0.5 ? 4 * c * c * c : 1 - (-2 * c + 2) ** 3 / 2;
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const FONT = '"JetBrains Mono", ui-monospace, monospace';

export function newCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, Math.round(width));
  canvas.height = Math.max(1, Math.round(height));
  return canvas;
}

/** A phone has three pixels to a point, and digits so small need them all. A large screen would pay too much for the third. */
export const density = () => Math.min(window.devicePixelRatio || 1, window.innerWidth * window.innerHeight < 420_000 ? 3 : 2);

/** The two digits drawn once per colour: stamping an image is far cheaper than text. */
export type Stamps = { size: number; of: (value: number, color: string, outline?: boolean) => HTMLCanvasElement };

export function makeStamps(size: number, ratio: number): Stamps {
  const made = new Map<string, HTMLCanvasElement>();
  return {
    size,
    of(value, color, outline = false) {
      const key = value + color + outline;
      let stamp = made.get(key);
      if (!stamp) {
        stamp = newCanvas(size * ratio, size * ratio);
        const c = stamp.getContext("2d")!;
        c.scale(ratio, ratio);
        c.font = `700 ${size * 0.92}px ${FONT}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillStyle = c.strokeStyle = color;
        c.lineWidth = size * 0.34;
        c.lineJoin = "round";
        if (outline) c.strokeText(String(value), size / 2, size * 0.54);
        else c.fillText(String(value), size / 2, size * 0.54);
        made.set(key, stamp);
      }
      return stamp;
    },
  };
}

/** One digit of a portrait: place as a share of the picture, how bright, how opaque. */
export type Cell = { x: number; y: number; light: number; alpha: number; value: 0 | 1; /** Its own, instead of the one of its light. */ color?: string };

/** Reads a picture as a grid of digits, stretching its contrast so the face stays readable. */
export function readPicture(img: HTMLImageElement, rows: number, floor = 0, him?: HTMLImageElement): Cell[] {
  // A photo that never came: the page goes on without its digits.
  if (!img.naturalWidth) return [];
  const cols = Math.round((rows * img.naturalWidth) / img.naturalHeight / 0.66);
  const c = newCanvas(cols, rows).getContext("2d", { willReadFrequently: true })!;
  c.imageSmoothingQuality = "high";
  c.drawImage(img, 0, 0, cols, rows);
  const { data } = c.getImageData(0, 0, cols, rows);
  let inside: Uint8ClampedArray | null = null;
  if (him) {
    c.globalCompositeOperation = "copy";
    c.drawImage(him, 0, 0, cols, rows);
    inside = c.getImageData(0, 0, cols, rows).data;
  }
  const seen: { x: number; y: number; l: number; a: number; n: number }[] = [];
  for (let y = 0; y < rows; y += 1) {
    for (let x = 0; x < cols; x += 1) {
      const i = (y * cols + x) * 4;
      const a = data[i + 3] / 255;
      const l = (0.3 * data[i] + 0.59 * data[i + 1] + 0.11 * data[i + 2]) / 255;
      if (a > 0.3 && l >= floor && (!inside || inside[i] > 120)) seen.push({ x, y, l, a, n: ((x * 7 + y * 13 + ((x * y) % 5)) % 9) / 9 });
    }
  }
  const sorted = seen.map((s) => s.l).sort((p, q) => p - q);
  const low = sorted[Math.floor(sorted.length * 0.06)] ?? 0;
  const high = sorted[Math.floor(sorted.length * 0.94)] ?? 1;
  return seen.map(({ x, y, l, a, n }) => {
    const light = clamp((l - low) / (high - low || 1));
    return { x: (x + 0.5) / cols, y: (y + 0.5) / rows, light, alpha: a, value: light + (n - 0.5) * 0.5 > 0.42 ? 1 : 0 };
  });
}

const WARM = "#FFE7BD";
const COOL = "#7F95CC";

export function stampCell(
  c: CanvasRenderingContext2D,
  stamps: Stamps,
  cell: Cell,
  x: number,
  y: number,
  fade: number,
  scale = 1,
) {
  const size = stamps.size * scale;
  c.globalAlpha = fade * cell.alpha * (0.13 + 0.87 * cell.light ** 1.25);
  c.drawImage(stamps.of(cell.value, cell.color ?? (cell.light > 0.42 ? WARM : COOL)), x - size / 2, y - size / 2, size, size);
}

/** A whole portrait in digits, on a canvas of its own size. */
export function paintPortrait(canvas: HTMLCanvasElement, cells: Cell[], width: number, height: number, rows: number) {
  const ratio = density();
  canvas.width = Math.round(width * ratio);
  canvas.height = Math.round(height * ratio);
  const c = canvas.getContext("2d")!;
  c.scale(ratio, ratio);
  const stamps = makeStamps((height / rows) * 1.08, ratio);
  cells.forEach((cell) => stampCell(c, stamps, cell, cell.x * width, cell.y * height, 1));
}
