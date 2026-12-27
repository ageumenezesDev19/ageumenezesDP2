import type { CSSProperties } from "react";
import { Act, Count, during, enter, type Frame, grow, pop, type Scenes } from "./play";
import { AMBER, Box, Check, DEEP, DIM, GREY, LINE, NAVY, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

/** What each shelf holds at each step, so the bars and the numbers never disagree. */
const depots = [
  { name: "Depósito Centro", x: 10, rows: [["Dado", [40, 40, 40, 40]], ["Trem", [30, 6, 18, 18]], ["Urso", [22, 12, 12, 12]]] },
  { name: "Depósito Norte", x: 165, rows: [["Dado", [25, 25, 25, 25]], ["Trem", [36, 36, 24, 24]], ["Urso", [12, 12, 12, 52]]] },
] as const;

const moves = [
  { day: "24/11", hour: "09:14", kind: "Saída", item: "Trem", count: "-24", where: "Centro", why: "Pedido Loja 12" },
  { day: "24/11", hour: "09:14", kind: "Saída", item: "Urso", count: "-10", where: "Centro", why: "Pedido Loja 12" },
  { day: "24/11", hour: "09:20", kind: "Transferência", item: "Trem", count: "12", where: "Norte", why: "para Centro" },
  { day: "24/11", hour: "10:02", kind: "Entrada", item: "Urso", count: "+40", where: "Norte", why: "Fornecedor" },
];
/** The step each line of the history is written in, and when, in the scene of that step. */
const written = [1, 1, 2, 3];
const lines: Scenes[] = [{ 1: enter(2.7) }, { 1: enter(3.2) }, { 2: enter(3.6) }, { 3: enter(2.3, { x: -12 }) }];

/** When a level changes in the scene of its step: depot, product, step. */
const turns: Record<string, number> = { "0-1-1": 1.3, "0-2-1": 1.7, "1-1-2": 1, "0-1-2": 2.4, "1-2-3": 1.2 };

/** A few whole numbers between two levels, for the eye to follow. */
const between = (from: number, to: number) => Array.from({ length: 6 }, (_, i) => Math.round(from + ((to - from) * i) / 5));

const Crate = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x - 5} ${y - 5})`}>
    <Box x={0} y={0} w={10} h={10} r={2} fill={AMBER} />
    <path d="M0 3.6h10M5 0v3.6" stroke="#8A5606" strokeWidth={0.9} />
  </g>
);

/** Boxes one behind the other, on the same way. */
const Crates = ({ step, x, y, way, count = 3, apart = 0.22 }: { step: number; x: number; y: number; way: [number, number, number][]; count?: number; apart?: number }) =>
  Array.from({ length: count }, (_, i) => {
    const late = i * apart;
    const [start] = way;
    const end = way[way.length - 1];
    const frames: Frame[] = [
      [start[0] + late, { o: 0, x: start[1], y: start[2] }],
      [start[0] + late + 0.12, { o: 1 }],
      ...way.slice(1).map(([time, dx, dy]): Frame => [time + late, { x: dx, y: dy }]),
      [end[0] + late + 0.12, { o: 0 }],
    ];
    return (
      <Act key={i} hidden on={{ [step]: frames }}>
        <Crate x={x} y={y} />
      </Act>
    );
  });

export const Stock = ({ at }: Sheet) => (
  <>
    {depots.map(({ name, x, rows }, d) => (
      <g key={name}>
        <Box x={x} y={9} w={145} h={82} r={7} fill={DEEP} line={(d === 0 && at === 1) || at === 2 ? AMBER : SOFT} />
        <Text x={x + 9} y={22} size={7.6} bold>{name}</Text>
        {rows.map(([item, levels], r) => {
          const y = 32 + r * 19;
          const level = levels[at];
          const before = levels[Math.max(at - 1, 0)];
          const changed = at > 0 && level !== before;
          const when = turns[`${d}-${r}-${at}`] ?? 0;
          const first = 0.6 + r * 0.45 + d * 0.2;
          return (
            <g key={item}>
              <Act hidden on={{ 0: [[2.6 + r * 1.05, { o: 0 }], [2.8 + r * 1.05, { o: 1 }], [3.5 + r * 1.05, {}], [3.65 + r * 1.05, { o: 0 }]] }}>
                <Box x={x + 4} y={y - 3} w={137} h={17} r={4} fill="#26355F" line={AMBER} />
              </Act>
              <Text x={x + 9} y={y + 8} size={7}>{item}</Text>
              <Box x={x + 36} y={y + 1.5} w={76} h={8} r={3} fill={DIM} />
              <Act from="left" on={{ 0: grow(first), ...(changed && { [at]: grow(when, before / level, 0.85) }) }}>
                <rect className="level" style={{ "--level": level / 56 } as CSSProperties} x={x + 36} y={y + 1.5} width={76} height={8} rx={3} fill={changed ? AMBER : LINE} />
              </Act>
              {levels.map((value, step) => (
                <Show key={step} at={at} from={step} to={step} wait={step ? 3 : 0}>
                  {changed && step === at ? (
                    <Count step={at} from={when} values={between(before, level)}>
                      {(now) => <Text x={x + 133} y={y + 8} size={7.4} bold end fill={AMBER}>{now}</Text>}
                    </Count>
                  ) : (
                    <Act on={{ 0: pop(first + 0.45) }}>
                      <Text x={x + 133} y={y + 8} size={7.4} bold end>{value}</Text>
                    </Act>
                  )}
                </Show>
              ))}
            </g>
          );
        })}
      </g>
    ))}

    <Crates step={1} x={80} y={56} way={[[1.3, 0, 0], [1.9, 40, -20], [2.2, 62, -34]]} />
    <Crates step={1} x={72} y={75} way={[[1.7, 0, 0], [2.3, 46, -34], [2.6, 70, -53]]} count={2} />
    <Show at={at} from={1} to={1} wait={1}>
      <Act on={{ 1: pop(0.6) }}>
        <Box x={86} y={13} w={64} h={13} r={6.5} fill="#26355F" line={AMBER} />
        <Check x={91} y={19.5} />
        <Text x={102} y={22} size={6.2} bold>Loja 12</Text>
        <Text x={146} y={22} size={6.2} bold end fill={AMBER}>-34</Text>
      </Act>
    </Show>

    <Crates step={2} x={232} y={56.5} way={[[1, 0, 0], [2.4, -164, 0]]} apart={0.26} />
    <Show at={at} from={2} to={2} wait={1}>
      <Act on={{ 2: pop(1.5) }}>
        <Box x={146.5} y={49.5} w={27} h={14} r={7} fill={AMBER} />
        <Act on={{ 2: [[1.9, { x: 0 }], [2.2, { x: -3 }], [2.5, { x: 0 }], [2.8, { x: -3 }], [3.1, { x: 0 }]] }}>
          <path d="M156.5 56.5h-5.5m2.5-2.5l-2.5 2.5 2.5 2.5" fill="none" stroke={NAVY} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </Act>
        <Text x={164} y={59} size={7.2} bold middle fill={NAVY}>12</Text>
      </Act>
    </Show>

    <Crates step={3} x={292} y={75.5} way={[[0.9, 36, 0], [1.6, -60, 0]]} />

    <Box x={10} y={98} w={300} h={94} r={7} fill={DEEP} line={at === 3 ? AMBER : SOFT} />
    <Text x={19} y={111} size={7.6} bold>Histórico</Text>
    <Text x={301} y={111} size={6} end fill={GREY}>Últimos 15 dias</Text>
    {[
      [19, "Data"],
      [70, "Movimento"],
      [122, "Produto"],
      [204, "Depósito"],
      [246, "Motivo"],
    ].map(([x, label]) => (
      <Text key={label} x={Number(x)} y={123} size={5.8} fill={GREY}>{label}</Text>
    ))}
    <Text x={174} y={123} size={5.8} end fill={GREY}>Qtd.</Text>
    <path d="M16 127H304" stroke={SOFT} />
    <Show at={at} to={0}>
      <Text x={160} y={162} size={6.8} middle fill={GREY}>Nenhuma movimentação hoje</Text>
    </Show>
    {moves.map(({ day, hour, kind, item, count, where, why }, i) => (
      <Show key={kind + item} at={at} from={written[i]} wait={i === 3 ? 1 : 5}>
        <Act on={lines[i]}>
          {i === 3 && at === 3 && <Box x={14} y={129.5 + i * 15.5} w={292} h={13} r={3} fill="#26355F" />}
          <g transform={`translate(0 ${138.5 + i * 15.5})`}>
            <Text x={19} y={0} size={6.4} fill={GREY}>{day} {hour}</Text>
            <Text x={70} y={0} size={6.6}>{kind}</Text>
            <Text x={122} y={0} size={6.6}>{item}</Text>
            <Text x={174} y={0} size={6.8} bold end fill={AMBER}>{count}</Text>
            <Text x={204} y={0} size={6.4} fill={GREY}>{where}</Text>
            <Text x={246} y={0} size={6.4} fill={GREY}>{why}</Text>
          </g>
        </Act>
      </Show>
    ))}
    {/* Over the lines, or the newest one would cut it. */}
    {[
      { x: 14, w: 52, time: 3.1 },
      { x: 242, w: 64, time: 4.4 },
    ].map(({ x, w, time }) => (
      <Act key={x} hidden on={{ 3: during(time, time + 1.1) }}>
        <Box x={x} y={115.5} w={w} h={74.5} r={4} fill="rgb(245 158 11 / 0.14)" line={AMBER} />
      </Act>
    ))}
  </>
);
