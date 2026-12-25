/** Pixels of scroll that count as meaning to go on. */
const PUSH = 24;
/** Silence that ends a gesture. The momentum of a trackpad never pauses this long. */
const QUIET = 140;
/** How long after a turn a new push may be told apart from the momentum of the last one. */
const FRESH = 400;
/** A scroll held at full strength keeps turning cards at this pace. */
const HELD = 900;

/** Reads wheel events as gestures: one flick or one notch is one card, whatever its momentum. */
export class Gesture {
  private last = -Infinity;
  private turned = -Infinity;
  private sum = 0;
  private way = 0;
  private peak = 0;
  private low = 0;
  private spent = false;

  /** 1 or -1 when this event asks for the next or the previous card. */
  feed(delta: number, now: number): number {
    const way = Math.sign(delta);
    const force = Math.abs(delta);
    const since = now - this.turned;
    // Momentum only fades, so growing again means the fingers are back.
    const pushed = since > FRESH && force > this.low * 2.5 + 15;
    const held = since > HELD && force >= this.peak * 0.9;
    if (now - this.last > QUIET || way !== this.way || (this.spent && (pushed || held))) {
      this.sum = this.peak = 0;
      this.spent = false;
    }
    this.last = now;
    this.way = way;
    this.sum += force;
    if (force >= this.peak) this.peak = this.low = force;
    else this.low = Math.min(this.low, force);
    if (this.spent || this.sum < PUSH) return 0;
    this.spent = true;
    this.turned = now;
    return way;
  }

  /** A scroll that a text took for itself: its momentum must not turn the card when the text ends. */
  read(delta: number, now: number) {
    this.last = this.turned = now;
    this.way = Math.sign(delta);
    this.peak = this.low = Math.abs(delta);
    this.spent = true;
  }
}
