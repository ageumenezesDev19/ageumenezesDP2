import { type Frame, grow, Hand, shake } from "../play";
import { AMBER, DEEP, LINE, NAVY, PALE, SOFT } from "../sheet";
import { Bar, Crop, Do, draw, GLASS, visit, write } from "./pen";

/** A screen of the phone, from the right and out to the left. */
const pass = (from: number, to: number): Frame[] => [
  [from, { o: 0, x: 40 }],
  [from + 0.01, { o: 1 }],
  [from + 0.32, { x: 0 }],
  [to, {}],
  [to + 0.32, { x: -40 }],
  [to + 0.33, { o: 0 }],
];

/** What the picture shows: a package. */
const Package = () => (
  <>
    <rect x={-8} y={-6} width={16} height={13} rx={1.5} fill={AMBER} />
    <path d="M-8 -2H8M0 -6V-2" stroke={NAVY} strokeWidth={1.2} />
  </>
);

/** The phone takes a picture, the computer has it, approves it, and the phone knows. */
export const Apps = () => (
  <>
    <rect x={44} y={10} width={106} height={62} rx={4} fill={DEEP} stroke={LINE} />
    <path d="M36 80H158" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
    <Bar x={78} y={20} w={52} h={5} fill={PALE} />
    {[33, 43, 53].map((y, i) => (
      <Do key={y} frames={grow(5.6 + i * 0.14, 0, 0.4)} from="left">
        <Bar x={78} y={y} w={62} h={4} fill={SOFT} />
      </Do>
    ))}
    {[34, 41, 48].map((y, i) => (
      <Do key={y} frames={write(3 + i * 0.15, 5.3)} hidden from="left">
        <Bar x={112} y={y} w={[30, 22, 27][i]} h={3} fill={i ? LINE : PALE} />
      </Do>
    ))}
    <Do frames={visit(3.45, 5.3)} hidden>
      <rect x={112} y={56} width={30} height={10} rx={3} fill={GLASS} stroke={AMBER} />
    </Do>
    <Do frames={visit(4.1, 5.3)} hidden>
      <rect x={112} y={56} width={30} height={10} rx={3} fill={AMBER} />
    </Do>
    <Do frames={draw(4.15, 5.3, 0.25)} hidden>
      <path d="M123 61L126 64L131 58.5" fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
    </Do>

    <Do frames={shake(4.45)}>
      <rect x={14} y={14} width={42} height={74} rx={6} fill={GLASS} stroke={PALE} />
      <Bar x={29} y={19} w={12} h={2} />
      <Crop x={16} y={24} w={38} h={61}>
        <Do frames={[[1.1, { x: 0 }], [1.42, { x: -40 }], [5.45, {}], [5.8, { x: 0 }]]}>
          <rect x={20} y={27} width={30} height={15} rx={2} fill={SOFT} />
          <Bar x={20} y={48} w={30} h={3} />
          <Bar x={20} y={55} w={21} h={3} />
          <Do frames={[[0.9, { s: 1 }], [1, { s: 0.86 }], [1.2, { s: 1 }]]}>
            <rect x={20} y={70} width={30} height={10} rx={3} fill={AMBER} />
          </Do>
        </Do>
        <Do frames={pass(1.1, 4.3)} hidden>
          <rect x={19} y={26} width={32} height={38} rx={3} fill={SOFT} />
          <g transform="translate(35 45) scale(1.15)">
            <Package />
          </g>
          <path d="M23 36V30H29M41 30H47V36M47 54V60H41M29 60H23V54" fill="none" stroke={PALE} strokeWidth={1.4} />
          <Do frames={[[2.05, { s: 1 }], [2.12, { s: 0.78 }], [2.35, { s: 1 }]]}>
            <circle cx={35} cy={74} r={6} fill={PALE} stroke={LINE} strokeWidth={2} />
          </Do>
          <Do frames={[[2.12, { o: 0 }], [2.18, { o: 1 }], [2.45, { o: 0 }]]} hidden>
            <rect x={19} y={26} width={32} height={38} rx={3} fill="#fff" />
          </Do>
        </Do>
        <Do frames={[[4.3, { o: 0, x: 40 }], [4.31, { o: 1 }], [4.62, { x: 0 }], [5.45, {}], [5.8, { x: 40 }], [5.81, { o: 0 }]]} hidden>
          <Do frames={visit(4.55, 5.8)} hidden>
            <circle cx={35} cy={46} r={12} fill={AMBER} />
          </Do>
          <Do frames={draw(4.75, 5.8)} hidden>
            <path d="M29 46L33.6 51L41.5 41" fill="none" stroke={NAVY} strokeWidth={2.8} strokeLinecap="round" strokeLinejoin="round" pathLength={1} />
          </Do>
          <Bar x={22} y={66} w={26} h={4} fill={PALE} />
          <Bar x={26} y={74} w={18} h={3} />
        </Do>
      </Crop>
    </Do>
    <Do frames={[[2.3, { o: 0, x: 35, y: 45, s: 1.1 }], [2.38, { o: 1 }], [3, { x: 93, y: 49, s: 1 }], [5.3, {}], [5.46, { o: 0 }]]} hidden>
      <rect x={-14} y={-15} width={28} height={30} rx={2.5} fill={SOFT} stroke={PALE} />
      <Package />
    </Do>
    <Hand step={0} finger stops={[[0.85, 35, 75, 1.3], [1.95, 35, 74, 2.35]]} />
    <Hand step={0} stops={[[3.95, 129, 61, 4.6]]} />
  </>
);
