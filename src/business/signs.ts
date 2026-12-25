import { bit } from "./binary";
import type { Cell } from "./digits";

/** What each card is about, drawn in ones and zeros. The last two are only in the menu: he stands on those cards himself. */
export type Sign = "code" | "play" | "bars" | "screens" | "steps" | "person" | "chat";

/** One letter per part, so each can move on its own. */
const shapes: Record<Sign, string[]> = {
  code: [
    "...aa....bb.cc...",
    "..aa.....bb..cc..",
    ".aa.....bb....cc.",
    "aa......bb.....cc",
    ".aa....bb.....cc.",
    "..aa..bb.....cc..",
    "...aa.bb....cc...",
  ],
  play: [
    "##......",
    "####....",
    "######..",
    "########",
    "######..",
    "####....",
    "##......",
  ],
  bars: [
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
    "aa.bb.cc.dd.ee",
  ],
  screens: [
    "##########..#####",
    "#........#..#...#",
    "#.aaaaaa.#..#.c.#",
    "#........#..#.c.#",
    "##########..#.c.#",
    "....##......#...#",
    "..######....#####",
  ],
  steps: [
    "..........g.",
    ".........###",
    ".........xxx",
    "......###xxx",
    "......xxxxxx",
    "...###xxxxxx",
    "###xxxxxxxxx",
  ],
  person: [
    "..####..",
    "..####..",
    "..####..",
    "........",
    ".######.",
    "########",
    "########",
  ],
  chat: [
    ".###########.",
    "#...........#",
    "#..a..b..c..#",
    "#...........#",
    ".###########.",
    "..##.........",
    "..#..........",
  ],
};
export const ROWS = 7;
/** A number a little larger than its place, so the drawing holds together. */
export const SPREAD = 1.2;

export const isSign = (picture: string): picture is Sign => picture in shapes;
export const columns = (sign: Sign) => shapes[sign][0].length;

type Dot = { row: number; column: number; part: string };
const dots = Object.fromEntries(
  Object.entries(shapes).map(([name, rows]) => [name, rows.flatMap((line, row) => [...line].flatMap((part, column) => (part === "." ? [] : [{ row, column, part }])))]),
) as Record<Sign, Dot[]>;

/** 0 is asleep, 1 is lit, and 2 is where it is happening right now. */
export type Glow = 0 | 1 | 2;

/** The white of the mark beside it. */
const WHITE = "#F5F7FA";

const LOOP = 3.6;
/** Written one number at a time, in amber, to stand out from the frame around it. */
const written = (t: number, at: number): Glow => (t < at ? 0 : 2);

/** How a number of the drawing is at `t` seconds. At zero, and at the end of each loop, they rest. */
export function glowAt(sign: Sign, { row, column, part }: Dot, seconds: number): Glow {
  const t = seconds % LOOP;
  if (sign === "code") {
    // Typed, one sign after the other.
    const now = Math.floor((t - 0.6) / 0.42);
    const which = "abc".indexOf(part);
    return now < 0 || now > which ? 1 : now === which ? 2 : 0;
  }
  if (sign === "play") return Math.abs(column - (t - 0.6) * 8) < 1 ? 2 : 1;
  if (sign === "bars") {
    const which = "abcde".indexOf(part);
    const level = Math.round([2, 4, 3, 5, 6][which] + (Math.sin((t / LOOP) * Math.PI * 2 + which * 1.3) - Math.sin(which * 1.3)) * 1.2);
    const height = ROWS - row;
    return height > level ? 0 : height === level ? 2 : 1;
  }
  if (sign === "screens") {
    // The page writes itself on the computer, and then it is on the phone too.
    if (part === "a") return written(t, 0.4 + column * 0.14);
    if (part === "c") return written(t, 1.8 + (row - 2) * 0.2);
    return 1;
  }
  if (sign === "person") return Math.abs(row - (t - 0.6) * 5) < 1 ? 2 : 1;
  if (sign === "chat") {
    // Three dots, one after the other: someone is writing.
    const which = "abc".indexOf(part);
    return which < 0 ? 1 : Math.floor((t - 0.4) / 0.3) % 4 === which ? 2 : 0;
  }
  // Up the steps, one after the other, to what is at the top.
  if (part === "x") return 0;
  const now = Math.floor((t - 0.5) / 0.5);
  if (part === "g") return now >= 4 ? 2 : 0;
  const step = Math.floor(column / 3);
  return now === step ? 2 : now < 0 || now > step ? 1 : 0;
}

/** The same draw for the same number every time, with no pattern between neighbours. */
const luck = (i: number) => {
  const n = Math.sin(i * 127.1) * 43758.5453;
  return n - Math.floor(n);
};

export type Mark = Cell & { glow: Glow };

/** The numbers of a drawing, as shares of its box: the same thing a photo gives when it is read. */
export function marksOf(sign: Sign, seconds = 0): Mark[] {
  const wide = columns(sign);
  return dots[sign].map((dot, i) => {
    // Each number is worked out again now and then, never all together.
    const again = Math.floor(seconds * 0.7 + luck(i) * 7);
    const glow = glowAt(sign, dot, seconds);
    return {
      x: (dot.column + 0.5) / wide,
      y: (dot.row + 0.5) / ROWS,
      light: glow ? 1 : 0.3,
      color: glow ? WHITE : undefined,
      alpha: 1,
      value: bit(dot.row + 3 + (again % 4), dot.column) ? 1 : 0,
      glow,
    };
  });
}
