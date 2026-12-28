import { parallaxAvailable, pointerBlend, pointerTarget, trackPointer } from "@/components/deck/pointer";
import { scrollToY } from "@/lib/scroll";
import { Crossing } from "./crossing";
import { startDeck } from "./deck";
import { type Cell, clamp, lerp, newCanvas, paintPortrait, readPicture } from "./digits";
import { dress, PHONE, phoneScene, WIDE } from "./dress";
import { Field, type Layout } from "./field";
import { whereabouts } from "./here";
import { type Face, type Scene, wideScene } from "./scene";
import { SignBoard } from "./sign-board";
import { isSign, marksOf } from "./signs";
import { Windows } from "./windows";

const HEADER = 72;
/** triangulo.ts, after the six areas. */
const CODE = 6;
const FACES = ["smile", "light", "mono"] as const;

const loaded = (img: HTMLImageElement) =>
  img.decode ? img.decode().catch(() => undefined) : new Promise((done) => (img.onload = done));

/** `at` is the card in sight, if it is known. */
type Stage = { at: () => string | undefined; stop: () => void };

/** Everything on the page that moves. Markup and text live in the components. */
export function startStage(root: HTMLElement) {
  const [wide, phone] = [WIDE, PHONE].map((query) => window.matchMedia(query));
  let stage: Stage | null = null;
  const restart = () => {
    // Another shape of window is still the same visit: it goes on from the same card.
    const at = stage?.at();
    stage?.stop();
    if (wide.matches) stage = startStaged(root, wideScene, at);
    else if (phone.matches) stage = startStaged(root, () => phoneScene(root), at);
    else stage = startCompact(root, at);
  };
  restart();
  wide.addEventListener("change", restart);
  phone.addEventListener("change", restart);
  return () => {
    wide.removeEventListener("change", restart);
    phone.removeEventListener("change", restart);
    stage?.stop();
  };
}

const find = <T extends HTMLElement>(root: HTMLElement, name: string) => root.querySelector<T>(`[data-${name}]`)!;

/** Links and shared addresses: #projetos opens a card, #casa-avenca opens a project. */
function listenToAddresses(root: HTMLElement, open: (id: string, instant: boolean) => boolean, at?: string) {
  const follow = (instant: boolean) => {
    const id = decodeURIComponent(window.location.hash.slice(1));
    if (id) open(id, instant);
  };
  const click = (event: MouseEvent) => {
    const link = (event.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey) return;
    const id = link.hash.slice(1);
    if (!open(id, false)) return;
    event.preventDefault();
    history.replaceState(null, "", id === "inicio" ? window.location.pathname : `#${id}`);
  };
  const change = () => follow(true);
  const go = (event: Event) => open((event as CustomEvent<string>).detail, false);
  root.addEventListener("click", click);
  root.addEventListener("go", go);
  window.addEventListener("hashchange", change);
  if (at) open(at, true);
  else follow(true);
  return () => {
    root.removeEventListener("click", click);
    root.removeEventListener("go", go);
    window.removeEventListener("hashchange", change);
  };
}

function startOpening(root: HTMLElement, field: Field, photo: HTMLImageElement, rows: number, atStart = () => window.scrollY < 4) {
  let cancelled = false;
  const fresh = root.dataset.opening === "wait" && atStart();
  root.dataset.opening = "";
  if (fresh) field.hold();
  else field.skip();
  Promise.all([loaded(photo), document.fonts.load('700 16px "JetBrains Mono"', "01")]).then(() => {
    if (cancelled) return;
    const still = atStart();
    field.setCells(readPicture(photo, rows));
    root.dispatchEvent(new Event("restamp"));
    if (fresh && still) field.open();
    else field.skip();
    field.run(true);
  });
  return () => {
    cancelled = true;
  };
}

