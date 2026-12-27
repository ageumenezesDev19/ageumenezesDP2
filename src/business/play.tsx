import { createContext, type ReactNode, useContext, useEffect, useRef } from "react";
import { NAVY, PALE } from "./sheet";

/** When a scene began. The first part to start writes it and the others follow. */
export type Clock = { began?: CSSNumberish | null };
type Stage = { at: number; live: boolean; span: number; clock: Clock; settle?: number };
/** The step a drawing is on, whether it is being watched, how long its scene takes and how long it waits to begin, in seconds. */
export const Play = createContext<Stage>({ at: 3, live: false, span: 6, clock: {} });

/** Opacity, place and size; the drawing at rest is 1, 0 and 1. */
type Look = { o?: number; x?: number; y?: number; s?: number | [number, number]; dash?: number };
/** Seconds into the scene, and what changes by then. What is left out stays as it was. `even` goes on from there at one speed. */
export type Frame = [time: number, look: Look, even?: boolean];
export type Scenes = Partial<Record<number, Frame[]>>;

const MOVE = "cubic-bezier(0.65, 0, 0.35, 1)";
/** The first time, the step finishes drawing itself before its scene begins. */
const SETTLE = 0.9;
/** Left half-way, a part goes back to rest instead of jumping there. */
const LEAVE = 240;

function keyframes(frames: Frame[], span: number, hidden: boolean): Keyframe[] {
  const rest: Look = { o: hidden ? 0 : 1 };
  for (const [, look] of frames) for (const key of Object.keys(look) as (keyof Look)[]) rest[key] ??= key === "s" ? 1 : 0;
  let look = rest;
  return [[0, rest] as Frame, ...frames, [span, rest] as Frame].map(([time, change, even]) => {
    look = { ...look, ...change };
    const { o, x = 0, y = 0, s = 1, dash } = look;
    const [w, h] = Array.isArray(s) ? s : [s, s];
    return {
      offset: Math.min(time / span, 1),
      opacity: o,
      transform: `translate(${x}px, ${y}px) scale(${w}, ${h})`,
      ...(dash === undefined ? {} : { strokeDashoffset: dash }),
      easing: even ? "linear" : MOVE,
    };
  });
}

type ActProps = { on: Scenes; hidden?: boolean; from?: "center" | "left" | "top" | "bottom"; children: ReactNode };
const ORIGIN = { center: "center", left: "0 50%", top: "top", bottom: "50% 100%" };

