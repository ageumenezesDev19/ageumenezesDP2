import { type CSSProperties, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Play } from "../play";
import { access } from "./access";
import { FRAME } from "./kit";
import { orders } from "./orders";
import { reports } from "./reports";
import { stock } from "./stock";
import { tests } from "./tests";

export const scenes = [orders, stock, reports, access, tests];

/** The five frames on one map, in the size of a frame: a way that goes round, each one joined to the next. */
export const places: [number, number][] = [[0, 0], [1.34, 0], [2.68, 0], [2.68, 1.3], [1.34, 1.3]];
const MAP = { width: 3.68, height: 2.3 };
/** The corners of the wire that leaves each frame, and what goes along it. */
const wires: { way: [number, number][]; label?: string }[] = [
  { way: [[1, 0.5], [1.17, 0.5], [1.34, 0.5]], label: "Aprovado" },
  { way: [[2.34, 0.5], [2.51, 0.5], [2.68, 0.5]], label: "Histórico" },
  { way: [[3.18, 1], [3.18, 1.15], [3.18, 1.3]] },
  { way: [[2.68, 1.8], [2.51, 1.8], [2.34, 1.8]] },
  { way: [[1.34, 1.8], [0.5, 1.8], [0.5, 1]] },
];

/** From one frame to another, in milliseconds. */
export const TRAVEL = 1050;
/** Seconds between a step being opened and its scene beginning. */
const SETTLE = 0.45;
const percent = (part: number) => `${(part * 100).toFixed(2)}%`;

type FrameProps = { part: number; step: number; on: boolean; live: boolean; travel: boolean };

function Panel({ part, step, on, live, travel }: FrameProps) {
  const { Scene, span } = scenes[part][step];
  // A new scene, a new clock.
  const play = useMemo(
    () => ({ at: 0, live: on && live, span, settle: travel ? TRAVEL / 1000 : SETTLE, clock: {} }),
    [part, step, on, live, span, travel],
  );
  const [x, y] = places[part];
  return (
    <div className="phone-panel" data-on={on || undefined} style={{ left: percent(x), top: percent(y) }}>
      <svg key={step} data-turn={(on && !travel) || undefined} viewBox={`0 0 ${FRAME.width} ${FRAME.height}`}>
        <Play.Provider value={play}>
          <Scene />
        </Play.Provider>
      </svg>
    </div>
  );
}

type Props = { part: number; step: number; live: boolean; travel?: boolean };

/** The same system drawn for a phone. Each step has the whole frame, and from one part to the next the camera follows the wire between them. */
export function PhoneBoard({ part, step, live, travel = false }: Props) {
  const camera = useRef<HTMLDivElement>(null);
  const [moving, setMoving] = useState(false);
  const from = useRef(part);
  /** Where each part was left. The ones nobody opened wait finished. */
  const left = useRef(scenes.map((part) => part.length - 1));
  left.current[part] = step;
  /** The wire of this trip, when it goes to the next part. */
  const [along, setAlong] = useState(-1);

  useLayoutEffect(() => {
    const before = from.current;
    from.current = part;
    if (before === part || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setMoving(true);
    setAlong((before + 1) % scenes.length === part ? before : -1);
    // Halfway it stands back, so the two ends of the wire are in sight at once.
    const pull = camera.current!.animate?.([{ transform: "scale(1)" }, { transform: "scale(0.7)", offset: 0.48 }, { transform: "scale(1)" }], {
      duration: TRAVEL,
      easing: "ease-in-out",
    });
    const there = window.setTimeout(() => setMoving(false), TRAVEL + 60);
    return () => {
      window.clearTimeout(there);
      pull?.cancel();
    };
  }, [part]);

  const [x, y] = places[part];
  return (
    <div className="phone-camera" ref={camera}>
      <div className="phone-map" data-moving={moving || undefined} style={{ transform: `translate(${percent(-x)}, ${percent(-y)})` }}>
        <svg className="phone-wires" style={{ width: percent(MAP.width), height: percent(MAP.height) }} viewBox={`0 0 ${MAP.width * 100} ${MAP.height * 100}`} preserveAspectRatio="none">
          {wires.map(({ way }, i) => (
            <path key={i} data-live={i === along || undefined} d={`M${way.map(([x, y]) => `${(x * 100).toFixed(1)} ${(y * 100).toFixed(1)}`).join("L")}`} />
          ))}
        </svg>
        {wires.map(({ way: [, [x, y]], label }) => label && (
          <span key={label} className="phone-label" style={{ left: percent(x), top: percent(y) }}>{label}</span>
        ))}
        {scenes.map((_, i) => (
          <Panel key={i} part={i} step={left.current[i]} on={i === part} live={live} travel={travel} />
        ))}
        {moving && along >= 0 && (
          <i
            className="phone-parcel"
            style={Object.fromEntries(wires[along].way.flatMap(([x, y], i) => [[`--x${i}`, percent(x)], [`--y${i}`, percent(y)]])) as CSSProperties}
          />
        )}
      </div>
    </div>
  );
}