function startStaged(root: HTMLElement, sceneOf: () => Scene, at?: string): Stage {
  let scene = sceneOf();
  dress(root, scene);
  const hero = find(root, "hero");
  const cards = [...root.querySelectorAll<HTMLElement>("[data-card]")];
  const [back, front] = [find<HTMLCanvasElement>(root, "back"), find<HTMLCanvasElement>(root, "front")];
  const photos = Object.fromEntries(FACES.map((p) => [p, find(root, `photo-${p}`)])) as Record<Face, HTMLElement>;
  const lensDigits = find<HTMLCanvasElement>(root, "digits");
  const board = new SignBoard(find<HTMLCanvasElement>(root, "sign"));
  const cells: Partial<Record<Face, Cell[]>> = {};
  const windows = new Windows([...root.querySelectorAll<HTMLElement>("[data-window]")], root.querySelector("[data-net]")!, () => scene);
  const code = find(root, "code");
  const smile = photos.smile.querySelector("img")!;
  const ring = find(root, "ring");
  const { rows } = scene;
  let place = 0;

  const swing = { x: 0, y: 0 };
  let leave = { x: 0, y: 0 };
  let docks = true;
  let him = 0;
  let last = 0;

  const marks = [...find(root, "pager").children];
  const stops = ["inicio", ...cards.map((card) => card.id)];
  const here = whereabouts(root);
  /** Only after the address was read: until then it says where to go, not where he is. */
  let arrived = false;
  const field = new Field(
    back,
    front,
    (share) => {
      photos.smile.style.clipPath = share < 1 ? `inset(0 0 ${(1 - share) * 100}% 0)` : "";
    },
    (time) => {
      const now = performance.now();
      const blend = pointerBlend(now - last);
      last = now;
      swing.x += (pointerTarget.x - swing.x) * blend;
      swing.y += (pointerTarget.y - swing.y) * blend;
      windows.draw(place, time, leave, swing, docks, him);
    },
  );

  const layout = () => {
    const { u, left, top, poses, portrait, triangle, shade } = scene;
    const [him] = poses;
    const result: Layout = {
      width: window.innerWidth,
      height: window.innerHeight,
      portrait: {
        width: portrait.width * u,
        height: portrait.height * u,
        x: left + (him.x - portrait.width / 2) * u,
        y: top + (him.y - portrait.height) * u,
      },
      triangle: { top: top + triangle.top * u, height: triangle.height * u, across: triangle.across * u },
      shade: (x) => shade((x - left) / u),
      rows,
    };
    field.setLayout(result);
    const card = cards[0];
    windows.setSlots(
      [...card.querySelectorAll<HTMLElement>("[data-frame]")].map((frame) => {
        let [x, y] = [frame.offsetWidth / 2, frame.offsetHeight / 2];
        for (let el: HTMLElement | null = frame; el && el !== card; el = el.offsetParent as HTMLElement | null) {
          x += el.offsetLeft;
          y += el.offsetTop;
        }
        return { x: scene.card.x + x / u, y: scene.card.y + y / u, size: frame.offsetWidth / u / scene.window.width };
      }),
    );
  };

  const crossing = new Crossing(front, rows);
  /** The pictures as numbers: one copy for the lens, the rest for the way between cards. */
  const stamp = () => {
    const { u, portrait } = scene;
    crossing.resize(portrait.height * u);
    FACES.forEach((face) => {
      const img = photos[face].querySelector("img")!;
      // The backdrop of the other two stays out: only he turns into numbers.
      const him = face === "smile" ? undefined : Object.assign(new Image(), { src: `/business/ageu-${face}-him.png` });
      Promise.all([loaded(img), him && loaded(him)]).then(() => {
        if (root.dataset.staged === undefined || !img.naturalWidth) return;
        cells[face] ??= readPicture(img, rows, 0, him?.naturalWidth ? him : undefined);
        crossing.forget();
        if (face === "smile") paintPortrait(lensDigits, cells.smile!, portrait.width * u, portrait.height * u, rows);
      });
    });
  };

  // A lens over the portrait: the same picture, read as numbers. Before the deck, which
  // already draws a card when the browser restores the scroll.
  const lens = (at: { x: number; y: number } | null) => {
    const r = 6 * scene.u;
    ring.style.opacity = at ? "1" : "0";
    if (!at) {
      photos.smile.style.maskImage = photos.smile.style.webkitMaskImage = "";
      lensDigits.style.opacity = "0";
      return;
    }
    const mask = `radial-gradient(circle ${r}px at ${at.x}px ${at.y}px, transparent 98%, #000)`;
    photos.smile.style.maskImage = photos.smile.style.webkitMaskImage = mask;
    lensDigits.style.transform = photos.smile.style.transform;
    lensDigits.style.opacity = "1";
    lensDigits.style.clipPath = `circle(${r}px at ${at.x}px ${at.y}px)`;
  };

  /** How much of the triangle's tip shows: a drawing over a card takes its place. */
  const tipAt = (walk: number) => {
    const from = Math.min(Math.floor(walk), scene.poses.length - 2);
    const [here, next] = [from, from + 1].map((stop) => (isSign(scene.poses[stop].face) ? 0 : 1));
    // It is gone before the numbers of the drawing land, and back only after they have left.
    const shown = lerp(here, next, clamp(next < here ? (walk - from) / 0.5 : (walk - from - 0.5) / 0.5));
    // In a few steps: each one draws the whole triangle again.
    return Math.round(shown * 5) / 5;
  };

  const deck = startDeck({
    scene: () => scene,
    stage: find(root, "stage"),
    hero,
    cards,
    photos,
    crossing,
    cells: (face) => (isSign(face) ? marksOf(face) : (cells[face] ?? [])),
    onSign: (...what) => board.show(...what),
    onPlace: (now, out, docking, share, his) => {
      root.dispatchEvent(new CustomEvent("walk", { detail: share }));
      const at = share * cards.length;
      const near = Math.round(at);
      marks.forEach((mark, i) => (i === near ? mark.setAttribute("aria-current", "true") : mark.removeAttribute("aria-current")));
      here.pass(stops[near]);
      if (arrived && Math.abs(at - near) < 1e-6) here.stand(stops[near]);
      const wasNear = place < 0.9;
      place = now;
      leave = out;
      docks = docking;
      him = his;
      if (!scene.tall) field.fadeTip(scene.top + scene.card.y * scene.u, tipAt(share * (scene.poses.length - 1)));
      if (wasNear !== place < 0.9) field.run(place < 0.9);
      if (place >= 0.9) windows.draw(place, Infinity, leave, swing, docks, him);
      if (place > 0.02) lens(null);
      // Scrolling is an answer: the numbers do not keep flying over the next card.
      if (place > 0.04 && field.opening) field.skip();
    },
  });

  // Only over him: around his head the pointer belongs to the numbers and the windows.
  let solid: Uint8ClampedArray | null = null;
  const onHim = (x: number, y: number) => {
    if (x < 0 || x >= 1 || y < 0 || y >= 1 || !smile.naturalWidth) return false;
    if (!solid) {
      const c = newCanvas(60, 80).getContext("2d")!;
      c.drawImage(smile, 0, 0, 60, 80);
      solid = c.getImageData(0, 0, 60, 80).data;
    }
    return solid[(Math.floor(y * 80) * 60 + Math.floor(x * 60)) * 4 + 3] > 128;
  };

  const point = (event: PointerEvent) => {
    if (event.pointerType !== "mouse" || place > 0.02) return;
    const box = photos.smile.getBoundingClientRect();
    const at = { x: event.clientX - box.left, y: event.clientY - box.top };
    const over =
      !field.opening && !(event.target as Element).closest("a, .window") && onHim(at.x / box.width, at.y / box.height);
    lens(over ? at : null);
    ring.style.transform = `translate(${event.clientX - 6 * scene.u}px, ${event.clientY - 6 * scene.u}px)`;
    if (!over) field.touch(event.clientX, event.clientY);
  };
  const away = () => lens(null);
  const select = (event: Event) => {
    const area = (event as CustomEvent<number>).detail;
    // An area lets go a moment after the pointer has moved on to the code.
    if (area < 0 && code.hasAttribute("data-on")) return;
    windows.chosen = area;
    field.select(windows.chosen);
  };
  let recounting = 0;
  const showCode = (event: PointerEvent) => {
    const on = event.type === "pointerenter" && event.pointerType === "mouse";
    window.clearInterval(recounting);
    windows.chosen = on ? CODE : -1;
    code.toggleAttribute("data-on", on);
    if (!on) return;
    field.recount();
    recounting = window.setInterval(() => field.recount(), 3400);
  };
  const recount = () => field.recount();
  const stopPointer = trackPointer();
  if (!parallaxAvailable()) swing.x = swing.y = 0;

  // Pictures of the next cards get ready while he is still on the opening, not in the middle of a passage.
  const ready = window.setTimeout(() => {
    root.querySelectorAll<HTMLImageElement>("[data-card] .screen img").forEach((img) => {
      img.loading = "eager";
      loaded(img);
    });
  }, 4500);

  const redo = () => {
    scene = sceneOf();
    dress(root, scene);
    layout();
    stamp();
    deck.draw();
  };
  // A phone being turned may only say what it takes from the sides after its new size.
  let turned = 0;
  const resized = () => {
    redo();
    window.clearTimeout(turned);
    turned = window.setTimeout(() => {
      const now = sceneOf();
      if (now.u !== scene.u || now.left !== scene.left) redo();
    }, 250);
  };
  layout();
  const endOpening = startOpening(root, field, smile, rows, () => place < 0.02 && window.scrollY < 4);
  const addresses = listenToAddresses(root, (id, instant) => {
    const stop = cards.findIndex((card) => card.id === id || card.querySelector(`[data-project="${id}"]`)) + 1;
    if (!stop && id !== "inicio") return false;
    root.dispatchEvent(new CustomEvent("project", { detail: id }));
    deck.goTo(stop, instant);
    return true;
  }, at);
  arrived = true;
  here.stand(stops[deck.rest]);
  root.addEventListener("restamp", redo);
  root.addEventListener("area", select);
  root.addEventListener("recount", recount);
  root.addEventListener("pointermove", point);
  code.addEventListener("pointerenter", showCode);
  code.addEventListener("pointerleave", showCode);
  document.documentElement.addEventListener("pointerleave", away);
  window.addEventListener("resize", resized);

  const stop = () => {
    window.clearTimeout(ready);
    stopPointer();
    endOpening();
    addresses();
    field.destroy();
    deck.stop();
    board.stop();
    root.querySelectorAll("[data-window]").forEach((el) => el.removeAttribute("style"));
    root.removeEventListener("restamp", redo);
    root.removeEventListener("area", select);
    root.removeEventListener("recount", recount);
    root.removeEventListener("pointermove", point);
    window.clearInterval(recounting);
    code.removeEventListener("pointerenter", showCode);
    code.removeEventListener("pointerleave", showCode);
    document.documentElement.removeEventListener("pointerleave", away);
    window.removeEventListener("resize", resized);
    window.clearTimeout(turned);
    for (const el of [root, back, front, ring, lensDigits]) el.removeAttribute("style");
    delete root.dataset.staged;
    delete root.dataset.lying;
  };
  return { stop, at: () => cards[deck.rest - 1]?.id ?? "inicio" };
}

