import { Act, during, Hand, pop, press, shake, Typed, until } from "./play";
import { AMBER, Box, Button, Check, DEEP, DIM, Focus, GREY, LINE, Lock, NAVY, PALE, Person, type Sheet, Show, SOFT, Text, Turn } from "./sheet";

/** Screen, and what the seller may do there: open it, change it. */
const screens: [string, boolean, boolean][] = [
  ["Pedidos", true, true],
  ["Estoque", true, false],
  ["Relatórios", false, false],
  ["Preços", false, false],
  ["Usuários", false, false],
];

/** When she tries each of the closed screens, and when each one opens with the new role. */
const tries = [1, 2.6, 4.2];
const opened = (row: number) => 1.9 + row * 0.38;

const Role = ({ i, on }: { i: number; on: boolean }) => (
  <>
    <Box x={16} y={145 + i * 20} w={86} h={17} r={4} fill={on ? AMBER : DIM} />
    <circle cx={25} cy={153.5 + i * 20} r={3} fill="none" stroke={on ? NAVY : LINE} strokeWidth={1.2} />
    {on && <circle cx={25} cy={153.5 + i * 20} r={1.5} fill={NAVY} />}
    <Text x={33} y={156 + i * 20} size={7} bold={on} fill={on ? NAVY : PALE}>{["Vendas", "Gerência"][i]}</Text>
  </>
);

const Dash = () => <path d="M1 0.5h6" stroke={LINE} strokeWidth={1.5} strokeLinecap="round" />;

