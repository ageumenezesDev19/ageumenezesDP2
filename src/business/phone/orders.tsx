import { Do } from "../art/pen";
import { during, enter, type Frame, Hand, pop, press, trace } from "../play";
import { AMBER, Box, DEEP, DIM, GREY, LINE, PALE, SOFT, Text } from "../sheet";
import { Key, LIT, RAISED, Tick, Window } from "./kit";

const items = [
  { name: "Bola", last: 18, ask: 18 },
  { name: "Trem", last: 20, ask: 24 },
  { name: "Urso", last: 12, ask: 10 },
  { name: "Pião", last: 15, ask: 16 },
];
const row = (i: number) => 49 + i * 28;

/** The phone the order is made on. `asks` says what each quantity does. */
const Device = ({ asks }: { asks: (i: number) => Frame[] }) => (
  <>
    <Box x={38} y={4} w={164} h={192} r={18} fill={DEEP} line={PALE} />
    <Box x={104} y={9} w={32} h={3.4} r={1.7} fill={SOFT} />
    <Text x={52} y={31} size={13} bold>Loja 12</Text>
    <Text x={188} y={30} size={9} end fill={GREY}>Novo pedido</Text>
    <Text x={52} y={44} size={8.6} fill={GREY}>Produto</Text>
    <Text x={169} y={44} size={8.6} middle fill={GREY}>Quantidade</Text>
    {items.map(({ name, ask }, i) => (
      <g key={name}>
        <Box x={46} y={row(i)} w={148} h={24} r={6} fill={DIM} />
        <Text x={56} y={row(i) + 16} size={11.5} bold>{name}</Text>
        <Box x={151} y={row(i) + 3} w={36} h={18} r={4} fill={DEEP} line={SOFT} />
        <Do frames={asks(i)}>
          <Text x={169} y={row(i) + 16.2} size={11.5} bold middle fill={AMBER}>{ask}</Text>
        </Do>
      </g>
    ))}
  </>
);

const asked = [0.7, 1.6, 2.5, 3.4];

/** A finger goes from product to product and sends the order. */
const Register = () => (
  <>
    <Device asks={(i) => pop(asked[i] + 0.25)} />
    {items.map(({ name }, i) => (
      <Do key={name} frames={during(asked[i] - 0.05, asked[i] + 0.7)} hidden>
        <Box x={150} y={row(i) + 2} w={38} h={20} r={5} line={AMBER} />
      </Do>
    ))}
    <Do frames={press(4.55)}>
      <Key x={46} y={165} w={148} on>Enviar pedido</Key>
      <Do frames={during(4.75, 6)} hidden>
        <Key x={46} y={165} w={148} on>Enviado</Key>
        <Tick x={88} y={177} fill={DEEP} />
      </Do>
    </Do>
    <Hand finger step={0} stops={[...asked.map((time, i): [number, number, number, number] => [time, 178, row(i) + 14, time + 0.5]), [4.45, 132, 178, 5]]} />
  </>
);

const flown = [1, 1.8, 2.6, 3.4];
const line = (i: number) => 56 + i * 34;

/** The new order is already filled in. What arrives is the last one, number by number, to be seen beside it. */
const History = () => (
  <>
    <Do frames={enter(0.6, { x: -20 })}>
      <Box x={6} y={6} w={104} h={188} r={10} fill={RAISED} line={LINE} />
      <circle cx={21} cy={23} r={6.4} fill="none" stroke={AMBER} strokeWidth={1.6} />
      <path d="M21 19.4v3.9l2.8 1.7" fill="none" stroke={AMBER} strokeWidth={1.5} strokeLinecap="round" />
      <Text x={33} y={24} size={11} bold>Anterior</Text>
      <Text x={33} y={36} size={8.6} fill={GREY}>17 de nov.</Text>
      {items.map(({ name, last }, i) => (
        <g key={name}>
          <Text x={16} y={line(i) + 19} size={11}>{name}</Text>
          <Text x={99} y={line(i) + 19} size={12.5} bold end fill={AMBER}>{last}</Text>
          {i > 0 && <path d={`M14 ${line(i) - 2}H102`} stroke={SOFT} />}
        </g>
      ))}
    </Do>
    <Box x={118} y={6} w={116} h={188} r={10} fill={DEEP} line={PALE} />
    <Text x={128} y={24} size={11} bold>Novo pedido</Text>
    <Text x={147} y={44} size={8.6} middle fill={GREY}>Anterior</Text>
    <Text x={203} y={44} size={8.6} middle fill={GREY}>Agora</Text>
    {items.map(({ name, last, ask }, i) => (
      <g key={name}>
        <Box x={124} y={line(i)} w={104} h={29} r={6} fill={DIM} />
        <Do frames={during(flown[i] + 0.55, flown[i] + 1.25)} hidden>
          <Box x={124} y={line(i)} w={104} h={29} r={6} fill={LIT} line={AMBER} />
        </Do>
        <Do frames={pop(flown[i] + 0.5)}>
          <Text x={147} y={line(i) + 19} size={12} middle>{last}</Text>
        </Do>
        <Box x={182} y={line(i) + 5} w={40} h={19} r={4} fill={DEEP} line={SOFT} />
        <Text x={202} y={line(i) + 19} size={12} bold middle fill={AMBER}>{ask}</Text>
      </g>
    ))}
    {items.map(({ name, last }, i) => (
      <Do key={name} hidden frames={[[flown[i], { o: 0, x: 0 }], [flown[i] + 0.1, { o: 1 }], [flown[i] + 0.5, { x: 56 }], [flown[i] + 0.6, { o: 0 }]]}>
        <Box x={77} y={line(i) + 5} w={28} h={19} r={5} fill={AMBER} />
        <Text x={91} y={line(i) + 19} size={12} bold middle fill={DEEP}>{last}</Text>
      </Do>
    ))}
  </>
);

