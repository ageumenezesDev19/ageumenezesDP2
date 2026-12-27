import { PITCH } from "./rail";
import type { Sign } from "./signs";

export type Face = "smile" | "light" | "mono";

export type Spot = { x: number; y: number; size: number };
/** Centre, base line and size of the portrait on one stop. Size 1 is the opening's. */
export type Pose = Spot & { face: Face | Sign };
/**
 * How a wire gets from him to a window without crossing another one: straight across,
 * up from his head and then across, or across, up and across again.
 */
export type Route = { rise?: number; from?: number; bend?: number };
/** Centre of a floating window, how much it follows the pointer and the way its wire takes. */
export type Place = { x: number; y: number; depth: number; port: "left" | "right"; route: Route };

/** Everything is placed in units of a board 100 wide, whatever the window. */
export type Scene = {
  tall: boolean;
  /** That phone on its side: text on the left, him on the right. */
  lying?: boolean;
  /** Pixels in a unit, and where the board starts in the window. */
  u: number;
  left: number;
  top: number;
  height: number;
  /** Lower edge of the header, from the top of the window. */
  header: number;
  card: { x: number; y: number; width: number; height: number };
  portrait: { width: number; height: number };
  poses: Pose[];
  /** The deck out of sight behind his chest, open as a fan, and waiting behind the open card. */
  behind: Spot;
  fan: (d: number) => Spot;
  dock: (d: number) => Spot;
  /** How many waiting cards show an edge. */
  edges: number;
  window: { width: number; height: number };
  places: Place[];
  /** Where the windows come from: behind his head. */
  home: { x: number; y: number };
  /** The pyramid of numbers: its tip, its height and the distance between two of them. */
  triangle: { top: number; height: number; across: number };
  /** Share of full strength of the numbers at a given x: they stay quiet under text. */
  shade: (x: number) => number;
  /** Rows of digits in a portrait. */
  rows: number;
  /** From one card to the next when they go sideways: a neighbour is out of the window, however wide it is. */
  pitch: number;
  /** Height of the drawings that stand over the cards. */
  sign: number;
};

const share = (v: number) => Math.min(1, Math.max(0, v));

/** A computer: his name on one side, the network on the other. */
export function wideScene(width = window.innerWidth, height = window.innerHeight): Scene {
  const u = Math.min(width / 100, height / 64);
  const top = (height - 64 * u) / 2;
  // The network sits lower in a squarer window. He comes out of the numbers at mid height.
  const drop = top / u;
  const portrait = { width: 32.25, height: 43 };
  /** Between the menu and the button. */
  const over = (face: Sign): Pose => ({ x: 65, y: 8.8, size: 0, face });
  const him = 68.6;
  const [left, right] = [47.9, 91.6];
  return {
    tall: false,
    u,
    left: (width - 100 * u) / 2,
    top,
    height: 64,
    header: 6.6,
    card: { x: 4, y: 10.6, width: 92, height: 50 },
    portrait,
    poses: [
      { x: him, y: 55.6 + drop, size: 1, face: "smile" },
      { x: 79.5, y: 60.4, size: 0.92, face: "light" },
      over("screens"),
      over("play"),
      over("bars"),
      { x: 23, y: 60.4, size: 0.96, face: "mono" },
      over("steps"),
      { x: 78, y: 60.4, size: 0.94, face: "smile" },
    ],
    behind: { x: him - 50, y: 10.5 + drop, size: 0.09 },
    fan: (d) => ({ x: him - 47.6 - d * 2.5, y: -3.4 + drop + d * 1.45, size: 0.29 - d * 0.008 }),
    dock: (d) => ({ x: -d * 1.1, y: d * 1.1, size: 1 - d * 0.012 }),
    edges: 4,
    window: { width: 15.3, height: 11.2 },
    // One column on each side of him, so every wire has a clear way across.
    places: [
      { x: right, y: 14 + drop, depth: 0.7, port: "left", route: { rise: him + 6.6, from: 20.6 + drop } },
      { x: right, y: 27.4 + drop, depth: 1, port: "left", route: {} },
      { x: right, y: 40.8 + drop, depth: 0.7, port: "left", route: {} },
      { x: right, y: 54.2 + drop, depth: 1, port: "left", route: { bend: 82.3, from: 46.6 + drop } },
      { x: left, y: 32 + drop, depth: 1, port: "right", route: {} },
      { x: left, y: 48 + drop, depth: 0.7, port: "right", route: {} },
      // The code that draws the triangle.
      { x: left, y: 16 + drop, depth: 0.7, port: "right", route: { rise: him - 6.6, from: 20.6 + drop } },
    ],
    home: { x: him, y: 27.6 + drop },
    triangle: { top: 6.5 + drop, height: 59.5, across: 2.2 },
    shade: (x) => 0.08 + 0.92 * share((x - 35) / 13),
    rows: 68,
    sign: 6.6,
    pitch: PITCH,
  };
}

