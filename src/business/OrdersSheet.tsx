import { AMBER, Box, Button, Check, DEEP, DIM, Focus, GREY, LINE, PALE, type Sheet, Show, SOFT, Text, Turn } from "./sheet";

const items = [
  { name: "Bola", shelf: 6, last: 18, ask: 18 },
  { name: "Trem", shelf: 2, last: 20, ask: 24 },
  { name: "Urso", shelf: 9, last: 12, ask: 10 },
  { name: "Pião", shelf: 4, last: 15, ask: 16 },
];

const others = [
  { shop: "Loja 08", count: "14 itens", y: 150 },
  { shop: "Loja 21", count: "6 itens", y: 166 },
];

/** The phone in the shop on the left, the team that approves on the right. */
export const Orders = ({ at }: Sheet) => (
  <>
    <Box x={12} y={7} w={122} h={186} r={14} fill={DEEP} line={PALE} />
    <Box x={58} y={12} w={30} h={3} r={1.5} fill={SOFT} />
    <Text x={22} y={30} size={9} bold>Loja 12</Text>
    <Text x={124} y={30} size={6} end fill={GREY}>Novo pedido</Text>
    <Text x={22} y={46} size={6} fill={GREY}>Produto</Text>
    <Text x={80} y={46} size={6} middle fill={GREY}>Na loja</Text>
    <Text x={110} y={46} size={6} middle fill={GREY}>Pedir</Text>
    {items.map(({ name, shelf, last, ask }, i) => {
      const y = 51 + i * 27;
      return (
        <g key={name}>
          <Box x={18} y={y} w={110} h={23} r={5} fill={DIM} />
          <Text x={24} y={y + 10} size={7.4} bold>{name}</Text>
          <Show at={at} from={1} wait={i}>
            <Text x={24} y={y + 18.5} size={5.6} fill={GREY}>último: {last}</Text>
          </Show>
          <Box x={69} y={y + 5} w={22} h={13} r={3} fill={DEEP} line={SOFT} />
          <Show at={at} wait={i * 3 + 2}>
            <Text x={80} y={y + 14} size={7.4} middle>{shelf}</Text>
          </Show>
          <Box x={98} y={y + 5} w={24} h={13} r={3} fill={DEEP} line={at === 1 ? AMBER : SOFT} />
          <Show at={at} from={1} wait={i + 3}>
            <Text x={110} y={y + 14} size={7.4} bold middle fill={AMBER}>{ask}</Text>
          </Show>
        </g>
      );
    })}
    <Button x={18} y={166} w={110} h={17} on={at !== 2}>
      {at > 2 ? "Enviado" : "Enviar pedido"}
    </Button>
    <Show at={at} from={2} to={2} wait={2}>
      <Box x={18} y={139} w={110} h={44} r={6} fill="#1D2A49" line={AMBER} />
      <Check x={26} y={152} />
      <Text x={38} y={154.5} size={7.4} bold>Rascunho guardado</Text>
      <Text x={26} y={166} size={6.2} fill={GREY}>Loja 12, 4 de 9 produtos</Text>
      <Text x={26} y={176.5} size={6.4} bold fill={AMBER}>Continuar de onde parei</Text>
    </Show>

    <path className="wire" data-on={at === 3 || undefined} d="M136 100H148" stroke={AMBER} strokeWidth={1.6} strokeDasharray="3 2.5" />
    <g className="aside" data-on={at === 3 || undefined}>
      <Box x={150} y={18} w={160} h={164} r={7} fill={DEEP} line={LINE} />
      <path d="M150 34H310" stroke={SOFT} />
      {[157, 163, 169].map((x) => (
        <circle key={x} cx={x} cy={26} r={1.7} fill={SOFT} />
      ))}
      <Text x={178} y={28.5} size={6.6} fill={GREY}>Pedidos de hoje</Text>
      <Show at={at} from={3}>
        <Box x={156} y={39} w={148} h={15} r={4} fill="#26355F" line={AMBER} />
        <Text x={162} y={49} size={7} bold>Loja 12</Text>
        <Text x={204} y={49} size={6} fill={GREY}>9 itens</Text>
      </Show>
      <Show at={at} from={3} wait={2}>
        <Text x={298} y={49} size={6.2} bold end fill={AMBER}>{at === 3 ? "Aprovado" : ""}</Text>
      </Show>
      {others.map(({ shop, count, y }) => (
        <g key={shop}>
          <Text x={162} y={y + 6} size={7}>{shop}</Text>
          <Text x={204} y={y + 6} size={6} fill={GREY}>{count}</Text>
          <Text x={298} y={y + 6} size={6.2} end fill={GREY}>Entregue</Text>
          <path d={`M160 ${y - 5}H300`} stroke={DIM} />
        </g>
      ))}
      <Text x={160} y={67} size={6} fill={GREY}>Conferência da Loja 12</Text>
      {[
        ["Trem", "24", "24"],
        ["Urso", "10", "8"],
      ].map(([name, asked, sent], i) => (
        <g key={name}>
          <Box x={156} y={72 + i * 20} w={148} h={16} r={4} fill={DIM} />
          <Text x={162} y={82.5 + i * 20} size={7}>{name}</Text>
          <Text x={222} y={82.5 + i * 20} size={6.2} fill={GREY}>pediu {asked}</Text>
          <Turn
            at={at}
            when={3}
            wait={4 + i}
            before={<Text x={298} y={82.5 + i * 20} size={7} end>{asked}</Text>}
            after={<Text x={298} y={82.5 + i * 20} size={7} bold end fill={i ? AMBER : PALE}>envia {sent}</Text>}
          />
        </g>
      ))}
      <Button x={226} y={116} w={78} h={17} on={at === 3}>Aprovar</Button>
      <Text x={160} y={127} size={6} fill={GREY}>1 quantidade ajustada</Text>
    </g>
    <Focus at={at} step={0} x={66} y={39} w={28} h={120} />
    <Focus at={at} step={1} x={95} y={39} w={30} h={120} />
  </>
);
