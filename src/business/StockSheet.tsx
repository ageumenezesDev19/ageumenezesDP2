import type { CSSProperties } from "react";
import { AMBER, Box, Check, DEEP, DIM, GREY, LINE, NAVY, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

/** What each shelf holds at each step, so the bars and the numbers never disagree. */
const depots = [
  { name: "Depósito Centro", x: 10, rows: [["Dado", [40, 40, 40, 40]], ["Trem", [30, 6, 18, 18]], ["Urso", [22, 14, 14, 14]]] },
  { name: "Depósito Norte", x: 165, rows: [["Dado", [25, 25, 25, 25]], ["Trem", [36, 36, 24, 24]], ["Urso", [12, 12, 12, 52]]] },
] as const;

const moves = [
  { day: "24/11", hour: "09:14", kind: "Saída", item: "Trem", count: "-24", where: "Centro", why: "Pedido Loja 12" },
  { day: "24/11", hour: "09:14", kind: "Saída", item: "Urso", count: "-8", where: "Centro", why: "Pedido Loja 12" },
  { day: "24/11", hour: "09:20", kind: "Transferência", item: "Trem", count: "12", where: "Norte", why: "para Centro" },
  { day: "24/11", hour: "10:02", kind: "Entrada", item: "Urso", count: "+40", where: "Norte", why: "Fornecedor" },
];
/** The step each line of the history is written in. */
const written = [1, 1, 2, 3];

export const Stock = ({ at }: Sheet) => (
  <>
    {depots.map(({ name, x, rows }, d) => (
      <g key={name}>
        <Box x={x} y={9} w={145} h={82} r={7} fill={DEEP} line={(d === 0 && at === 1) || at === 2 ? AMBER : SOFT} />
        <Text x={x + 9} y={22} size={7.6} bold>{name}</Text>
        {rows.map(([item, levels], r) => {
          const y = 32 + r * 19;
          const level = levels[at];
          const changed = at > 0 && level !== levels[at - 1];
          return (
            <g key={item}>
              <Text x={x + 9} y={y + 8} size={7}>{item}</Text>
              <Box x={x + 36} y={y + 1.5} w={76} h={8} r={3} fill={DIM} />
              <rect className="level" style={{ "--level": level / 56 } as CSSProperties} x={x + 36} y={y + 1.5} width={76} height={8} rx={3} fill={changed ? AMBER : LINE} />
              {levels.map((value, step) => (
                <Show key={step} at={at} from={step} to={step} wait={step ? 3 : 0}>
                  <Text x={x + 133} y={y + 8} size={7.4} bold end fill={changed ? AMBER : PALE}>{value}</Text>
                </Show>
              ))}
            </g>
          );
        })}
      </g>
    ))}
    <Show at={at} from={1} to={1} wait={1}>
      <Box x={86} y={13} w={64} h={13} r={6.5} fill="#26355F" line={AMBER} />
      <Check x={91} y={19.5} />
      <Text x={102} y={22} size={6.2} bold>Loja 12</Text>
      <Text x={146} y={22} size={6.2} bold end fill={AMBER}>-32</Text>
    </Show>
    <Show at={at} from={2} to={2} wait={1}>
      <Box x={146.5} y={49.5} w={27} h={14} r={7} fill={AMBER} />
      <path d="M156.5 56.5h-5.5m2.5-2.5l-2.5 2.5 2.5 2.5" fill="none" stroke={NAVY} strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
      <Text x={164} y={59} size={7.2} bold middle fill={NAVY}>12</Text>
    </Show>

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
    {moves.map(({ day, hour, kind, item, count, where, why }, i) => (
      <Show key={kind + item} at={at} from={written[i]} wait={i === 3 ? 1 : 5}>
        {i === 3 && at === 3 && <Box x={14} y={129.5 + i * 15.5} w={292} h={13} r={3} fill="#26355F" />}
        <g transform={`translate(0 ${138.5 + i * 15.5})`}>
          <Text x={19} y={0} size={6.4} fill={GREY}>{day} {hour}</Text>
          <Text x={70} y={0} size={6.6}>{kind}</Text>
          <Text x={122} y={0} size={6.6}>{item}</Text>
          <Text x={174} y={0} size={6.8} bold end fill={AMBER}>{count}</Text>
          <Text x={204} y={0} size={6.4} fill={GREY}>{where}</Text>
          <Text x={246} y={0} size={6.4} fill={GREY}>{why}</Text>
        </g>
      </Show>
    ))}
  </>
);
