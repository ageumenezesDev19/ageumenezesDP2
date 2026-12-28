import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { startDeck } from "@/business/deck";
import { track } from "@/business/rail";
import { lyingScene, type Scene, tallScene, wideScene } from "@/business/scene";

const el = () => {
  const node = document.createElement("div");
  node.append(document.createElement("div"));
  return node;
};
const HEIGHT = 1000;
let deck: ReturnType<typeof startDeck>;
let scene: Scene;
let places: number[];
let carried: number[];
let photos: Record<string, HTMLElement>;
let crossing: Record<string, () => void>;
let sign: string | null;
let him: number;
let cards: HTMLElement[];
let hero: HTMLElement;

const start = (on: Scene) => {
  scene = on;
  photos = { smile: el(), light: el(), mono: el() };
  crossing = { draw() {}, turn() {}, clear() {} };
  deck = startDeck({
    scene: () => scene,
    stage: el(),
    hero: (hero = el()),
    cards,
    photos: photos as never,
    crossing: new Proxy({}, { get: (_, name: string) => crossing[name] }) as never,
    cells: () => [],
    onSign: (now) => (sign = now),
    onPlace: (place, leave, _docks, _share, his) => {
      him = his;
      places.push(place);
      carried.push(leave.y);
    },
  });
};

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["requestAnimationFrame", "cancelAnimationFrame", "performance", "setTimeout", "clearTimeout"] });
  let y = 0;
  Object.assign(window, { innerWidth: 1600, innerHeight: HEIGHT });
  Object.defineProperty(window, "scrollY", { get: () => y, configurable: true });
  window.scrollTo = ((_: number, to: number) => {
    y = to;
    window.dispatchEvent(new Event("scroll"));
  }) as typeof window.scrollTo;
  places = [];
  carried = [];
  cards = Array.from({ length: 7 }, el);
  start(wideScene());
});
afterEach(() => {
  deck.stop();
  vi.useRealTimers();
});

const wheel = (deltaY: number) => window.dispatchEvent(new WheelEvent("wheel", { deltaY, cancelable: true }));

it("plays the whole passage from one flick, without stopping or going back", () => {
  places.length = 0;
  for (let i = 0; i < 75; i += 1) {
    wheel(75 * 0.94 ** i);
    vi.advanceTimersByTime(16);
  }
  vi.advanceTimersByTime(1500);
  expect(places.at(-1)).toBe(1);
  const steps = places.slice(1).map((place, i) => place - places[i]);
  expect(steps.slice(0, -1).every((step) => step > 0)).toBe(true);
  expect(window.scrollY).toBe(HEIGHT);
});

it("goes back from where it is when the gesture changes direction", () => {
  wheel(120);
  vi.advanceTimersByTime(500);
  const turned = places.at(-1)!;
  expect(turned).toBeGreaterThan(0.1);
  wheel(-120);
  vi.advanceTimersByTime(34);
  expect(places.at(-1)).toBeLessThan(turned);
  expect(places.at(-1)).toBeGreaterThan(turned - 0.1);
  vi.advanceTimersByTime(1500);
  expect(places.at(-1)).toBe(0);
});

it("follows the scrollbar and then rests on a card", () => {
  window.scrollTo(0, 2300);
  vi.advanceTimersByTime(3000);
  expect(places.at(-1)).toBe(3);
});

it("starts even when the frame's clock is behind the gesture's", () => {
  const frame = window.requestAnimationFrame;
  vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => frame((now) => run(now - 20)));
  wheel(120);
  vi.advanceTimersByTime(1600);
  vi.unstubAllGlobals();
  expect(Math.min(...places)).toBeGreaterThanOrEqual(0);
  expect(places.at(-1)).toBe(1);
});

