import { AMBER, Box, Button, Check, DEEP, DIM, Focus, GREY, LINE, Lock, NAVY, PALE, Person, type Sheet, Show, SOFT, Text, Turn } from "./sheet";

/** Screen, and what the seller may do there: open it, change it. */
const screens: [string, boolean, boolean][] = [
  ["Pedidos", true, true],
  ["Estoque", true, false],
  ["Relatórios", false, false],
  ["Preços", false, false],
  ["Usuários", false, false],
];

export const Access = ({ at }: Sheet) => {
  const boss = at === 3;
  return (
    <>
      <Box x={10} y={10} w={98} h={108} r={7} fill={DEEP} line={at === 0 ? AMBER : SOFT} />
      <Person x={59} y={28} fill={AMBER} />
      <Box x={18} y={45} w={82} h={15} r={4} fill={DIM} line={SOFT} />
      <Show at={at} wait={2}>
        <Text x={24} y={55} size={7}>ana.souza</Text>
      </Show>
      <Box x={18} y={65} w={82} h={15} r={4} fill={DIM} line={SOFT} />
      <Show at={at} wait={6}>
        {[0, 1, 2, 3, 4, 5, 6].map((i) => (
          <circle key={i} cx={26 + i * 6} cy={72.5} r={1.7} fill={PALE} />
        ))}
      </Show>
      <Button x={18} y={90} w={82} h={17} on={at === 0}>Entrar</Button>

      <Box x={10} y={126} w={98} h={64} r={7} fill={DEEP} line={at === 1 || boss ? AMBER : SOFT} />
      <Text x={18} y={139} size={6.2} fill={GREY}>Cargo da Ana</Text>
      {["Vendas", "Gerência"].map((role, i) => {
        const on = boss === (i === 1);
        return (
          <g key={role}>
            <Box x={16} y={145 + i * 20} w={86} h={17} r={4} fill={on ? AMBER : DIM} />
            <circle cx={25} cy={153.5 + i * 20} r={3} fill="none" stroke={on ? NAVY : LINE} strokeWidth={1.2} />
            {on && <circle cx={25} cy={153.5 + i * 20} r={1.5} fill={NAVY} />}
            <Text x={33} y={156 + i * 20} size={7} bold={on} fill={on ? NAVY : PALE}>{role}</Text>
          </g>
        );
      })}

      <Box x={118} y={10} w={192} h={180} r={7} fill={DEEP} line={LINE} />
      <Text x={128} y={25} size={8} bold>O que a Ana abre</Text>
      <Show at={at} from={1}>
        <Text x={228} y={42} size={6} middle fill={GREY}>Ver</Text>
        <Text x={278} y={42} size={6} middle fill={GREY}>Mudar</Text>
      </Show>
      <Show at={at} to={0}>
        <Lock x={210.5} y={92} />
        <Text x={214} y={114} size={7} middle fill={GREY}>Abre depois que ela entrar</Text>
      </Show>
      {screens.map(([name, sees, edits], i) => {
        const y = 48 + i * 27;
        const shut = !sees;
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
            <Show at={at} from={1} wait={i}>
              <Text x={134} y={y + 14.5} size={7.4} bold={!shut || boss} fill={shut && !boss ? GREY : PALE}>{name}</Text>
            </Show>
            {[sees, edits].map((may, k) => (
              <g key={k} transform={`translate(${224 + k * 50} ${y + 11})`}>
                {may ? (
                  <Show at={at} from={1} wait={i + 2}><Check x={0} y={0} /></Show>
                ) : (
                  <Turn
                    at={at}
                    when={3}
                    wait={i + 1}
                    before={<Show at={at} from={1} wait={i + 2}>{shut ? <Lock x={0.5} y={-1.5} fill={at === 2 ? AMBER : LINE} /> : <path d="M1 0.5h6" stroke={LINE} strokeWidth={1.5} strokeLinecap="round" />}</Show>}
                    after={<Check x={0} y={0} />}
                  />
                )}
              </g>
            ))}
          </g>
        );
      })}
      <Focus at={at} step={2} x={121} y={98.5} w={186} h={84} />
    </>
  );
};
