import type { ReactNode } from "react";
import { Crop, Do } from "../art/pen";
import { during, enter, type Frame, Hand, pop, press } from "../play";
import { AMBER, Box, DEEP, DIM, GREY, LINE, NAVY, PALE, SOFT, Text } from "../sheet";
import { away, GLOW, Key, LIT, Tick } from "./kit";

type Line = [name: string, planned: string, done: string, gap: string];
const november: Line[] = [
  ["Loja 08", "1.240", "1.240", "0"],
  ["Loja 12", "986", "980", "-6"],
  ["Loja 15", "1.105", "1.105", "0"],
  ["Loja 21", "742", "742", "0"],
];
const october: Line[] = [
  ["Loja 08", "1.180", "1.180", "0"],
  ["Loja 12", "940", "940", "0"],
  ["Loja 15", "1.062", "1.058", "-4"],
  ["Loja 21", "705", "705", "0"],
];
const products: Line[] = [
  ["Bola", "1.310", "1.310", "0"],
  ["Dado", "1.022", "1.020", "-2"],
  ["Trem", "1.145", "1.143", "-2"],
  ["Urso", "800", "800", "0"],
];

const Cells = ({ line: [name, planned, done, gap], y, lit }: { line: Line; y: number; lit?: boolean }) => (
  <>
    <Text x={20} y={y} size={10.6} bold={lit}>{name}</Text>
    <Text x={114} y={y} size={10.6} end>{planned}</Text>
    <Text x={170} y={y} size={10.6} end>{done}</Text>
    <Text x={220} y={y} size={10.6} end bold={gap !== "0"} fill={lit ? AMBER : GREY}>{gap}</Text>
  </>
);
const Head = ({ y, first }: { y: number; first: ReactNode }) => (
  <>
    <Box x={13} y={y} w={214} h={18} r={4} fill={SOFT} />
    {first}
    <Text x={114} y={y + 12.4} size={8.8} bold end>Previsto</Text>
    <Text x={170} y={y + 12.4} size={8.8} bold end>Realizado</Text>
    <Text x={220} y={y + 12.4} size={8.8} bold end>Diferença</Text>
  </>
);
const By = ({ y, children }: { y: number; children: string }) => <Text x={20} y={y + 12.4} size={8.8} bold>{children}</Text>;

const sources = ["Pedidos", "Vendas", "Estoque"];

/** Three places, one report. */
const Sources = () => (
  <>
    {sources.map((name, i) => {
      const x = 8 + i * 77;
      const sent = 0.6 + i * 0.35;
      return (
        <g key={name}>
          <path d={`M${x + 35} 38V52H120V66`} fill="none" stroke={AMBER} strokeWidth={1.8} strokeDasharray="4 3.4" />
          <Do frames={[[sent - 0.2, { s: 1 }], [sent, { s: 1.08 }], [sent + 0.3, { s: 1 }], [sent + 2.2, {}], [sent + 2.4, { s: 1.08 }], [sent + 2.7, { s: 1 }]]}>
            <Box x={x} y={7} w={70} h={31} r={8} fill={LIT} line={AMBER} />
            <Text x={x + 35} y={26.4} size={11} bold middle>{name}</Text>
          </Do>
          {[0, 0.4, 2.2, 2.6].map((late) => {
            const go = sent + late;
            return (
              <Do key={late} hidden frames={[[go, { o: 0, x: x + 35, y: 38 }], [go + 0.08, { o: 1 }, true], [go + 0.28, { y: 52 }, true], [go + 0.6, { x: 120 }, true], [go + 0.8, { y: 66 }], [go + 0.9, { o: 0 }]]}>
                <circle r={4.4} fill={AMBER} />
              </Do>
            );
          })}
        </g>
      );
    })}
    <Box x={8} y={66} w={224} h={128} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={84} size={12} bold>Resumo do mês</Text>
    <Head y={92} first={<By y={92}>Loja</By>} />
    {november.slice(0, 3).map((line, i) => (
      <Do key={line[0]} frames={enter(1.6 + i * 0.4, { x: -14 })}>
        <Cells line={line} y={125 + i * 25} />
        {i > 0 && <path d={`M16 ${108.5 + i * 25}H224`} stroke={DIM} />}
      </Do>
    ))}
  </>
);

const MONTH = 1.9;
const GROUP = 3.9;
const UNGROUP = 6;
const BACK = 8;
const twice = (from: number, to: number, again: number, end: number): Frame[] => [...during(from, to), ...during(again, end)];

