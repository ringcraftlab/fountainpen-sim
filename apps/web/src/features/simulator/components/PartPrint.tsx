import type { PartType, PrintColor, PrintPattern } from '@/types/domain';

/** 印刷のインク色。金属パーツより艶を抑えた色にする。 */
const PRINT_HEX: Record<PrintColor, string> = {
  gold: '#c8a243',
  silver: '#a3a7b0',
};

/** 5角の星 (中心 cx,cy・外径 r) */
function starPath(cx: number, cy: number, r: number, rot = 0): string {
  const inner = r * 0.42;
  const pts: string[] = [];
  for (let i = 0; i < 10; i++) {
    const rad = ((i * 36 - 90 + rot) * Math.PI) / 180;
    const rr = i % 2 === 0 ? r : inner;
    pts.push(`${(cx + rr * Math.cos(rad)).toFixed(2)} ${(cy + rr * Math.sin(rad)).toFixed(2)}`);
  }
  return `M ${pts.join(' L ')} Z`;
}

/** 4方向のきらめき */
function sparklePath(cx: number, cy: number, r: number): string {
  const k = r * 0.22;
  return `M ${cx} ${cy - r} Q ${cx + k} ${cy - k} ${cx + r} ${cy} Q ${cx + k} ${cy + k} ${cx} ${cy + r} Q ${cx - k} ${cy + k} ${cx - r} ${cy} Q ${cx - k} ${cy - k} ${cx} ${cy - r} Z`;
}

type Mark =
  | { k: 'star'; x: number; y: number; r: number; rot?: number; outline?: boolean }
  | { k: 'spark'; x: number; y: number; r: number }
  | { k: 'dot'; x: number; y: number; r: number };

/**
 * 蓋 (x 28-72, y 40-248) の星柄。開口側 (下) ほど密になり、上はまばら。
 * クリップ (x 66-72) にかからないよう x ≤ 64 に収める。
 */
const CAP_STARS: Mark[] = [
  // 上: まばら
  { k: 'spark', x: 35, y: 74, r: 2.4 },
  { k: 'dot', x: 58, y: 82, r: 0.8 },
  { k: 'star', x: 34, y: 98, r: 3, outline: true },
  { k: 'dot', x: 46, y: 92, r: 0.7 },
  { k: 'spark', x: 60, y: 104, r: 2.2 },
  { k: 'star', x: 57, y: 130, r: 2.6, rot: 12 },
  { k: 'dot', x: 31, y: 134, r: 0.7 },
  // 中
  { k: 'star', x: 38, y: 150, r: 3.4, rot: -8 },
  { k: 'dot', x: 48, y: 142, r: 0.8 },
  { k: 'star', x: 56, y: 160, r: 5.2, rot: 10 },
  { k: 'spark', x: 33, y: 170, r: 2.3 },
  { k: 'star', x: 47, y: 178, r: 3, rot: 20 },
  { k: 'dot', x: 62, y: 178, r: 0.8 },
  { k: 'star', x: 35, y: 192, r: 4.2, rot: -14 },
  { k: 'spark', x: 56, y: 194, r: 2.5 },
  { k: 'dot', x: 45, y: 200, r: 0.8 },
  { k: 'star', x: 62, y: 203, r: 2.4 },
  // 下: 密
  { k: 'star', x: 31, y: 213, r: 4.8, rot: 6 },
  { k: 'star', x: 46, y: 210, r: 3.6, rot: -10 },
  { k: 'star', x: 58, y: 216, r: 4.2, outline: true },
  { k: 'star', x: 39, y: 226, r: 4.4, rot: 18 },
  { k: 'star', x: 53, y: 229, r: 5.6, rot: -4 },
  { k: 'star', x: 63, y: 231, r: 3, rot: 25 },
  { k: 'star', x: 31, y: 239, r: 3.6, outline: true },
  { k: 'star', x: 44, y: 241, r: 4.4, rot: 30 },
  { k: 'star', x: 58, y: 242, r: 3.8, outline: true },
  { k: 'dot', x: 37, y: 205, r: 0.8 },
  { k: 'dot', x: 50, y: 219, r: 0.7 },
];

function MarkShape({ m, fill }: { m: Mark; fill: string }) {
  if (m.k === 'dot') return <circle cx={m.x} cy={m.y} r={m.r} fill={fill} />;
  if (m.k === 'spark') return <path d={sparklePath(m.x, m.y, m.r)} fill={fill} />;
  const d = starPath(m.x, m.y, m.r, m.rot);
  return m.outline ? (
    <path d={d} fill="none" stroke={fill} strokeWidth={0.6} strokeLinejoin="round" />
  ) : (
    <path d={d} fill={fill} />
  );
}

/** 流れ星 (頭を左下、尾を右上へ) */
function ShootingStar({ fill }: { fill: string }) {
  return (
    <g>
      <path d={starPath(41, 121, 2.6, -20)} fill={fill} />
      <path d="M 43 118.5 L 53 110 L 52 108.6 Z" fill={fill} />
      <path d="M 44 120.5 L 55 113 L 54.4 111.6 Z" fill={fill} />
      <path d="M 42.5 116.8 L 50 108.4 L 48.8 107.6 Z" fill={fill} />
    </g>
  );
}

/** 蓋の星柄を <g> で返す。PartShape と同じ 100x600 座標。 */
export function CapStarsGroup({ fill }: { fill: string }) {
  return (
    <g>
      {CAP_STARS.map((m, i) => (
        <MarkShape key={i} m={m} fill={fill} />
      ))}
      <ShootingStar fill={fill} />
    </g>
  );
}

interface Props {
  type: PartType;
  print: PrintPattern;
  printColor: PrintColor;
}

/**
 * パーツの上に重ねる印刷層。PartShape と同じ viewBox 100x600。
 * 本体は clear/milky で半透明にするが、印刷は不透明なので別の層にしている。
 * 今は蓋の星柄だけ。
 */
export function PartPrint({ type, print, printColor }: Props) {
  if (type !== 'cap' || print !== 'stars') return null;
  return (
    <svg
      viewBox="0 0 100 600"
      preserveAspectRatio="xMidYMid meet"
      className="pointer-events-none"
    >
      <CapStarsGroup fill={PRINT_HEX[printColor]} />
    </svg>
  );
}

/** 色見本 (丸) に重ねる小さな星 */
export function SwatchStars({ printColor }: { printColor: PrintColor }) {
  const fill = PRINT_HEX[printColor];
  return (
    <svg viewBox="0 0 40 40" className="absolute inset-0 w-full h-full pointer-events-none">
      <path d={starPath(14, 25, 6, -8)} fill={fill} />
      <path d={starPath(27, 15, 4.2, 14)} fill={fill} />
      <path d={starPath(28, 29, 3.4, 30)} fill="none" stroke={fill} strokeWidth={0.9} />
      <path d={sparklePath(13, 12, 2.6)} fill={fill} />
    </svg>
  );
}
