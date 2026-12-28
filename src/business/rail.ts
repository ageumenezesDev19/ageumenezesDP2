import { clamp, easeInOut } from "./digits";

/** From one card to the next on a phone, in board units: a card and the gap after it. */
export const PITCH = 96;
/** What a card does as it leaves the middle: it turns away and steps back, as in his other portfolio. */
export const DEPTH = { turn: 14, shrink: 0.08 };

/** Undoes easeInOut: the moment something has gone this share of its way. */
export const unease = (v: number) => (v < 0.5 ? Math.cbrt(v / 4) : 1 - Math.cbrt((1 - v) / 4));

/** How far along the row of cards a place is. A finger moves this evenly; the place only follows. */
export const track = (place: number) => {
  const whole = Math.floor(place);
  return whole + easeInOut(place - whole);
};
/** The place that puts the row there. */
export const placeAt = (at: number) => {
  const whole = Math.floor(at);
  return whole + unease(clamp(at - whole));
};
/** How far from the middle a card is, in cards, when it sits `d` stops away. */
export const aside = track;