/** Another month, then by product, and back: the table answers each time. */
const Filters = () => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={25} size={12} bold>Resumo do mês</Text>
    <Do frames={press(0.8, 6.9)}>
      <Box x={15} y={34} w={88} h={23} r={6} fill={DIM} line={AMBER} />
      <Do frames={away(MONTH, BACK)}>
        <Text x={24} y={49} size={10.4}>Novembro</Text>
      </Do>
      <Do frames={during(MONTH, BACK)} hidden>
        <Text x={24} y={49} size={10.4}>Outubro</Text>
      </Do>
      <path d="M87 43.5l4 4 4-4" fill="none" stroke={GREY} strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" />
    </Do>
    <Box x={111} y={34} w={114} h={23} r={6} fill={DIM} />
    <Do frames={[[GROUP, { x: 0 }], [GROUP + 0.3, { x: 54 }], [UNGROUP, {}], [UNGROUP + 0.3, { x: 0 }]]}>
      <Box x={111} y={34} w={60} h={23} r={6} fill={AMBER} />
    </Do>
    {["Loja", "Produto"].map((label, i) => (
      <g key={label}>
        <Do frames={away(GROUP, UNGROUP)}>
          <Text x={141 + i * 55} y={49} size={10.2} bold middle fill={i ? GREY : NAVY}>{label}</Text>
        </Do>
        <Do frames={during(GROUP, UNGROUP)} hidden>
          <Text x={141 + i * 55} y={49} size={10.2} bold middle fill={i ? NAVY : GREY}>{label}</Text>
        </Do>
      </g>
    ))}
    <Head
      y={66}
      first={
        <>
          <Do frames={away(GROUP, UNGROUP)}><By y={66}>Loja</By></Do>
          <Do frames={during(GROUP, UNGROUP)} hidden><By y={66}>Produto</By></Do>
        </>
      }
    />
    {november.map((line, i) => {
      const y = 101 + i * 26;
      const late = i * 0.07;
      return (
        <g key={line[0]}>
          {i > 0 && <path d={`M16 ${y - 17}H224`} stroke={DIM} />}
          <Do frames={away(MONTH + late, BACK + late)}><Cells line={line} y={y} /></Do>
          <Do frames={twice(MONTH + 0.1 + late, GROUP + late, UNGROUP + 0.1 + late, BACK + late)} hidden><Cells line={october[i]} y={y} /></Do>
          <Do frames={during(GROUP + 0.1 + late, UNGROUP + late)} hidden><Cells line={products[i]} y={y} /></Do>
        </g>
      );
    })}
    {[
      { opens: 1, picks: MONTH, chosen: 0 },
      { opens: 7.1, picks: BACK, chosen: 1 },
    ].map(({ opens, picks, chosen }) => (
      <Do key={opens} hidden frames={during(opens, picks)}>
        <Box x={15} y={61} w={88} h={48} r={7} fill={LIT} line={AMBER} />
        <Box x={19} y={65 + chosen * 20.5} w={80} h={19} r={5} fill={SOFT} />
        {["Outubro", "Novembro"].map((month, i) => (
          <Text key={month} x={26} y={78.2 + i * 20.5} size={10.4} bold={i === chosen} fill={i === chosen ? PALE : GREY}>{month}</Text>
        ))}
      </Do>
    ))}
    <Hand finger step={0} stops={[[0.7, 80, 47, 1.2], [MONTH - 0.2, 72, 75, 2.4], [GROUP - 0.2, 208, 47, 4.4], [UNGROUP - 0.2, 136, 47, 6.3], [6.8, 80, 47, 7.3], [BACK - 0.2, 72, 96, 8.4]]} />
  </>
);

/** The one that does not match comes last, right above what is said about it. */
const read = [november[0], november[2], november[1]];

/** The report is read line by line, and what does not match says so by itself. */
const Gaps = () => (
  <>
    <Box x={8} y={6} w={224} h={188} r={10} fill={DEEP} line={LINE} />
    <Text x={18} y={25} size={12} bold>Resumo de novembro</Text>
    <Head y={34} first={<By y={34}>Loja</By>} />
    {read.map((line, i) => (
      <g key={line[0]}>
        {i === 2 && (
          <Do frames={pop(1.75, 1.03)}>
            <Box x={13} y={108} w={214} h={22} r={5} fill={GLOW} line={AMBER} />
          </Do>
        )}
        <Cells line={line} y={71 + i * 26} lit={i === 2} />
      </g>
    ))}
    <Do hidden frames={[[0.4, { o: 0, y: 0 }], [0.55, { o: 1 }], [1.8, { y: 52 }], [2, { o: 0 }]]}>
      <Box x={13} y={56} w={214} h={22} r={5} fill="rgb(127 149 204 / 0.24)" line={LINE} />
    </Do>
    <Do from="top" frames={pop(2.6, 1.06)}>
      <path d="M212 132l7 7h-14z" fill={AMBER} />
      <Box x={13} y={138} w={214} h={48} r={8} fill={AMBER} />
      <Text x={24} y={157} size={11.6} bold fill={NAVY}>Loja 12: 6 abaixo do previsto</Text>
      <Text x={24} y={174} size={10} fill={NAVY}>Faltaram 6 unidades de Urso</Text>
    </Do>
    <Do hidden frames={[[2, { o: 0, s: 1 }], [2.1, { o: 1 }], [2.7, { o: 0, s: 1.7 }], [3.6, { s: 1 }], [3.7, { o: 1 }], [4.4, { o: 0, s: 1.7 }]]}>
      <Box x={199} y={110} w={26} h={18} r={9} line={AMBER} />
    </Do>
  </>
);

