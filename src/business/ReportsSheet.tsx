import { AMBER, Box, Button, DEEP, DIM, Focus, GREY, LINE, NAVY, PALE, type Sheet, Show, SOFT, Text } from "./sheet";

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

export const Reports = ({ at }: Sheet) => (
  <>
    {sources.map(({ name, count }, i) => {
      const y = 46 + i * 44;
      return (
        <g key={name}>
          <path className="wire" data-on={at === 0 || undefined} d={`M76 ${y + 16}H86V106H98`} fill="none" stroke={at === 0 ? AMBER : SOFT} strokeWidth={1.4} strokeDasharray="3 3" />
          <Show at={at} wait={i * 2}>
            <Box x={12} y={y} w={64} h={32} r={6} fill={DEEP} line={at === 0 ? AMBER : SOFT} />
            <Text x={20} y={y + 14} size={7.4} bold>{name}</Text>
            <Text x={20} y={y + 24} size={6} fill={GREY}>{count}</Text>
          </Show>
        </g>
      );
    })}
    <Text x={12} y={24} size={7.6} bold>De onde vem</Text>

    <Box x={98} y={9} w={212} h={183} r={7} fill={DEEP} line={LINE} />
    <Text x={108} y={24} size={8.4} bold>Conferência do mês</Text>
    <Box x={108} y={33} w={62} h={14} r={4} fill={DIM} line={at === 1 ? AMBER : SOFT} />
    <Text x={114} y={42.5} size={6.4}>Novembro</Text>
    <path d="M160 38.5l2.5 2.7 2.5-2.7" fill="none" stroke={GREY} strokeWidth={1.2} />
    <Box x={216} y={33} w={84} h={14} r={4} fill={DIM} />
    <rect x={216} y={33} width={42} height={14} rx={4} fill={at === 1 ? AMBER : SOFT} />
    <Text x={237} y={42.5} size={6.4} bold middle fill={at === 1 ? NAVY : PALE}>Por loja</Text>
    <Text x={279} y={42.5} size={6.4} middle fill={GREY}>Produto</Text>
    <Box x={104} y={54} w={200} h={14} r={3} fill={SOFT} />
    <Text x={110} y={63.5} size={6.4} bold>Loja</Text>
    <Text x={196} y={63.5} size={6.4} bold end>Enviado</Text>
    <Text x={246} y={63.5} size={6.4} bold end>Conferido</Text>
    <Text x={298} y={63.5} size={6.4} bold end>Diferença</Text>
    {shops.map(([shop, sent, seen, gap], i) => {
      const y = 71 + i * 16;
      const odd = gap !== "0";
      return (
        <Show key={shop} at={at} wait={i + 4}>
          {odd && at >= 2 && <Box x={104} y={y} w={200} h={14} r={3} fill="rgb(245 158 11 / 0.16)" line={AMBER} />}
          <Text x={110} y={y + 9.8} size={6.8} bold={odd && at >= 2}>{shop}</Text>
          <Text x={196} y={y + 9.8} size={6.8} end>{sent}</Text>
          <Text x={246} y={y + 9.8} size={6.8} end>{seen}</Text>
          <Text x={298} y={y + 9.8} size={6.8} end bold={odd} fill={odd && at >= 2 ? AMBER : GREY}>{gap}</Text>
          {!odd && <path d={`M108 ${y + 15}H300`} stroke={DIM} />}
        </Show>
      );
    })}
    <Show at={at} from={2} to={2} wait={3}>
      <path d="M216 101l5 5h-10z" fill={AMBER} />
      <Box x={150} y={106} w={150} h={26} r={5} fill={AMBER} />
      <Text x={158} y={117} size={6.8} bold fill={NAVY}>Faltam 6 na conferência</Text>
      <Text x={158} y={126.5} size={6.2} fill={NAVY}>Ver os pedidos da Loja 12</Text>
    </Show>
    <Text x={110} y={171.5} size={6.4} fill={GREY}>5 lojas</Text>
    <Button x={186} y={161} w={54} h={16} on={at === 3}>Excel</Button>
    <Button x={246} y={161} w={54} h={16} on={at === 3}>PDF</Button>
    <Show at={at} from={3} wait={2}>
      <Box x={126} y={124} w={174} h={30} r={6} fill="#1D2A49" line={AMBER} />
      <path d="M134 130h9l5 5v13h-14z" fill={PALE} />
      <Text x={154} y={138} size={7} bold>conferencia-novembro.pdf</Text>
      <Text x={154} y={147.5} size={6} fill={GREY}>Pronto para imprimir ou mandar</Text>
    </Show>
    <Focus at={at} step={1} x={104} y={29.5} w={200} h={21} />
  </>
);
