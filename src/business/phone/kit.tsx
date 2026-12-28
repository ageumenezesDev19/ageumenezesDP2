import type { ReactNode } from "react";
import { Crop, Do } from "../art/pen";
import { CLEAR, type Frame } from "../play";
import { AMBER, Box, Check, DEEP, GREY, LINE, Lock, NAVY, PALE, SOFT, Text } from "../sheet";

/** Every phone scene fills this frame, with everything it is about inside. */
export const FRAME = { width: 240, height: 200 };
export const LIT = "#26355F";
export const GLOW = "rgb(245 158 11 / 0.16)";
export const RAISED = "#1D2A49";

/** The marks of the sheets, by their middle and large enough for a phone. */
export const Tick = ({ x, y, k = 1.55, fill }: { x: number; y: number; k?: number; fill?: string }) => (
  <g transform={`translate(${x - 3.4 * k} ${y}) scale(${k})`}>
    <Check x={0} y={0} fill={fill} />
  </g>
);
export const Shut = ({ x, y, k = 1.5, fill }: { x: number; y: number; k?: number; fill?: string }) => (
  <g transform={`translate(${x - 3.5 * k} ${y - 1.2 * k}) scale(${k})`}>
    <Lock x={0} y={0} fill={fill} />
  </g>
);

type KeyProps = { x: number; y: number; w: number; h?: number; on?: boolean; size?: number; children: ReactNode };
export const Key = ({ x, y, w, h = 24, on, size = 10.5, children }: KeyProps) => (
  <>
    <Box x={x} y={y} w={w} h={h} r={6} fill={on ? AMBER : SOFT} />
    <Text x={x + w / 2} y={y + h / 2 + size * 0.35} size={size} bold middle fill={on ? NAVY : PALE}>
      {children}
    </Text>
  </>
);

export const Window = ({ title, children }: { title: string; children?: ReactNode }) => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={LINE} />
    <path d="M8 27H232" stroke={SOFT} />
    {[18, 25, 32].map((x) => (
      <circle key={x} cx={x} cy={16.5} r={2.2} fill={SOFT} />
    ))}
    <Text x={42} y={20} size={9.5} fill={GREY}>{title}</Text>
    {children}
  </>
);

/** A level that goes from one width to another. It slides behind an edge: stretched, its corners would lose their shape. */
export function Level({ x, y, h, from, to, when, takes = 0.9 }: { x: number; y: number; h: number; from: number; to: number; when: number; takes?: number }) {
  const whole = Math.max(from, to) + 6;
  return (
    <Crop x={x} y={y} w={Math.max(from, to)} h={h}>
      <Do frames={[[CLEAR, { x: from - to }], [when, {}], [when + takes, { x: 0 }]]}>
        <Box x={x + to - whole} y={y} w={whole} h={h} r={3} fill={AMBER} />
      </Do>
    </Crop>
  );
}

const OUT = 0.15;
/** Gone between two moments, and there for the rest of the scene. */
export const away = (from: number, to: number): Frame[] => [[from, { o: 1 }], [from + OUT, { o: 0 }], [to, { o: 0 }], [to + OUT, { o: 1 }]];
/** A few whole numbers between two levels, for the eye to follow. */
export const between = (from: number, to: number) => Array.from({ length: 6 }, (_, i) => Math.round(from + ((to - from) * i) / 5));
