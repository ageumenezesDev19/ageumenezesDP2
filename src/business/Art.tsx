/**
 * Small drawings of what he builds, in the line style of his cover. The classes
 * say how a part moves when its window is chosen; the stylesheet does the moving.
 */
const LINE = "#7F95CC";
const SOFT = "#33477A";
const PALE = "#DCE4F7";
const AMBER = "#F59E0B";

const Bar = ({ x, y, w, h = 4, fill = LINE, className }: { x: number; y: number; w: number; h?: number; fill?: string; className?: string }) => (
  <rect className={className} x={x} y={y} width={w} height={h} rx={h / 2 > 2 ? 2 : h / 2} fill={fill} />
);

const Site = () => (
  <>
    <Bar x={12} y={9} w={14} h={5} fill={AMBER} />
    <Bar x={92} y={10} w={14} h={3} />
    <Bar x={111} y={10} w={14} h={3} />
    <rect x={132} y={7} width={18} height={9} rx={2} fill="none" stroke={AMBER} />
    <Bar className="grow-x" x={12} y={27} w={58} h={7} fill={PALE} />
    <Bar className="grow-x" x={12} y={38} w={42} h={7} fill={PALE} />
    <rect className="press" x={12} y={52} width={28} height={9} rx={2} fill={AMBER} />
    <g className="rise">
      <rect x={82} y={24} width={68} height={38} rx={3} fill="#1D2A49" stroke={LINE} />
      <path d="M82 58L103 39L116 50L128 41L150 58" fill="none" stroke={LINE} strokeLinejoin="round" />
      <circle cx={137} cy={33} r={4} fill={AMBER} />
    </g>
    {[12, 60, 108].map((x) => (
      <rect key={x} className="rise" x={x} y={71} width={42} height={15} rx={2} fill={SOFT} />
    ))}
  </>
);

const Panel = () => (
  <>
    <rect width={32} height={92} fill="#111A30" />
    <Bar x={7} y={9} w={17} h={5} fill={AMBER} />
    {[22, 32, 42, 52].map((y, i) => (
      <Bar key={y} x={7} y={y} w={[18, 14, 19, 12][i]} h={3} />
    ))}
    {[40, 80, 120].map((x) => (
      <g key={x}>
        <rect x={x} y={8} width={34} height={17} rx={2} fill="#1D2A49" />
        <Bar x={x + 5} y={12} w={12} h={2} />
        <Bar x={x + 5} y={17} w={20} h={4} fill={PALE} />
      </g>
    ))}
    {[18, 27, 15, 38, 25, 45, 33].map((h, i) => (
      <rect key={i} className="grow-y" x={42 + i * 9} y={84 - h} width={6} height={h} rx={1} fill={i === 5 ? AMBER : LINE} />
    ))}
    {[34, 47, 60, 73].map((y, i) => (
      <g key={y} className="rise">
        <rect x={110} y={y} width={44} height={10} rx={2} fill={i ? "#1D2A49" : AMBER} />
        <Bar x={115} y={y + 3.5} w={20} h={3} fill={i ? LINE : "#0B1120"} />
      </g>
    ))}
  </>
);

const Apps = () => (
  <>
    <rect x={44} y={10} width={106} height={62} rx={4} fill="#111A30" stroke={LINE} />
    <path d="M36 80H158" stroke={LINE} strokeWidth={3} strokeLinecap="round" />
    <Bar x={78} y={20} w={52} h={5} fill={PALE} />
    {[33, 43, 53].map((y) => (
      <Bar key={y} className="grow-x" x={78} y={y} w={62} h={4} fill={SOFT} />
    ))}
    <g className="rise">
      <rect x={14} y={14} width={42} height={74} rx={6} fill="#17213A" stroke={PALE} />
      <Bar x={29} y={19} w={12} h={2} />
      <rect x={20} y={27} width={30} height={15} rx={2} fill={SOFT} />
      <Bar x={20} y={48} w={30} h={3} />
      <Bar x={20} y={55} w={21} h={3} />
      <rect className="press" x={20} y={70} width={30} height={10} rx={3} fill={AMBER} />
    </g>
  </>
);