/** Centre and size of a card on the 100 x 64 board. */
const spot = (card: HTMLElement) => {
  const [x, y] = card.style.transform.match(/-?[\d.]+(e-\d+)?(?=px)/g)!.map((v) => Number(v) / 15.625);
  return { x: 50 + x, y: 35.6 + y, size: Number(card.style.transform.match(/scale\(([\d.]+)/)![1]) };
};

it("brings every card out from behind his chest, solid, instead of fading it in beside him", () => {
  expect(cards.every((card) => card.style.visibility === "hidden")).toBe(true);
  wheel(120);
  const before = new Map<HTMLElement, ReturnType<typeof spot>>();
  for (let t = 0; t < 700; t += 16) {
    vi.advanceTimersByTime(16);
    cards.slice(0, 5).forEach((card) => {
      if (card.style.visibility === "hidden") return;
      expect(card.style.opacity).toBe("1");
      const now = spot(card);
      const last = before.get(card);
      // Where the photo is fully solid, whatever is in front of it.
      if (!last) {
        expect(now.x - 46 * now.size).toBeGreaterThan(58);
        expect(now.x + 46 * now.size).toBeLessThan(79);
        expect(now.y - 25 * now.size).toBeGreaterThan(42);
        expect(now.y + 25 * now.size).toBeLessThan(48.8);
      } else expect(Math.hypot(now.x - last.x, now.y - last.y)).toBeLessThan(4);
      before.set(card, now);
    });
  }
  expect(before.size).toBe(5);
});

it("goes straight from the last card to the opening, without running through the ones between", () => {
  deck.goTo(7, true);
  places.length = 0;
  deck.goTo(0);
  const seen = new Set<number>();
  for (let t = 0; t < 1200; t += 16) {
    vi.advanceTimersByTime(16);
    cards.forEach((card, i) => card.style.visibility !== "hidden" && seen.add(i));
  }
  vi.advanceTimersByTime(400);
  expect([...seen]).toEqual([6]);
  expect(Math.max(...places)).toBeLessThanOrEqual(1);
  expect(places.at(-1)).toBe(0);
  expect(window.scrollY).toBe(0);
});

it("turns back half-way through a long trip and keeps the deck whole", () => {
  deck.goTo(5);
  vi.advanceTimersByTime(500);
  wheel(-120);
  vi.advanceTimersByTime(1500);
  expect(window.scrollY).toBe(0);
  deck.goTo(5);
  vi.advanceTimersByTime(1500);
  expect(window.scrollY).toBe(5000);
  expect(cards[4].hasAttribute("data-open")).toBe(true);
});

it("leaves the windows where they float until the first card goes up", () => {
  wheel(120);
  vi.advanceTimersByTime(1500);
  expect(carried.every((y) => y === 0)).toBe(true);
  wheel(120);
  vi.advanceTimersByTime(700);
  expect(carried.at(-1)).toBeLessThan(-10);
});

it("always has one thing in place on a computer too: him, a drawing, or numbers", () => {
  let flying = 0;
  crossing.draw = () => (flying += 1);
  for (let from = 0; from < 7; from += 1) {
    deck.goTo(from, true);
    deck.goTo(from + 1);
    for (let t = 0; t < 1500; t += 16) {
      flying = 0;
      vi.advanceTimersByTime(16);
      const seen = Object.values(photos).filter((photo) => photo.style.opacity === "1").length + (sign ? 1 : 0);
      expect(seen).toBeLessThan(2);
      if (places.at(-1)! % 1) expect(seen + flying, `${from}, ${t} ms`).toBeGreaterThan(0);
    }
    const now = Object.keys(photos).find((name) => photos[name].style.opacity === "1") ?? sign;
    expect(now).toBe(scene.poses[from + 1].face);
  }
});

describe("on a phone", () => {
  let drawn: Record<"from" | "to", { x: number; y: number; width: number }>[];
  beforeEach(() => {
    deck.stop();
    start(tallScene(393, HEIGHT));
    drawn = [];
    crossing.turn = ((_: unknown, __: unknown, from: never, to: never) => {
      drawn.push({ from, to });
    }) as never;
  });
  const touch = (type: string, at?: [x: number, y: number], late = 0) => {
    const event = new Event(type, { cancelable: true, bubbles: true });
    Object.assign(event, { touches: at ? [{ clientX: at[0], clientY: at[1] }] : [] });
    Object.defineProperty(event, "timeStamp", { value: performance.now() - late });
    window.dispatchEvent(event);
    return event;
  };
  const drag = (from: [number, number], to: [number, number], ms: number) => {
    touch("touchstart", from);
    for (let i = 1; i <= 10; i += 1) {
      vi.advanceTimersByTime(ms / 10);
      touch("touchmove", [from[0] + ((to[0] - from[0]) * i) / 10, from[1] + ((to[1] - from[1]) * i) / 10]);
    }
    vi.advanceTimersByTime(17);
  };
  const letGo = (late = 0) => {
    touch("touchend", undefined, late);
    vi.advanceTimersByTime(1600);
  };
  const x = (card: HTMLElement) => Number(card.style.transform.match(/-?[\d.]+(?=px)/)![0]);
  /** What stands there: a photo of him, or the drawing over a card. */
  const seen = () => [...Object.entries(photos).filter(([, el]) => el.style.opacity === "1").map(([picture]) => picture), ...(sign ? [sign] : [])];

  it("never scrolls the page", () => {
    const scrolled = vi.spyOn(window, "scrollTo");
    deck.goTo(3);
    vi.advanceTimersByTime(1600);
    expect(places.at(-1)).toBe(3);
    expect(scrolled).not.toHaveBeenCalled();
  });

  it("moves the card sideways as much as the finger, both ways", () => {
    deck.goTo(2, true);
    drag([350, 400], [150, 400], 400);
    expect(x(cards[1])).toBeCloseTo(-180, -1);
    drag([150, 400], [150, 400], 1);
    letGo();
    deck.goTo(2, true);
    drag([50, 400], [250, 400], 400);
    expect(x(cards[1])).toBeCloseTo(180, -1);
  });

  it("goes on after a flick, even when the page hears about it late", () => {
    deck.goTo(1, true);
    drag([300, 400], [200, 400], 60);
    letGo();
    expect(places.at(-1)).toBe(2);
    drag([300, 400], [200, 400], 60);
    vi.advanceTimersByTime(300);
    letGo(317);
    expect(places.at(-1)).toBe(3);
  });

  it("comes back when the finger gives up", () => {
    deck.goTo(1, true);
    drag([300, 400], [230, 400], 400);
    vi.advanceTimersByTime(200);
    letGo();
    expect(places.at(-1)).toBe(1);
  });

  it("also turns for those who swipe up, and leaves pulling down on the opening to the browser", () => {
    drag([200, 600], [200, 480], 100);
    letGo();
    expect(places.at(-1)).toBe(1);
    deck.goTo(0, true);
    touch("touchstart", [200, 200]);
    expect(touch("touchmove", [200, 320]).defaultPrevented).toBe(false);
    letGo();
    expect(places.at(-1)).toBe(0);
  });

  it("always has something there: him, a drawing, or numbers, and never two at once", () => {
    for (let from = 0; from < 7; from += 1) {
      deck.goTo(from, true);
      deck.goTo(from + 1);
      for (let t = 0; t < 2700; t += 32) {
        drawn = [];
        vi.advanceTimersByTime(32);
        expect(drawn.length + seen().length, `${from}, ${t} ms`).toBeGreaterThan(0);
        expect(seen().length).toBeLessThan(2);
      }
      expect(seen()).toEqual([scene.poses[from + 1].face]);
    }
  });

  it("turns one drawing into the next in the same place", () => {
    deck.goTo(2, true);
    deck.goTo(3);
    vi.advanceTimersByTime(2700);
    expect(drawn.length).toBeGreaterThan(20);
    for (const { from, to } of drawn) expect([from.x + from.width / 2, from.y]).toEqual([to.x + to.width / 2, to.y].map((n) => expect.closeTo(n, 6)));
  });

  it("lets the card arrive first and takes twice as long over the photo", () => {
    deck.goTo(4, true);
    deck.goTo(5);
    vi.advanceTimersByTime(1180);
    expect(places.at(-1)).toBe(5);
    expect(x(cards[4])).toBe(0);
    drawn = [];
    vi.advanceTimersByTime(600);
    expect(drawn.length).toBeGreaterThan(20);
    vi.advanceTimersByTime(900);
    drawn = [];
    vi.advanceTimersByTime(200);
    expect(drawn).toEqual([]);
    expect(seen()).toEqual([scene.poses[5].face]);
  });

  it("does not keep him behind when someone turns several cards in a row", () => {
    deck.goTo(1, true);
    for (const stop of [2, 3, 4, 5]) {
      deck.goTo(stop);
      vi.advanceTimersByTime(700);
    }
    vi.advanceTimersByTime(2800);
    expect(places.at(-1)).toBe(5);
    expect(seen()).toEqual([scene.poses[5].face]);
    deck.goTo(0);
    vi.advanceTimersByTime(2800);
    expect(seen()).toEqual(["smile"]);
  });

  it("brings every card in from the right, the first one too", () => {
    for (let from = 0; from < 7; from += 1) {
      deck.goTo(from, true);
      deck.goTo(from + 1);
      let last = Infinity;
      for (let t = 0; t < 1200; t += 32) {
        vi.advanceTimersByTime(32);
        const now = x(cards[from]);
        expect(now).toBeLessThanOrEqual(last);
        expect(now).toBeGreaterThanOrEqual(0);
        last = now;
      }
      expect(last).toBe(0);
    }
  });

  describe.each([[7, 6], [5, 4], [5, 6], [4, 5], [6, 7]])("from %i to %i", (from, to) => {
    const side = from > to ? 1 : -1;
    const large = Math.max(from, to) === 7 ? 7 : 5;
    /** How far the card has taken him to the side, frame by frame, and whether he is still a photo. */
    const follow = () => {
      const home = scene.poses[large].x * scene.u + scene.left;
      const way: { him: number; card: number; solid: boolean }[] = [];
      for (let t = 0; t < 2700; t += 16) {
        drawn = [];
        vi.advanceTimersByTime(16);
        const pose = drawn.at(-1);
        const on = pose && (pose.from.width > 100 ? pose.from : pose.to);
        const solid = photos[scene.poses[large].face].style.opacity === "1";
        if (on) way.push({ him: on.x + on.width / 2 - home, card: x(cards[large - 1]), solid });
      }
      return way;
    };
    const check = (way: ReturnType<typeof follow>) => {
      expect(way.length).toBeGreaterThan(50);
      for (const { him, card, solid } of way) {
        expect(him, "never pushed aside by the card").toBeCloseTo(0, 6);
        if (solid) expect(Math.abs(card), "numbers before his card is gone").toBeLessThan(scene.u * 30);
      }
    };
    beforeEach(() => deck.goTo(from, true));

    it("goes smoothly when it plays by itself", () => {
      deck.goTo(to);
      check(follow());
    });
    it("goes smoothly after a quick flick of the finger", () => {
      const start = side > 0 ? 60 : 330;
      drag([start, 400], [start + side * 190, 400], 90);
      touch("touchend");
      check(follow());
      expect(places.at(-1)).toBe(to);
    });
  });

  describe("with flicks one on top of the other", () => {
    const flick = (way: 1 | -1, ms = 60, gap = 40) => {
      drag(way > 0 ? [340, 400] : [60, 400], way > 0 ? [150, 400] : [250, 400], ms);
      touch("touchend");
      vi.advanceTimersByTime(gap);
    };
    /** The longest step between two frames, in cards. */
    const leap = () => Math.max(...places.slice(1).map((now, i) => Math.abs(track(now) - track(places[i]))));

    it.each([20, 90, 200, 350])("counts every one, %i ms apart, and never jumps", (gap) => {
      places.length = 0;
      for (let i = 0; i < 6; i += 1) flick(1, 60, gap);
      vi.advanceTimersByTime(2600);
      expect(places.at(-1)).toBe(6);
      expect(leap()).toBeLessThan(0.3);
      places.length = 0;
      for (let i = 0; i < 6; i += 1) flick(-1, 60, gap);
      vi.advanceTimersByTime(2600);
      expect(places.at(-1)).toBe(0);
      expect(leap()).toBeLessThan(0.3);
      expect(seen()).toEqual(["smile"]);
    });

    it("gives him back whole on the opening, even when the phone drops frames on the way", () => {
      vi.stubGlobal("requestAnimationFrame", (run: FrameRequestCallback) => window.setTimeout(() => run(performance.now()), 34));
      for (const gap of [15, 40, 90, 140, 200, 260, 320, 380, 450, 700]) {
        for (const from of [1, 2, 3, 5, 7]) {
          deck.goTo(from, true);
          for (let i = 0; i < from; i += 1) flick(-1, 60, gap);
          vi.advanceTimersByTime(3200);
          expect(places.at(-1)).toBe(0);
          expect(photos.smile.style.opacity).toBe("1");
          expect(photos.smile.style.clipPath, `${from} cards, ${gap} ms`).toMatch(/^(|inset\(0(%|px)? 0(px)? 0(%|px)? 0(px)?\))$/);
        }
      }
      vi.unstubAllGlobals();
    });

    it("counts a flick the phone choked on, with one point to tell", () => {
      deck.goTo(3, true);
      touch("touchstart", [340, 400]);
      vi.advanceTimersByTime(20);
      touch("touchmove", [328, 400]);
      vi.advanceTimersByTime(130);
      touch("touchmove", [250, 400]);
      letGo();
      expect(places.at(-1)).toBe(4);
    });

    it("keeps the usual pace when the card was standing still", () => {
      deck.goTo(3, true);
      drag([340, 400], [260, 400], 60);
      touch("touchend");
      const left = 4 - places.at(-1)!;
      vi.advanceTimersByTime(left * 1100 - 60);
      expect(places.at(-1)).toBeLessThan(4);
      vi.advanceTimersByTime(110);
      expect(places.at(-1)).toBe(4);
    });

    it("turns around at once when the finger does", () => {
      for (let i = 0; i < 4; i += 1) flick(1);
      const far = places.at(-1)!;
      flick(-1, 60, 1600);
      expect(places.at(-1)).toBe(Math.floor(far));
    });

    it("never stays between two cards when a second finger comes before the first has gone", () => {
      deck.goTo(2, true);
      drag([340, 400], [200, 400], 80);
      const two = new Event("touchstart", { cancelable: true, bubbles: true });
      window.dispatchEvent(Object.assign(two, { touches: [{ clientX: 200, clientY: 400 }, { clientX: 300, clientY: 400 }] }));
      vi.advanceTimersByTime(60);
      touch("touchend", [300, 400]);
      letGo();
      expect(places.at(-1)! % 1).toBe(0);
    });

    it("has the right drawing soon after the last card stops", () => {
      deck.goTo(1, true);
      flick(1);
      flick(1);
      flick(1);
      vi.advanceTimersByTime(1100);
      expect(places.at(-1)).toBe(4);
      expect(seen()).toEqual([scene.poses[4].face]);
    });
  });

  it("shows only the card that leaves and the one that comes, both with what they say", () => {
    for (let from = 1; from < 7; from += 1) {
      deck.goTo(from, true);
      expect(cards.filter((card) => card.style.visibility !== "hidden")).toEqual([cards[from - 1]]);
      deck.goTo(from + 1);
      vi.advanceTimersByTime(560);
      const shown = cards.filter((card) => card.style.visibility !== "hidden");
      expect(shown).toEqual([cards[from - 1], cards[from]]);
      shown.forEach((card) => expect((card.firstElementChild as HTMLElement).style.opacity).toBe("1"));
    }
  });
});

describe("between the opening of a phone and the cards", () => {
  beforeEach(() => {
    deck.stop();
    Object.assign(window, { innerWidth: 440, innerHeight: 793 });
    start(tallScene());
  });

  it("goes up ahead of the first card, so he is never over what it says", () => {
    deck.goTo(0, true);
    deck.goTo(1);
    vi.advanceTimersByTime(500);
    // The card is still on its way in, and most of his is done.
    expect(places.at(-1)).toBeLessThan(0.5);
    expect(him).toBeGreaterThan(0.6);
    vi.advanceTimersByTime(350);
    expect(places.at(-1)).toBeLessThan(0.85);
    expect([him, sign]).toEqual([1, "code"]);
  });

  it("tells which card it is going to, so a phone turned on the way stays on it", () => {
    deck.goTo(0, true);
    deck.goTo(4);
    vi.advanceTimersByTime(300);
    expect(deck.rest).toBe(4);
    scene = lyingScene(852, 340, 59);
    window.dispatchEvent(new Event("resize"));
    expect([deck.rest, places.at(-1)]).toEqual([4, 4]);
  });

  it("takes his time to come back, from the next card or from the last", () => {
    for (const card of [1, 5, 7]) {
      deck.goTo(card, true);
      deck.goTo(0);
      vi.advanceTimersByTime(1250);
      expect(places.at(-1)).toBe(0);
      expect(him).toBeGreaterThan(0.2);
      vi.advanceTimersByTime(1400);
      expect(photos.smile.style.opacity).toBe("1");
      expect(him).toBe(0);
    }
  });

  it("comes down as one sheet only on the way back to the opening", () => {
    let cloud: unknown[] = [];
    crossing.turn = ((...args: unknown[]) => cloud.push(args[8])) as never;
    const passage = (from: number, to: number) => {
      deck.goTo(from, true);
      cloud = [];
      deck.goTo(to);
      vi.advanceTimersByTime(2900);
      return [...new Set(cloud)];
    };
    expect([passage(0, 1), passage(1, 0), passage(4, 5), passage(5, 4), passage(6, 7)]).toEqual([[false], [true], [false], [false], [false]]);
  });

  it("his numbers come down in front of his name, whole all the way", () => {
    const shown: number[] = [];
    crossing.turn = ((...args: unknown[]) => {
      shown.push(args[6] as number);
      expect(args[7]).toBe(true);
    }) as never;
    deck.goTo(1, true);
    deck.goTo(0);
    vi.advanceTimersByTime(2600);
    expect(shown.length).toBeGreaterThan(60);
    expect(new Set(shown)).toEqual(new Set([1]));
    expect(hero.style.opacity).toBe("1");
  });
});
