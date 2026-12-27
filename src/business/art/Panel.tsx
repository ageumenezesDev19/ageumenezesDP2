import { type Frame, Hand } from "../play";
import { AMBER, DEEP, LINE, NAVY, PALE } from "../sheet";
import { Bar, Do, draw, FACE, GLASS } from "./pen";

const CHART = [18, 27, 15, 38, 25, 45, 33];
const COLUMNS = [40, 80, 120];

/** Out of sight while the orders are open, and back one after the other. */
const again = (time: number, small: [number, number], takes = 0.5): Frame[] => [[1.5, { s: 1 }], [1.55, { s: small }], [time, {}], [time + takes, { s: 1 }]];

/** Someone opens the orders, takes one to the last column and finds it counted back on the first screen. */
export const Panel = () => (
  <>
    <rect width={32} height={92} fill={DEEP} />
    <Bar x={7} y={10} w={15} h={3} />
    {[22, 32, 42, 52].map((y, i) => (
      <Bar key={y} x={7} y={y} w={[16, 14, 19, 12][i]} h={3} />
    ))}
    <Do frames={[[1.02, { y: 0 }], [1.2, { y: 12 }], [4.22, {}], [4.4, { y: 0 }]]}>
      <Bar x={7} y={9} w={17} h={5} fill={AMBER} />
    </Do>

    <Do frames={[[1.1, { o: 1, x: 0 }], [1.35, { o: 0, x: -10 }], [4.3, {}], [4.6, { o: 1, x: 0 }]]}>
      {COLUMNS.map((x, i) => (
        <g key={x}>
          <rect x={x} y={8} width={34} height={17} rx={2} fill={FACE} />
          <Bar x={x + 5} y={12} w={12} h={2} />
          <Do frames={again(4.6 + i * 0.12, [0.2, 1])} from="left">
            <Bar x={x + 5} y={17} w={20} h={4} fill={PALE} />
          </Do>
        </g>
      ))}
      {CHART.map((height, i) => (
        <Do key={i} frames={i === 5 ? [...again(4.95, [1, 0], 0.7), [5.85, { s: [1.12, 1.12] }], [6.1, { s: 1 }]] : again(4.45 + i * 0.07, [1, 0])} from="bottom">
          <rect x={42 + i * 9} y={84 - height} width={6} height={height} rx={1} fill={i === 5 ? AMBER : LINE} />
        </Do>
      ))}
      {[34, 47, 60, 73].map((y, i) => (
        <g key={y}>
          <rect x={110} y={y} width={44} height={10} rx={2} fill={FACE} />
          <Bar x={115} y={y + 3.5} w={[20, 24, 17, 22][i]} h={3} />
        </g>
      ))}
      <Do frames={[[1.5, { x: 0 }], [1.55, { x: 52 }], [5.05, {}], [5.5, { x: 0 }]]}>
        <rect x={110} y={34} width={44} height={10} rx={2} fill={AMBER} />
        <Bar x={115} y={37.5} w={20} h={3} fill={NAVY} />
      </Do>
    </Do>

    <Do frames={[[1.25, { o: 0, x: 12 }], [1.55, { o: 1, x: 0 }], [4.15, {}], [4.4, { o: 0, x: 12 }]]} hidden>
      {COLUMNS.map((x, i) => (
        <g key={x}>
          <rect x={x - 2} y={6} width={37} height={80} rx={3} fill={GLASS} />
          <Bar x={x + 3} y={12} w={[16, 21, 14][i]} h={3} />
        </g>
      ))}
      <Do frames={[[3.2, { o: 0 }], [3.35, { o: 1 }], [4, {}], [4.4, { o: 0 }]]} hidden>
        <rect x={118} y={6} width={37} height={80} rx={3} fill="none" stroke={AMBER} />
      </Do>
      {[
        [40, 39],
        [40, 57],
        [80, 21],
        [80, 39],
        [120, 21],
      ].map(([x, y]) => (
        <Do key={`${x} ${y}`} frames={x === 40 ? [[2.6, { y: 0 }], [2.95, { y: -18 }], [4.45, {}]] : [[2.6, {}]]}>
          <rect x={x + 1} y={y} width={31} height={14} rx={2} fill="#2A3A66" />
          <Bar x={x + 5} y={y + 4} w={16} h={2.6} fill={PALE} />
          <Bar x={x + 5} y={y + 8.5} w={11} h={2} />
        </Do>
      ))}
      <Do frames={[[2.12, { s: 1 }], [2.35, { s: 1.12 }], [3.2, { x: 80, y: 18 }], [3.35, { s: 1 }], [4.45, {}]]}>
        <rect x={41} y={21} width={31} height={14} rx={2} fill={AMBER} />
        <Bar x={45} y={25} w={14} h={2.6} fill={NAVY} />
        <Bar x={45} y={29.5} w={9} h={2} fill={NAVY} />
        <Do frames={draw(3.35, 4.4, 0.3)} hidden>
          <path d="M62 28L64.4 30.6L68.6 25.4" fill="none" stroke={NAVY} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        </Do>
      </Do>
    </Do>
    <Hand step={0} stops={[[0.9, 19, 24, 1.3], [2, 62, 32, 2.35], [3.2, 142, 50, 3.6], [4.1, 19, 12, 4.5]]} />
  </>
);
