import type { CSSProperties, ReactNode } from "react";
import { Access } from "./AccessSheet";
import { BOARD, PANEL, places } from "./camera";
import { Orders } from "./OrdersSheet";
import { Reports } from "./ReportsSheet";
import { AMBER, LINE, Show, Text } from "./sheet";
import { Stock } from "./StockSheet";
import { Tests } from "./TestsSheet";

const SHEETS = [Orders, Stock, Reports, Access, Tests];

/** What leaves one sheet and arrives at another, and the step in which it leaves. */
const LINKS: { d: string; from: number; label?: ReactNode }[] = [
  { d: "M320 100H410", from: 0, label: <Text x={365} y={92} size={7} middle fill={AMBER}>Aprovado</Text> },
  { d: "M730 100H820", from: 1, label: <Text x={775} y={92} size={7} middle fill={AMBER}>Histórico</Text> },
  { d: "M300 280V240H240V200M430 280V240H490V200", from: 3 },
  { d: "M700 280V240H640V200M840 280V240H900V200", from: 4 },
];

type Props = { part: number; step: number; style: CSSProperties };

/** Drawings of a made-up toy shop: the way the real system works, never its screens or its data. */
export function Board({ part, step, style }: Props) {
  return (
    <svg className="board" viewBox={`0 0 ${BOARD.width} ${BOARD.height}`} style={style}>
      {LINKS.map(({ d, from, label }) => (
        <g key={d} className="link" data-live={part === from || undefined}>
          <path d={d} fill="none" stroke={LINE} strokeWidth={1.4} strokeDasharray="4 4" />
          {label}
        </g>
      ))}
      {SHEETS.map((Sheet, i) => (
        <g key={i} transform={`translate(${places[i]})`}>
          <g className="panel" data-on={i === part || undefined}>
            <rect width={PANEL.width} height={PANEL.height} rx={10} className="paper" />
            {/* The others wait finished, so the way through the board always reads whole. */}
            <Sheet at={i === part ? step : 3} />
          </g>
        </g>
      ))}
      <Show at={part === 0 ? step : 0} from={3} wait={6}>
        <circle className="parcel" cx={404} cy={100} r={4} fill={AMBER} />
      </Show>
    </svg>
  );
}