const CLICKS = [0.9, 3.1, 5.3];
const ANSWER = 0.2;
const keys = [
  { label: "Excel", x: 8, w: 66 },
  { label: "PDF", x: 81, w: 66 },
  { label: "Imprimir", x: 154, w: 78 },
];

/** A page of the report, with what it was made into. */
const Page = ({ mark, name, shown, gone }: { mark: string; name: string; shown: number; gone: number }) => (
  <Do hidden frames={[[shown, { o: 0, y: 20 }], [shown + 0.3, { o: 1, y: 0 }], [gone, {}], [gone + 0.15, { o: 0 }]]}>
    <Box x={86} y={10} w={68} h={86} r={5} fill={PALE} />
    {[22, 32, 42, 52].map((y, i) => (
      <Box key={y} x={95} y={y} w={[50, 42, 50, 34][i]} h={4} r={2} fill={LINE} />
    ))}
    <Box x={76} y={66} w={46} h={20} r={5} fill={AMBER} />
    <Text x={99} y={80} size={11} bold middle fill={NAVY}>{mark}</Text>
    <Text x={120} y={117} size={11} bold middle>{name}</Text>
    <Do hidden frames={during(shown + 0.3, shown + 1.05)}>
      <Box x={60} y={129} w={120} h={5} r={2.5} fill={DIM} />
      <Do from="left" frames={[[0.05, { s: [0, 1] }], [shown + 0.35, {}], [shown + 1, { s: [1, 1] }]]}>
        <Box x={60} y={129} w={120} h={5} r={2.5} fill={AMBER} />
      </Do>
    </Do>
    <Do hidden frames={during(shown + 1.15, gone)}>
      <Tick x={72} y={132} />
      <Text x={84} y={135.6} size={10} fill={GREY}>Pronto para baixar</Text>
    </Do>
  </Do>
);

/** One button at a time, and each one gives what it says. */
const Files = () => (
  <>
    <Box x={8} y={6} w={224} h={142} r={10} fill={DEEP} line={LINE} />
    <Page mark="Excel" name="resumo-novembro.xlsx" shown={CLICKS[0] + ANSWER} gone={CLICKS[1] + ANSWER} />
    <Page mark="PDF" name="resumo-novembro.pdf" shown={CLICKS[1] + ANSWER} gone={CLICKS[2] + ANSWER} />
    <Do frames={[[0.1, { y: 0 }], [0.3, { o: 0 }], [CLICKS[2] + ANSWER, { y: 16 }], [CLICKS[2] + ANSWER + 0.3, { o: 1, y: 0 }]]}>
      <Box x={92} y={14} w={56} h={34} r={3} fill={PALE} />
      <Box x={74} y={38} w={92} h={40} r={8} fill={LINE} />
      <circle cx={154} cy={50} r={2.8} fill={AMBER} />
      <Box x={84} y={62} w={72} h={6} r={3} fill={NAVY} />
      <Crop x={80} y={65} w={80} h={40}>
        <Do frames={[[0.2, { y: 0 }], [0.4, { y: -40 }], [CLICKS[2] + 0.6, {}], [CLICKS[2] + 1.5, { y: 0 }]]}>
          <Box x={92} y={62} w={56} h={38} r={3} fill={PALE} />
          {[74, 83, 92].map((y, i) => (
            <Box key={y} x={99} y={y} w={[42, 34, 26][i]} h={3.4} r={1.7} fill={LINE} />
          ))}
        </Do>
      </Crop>
      <Text x={120} y={121} size={11} bold middle>Enviado para a impressora</Text>
      <Text x={120} y={136} size={10} middle fill={GREY}>resumo-novembro, 2 páginas</Text>
    </Do>
    {keys.map(({ label, x, w }, i) => {
      const lit = CLICKS[i] + ANSWER;
      const last = i === keys.length - 1;
      return (
        <Do key={label} frames={press(CLICKS[i])}>
          <Key x={x} y={157} w={w} h={34} size={11.4}>{label}</Key>
          <Do hidden={!last} frames={last ? away(CLICKS[0] + ANSWER, lit) : during(lit, CLICKS[i + 1] + ANSWER)}>
            <Key x={x} y={157} w={w} h={34} size={11.4} on>{label}</Key>
          </Do>
        </Do>
      );
    })}
    <Hand finger step={0} stops={keys.map(({ x, w }, i): [number, number, number, number] => [CLICKS[i] - 0.05, x + w / 2 + 14, 178, CLICKS[i] + 1.1])} />
  </>
);

export const reports = [
  { Scene: Sources, span: 5.8 },
  { Scene: Filters, span: 9.4 },
  { Scene: Gaps, span: 5.6 },
  { Scene: Files, span: 8.2 },
];