/** It is sent, the connection goes, and the order is still there to go on with. */
const Draft = () => (
  <>
    <Device asks={() => []} />
    <Do frames={press(1)}>
      <Key x={46} y={165} w={148} on>Enviar pedido</Key>
    </Do>
    <Do frames={[[0.05, { y: 0 }], [0.3, { o: 0, y: 30 }], [2.5, {}], [2.95, { o: 1, y: 0 }]]}>
      <Box x={46} y={108} w={148} h={81} r={9} fill={RAISED} line={AMBER} />
      <Do frames={trace(3.05)}>
        <path d="M57 125.5l3.8 3.8 7-8" pathLength={1} fill="none" stroke={AMBER} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
      </Do>
      <Text x={75} y={129} size={12} bold>Rascunho salvo</Text>
      <Text x={57} y={146} size={9.6} fill={GREY}>Loja 12, 4 de 9 produtos</Text>
      <Do frames={press(5)}>
        <Key x={54} y={157} w={132} on>Continuar o pedido</Key>
      </Do>
    </Do>
    {[
      { text: "Sem conexão", from: 1.3, to: 3.7 },
      { text: "Conexão de volta", from: 3.85, to: 5.6 },
    ].map(({ text, from, to }) => (
      <Do key={text} frames={during(from, to)} hidden>
        <Box x={64} y={78} w={112} h={22} r={11} fill={AMBER} />
        <Text x={120} y={92.6} size={10.4} bold middle fill={DEEP}>{text}</Text>
      </Do>
    ))}
    <Hand finger step={0} stops={[[0.9, 140, 179, 1.5], [4.9, 140, 171, 5.4]]} />
  </>
);

const sent = [
  ["Bola", "18"],
  ["Trem", "24"],
  ["Urso", "10"],
];

/** Who approves goes through the quantities one by one. */
const Approve = () => (
  <Window title="Pedidos de hoje">
    <Do frames={enter(0.6, { x: -16 })}>
      <Box x={15} y={34} w={210} h={28} r={7} fill={LIT} line={AMBER} />
      <Text x={25} y={52} size={12} bold>Loja 12</Text>
      <Text x={76} y={51.6} size={9.6} fill={GREY}>9 itens</Text>
      <Do frames={during(0.9, 4.5)} hidden>
        <Text x={216} y={51.8} size={10} end fill={GREY}>Aguardando</Text>
      </Do>
      <Do frames={pop(4.65)}>
        <Text x={216} y={51.8} size={10.4} bold end fill={AMBER}>Aprovado</Text>
      </Do>
    </Do>
    {sent.map(([name, count], i) => (
      <Do key={name} frames={enter(0.9 + i * 0.12)}>
        <Box x={15} y={68 + i * 29} w={210} h={25} r={6} fill={DIM} />
        <Do frames={during(1.4 + i * 0.9, 2.1 + i * 0.9)} hidden>
          <Box x={15} y={68 + i * 29} w={210} h={25} r={6} fill={LIT} line={AMBER} />
        </Do>
        <Text x={25} y={84.6 + i * 29} size={11.4}>{name}</Text>
        <Text x={192} y={84.6 + i * 29} size={12} bold end>{count}</Text>
        <Do frames={pop(1.7 + i * 0.9)}>
          <Tick x={210} y={80.5 + i * 29} />
        </Do>
      </Do>
    ))}
    <Do frames={press(4.4)}>
      <Key x={15} y={159} w={210} h={27} on size={11.5}>Aprovar</Key>
    </Do>
    <Hand step={0} stops={[[1.5, 208, 82, 2], [2.4, 208, 111, 2.9], [3.3, 208, 140, 3.8], [4.3, 150, 172, 5]]} />
  </Window>
);

export const orders = [
  { Scene: Register, span: 6.4 },
  { Scene: History, span: 6 },
  { Scene: Draft, span: 6.2 },
  { Scene: Approve, span: 6.2 },
];
