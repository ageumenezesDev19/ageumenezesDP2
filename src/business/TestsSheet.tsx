import { AMBER, Box, Button, Check, DEEP, DIM, GREY, LINE, NAVY, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

/** Task, and the step in which it is done. */
const tasks: [string, number][] = [
  ["Entrar", 0],
  ["Fazer pedido", 1],
  ["Aprovar", 1],
  ["Baixar estoque", 1],
  ["Trocar cargo", 3],
  ["Limpar tudo", 3],
];

const Pointer = ({ x, y }: { x: number; y: number }) => (
  <g className="pointer" style={{ transform: `translate(${x}px, ${y}px)` }}>
    <path d="M0 0v13l3.3-3 2.3 5 2.5-1.1-2.3-4.8 4.6-.3z" fill={PALE} stroke={NAVY} strokeLinejoin="round" />
  </g>
);

export const Tests = ({ at }: Sheet) => (
  <>
    <Box x={10} y={9} w={206} h={183} r={7} fill={DEEP} line={LINE} />
    <path d="M10 27H216" stroke={SOFT} />
    {[18, 24, 30].map((x) => (
      <circle key={x} cx={x} cy={18} r={1.8} fill={SOFT} />
    ))}
    <Box x={40} y={13} w={110} h={10} r={5} fill={DIM} />
    <Text x={47} y={20.3} size={6} fill={GREY}>sistema de teste</Text>
    <Box x={158} y={12} w={52} h={12} r={6} fill={at < 3 ? AMBER : SOFT} />
    <Text x={184} y={20.3} size={6} bold middle fill={at < 3 ? NAVY : PALE}>{at < 3 ? "Robô usando" : "Terminou"}</Text>

    <Show at={at} to={0}>
      <Box x={58} y={44} w={110} h={108} r={7} fill="#1D2A49" line={SOFT} />
      <Text x={113} y={62} size={8} bold middle>Entrar no sistema</Text>
      <Box x={68} y={72} w={90} h={15} r={4} fill={DIM} line={SOFT} />
      <Box x={68} y={93} w={90} h={15} r={4} fill={DIM} line={SOFT} />
      <Button x={68} y={121} w={90} h={18} on>Entrar</Button>
    </Show>
    <Show at={at} to={0} wait={3}>
      <Text x={75} y={82} size={7}>robo.teste</Text>
    </Show>
    <Show at={at} to={0} wait={7}>
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <circle key={i} cx={78 + i * 6} cy={100.5} r={1.7} fill={PALE} />
      ))}
    </Show>

    <Show at={at} from={1} to={1}>
      <Text x={22} y={43} size={8} bold>Pedido 0457</Text>
      <Box x={20} y={51} w={186} h={18} r={4} fill={DIM} />
      <Text x={28} y={62.5} size={7}>Trem</Text>
      <Text x={150} y={62.5} size={7} end>24</Text>
    </Show>
    <Show at={at} from={1} to={1} wait={4}>
      <Box x={158} y={53.5} w={44} h={13} r={4} fill={AMBER} />
      <Text x={180} y={62.5} size={6.4} bold middle fill={NAVY}>Aprovado</Text>
    </Show>
    <Show at={at} from={1} to={1} wait={7}>
      <Box x={20} y={86} w={186} h={62} r={6} fill="#1D2A49" line={AMBER} />
      <Text x={30} y={100} size={6.4} fill={GREY}>Estoque de Trem</Text>
      <Text x={30} y={117} size={10} bold>30</Text>
      <path d="M50 113.5h16m-4-3.5l4 3.5-4 3.5" fill="none" stroke={AMBER} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      <Text x={74} y={117} size={10} bold fill={AMBER}>6</Text>
      <Check x={30} y={135} />
      <Text x={42} y={137.5} size={6.8}>Era para dar 6, e deu 6</Text>
    </Show>

    <Show at={at} from={2} to={2}>
      <Box x={20} y={36} w={186} h={18} r={4} fill={DIM} />
      <Text x={28} y={47.5} size={7}>Trocar o cargo da Ana</Text>
      <Box x={20} y={62} w={186} h={34} r={6} fill="rgb(245 158 11 / 0.14)" line={AMBER} />
      <Text x={30} y={76} size={7.2} bold fill={AMBER}>Não era para acontecer</Text>
      <Text x={30} y={87.5} size={6.4}>O botão Salvar não respondeu</Text>
    </Show>
    <Show at={at} from={2} to={2} wait={5}>
      <Box x={36} y={106} w={170} h={74} r={6} fill="#1D2A49" line={PALE} />
      <Box x={44} y={114} w={74} h={46} r={3} fill={NAVY} line={SOFT} />
      <Box x={50} y={120} w={40} h={5} r={2} fill={SOFT} />
      <Box x={50} y={129} w={62} h={5} r={2} fill={DIM} />
      <Box x={50} y={138} w={62} h={5} r={2} fill={DIM} />
      <Box x={80} y={147} w={32} h={8} r={2} fill={AMBER} />
      <circle cx={96} cy={151} r={9} fill="none" stroke={AMBER} strokeWidth={1.5} />
      <Text x={126} y={125} size={7} bold>Foto da tela</Text>
      <Text x={126} y={135.5} size={6} fill={GREY}>erro-cargo.png</Text>
      <Text x={126} y={149} size={6.2}>Passo 5 de 6</Text>
      <Text x={44} y={172} size={6.2} fill={GREY}>Corrige, roda de novo</Text>
    </Show>

    <Show at={at} from={3} wait={1}>
      <circle cx={113} cy={78} r={22} fill="none" stroke={AMBER} strokeWidth={2} />
      <path d="M103 78l7.5 7.5 13-15" fill="none" stroke={AMBER} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />
      <Text x={113} y={120} size={9} bold middle>Tudo funcionando</Text>
      <Text x={113} y={133} size={6.8} middle fill={GREY}>Pedido e conta de teste apagados</Text>
    </Show>

    <Text x={226} y={20} size={7.6} bold>Roteiro</Text>
    {tasks.map(([task, step], i) => {
      const y = 28 + i * 27.5;
      const done = at >= step;
      const broken = at === 2 && i === 4;
      return (
        <g key={task}>
          <Box x={224} y={y} w={86} h={23} r={5} fill={DEEP} line={broken ? AMBER : done ? LINE : SOFT} />
          {done && !broken && (
            <Show at={at} from={step} wait={(i % 4) * 2 + 2}><Check x={230} y={y + 11.5} /></Show>
          )}
          {broken && <path d={`M231 ${y + 8.5}l6 6m0-6l-6 6`} stroke={AMBER} strokeWidth={1.7} strokeLinecap="round" />}
          <Text x={242} y={y + 14} size={6.8} fill={done || broken ? PALE : GREY}>{task}</Text>
        </g>
      );
    })}
    <Pointer {...[{ x: 130, y: 131 }, { x: 194, y: 65 }, { x: 170, y: 90 }, { x: 186, y: 168 }][at]} />
  </>
);
