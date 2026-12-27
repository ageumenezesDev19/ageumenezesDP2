import { Do } from "../art/pen";
import { Count, during, enter, type Frame, grow, Hand, pop, press, shake, trace, Typed } from "../play";
import { AMBER, Box, DEEP, DIM, GREY, LINE, NAVY, PALE, SOFT, Text } from "../sheet";
import { GLOW, Key, Level, LIT, RAISED, Shut, Tick } from "./kit";

const dots = (beats: number[], i: number): Frame[] => beats.flatMap((beat): Frame[] => [[beat + i * 0.14, { y: 0 }], [beat + i * 0.14 + 0.16, { y: -4 }], [beat + i * 0.14 + 0.36, { y: 0 }]]);
const top = (i: number) => 6 + i * 66;

/** It leaves the development, stops at the tests, and cannot go live before them. */
const Waiting = () => (
  <>
    {[0, 1].map((i) => (
      <path key={i} d={`M120 ${top(i) + 56}V${top(i + 1)}`} stroke={i ? SOFT : AMBER} strokeWidth={2} strokeDasharray="4 3" />
    ))}
    {[
      { name: "Desenvolvimento", what: "Nova atualização pronta" },
      { name: "Testes", what: "Aguardando os testes" },
      { name: "No ar", what: "Ainda não publicada" },
    ].map(({ name, what }, i) => (
      <Do key={name} frames={i === 1 ? [[2.1, { s: 1 }], [2.3, { s: 1.05 }], [2.55, { s: 1 }]] : []}>
        <Box x={8} y={top(i)} w={224} h={56} r={10} fill={i === 1 ? LIT : DEEP} line={i === 1 ? AMBER : SOFT} />
        <Text x={22} y={top(i) + 25} size={13} bold fill={i === 2 ? GREY : PALE}>{name}</Text>
        <Text x={22} y={top(i) + 42} size={10.4} fill={i === 1 ? AMBER : GREY}>{what}</Text>
        {i === 0 && <Do frames={pop(0.8)}><Tick x={208} y={top(0) + 28} k={2.4} /></Do>}
        {i === 1 && [0, 1, 2].map((d) => (
          <Do key={d} frames={dots([2.7, 3.6, 4.5], d)}><circle cx={199 + d * 9} cy={top(1) + 28} r={2.6} fill={AMBER} /></Do>
        ))}
        {i === 2 && <Do frames={shake(3.5, 4.4)}><Shut x={208} y={top(2) + 30} k={2.6} /></Do>}
      </Do>
    ))}
    <Do hidden frames={[[1.2, { o: 0, y: 50 }], [1.35, { o: 1 }], [2.1, { y: 78 }], [2.3, { o: 0 }], [3, { y: 122 }], [3.15, { o: 1 }], [3.5, { y: 136 }], [3.85, { y: 128 }], [4.1, {}], [4.4, { y: 136 }], [4.75, { y: 128 }], [5, { o: 0 }]]}>
      <Box x={109} y={-11} w={22} h={22} r={5} fill={AMBER} />
      <path d="M120 -5.5v11m-4.4-4.4l4.4 4.4 4.4-4.4" fill="none" stroke={NAVY} strokeWidth={2.4} strokeLinecap="round" strokeLinejoin="round" />
    </Do>
  </>
);

/** The robot is one of them. */
const kinds = [
  { name: "Cálculos", what: "Totais, preços e saldos" },
  { name: "Telas", what: "Celular e computador" },
  { name: "Segurança", what: "Login e permissões" },
  { name: "Uso", what: "Um robô usa o sistema" },
];
const starts = [0.5, 1.8, 3.1, 4.4];
const TAKES = 1.05;

/** Four kinds, one after the other. The last one is still at it. */
const Kinds = () => (
  <>
    {kinds.map(({ name, what }, i) => {
      const y = 6 + i * 48;
      const robot = i === 3;
      return (
        <g key={name}>
          <Box x={8} y={y} w={224} h={43} r={9} fill={robot ? LIT : DEEP} line={robot ? AMBER : SOFT} />
          <Do hidden frames={during(starts[i], robot ? 6.4 : starts[i] + TAKES + 0.2)}>
            <Box x={8} y={y} w={224} h={43} r={9} fill={LIT} line={AMBER} />
          </Do>
          <Text x={19} y={y + 16.5} size={12} bold>{name}</Text>
          <Text x={19} y={y + 29} size={9.8} fill={GREY}>{what}</Text>
          <Box x={19} y={y + 34.5} w={176} h={3.6} r={1.8} fill={DIM} />
          <Do from="left" frames={robot ? [[0.3, { s: [0, 1] }], [starts[3], {}], [6.3, { s: [1, 1] }]] : grow(starts[i], 0, TAKES)}>
            <Box x={19} y={y + 34.5} w={robot ? 110 : 176} h={3.6} r={1.8} fill={AMBER} />
          </Do>
          {robot ? (
            [0, 1, 2].map((d) => <Do key={d} frames={dots([4.7, 5.5], d)}><circle cx={204 + d * 8} cy={y + 21.5} r={2.3} fill={AMBER} /></Do>)
          ) : (
            <Do frames={pop(starts[i] + TAKES)}><Tick x={213} y={y + 21.5} k={2} /></Do>
          )}
        </g>
      );
    })}
  </>
);

