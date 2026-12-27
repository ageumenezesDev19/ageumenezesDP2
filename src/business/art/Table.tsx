import { CLEAR, during, grow, Hand, shake, until } from "../play";
import { AMBER, LINE, NAVY, PALE, SOFT } from "../sheet";
import { Bar, Do, back, visit } from "./pen";

const ROWS = [28, 41, 54, 67, 80];
const SWEEP = { from: 0.45, takes: 1.1, top: 22, bottom: 90 };
/** When the light passes by. */
const passes = (y: number) => SWEEP.from + ((y + 2 - SWEEP.top) / (SWEEP.bottom - SWEEP.top)) * SWEEP.takes;

const Dots = ({ y, fill, gap = 6 }: { y: number; fill: string; gap?: number }) =>
  [0, 1, 2, 3].map((i) => <circle key={i} cx={94 + i * gap} cy={y + 2} r={1.7} fill={fill} />);

/** A light covers the values and a lock closes. The row that is allowed opens; the other one does not. */
export const Table = () => (
  <>
    <rect x={10} y={9} width={140} height={13} rx={2} fill={SOFT} />
    {[16, 50, 92, 124].map((x, i) => (
      <Bar key={x} x={x} y={14} w={[18, 28, 20, 18][i]} h={3} fill={PALE} />
    ))}
    <Do frames={during(4.85, 5.9)} hidden>
      <rect x={10} y={63} width={140} height={12} rx={2} fill="#24305A" stroke={LINE} />
    </Do>
    {ROWS.map((y, r) => (
      <Do key={y} frames={r === 3 ? shake(4.95, 5.35) : [[CLEAR, {}]]}>
        <Bar x={16} y={y} w={[14, 18, 12, 16, 13][r]} h={4} />
        <Bar x={50} y={y} w={[30, 24, 33, 20, 28][r]} h={4} />
        <Do frames={until(passes(y))} hidden>
          <Bar x={92} y={y} w={[20, 22, 15, 23, 18][r]} h={4} fill={PALE} />
        </Do>
        <Do frames={back(passes(y))}>
          <Dots y={y} fill={SOFT} />
        </Do>
        <Bar x={124} y={y} w={[18, 14, 20, 16, 18][r]} h={4} fill={SOFT} />
      </Do>
    ))}
    <Do frames={back(3.2)}>
      <rect x={10} y={37} width={140} height={12} rx={2} fill="#2A3A66" />
      <Bar x={16} y={41} w={18} h={4} fill={AMBER} />
      <Bar x={50} y={41} w={24} h={4} fill={PALE} />
      <Dots y={41} fill={LINE} gap={5.4} />
      <Do frames={grow(3.6, 0, 0.5)} from="left">
        <Bar x={92} y={41} w={22} h={4} fill={PALE} />
      </Do>
      <Bar x={124} y={41} w={14} h={4} fill={PALE} />
    </Do>
    <Do frames={visit(4.95, 5.9)} hidden>
      <Lock x={110} y={65} size={0.36} />
    </Do>
    <Do
      frames={[
        [SWEEP.from - 0.1, { o: 0, y: SWEEP.top }],
        [SWEEP.from, { o: 1 }, true],
        [SWEEP.from + SWEEP.takes, { y: SWEEP.bottom }],
        [SWEEP.from + SWEEP.takes + 0.12, { o: 0 }],
      ]}
      hidden
    >
      <rect x={10} y={-12} width={140} height={12} fill={AMBER} fillOpacity={0.16} />
      <rect x={10} y={-1} width={140} height={2} rx={1} fill={AMBER} />
    </Do>
    <Do frames={[[1.5, { o: 0 }], [1.75, { o: 0.72 }], [2.6, {}], [2.85, { o: 0 }]]} hidden>
      <rect width={160} height={92} fill={NAVY} />
    </Do>
    <Do frames={[...visit(1.6, 2.6).slice(0, 3), [2.12, { s: 1 }], [2.22, { s: 1.12 }], [2.4, { s: 1 }], [2.6, {}], [2.85, { o: 0, s: 0.6 }]]} hidden>
      <Lock x={80} y={50} closes={2.02} />
    </Do>
    <Hand step={0} stops={[[3.05, 40, 45, 4.25], [4.7, 40, 71, 5.7]]} />
  </>
);

/** `closes` is when the shackle goes down. */
function Lock({ x, y, size = 1, closes }: { x: number; y: number; size?: number; closes?: number }) {
  const shackle = <path d="M-9 -4V-11A9 9 0 0 1 9 -11V-4" fill="none" stroke={PALE} strokeWidth={4.4} />;
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      {closes ? <Do frames={[[0.1, { y: -8 }], [closes, {}], [closes + 0.14, { y: 0 }]]}>{shackle}</Do> : shackle}
      <rect x={-17} y={-5} width={34} height={27} rx={5} fill={AMBER} />
      <circle cy={6} r={3.6} fill={NAVY} />
      <rect x={-1.6} y={7} width={3.2} height={8} rx={1.6} fill={NAVY} />
    </g>
  );
}
