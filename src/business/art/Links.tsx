import { CLEAR, during, type Frame, trace } from "../play";
import { AMBER, LINE, NAVY, PALE } from "../sheet";
import { Bar, back, bump, Do, FACE, visit } from "./pen";

/** The corners of each wire, from a tool to the place they share. */
const WIRES = [
  { y: 17, corners: [[52, 30], [80, 30], [80, 48], [108, 48]], sends: 0.5 },
  { y: 53, corners: [[52, 66], [80, 66], [80, 48], [108, 48]], sends: 1.55 },
];
const RIDE = 0.85;

/** Along a wire at one speed, corner by corner. */
function ride(corners: number[][], time: number): Frame[] {
  const far = corners.map(([x, y], i) => (i ? Math.abs(x - corners[i - 1][0]) + Math.abs(y - corners[i - 1][1]) : 0));
  const all = far.reduce((sum, d) => sum + d);
  let gone = 0;
  const [[x, y]] = corners;
  return [
    [time - 0.12, { o: 0, x, y, s: 0.4 }],
    ...corners.map(([x, y], i): Frame => [time + (RIDE * (gone += far[i])) / all, { o: 1, x, y, s: 1 }, true]),
    [time + RIDE + 0.12, { o: 0, s: 0.4 }],
  ];
}

const DONE = 3.1;
const REPLY = 3.75;

/** Two tools send what they have to the same place, and both hear that it got there. */
export const Links = () => (
  <>
    <path d="M52 30H80M52 66H80M108 48H80V30M80 66V48" fill="none" stroke={LINE} />
    {WIRES.map(({ corners, sends }) => (
      <Do key={sends} frames={[[sends, { o: 0, dash: 1 }], [sends + 0.01, { o: 1 }, true], [sends + RIDE, { dash: 0 }], [DONE + 0.2, {}], [DONE + 0.4, { o: 0 }]]} hidden>
        <path d={`M${corners.map((corner) => corner.join(" ")).join("L")}`} fill="none" stroke={AMBER} strokeWidth={2} pathLength={1} />
      </Do>
    ))}
    {WIRES.map(({ y, sends }) => (
      <Do key={y} frames={[...bump(sends - 0.2, 1.1), ...bump(REPLY + RIDE, 1.1)]}>
        <rect x={14} y={y} width={38} height={26} rx={4} fill={FACE} stroke={LINE} />
        <Do frames={during(sends - 0.2, DONE)} hidden>
          <rect x={14} y={y} width={38} height={26} rx={4} fill="none" stroke={AMBER} strokeWidth={1.6} />
        </Do>
        <Bar x={21} y={y + 7} w={16} h={3} fill={PALE} />
        <Bar x={21} y={y + 14} w={24} h={3} />
      </Do>
    ))}
    <Do frames={[[DONE, { o: 0, s: 1 }], [DONE + 0.05, { o: 1 }], [DONE + 0.7, { o: 0, s: 1.6 }]]} hidden>
      <rect x={108} y={31} width={40} height={34} rx={4} fill="none" stroke={AMBER} />
    </Do>
    <Do frames={[...bump(WIRES[0].sends + RIDE), ...bump(WIRES[1].sends + RIDE), ...bump(DONE, 1.14)]}>
      <rect x={108} y={31} width={40} height={34} rx={4} fill={FACE} stroke={AMBER} />
      <Do frames={visit(WIRES[0].sends + RIDE, DONE - 0.15)} hidden>
        <rect x={115} y={38} width={26} height={8} rx={2} fill={AMBER} />
      </Do>
      <Do frames={visit(WIRES[1].sends + RIDE, DONE - 0.15)} hidden>
        <rect x={115} y={50} width={26} height={8} rx={2} fill={PALE} />
      </Do>
      <Do frames={trace(DONE)}>
        <path d="M119 48L126 55L138 41" fill="none" stroke={AMBER} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
      </Do>
    </Do>
    {WIRES.map(({ y, corners, sends }, i) => (
      <g key={y}>
        <Do frames={ride(corners, sends)} hidden>
          <rect x={-8} y={-5} width={16} height={10} rx={2} fill={i ? PALE : AMBER} stroke={NAVY} />
          <Bar x={-4} y={-1.2} w={8} h={2.4} fill={NAVY} />
        </Do>
        <Do frames={ride([...corners].reverse(), REPLY)} hidden>
          <circle r={3.8} fill={AMBER} />
        </Do>
        <Do frames={visit(REPLY + RIDE, 5.9)} hidden>
          <circle cx={51} cy={y + 1} r={6.5} fill={AMBER} stroke={NAVY} strokeWidth={1.4} />
          <path d={`M48 ${y + 1}l2.3 2.4l4 -4.6`} fill="none" stroke={NAVY} strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" />
        </Do>
      </g>
    ))}
    {/* How they rest: on their way. */}
    <Do frames={[[CLEAR - 0.1, { o: 0 }], ...back(5.95)]}>
      <circle cx={80} cy={33} r={3.4} fill={AMBER} />
      <circle cx={96} cy={48} r={3.4} fill={PALE} />
    </Do>
  </>
);
