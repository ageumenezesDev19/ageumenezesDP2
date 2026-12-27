import { isPageScrollInput } from "@/lib/scroll-input";
import { type Cell, clamp, easeInOut, lerp } from "./digits";
import { arriving, type Crossing, type Ends, leaving, type Pose } from "./crossing";
import { aside, DEPTH, placeAt, track } from "./rail";
import { Gesture } from "./gesture";
import type { Face, Scene, Spot } from "./scene";
import { columns, isSign, ROWS, SPREAD, type Sign } from "./signs";
import { restingStop } from "./stops";

export const LAST = 7;
/** Seconds from one card to the next. */
const TURN = { across: 1.3, sideways: 1.1 };
/** Seconds a photo of him takes to become the next one on a phone: slower than its card, to be seen. */
const CHANGE = 2.4;
/** One drawing becomes the next in the time the card takes, and a little more. */
const REDRAW = 1.5;
/** Leaving the opening he goes up ahead of the first card, so he is never over what it says. Coming back he takes his time. */
const AHEAD = 0.8;
/** With the cards already past him: a drawing is done in less than this, and a photo of him hides. */
const HURRY = 0.25;
const HIDE = 0.14;
/** Let go by a finger: how firmly a card is pulled into place, and how near it lands on its own. */
const PULL = 9;
const NEAR = 0.02;
/** How soon the words of the opening are gone, and back. */
const FADE = 2.6;
/** How far out from behind him a card is. The furthest one leaves first and the fan opens as one. */
const outOf = (place: number, waiting: number) => 1 - (1 - clamp((place - (4 - waiting) * 0.015) / 0.32)) ** 2;

const mix = (p: Spot, q: Spot, k: number): Spot => ({
  x: lerp(p.x, q.x, k),
  y: lerp(p.y, q.y, k),
  size: lerp(p.size, q.size, k),
});

type Parts = {
  scene: () => Scene;
  stage: HTMLElement;
  hero: HTMLElement;
  cards: HTMLElement[];
  photos: Record<Face, HTMLElement>;
  crossing: Crossing;
  cells: (face: Face | Sign) => Cell[];
  /** The drawing over a card, how much of it is there, and where. */
  onSign: (sign: Sign | null, box?: Pose, shown?: [number, number]) => void;
  /** The first card takes what is docked in it along; on a trip that skips it, nothing docks. `him` is how far he still is from the opening. */
  onPlace: (place: number, leave: { x: number; y: number }, docks: boolean, share: number, him: number) => void;
};

/** Whether something under the finger can still scroll that way by itself. */
function hasRoom(target: EventTarget | null, way: number) {
  for (let node: Element | null = target instanceof Element ? target : null; node && node !== document.body; node = node.parentElement) {
    const room = node.scrollHeight - node.clientHeight;
    if (room < 2 || !/(auto|scroll)/.test(getComputedStyle(node).overflowY)) continue;
    if (way > 0 ? node.scrollTop < room - 1 : node.scrollTop > 1) return true;
  }
  return false;
}

