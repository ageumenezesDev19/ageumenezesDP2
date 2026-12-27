import { type ComponentProps, type ReactNode } from "react";
import { Act, CLEAR, type Frame } from "../play";
import { LINE } from "../sheet";

/** What the drawings of the services share. They are small, so everything in them is a shape. */
export const FACE = "#1D2A49";
export const GLASS = "#17213A";

type BarProps = { x: number; y: number; w: number; h?: number; fill?: string };
export const Bar = ({ x, y, w, h = 4, fill = LINE }: BarProps) => <rect x={x} y={y} width={w} height={h} rx={h / 2 > 2 ? 2 : h / 2} fill={fill} />;

/** A part and what it does while its window works. */
export const Do = ({ frames, ...rest }: Omit<ComponentProps<typeof Act>, "on"> & { frames: Frame[] }) => <Act on={{ 0: frames }} {...rest} />;

/** What moves in here never shows outside of it. */
export const Crop = ({ x = 0, y = 0, w = 160, h = 92, children }: Partial<Record<"x" | "y" | "w" | "h", number>> & { children: ReactNode }) => (
  <svg x={x} y={y} width={w} height={h} viewBox={`${x} ${y} ${w} ${h}`}>
    {children}
  </svg>
);

/** For what only the scene shows. Comes with a jump, and goes. */
export const visit = (from: number, to: number): Frame[] => [
  [from, { o: 0, s: 0.6 }],
  [from + 0.16, { o: 1, s: 1.14 }],
  [from + 0.32, { s: 1 }],
  [to, {}],
  [to + 0.16, { o: 0 }],
];
/** The same for a line, which draws itself. It needs `pathLength={1}`. */
export const draw = (from: number, to: number, takes = 0.35): Frame[] => [
  [from, { o: 0, dash: 1 }],
  [from + 0.01, { o: 1 }],
  [from + takes, { dash: 0 }],
  [to, {}],
  [to + 0.16, { o: 0 }],
];
/** The same for a bar, which grows from the left. */
export const write = (from: number, to: number, takes = 0.4): Frame[] => [
  [from, { o: 0, s: [0, 1] }],
  [from + 0.01, { o: 1 }],
  [from + takes, { s: [1, 1] }],
  [to, {}],
  [to + 0.16, { o: 0 }],
];
/** Grows for a moment, to say that something got there. */
export const bump = (time: number, to = 1.08): Frame[] => [[time, { s: 1 }], [time + 0.12, { s: to }], [time + 0.34, { s: 1 }]];
/** Away from the start of the scene until its time. */
export const back = (time: number): Frame[] => [[CLEAR, { o: 0 }], [time, {}], [time + 0.2, { o: 1 }]];
