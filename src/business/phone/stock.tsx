import { Do } from "../art/pen";
import { Count, during, enter, type Frame, grow, pop } from "../play";
import { AMBER, Box, DEEP, DIM, GREY, LINE, NAVY, SOFT, Text } from "../sheet";
import { between, GLOW, Level, LIT, Tick } from "./kit";

type Shelf = { item: string; now: number; before?: number; when?: number };
type DepotProps = { name: string; y: number; h: number; from: number; gap: number; bar?: number; shelves: Shelf[]; starts?: number; lit?: boolean };
/** Pixels of the frame for each unit on a shelf. */
const wide = (count: number) => (count / 42) * 116;

/** One warehouse: a bar and a number for each product, that never disagree. */
const Depot = ({ name, y, h, from, gap, bar = 9, shelves, starts, lit }: DepotProps) => (
  <>
    <Box x={8} y={y} w={224} h={h} r={9} fill={DEEP} line={lit ? AMBER : SOFT} />
    <Text x={18} y={y + 18} size={12} bold>{name}</Text>
    {shelves.map(({ item, now, before, when = 0 }, i) => {
      const top = y + from + i * gap;
      const changed = before !== undefined;
      const born = (starts ?? 0) + i * 0.25;
      return (
        <g key={item}>
          <Text x={18} y={top + bar * 0.5 + 3.6} size={10.6} bold={changed}>{item}</Text>
          <Box x={58} y={top} w={136} h={bar} r={3} fill={DIM} />
          {changed ? (
            <Level x={58} y={top} h={bar} from={wide(before)} to={wide(now)} when={when} />
          ) : (
            <Do from="left" frames={starts !== undefined ? grow(born) : []}>
              <Box x={58} y={top} w={wide(now)} h={bar} r={3} fill={LINE} />
            </Do>
          )}
          {changed ? (
            <Count step={0} from={when} values={between(before, now)}>
              {(value) => <Text x={222} y={top + bar * 0.5 + 4} size={12} bold end fill={AMBER}>{value}</Text>}
            </Count>
          ) : (
            <Do frames={starts !== undefined ? pop(born + 0.4) : []}>
              <Text x={222} y={top + bar * 0.5 + 4} size={12} bold end>{now}</Text>
            </Do>
          )}
        </g>
      );
    })}
  </>
);

/** Boxes on their way, one behind the other. */
const Crates = ({ from, to, when, count = 3 }: { from: [number, number]; to: [number, number]; when: number; count?: number }) =>
  Array.from({ length: count }, (_, i) => {
    const go = when + i * 0.24;
    const frames: Frame[] = [[go, { o: 0, x: from[0], y: from[1] }], [go + 0.12, { o: 1 }], [go + 0.75, { x: to[0], y: to[1] }], [go + 0.87, { o: 0 }]];
    return (
      <Do key={i} hidden frames={frames}>
        <Box x={-7} y={-7} w={14} h={14} r={2.5} fill={AMBER} />
        <path d="M-7 -2H7M0 -7V-2" stroke="#8A5606" strokeWidth={1.3} />
      </Do>
    );
  });

/** The same products, with a balance of their own in each place. */
const Balances = () => (
  <>
    <Depot name="Depósito Centro" y={6} h={90} from={29} gap={21} starts={0.5} shelves={[{ item: "Dado", now: 40 }, { item: "Trem", now: 30 }, { item: "Urso", now: 22 }]} />
    <Depot name="Depósito Norte" y={104} h={90} from={29} gap={21} starts={1} shelves={[{ item: "Dado", now: 25 }, { item: "Trem", now: 36 }, { item: "Urso", now: 12 }]} />
    {[0, 1, 2].map((i) =>
      [6, 104].map((y) => (
        <Do key={`${i} ${y}`} frames={during(2.5 + i * 0.95, 3.3 + i * 0.95)} hidden>
          <Box x={12} y={y + 24.5 + i * 21} w={216} h={18} r={5} fill={GLOW} line={AMBER} />
        </Do>
      )),
    )}
  </>
);