/** A part of the drawing and what it does in the scene of each step. It starts and ends at rest, so the loop has no seam. */
export function Act({ on, hidden = false, from = "center", children }: ActProps) {
  const { at, live, span, clock, settle = SETTLE } = useContext(Play);
  const part = useRef<SVGGElement>(null);
  const scenes = useRef(on);
  scenes.current = on;

  useEffect(() => {
    const frames = scenes.current[at];
    const el = part.current!;
    if (!live || !frames?.length || !el.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const play = el.animate(keyframes(frames, span, hidden), { duration: span * 1000, delay: settle * 1000, iterations: Infinity });
    clock.began ??= document.timeline?.currentTime;
    if (clock.began != null) play.startTime = clock.began;
    return () => {
      const { opacity, transform } = getComputedStyle(el);
      play.cancel();
      el.animate([{ opacity, transform }, {}], LEAVE);
    };
  }, [at, live, span, clock, settle, hidden]);

  const drawn = Object.values(on).some((frames) => frames?.some(([, look]) => look.dash !== undefined));
  return (
    <g ref={part} opacity={hidden ? 0 : undefined} strokeDasharray={drawn ? 1 : undefined} style={{ transformBox: "fill-box", transformOrigin: ORIGIN[from] }}>
      {children}
    </g>
  );
}

/** Everything a scene builds is gone by then. */
export const CLEAR = 0.3;

/** Out of the scene until its time comes. */
export const enter = (time: number, from: Look = { y: 5 }): Frame[] => [[CLEAR, { o: 0, ...from }], [time, {}], [time + 0.3, { o: 1, x: 0, y: 0 }]];
/** Small things jump more than large ones. */
export const pop = (time: number, over = 1.18): Frame[] => [[CLEAR, { o: 0, s: over > 1.1 ? 0.5 : 0.94 }], [time, {}], [time + 0.2, { o: 1, s: over }], [time + 0.36, { s: 1 }]];
export const shake = (...times: number[]): Frame[] => times.flatMap((time) => [0, -1.8, 1.8, -1.4, 1, 0].map((x, i): Frame => [time + 0.075 * i, { x }]));
/** For what only the scene shows: from one time to another. */
export const during = (from: number, to: number): Frame[] => [[from, { o: 0 }], [from + 0.14, { o: 1 }], [to, { o: 1 }], [to + 0.14, { o: 0 }]];
/** What was there before something changes. */
export const until = (time: number): Frame[] => [[CLEAR - 0.15, { o: 0 }], [CLEAR, { o: 1 }], [time, {}], [time + 0.12, { o: 0 }]];
/** Grows from `ratio` of its size to all of it. */
export const grow = (time: number, ratio = 0, takes = 0.7): Frame[] => [[CLEAR, { s: [ratio, 1] }], [time, {}], [time + takes, { s: [1, 1] }]];
/** A line that draws itself; the line needs `pathLength={1}`. */
export const trace = (time: number, takes = 0.4): Frame[] => [[CLEAR, { o: 0, dash: 1 }], [time, {}], [time + 0.01, { o: 1 }], [time + takes, { dash: 0 }]];
export const press = (...times: number[]): Frame[] => times.flatMap((time): Frame[] => [[time, { s: 1 }], [time + 0.12, { s: 0.88 }], [time + 0.32, { s: 1 }]]);

type Stop = [arrives: number, x: number, y: number, leaves: number];

/** Goes from stop to stop and presses at each one. A finger on a phone, an arrow on a computer. */
export function Hand({ step, stops, finger }: { step: number; stops: Stop[]; finger?: boolean }) {
  const [first] = stops;
  const last = stops[stops.length - 1];
  const frames: Frame[] = [
    [Math.max(first[0] - 0.5, 0.05), { o: 0, x: first[1] + 16, y: first[2] + 14 }],
    ...stops.flatMap(([arrives, x, y, leaves]): Frame[] => [
      [arrives, { o: 1, x, y }],
      [arrives + 0.12, { s: 0.78 }],
      [arrives + 0.3, { s: 1 }],
      [leaves, {}],
    ]),
    [last[3] + 0.3, { o: 0 }],
  ];
  return (
    <Act on={{ [step]: frames }} hidden from={finger ? "center" : "top"}>
      {finger ? (
        <circle r={7} fill={PALE} fillOpacity={0.4} stroke={PALE} strokeWidth={1.4} />
      ) : (
        <path d="M0 0v13l3.3-3 2.3 5 2.5-1.1-2.3-4.8 4.6-.3z" fill={PALE} stroke={NAVY} strokeLinejoin="round" />
      )}
    </Act>
  );
}

/** One letter after the other: each piece of the word has its own moment. */
export function Typed({ step, from, text, every = 0.1, children }: { step: number; from: number; text: string; every?: number; children: (text: string) => ReactNode }) {
  const pieces = Array.from(text, (_, i) => text.slice(0, i + 1));
  return pieces.map((piece, i) => {
    const time = from + i * every;
    const whole = i === pieces.length - 1;
    const cut = 0.001;
    const frames: Frame[] = whole
      ? [[CLEAR - 0.1, { o: 1 }], [CLEAR, { o: 0 }], [time, { o: 0 }], [time + cut, { o: 1 }]]
      : [[time, { o: 0 }], [time + cut, { o: 1 }], [time + every, { o: 1 }], [time + every + cut, { o: 0 }]];
    return (
      <Act key={piece} on={{ [step]: frames }} hidden={!whole}>
        {children(piece)}
      </Act>
    );
  });
}

/** A number that becomes another in front of who is watching. The last one stays. */
export function Count({ step, from, values, every = 0.16, children }: { step: number; from: number; values: (number | string)[]; every?: number; children: (value: number | string) => ReactNode }) {
  const cut = 0.001;
  return values.map((value, i) => {
    const time = from + (i - 1) * every;
    const last = i === values.length - 1;
    const frames: Frame[] = last
      ? [[CLEAR - 0.1, { o: 1 }], [CLEAR, { o: 0 }], [time, { o: 0 }], [time + cut, { o: 1 }]]
      : [[i ? time : CLEAR, { o: 0 }], [(i ? time : CLEAR) + cut, { o: 1 }], [time + every, { o: 1 }], [time + every + cut, { o: 0 }]];
    return (
      <Act key={i} on={{ [step]: frames }} hidden={!last}>
        {children(value)}
      </Act>
    );
  });
}