/** A phone: his name on top, the network around him, and the buttons under the thumb. */
export function tallScene(width = window.innerWidth, height = window.innerHeight): Scene {
  const u = Math.min(width / 100, height / 140);
  const board = height / u;
  const header = 62 / u;
  const text = Math.max(15.5, 2.5 * u);
  const from = header + 22.5;
  const to = board - (text * 1.45 * 3 + 104) / u;
  const room = to - from;
  const portrait = { height: Math.min(60, room * 0.66), width: 0 };
  portrait.width = portrait.height * 0.75;
  const pane = { width: 27, height: Math.min(19, room / 3 - 4) };
  const step = Math.min(pane.height + 7, (room - pane.height) / 2);
  const first = from + pane.height / 2 + (room - pane.height - 2 * step) / 2;
  // He ends where the last row of windows does, so his face is in the middle of the network.
  const foot = Math.min(to + 1, first + 2 * step + pane.height / 2 + 1);
  const hair = foot - portrait.height * 0.97;
  const card = { x: 4, y: header + 2.4, width: 92, height: board - header - 11.4 };
  const middle = card.y + card.height / 2;
  // His portrait keeps its size and the words about him scroll under it. With room for all of them, both go lower.
  const spare = card.height - 368 / u;
  const lower = Math.max(0, card.height - 640 / u - 66) / 2;
  const [about, last] = [
    Math.min(66, Math.max(30, spare)),
    Math.min(66, Math.max(34, card.height - 382 / u)),
  ].map((tall) => tall / portrait.height);
  // Always the same seat, half-way between the logo and the menu: only the drawing changes.
  // A little under the middle of the header, so it is not glued to the top of the window.
  const sign = Math.min(43, width * 0.115) / u;
  const over = (face: Sign): Pose => ({ x: 50, y: (header + sign) / 2 + 4 / u, size: 0, face });
  const side = (x: number, row: number, port: Place["port"]): Place => ({
    x,
    y: first + row * step,
    depth: 0,
    port,
    route: first + row * step < hair + 5 ? { rise: 50 + portrait.width * (port === "left" ? 0.17 : -0.17), from: hair + portrait.height * 0.21 + 3 } : {},
  });
  return {
    tall: true,
    u,
    left: (width - 100 * u) / 2,
    top: 0,
    height: board,
    header,
    card,
    portrait,
    poses: [
      { x: 50, y: foot, size: 1, face: "smile" },
      over("code"),
      over("screens"),
      over("play"),
      over("bars"),
      // He shows up three times, large, and each time in another picture.
      { x: 74, y: card.y + lower + about * portrait.height + 2, size: about, face: "light" },
      over("steps"),
      // The smaller he is, the closer to the edge: his head stays clear of the address.
      { x: Math.min(78, 91 - last * portrait.width * 0.5), y: card.y + card.height - 0.2, size: last, face: "mono" },
    ],
    behind: { x: 0, y: foot - portrait.height * 0.22 - middle, size: (portrait.height * 0.1) / card.height },
    fan: (d) => ({ x: 5 - d * 5, y: foot - portrait.height * 0.45 - middle + d * 2.4, size: 0.3 - d * 0.01 }),
    dock: (d) => ({ x: -d * 1.2, y: d * 2.1, size: 1 - d * 0.014 }),
    edges: 0,
    window: pane,
    places: [side(18.5, 0, "right"), side(81.5, 0, "left"), side(18.5, 1, "right"), side(81.5, 1, "left"), side(18.5, 2, "right"), side(81.5, 2, "left")],
    home: { x: 50, y: foot - portrait.height * 0.6 },
    triangle: { top: from + 4, height: to - from - 4, across: ((to - from) / 32) * 1.2 },
    shade: () => 0.9,
    rows: 48,
    sign,
    pitch: Math.max(PITCH, width / u / 2 + 48),
  };
}