/** What the robot does, and when each part is done. */
const tasks: [string, number][] = [
  ["Entrar", 2.3],
  ["Pedido", 3.9],
  ["Aprovar", 5],
  ["Estoque", 6.9],
];

/** It goes in, orders, approves and checks the shelf, like a person would. */
const Robot = () => (
  <>
    <Box x={8} y={6} w={224} h={154} r={10} fill={DEEP} line={LINE} />
    <path d="M8 29H232" stroke={SOFT} />
    <Text x={18} y={21.4} size={9.6} fill={GREY}>Sistema de teste</Text>
    <Do frames={[1.2, 3.2, 5.2].flatMap((beat): Frame[] => [[beat, { s: 1 }], [beat + 0.3, { s: 1.06 }], [beat + 0.6, { s: 1 }]])}>
      <Box x={148} y={9.5} w={78} h={16} r={8} fill={AMBER} />
      <Text x={187} y={20.8} size={9.4} bold middle fill={NAVY}>Robô usando</Text>
    </Do>

    <Do frames={enter(2.5, { y: 0 })}>
      <Text x={18} y={46} size={11.6} bold>Pedido 0457</Text>
      <Box x={15} y={53} w={210} h={27} r={6} fill={DIM} />
      <Text x={25} y={70.6} size={11.4}>Trem</Text>
      <Box x={100} y={57} w={38} h={19} r={4} fill={DEEP} line={SOFT} />
    </Do>
    <Do hidden frames={during(3.1, 4)}><Box x={99} y={56} w={40} h={21} r={5} line={AMBER} /></Do>
    <Typed step={0} from={3.4} text="24" every={0.25}>
      {(text) => <Text x={119} y={70.8} size={11.6} bold middle fill={AMBER}>{text}</Text>}
    </Typed>
    <Do hidden frames={[[2.6, { o: 0, s: 1 }], [2.8, { o: 1 }], [4.7, { s: 1 }], [4.82, { s: 0.88 }], [4.92, { o: 0 }]]}><Key x={150} y={56} w={69} h={21} size={10.4}>Aprovar</Key></Do>
    <Do frames={pop(4.88, 1.08)}><Key x={150} y={56} w={69} h={21} size={10.4} on>Aprovado</Key></Do>

    <Do frames={enter(5.2, { y: 14 })}>
      <Box x={15} y={88} w={210} h={64} r={8} fill={RAISED} line={AMBER} />
      <Text x={26} y={104} size={9.8} fill={GREY}>Estoque de Trem</Text>
      <Text x={26} y={124} size={16} bold>30</Text>
      <Do from="left" frames={grow(5.6, 0, 0.35)}>
        <path d="M54 118.5h22m-6-5.5l6 5.5-6 5.5" fill="none" stroke={AMBER} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" />
      </Do>
      <Count step={0} from={5.85} values={[30, 26, 21, 16, 11, 6]} every={0.12}>
        {(value) => <Text x={86} y={124} size={16} bold fill={AMBER}>{value}</Text>}
      </Count>
      <Box x={118} y={113} w={96} h={10} r={4} fill={DIM} />
      <Level x={118} y={113} h={10} from={96} to={19} when={5.85} takes={0.65} />
      <Do frames={enter(6.75, { x: -8 })}>
        <Tick x={31} y={140} />
        <Text x={42} y={143.6} size={10.4}>Resultado esperado: 6</Text>
      </Do>
    </Do>

    <Do hidden frames={[[0.1, { o: 0 }], [0.3, { o: 1 }], [2.25, {}], [2.45, { o: 0 }]]}>
      <Box x={9} y={30} w={222} h={129} r={8} fill={DEEP} />
      <Text x={120} y={50} size={12.4} bold middle>Entrar no sistema</Text>
      {[60, 90].map((y, i) => (
        <g key={y}>
          <Box x={44} y={y} w={152} h={24} r={6} fill={DIM} line={SOFT} />
          <Do hidden frames={during(i ? 1.25 : 0.35, i ? 1.9 : 1.25)}><Box x={44} y={y} w={152} h={24} r={6} line={AMBER} /></Do>
        </g>
      ))}
      <Do frames={press(2)}><Key x={44} y={122} w={152} h={26} on size={11.6}>Entrar</Key></Do>
    </Do>
    {Array.from("robo.teste", (_, i) => (
      <Do key={i} hidden frames={[[0.45 + i * 0.075, { o: 0 }], [0.451 + i * 0.075, { o: 1 }], [i === 9 ? 2.25 : 0.525 + i * 0.075, {}], [i === 9 ? 2.4 : 0.526 + i * 0.075, { o: 0 }]]}>
        <Text x={54} y={76} size={11.6}>{"robo.teste".slice(0, i + 1)}</Text>
      </Do>
    ))}
    {[0, 1, 2, 3, 4, 5].map((i) => (
      <Do key={i} hidden frames={during(1.3 + i * 0.09, 2.25)}><circle cx={58 + i * 10} cy={102} r={2.8} fill={PALE} /></Do>
    ))}

    {tasks.map(([task, done], i) => {
      const x = 8 + i * 57;
      return (
        <g key={task}>
          <Box x={x} y={167} w={53} h={27} r={7} fill={DEEP} line={LINE} />
          <Do hidden frames={during(i ? tasks[i - 1][1] + 0.1 : 0.35, done + 0.1)}><Box x={x} y={167} w={53} h={27} r={7} fill={LIT} line={AMBER} /></Do>
          <Text x={x + 15} y={183.6} size={8.2} bold>{task}</Text>
          <Do frames={pop(done)}><Tick x={x + 8.4} y={180.5} k={1.1} /></Do>
        </g>
      );
    })}
    <Hand step={0} stops={[[0.4, 180, 74, 1], [1.3, 180, 104, 1.7], [1.9, 160, 136, 2.5], [3.1, 128, 68, 4.1], [4.6, 204, 68, 5.3]]} />
  </>
);

