import { Act, Count, during, enter, type Frame, grow, Hand, pop, shake, trace, Typed, until } from "./play";
import { AMBER, Box, Button, Check, DEEP, DIM, GREY, LINE, Lock, NAVY, PALE, type Sheet, Show, SOFT, Text, Turn } from "./sheet";

/** Where an update goes through before anyone uses it. */
const stages = ["Desenvolvimento", "Testes", "No ar"];

const changes = ["Filtro por período nos relatórios", "Rascunho no pedido", "Permissões por cargo"];

/** The robot is one of them. */
const kinds = [
  { name: "Cálculos", what: "Totais, preços e saldos" },
  { name: "Telas", what: "Celular e computador" },
  { name: "Segurança", what: "Login e permissões" },
  { name: "Uso", what: "Um robô usa o sistema" },
];
const starts = [0.6, 2, 3.4, 4.8];
const TAKES = 1.15;

/** What the robot does, and when each part is done. */
const tasks: [string, number][] = [
  ["Entrar", 2.45],
  ["Fazer pedido", 4.1],
  ["Aprovar", 5.25],
  ["Ver o estoque", 7.2],
];

/** When the update gets through to the people who use it. */
const LIVE = 3.1;

const Update = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x - 7} ${y - 7})`}>
    <Box x={0} y={0} w={14} h={14} r={3} fill={AMBER} />
    <path d="M7 10.6V4m-2.8 2.6L7 3.8l2.8 2.8" fill="none" stroke={NAVY} strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

export const Tests = ({ at }: Sheet) => {
  const live = at === 3;
  return (
    <>
      {stages.map((stage, i) => {
        const x = 10 + i * 106;
        const now = i === (live ? 2 : 1);
        return (
          <g key={stage}>
            {i > 0 && (
              <path className="wire" data-on={(i === 2 ? live : !live) || undefined} d={`M${x - 17} 25H${x - 1}`} stroke={i === 1 || live ? AMBER : SOFT} strokeWidth={1.6} strokeDasharray="3 2.5" />
            )}
            <Act on={{ ...(i === 1 && { 0: [[2.9, { s: 1 }], [3.1, { s: 1.06 }], [3.35, { s: 1 }]] }), ...(i === 2 && { 3: [[LIVE, { s: 1 }], [LIVE + 0.2, { s: 1.08 }], [LIVE + 0.5, { s: 1 }]] }) }}>
              <Box x={x} y={10} w={88} h={30} r={6} fill={now ? "#26355F" : DEEP} line={now ? AMBER : SOFT} />
              <Text x={x + (i ? 44 : 36)} y={27.5} size={7.2} bold middle fill={now ? PALE : GREY}>{stage}</Text>
              {i === 0 && <Check x={x + 74} y={25} />}
              {i === 1 && <Show at={at} from={3} wait={2}><Act on={{ 3: pop(2.2) }}><Check x={x + 74} y={25} /></Act></Show>}
              {i === 2 && (
                <Turn
                  at={at}
                  when={3}
                  wait={6}
                  before={<Act on={{ 0: shake(4, 4.9) }}><Lock x={x + 73} y={23} /></Act>}
                  after={
                    <>
                      <Act on={{ 3: pop(LIVE + 0.1) }}><Check x={x + 74} y={25} /></Act>
                      <Act hidden on={{ 3: until(LIVE) }}><Lock x={x + 73} y={23} /></Act>
                    </>
                  }
                />
              )}
            </Act>
          </g>
        );
      })}
      {/* It gets to the tests, tries the way out and has to wait. */}
      <Act hidden on={{ 0: [[2.2, { o: 0, x: 0 }], [2.35, { o: 1 }], [2.95, { x: 18 }], [3.1, { o: 0 }], [3.5, { x: 106 }], [3.65, { o: 1 }], [3.95, { x: 113 }], [4.3, { x: 106 }], [4.6, {}], [4.85, { x: 113 }], [5.2, { x: 106 }], [5.5, { o: 0 }]] }}>
        <Update x={98} y={25} />
      </Act>
      <Act hidden on={{ 3: [[2.3, { o: 0, x: 0 }], [2.45, { o: 1 }], [LIVE, { x: 18 }], [LIVE + 0.15, { o: 0 }]] }}>
        <Update x={204} y={25} />
      </Act>

      <Show at={at} to={0}>
        <Box x={10} y={50} w={200} h={142} r={7} fill={DEEP} line={SOFT} />
        <Text x={20} y={68} size={8.4} bold>Nova atualização</Text>
        <Box x={220} y={50} w={90} h={142} r={7} fill={DEEP} line={SOFT} />
        <Act on={{ 0: shake(4, 4.9) }}>
          <g transform="translate(254 98) scale(3)">
            <Lock x={0} y={0} />
          </g>
        </Act>
        <Text x={265} y={136} size={7} middle fill={GREY}>Ainda não</Text>
        <Text x={265} y={146} size={7} middle fill={GREY}>publicada</Text>
      </Show>
      {changes.map((change, i) => (
        <Show key={change} at={at} to={0} wait={i * 2 + 2}>
          <Act on={{ 0: enter(0.6 + i * 0.45, { x: -16 }) }}>
            <Box x={20} y={77 + i * 24} w={180} h={20} r={4} fill={DIM} />
            <Text x={28} y={89.5 + i * 24} size={7}>{change}</Text>
            <Act on={{ 0: pop(0.95 + i * 0.45) }}><Check x={186} y={87 + i * 24} /></Act>
          </Act>
        </Show>
      ))}
      <Show at={at} to={0} wait={9}>
        <Act on={{ 0: pop(3, 1.05) }}>
          <Box x={20} y={156} w={118} h={22} r={5} fill="rgb(245 158 11 / 0.16)" line={AMBER} />
          <Text x={72} y={169.6} size={7} bold middle fill={AMBER}>Aguardando os testes</Text>
          {[0, 1, 2].map((i) => (
            <Act key={i} on={{ 0: [3.4, 4.3, 5.2].flatMap((beat): Frame[] => [[beat + i * 0.14, { y: 0 }], [beat + i * 0.14 + 0.16, { y: -3 }], [beat + i * 0.14 + 0.36, { y: 0 }]]) }}>
              <circle cx={118 + i * 5} cy={168} r={1.5} fill={AMBER} />
            </Act>
          ))}
        </Act>
      </Show>

      {kinds.map(({ name, what }, i) => {
        const y = 50 + i * 33;
        const robot = i === 3;
        return (
          <g key={name}>
            <Show at={at} from={1} to={1} wait={i * 2}>
              <Box x={10} y={y} w={200} h={27} r={5} fill={robot ? "#26355F" : DEEP} line={robot ? AMBER : SOFT} />
              <Act hidden on={{ 1: during(starts[i], robot ? 6.7 : starts[i] + TAKES + 0.25) }}>
                <Box x={10} y={y} w={200} h={27} r={5} fill="#26355F" line={AMBER} />
              </Act>
              <Text x={20} y={y + 15} size={7.6} bold>{name}</Text>
              <Text x={74} y={y + 15} size={6.8} fill={GREY}>{what}</Text>
              <Box x={20} y={y + 20.5} w={164} h={2.4} r={1.2} fill={DIM} />
              <Act from="left" on={{ 1: robot ? [[0.3, { s: [0, 1] }], [starts[3], {}], [6.6, { s: [1, 1] }]] : grow(starts[i], 0, TAKES) }}>
                <Box x={20} y={y + 20.5} w={robot ? 96 : 164} h={2.4} r={1.2} fill={AMBER} />
              </Act>
            </Show>
            {!robot && <Show at={at} from={1} to={1} wait={i * 2 + 4}><Act on={{ 1: pop(starts[i] + TAKES) }}><Check x={194} y={y + 13.5} /></Act></Show>}
            {robot && (
              <Show at={at} from={1} to={1} wait={9}>
                {[0, 1, 2].map((dot) => (
                  <Act key={dot} on={{ 1: [5, 5.7].flatMap((beat): Frame[] => [[beat + dot * 0.12, { y: 0 }], [beat + dot * 0.12 + 0.14, { y: -3 }], [beat + dot * 0.12 + 0.32, { y: 0 }]]) }}>
                    <circle cx={191 + dot * 5} cy={y + 14} r={1.5} fill={AMBER} />
                  </Act>
                ))}
              </Show>
            )}
          </g>
        );
      })}
      <Show at={at} from={1} to={1} wait={9}>
        <Box x={220} y={50} w={90} h={126} r={7} fill={DEEP} line={SOFT} />
        <Text x={265} y={74} size={7} middle fill={GREY}>Atualização</Text>
        {[0, 1, 2].map((ready) => (
          <Act key={ready} hidden on={{ 1: during(ready ? starts[ready - 1] + TAKES : 0.2, starts[ready] + TAKES - 0.1) }}>
            <Text x={265} y={112} size={20} bold middle fill={AMBER}>{ready} de 4</Text>
          </Act>
        ))}
        <Act on={{ 1: [[0.06, { o: 1, s: 1 }], [0.2, { o: 0, s: 0.7 }], [starts[2] + TAKES, {}], [starts[2] + TAKES + 0.2, { o: 1, s: 1.15 }], [starts[2] + TAKES + 0.4, { s: 1 }]] }}>
          <Text x={265} y={112} size={20} bold middle fill={AMBER}>3 de 4</Text>
        </Act>
        <Text x={265} y={130} size={7} middle>testes prontos</Text>
      </Show>

      <Show at={at} from={2} to={2}>
        <Box x={10} y={50} w={200} h={142} r={7} fill={DEEP} line={LINE} />
        <Act on={{ 2: enter(2.6, { y: 0 }) }}>
          <Text x={22} y={84} size={8} bold>Pedido 0457</Text>
          <Box x={20} y={91} w={180} h={18} r={4} fill={DIM} />
          <Text x={28} y={102.5} size={7}>Trem</Text>
          <Box x={118} y={93.5} w={28} h={13} r={3} fill={DEEP} line={SOFT} />
        </Act>
        <Act hidden on={{ 2: during(3.3, 4.2) }}>
          <Box x={118} y={93.5} w={28} h={13} r={3} line={AMBER} />
        </Act>
        <Typed step={2} from={3.6} text="24" every={0.3}>
          {(text) => <Text x={124} y={102.5} size={7} bold>{text}</Text>}
        </Typed>
      </Show>
      <Show at={at} from={2} to={2} wait={4}>
        <Act hidden on={{ 2: [[2.7, { o: 0, s: 1 }], [2.9, { o: 1 }], [4.95, { s: 1 }], [5.07, { s: 0.88 }], [5.15, { o: 0 }]] }}>
          <Box x={152} y={93.5} w={44} h={13} r={4} fill={SOFT} line={LINE} />
          <Text x={174} y={102.5} size={6.4} bold middle>Aprovar</Text>
        </Act>
        <Act on={{ 2: pop(5.1) }}>
          <Box x={152} y={93.5} w={44} h={13} r={4} fill={AMBER} />
          <Text x={174} y={102.5} size={6.4} bold middle fill={NAVY}>Aprovado</Text>
        </Act>
      </Show>
      <Show at={at} from={2} to={2} wait={7}>
        <Act on={{ 2: enter(5.5, { y: 12 }) }}>
          <Box x={20} y={118} w={180} h={62} r={6} fill="#1D2A49" line={AMBER} />
          <Text x={30} y={132} size={6.4} fill={GREY}>Estoque de Trem</Text>
          <Text x={30} y={149} size={10} bold>30</Text>
          <Act from="left" on={{ 2: grow(5.9, 0, 0.35) }}>
            <path d="M50 145.5h16m-4-3.5l4 3.5-4 3.5" fill="none" stroke={AMBER} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
          </Act>
          <Count step={2} from={6.15} values={[30, 26, 21, 16, 11, 6]} every={0.12}>
            {(value) => <Text x={74} y={149} size={10} bold fill={AMBER}>{value}</Text>}
          </Count>
          <Box x={104} y={142} w={84} h={7} r={3} fill={DIM} />
          <Act from="left" on={{ 2: grow(6.15, 5, 0.65) }}>
            <g transform="translate(104 142) scale(0.2 1)">
              <Box x={0} y={0} w={75} h={7} r={3} fill={AMBER} />
            </g>
          </Act>
          <Act on={{ 2: enter(7, { x: -6 }) }}>
            <Check x={30} y={167} />
            <Text x={42} y={169.5} size={6.8}>Resultado esperado: 6</Text>
          </Act>
        </Act>
      </Show>
      <Act hidden on={{ 2: [[0.1, { o: 0 }], [0.3, { o: 1 }], [2.4, {}], [2.6, { o: 0 }]] }}>
        <Box x={42} y={76} w={136} h={104} r={7} fill="#1D2A49" line={SOFT} />
        <Text x={110} y={92} size={8} bold middle>Entrar no sistema</Text>
        {[100, 121].map((y, i) => (
          <g key={y}>
            <Box x={54} y={y} w={112} h={15} r={4} fill={DIM} line={SOFT} />
            <Act hidden on={{ 2: during(i ? 1.35 : 0.4, i ? 2 : 1.35) }}>
              <Box x={54} y={y} w={112} h={15} r={4} line={AMBER} />
            </Act>
          </g>
        ))}
      </Act>
      {Array.from("robo.teste", (_, i) => (
        <Act key={i} hidden on={{ 2: [[0.5 + i * 0.08, { o: 0 }], [0.501 + i * 0.08, { o: 1 }], [i === 9 ? 2.4 : 0.58 + i * 0.08, {}], [i === 9 ? 2.55 : 0.581 + i * 0.08, { o: 0 }]] }}>
          <Text x={61} y={110} size={7}>{"robo.teste".slice(0, i + 1)}</Text>
        </Act>
      ))}
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Act key={i} hidden on={{ 2: during(1.4 + i * 0.09, 2.4) }}>
          <circle cx={64 + i * 6} cy={128.5} r={1.7} fill={PALE} />
        </Act>
      ))}
      <Act hidden on={{ 2: [[0.2, { o: 0, s: 1 }], [0.35, { o: 1 }], [2.15, { s: 1 }], [2.27, { s: 0.88 }], [2.42, { s: 1 }], [2.55, { o: 0 }]] }}>
        <Button x={54} y={148} w={112} h={18} on>Entrar</Button>
      </Act>
      <Show at={at} from={2} to={2}>
        <path d="M10 68H210" stroke={SOFT} />
        {[18, 24, 30].map((x) => (
          <circle key={x} cx={x} cy={59} r={1.8} fill={SOFT} />
        ))}
        <Box x={40} y={54} w={100} h={10} r={5} fill={DIM} />
        <Text x={47} y={61.3} size={6} fill={GREY}>sistema de teste</Text>
        <Act on={{ 2: [1.4, 3.2, 5, 6.8].flatMap((beat): Frame[] => [[beat, { s: 1 }], [beat + 0.3, { s: 1.07 }], [beat + 0.6, { s: 1 }]]) }}>
          <Box x={152} y={53} w={52} h={12} r={6} fill={AMBER} />
          <Text x={178} y={61.3} size={6} bold middle fill={NAVY}>Robô usando</Text>
        </Act>
      </Show>
      {tasks.map(([task, done], i) => {
        const starts = i ? tasks[i - 1][1] + 0.1 : 0.35;
        return (
          <g key={task}>
            <Show at={at} from={2} to={2} wait={i}>
              <Box x={220} y={50 + i * 33} w={90} h={27} r={5} fill={DEEP} line={LINE} />
              <Act hidden on={{ 2: during(starts, done + 0.1) }}>
                <Box x={220} y={50 + i * 33} w={90} h={27} r={5} fill="#26355F" line={AMBER} />
              </Act>
              <Text x={240} y={66 + i * 33} size={7}>{task}</Text>
            </Show>
            <Show at={at} from={2} to={2} wait={i * 2 + 3}><Act on={{ 2: pop(done) }}><Check x={227} y={63.5 + i * 33} /></Act></Show>
          </g>
        );
      })}
      <Hand step={2} stops={[[0.45, 150, 108, 1.1], [1.4, 150, 129, 1.8], [2.15, 132, 157, 2.7], [3.35, 138, 101, 4.4], [4.95, 184, 101, 5.6]]} />

      <Show at={at} from={3} wait={1}>
        <Box x={10} y={50} w={300} h={142} r={7} fill={DEEP} line={AMBER} />
        <Act hidden on={{ 3: [[LIVE + 0.7, { o: 0, s: 1 }], [LIVE + 0.8, { o: 0.9 }], [LIVE + 1.7, { o: 0, s: 1.9 }], [LIVE + 1.75, { s: 1 }], [LIVE + 1.9, { o: 0.9 }], [LIVE + 2.8, { o: 0, s: 1.9 }]] }}>
          <circle cx={160} cy={88} r={20} fill="none" stroke={AMBER} strokeWidth={1.4} />
        </Act>
        <Act on={{ 3: trace(LIVE + 0.2, 0.55) }}>
          <circle cx={160} cy={88} r={20} pathLength={1} fill="none" stroke={AMBER} strokeWidth={2} transform="rotate(-90 160 88)" />
        </Act>
        <Act on={{ 3: trace(LIVE + 0.65, 0.35) }}>
          <path d="M151 88l6.8 6.8 11.8-13.6" pathLength={1} fill="none" stroke={AMBER} strokeWidth={3.6} strokeLinecap="round" strokeLinejoin="round" />
        </Act>
        <Act hidden on={{ 3: during(0.35, LIVE) }}>
          <Text x={160} y={92} size={9.4} bold middle fill={GREY}>Conferindo os testes</Text>
        </Act>
        <Act on={{ 3: enter(LIVE + 0.7, { y: 6 }) }}>
          <Text x={160} y={128} size={9.4} bold middle>Atualização no ar</Text>
        </Act>
      </Show>
      {kinds.map(({ name }, i) => (
        <Show key={name} at={at} from={3} wait={i + 4}>
          <Box x={50 + i * 56} y={146} w={52} h={20} r={5} fill={DIM} />
          <Act hidden on={{ 3: during(0.6 + i * 0.4, 1.1 + i * 0.4) }}>
            <Box x={50 + i * 56} y={146} w={52} h={20} r={5} fill="#26355F" line={AMBER} />
          </Act>
          {/* The first three were ready before: only the robot was still at it. */}
          <Act on={{ ...(i === 3 && { 3: pop(2) }) }}><Check x={54 + i * 56} y={156} /></Act>
          <Text x={64 + i * 56} y={158.4} size={6.2}>{name}</Text>
        </Show>
      ))}
    </>
  );
};