function startCompact(root: HTMLElement, at?: string): Stage {
  root.dataset.mode = "compact";
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const hero = find(root, "hero");
  const slot = find(root, "slot");
  const [back, front] = [find<HTMLCanvasElement>(root, "back"), find<HTMLCanvasElement>(root, "front")];
  const photo = slot.querySelector("img")!;
  const rows = 60;
  const field = new Field(back, front, (share) => {
    slot.style.clipPath = share < 1 ? `inset(0 0 ${(1 - share) * 100}% 0)` : "";
  });

  const layout = () => {
    const home = hero.getBoundingClientRect();
    const box = photo.getBoundingClientRect();
    const portrait = { x: box.left - home.left, y: box.top - home.top, width: box.width, height: box.height };
    field.setLayout({
      width: home.width,
      height: home.height,
      portrait,
      triangle: { top: portrait.y - box.height * 0.09, height: box.height * 1.12, across: box.width * 0.056 },
      shade: () => 0.85,
      rows,
    });
  };
  layout();

  let endOpening = () => {};
  if (calm) {
    root.dataset.opening = "";
    field.skip();
    document.fonts.load('700 16px "JetBrains Mono"', "01").then(layout);
  } else endOpening = startOpening(root, field, photo, rows);

  const inView = new IntersectionObserver(([entry]) => !calm && field.run(entry.isIntersecting));
  inView.observe(hero);

  // On a phone he turns into numbers inside each card, as it arrives.
  const arrivals = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        arrivals.unobserve(target);
        const img = target.querySelector("img")!;
        const canvas = target.querySelector("canvas")!;
        loaded(img).then(() => {
          if (!img.naturalWidth) return;
          paintPortrait(canvas, readPicture(img, 56, 0.12), img.clientWidth, img.clientHeight, 56);
          target.setAttribute("data-arrived", "");
        });
      }),
    { threshold: 0.35 },
  );
  if (!calm) root.querySelectorAll("[data-cut]").forEach((cut) => arrivals.observe(cut));

  const addresses = listenToAddresses(root, (id, instant) => {
    const project = root.querySelector<HTMLElement>(`[data-project="${id}"]`);
    const target = project?.closest<HTMLElement>(".service, [data-card]") ?? document.getElementById(id);
    if (!target) return false;
    root.dispatchEvent(new CustomEvent("project", { detail: id }));
    // Where it belongs, not where it is seen: a card still on its way in is drawn lower and smaller.
    let y = -HEADER;
    for (let el: HTMLElement | null = target; el; el = el.offsetParent as HTMLElement | null) y += el.offsetTop;
    if (id === "inicio") y = 0;
    scrollToY(y, { duration: instant || calm ? 0 : 700, silent: true });
    return true;
  }, at);

  // Whoever crosses the middle of the window is the one being read.
  const here = whereabouts(root);
  const reading = new IntersectionObserver(
    (entries) =>
      entries.forEach(({ isIntersecting, target }) => {
        if (!isIntersecting) return;
        const id = target === hero ? "inicio" : target.id;
        here.pass(id);
        here.stand(id);
      }),
    { rootMargin: "-50% 0px" },
  );
  for (const part of [hero, ...root.querySelectorAll("[data-card]")]) reading.observe(part);

  let width = window.innerWidth;
  const resize = () => {
    // The address bar of a phone changes the height on every scroll: not worth a redraw.
    if (window.innerWidth === width) return;
    width = window.innerWidth;
    layout();
  };
  root.addEventListener("restamp", layout);
  window.addEventListener("resize", resize);

  const stop = () => {
    endOpening();
    addresses();
    inView.disconnect();
    arrivals.disconnect();
    reading.disconnect();
    field.destroy();
    root.removeEventListener("restamp", layout);
    window.removeEventListener("resize", resize);
    for (const el of [back, front, slot]) el.removeAttribute("style");
  };
  return { stop, at: () => undefined };
}