export const Access = ({ at }: Sheet) => {
  const boss = at === 3;
  return (
    <>
      <Box x={10} y={10} w={98} h={108} r={7} fill={DEEP} line={at === 0 ? AMBER : SOFT} />
      <Act on={{ 0: [[3.5, { s: 1 }], [3.75, { s: 1.16 }], [4.05, { s: 1 }]] }}>
        <Person x={59} y={28} fill={AMBER} />
      </Act>
      <Box x={18} y={45} w={82} h={15} r={4} fill={DIM} line={SOFT} />
      <Act hidden on={{ 0: during(0.45, 1.6) }}>
        <Box x={18} y={45} w={82} h={15} r={4} line={AMBER} />
      </Act>
      <Show at={at} wait={2}>
        <Typed step={0} from={0.6} text="ana.souza">
          {(text) => <Text x={24} y={55} size={7}>{text}</Text>}
        </Typed>
      </Show>
      <Box x={18} y={65} w={82} h={15} r={4} fill={DIM} line={SOFT} />
      <Act hidden on={{ 0: during(1.65, 2.7) }}>
        <Box x={18} y={65} w={82} h={15} r={4} line={AMBER} />
      </Act>
      <Show at={at} wait={6}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <Act key={i} on={{ 0: pop(1.75 + i * 0.12) }}>
            <circle cx={26 + i * 6} cy={72.5} r={1.7} fill={PALE} />
          </Act>
        ))}
      </Show>
      <Act on={{ 0: press(3.15) }}>
        <Button x={18} y={90} w={82} h={17} on={at === 0}>Entrar</Button>
      </Act>
      <Act hidden on={{ 0: during(3.4, 5.2) }}>
        <Box x={18} y={90} w={82} h={17} r={4} fill={AMBER} />
        <Check x={36} y={98.5} fill={NAVY} />
        <Text x={64} y={101} size={6.6} bold middle fill={NAVY}>Liberado</Text>
      </Act>

      <Box x={10} y={126} w={98} h={64} r={7} fill={DEEP} line={at === 1 || boss ? AMBER : SOFT} />
      <Text x={18} y={139} size={6.2} fill={GREY}>Cargo da Ana</Text>
      {[0, 1].map((i) => (
        <Act key={i} on={{ ...(!i && { 1: press(0.85) }), ...(i && { 3: press(1.4) }) }}>
          <Role i={i} on={boss === (i === 1)} />
          <Act hidden on={{ 3: until(1.5) }}>
            <Role i={i} on={!i} />
          </Act>
        </Act>
      ))}

      <Box x={118} y={10} w={192} h={180} r={7} fill={DEEP} line={LINE} />
      <Text x={128} y={25} size={8} bold>O que a Ana abre</Text>
      <Show at={at} from={1}>
        <Text x={228} y={42} size={6} middle fill={GREY}>Ver</Text>
        <Text x={278} y={42} size={6} middle fill={GREY}>Alterar</Text>
      </Show>
      <Show at={at} to={0}>
        <Act on={{ 0: [[3.4, { o: 1 }], [3.55, { o: 0 }], [5.2, {}], [5.4, { o: 1 }]] }}>
          <Lock x={210.5} y={92} />
          <Text x={214} y={114} size={7} middle fill={GREY}>Abre depois que ela entrar</Text>
        </Act>
        {["Pedidos", "Estoque"].map((name, i) => (
          <Act key={name} hidden on={{ 0: during(3.6 + i * 0.25, 5.15) }}>
            <Box x={124} y={48 + i * 27} w={180} h={23} r={5} fill={DIM} />
            <Text x={134} y={62.5 + i * 27} size={7.4} bold>{name}</Text>
            <Check x={290} y={59 + i * 27} />
          </Act>
        ))}
      </Show>
      {screens.map(([name, sees, edits], i) => {
        const y = 48 + i * 27;
        const shut = !sees;
        const tried = tries[i - 2];
        return (
          <g key={name}>
            <Turn
              at={at}
              when={3}
              wait={shut ? i : 0}
              before={
                <Show at={at} from={1} wait={i}>
                  <Box x={124} y={y} w={180} h={23} r={5} fill={shut ? "none" : DIM} line={shut ? (at === 2 ? LINE : SOFT) : undefined} dash={shut} />
                </Show>
              }
              after={<Box x={124} y={y} w={180} h={23} r={5} fill={DIM} line={shut && boss ? AMBER : undefined} />}
            />
            <Act hidden on={{ 1: during(1.25 + i * 0.7, 1.9 + i * 0.7), ...(shut && { 2: during(tried + 0.1, tried + 1) }) }}>
              <Box x={124} y={y} w={180} h={23} r={5} fill="rgb(245 158 11 / 0.16)" line={AMBER} />
            </Act>
            <Show at={at} from={1} wait={i}>
              <Text x={134} y={y + 14.5} size={7.4} bold={!shut || boss} fill={shut && !boss ? GREY : PALE}>{name}</Text>
            </Show>
            {shut && (
              <Act hidden on={{ 2: during(tried + 0.2, tried + 1.05) }}>
                <Box x={170} y={y + 5} w={42} h={13} r={6.5} fill={AMBER} />
                <Text x={191} y={y + 13.8} size={5.8} bold middle fill={NAVY}>Bloqueado</Text>
              </Act>
            )}
            {[sees, edits].map((may, k) => {
              const scene = { 1: pop(1.4 + i * 0.7 + k * 0.2) };
              return (
                <g key={k} transform={`translate(${224 + k * 50} ${y + 11})`}>
                  <Act on={scene}>
                    {may ? (
                      <Show at={at} from={1} wait={i + 2}><Check x={0} y={0} /></Show>
                    ) : (
                      <Turn
                        at={at}
                        when={3}
                        wait={i + 1}
                        before={
                          <Show at={at} from={1} wait={i + 2}>
                            {shut ? (
                              <Act on={{ 2: shake(tried + 0.1) }}>
                                <Lock x={0.5} y={-1.5} fill={at === 2 ? AMBER : LINE} />
                              </Act>
                            ) : (
                              <Dash />
                            )}
                          </Show>
                        }
                        after={<Act on={{ 3: pop(opened(i - 1) + k * 0.12) }}><Check x={0} y={0} /></Act>}
                      />
                    )}
                  </Act>
                </g>
              );
            })}
            {/* How it was with the role before, until the new one gets to this row. */}
            {!edits && (
              <Act hidden on={{ 3: until(opened(i - 1)) }}>
                {shut && <Box x={123} y={y - 1} w={182} h={25} r={5} fill={DEEP} />}
                {shut && <Box x={124} y={y} w={180} h={23} r={5} line={SOFT} dash />}
                {shut && <Text x={134} y={y + 14.5} size={7.4} fill={GREY}>{name}</Text>}
                {shut && <g transform={`translate(224 ${y + 11})`}><Lock x={0.5} y={-1.5} /></g>}
                <g transform={`translate(274 ${y + 11})`}>{shut ? <Lock x={0.5} y={-1.5} /> : <Dash />}</g>
              </Act>
            )}
          </g>
        );
      })}
      <Focus at={at} step={2} x={121} y={99.7} w={186} h={82.6} />
      <Hand step={0} stops={[[3.05, 66, 98, 3.9]]} />
      <Hand step={1} stops={[[0.75, 70, 153, 1.4]]} />
      <Hand step={2} stops={tries.map((time, i): [number, number, number, number] => [time, 158, 115 + i * 27, time + 0.9])} />
      <Hand step={3} stops={[[1.3, 74, 173, 2]]} />
    </>
  );
};