const Links = () => (
  <>
    <path d="M52 30H80M52 66H80M108 48H80V30M80 66V48" fill="none" stroke={LINE} />
    {[
      [14, 17],
      [14, 53],
    ].map(([x, y]) => (
      <g key={y}>
        <rect x={x} y={y} width={38} height={26} rx={4} fill="#1D2A49" stroke={LINE} />
        <Bar x={x + 7} y={y + 7} w={16} h={3} fill={PALE} />
        <Bar x={x + 7} y={y + 14} w={24} h={3} />
      </g>
    ))}
    <rect x={108} y={31} width={40} height={34} rx={4} fill="#1D2A49" stroke={AMBER} />
    <path d="M119 48L126 55L138 41" fill="none" stroke={AMBER} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" />
    <circle className="travel" r={3.4} fill={AMBER} />
    <circle className="travel late" r={3.4} fill={PALE} />
  </>
);

const Table = () => (
  <>
    <rect x={10} y={9} width={140} height={13} rx={2} fill={SOFT} />
    {[16, 50, 92, 124].map((x, i) => (
      <Bar key={x} x={x} y={14} w={[18, 28, 20, 18][i]} h={3} fill={PALE} />
    ))}
    {[28, 41, 54, 67, 80].map((y, r) => (
      <g key={y} className="rise">
        {r === 1 && <rect x={10} y={y - 4} width={140} height={12} rx={2} fill="#2A3A66" />}
        <Bar x={16} y={y} w={[14, 18, 12, 16, 13][r]} h={4} fill={r === 1 ? AMBER : LINE} />
        <Bar x={50} y={y} w={[30, 24, 33, 20, 28][r]} h={4} fill={r === 1 ? PALE : LINE} />
        {r === 1 ? (
          <Bar x={92} y={y} w={22} h={4} fill={PALE} />
        ) : (
          [0, 1, 2, 3].map((i) => <circle key={i} cx={94 + i * 6} cy={y + 2} r={1.7} fill={SOFT} />)
        )}
        <Bar x={124} y={y} w={[18, 14, 20, 16, 18][r]} h={4} fill={r === 1 ? PALE : SOFT} />
      </g>
    ))}
  </>
);

const Reader = () => (
  <>
    <rect x={12} y={8} width={62} height={76} rx={3} fill="#1D2A49" />
    {[16, 24, 32, 56, 64, 72].map((y, i) => (
      <Bar key={y} x={19} y={y} w={[46, 40, 48, 44, 48, 30][i]} h={3} />
    ))}
    <rect className="grow-x" x={17} y={39} width={52} height={12} rx={2} fill={AMBER} />
    <Bar x={21} y={43.5} w={42} h={3} fill="#0B1120" />
    <path className="draw" d="M69 45C82 45 78 57 92 57" fill="none" stroke={AMBER} strokeWidth={1.5} pathLength={1} />
    <rect x={100} y={12} width={48} height={16} rx={6} fill={SOFT} />
    <Bar x={108} y={18.5} w={31} h={3} fill={PALE} />
    <g className="rise">
      <rect x={92} y={37} width={58} height={40} rx={6} fill="#17213A" stroke={PALE} />
      <Bar x={101} y={46} w={38} h={3} fill={PALE} />
      <Bar x={101} y={54} w={42} h={3} fill={PALE} />
      <Bar x={101} y={65} w={16} h={5} fill={AMBER} />
    </g>
  </>
);

const AREA_ART = [Site, Panel, Apps, Links, Table, Reader];

export function AreaArt({ area }: { area: number }) {
  const Drawing = AREA_ART[area];
  return (
    <svg className="art" viewBox="0 0 160 92" aria-hidden="true">
      <Drawing />
    </svg>
  );
}
