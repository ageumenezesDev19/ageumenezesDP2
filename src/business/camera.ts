/** The five sheets lie on one board, joined by what goes from one to the next. */
export const PANEL = { width: 320, height: 200 };
export const BOARD = { width: 1140, height: 480 };
/** What the frame shows from side to side when the camera is at rest. */
export const REST = 336;

export const places: [number, number][] = [
  [0, 0],
  [410, 0],
  [820, 0],
  [205, 280],
  [615, 280],
];

/** On a phone lying down the camera goes to the detail: left, top and width, inside each sheet. */
const details: [number, number, number][][] = [
  [[0, 34, 176], [0, 34, 176], [0, 88, 176], [142, 30, 176]],
  [[4, 0, 168], [4, 0, 168], [72, 0, 184], [4, 88, 176]],
  [[6, 42, 198], [96, 26, 210], [98, 50, 206], [100, 74, 210]],
  [[0, 8, 176], [114, 4, 196], [114, 62, 196], [4, 46, 236]],
  [[4, 4, 236], [4, 44, 212], [4, 44, 212], [20, 4, 290]],
];

export function view(part: number, step: number, close: boolean) {
  const [left, top] = places[part];
  if (!close) return { x: left - (REST - PANEL.width) / 2, y: top - (REST / 1.6 - PANEL.height) / 2, width: REST };
  const [x, y, width] = details[part][step];
  return { x: left + x, y: top + y, width };
}
