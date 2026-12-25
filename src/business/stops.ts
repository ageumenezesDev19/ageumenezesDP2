/** Share of a card that counts as meaning to go on. One wheel notch passes it, even on a tall monitor. */
const INTENT = 0.04;
/** After a longer flick, how far into a card still counts as having stopped on the one before. */
const GRAZE = 0.1;

type Rest = { y: number; from: number; step: number; last: number };

/** The card the page settles on, given where the gesture started and where it ended. */
export function restingStop({ y, from, step, last }: Rest) {
  const place = y / step;
  const moved = (y - from) / step;
  const way = Math.sign(moved);
  let stop = Math.round(place);
  if (Math.abs(moved) >= 1) stop = way > 0 ? Math.ceil(place - GRAZE) : Math.floor(place + GRAZE);
  else if (Math.abs(moved) >= INTENT) stop = Math.round(from / step) + way;
  return Math.min(Math.max(stop, 0), last);
}

/** Whether the walk, told as a share of the page, is standing still on this stop. */
export const settledAt = (share: number, stop: number, last: number) => Math.abs(share * last - stop) < 0.002;
