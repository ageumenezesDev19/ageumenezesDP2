import { enter, grow, Hand, pop, trace } from "../play";
import { AMBER, LINE, NAVY, PALE, SOFT } from "../sheet";
import { Bar, Crop, Do, draw, FACE, GLASS, visit } from "./pen";

const COLUMNS = [12, 60, 108];

/** The page puts itself together, and someone scrolls down, picks an item and orders it. */
export const Site = () => (
  <>
    <Crop y={19} h={73}>
      <Do frames={[[2.4, { y: 0 }], [3.1, { y: -45 }], [6.1, {}], [6.8, { y: 0 }]]}>
        <Do frames={grow(0.45, 0, 0.5)} from="left">
          <Bar x={12} y={27} w={58} h={7} fill={PALE} />
        </Do>
        <Do frames={grow(0.65, 0, 0.5)} from="left">
          <Bar x={12} y={38} w={42} h={7} fill={PALE} />
        </Do>
        <Do frames={pop(1.1)}>
          <rect x={12} y={52} width={28} height={9} rx={2} fill={AMBER} />
        </Do>
        <Do frames={enter(0.75, { x: 12 })}>
          <rect x={82} y={24} width={68} height={38} rx={3} fill={FACE} stroke={LINE} />
          <Do frames={trace(1, 0.7)}>
            <path d="M82 58L103 39L116 50L128 41L150 58" fill="none" stroke={LINE} strokeLinejoin="round" pathLength={1} />
          </Do>
          <Do frames={[[0.3, { o: 0, x: -14, y: 14 }], [1.2, {}], [1.8, { o: 1, x: 0, y: 0 }]]}>
            <circle cx={137} cy={33} r={4} fill={AMBER} />
          </Do>
        </Do>
        {COLUMNS.map((x, i) => (
          <Do key={x} frames={enter(1.35 + i * 0.14, { y: 14 })}>
            <rect x={x} y={71} width={42} height={15} rx={2} fill={SOFT} />
            <Bar x={x} y={93} w={28} h={3} fill={PALE} />
            <Bar x={x} y={99} w={18} h={3} />
            <rect x={x} y={106} width={42} height={9} rx={2} fill={FACE} stroke={LINE} />
            <rect x={x} y={123} width={42} height={15} rx={2} fill={SOFT} />
          </Do>
        ))}
        <Do frames={visit(3.85, 6.7)} hidden>
          <rect x={60} y={106} width={42} height={9} rx={2} fill={AMBER} />
        </Do>
      </Do>
      <Do frames={[[4.7, { o: 0 }], [4.95, { o: 0.6 }], [5.95, {}], [6.15, { o: 0 }]]} hidden>
        <rect y={19} width={160} height={73} fill={NAVY} />
      </Do>
      <Do frames={[[4.75, { o: 0, y: 16 }], [5.05, { o: 1, y: 0 }], [5.95, {}], [6.15, { o: 0, y: 8 }]]} hidden>
        <rect x={40} y={34} width={80} height={38} rx={6} fill={GLASS} stroke={PALE} />
        <circle cx={60} cy={53} r={10} fill={AMBER} />
        <Do frames={draw(5.05, 6.2)} hidden>
          <path d="M55 53L59 57L66 49" fill="none" stroke={NAVY} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
        </Do>
        <Bar x={77} y={46} w={33} h={5} fill={PALE} />
        <Bar x={77} y={56} w={24} />
      </Do>
    </Crop>
    <Bar x={12} y={9} w={14} h={5} fill={AMBER} />
    <Bar x={92} y={10} w={14} h={3} />
    <Bar x={111} y={10} w={14} h={3} />
    <rect x={132} y={7} width={18} height={9} rx={2} fill="none" stroke={AMBER} />
    <Do frames={visit(4.55, 6.7)} hidden>
      <rect x={132} y={7} width={18} height={9} rx={2} fill={AMBER} />
    </Do>
    <Do frames={[[4, { o: 0, x: 81, y: 65 }], [4.08, { o: 1 }], [4.55, { x: 141, y: 12, s: 0.6 }], [4.62, { o: 0 }]]} hidden>
      <rect x={-10} y={-6} width={20} height={12} rx={2} fill={AMBER} stroke={NAVY} />
    </Do>
    <Hand step={0} stops={[[3.7, 86, 64, 4.6]]} />
  </>
);