/** What was approved leaves the shelf for the order. */
const Leaving = () => (
  <>
    <Box x={8} y={6} w={224} h={62} r={9} fill={LIT} line={AMBER} />
    <Do frames={pop(0.6)}>
      <Tick x={24} y={24} k={1.9} />
    </Do>
    <Text x={38} y={28} size={12} bold>Pedido da Loja 12</Text>
    {[
      { text: "Trem", count: 24, x: 18, when: 2.2 },
      { text: "Urso", count: 10, x: 126, when: 3.4 },
    ].map(({ text, count, x, when }) => (
      <g key={text}>
        <Box x={x} y={38} w={96} h={22} r={6} fill={DEEP} line={SOFT} />
        <Do frames={[[0.05, { o: 1 }], [0.3, { o: 0 }], [when, {}], [when + 0.25, { o: 1 }]]}>
          <Box x={x} y={38} w={96} h={22} r={6} fill={DEEP} line={AMBER} />
          <Tick x={x + 83} y={49} />
        </Do>
        <Text x={x + 9} y={53} size={10.6}>{text}</Text>
        <Text x={x + 66} y={53} size={11.6} bold end fill={AMBER}>-{count}</Text>
      </g>
    ))}
    <Depot name="Depósito Centro" y={76} h={118} from={34} gap={28} bar={13} shelves={[{ item: "Dado", now: 40 }, { item: "Trem", now: 6, before: 30, when: 1.3 }, { item: "Urso", now: 12, before: 22, when: 2.6 }]} />
    <Crates when={1.2} from={[110, 144]} to={[66, 49]} />
    <Crates when={2.5} from={[100, 172]} to={[174, 49]} />
  </>
);

/** From one place to the other: what leaves the first gets to the second. */
const Transfer = () => (
  <>
    <Depot name="Depósito Norte" y={5} h={82} from={27} gap={18.5} lit shelves={[{ item: "Dado", now: 25 }, { item: "Trem", now: 24, before: 36, when: 1.1 }, { item: "Urso", now: 12 }]} />
    <Depot name="Depósito Centro" y={113} h={82} from={27} gap={18.5} lit shelves={[{ item: "Dado", now: 40 }, { item: "Trem", now: 18, before: 6, when: 2 }, { item: "Urso", now: 12 }]} />
    <Do frames={pop(0.6, 1.1)}>
      <Box x={70} y={89.5} w={100} h={21} r={10.5} fill={AMBER} />
      <Do frames={[[1.2, { y: 0 }], [1.5, { y: 2.5 }], [1.8, { y: 0 }], [2.1, { y: 2.5 }], [2.4, { y: 0 }]]}>
        <path d="M86 94.5v10.5m-4-4l4 4 4-4" fill="none" stroke={NAVY} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
      </Do>
      <Text x={128} y={104} size={11} bold middle fill={NAVY}>12 de Trem</Text>
    </Do>
    <Crates when={1.1} count={4} from={[150, 55]} to={[96, 163]} />
  </>
);

const moves = [
  { what: "Entrada de Urso", count: "+40", when: "24/11, 10:02", why: "Fornecedor" },
  { what: "Transferência de Trem", count: "12", when: "24/11, 09:20", why: "Para o Centro" },
  { what: "Saída de Urso", count: "-10", when: "24/11, 09:14", why: "Pedido Loja 12" },
  { what: "Saída de Trem", count: "-24", when: "24/11, 09:14", why: "Pedido Loja 12" },
];

/** Another line on top of the others, always with when and why. */
const Record = () => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={24} size={12} bold>Histórico</Text>
    <Text x={222} y={23.6} size={9} end fill={GREY}>Últimos 15 dias</Text>
    {moves.map(({ what, count, when, why }, i) => (
      <Do key={what} frames={i ? [[0.3, { y: -39.5 }], [0.9, {}], [1.4, { y: 0 }]] : [[0.3, { o: 0, x: -20 }], [1.4, {}], [1.8, { o: 1, x: 0 }]]}>
        <Box x={14} y={32 + i * 39.5} w={212} h={35.5} r={7} fill={i ? DIM : LIT} line={i ? undefined : AMBER} />
        <Text x={23} y={46.5 + i * 39.5} size={11} bold>{what}</Text>
        <Text x={217} y={47 + i * 39.5} size={12} bold end fill={AMBER}>{count}</Text>
        <Text x={23} y={60.5 + i * 39.5} size={9.4} fill={GREY}>{when}</Text>
        <Text x={217} y={60.5 + i * 39.5} size={9.4} end fill={GREY}>{why}</Text>
      </Do>
    ))}
    {[
      { x: 18, w: 66, time: 2.5 },
      { x: 148, w: 74, time: 3.9 },
    ].map(({ x, w, time }) => (
      <Do key={x} hidden frames={during(time, time + 1.2)}>
        {[0, 1, 2, 3].map((i) => (
          <Box key={i} x={x} y={51.5 + i * 39.5} w={w} h={13} r={4} fill={GLOW} line={AMBER} />
        ))}
      </Do>
    ))}
  </>
);

export const stock = [
  { Scene: Balances, span: 6 },
  { Scene: Leaving, span: 5.4 },
  { Scene: Transfer, span: 5 },
  { Scene: Record, span: 6 },
];
