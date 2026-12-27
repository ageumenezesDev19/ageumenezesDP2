import type { ReactNode } from "react";
import { Do } from "../art/pen";
import { during, type Frame, Hand, pop, press, shake, Typed, until } from "../play";
import { AMBER, Box, DEEP, DIM, GREY, LINE, NAVY, PALE, SOFT, Text } from "../sheet";
import { GLOW, Key, Shut, Tick } from "./kit";

/** Someone goes in with a name and a password that are only theirs. */
const Enter = () => (
  <>
    <Box x={34} y={6} w={172} h={188} r={12} fill={DEEP} line={AMBER} />
    <Do frames={[[4.1, { s: 1 }], [4.35, { s: 1.14 }], [4.65, { s: 1 }]]}>
      <circle cx={120} cy={29} r={9.5} fill={AMBER} />
      <path d="M103 57a17 17 0 0 1 34 0z" fill={AMBER} />
    </Do>
    {[
      { label: "Usuário", y: 78, from: 0.4, to: 1.8 },
      { label: "Senha", y: 119, from: 1.85, to: 3.1 },
    ].map(({ label, y, from, to }) => (
      <g key={label}>
        <Text x={46} y={y - 4.5} size={9} fill={GREY}>{label}</Text>
        <Box x={46} y={y} w={148} h={24} r={6} fill={DIM} line={SOFT} />
        <Do frames={during(from, to)} hidden>
          <Box x={46} y={y} w={148} h={24} r={6} line={AMBER} />
        </Do>
      </g>
    ))}
    <Typed step={0} from={0.6} text="ana.souza">
      {(text) => <Text x={56} y={94.4} size={11.6}>{text}</Text>}
    </Typed>
    {Array.from({ length: 8 }, (_, i) => (
      <Do key={i} frames={pop(2 + i * 0.12)}>
        <circle cx={60 + i * 10} cy={131} r={2.8} fill={PALE} />
      </Do>
    ))}
    <Do frames={press(3.6)}>
      <Key x={46} y={156} w={148} h={27} on size={11.6}>Entrar</Key>
      <Do frames={during(3.85, 5.5)} hidden>
        <Key x={46} y={156} w={148} h={27} on size={11.6}>Liberado</Key>
        <Tick x={82} y={169.5} fill={NAVY} />
      </Do>
    </Do>
    <Hand finger step={0} stops={[[3.5, 146, 172, 4.2]]} />
  </>
);

/** Screen, and what the seller may do there: open it, change it. */
const screens: [string, boolean, boolean][] = [
  ["Pedidos", true, true],
  ["Estoque", true, false],
  ["Relatórios", false, false],
  ["Preços", false, false],
  ["Usuários", false, false],
];
const line = (i: number) => 61 + i * 27;

const Role = ({ i, on }: { i: number; on: boolean }) => (
  <>
    <Box x={8 + i * 115} y={6} w={109} h={28} r={7} fill={on ? AMBER : DIM} />
    <circle cx={23 + i * 115} cy={20} r={4.6} fill="none" stroke={on ? NAVY : LINE} strokeWidth={1.7} />
    {on && <circle cx={23 + i * 115} cy={20} r={2.2} fill={NAVY} />}
    <Text x={34 + i * 115} y={24} size={11.4} bold={on} fill={on ? NAVY : PALE}>{["Vendas", "Gerência"][i]}</Text>
  </>
);
const May = ({ may, shut, x, y }: { may: boolean; shut: boolean; x: number; y: number }) =>
  may ? <Tick x={x} y={y} /> : shut ? <Shut x={x} y={y} /> : <path d={`M${x - 4.5} ${y}h9`} stroke={LINE} strokeWidth={2.2} strokeLinecap="round" />;

const Board = ({ children }: { children: ReactNode }) => (
  <>
    <Box x={8} y={41} w={224} h={154} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={55.5} size={9} fill={GREY}>Tela</Text>
    <Text x={151} y={55.5} size={9} middle fill={GREY}>Ver</Text>
    <Text x={202} y={55.5} size={9} middle fill={GREY}>Alterar</Text>
    {children}
  </>
);

