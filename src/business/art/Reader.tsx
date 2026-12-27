import { CLEAR, type Frame, grow, Hand, pop, trace } from "../play";
import { AMBER, LINE, NAVY, PALE, SOFT } from "../sheet";
import { Bar, bump, Crop, Do, FACE, GLASS } from "./pen";

const LINES = [16, 24, 32, 43.5, 56, 64, 72];
/** The pages it goes through before the one that answers. */
const PAGES = [
  { from: 0.95, to: 1.45, widths: [30, 48, 44, 0, 48, 36, 46] },
  { from: 1.45, to: 1.95, widths: [48, 38, 0, 46, 48, 42, 20] },
];
const flip = (from: number, to: number): Frame[] => [
  [from, { o: 0, y: 80 }],
  [from + 0.01, { o: 1 }],
  [from + 0.3, { y: 0 }],
  [to, {}],
  [to + 0.3, { y: -80 }],
  [to + 0.31, { o: 0 }],
];
/** It thinks for as long as it looks. */
const think = (wait: number): Frame[] => [
  [1, { o: 0 }],
  [1.1, { o: 1 }],
  ...Array.from({ length: 6 }, (_, turn) => 1.15 + wait + turn * 0.46).flatMap((time): Frame[] => [[time, { y: 0 }], [time + 0.15, { y: -5 }], [time + 0.3, { y: 0 }]]),
  [4.25, {}],
  [4.35, { o: 0 }],
];

/** A question, the pages it goes through, the line that answers it and, one press away, where it came from. */
export const Reader = () => (
  <>
    <rect x={12} y={8} width={62} height={76} rx={3} fill={FACE} />
    <Crop x={12} y={8} w={62} h={76}>
      <Do frames={[[0.95, { y: 0 }], [1.25, { y: -80 }], [1.26, { o: 0 }], [1.94, { y: 80 }], [1.95, { o: 1 }], [2.25, { y: 0 }]]}>
        {LINES.map((y, i) => (
          <Bar key={y} x={19} y={y} w={[46, 40, 48, 44, 44, 48, 30][i]} h={3} />
        ))}
      </Do>
      {PAGES.map(({ from, to, widths }) => (
        <Do key={from} frames={flip(from, to)} hidden>
          {widths.map((w, i) => w > 0 && <Bar key={i} x={19} y={LINES[i]} w={w} h={3} />)}
          <rect x={19} y={widths[3] ? 29 : 40} width={26} height={9} rx={1.5} fill={SOFT} />
        </Do>
      ))}
    </Crop>
    <Do frames={[...bump(0.35, 1.1)]}>
      <rect x={100} y={12} width={48} height={16} rx={6} fill={SOFT} />
      <Do frames={grow(0.4, 0, 0.5)} from="left">
        <Bar x={108} y={18.5} w={31} h={3} fill={PALE} />
      </Do>
    </Do>
    <Do frames={[...bump(4.4), ...bump(5.25, 1.04)]}>
      <rect x={92} y={37} width={58} height={40} rx={6} fill={GLASS} stroke={PALE} />
      {[0, 1, 2].map((i) => (
        <Do key={i} frames={think(i * 0.1)} hidden>
          <circle cx={112 + i * 9} cy={58} r={2.8} fill={LINE} />
        </Do>
      ))}
      <Do frames={grow(4.5, 0, 0.4)} from="left">
        <Bar x={101} y={46} w={38} h={3} fill={PALE} />
      </Do>
      <Do frames={grow(4.8, 0, 0.4)} from="left">
        <Bar x={101} y={54} w={42} h={3} fill={PALE} />
      </Do>
      <Do frames={[...pop(5.25), [6.1, { s: 1 }], [6.2, { s: 0.8 }], [6.4, { s: 1 }]]}>
        <Bar x={101} y={65} w={16} h={5} fill={AMBER} />
      </Do>
    </Do>
    <Do frames={[...grow(3.2, 0, 0.45), [6.25, { s: 1 }], [6.4, { s: 1.12 }], [6.6, { s: 1 }], [6.75, { s: 1.12 }], [6.95, { s: 1 }]]} from="left">
      <rect x={17} y={39} width={52} height={12} rx={2} fill={AMBER} />
      <Bar x={21} y={43.5} w={42} h={3} fill={NAVY} />
    </Do>
    <Do frames={trace(3.65, 0.45)}>
      <path d="M69 45C82 45 78 57 92 57" fill="none" stroke={AMBER} strokeWidth={1.5} pathLength={1} />
    </Do>
    <Do frames={[[CLEAR + 1.8, { o: 0, x: 26, y: 18 }], [2.25, { o: 1 }], [2.8, { x: 60, y: 32 }], [3.25, { x: 30, y: 45 }], [3.65, { x: 62, y: 45 }], [3.8, { o: 0 }]]} hidden>
      <path d="M8 8L16 16" stroke={PALE} strokeWidth={4} strokeLinecap="round" />
      <circle r={11} fill={AMBER} fillOpacity={0.18} stroke={PALE} strokeWidth={2.4} />
    </Do>
    <Do frames={[[3.7, { o: 0, x: 50, y: 45 }], [3.78, { o: 1 }], [4.35, { x: 120, y: 50, s: 0.8 }], [4.45, { o: 0 }]]} hidden>
      <rect x={-18} y={-5} width={36} height={10} rx={2} fill={AMBER} stroke={NAVY} />
      <Bar x={-13} y={-1.5} w={26} h={3} fill={NAVY} />
    </Do>
    <Hand step={0} stops={[[6, 110, 67, 6.8]]} />
  </>
);