/** A phone on its side: his name on the left, him and the network on the right. `notch` is what the phone takes from each side. */
export function lyingScene(width = window.innerWidth, height = window.innerHeight, notch = 0): Scene {
  const u = (width - 2 * Math.max(notch, 20)) / 92;
  const board = height / u;
  const header = 50 / u;
  const room = board - header - 22 / u;
  const portrait = { height: Math.min(36, room * 0.98), width: 0 };
  portrait.width = portrait.height * 0.75;
  const him = 71;
  const pane = { width: 13, height: Math.min(9.2, room / 3 - 1) };
  // No wire leaves from where his photo fades out.
  const step = Math.min(portrait.height * 0.33, (room - pane.height - 0.6) / 2);
  const middle = header + room / 2;
  const foot = middle + portrait.height / 2;
  const hair = foot - portrait.height * 0.97;
  const card = { x: 4, y: header, width: 92, height: room };
  const beside = Math.min(40, card.height * 0.97) / portrait.height;
  const half = (beside * portrait.width) / 2;
  const sign = 34 / u;
  const over = (face: Sign): Pose => ({ x: 50, y: (header + sign) / 2 + 1 / u, size: 0, face });
  const side = (x: number, row: number, port: Place["port"]): Place => {
    const y = middle + (row - 1) * step;
    const above = y < hair + portrait.height * 0.16;
    return { x, y, depth: 0, port, route: above ? { rise: him + portrait.width * (port === "left" ? 0.17 : -0.17), from: hair + portrait.height * 0.27 } : {} };
  };
  const [near, far] = [47 + pane.width / 2, 95 - pane.width / 2];
  return {
    tall: true,
    lying: true,
    u,
    left: (width - 100 * u) / 2,
    top: 0,
    height: board,
    header,
    card,
    portrait,
    poses: [
      { x: him, y: foot, size: 1, face: "smile" },
      over("code"),
      over("screens"),
      over("play"),
      over("bars"),
      { x: 5 + half, y: card.y + card.height - 0.1, size: beside, face: "light" },
      over("steps"),
      { x: 95 - half, y: card.y + card.height - 0.1, size: beside, face: "mono" },
    ],
    // The cards come from the side: none waits behind him.
    behind: { x: 0, y: 0, size: 0.1 },
    fan: () => ({ x: 0, y: 0, size: 0.3 }),
    dock: () => ({ x: 0, y: 0, size: 1 }),
    edges: 0,
    window: pane,
    places: [side(near, 0, "right"), side(far, 0, "left"), side(near, 1, "right"), side(far, 1, "left"), side(near, 2, "right"), side(far, 2, "left")],
    home: { x: him, y: foot - portrait.height * 0.6 },
    triangle: { top: header + 1, height: room, across: (room / 32) * 1.2 },
    shade: () => 0.9,
    rows: 48,
    sign,
    pitch: Math.max(PITCH, width / u / 2 + 48),
  };
}