/** The role is chosen, and it says line by line what opens and what changes. */
const Allowed = () => (
  <>
    <Do frames={press(0.6)}><Role i={0} on /></Do>
    <Role i={1} on={false} />
    <Board>
      {screens.map(([name, sees, edits], i) => {
        const told = 1.1 + i * 0.65;
        return (
          <g key={name}>
            <Box x={14} y={line(i)} w={212} h={23} r={6} fill={sees ? DIM : "none"} line={sees ? undefined : SOFT} dash={!sees} />
            <Do hidden frames={during(told - 0.05, told + 0.6)}>
              <Box x={14} y={line(i)} w={212} h={23} r={6} fill={GLOW} line={AMBER} />
            </Do>
            <Text x={24} y={line(i) + 15.4} size={11.2} bold={sees} fill={sees ? PALE : GREY}>{name}</Text>
            {[sees, edits].map((may, k) => (
              <Do key={k} frames={pop(told + 0.1 + k * 0.2)}><May may={may} shut={!sees} x={151 + k * 51} y={line(i) + 11.5} /></Do>
            ))}
          </g>
        );
      })}
    </Board>
    <Hand finger step={0} stops={[[0.5, 92, 22, 1.1]]} />
  </>
);

const tries = [0.9, 2.5, 4.1];

/** She tries each closed screen, and none of them opens. */
const Blocked = () => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={25} size={12} bold>O que a Ana abre</Text>
    {screens.map(([name, sees], i) => {
      const y = 34 + i * 31.5;
      const tried = tries[i - 2];
      return (
        <g key={name}>
          <Box x={14} y={y} w={212} h={27} r={7} fill={sees ? DIM : "none"} line={sees ? undefined : LINE} dash={!sees} />
          <Text x={25} y={y + 17.6} size={11.6} bold={sees} fill={sees ? PALE : GREY}>{name}</Text>
          {sees ? (
            <Tick x={209} y={y + 13.5} />
          ) : (
            <>
              <Do hidden frames={during(tried + 0.1, tried + 1.2)}>
                <Box x={14} y={y} w={212} h={27} r={7} fill={GLOW} line={AMBER} />
                <Box x={112} y={y + 5} w={74} h={17} r={8.5} fill={AMBER} />
                <Text x={149} y={y + 17} size={10} bold middle fill={NAVY}>Bloqueado</Text>
              </Do>
              <Do frames={shake(tried + 0.12)}><Shut x={209} y={y + 14} k={1.8} fill={AMBER} /></Do>
            </>
          )}
        </g>
      );
    })}
    <Hand finger step={0} stops={tries.map((time, i): [number, number, number, number] => [time, 94, 34 + (i + 2) * 31.5 + 16, time + 0.9])} />
  </>
);

const opened = (i: number) => 1.6 + i * 0.4;

/** Another role: the closed screens open, one after the other. */
const Promoted = () => (
  <>
    {[0, 1].map((i) => (
      <Do key={i} frames={i ? press(1.05) : ([] as Frame[])}>
        <Role i={i} on={i === 1} />
        <Do hidden frames={until(1.2)}><Role i={i} on={i === 0} /></Do>
      </Do>
    ))}
    <Board>
      {screens.map(([name, sees, edits], i) => (
        <g key={name}>
          <Box x={14} y={line(i)} w={212} h={23} r={6} fill={DIM} line={sees ? undefined : AMBER} />
          <Text x={24} y={line(i) + 15.4} size={11.2} bold>{name}</Text>
          {[0, 1].map((k) => (
            <Do key={k} frames={edits || (sees && !k) ? [] : pop(opened(i - 1) + k * 0.14)}><Tick x={151 + k * 51} y={line(i) + 11.5} /></Do>
          ))}
          {/* How it was before, until the new role gets to this line. */}
          {!edits && (
            <Do hidden frames={until(opened(i - 1))}>
              {!sees && (
                <>
                  <Box x={13} y={line(i) - 1} w={214} h={25} r={6} fill={DEEP} />
                  <Box x={14} y={line(i)} w={212} h={23} r={6} line={SOFT} dash />
                  <Text x={24} y={line(i) + 15.4} size={11.2} fill={GREY}>{name}</Text>
                  <Shut x={151} y={line(i) + 11.5} />
                </>
              )}
              <May may={false} shut={!sees} x={202} y={line(i) + 11.5} />
            </Do>
          )}
        </g>
      ))}
    </Board>
    <Do hidden frames={during(3.6, 5)}>
      <Box x={8} y={41} w={224} h={154} r={10} line={AMBER} />
    </Do>
    <Hand finger step={0} stops={[[0.95, 208, 22, 1.7]]} />
  </>
);

export const access = [
  { Scene: Enter, span: 6 },
  { Scene: Allowed, span: 5.6 },
  { Scene: Blocked, span: 5.8 },
  { Scene: Promoted, span: 5.6 },
];
