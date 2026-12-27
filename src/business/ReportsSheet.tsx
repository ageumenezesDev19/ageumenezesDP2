import type { ReactNode } from "react";
import { Act, during, enter, type Frame, Hand, pop, press } from "./play";
import { AMBER, Box, Button, Check, DEEP, DIM, Focus, GREY, LINE, NAVY, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

const sources = [
  { name: "Pedidos", count: "312 no mês" },
  { name: "Vendas", count: "5 lojas" },
  { name: "Estoque", count: "2 depósitos" },
];

const shops = [
  ["Loja 08", "1.240", "1.240", "0"],
  ["Loja 12", "986", "980", "-6"],
  ["Loja 15", "1.105", "1.105", "0"],
  ["Loja 21", "742", "742", "0"],
  ["Loja 30", "1.318", "1.318", "0"],
];
/** The same report with another month, and then by product: the filters change it in the scene. */
const october = [
  ["Loja 08", "1.180", "1.180", "0"],
  ["Loja 12", "940", "940", "0"],
  ["Loja 15", "1.062", "1.058", "-4"],
  ["Loja 21", "705", "705", "0"],
  ["Loja 30", "1.274", "1.274", "0"],
];
const products = [
  ["Bola", "1.310", "1.310", "0"],
  ["Dado", "1.022", "1.020", "-2"],
  ["Pião", "884", "884", "0"],
  ["Trem", "1.145", "1.143", "-2"],
  ["Urso", "800", "800", "0"],
];

const OUT = 0.15;
/** Gone between two moments, and there for the rest of the scene. */
const away = (from: number, to: number): Frame[] => [[from, { o: 1 }], [from + OUT, { o: 0 }], [to, { o: 0 }], [to + OUT, { o: 1 }]];
/** What each click does happens right after it: the month, the grouping, and both of them back. */
const MONTH = 2.3;
const GROUP = 4.3;
const UNGROUP = 6.3;
const BACK = 8.8;
/** There in two stretches of the scene. */
const twice = (from: number, to: number, again: number, end: number): Frame[] => [...during(from, to), ...during(again, end)];

const Row = ({ row: [name, planned, done, gap], y, lit = false }: { row: string[]; y: number; lit?: boolean }) => (
  <>
    <Text x={110} y={y + 9.8} size={6.8} bold={lit}>{name}</Text>
    <Text x={196} y={y + 9.8} size={6.8} end>{planned}</Text>
    <Text x={246} y={y + 9.8} size={6.8} end>{done}</Text>
    <Text x={298} y={y + 9.8} size={6.8} end bold={gap !== "0"} fill={lit ? AMBER : GREY}>{gap}</Text>
  </>
);

/** Three clicks. What one of them shows stays until the next. */
const CLICKS = [1.2, 3.6, 6];
const files = [
  { label: "Excel", x: 148, w: 44, mark: "XLS", name: "resumo-novembro.xlsx" },
  { label: "PDF", x: 197, w: 44, mark: "PDF", name: "resumo-novembro.pdf" },
  { label: "Imprimir", x: 246, w: 54 },
];
/** The button goes down at the click, and the screen answers when it comes up. */
const ANSWER = 0.2;

const Card = ({ title, children }: { title: string; children: ReactNode }) => (
  <>
    <Box x={126} y={124} w={174} h={30} r={6} fill="#1D2A49" line={AMBER} />
    <Text x={158} y={138} size={7} bold>{title}</Text>
    {children}
  </>
);

/** Comes up from the buttons, is made in front of who asked, and waits for the next click. */
function File({ name, mark, click, next }: { name: string; mark: string; click: number; next: number }) {
  const shown = click + ANSWER;
  const ready = shown + 1.05;
  return (
    <Act hidden on={{ 3: [[shown, { o: 0, y: 14 }], [shown + 0.25, { o: 1, y: 0 }], [next + ANSWER, {}], [next + ANSWER + 0.15, { o: 0 }]] }}>
      <Card title={name}>
        <path d="M134 129h10l5 5v15h-15z" fill={PALE} />
        <Text x={141.5} y={145} size={5.4} bold middle fill={NAVY}>{mark}</Text>
        <Act hidden on={{ 3: during(shown + 0.05, ready) }}>
          <Box x={158} y={143.6} w={96} h={3.4} r={1.7} fill={DIM} />
          <Act from="left" on={{ 3: [[0.05, { s: [0, 1] }], [shown + 0.2, {}], [ready - 0.05, { s: [1, 1] }]] }}>
            <Box x={158} y={143.6} w={96} h={3.4} r={1.7} fill={AMBER} />
          </Act>
        </Act>
        <Act hidden on={{ 3: during(ready + 0.1, next + ANSWER + 0.1) }}>
          <Text x={158} y={147.5} size={6} fill={GREY}>Pronto para baixar</Text>
        </Act>
        <Act hidden on={{ 3: [[ready + 0.1, { o: 0, s: 0.5 }], [ready + 0.3, { o: 1, s: 1.18 }], [ready + 0.46, { s: 1 }], [next + ANSWER, {}], [next + ANSWER + 0.15, { o: 0 }]] }}>
          <Check x={284} y={139} />
        </Act>
      </Card>
    </Act>
  );
}

export const Reports = ({ at }: Sheet) => (
  <>
    {sources.map(({ name, count }, i) => {
      const y = 46 + i * 44;
      const sent = 0.7 + i * 0.4;
      return (
        <g key={name}>
          <path className="wire" data-on={at === 0 || undefined} d={`M76 ${y + 16}H86V106H98`} fill="none" stroke={at === 0 ? AMBER : SOFT} strokeWidth={1.4} strokeDasharray="3 3" />
          <Show at={at} wait={i * 2}>
            <Act on={{ 0: [[sent - 0.25, { s: 1 }], [sent, { s: 1.07 }], [sent + 0.3, { s: 1 }], [sent + 2, {}], [sent + 2.2, { s: 1.07 }], [sent + 2.5, { s: 1 }]] }}>
              <Box x={12} y={y} w={64} h={32} r={6} fill={DEEP} line={at === 0 ? AMBER : SOFT} />
              <Text x={20} y={y + 14} size={7.4} bold>{name}</Text>
              <Text x={20} y={y + 24} size={6} fill={GREY}>{count}</Text>
            </Act>
          </Show>
          {[0, 0.45, 2.2, 2.65].map((late) => {
            const go = sent + late;
            const down = 90 - 44 * i - 46;
            return (
              <Act key={late} hidden on={{ 0: [[go, { o: 0, x: 0, y: 0 }], [go + 0.1, { o: 1 }], [go + 0.3, { x: 10 }], [go + 0.7, { y: down }], [go + 1, { x: 24 }], [go + 1.1, { o: 0 }]] }}>
                <circle cx={76} cy={y + 16} r={3.4} fill={AMBER} />
              </Act>
            );
          })}
        </g>
      );
    })}
    <Text x={12} y={24} size={7.6} bold>De onde vem</Text>

    <Box x={98} y={9} w={212} h={183} r={7} fill={DEEP} line={LINE} />
    <Text x={108} y={24} size={8.4} bold>Resumo do mês</Text>
    <Act on={{ 1: press(1.1, 7.5) }}>
      <Box x={108} y={33} w={62} h={14} r={4} fill={DIM} line={at === 1 ? AMBER : SOFT} />
      <Act on={{ 1: away(MONTH, BACK) }}>
        <Text x={114} y={42.5} size={6.4}>Novembro</Text>
      </Act>
      <Act hidden on={{ 1: during(MONTH, BACK) }}>
        <Text x={114} y={42.5} size={6.4}>Outubro</Text>
      </Act>
      <path d="M160 38.5l2.5 2.7 2.5-2.7" fill="none" stroke={GREY} strokeWidth={1.2} />
    </Act>
    <Box x={216} y={33} w={84} h={14} r={4} fill={DIM} />
    <Act on={{ 1: [[GROUP, { x: 0 }], [GROUP + 0.3, { x: 42 }], [UNGROUP, {}], [UNGROUP + 0.3, { x: 0 }]] }}>
      <rect x={216} y={33} width={42} height={14} rx={4} fill={at === 1 ? AMBER : SOFT} />
    </Act>
    {["Por loja", "Por produto"].map((label, i) => (
      <g key={label}>
        <Act on={{ 1: away(GROUP, UNGROUP) }}>
          <Text x={237 + i * 42} y={42.5} size={6.4} bold={!i} middle fill={i ? GREY : at === 1 ? NAVY : PALE}>{label}</Text>
        </Act>
        <Act hidden on={{ 1: during(GROUP, UNGROUP) }}>
          <Text x={237 + i * 42} y={42.5} size={i ? 6.2 : 6.4} bold={!!i} middle fill={i ? NAVY : GREY}>{label}</Text>
        </Act>
      </g>
    ))}
    <Box x={104} y={54} w={200} h={14} r={3} fill={SOFT} />
    <Act on={{ 1: away(GROUP, UNGROUP) }}>
      <Text x={110} y={63.5} size={6.4} bold>Loja</Text>
    </Act>
    <Act hidden on={{ 1: during(GROUP, UNGROUP) }}>
      <Text x={110} y={63.5} size={6.4} bold>Produto</Text>
    </Act>
    <Text x={196} y={63.5} size={6.4} bold end>Previsto</Text>
    <Text x={246} y={63.5} size={6.4} bold end>Realizado</Text>
    <Text x={298} y={63.5} size={6.4} bold end>Diferença</Text>
    <Act hidden on={{ 2: [[0.5, { o: 0, y: 0 }], [0.65, { o: 1 }], [2.5, { y: 64 }], [2.7, { o: 0 }]] }}>
      <Box x={104} y={71} w={200} h={14} r={3} fill="#2A3A66" line={LINE} />
    </Act>
    {shops.map((row, i) => {
      const y = 71 + i * 16;
      const odd = row[3] !== "0";
      return (
        <Show key={row[0]} at={at} wait={i + 4}>
          {odd && at >= 2 && (
            <Act on={{ 2: pop(1.15, 1.03) }}>
              <Box x={104} y={y} w={200} h={14} r={3} fill="rgb(245 158 11 / 0.16)" line={AMBER} />
            </Act>
          )}
          {!odd && <path d={`M108 ${y + 15}H300`} stroke={DIM} />}
          <Act on={{ 0: enter(1.8 + i * 0.35, { x: -10 }), 1: away(MONTH + i * 0.06, BACK + i * 0.06) }}>
            <Row row={row} y={y} lit={odd && at >= 2} />
          </Act>
          <Act hidden on={{ 1: twice(MONTH + 0.1 + i * 0.06, GROUP + i * 0.06, UNGROUP + 0.1 + i * 0.06, BACK + i * 0.06) }}>
            <Row row={october[i]} y={y} />
          </Act>
          <Act hidden on={{ 1: during(GROUP + 0.1 + i * 0.06, UNGROUP + i * 0.06) }}>
            <Row row={products[i]} y={y} />
          </Act>
        </Show>
      );
    })}

    <Show at={at} from={2} to={2} wait={3}>
      <Act from="top" on={{ 2: pop(2.9, 1.06) }}>
        <path d="M216 101l5 5h-10z" fill={AMBER} />
        <Box x={150} y={106} w={150} h={26} r={5} fill={AMBER} />
        <Text x={158} y={117} size={6.8} bold fill={NAVY}>6 abaixo do previsto</Text>
        <Act on={{ 2: press(4.6) }}>
          <Text x={158} y={126.5} size={6.2} fill={NAVY}>Ver os detalhes da Loja 12</Text>
        </Act>
        <Act hidden on={{ 2: during(4.8, 6.6) }}>
          <Box x={150} y={106} w={150} h={38} r={5} fill={AMBER} />
          <Text x={158} y={117} size={6.8} bold fill={NAVY}>Detalhes da Loja 12</Text>
          <Text x={158} y={127.5} size={6.2} fill={NAVY}>Urso: 6 abaixo do previsto</Text>
          <Text x={158} y={137.5} size={6.2} fill={NAVY}>Outros produtos: sem diferença</Text>
        </Act>
      </Act>
    </Show>
    <Act hidden on={{ 2: [[1.6, { o: 0, s: 1 }], [1.7, { o: 1 }], [2.4, { o: 0, s: 1.9 }], [2.5, { s: 1 }], [2.6, { o: 1 }], [3.3, { o: 0, s: 1.9 }]] }}>
      <Box x={284} y={88} w={18} h={12} r={6} line={AMBER} />
    </Act>

    <Text x={110} y={171.5} size={6.4} fill={GREY}>5 lojas</Text>
    {files.map(({ label, x, w }, i) => {
      const lit = CLICKS[i] + ANSWER;
      const last = i === files.length - 1;
      return (
        <Act key={label} on={{ 3: press(CLICKS[i]) }}>
          <Button x={x} y={161} w={w} h={16}>{label}</Button>
          <Show at={at} from={3}>
            <Act hidden={!last} on={{ 3: last ? away(CLICKS[0] + ANSWER, lit) : during(lit, CLICKS[i + 1] + ANSWER) }}>
              <Button x={x} y={161} w={w} h={16} on>{label}</Button>
            </Act>
          </Show>
        </Act>
      );
    })}
    {files.map(({ name, mark }, i) => name && <File key={name} name={name} mark={mark} click={CLICKS[i]} next={CLICKS[i + 1]} />)}
    <Show at={at} from={3} wait={2}>
      <Act on={{ 3: [[CLICKS[0] + ANSWER, { o: 1, y: 0 }], [CLICKS[0] + ANSWER + 0.15, { o: 0 }], [CLICKS[2] + ANSWER - 0.05, { y: 14 }], [CLICKS[2] + ANSWER + 0.2, { o: 1, y: 0 }]] }}>
        <Card title="Enviado para a impressora">
          <Text x={158} y={147.5} size={6} fill={GREY}>resumo-novembro, 2 páginas</Text>
          <Box x={136} y={128} w={13} h={12} r={1} fill={PALE} />
          {[0, 0.95].map((late) => (
            <Act key={late} hidden on={{ 3: [[CLICKS[2] + 0.5 + late, { o: 0, y: 11 }], [CLICKS[2] + 0.6 + late, { o: 1 }], [CLICKS[2] + 1.3 + late, { y: 0 }], [CLICKS[2] + 1.4 + late, { o: 0 }]] }}>
              <Box x={136} y={128} w={13} h={12} r={1} fill={PALE} line={LINE} />
            </Act>
          ))}
          <Box x={132} y={138} w={21} h={11} r={2.5} fill={LINE} />
          <Box x={135} y={143} w={15} h={2.4} r={1} fill={NAVY} />
        </Card>
      </Act>
    </Show>
    <Focus at={at} step={1} x={104} y={29.5} w={200} h={21} />
    {[
      { opens: 1.25, picks: MONTH, chosen: 0 },
      { opens: 7.65, picks: BACK, chosen: 1 },
    ].map(({ opens, picks, chosen }) => (
      <Act key={opens} hidden on={{ 1: during(opens, picks) }}>
        <Box x={108} y={53} w={62} h={32} r={4} fill="#26355F" line={AMBER} />
        <Box x={111} y={56 + chosen * 13.5} w={56} h={12.5} r={3} fill={SOFT} />
        {["Outubro", "Novembro"].map((month, i) => (
          <Text key={month} x={116} y={64.6 + i * 13.5} size={6.4} bold={i === chosen} fill={i === chosen ? PALE : GREY}>{month}</Text>
        ))}
      </Act>
    ))}
    <Hand step={1} stops={[[1, 152, 41, 1.5], [MONTH - 0.2, 142, 63, 2.8], [GROUP - 0.2, 282, 42, 4.9], [UNGROUP - 0.2, 240, 42, 6.7], [7.4, 152, 41, 7.9], [BACK - 0.2, 142, 76, 9.3]]} />
    <Hand step={2} stops={[[4.5, 226, 123, 5.2]]} />
    <Hand step={3} stops={files.map(({ x, w }, i): [number, number, number, number] => [CLICKS[i] - 0.05, x + w / 2 + 6, 171, CLICKS[i] + 1.5])} />
  </>
);
