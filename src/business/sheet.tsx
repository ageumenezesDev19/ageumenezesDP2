import type { CSSProperties, ReactNode } from "react";

/** The pieces every sheet of the board is drawn with. */
export const LINE = "#7F95CC";
export const SOFT = "#33477A";
export const DIM = "#22305A";
export const DEEP = "#111A30";
export const NAVY = "#0B1120";
export const PALE = "#DCE4F7";
export const GREY = "#9FB0D6";
export const AMBER = "#F59E0B";

export type Sheet = { at: number };

type TextProps = { x: number; y: number; size?: number; fill?: string; bold?: boolean; middle?: boolean; end?: boolean; children: ReactNode };

export const Text = ({ x, y, size = 7, fill = PALE, bold, middle, end, children }: TextProps) => (
  <text x={x} y={y} fontSize={size} fontWeight={bold ? 700 : 500} fill={fill} textAnchor={middle ? "middle" : end ? "end" : undefined}>
    {children}
  </text>
);

type BoxProps = { x: number; y: number; w: number; h: number; r?: number; fill?: string; line?: string; dash?: boolean };

export const Box = ({ x, y, w, h, r = 4, fill = "none", line, dash }: BoxProps) => (
  <rect x={x} y={y} width={w} height={h} rx={r} fill={fill} stroke={line} strokeDasharray={dash ? "3 3" : undefined} />
);

/** Seen from one step to another; `wait` puts it in line behind the others of its step. */
export function Show({ at, from = 0, to = 3, wait = 0, children }: { at: number; from?: number; to?: number; wait?: number; children: ReactNode }) {
  return (
    <g className="show" data-in={(at >= from && at <= to) || undefined} style={{ "--wait": wait } as CSSProperties}>
      {children}
    </g>
  );
}

/** One value that becomes another at a given step. */
export function Turn({ at, when, before, after, wait = 0 }: { at: number; when: number; before: ReactNode; after: ReactNode; wait?: number }) {
  return (
    <>
      <Show at={at} to={when - 1}>{before}</Show>
      <Show at={at} from={when} wait={wait}>{after}</Show>
    </>
  );
}

/** A thin light around what the step is about. */
export const Focus = ({ at, step, ...box }: { at: number; step: number; x: number; y: number; w: number; h: number; r?: number }) => (
  <Show at={at} from={step} to={step}>
    <Box {...box} r={box.r ?? 6} line={AMBER} />
  </Show>
);

export const Check = ({ x, y, fill = AMBER }: { x: number; y: number; fill?: string }) => (
  <path d={`M${x} ${y}l2.4 2.4 4.4-5`} fill="none" stroke={fill} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
);

export const Lock = ({ x, y, fill = LINE }: { x: number; y: number; fill?: string }) => (
  <g fill="none" stroke={fill} strokeWidth={1.2}>
    <rect x={x} y={y} width={7} height={5.6} rx={1.2} fill={fill} />
    <path d={`M${x + 1.6} ${y}v-1.6a1.9 1.9 0 0 1 3.8 0v1.6`} />
  </g>
);

export const Person = ({ x, y, fill = LINE }: { x: number; y: number; fill?: string }) => (
  <g fill={fill}>
    <circle cx={x} cy={y - 4} r={4.4} />
    <path d={`M${x - 7.5} ${y + 9}a7.5 7.5 0 0 1 15 0z`} />
  </g>
);

export function Button({ x, y, w, h = 14, on, children }: { x: number; y: number; w: number; h?: number; on?: boolean; children: ReactNode }) {
  return (
    <g className="key" data-on={on || undefined}>
      <Box x={x} y={y} w={w} h={h} r={4} fill={on ? AMBER : SOFT} />
      <Text x={x + w / 2} y={y + h / 2 + 2.4} size={6.6} bold middle fill={on ? NAVY : PALE}>{children}</Text>
    </g>
  );
}
