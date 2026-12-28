import { Act, during, enter, Hand, pop, press, trace } from "./play";
import { AMBER, Box, Button, Check, DEEP, DIM, Focus, GREY, LINE, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

const items = [
  { name: "Bola", last: 18, ask: 18 },
  { name: "Trem", last: 20, ask: 24 },
  { name: "Urso", last: 12, ask: 10 },
  { name: "Pião", last: 15, ask: 16 },
];

const others = [
  { shop: "Loja 08", count: "14 itens", y: 150 },
  { shop: "Loja 21", count: "6 itens", y: 166 },
];

/** When the finger gets to each product, and when each number of the last order flies in. */
const asked = [0.8, 1.85, 2.9, 3.95];
const flown = [1.1, 2, 2.9, 3.8];

/** The phone that takes the order on the left, who approves it on the right. */
export const Orders = ({ at }: Sheet) => (
  <>
    <Box x={12} y={7} w={122} h={186} r={14} fill={DEEP} line={PALE} />
    <Box x={58} y={12} w={30} h={3} r={1.5} fill={SOFT} />
    <Text x={22} y={30} size={9} bold>Loja 12</Text>
    <Text x={124} y={30} size={6} end fill={GREY}>Novo pedido</Text>
    <Text x={22} y={46} size={6} fill={GREY}>Produto</Text>
    <Show at={at} from={1}>
      <Text x={73} y={46} size={6} middle fill={GREY}>Anterior</Text>
    </Show>
    <Text x={110} y={46} size={6} middle fill={GREY}>Quantidade</Text>
    {items.map(({ name, last, ask }, i) => {
      const y = 51 + i * 27;
      return (
        <g key={name}>
          <Box x={18} y={y} w={110} h={23} r={5} fill={DIM} />
          <Text x={24} y={y + 14} size={7.4} bold>{name}</Text>
          <Show at={at} from={1} wait={i + 2}>
            <Act on={{ 1: pop(flown[i] + 0.5) }}>
              <Text x={73} y={y + 14} size={7.4} middle fill={at === 1 ? PALE : GREY} bold={at === 1}>{last}</Text>
            </Act>
          </Show>
          <Box x={98} y={y + 5} w={24} h={13} r={3} fill={DEEP} line={SOFT} />
          <Act on={{ 0: during(asked[i] - 0.05, asked[i] + 0.75) }} hidden>
            <Box x={97} y={y + 4} w={26} h={15} r={4} fill="#26355F" line={AMBER} />
          </Act>
          <Show at={at} wait={i * 3 + 2}>
            <Act on={{ 0: pop(asked[i] + 0.25) }}>
              <Text x={110} y={y + 14} size={7.4} bold middle fill={AMBER}>{ask}</Text>
            </Act>
          </Show>
        </g>
      );
    })}
    <Act on={{ 0: press(5.2), 2: press(1.4) }}>
      <Button x={18} y={166} w={110} h={17} on>
        {at > 2 ? "Enviado" : "Enviar pedido"}
      </Button>
      <Act on={{ 0: during(5.4, 6.55) }} hidden>
        <Button x={18} y={166} w={110} h={17} on>Enviado</Button>
        <Check x={49} y={174.5} fill={DEEP} />
      </Act>
    </Act>

    {[
      { text: "Sem conexão", from: 2.3, to: 4.3 },
      { text: "Conexão de volta", from: 4.35, to: 5.7 },
    ].map(({ text, from, to }) => (
      <Act key={text} on={{ 2: during(from, to) }} hidden>
        <Box x={36} y={121} w={74} h={14} r={7} fill={AMBER} />
        <Text x={73} y={130.4} size={6.6} bold middle fill={DEEP}>{text}</Text>
      </Act>
    ))}
    <Show at={at} from={2} to={2} wait={2}>
      <Act on={{ 2: [[0.05, { y: 0 }], [0.35, { o: 0, y: 16 }], [2.9, {}], [3.35, { o: 1, y: 0 }]] }}>
        <Box x={18} y={139} w={110} h={44} r={6} fill="#1D2A49" line={AMBER} />
        <Act on={{ 2: trace(3.5) }}>
          <path d="M26 152l2.4 2.4 4.4-5" pathLength={1} fill="none" stroke={AMBER} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
        </Act>
        <Text x={38} y={154.5} size={7.4} bold>Rascunho salvo</Text>
        <Text x={26} y={166} size={6.2} fill={GREY}>Loja 12, 4 de 9 produtos</Text>
        <Act on={{ 2: press(5.35) }}>
          <Text x={26} y={176.5} size={6.4} bold fill={AMBER}>Continuar o pedido</Text>
        </Act>
      </Act>
    </Show>

    <path className="wire" data-on={at === 3 || undefined} d="M136 100H148" stroke={AMBER} strokeWidth={1.6} strokeDasharray="3 2.5" />
    <g className="aside" data-on={at === 3 || undefined}>
      <Box x={150} y={18} w={160} h={164} r={7} fill={DEEP} line={LINE} />
      <path d="M150 34H310" stroke={SOFT} />
      {[157, 163, 169].map((x) => (
        <circle key={x} cx={x} cy={26} r={1.7} fill={SOFT} />
      ))}
      <Text x={178} y={28.5} size={6.6} fill={GREY}>Pedidos de hoje</Text>
      <Show at={at} from={3}>
        <Act on={{ 3: enter(1.15, { x: -14 }) }}>
          <Box x={156} y={39} w={148} h={15} r={4} fill="#26355F" line={AMBER} />
          <Text x={162} y={49} size={7} bold>Loja 12</Text>
          <Text x={204} y={49} size={6} fill={GREY}>9 itens</Text>
        </Act>
      </Show>
      <Show at={at} from={3} wait={2}>
        <Act on={{ 3: during(1.5, 4.6) }} hidden>
          <Text x={298} y={49} size={6.2} end fill={GREY}>Aguardando</Text>
        </Act>
        <Act on={{ 3: pop(4.75) }}>
          <Text x={298} y={49} size={6.2} bold end fill={AMBER}>{at === 3 ? "Aprovado" : ""}</Text>
        </Act>
      </Show>
      {others.map(({ shop, count, y }) => (
        <g key={shop}>
          <Text x={162} y={y + 6} size={7}>{shop}</Text>
          <Text x={204} y={y + 6} size={6} fill={GREY}>{count}</Text>
          <Text x={298} y={y + 6} size={6.2} end fill={GREY}>Entregue</Text>
          <path d={`M160 ${y - 5}H300`} stroke={DIM} />
        </g>
      ))}
      <Act on={{ 3: enter(1.35, { y: 6 }) }}>
      <Text x={160} y={67} size={6} fill={GREY}>Quantidades da Loja 12</Text>
      {[
        ["Trem", "24"],
        ["Urso", "10"],
      ].map(([name, count], i) => (
        <g key={name}>
          <Box x={156} y={72 + i * 20} w={148} h={16} r={4} fill={DIM} />
          <Act on={{ 3: during(2 + i, 2.75 + i) }} hidden>
            <Box x={156} y={72 + i * 20} w={148} h={16} r={4} fill="#26355F" line={AMBER} />
          </Act>
          <Text x={162} y={82.5 + i * 20} size={7}>{name}</Text>
          <Text x={284} y={82.5 + i * 20} size={7} bold end>{count}</Text>
          <Show at={at} from={3} wait={4 + i * 2}>
            <Act on={{ 3: pop(2.3 + i) }}>
              <Check x={290} y={80 + i * 20} />
            </Act>
          </Show>
        </g>
      ))}
      </Act>
      <Act on={{ 3: press(4.55) }}>
        <Button x={226} y={116} w={78} h={17} on={at === 3}>Aprovar</Button>
      </Act>
      <Show at={at} from={3} wait={7}>
        <Act on={{ 3: enter(3.6, { y: 0 }) }}>
          <Text x={160} y={127} size={6} fill={GREY}>9 itens conferidos</Text>
        </Act>
      </Show>
    </g>
    <Act on={{ 3: [[0.4, { o: 0, x: 0, y: 0 }], [0.55, { o: 1 }], [1.15, { x: 56, y: -54 }], [1.3, { o: 0 }]] }} hidden>
      <Box x={92} y={92} w={24} h={16} r={3} fill={AMBER} />
      <path d="M93 94l11 7.5 11-7.5" fill="none" stroke={DEEP} strokeWidth={1.3} strokeLinejoin="round" />
    </Act>

    <Focus at={at} step={0} x={92} y={39} w={36} h={120} />
    <Focus at={at} step={1} x={58} y={39} w={30} h={120} />
    {/* The last order, and its numbers on their way to the new one. */}
    <Show at={at} from={1} to={1}>
      <Act on={{ 1: [[0.3, { o: 0, x: 40 }], [0.5, {}], [0.95, { o: 1, x: 0 }], [5.9, {}]] }}>
        <Box x={150} y={33} w={104} h={126} r={7} fill="#1D2A49" line={LINE} />
        <circle cx={161} cy={44} r={4.6} fill="none" stroke={AMBER} strokeWidth={1.3} />
        <path d="M161 41.4v2.8l2 1.3" fill="none" stroke={AMBER} strokeWidth={1.2} strokeLinecap="round" />
        <Text x={170} y={46.5} size={6.8} bold>Pedido de 17/11</Text>
        {items.map(({ name, last }, i) => (
          <g key={name}>
            <Text x={158} y={65 + i * 27} size={7.4} bold fill={AMBER}>{last}</Text>
            <Text x={174} y={65 + i * 27} size={7} fill={GREY}>{name}</Text>
          </g>
        ))}
      </Act>
    </Show>
    {items.map(({ name, last }, i) => (
      <Act key={name} hidden on={{ 1: [[flown[i], { o: 0, x: 0 }], [flown[i] + 0.1, { o: 1 }], [flown[i] + 0.55, { x: -89 }], [flown[i] + 0.65, { o: 0 }]] }}>
        <Box x={151} y={55 + i * 27} w={22} h={14} r={4} fill={AMBER} />
        <Text x={162} y={65 + i * 27} size={7.4} bold middle fill={DEEP}>{last}</Text>
      </Act>
    ))}

    <Hand finger step={0} stops={[...asked.map((time, i): [number, number, number, number] => [time, 120, 71 + i * 27, time + 0.55]), [5.1, 92, 176, 5.7]]} />
    <Hand finger step={2} stops={[[1.3, 92, 176, 2], [5.25, 66, 175, 5.55]]} />
    <Hand step={3} stops={[[2.15, 291, 81, 2.7], [3.15, 291, 101, 3.8], [4.45, 268, 126, 5.1]]} />
  </>
);