const LIVE = 2.9;

/** All four done, and only then it gets to who uses it. */
const Published = () => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={AMBER} />
    {kinds.map(({ name }, i) => {
      const [x, y] = [16 + (i % 2) * 106, 14 + Math.floor(i / 2) * 29];
      return (
        <g key={name}>
          <Box x={x} y={y} w={102} h={25} r={7} fill={DIM} />
          <Do hidden frames={during(0.45 + i * 0.5, 1 + i * 0.5)}><Box x={x} y={y} w={102} h={25} r={7} fill={LIT} line={AMBER} /></Do>
          {/* The first three were ready before: only the robot was still at it. */}
          <Do frames={i === 3 ? pop(2.25) : []}><Tick x={x + 14} y={y + 12.5} /></Do>
          <Text x={x + 27} y={y + 16.4} size={11} bold>{name}</Text>
        </g>
      );
    })}
    <Do hidden frames={[[LIVE + 0.7, { o: 0, s: 1 }], [LIVE + 0.8, { o: 0.9 }], [LIVE + 1.7, { o: 0, s: 1.6 }]]}>
      <circle cx={120} cy={118} r={33} fill="none" stroke={AMBER} strokeWidth={2} />
    </Do>
    <circle cx={120} cy={118} r={33} fill={GLOW} />
    <Do frames={trace(LIVE + 0.1, 0.55)}>
      <circle cx={120} cy={118} r={33} pathLength={1} fill="none" stroke={AMBER} strokeWidth={3} transform="rotate(-90 120 118)" />
    </Do>
    <Do frames={trace(LIVE + 0.6, 0.35)}>
      <path d="M105 118.5l11 11 19.5-22.5" pathLength={1} fill="none" stroke={AMBER} strokeWidth={5.6} strokeLinecap="round" strokeLinejoin="round" />
    </Do>
    <Do hidden frames={during(0.35, LIVE)}><Text x={120} y={176} size={12.4} bold middle fill={GREY}>Conferindo os testes</Text></Do>
    <Do frames={enter(LIVE + 0.7, { y: 7 })}><Text x={120} y={177} size={14.6} bold middle>Atualização no ar</Text></Do>
  </>
);

export const tests = [
  { Scene: Waiting, span: 5.8 },
  { Scene: Kinds, span: 6.8 },
  { Scene: Robot, span: 8.8 },
  { Scene: Published, span: 6.2 },
];
