import { C, Land, Region, Spot, Title, Txt, Clouds, Stars, Frame, Portal, Seal } from "../art/prims";
import { Palace, Pagoda, House, Tree, World } from "../art/icons";
import { circle, coastPts, spline, scatter, peaks, rng, riverPath, sector, star, type Pt } from "../art/gen";
import { bboxOf, type PlateDef } from "./types";

/** 多边形被竖线 x=X 截取左半 */
function clipLeft(pts: Pt[], X: number): Pt[] {
  const out: Pt[] = [];
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const ina = a[0] <= X, inb = b[0] <= X;
    if (ina) out.push(a);
    if (ina !== inb) {
      const t = (X - a[0]) / (b[0] - a[0]);
      out.push([X, a[1] + (b[1] - a[1]) * t]);
    }
  }
  return out;
}
function polyD(p: Pt[]) {
  return "M" + p.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L") + "Z";
}

/* ═════════════════════ 世界海 ═════════════════════ */
const SH_X = { cx: 1060, cy: 470, r: 56 };
const shihai: PlateDef = {
  W: 1600, H: 1000,
  regions: { xianjie: { x: SH_X.cx - SH_X.r, y: SH_X.cy - SH_X.r, w: SH_X.r * 2, h: SH_X.r * 2 } },
  Render: ({ ctx }) => {
    const pts = scatter([[40, 200], [1560, 200], [1560, 880], [40, 880]], 260, 91, 34).filter(([x, y]) => (x - SH_X.cx) ** 2 + (y - SH_X.cy) ** 2 > 130 * 130);
    const R = rng(92);
    return (
      <g>
        <rect x={0} y={170} width={1600} height={740} fill="url(#seigaiha)" opacity="0.8" pointerEvents="none" />
        <rect x={0} y={170} width={1600} height={740} fill={C.azure} opacity="0.08" pointerEvents="none" />
        <path d="M0 170H1600M0 910H1600" stroke={C.goldMid} strokeWidth="1" pointerEvents="none" />
        {pts.map((p, i) => <World key={i} x={p[0]} y={p[1]} r={3 + R() * R() * 16} seed={i} kind={i % 29 === 0 ? 2 : i % 37 === 0 ? 1 : 0} />)}
        <circle cx={SH_X.cx} cy={SH_X.cy} r={SH_X.r * 3} fill="url(#g-glow-jade)" pointerEvents="none" />
        <circle cx={SH_X.cx} cy={SH_X.cy} r={SH_X.r + 18} fill="none" stroke={C.goldHi} strokeWidth="1" strokeDasharray="2 5" className="spin-dash" pointerEvents="none" />
        <Region id="xianjie" d={circle(SH_X.cx, SH_X.cy, SH_X.r)} ctx={ctx} label="仙界">
          <circle cx={SH_X.cx} cy={SH_X.cy} r={SH_X.r} fill={C.jade} fillOpacity="0.35" stroke={C.goldHi} strokeWidth="2" />
          <path d={spline(coastPts(SH_X.cx, SH_X.cy, SH_X.r * 0.7, SH_X.r * 0.48, 79, { wob: 0.25 }))} fill="url(#hatch-jade)" stroke={C.gold} strokeWidth="1" />
        </Region>
        <Spot x={SH_X.cx + 40} y={SH_X.cy - 40} name="妖尊所栖之界" note="亿万之一 · 法则完善，可成仙" side="r" len={110} ctx={ctx} size={24} mark="none" />
        <Title x={800} y={110} name="世界海" sub="人间之主体 · 亿万个仙界大小的世界" size={70} fill={C.moon} />
        <Txt x={800} y={960} size={15} fill={C.silk} ls={2} op={0.8}>各世界自有其法则，互不统属 · 元始（仙王）有能力在界海中行进</Txt>
        <Portal x={130} y={60} label="人间" to="renjian" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 仙界 ═════════════════════ */
const XJ_PTS = coastPts(800, 530, 650, 350, 79, { wob: 0.22, lobes: 3 });
const XJ_B = { cx: 960, cy: 560, rx: 110, ry: 72 };
const xianjie: PlateDef = {
  W: 1600, H: 1000,
  regions: { biguandi: { x: XJ_B.cx - XJ_B.rx, y: XJ_B.cy - XJ_B.ry, w: XJ_B.rx * 2, h: XJ_B.ry * 2 } },
  Render: ({ ctx }) => {
    const d = spline(XJ_PTS);
    const ms = [peaks(260, 470, 10, 1.4, 81), peaks(1120, 380, 11, 1.2, 82), peaks(600, 800, 9, 1.1, 83), peaks(1200, 760, 7, 1, 84)];
    const bd = spline(coastPts(XJ_B.cx, XJ_B.cy, XJ_B.rx, XJ_B.ry, 89, { wob: 0.12 }));
    const trees = scatter(XJ_PTS.map(([x, y]) => [800 + (x - 800) * 0.8, 530 + (y - 530) * 0.75] as Pt), 40, 85, 50).filter(([x, y]) => Math.abs(x - XJ_B.cx) > 140 || Math.abs(y - XJ_B.cy) > 100);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={90} seed={33} />
        <Land d={d} tone="jade" glow />
        {ms.map((m, i) => (
          <g key={i} pointerEvents="none">
            <path d={m.outline} fill={C.ink} fillOpacity="0.5" stroke={C.gold} strokeWidth="1.4" />
            <path d={m.hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
        ))}
        <path d={riverPath([[200, 640], [380, 600], [560, 680], [760, 640], [960, 700], [1180, 640], [1380, 680]])} fill="none" stroke="url(#g-river)" strokeWidth="3.5" pointerEvents="none" />
        {trees.map((p, i) => <Tree key={i} x={p[0]} y={p[1]} s={0.9} seed={i} />)}
        <Clouds items={[[260, 220, 1.1], [1400, 260, 1, true], [760, 280, 0.8]]} />
        <Region id="biguandi" d={bd} ctx={ctx} label="妖尊闭关地">
          <path d={bd} fill={C.ink} fillOpacity="0.75" />
          <path d={bd} fill="url(#hatch-fine)" />
          <path d={bd} fill="none" stroke={C.goldHi} strokeWidth="1.6" strokeDasharray="6 4" />
          <Pagoda x={XJ_B.cx} y={XJ_B.cy + 26} s={0.42} />
          <Txt x={XJ_B.cx} y={XJ_B.cy + XJ_B.ry + 28} size={22} fill={C.goldHi} ls={4} weight={600}>妖尊闭关地</Txt>
          <Txt x={XJ_B.cx} y={XJ_B.cy + XJ_B.ry + 48} size={13} fill={C.silk} ls={2}>塔弃置于此</Txt>
        </Region>
        <Palace x={1160} y={300} s={1.1} />
        <Spot x={1160} y={222} name="太虚殿" note="破塔后接触 · 绝世天才交手处" side="r" len={70} ctx={ctx} size={22} mark="dot" />
        {[[390, 700], [430, 712], [410, 684], [452, 694]].map(([x, y], i) => <House key={i} x={x} y={y} s={0.9} />)}
        <Spot x={420} y={680} name="瑞梦府 · 迁址" note="原在清乐天，破塔后孟古整体搬来立教" side="l" len={56} ctx={ctx} size={20} />
        <Title x={720} y={160} name="仙界" sub="妖尊所栖之大界 · 真实的世界" size={88} />
        <Txt x={800} y={950} size={15} fill={C.silk} ls={2} op={0.8}>塔中众生穷尽一生走不到人道顶点 —— 此处才是真实的世界 · 法则完善，可渡劫成仙</Txt>
        <Portal x={130} y={60} label="世界海" to="shihai" ctx={ctx} dir="u" />
        <Seal x={1520} y={90} text="仙界" s={32} col={C.cin} />
      </g>
    );
  },
};

/* ═════════════════════ 妖尊闭关地 ═════════════════════ */
const BG_T = { x: 780, y: 520, w: 40, h: 62 };
const biguandi: PlateDef = {
  W: 1600, H: 1000,
  regions: { yaozunta: BG_T },
  Render: ({ ctx }) => {
    const rings = [440, 360, 290, 230];
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={60} seed={51} />
        {rings.map((r, i) => <circle key={r} cx={800} cy={540} r={r} fill={i === 0 ? C.ink : "none"} fillOpacity={0.45} stroke={i === 0 ? C.gold : C.goldGhost} strokeWidth={i === 0 ? 1.6 : 0.9} strokeDasharray={i === 0 ? undefined : "2 6"} pointerEvents="none" />)}
        <circle cx={800} cy={540} r={440} fill="url(#hatch-fine)" opacity="0.4" pointerEvents="none" />
        <circle cx={800} cy={540} r={440} fill="url(#g-void)" pointerEvents="none" />
        <circle cx={800} cy={550} r={110} fill="url(#g-glow)" pointerEvents="none" />
        <Region id="yaozunta" d={`M${BG_T.x - 6} ${BG_T.y - 8}H${BG_T.x + BG_T.w + 6}V${BG_T.y + BG_T.h + 6}H${BG_T.x - 6}Z`} ctx={ctx} label="妖尊塔">
          <Pagoda x={800} y={BG_T.y + BG_T.h} s={0.6} />
        </Region>
        <Spot x={826} y={520} name="妖尊塔" note="一位妖族真仙遗弃之塔 · 共八十一层世界" side="r" len={120} ctx={ctx} size={24} mark="none" />
        <Txt x={800} y={1000 - 330} size={15} fill={C.gold} ls={8}>一 片 废 弃 的 空 间</Txt>
        {/* 闭关之所 */}
        <g pointerEvents="none">
          <circle cx={1350} cy={260} r={150} fill="url(#g-glow-jade)" />
          {[60, 90, 120].map((r) => <circle key={r} cx={1350} cy={260} r={r} fill="none" stroke={C.jadeHi} strokeWidth="0.8" strokeDasharray="1 6" />)}
          <path d={star(1350, 260, 26, 10, 8)} fill={C.ink} stroke={C.jadeHi} strokeWidth="1.3" />
        </g>
        <Spot x={1350} y={260} name="妖尊 · 闭关" note="身处这片可以成仙的大界之中" side="b" len={150} ctx={ctx} size={20} mark="none" col={C.jadeHi} />
        {/* 比例 */}
        <g transform="translate(200 820)" pointerEvents="none">
          <circle cx={0} cy={0} r={46} fill={C.azure} fillOpacity="0.2" stroke={C.gold} strokeWidth="1.2" />
          <path d="M-40 -10Q0 -30 40 -10M-44 12Q0 -4 44 12" fill="none" stroke={C.goldMid} strokeWidth="0.8" />
          <rect x={76} y={18} width={6} height={16} rx={2} fill="none" stroke={C.goldHi} strokeWidth="1.2" />
          <rect x={77.5} y={14} width={3} height={4} fill={C.goldHi} />
          <Txt x={0} y={74} size={13} fill={C.silk}>此界</Txt>
          <Txt x={79} y={58} size={13} fill={C.silk}>塔</Txt>
        </g>
        <Txt x={420} y={812} size={15} fill={C.silk} anchor="start" ls={2}>塔与此界之比，约如矿泉水瓶之于地球</Txt>
        <Txt x={420} y={836} size={13} fill={C.silk} anchor="start" ls={2} op={0.75}>图示已作放大</Txt>
        <Title x={800} y={110} name="妖尊闭关地" sub="塔之所在" size={64} />
        <Txt x={800} y={960} size={14} fill={C.silk} ls={2} op={0.8} cls="fine">塔中是亿万生灵的全部宇宙；而在这里，它只是一件被放下太久、忘了收走的旧物</Txt>
        <Portal x={130} y={60} label="仙界" to="xianjie" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 妖尊塔 ═════════════════════ */
const TW = { top: 210, bot: 1230, wTop: 120, wBot: 300, cx: 330 };
const TW_LAYER = 47; // 示意：自下而上
const TW_LENS = { cx: 700, cy: 0, r: 135 };
{
  const y = TW.bot - ((TW_LAYER + 0.5) / 81) * (TW.bot - TW.top);
  TW_LENS.cy = y - 40;
}
const yaozunta: PlateDef = {
  W: 900, H: 1400,
  regions: { sanshiliu: { x: TW_LENS.cx - TW_LENS.r, y: TW_LENS.cy - TW_LENS.r * 0.68, w: TW_LENS.r * 2, h: TW_LENS.r * 1.36 } },
  Render: ({ ctx }) => {
    const H = TW.bot - TW.top;
    const hwAt = (y: number) => TW.wTop + ((y - TW.top) / H) * (TW.wBot - TW.wTop);
    const layers = Array.from({ length: 81 }, (_, i) => {
      const y0 = TW.bot - (i / 81) * H, y1 = TW.bot - ((i + 1) / 81) * H;
      return { i, y0, y1, w0: hwAt(y0), w1: hwAt(y1) };
    });
    const L = layers[TW_LAYER];
    const lensBox = shihaiLensPath();
    function shihaiLensPath() {
      return `M${TW_LENS.cx - TW_LENS.r} ${TW_LENS.cy}A${TW_LENS.r} ${TW_LENS.r * 0.68} 0 1 0 ${TW_LENS.cx + TW_LENS.r} ${TW_LENS.cy}A${TW_LENS.r} ${TW_LENS.r * 0.68} 0 1 0 ${TW_LENS.cx - TW_LENS.r} ${TW_LENS.cy}Z`;
    }
    return (
      <g>
        <Stars x={0} y={0} w={900} h={1400} n={80} seed={61} />
        <ellipse cx={TW.cx} cy={TW.bot} rx={420} ry={60} fill="url(#g-glow)" opacity="0.5" pointerEvents="none" />
        {/* 塔身 */}
        <g pointerEvents="none">
          <path d={`M${TW.cx - TW.wBot} ${TW.bot}L${TW.cx - TW.wTop} ${TW.top}H${TW.cx + TW.wTop}L${TW.cx + TW.wBot} ${TW.bot}Z`} fill={C.ink} fillOpacity="0.8" stroke={C.gold} strokeWidth="2" />
          {layers.map((l) => (
            <line key={l.i} x1={TW.cx - l.w1} y1={l.y1} x2={TW.cx + l.w1} y2={l.y1} stroke={l.i % 9 === 8 ? C.gold : C.goldDim} strokeWidth={l.i % 9 === 8 ? 1.4 : 0.5} opacity={l.i % 9 === 8 ? 1 : 0.7} />
          ))}
          {layers.filter((l) => l.i % 9 === 8).map((l) => (
            <path key={"e" + l.i} d={`M${TW.cx - l.w1 - 46} ${l.y1 + 8}Q${TW.cx - l.w1 - 10} ${l.y1 + 2} ${TW.cx - l.w1 + 4} ${l.y1 - 10}H${TW.cx + l.w1 - 4}Q${TW.cx + l.w1 + 10} ${l.y1 + 2} ${TW.cx + l.w1 + 46} ${l.y1 + 8}`} fill={C.ink} stroke={C.goldHi} strokeWidth="1.5" />
          ))}
          <path d={`M${TW.cx} ${TW.top - 10}V${TW.top - 120}M${TW.cx - 10} ${TW.top - 40}H${TW.cx + 10}M${TW.cx - 7} ${TW.top - 70}H${TW.cx + 7}M${TW.cx - 4} ${TW.top - 95}H${TW.cx + 4}`} stroke={C.goldHi} strokeWidth="2" />
          <path d={`M${TW.cx - TW.wTop - 40} ${TW.top + 4}Q${TW.cx - TW.wTop} ${TW.top - 4} ${TW.cx - TW.wTop + 10} ${TW.top - 22}H${TW.cx + TW.wTop - 10}Q${TW.cx + TW.wTop} ${TW.top - 4} ${TW.cx + TW.wTop + 40} ${TW.top + 4}`} fill={C.ink} stroke={C.goldHi} strokeWidth="1.6" />
          {/* 塔门 */}
          <path d={`M${TW.cx - 46} ${TW.bot}V${TW.bot - 70}Q${TW.cx} ${TW.bot - 120} ${TW.cx + 46} ${TW.bot - 70}V${TW.bot}`} fill="#000" fillOpacity="0.6" stroke={C.goldHi} strokeWidth="1.8" />
          <path d={`M${TW.cx} ${TW.bot}V${TW.bot - 92}`} stroke={C.goldMid} strokeWidth="1" />
        </g>
        {/* 层号刻度 */}
        {[1, 9, 18, 27, 36, 45, 54, 63, 72, 81].map((n) => {
          const y = TW.bot - ((n - 0.5) / 81) * H;
          return <Txt key={n} x={TW.cx - hwAt(y) - 58} y={y + 5} size={13} fill={C.goldMid} anchor="end">{n}</Txt>;
        })}
        {/* 卅六天之层 */}
        <path d={`M${TW.cx - L.w0} ${L.y0}L${TW.cx - L.w1} ${L.y1}H${TW.cx + L.w1}L${TW.cx + L.w0} ${L.y0}Z`} fill={C.cin} stroke={C.cinHi} strokeWidth="1.5" className="pulse" pointerEvents="none" />
        <path d={`M${TW.cx + L.w0} ${L.y1}L${TW_LENS.cx - TW_LENS.r * 0.92} ${TW_LENS.cy - TW_LENS.r * 0.3}M${TW.cx + L.w0} ${L.y0}L${TW_LENS.cx - TW_LENS.r * 0.92} ${TW_LENS.cy + TW_LENS.r * 0.3}`} stroke={C.cinHi} strokeWidth="1" strokeDasharray="3 3" pointerEvents="none" />
        <Region id="sanshiliu" d={lensBox} ctx={ctx} label="三十六重天">
          <path d={lensBox} fill={C.ink} fillOpacity="0.9" stroke={C.cinHi} strokeWidth="2" />
          {Array.from({ length: 12 }, (_, i) => (
            <ellipse key={i} cx={TW_LENS.cx} cy={TW_LENS.cy - 66 + i * 12} rx={TW_LENS.r * (i < 2 ? 0.7 : 0.5 + (i % 3) * 0.06)} ry={4} fill="none" stroke={i < 2 ? C.goldHi : C.gold} strokeWidth={i < 2 ? 1.3 : 0.7} opacity={i < 2 ? 1 : 0.7} />
          ))}
          <Txt x={TW_LENS.cx} y={TW_LENS.cy + TW_LENS.r * 0.68 + 30} size={24} fill={C.cinHi} ls={4} weight={600}>三十六重天</Txt>
          <Txt x={TW_LENS.cx} y={TW_LENS.cy + TW_LENS.r * 0.68 + 52} size={13} fill={C.silk}>八十一层之一 · 孟古所生之层</Txt>
        </Region>
        <Spot x={TW.cx} y={TW.bot - 60} name="塔门" note="大圣尊所掌" side="r" len={250} ctx={ctx} size={22} mark="dot" />
        <Spot x={TW.cx + 160} y={TW.bot - 300} name="其余八十层" note="皆如三十六重天般大" side="r" len={130} ctx={ctx} size={18} mark="dot" fine />
        <Title x={450} y={84} name="妖尊塔" sub="八十一层世界" size={66} />
        <Txt x={450} y={1300} size={17} fill={C.cinHi} ls={4}>塔堕末法 · 寿命剧减 · 成仙无门</Txt>
        <Txt x={450} y={1330} size={12.5} fill={C.silk} ls={2} op={0.75}>层序原纲未详，红层仅示意 · 唯从出口离开或打破塔身方可至外界</Txt>
        <Portal x={110} y={1370} label="闭关地" to="biguandi" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 三十六重天 ═════════════════════ */
const S36 = { cx: 620, top: 140, wall: 300, bot: 900 };
const S36_QL_IDX = 16; // 下三十三重天中处中等者（示意）
const S36_LENS = { cx: 1250, cy: 0, r: 140 };
function s36y(i: number) {
  // i: 0..32 下三十三重（0 为最高）
  return S36.wall + 40 + i * ((S36.bot - S36.wall - 40) / 32);
}
S36_LENS.cy = s36y(S36_QL_IDX);
const sanshiliu: PlateDef = {
  W: 1600, H: 1000,
  regions: {
    shangsan: { x: S36.cx - 470, y: S36.top - 30, w: 940, h: 170 },
    qingle: { x: S36_LENS.cx - S36_LENS.r, y: S36_LENS.cy - S36_LENS.r, w: S36_LENS.r * 2, h: S36_LENS.r * 2 },
  },
  Render: ({ ctx }) => {
    const top3 = [0, 1, 2].map((i) => ({ y: S36.top + 10 + i * 46, rx: 450 - i * 18 }));
    const qy = s36y(S36_QL_IDX);
    const upD = `M${S36.cx - 470} ${S36.top - 30}H${S36.cx + 470}V${S36.top + 140}H${S36.cx - 470}Z`;
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={120} seed={36} />
        <Region id="shangsan" d={upD} ctx={ctx} label="上三重天">
          <ellipse cx={S36.cx} cy={S36.top + 56} rx={520} ry={110} fill="url(#g-glow)" opacity="0.6" />
          {top3.map((t, i) => (
            <g key={i}>
              <ellipse cx={S36.cx} cy={t.y} rx={t.rx} ry={22} fill={C.gold} fillOpacity="0.12" stroke={C.goldHi} strokeWidth="1.8" />
              <ellipse cx={S36.cx} cy={t.y} rx={t.rx} ry={22} fill="url(#hatch-gold)" />
            </g>
          ))}
          <Txt x={S36.cx} y={S36.top - 34} size={20} fill={C.goldHi} ls={6} weight={600}>上三重天 · 垄断不死物质</Txt>
        </Region>
        <Txt x={S36.cx - 520} y={S36.top + 64} size={30} fill={C.goldHi} brush anchor="end">三</Txt>
        {/* 界壁 */}
        <g pointerEvents="none">
          <path d={`M${S36.cx - 560} ${S36.wall}H${S36.cx + 560}`} stroke={C.cinHi} strokeWidth="3" />
          <path d={`M${S36.cx - 560} ${S36.wall + 7}H${S36.cx + 560}`} stroke={C.cinHi} strokeWidth="1" strokeDasharray="10 6" className="flow-dash" />
          {Array.from({ length: 14 }, (_, i) => {
            const x = S36.cx - 520 + i * 80;
            return <path key={i} d={`M${x} ${S36.wall + 34}q-8 -14 0 -26q8 12 0 26`} fill="none" stroke={C.cinHi} strokeWidth="1" opacity="0.8" />;
          })}
        </g>
        <Spot x={S36.cx + 560} y={S36.wall} name="界壁" note="下界大能燃烧本源强攻处，终致谈判" side="r" len={30} ctx={ctx} size={20} col={C.cinHi} mark="ring" />
        {/* 下三十三重 */}
        {Array.from({ length: 33 }, (_, i) => {
          const y = s36y(i);
          const rx = 300 + Math.sin(i * 1.7) * 60 + (i % 5) * 12;
          const isQ = i === S36_QL_IDX;
          return (
            <ellipse key={i} cx={S36.cx} cy={y} rx={rx} ry={isQ ? 9 : 6} fill={isQ ? C.cin : C.ink} fillOpacity={isQ ? 0.5 : 0.6} stroke={isQ ? C.cinHi : C.gold} strokeWidth={isQ ? 1.8 : 0.8} opacity={isQ ? 1 : 0.75} pointerEvents="none" className={isQ ? "pulse" : undefined} />
          );
        })}
        <Txt x={S36.cx - 520} y={(S36.wall + S36.bot) / 2 + 30} size={30} fill={C.gold} brush anchor="end">三十三</Txt>
        <path d={`M${S36.cx + 380} ${qy}L${S36_LENS.cx - S36_LENS.r} ${S36_LENS.cy}`} stroke={C.cinHi} strokeWidth="1" strokeDasharray="3 3" pointerEvents="none" />
        <Region id="qingle" d={circle(S36_LENS.cx, S36_LENS.cy, S36_LENS.r)} ctx={ctx} label="清乐天">
          <circle cx={S36_LENS.cx} cy={S36_LENS.cy} r={S36_LENS.r} fill={C.ink} fillOpacity="0.92" stroke={C.cinHi} strokeWidth="2" />
          {Array.from({ length: 6 }, (_, k) => {
            const a = (k / 6) * Math.PI * 2 - Math.PI / 2;
            return <line key={k} x1={S36_LENS.cx} y1={S36_LENS.cy} x2={S36_LENS.cx + Math.cos(a) * S36_LENS.r * 0.7} y2={S36_LENS.cy + Math.sin(a) * S36_LENS.r * 0.7} stroke={C.gold} strokeWidth="0.8" />;
          })}
          <circle cx={S36_LENS.cx} cy={S36_LENS.cy} r={S36_LENS.r * 0.7} fill="none" stroke={C.gold} strokeWidth="1.2" />
          <path d={sector(S36_LENS.cx, S36_LENS.cy, 0, S36_LENS.r * 0.7, (-150 * Math.PI) / 180, (-90 * Math.PI) / 180)} fill={C.jade} fillOpacity="0.5" />
          <Txt x={S36_LENS.cx} y={S36_LENS.cy + S36_LENS.r + 32} size={26} fill={C.cinHi} ls={6} weight={600}>清乐天</Txt>
          <Txt x={S36_LENS.cx} y={S36_LENS.cy + S36_LENS.r + 54} size={13} fill={C.silk}>下三十三重天之一 · 中等之天</Txt>
        </Region>
        <Spot x={S36.cx} y={S36.bot + 4} name="下三十三重天" note="任其自生自灭 · 偶被挖掘人才" side="b" len={10} ctx={ctx} size={18} mark="none" />
        <Title x={1250} y={130} name="三十六重天" sub="妖尊塔八十一层之一" size={60} />
        <Txt x={800} y={990 - 18} size={14} fill={C.silk} ls={2} op={0.8} cls="fine">上界只取人才，不许回返 —— 孟古以破界符强行离去，公之于众 · 层序示意</Txt>
        <Portal x={110} y={60} label="妖尊塔" to="yaozunta" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 上三重天 ═════════════════════ */
const shangsan: PlateDef = {
  W: 1600, H: 640,
  regions: {},
  Render: ({ ctx }) => {
    const tiers = [
      { y: 190, rx: 640, n: "第三十六重天" },
      { y: 320, rx: 680, n: "第三十五重天" },
      { y: 450, rx: 720, n: "第三十四重天" },
    ];
    const motes = [[560, 180], [1000, 300], [760, 440], [1180, 170], [420, 330]];
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={640} n={70} seed={63} />
        {tiers.map((t, i) => (
          <g key={i} pointerEvents="none">
            <ellipse cx={800} cy={t.y + 18} rx={t.rx} ry={44} fill={C.ink} stroke={C.goldMid} strokeWidth="1" />
            <ellipse cx={800} cy={t.y} rx={t.rx} ry={44} fill={C.gold} fillOpacity="0.12" stroke={C.goldHi} strokeWidth="1.8" />
            <ellipse cx={800} cy={t.y} rx={t.rx} ry={44} fill="url(#hatch-gold)" />
            <Txt x={800 - t.rx + 70} y={t.y + 7} size={20} fill={C.goldHi} anchor="start" ls={3} weight={600}>{t.n}</Txt>
          </g>
        ))}
        {[[1060, 170], [1260, 310], [600, 440]].map(([x, y], i) => <Palace key={i} x={x} y={y + 14} s={0.6} />)}
        {motes.map(([x, y], i) => (
          <g key={i} pointerEvents="none">
            <circle cx={x} cy={y} r={26} fill="url(#g-glow)" className="breathe" />
            <path d={star(x, y, 7, 2.5, 4)} fill={C.goldHi} />
          </g>
        ))}
        <Spot x={1000} y={300} name="不死物质" note="所剩无几 · 为上界所垄断" side="t" len={60} ctx={ctx} size={20} mark="none" />
        <path d="M200 620V260" stroke={C.gold} strokeWidth="1.4" strokeDasharray="5 5" className="flow-up" pointerEvents="none" />
        <path d="M192 274L200 258L208 274" fill="none" stroke={C.goldHi} strokeWidth="1.6" pointerEvents="none" />
        <path d="M232 280V560M224 546L232 562L240 546" fill="none" stroke={C.cinHi} strokeWidth="1.2" opacity="0.7" pointerEvents="none" />
        <path d="M218 410L246 440M246 410L218 440" stroke={C.cinHi} strokeWidth="2.2" pointerEvents="none" />
        <Spot x={200} y={500} name="选才之路" note="只上不下 · 入选者不许回返" side="l" len={30} ctx={ctx} size={18} mark="none" />
        <Title x={800} y={70} name="上三重天" sub="面积宽广无比" size={54} />
        <Txt x={800} y={590} size={15} fill={C.silk} ls={2} op={0.85}>任由下界自生自灭 · 只取人才，不许回返</Txt>
        <Portal x={1480} y={590} label="三十六重天" to="sanshiliu" ctx={ctx} dir="d" />
      </g>
    );
  },
};

/* ═════════════════════ 清乐天 ═════════════════════ */
const QL = { cx: 600, cy: 520, r: 300 };
const QL_A0 = (-150 * Math.PI) / 180, QL_A1 = (-90 * Math.PI) / 180;
function sectorBox(): { x: number; y: number; w: number; h: number } {
  const pts: Pt[] = [[QL.cx, QL.cy]];
  for (let i = 0; i <= 20; i++) {
    const a = QL_A0 + ((QL_A1 - QL_A0) * i) / 20;
    pts.push([QL.cx + Math.cos(a) * QL.r, QL.cy + Math.sin(a) * QL.r]);
  }
  return bboxOf(pts);
}
const qingle: PlateDef = {
  W: 1200, H: 1000,
  regions: { jingan: sectorBox() },
  Render: ({ ctx }) => {
    const jd = sector(QL.cx, QL.cy, 0, QL.r, QL_A0, QL_A1);
    const jcx = QL.cx + Math.cos(-2.09) * QL.r * 0.6, jcy = QL.cy + Math.sin(-2.09) * QL.r * 0.6;
    const land = spline(coastPts(jcx, jcy, 62, 70, 97, { wob: 0.2 }));
    const swirl = Array.from({ length: 10 }, (_, i) => {
      const a = (i / 10) * Math.PI * 2, r = QL.r + 70 + (i % 3) * 22;
      return `M${QL.cx + Math.cos(a) * r} ${QL.cy + Math.sin(a) * r}a26 18 ${(a * 180) / Math.PI} 1 1 30 10`;
    }).join("");
    // 永泽山：远方（对向扇区）
    const fa = (60 * Math.PI) / 180;
    const fx = QL.cx + Math.cos(fa) * QL.r * 0.62, fy = QL.cy + Math.sin(fa) * QL.r * 0.62;
    const rx = QL.cx + Math.cos(-1.92) * QL.r * 0.3, ry = QL.cy + Math.sin(-1.92) * QL.r * 0.3;
    return (
      <g>
        <circle cx={QL.cx} cy={QL.cy} r={QL.r + 150} fill="url(#g-void)" pointerEvents="none" />
        <Stars x={60} y={120} w={1080} h={860} n={240} seed={64} />
        <path d={swirl} fill="none" stroke={C.goldDim} strokeWidth="1" pointerEvents="none" />
        <circle cx={QL.cx} cy={QL.cy} r={QL.r + 20} fill="none" stroke={C.goldDim} strokeDasharray="1 6" pointerEvents="none" />
        <g className="spot" onClick={(e) => { e.stopPropagation(); ctx.spot(e, "虚空星海 · 混沌", "清乐天之外则是虚空星海以及混沌。仙王境已能在混沌中立下自己的道场，演绎宇宙星空。"); }}>
          <path d={`${circle(QL.cx, QL.cy, QL.r + 150)}${circle(QL.cx, QL.cy, QL.r + 6)}`} fillRule="evenodd" fill="transparent" />
        </g>
        <circle cx={QL.cx} cy={QL.cy} r={QL.r} fill={C.ink} fillOpacity="0.55" stroke={C.gold} strokeWidth="2.2" pointerEvents="none" />
        {Array.from({ length: 6 }, (_, k) => {
          const a0 = -Math.PI / 2 + (k * Math.PI) / 3, a1 = a0 + Math.PI / 3;
          if (k === 5) return null;
          const mid = (a0 + a1) / 2;
          return (
            <g key={k} className="spot" onClick={(e) => { e.stopPropagation(); ctx.spot(e, "其他五大域", "靖安大陆与其他五大域共同组成清乐天。此五域之名与形，原纲未详。"); }}>
              <path d={sector(QL.cx, QL.cy, 0, QL.r, a0, a1)} fill="url(#hatch-cross)" stroke={C.goldMid} strokeWidth="1" />
              <Txt x={QL.cx + Math.cos(mid) * QL.r * (k === 2 ? 0.3 : 0.62)} y={QL.cy + Math.sin(mid) * QL.r * (k === 2 ? 0.3 : 0.62) + 6} size={16} fill={C.silk} op={0.7}>未详</Txt>
            </g>
          );
        })}
        <Region id="jingan" d={jd} ctx={ctx} label="靖安大陆">
          <path d={jd} fill={C.jade} fillOpacity="0.18" stroke={C.goldHi} strokeWidth="1.8" />
          <path d={land} fill={C.jade} fillOpacity="0.35" stroke={C.gold} strokeWidth="1.3" />
          <path d={land} fill="url(#hatch-jade)" />
          <Txt x={jcx} y={jcy + 8} size={22} fill={C.moon} ls={3} weight={600}>靖安大陆</Txt>
        </Region>
        <circle cx={QL.cx} cy={QL.cy} r={9} fill={C.goldHi} pointerEvents="none" />
        <path d={`M${rx} ${ry}Q${QL.cx + 60} ${QL.cy - 10} ${fx} ${fy}`} fill="none" stroke={C.gold} strokeWidth="1.4" strokeDasharray="4 6" className="flow-dash" pointerEvents="none" />
        <Txt x={QL.cx + 95} y={QL.cy + 52} size={13} fill={C.gold} ls={2} anchor="start">丘炀荐往</Txt>
        <Spot x={rx} y={ry} name="瑞梦府" note="入道之门 · 掌门丘炀，师兄宇正" side="r" len={56} ctx={ctx} size={19} />
        <Spot x={fx} y={fy} name="永泽山" note="远方更好的门派" side="r" len={50} ctx={ctx} size={19} />
        <Title x={600} y={86} name="清乐天" sub="六域 · 约当太阳系大小" size={60} />
        <Txt x={QL.cx} y={QL.cy + QL.r + 100} size={15} fill={C.silk} ls={3}>清乐天之外，则是虚空星海以及混沌</Txt>
        <Txt x={600} y={958} size={13} fill={C.silk} ls={2} op={0.75}>初入通天境即可数分钟横渡 · 二门方位原纲未详，姑依「近乡」「远方」之说志于此</Txt>
        <Portal x={110} y={60} label="卅六天" to="sanshiliu" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 靖安大陆 ═════════════════════ */
const JA_PTS = coastPts(800, 520, 650, 340, 97, { wob: 0.24, lobes: 4, n: 72 });
const JA_X = 600;
const JA_CY = clipLeft(JA_PTS, JA_X);
const jingan: PlateDef = {
  W: 1600, H: 1000,
  regions: { chengyang: bboxOf(JA_CY) },
  Render: ({ ctx }) => {
    const d = spline(JA_PTS);
    const cy = polyD(JA_CY);
    const ms = [peaks(860, 420, 9, 1.2, 98), peaks(1150, 600, 10, 1.1, 99), peaks(300, 470, 6, 1, 100)];
    const border = Array.from({ length: 30 }, (_, i) => [JA_X + Math.sin(i * 1.3) * 5, 100 + i * 28] as Pt);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={80} seed={97} />
        <Land d={d} tone="jade" glow />
        <path d={riverPath([[640, 260], [760, 380], [900, 500], [1000, 640], [1180, 760]])} fill="none" stroke="url(#g-river)" strokeWidth="3" pointerEvents="none" />
        {ms.slice(0, 2).map((m, i) => (
          <g key={i} pointerEvents="none">
            <path d={m.outline} fill={C.ink} fillOpacity="0.5" stroke={C.gold} strokeWidth="1.3" />
            <path d={m.hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
        ))}
        <Region id="chengyang" d={cy} ctx={ctx} label="承阳州">
          <path d={cy} fill={C.jade} fillOpacity="0.28" />
          <g pointerEvents="none">
            <path d={ms[2].outline} fill={C.ink} fillOpacity="0.5" stroke={C.gold} strokeWidth="1.3" />
            <path d={ms[2].hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
          <Txt x={360} y={590} size={42} fill={C.goldHi} brush ls={8}>承阳州</Txt>
          <Txt x={360} y={620} size={14} fill={C.silk} ls={2}>占靖安大陆三分之一</Txt>
          <circle cx={430} cy={680} r={6} fill={C.cinHi} />
        </Region>
        <path d={spline(border, false)} fill="none" stroke={C.cinHi} strokeWidth="1.6" strokeDasharray="10 4 2 4" clipPath="url(#clip-ja)" pointerEvents="none" />
        <clipPath id="clip-ja"><path d={d} /></clipPath>
        <Txt x={900} y={330} size={18} fill={C.silk} ls={3} op={0.8}>其余疆土 · 原纲未详</Txt>
        <Txt x={1120} y={800} size={18} fill={C.silk} ls={3} op={0.8}>其余疆土 · 原纲未详</Txt>
        <Title x={1040} y={150} name="靖安大陆" sub="清乐天六域之一" size={66} />
        <Txt x={800} y={950} size={14} fill={C.silk} ls={2} op={0.8} cls="fine">孟古自此地启程，此后走过塔层、界海与上苍，再未回到起点</Txt>
        <Portal x={110} y={60} label="清乐天" to="qingle" ctx={ctx} dir="u" />
        <Seal x={1520} y={90} text="靖安" s={30} />
      </g>
    );
  },
};

/* ═════════════════════ 承阳州 ═════════════════════ */
const CY_PTS = coastPts(800, 520, 620, 350, 101, { wob: 0.22, lobes: 4 });
const CY_V = { x: 840, y: 520, w: 150, h: 94 };
const chengyang: PlateDef = {
  W: 1600, H: 1000,
  regions: { yuanan: CY_V },
  Render: ({ ctx }) => {
    const d = spline(CY_PTS);
    const ms = [peaks(260, 430, 9, 1.2, 102), peaks(1100, 360, 10, 1.1, 103), peaks(1200, 740, 6, 1, 104)];
    const vd = `M${CY_V.x} ${CY_V.y + CY_V.h / 2}A${CY_V.w / 2} ${CY_V.h / 2} 0 1 0 ${CY_V.x + CY_V.w} ${CY_V.y + CY_V.h / 2}A${CY_V.w / 2} ${CY_V.h / 2} 0 1 0 ${CY_V.x} ${CY_V.y + CY_V.h / 2}Z`;
    const unknown = [[420, 700], [600, 300], [1240, 560], [700, 780]];
    return (
      <g>
        <Land d={d} tone="jade" glow />
        {ms.map((m, i) => (
          <g key={i} pointerEvents="none">
            <path d={m.outline} fill={C.ink} fillOpacity="0.5" stroke={C.gold} strokeWidth="1.3" />
            <path d={m.hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
        ))}
        <path d={riverPath([[300, 600], [520, 560], [700, 620], [900, 640], [1100, 600], [1380, 660]])} fill="none" stroke="url(#g-river)" strokeWidth="3.5" pointerEvents="none" />
        <path d={`M${CY_V.x + CY_V.w} ${CY_V.y + 50}Q1100 460 1300 470`} fill="none" stroke={C.gold} strokeWidth="1.2" strokeDasharray="2 6" pointerEvents="none" />
        {unknown.map(([x, y], i) => (
          <g key={i} pointerEvents="none" opacity="0.55">
            <circle cx={x} cy={y} r={14} fill="none" stroke={C.goldMid} strokeDasharray="2 3" />
            <circle cx={x} cy={y} r={3} fill={C.goldMid} />
          </g>
        ))}
        <Txt x={600} y={340} size={14} fill={C.silk} ls={2} op={0.75}>聚落 · 原纲未详</Txt>
        <Region id="yuanan" d={vd} ctx={ctx} label="远安村">
          <path d={vd} fill={C.ink} fillOpacity="0.55" stroke={C.goldHi} strokeWidth="1.6" />
          {[[880, 560], [905, 548], [930, 566], [955, 552], [900, 584], [948, 588]].map(([x, y], i) => <House key={i} x={x} y={y} s={0.55} />)}
          <Txt x={CY_V.x + CY_V.w / 2} y={CY_V.y + CY_V.h + 30} size={24} fill={C.goldHi} ls={6} weight={600}>远安村</Txt>
        </Region>
        <Clouds items={[[300, 230, 0.9], [1350, 240, 1, true]]} />
        <Title x={800} y={150} name="承阳州" sub="靖安大陆三分之一" size={68} />
        <Txt x={800} y={940} size={14} fill={C.silk} ls={2} op={0.8} cls="fine">众门派变换其本源气息之后，将他送入这里的一座村子</Txt>
        <Portal x={110} y={60} label="靖安大陆" to="jingan" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 远安村 ═════════════════════ */
const yuanan: PlateDef = {
  W: 1600, H: 1000,
  regions: {},
  Render: ({ ctx }) => {
    const R = rng(107);
    const fields: string[] = [];
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 3; j++) {
        const x = 200 + i * 120 + j * 18, y = 560 + j * 70;
        fields.push(`M${x} ${y}l110 -6l10 60l-112 6Z`);
      }
    const houses: [number, number, number][] = [[760, 430, 1], [840, 410, 1.1], [920, 440, 1], [700, 500, 0.95], [880, 500, 1], [980, 500, 1], [800, 570, 1], [1060, 450, 0.9], [640, 430, 0.9]];
    const trees = Array.from({ length: 26 }, (_, i) => [300 + R() * 1000, 260 + R() * 120 + (i % 2) * 380] as Pt);
    const road = riverPath([[820, 520], [1000, 600], [1180, 590], [1320, 640], [1520, 620]]);
    return (
      <g>
        <path d={spline(coastPts(800, 520, 700, 380, 107, { wob: 0.12 }))} fill={C.jade} fillOpacity="0.1" stroke={C.goldDim} strokeWidth="1.2" pointerEvents="none" />
        {fields.map((f, i) => <path key={i} d={f} fill="url(#hatch-jade)" stroke={C.goldMid} strokeWidth="0.9" pointerEvents="none" />)}
        <path d={riverPath([[120, 380], [380, 440], [520, 380], [640, 300], [900, 280], [1200, 230], [1500, 260]])} fill="none" stroke="url(#g-river)" strokeWidth="4" pointerEvents="none" />
        <path d={road} fill="none" stroke={C.gold} strokeWidth="2" strokeDasharray="6 5" className="flow-dash" pointerEvents="none" />
        <path d="M1500 606L1524 620L1500 634" fill="none" stroke={C.goldHi} strokeWidth="2" pointerEvents="none" />
        {trees.map((p, i) => <Tree key={i} x={p[0]} y={p[1]} s={1.2} seed={i} />)}
        {houses.map(([x, y, s], i) => <House key={i} x={x} y={y} s={s * 1.5} />)}
        <House x={600} y={560} s={2.3} col={C.goldHi} />
        <Spot x={600} y={516} name="村长家" note="收养孟古者" side="l" len={70} ctx={ctx} size={24} mark="dot" />
        <Txt x={1360} y={590} size={20} fill={C.goldHi} ls={4} weight={600}>由此启程</Txt>
        <Title x={800} y={150} name="远安村" sub="起点" size={76} />
        <Txt x={800} y={880} size={17} fill={C.silk} ls={2}>父为大寇，母为邪修，为众门派追杀而死；变换其本源气息后，送入此村。</Txt>
        <Txt x={800} y={918} size={17} fill={C.cinHi} ls={2}>他后来走到了这一切的尽头 —— 而尽头处，他自焚过去现在未来，让所有殇与自己陪葬。</Txt>
        <Portal x={110} y={60} label="承阳州" to="chengyang" ctx={ctx} dir="u" />
        <Seal x={1520} y={90} text="起点" s={30} />
        <Frame W={1600} H={1000} />
      </g>
    );
  },
};

export const INNER: Record<string, PlateDef> = { shihai, xianjie, biguandi, yaozunta, sanshiliu, shangsan, qingle, jingan, chengyang, yuanan };