/** Turns the scroll into the walk from card to card. Returns the way to undo it. */
export function startDeck({ scene, stage, hero, cards, photos, crossing, cells, onSign, onPlace }: Parts) {
  /** A phone turns cards sideways and has nothing to scroll; a computer walks with the page. */
  const sideways = scene().tall;
  let place = sideways ? 0 : window.scrollY / window.innerHeight;
  let rest = Math.round(place);
  let frame = 0;
  let quiet = 0;
  let touching = false;
  /** A trip over several cards: its two ends behave as neighbours and the rest stay out. */
  let trip: { low: number; high: number } | null = null;
  const step = () => window.innerHeight;
  /** The two stops it is between, and how far along. */
  const passage = () => {
    const from = trip ? trip.low : Math.min(Math.floor(place), LAST - 1);
    const to = trip ? trip.high : from + 1;
    return { from, to, f: (place - from) / (to - from) };
  };
  /** The finger holds the card, which moves exactly as much as the finger does. */
  type Grip = { x: number; y: number; since: number; start: number; held: boolean; up: number; trail: [x: number, time: number][] };
  let grip: Grip | null = null;
  /** On a phone he changes at his own pace, behind the cards. */
  let face = passage();
  const settled = () => {
    const now = passage();
    return !veil && face.from === now.from && face.to === now.to && face.f === now.f;
  };
  /** A finger took hold of cards that were still moving: from then until they stop, everything keeps up. */
  let rush = false;
  /** How hidden he is: cards that run past do not get his photo, only the one they stop at. */
  let veil = 0;
  /** Takes him a step closer to where the cards are. */
  const follows = (seconds: number) => {
    const now = passage();
    const same = face.from === now.from && face.to === now.to;
    // Cards already on the next passage: he finishes this one, faster, at the end they share.
    const end = [face.from, face.to].find((stop) => stop === now.from || stop === now.to);
    const { poses } = scene();
    const drawings = isSign(poses[face.from].face) && isSign(poses[face.to].face);
    const off = same && now.from === 0 && now.to === (aim ?? glide?.to);
    const goal = off ? 1 : same ? now.f : end === undefined ? (place >= face.to ? 1 : 0) : end === face.to ? 1 : 0;
    const late = rush && (!same || rest > now.to || rest < now.from);
    if (late && !drawings) {
      veil = Math.min(1, veil + seconds / HIDE);
      if (veil === 1) face = now;
      return;
    }
    veil = Math.max(0, veil - seconds / HIDE);
    if (!same && end === undefined && !late) {
      face = now;
      return;
    }
    const waiting = !same && now.f > 0 && now.f < 1;
    const own = (drawings ? REDRAW : CHANGE) / (waiting ? 2.5 : 1);
    const pace = late ? HURRY : same && now.from === 0 && goal > face.f ? AHEAD : own;
    const left = goal - face.f;
    face.f = Math.abs(left) <= seconds / pace ? goal : face.f + (Math.sign(left) * seconds) / pace;
    if (!same && face.f === goal) face = end === undefined ? now : { ...now, f: end === now.to ? 1 : 0 };
  };

  const draw = () => {
    const { u, top, height, card: slot, behind, fan, dock, edges, header, poses, pitch } = scene();
    const { from, to, f } = passage();
    /** The place as if the two ends were next to each other. */
    const walked = from + f;
    const seat = (stop: number) => (stop <= from ? stop : stop < to ? null : stop - (to - from) + 1);

    hero.style.opacity = String(1 - clamp(walked * FADE));
    hero.style.transform = `translate3d(${-(sideways ? pitch * aside(Math.min(walked, 1)) : walked * 5) * u}px, 0, 0)`;
    hero.style.pointerEvents = walked < 0.3 ? "" : "none";

    const spots = cards.map((card, i) => {
      const sits = seat(i + 1);
      if (sits === null) {
        card.style.visibility = "hidden";
        card.removeAttribute("data-open");
        return { x: 0, y: 0, size: 1 };
      }
      const d = sits - walked;
      const body = card.firstElementChild as HTMLElement;
      let at = { x: 0, y: 0, size: 1 };
      let turn = 0;
      let there = 1;
      let shown = 1;
      if (d <= 0) {
        if (!sideways) at.y = (-(slot.y + slot.height + 3) - top / u) * easeInOut(-d);
      } else {
        const near = clamp(1 - d);
        const gathered = 1 - easeInOut(walked);
        if (sits === 1) {
          at = mix(fan(1), at, easeInOut(near));
          turn = -7 * gathered;
        } else if (d < 1) {
          // Dips below the open card, then comes up in front and brakes into place.
          const from = dock(1);
          at = mix({ ...from, y: from.y + 2 * height * near * (1 - near) }, at, easeInOut(near));
          turn = 6 * Math.sin(Math.PI * near);
        } else {
          const waiting = Math.min(d, edges);
          at = mix(dock(waiting), fan(waiting), gathered);
          turn = -7 * gathered;
        }
        at = mix(behind, at, outOf(walked, Math.min(sits, 4)));
        there = walked > 0 ? clamp(edges + 2 - d) : 0;
        shown = clamp((near - 0.3) / 0.3);
      }
      if (sideways) {
        // Side by side, from the right, and with everything on them: never a blank sheet.
        const far = aside(d);
        at = { x: far * pitch, y: 0, size: 1 - Math.min(Math.abs(far), 1) * DEPTH.shrink };
        turn = -far * DEPTH.turn;
        there = Math.abs(d) < 1 ? 1 : 0;
        shown = 1;
      }
      card.style.zIndex = String(40 - i);
      card.style.transform = `translate3d(${at.x * u}px, ${at.y * u}px, 0) perspective(${160 * u}px) rotateY(${turn}deg) scale(${at.size})`;
      card.style.opacity = String(there);
      card.style.visibility = d < -0.98 || there < 0.01 ? "hidden" : "visible";
      body.style.opacity = String(shown);
      // What it says dissolves just under the header instead of running behind the menu.
      const covered = header - (slot.y + top / u + at.y);
      body.style.maskImage = body.style.webkitMaskImage =
        !sideways && d < 0 && covered > -3 ? `linear-gradient(transparent ${covered * u}px, #000 ${(covered + 3) * u}px)` : "";
      card.toggleAttribute("data-open", Math.abs(d) < 0.5);
      return at;
    });
    if (sideways) drawPortrait(face.from, face.to, face.f, spots);
    else drawPortrait(from, to, f, spots);
    const him = !sideways ? walked : face.from === 0 && !veil ? face.f : 1;
    onPlace(walked, walked > 1 ? spots[0] : { x: 0, y: 0 }, !(trip && from === 0), place / LAST, him);
  };

  /** Standing on the opening he is whole again. Before the first card, that cut belongs to the opening itself. */
  let cutting = false;
  const cut = (photo: HTMLElement, at: number, shape: string) => {
    if (at > 0) photo.style.clipPath = shape;
    else if (cutting) photo.style.clipPath = "";
    cutting = at > 0;
  };

  /**
   * He belongs to a card and moves with it. Between two of them he is only numbers:
   * a line undoes the photo, the numbers fly, another line puts the next one together.
   */
  const drawPortrait = (from: number, to: number, f: number, spots: Spot[]) => {
    const { u, left, top, poses, portrait, sign, rows, pitch } = scene();
    const large = (stop: number) => poses[stop].size > 0.4;
    // Large, he comes off his card while it is still on the screen, and lands once it has
    // stopped. The windows mirror each other, so going back is going there in reverse.
    const [leaves, lands] = [large(from), large(to)];
    /** A finger can take a card away faster than that: then he comes off as fast as it goes. */
    const taken = (stop: number) => (large(stop) && stop > 0 ? Math.abs(spots[stop - 1].x) / (pitch * 0.3) : 0);
    const melt = {
      undone: clamp(Math.max((f - 0.02) / (leaves ? 0.15 : 0.18), taken(from))),
      made: clamp(Math.min((f - (lands ? 0.83 : 0.8)) / (lands ? 0.15 : 0.18), 1 - taken(to))),
      // The trip takes the time between one line and the other, so he never stops to wait.
      go: leaves === lands ? 0.17 : leaves ? 0.08 : 0.185,
      span: leaves === lands ? 0.64 : 0.71,
    };
    const pose = (stop: number) => {
      const { x, y, size, face } = poses[stop];
      // On a phone cards slide under him: going along would push him one way to come back the other.
      // A drawing stays in the header, wherever its card goes.
      const card = stop > 0 && !sideways && !isSign(face) ? spots[stop - 1] : { x: 0, y: 0 };
      const foot = top + (y + card.y) * u;
      const height = (isSign(face) ? sign : portrait.height * size) * u;
      const width = isSign(face) ? (height * columns(face)) / ROWS : portrait.width * u * size;
      return { x: left + (x + card.x) * u - width / 2, y: foot - height, width, height };
    };
    const [a, b] = [pose(from), pose(to)];
    const pictures = [poses[from].face, poses[to].face] as const;
    const digit = (face: Face | Sign, { height }: Pose) => (isSign(face) ? (height / ROWS) * SPREAD : (height / rows) * 1.08);
    const ends: Ends = { size: [digit(pictures[0], a), digit(pictures[1], b)], photo: [!isSign(pictures[0]), !isSign(pictures[1])] };
    if (sideways) {
      drawInNumbers(from, to, f, a, b, melt, ends);
      return;
    }
    const [out, back] = [leaving(f), arriving(f)];
    const second = f > 0.5;
    const at = second ? b : a;
    const stop = second ? to : from;
    const now = poses[stop].face;
    if (isSign(now) && (second ? back > 0 : out < 1)) onSign(now, at, second ? [0, back] : [out, 1]);
    else onSign(null);
    for (const face of Object.keys(photos) as Face[]) {
      const photo = photos[face];
      const here = poses[stop].face === face && (second ? back > 0 : out < 1);
      photo.style.opacity = here ? "1" : "0";
      if (!here) continue;
      photo.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) scale(${poses[stop].size})`;
      cut(photo, from + f, second ? `inset(0 0 ${(1 - back) * 100}% 0)` : `inset(${out * 100}% 0 0 0)`);
    }
    if (out > 0 && back < 1) crossing.draw(pictures.join(), [cells(pictures[0]), cells(pictures[1])], a, b, f, portrait.height * u, ends);
    else crossing.clear();
  };

  /** On the way back to the opening. */
  let homeward = false;

  /**
   * On a phone the photo turns into numbers and the numbers into the next photo, right where
   * he is. They only travel when his next place is another one, and then straight to it.
   */
  type Melt = { undone: number; made: number; go: number; span: number };
  const drawInNumbers = (from: number, to: number, f: number, a: Pose, b: Pose, melt: Melt, ends: Ends) => {
    const { poses } = scene();
    const { undone, made } = melt;
    // Set where a passage starts: turning around in the middle of it must not make the numbers jump.
    if (f <= 0 || f >= 1) homeward = f >= 1;
    const second = f > 0.5;
    const stop = second ? to : from;
    const at = second ? b : a;
    const now = poses[stop].face;
    if (veil < 1 && isSign(now) && (second ? made > 0 : undone < 1)) onSign(now, at, second ? [0, made] : [undone, 1]);
    else onSign(null);
    for (const picture of Object.keys(photos) as Face[]) {
      const photo = photos[picture];
      const here = poses[stop].face === picture && (second ? made > 0 : undone < 1);
      photo.style.opacity = here ? String(1 - veil) : "0";
      if (!here) continue;
      photo.style.transform = `translate3d(${at.x}px, ${at.y}px, 0) scale(${poses[stop].size})`;
      cut(photo, from + f, second ? `inset(0 0 ${(1 - made) * 100}% 0)` : `inset(${undone * 100}% 0 0 0)`);
    }
    if (undone <= 0 || made >= 1 || veil === 1) {
      crossing.clear();
      return;
    }
    const pictures = [poses[from].face, poses[to].face] as const;
    // Always over the cards, and over his name too: his change is what there is to see between two of them.
    crossing.turn(pictures.join(), [cells(pictures[0]), cells(pictures[1])], a, b, { f, ...melt }, ends, 1 - veil, from === 0, from === 0 && homeward);
  };

  /** The card it is playing towards; null while it follows the scrollbar or a finger. */
  let aim: number | null = null;
  /** Let go by a finger: the stop it runs to and its speed, in cards a second. */
  let glide: { to: number; speed: number } | null = null;
  /** Where it goes after finishing the passage it is in. */
  let then: number | null = null;
  let speed = 0;
  let last = 0;
  let written = window.scrollY;
  const write = () => {
    if (sideways) return;
    written = Math.round(place * step());
    window.scrollTo(0, written);
  };

  const tick = (now: number) => {
    frame = 0;
    // A frame carries the time it was due, which can be before the gesture that asked for it.
    const seconds = Math.min(Math.max(now - last, 0), 34) / 1000;
    last = now;
    if (glide) {
      const at = track(place);
      // A spring that never swings: it starts at the speed of the finger and only brakes.
      const left = at - glide.to;
      const push = glide.speed + PULL * left;
      const fade = Math.exp(-PULL * seconds);
      const next = glide.to + (left + push * seconds) * fade;
      glide.speed = (glide.speed - PULL * push * seconds) * fade;
      place = placeAt(next);
      // The last bit is the same landing as when a card is called by a button.
      if (Math.abs(next - glide.to) < NEAR) {
        aim = glide.to;
        speed = 1 / TURN.sideways;
        glide = null;
      }
      follows(seconds);
      draw();
      wake();
      return;
    }
    if (aim === null && sideways) {
      follows(seconds);
      draw();
      if (!settled()) wake();
      return;
    }
    if (aim !== null) {
      const left = aim - place;
      place = Math.abs(left) <= speed * seconds ? aim : place + Math.sign(left) * speed * seconds;
      write();
      const landed = place === aim;
      if (landed) {
        rush = false;
        aim = trip = null;
      }
      if (sideways) follows(seconds);
      draw();
      if (landed && then !== null) play(then);
      if (aim !== null || (sideways && !settled())) wake();
      return;
    }
    const target = clamp(window.scrollY / step() / LAST) * LAST;
    // The scrollbar jumps; following it over a few frames hides the jump.
    place = Math.abs(target - place) < 0.0008 ? target : lerp(target, place, 0.76 ** (seconds * 60));
    draw();
    if (place !== target) wake();
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(tick);
  };

  /** Sets off for a stop. Far ones are one passage too, never a run through every card. */
  const play = (stop: number) => {
    then = null;
    if (trip) {
      if (stop === trip.low || stop === trip.high) aim = stop;
      else then = stop;
      return;
    }
    if (place === stop) {
      aim = null;
      return;
    }
    const nearest = stop > place ? Math.ceil(place) : Math.floor(place);
    const midway = nearest !== place;
    aim = stop;
    if (Math.abs(stop - place) > 1) {
      if (midway) [aim, then] = [nearest, stop];
      else trip = { low: Math.min(place, stop), high: Math.max(place, stop) };
    }
    speed = (trip ? trip.high - trip.low : then === null ? 1 : 1.6) / (sideways ? TURN.sideways : TURN.across);
  };

  /** Plays the whole passage at an even pace, from wherever the cards are now. */
  const goTo = (stop: number, instant = false) => {
    rest = Math.min(Math.max(stop, 0), LAST);
    window.clearTimeout(quiet);
    glide = null;
    if (instant) {
      aim = then = trip = null;
      place = rest;
      face = passage();
      veil = 0;
      rush = false;
      write();
      draw();
      return;
    }
    play(rest);
    if (aim === null) return;
    if (!frame) last = performance.now();
    wake();
  };

  const settle = () => {
    if (sideways || touching || aim !== null) return;
    goTo(restingStop({ y: window.scrollY, from: rest * step(), step: step(), last: LAST }));
  };
  const later = () => {
    window.clearTimeout(quiet);
    quiet = window.setTimeout(settle, 150);
  };

  const onScroll = () => {
    // Its own writes come back as scroll events too.
    if (sideways || Math.abs(window.scrollY - written) < 2) return;
    aim = then = trip = null;
    if (!frame) last = performance.now();
    wake();
    later();
  };
  const gesture = new Gesture();
  const onWheel = (event: WheelEvent) => {
    const across = Math.abs(event.deltaX) > Math.abs(event.deltaY);
    const lines = event.deltaMode === WheelEvent.DOM_DELTA_LINE ? 40 : 1;
    if (sideways ? event.ctrlKey : !isPageScrollInput(event)) return;
    // The same as for a finger: a text scrolls to its end first, and only then the next card comes.
    if (sideways && !across && hasRoom(event.target, Math.sign(event.deltaY))) {
      gesture.read(event.deltaY * lines, performance.now());
      return;
    }
    event.preventDefault();
    const way = gesture.feed((across ? event.deltaX : event.deltaY) * lines, performance.now());
    if (!way) return;
    const back = trip && aim !== null && way !== Math.sign(aim - place);
    goTo(back ? (aim === trip!.low ? trip!.high : trip!.low) : rest + way);
  };
  const onKey = (event: KeyboardEvent) => {
    const aside = sideways && !event.metaKey && !event.altKey ? { ArrowRight: 1, ArrowLeft: -1 }[event.key] : undefined;
    if (aside) {
      if (!event.repeat || aim === null) goTo(rest + aside);
      return;
    }
    if (!isPageScrollInput(event)) return;
    event.preventDefault();
    if (event.repeat && aim !== null) return;
    const down = ["ArrowDown", "PageDown"].includes(event.key) || (event.key === " " && !event.shiftKey);
    const up = ["ArrowUp", "PageUp"].includes(event.key) || (event.key === " " && event.shiftKey);
    goTo(down ? rest + 1 : up ? rest - 1 : event.key === "Home" ? 0 : LAST);
  };
  const onFocus = (event: FocusEvent) => {
    const index = cards.findIndex((card) => card.contains(event.target as Node));
    const stop = index >= 0 ? index + 1 : hero.contains(event.target as Node) ? 0 : -1;
    if (stop >= 0 && stop !== rest) goTo(stop);
  };
  /** Sends the cards to a stop. Taken while they still moved, they go on at the speed they have. */
  const letGo = (stop: number, speed: number) => {
    if (!rush) {
      goTo(stop);
      return;
    }
    rest = Math.min(Math.max(stop, 0), LAST);
    aim = then = null;
    const far = rest - track(place);
    // Not so fast that it would pass the stop and have to come back.
    glide = { to: rest, speed: Math.sign(far) * Math.min(Math.max(speed * Math.sign(far), 0), PULL * Math.abs(far)) };
    if (!frame) last = performance.now();
    wake();
  };
  const onTouch = (event: TouchEvent) => {
    touching = event.touches.length > 0;
    const finger = event.touches[0];
    if (event.type === "touchstart" && event.touches.length === 1 && sideways) {
      grip = { x: finger.clientX, y: finger.clientY, since: event.timeStamp, start: 0, held: false, up: 0, trail: [] };
      return;
    }
    // A second finger, or none left. Either way the card the first one held must not stay where it is.
    if (!sideways && !touching) later();
    if (!grip || (touching && event.touches.length < 2)) return;
    const { trail, held, up, x, since } = grip;
    grip = null;
    if (!held) {
      // Those used to scrolling down get there too.
      if (!touching && Math.abs(up) > 36) letGo(rest + Math.sign(up), glide?.speed ?? 0);
      return;
    }
    // The time of the finger, not of the page: a busy frame must not turn a flick into a pause.
    const recent = trail.filter(([, time]) => event.timeStamp - time < 90);
    const took = event.timeStamp - since;
    let speed = 0;
    if (recent.length > 1) speed = (recent[0][0] - recent[recent.length - 1][0]) / (event.timeStamp - recent[0][1] + 1);
    // A phone that choked in the middle tells only where it ended: still a flick, if all of it was short.
    else if (took < 300) speed = (x - trail[trail.length - 1][0]) / (took + 1);
    const at = track(place);
    const off = at - rest;
    const way = Math.sign(speed);
    let stop = Math.abs(off) > 1 ? Math.round(at) : Math.abs(off) > 0.3 ? rest + Math.sign(off) : rest;
    // On its way there already, one more flick is one more card. Against it, the first one back.
    if (!touching && Math.abs(speed) > 0.25) stop = off * way < 0 ? rest + way : way > 0 ? Math.floor(at) + 1 : Math.ceil(at) - 1;
    letGo(stop, (speed * 1000) / (scene().pitch * scene().u));
  };
  const onDrag = (event: TouchEvent) => {
    if (!grip || trip || event.touches.length !== 1) return;
    const finger = event.touches[0];
    const [dx, dy] = [grip.x - finger.clientX, grip.y - finger.clientY];
    if (!grip.held) {
      if (Math.hypot(dx, dy) < 8) return;
      if (Math.abs(dy) > Math.abs(dx)) {
        // Pulling down on the opening is the browser's, and a long card scrolls first.
        if ((rest === 0 && dy < 0) || hasRoom(event.target, Math.sign(dy))) grip = null;
        else grip.up = dy;
        return;
      }
      if (grip.up) return;
      // Takes the card where it is now, still moving or not: no jump of the first few pixels.
      Object.assign(grip, { held: true, x: finger.clientX, start: track(place) });
      rush = place % 1 !== 0;
      aim = then = glide = null;
    }
    event.preventDefault();
    grip.trail.push([finger.clientX, event.timeStamp]);
    if (grip.trail.length > 12) grip.trail.shift();
    const { start, x } = grip;
    const at = start + (x - finger.clientX) / (scene().pitch * scene().u);
    place = placeAt(Math.min(Math.max(at, start - 1, 0), start + 1, LAST));
    if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(follow);
    }
  };
  const follow = (now: number) => {
    frame = 0;
    follows(Math.min(Math.max(now - last, 0), 34) / 1000);
    last = now;
    draw();
    // Let go before this frame came: the card is already on its way. Or he is still changing.
    if (aim !== null || glide || !settled()) wake();
  };
  const onResize = () => {
    goTo(rest, true);
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("wheel", onWheel, { passive: false });
  window.addEventListener("keydown", onKey);
  window.addEventListener("resize", onResize);
  window.addEventListener("touchstart", onTouch, { passive: true });
  window.addEventListener("touchend", onTouch, { passive: true });
  window.addEventListener("touchcancel", onTouch, { passive: true });
  window.addEventListener("touchmove", onDrag, { passive: false });
  stage.addEventListener("focusin", onFocus);
  draw();
  later();

  return {
    goTo,
    draw,
    /** The stop it is at, or on its way to. */
    get rest() {
      return rest;
    },
    stop() {
      cancelAnimationFrame(frame);
      window.clearTimeout(quiet);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchend", onTouch);
      window.removeEventListener("touchcancel", onTouch);
      window.removeEventListener("touchmove", onDrag);
      stage.removeEventListener("focusin", onFocus);
      crossing.clear();
      const touched = [hero, ...Object.values(photos)];
      cards.forEach((card) => touched.push(card, card.firstElementChild as HTMLElement));
      touched.forEach((el) => el.removeAttribute("style"));
    },
  };
}
