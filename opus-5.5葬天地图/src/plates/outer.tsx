import { C, Land, Region, Spot, Title, Txt, Clouds, Stars, Compass, Frame, Portal, Seal, type PlateCtx } from "../art/prims";
import { Palace, Spiral, Arena, Ruins, SealSigil, Throne, World, Talisman } from "../art/icons";
import { circle, circleBand, coastPts, spline, scatter, peaks, swellLines, rng, riverPath, type Pt } from "../art/gen";
import { bboxOf, type PlateDef } from "./types";
import { lotusUrl } from "../assets/media";

/* ═════════════════════ 〇 诸天 ═════════════════════ */
const ZT = { cx: 560, cy: 505, r: 360 };
const ZT_BANDS = {
  shangcang: [ZT.cy - ZT.r, 405],
  renjian: [417, 705],
  diyu: [717, ZT.cy + ZT.r],
} as const;
const YJ = { cx: 1335, cy: 330, r: 185 };
const GY_PTS: Pt[] = [
  [892, 520], [940, 506], [1000, 498], [1060, 486], [1120, 470], [1170, 458], [1210, 452],
  [1222, 478], [1214, 520], [1180, 534], [1120, 552], [1050, 572], [980, 588], [915, 600], [896, 572],
];
const WJ_PTS = coastPts(1310, 790, 250, 150, 61, { wob: 0.14, lobes: 2, n: 40 });
const FD = { cx: 1010, cy: 190, r: 46 };

function hw(y: number) {
  return Math.sqrt(Math.max(0, ZT.r * ZT.r - (y - ZT.cy) ** 2));
}

const zhutian: PlateDef = {
  W: 1600, H: 1000,
  regions: {
    shangcang: { x: ZT.cx - hw(ZT_BANDS.shangcang[1]), y: ZT_BANDS.shangcang[0] + 8, w: 2 * hw(ZT_BANDS.shangcang[1]), h: ZT_BANDS.shangcang[1] - ZT_BANDS.shangcang[0] - 8 },
    renjian: { x: ZT.cx - 330, y: 422, w: 660, h: 278 },
    diyu: { x: ZT.cx - hw(717), y: 720, w: 2 * hw(717), h: 140 },
    yijie: { x: YJ.cx - YJ.r, y: YJ.cy - YJ.r, w: YJ.r * 2, h: YJ.r * 2 },
    gaoyuan: bboxOf(GY_PTS),
    wanjie: bboxOf(WJ_PTS),
    fudi: { x: FD.cx - FD.r, y: FD.cy - FD.r, w: FD.r * 2, h: FD.r * 2 },
  },
  Render: ({ ctx }) => {
    const sc = circleBand(ZT.cx, ZT.cy, ZT.r, ...ZT_BANDS.shangcang);
    const rj = circleBand(ZT.cx, ZT.cy, ZT.r, ...ZT_BANDS.renjian);
    const dy = circleBand(ZT.cx, ZT.cy, ZT.r, ...ZT_BANDS.diyu);
    const yj = circle(YJ.cx, YJ.cy, YJ.r);
    const gy = spline(GY_PTS, true, 0.25);
    const wj = spline(WJ_PTS);
    const ticks = Array.from({ length: 72 }, (_, i) => i);
    const mtn = peaks(330, 330, 17, 1.05, 5);
    const worlds = scatter(WJ_PTS.map(([x, y]) => [x * 0.92 + 1310 * 0.08, y * 0.88 + 790 * 0.12] as Pt), 26, 77, 34);
    const R = rng(9);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={260} seed={2} />
        {/* 外圈天轨 */}
        <circle cx={ZT.cx} cy={ZT.cy} r={ZT.r + 58} fill="none" stroke={C.goldGhost} strokeWidth="1" />
        <circle cx={ZT.cx} cy={ZT.cy} r={ZT.r + 30} fill="none" stroke={C.goldDim} strokeWidth="0.8" strokeDasharray="1 5" />
        {ticks.map((i) => {
          const a = (i / 72) * Math.PI * 2, l = i % 6 ? 10 : 22;
          return <line key={i} x1={ZT.cx + Math.cos(a) * (ZT.r + 30)} y1={ZT.cy + Math.sin(a) * (ZT.r + 30)} x2={ZT.cx + Math.cos(a) * (ZT.r + 30 + l)} y2={ZT.cy + Math.sin(a) * (ZT.r + 30 + l)} stroke={C.goldDim} strokeWidth={i % 6 ? 0.6 : 1.2} />;
        })}
        <circle cx={ZT.cx} cy={ZT.cy} r={ZT.r + 8} fill="none" stroke={C.gold} strokeWidth="1.2" />

        {/* 上苍 */}
        <Region id="shangcang" d={sc} ctx={ctx} label="上苍">
          <Land d={sc} tone="jade" />
          <g opacity="0.85" pointerEvents="none">
            <path d={mtn.outline} fill={C.ink} fillOpacity="0.5" stroke={C.gold} strokeWidth="1.3" />
            <path d={mtn.hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
          <Clouds items={[[410, 228, 0.75], [700, 214, 0.9, true], [560, 370, 0.6]]} op={0.7} />
          <Title x={ZT.cx} y={300} name="上苍" sub="大于人间万倍" size={62} />
        </Region>

        {/* 人间 */}
        <Region id="renjian" d={rj} ctx={ctx} label="人间">
          <Land d={rj} tone="azure" hatch={false} />
          <path d={rj} fill="url(#seigaiha)" pointerEvents="none" />
          {Array.from({ length: 40 }, (_, i) => {
            const x = ZT.cx - 300 + R() * 600, y = 440 + R() * 250;
            if (Math.abs(x - ZT.cx) > hw(y) - 16) return null;
            return <World key={i} x={x} y={y} r={2 + R() * 5} seed={i} />;
          })}
          <Title x={ZT.cx} y={566} name="人间" sub="世界海 · 亿万世界" size={66} />
        </Region>

        {/* 地狱 */}
        <Region id="diyu" d={dy} ctx={ctx} label="地狱">
          <Land d={dy} tone="dark" />
          <path d={riverPath([[380, 760], [470, 790], [560, 772], [650, 800], [740, 780]])} fill="none" stroke={C.cinHi} strokeWidth="2" opacity="0.6" pointerEvents="none" />
          <Title x={ZT.cx} y={808} name="地狱" sub="约人间五分之一" size={44} fill={C.cinHi} subFill={C.silk} />
        </Region>

        <Txt x={ZT.cx} y={ZT.cy - ZT.r - 74} size={22} fill={C.gold} ls={14}>主位面</Txt>
        <Txt x={ZT.cx} y={ZT.cy + ZT.r + 96} size={14} fill={C.silk} ls={3} op={0.8} cls="fine">人间之上为上苍，之下为地狱 · 三大板块</Txt>

        {/* 高原 */}
        <Region id="gaoyuan" d={gy} ctx={ctx} label="高原">
          <Land d={gy} tone="cin" sw={1.8} />
          <path d={swellLines(895, 500, 330, 100, 14, 8)} fill="none" stroke={C.cinHi} strokeWidth="0.7" opacity="0.4" clipPath="url(#clip-gy)" pointerEvents="none" />
          <clipPath id="clip-gy"><path d={gy} /></clipPath>
          <g transform="rotate(-9 1056 532)"><Txt x={1056} y={546} size={34} fill={C.moon} brush ls={14}>高原</Txt></g>
          <g transform="rotate(-9 1060 580)"><Txt x={1060} y={584} size={13} fill={C.silk} ls={3}>世外 · 最前线</Txt></g>
        </Region>

        {/* 异界 */}
        <circle cx={YJ.cx} cy={YJ.cy} r={YJ.r + 70} fill="url(#g-glow-violet)" pointerEvents="none" />
        <circle cx={YJ.cx} cy={YJ.cy} r={YJ.r + 22} fill="none" stroke={C.violetHi} strokeWidth="0.8" strokeDasharray="1 5" pointerEvents="none" />
        <Region id="yijie" d={yj} ctx={ctx} label="异界">
          <Land d={yj} tone="violet" />
          {[0.35, 0.62, 0.86].map((k, i) => <ellipse key={i} cx={YJ.cx} cy={YJ.cy} rx={YJ.r * k} ry={YJ.r * k * 0.36} fill="none" stroke={C.violetHi} strokeWidth="0.8" opacity="0.5" pointerEvents="none" />)}
          <Title x={YJ.cx} y={YJ.cy + 14} name="异界" sub="规模与主位面相当" size={56} fill={C.moon} />
        </Region>

        {/* 连接 */}
        <Txt x={905} y={630} size={13} fill={C.gold} ls={4} cls="fine">接 主位面</Txt>
        <Txt x={1236} y={444} size={13} fill={C.violetHi} ls={4} anchor="start" cls="fine">接 异界</Txt>

        {/* 诸天万界 */}
        <Region id="wanjie" d={wj} ctx={ctx} label="诸天万界">
          <path d={wj} fill={C.ink2} fillOpacity="0.35" stroke={C.goldDim} strokeWidth="1" strokeDasharray="6 6" />
          {worlds.map((p, i) => <World key={i} x={p[0]} y={p[1]} r={5 + (i * 37) % 11} kind={i % 4 === 1 ? 1 : i % 5 === 2 ? 2 : 0} seed={i + 3} />)}
          <Title x={1310} y={800} name="诸天万界" sub="或破碎，或辉煌" size={40} fill={C.goldHi} />
        </Region>

        {/* 寂灭 */}
        <ellipse cx={800} cy={500} rx={1150} ry={820} fill="url(#g-erode)" pointerEvents="none" />
        {[[70, 90, 35], [1530, 90, 145], [70, 930, -35], [1530, 930, -145]].map(([x, y, a], i) => (
          <g key={i} transform={`translate(${x} ${y}) rotate(${a})`} pointerEvents="none" opacity="0.8">
            <path d="M0 0H70M58 -7L70 0L58 7" fill="none" stroke={C.cinHi} strokeWidth="1.3" />
            <path d="M-10 -4H-30M-14 4H-44" stroke={C.cinHi} strokeWidth="0.8" opacity="0.6" />
          </g>
        ))}
        <Txt x={800} y={962} size={18} fill={C.cinHi} ls={6}>寂灭之力自外侵蚀 · 一方受损，另一方减轻压力</Txt>
        <Txt x={800} y={984} size={12.5} fill={C.silk} ls={2} op={0.75} cls="fine">除非全灭一方，否则无数纪元后两界俱寂 · 图中尺度已作压缩</Txt>

        {/* 福地（通行符显现） */}
        <g className={`fudi-ghost ${ctx.talisman ? "on" : ""}`}>
          {ctx.talisman && (
            <Region id="fudi" d={circle(FD.cx, FD.cy, FD.r)} ctx={ctx} label="福地">
              <circle cx={FD.cx} cy={FD.cy} r={FD.r * 2.2} fill="url(#g-glow)" />
              <circle cx={FD.cx} cy={FD.cy} r={FD.r} fill={C.ink} fillOpacity="0.6" stroke={C.goldHi} strokeWidth="1.4" strokeDasharray="3 4" className="spin-dash" />
              <image href={lotusUrl} x={FD.cx - FD.r * 0.95} y={FD.cy - FD.r * 0.95} width={FD.r * 1.9} height={FD.r * 1.9} />
              <Txt x={FD.cx} y={FD.cy + FD.r + 26} size={18} fill={C.goldHi} ls={6}>福地投影</Txt>
            </Region>
          )}
        </g>

        <Compass x={120} y={150} r={40} />
        <Seal x={1500} y={170} text="诸天" s={34} />
      </g>
    );
  },
};

/* ═════════════════════ 上苍 ═════════════════════ */
const SC_PTS = coastPts(800, 360, 690, 255, 11, { wob: 0.2, lobes: 3 });
const shangcang: PlateDef = {
  W: 1600, H: 720,
  regions: {},
  Render: ({ ctx }) => {
    const d = spline(SC_PTS);
    const m1 = peaks(250, 300, 12, 1.4, 21), m2 = peaks(1050, 470, 13, 1.25, 22), m3 = peaks(980, 200, 9, 1.1, 23);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={720} n={90} seed={14} />
        <Land d={d} tone="jade" glow />
        {[m1, m2, m3].map((m, i) => (
          <g key={i} pointerEvents="none">
            <path d={m.outline} fill={C.ink} fillOpacity="0.55" stroke={C.gold} strokeWidth="1.4" />
            <path d={m.hatch} fill="none" stroke={C.goldMid} strokeWidth="0.7" />
          </g>
        ))}
        <path d={riverPath([[180, 470], [380, 430], [560, 520], [760, 480], [900, 560], [1120, 610]])} fill="none" stroke="url(#g-river)" strokeWidth="3" pointerEvents="none" />
        <Clouds items={[[200, 160, 1.1], [1380, 230, 1.2, true], [640, 640, 0.9], [1300, 600, 0.8, true]]} />
        <Arena x={700} y={300} r={62} />
        <Spot x={700} y={300} name="决斗台" note="数位准仙帝法阵笼罩 · 同级相搏" side="r" len={130} ctx={ctx} size={22} />
        <Title x={800} y={440} name="上苍" sub="主位面三大板块中最广者" size={92} />
        <Txt x={800} y={540} size={17} fill={C.silk} ls={3}>真一境万年横渡 · 道绝境一念横穿</Txt>
        <Txt x={800} y={690} size={14} fill={C.silk} ls={2} op={0.75} cls="fine">大于人间万倍 · 只有仙尊以上的存在才能横渡 · 图示已作压缩</Txt>
        <Portal x={120} y={60} label="人间" to="renjian" ctx={ctx} dir="d" />
        <Seal x={1520} y={90} text="上苍" s={32} />
      </g>
    );
  },
};

/* ═════════════════════ 人间 ═════════════════════ */
const RJ_SEA = coastPts(800, 580, 560, 285, 23, { wob: 0.16, lobes: 4 });
const renjian: PlateDef = {
  W: 1600, H: 1000,
  regions: { shihai: bboxOf(RJ_SEA) },
  Render: ({ ctx }) => {
    const sea = spline(RJ_SEA);
    const worlds = scatter(RJ_SEA.map(([x, y]) => [800 + (x - 800) * 0.9, 580 + (y - 580) * 0.86] as Pt), 120, 31, 30);
    const other = spline(coastPts(1440, 870, 120, 70, 88, { wob: 0.2 }));
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={140} seed={4} />
        <Region id="shihai" d={sea} ctx={ctx} label="世界海">
          <path d={sea} fill={C.azure} fillOpacity="0.16" />
          <path d={sea} fill="url(#seigaiha)" />
          <path d={sea} fill="none" stroke={C.gold} strokeWidth="5" opacity="0.15" />
          <path d={sea} fill="none" stroke={C.gold} strokeWidth="2" />
          {worlds.map((p, i) => <World key={i} x={p[0]} y={p[1]} r={3 + ((i * 53) % 13)} seed={i} kind={i === 61 ? 2 : 0} />)}
          <Title x={800} y={600} name="世界海" sub="亿万个仙界大小的世界" size={76} fill={C.moon} />
        </Region>
        <Clouds items={[[250, 200, 1.1], [380, 230, 0.8, true], [1220, 170, 0.9, true]]} />
        <Palace x={300} y={196} s={1.15} />
        <Spot x={300} y={120} name="天庭" note="孟古于仙帝境所立 · 庇护诸天万界" side="r" len={110} ctx={ctx} size={24} mark="dot" />
        <Spiral x={1330} y={240} r={70} turns={5} />
        <Spot x={1330} y={240} name="轮回路" note="打破天地运行规律而立" side="l" len={120} ctx={ctx} size={22} mark="none" />
        <path d={other} fill="url(#hatch-cross)" stroke={C.goldDim} strokeDasharray="4 5" pointerEvents="none" />
        <Txt x={1440} y={876} size={16} fill={C.silk} ls={2} op={0.85}>其他地区 · 未详</Txt>
        <Title x={800} y={150} name="人间" sub="世界海连同其他地区，合称人间" size={66} />
        <Txt x={800} y={918} size={14} fill={C.silk} ls={2} op={0.75} cls="fine">仙王境有能力在界海中行进；此海之广，图示已作压缩</Txt>
        <Portal x={130} y={60} label="上苍" to="shangcang" ctx={ctx} dir="u" />
        <Portal x={130} y={940} label="地狱" to="diyu" ctx={ctx} dir="d" />
        <Frame W={1600} H={1000} />
      </g>
    );
  },
};

/* ═════════════════════ 地狱 ═════════════════════ */
const DY_PTS = coastPts(800, 520, 600, 330, 31, { wob: 0.26, lobes: 4 });
const diyu: PlateDef = {
  W: 1600, H: 1000,
  regions: {},
  Render: ({ ctx }) => {
    const d = spline(DY_PTS);
    const river = riverPath([[260, 380], [420, 470], [600, 430], [780, 540], [960, 500], [1160, 620], [1360, 600]]);
    const crags = peaks(1000, 330, 10, 1.3, 41);
    return (
      <g>
        <rect x={0} y={0} width={1600} height={1000} fill="url(#g-glow-cin)" opacity="0.25" pointerEvents="none" />
        <Land d={d} tone="dark" glow />
        <g pointerEvents="none">
          <path d={crags.outline} fill="#1a0609" stroke={C.cinHi} strokeWidth="1.3" />
          <path d={crags.hatch} fill="none" stroke={C.cin} strokeWidth="0.7" />
          <path d={river} fill="none" stroke={C.cin} strokeWidth="16" opacity="0.18" />
          <path d={river} fill="none" stroke={C.cinHi} strokeWidth="3" className="flow-dash" strokeDasharray="14 10" />
          <path d={river} fill="none" stroke={C.cinHi} strokeWidth="1" transform="translate(0 9)" opacity="0.5" />
        </g>
        <Palace x={440} y={720} s={1.3} col={C.cinHi} />
        <Spot x={780} y={540} name="魂河" note="并入天庭后所设" side="t" len={70} ctx={ctx} size={24} col={C.moon} />
        <Spot x={440} y={620} name="地府" note="并入天庭后所设" side="l" len={60} ctx={ctx} size={24} col={C.moon} mark="dot" />
        <Title x={1040} y={760} name="地狱" sub="约为人间的五分之一" size={84} fill={C.cinHi} />
        <Txt x={800} y={940} size={15} fill={C.silk} ls={2} op={0.8} cls="fine">孟古攻打地狱，将其化作天庭的一部分 · 地狱势力曾欲占据人间，偷窃已故强者的尸体与物品</Txt>
        <Portal x={130} y={60} label="人间" to="renjian" ctx={ctx} dir="u" />
        <Seal x={1520} y={90} text="地狱" s={32} />
      </g>
    );
  },
};

/* ═════════════════════ 高原 ═════════════════════ */
const GY_LAND: Pt[] = [];
{
  const R = rng(42);
  for (let i = 0; i <= 40; i++) GY_LAND.push([90 + i * 35.5, 230 - Math.sin(i * 0.5) * 18 - R() * 26]);
  for (let i = 40; i >= 0; i--) GY_LAND.push([90 + i * 35.5, 580 + Math.sin(i * 0.4) * 22 + R() * 24]);
}
const gaoyuan: PlateDef = {
  W: 1600, H: 820,
  regions: {},
  Render: ({ ctx }) => {
    const d = spline(GY_LAND, true, 0.3);
    const strata = Array.from({ length: 9 }, (_, i) => `M90 ${600 + i * 14}${Array.from({ length: 21 }, (_, j) => ` L${90 + j * 71} ${612 + i * 14 + Math.sin(j * 0.9 + i) * 5}`).join("")}`);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={820} n={110} seed={19} />
        <rect x={1180} y={0} width={420} height={820} fill="url(#g-glow-violet)" opacity="0.5" pointerEvents="none" />
        {strata.map((s, i) => <path key={i} d={s} fill="none" stroke={C.cinHi} strokeWidth="0.8" opacity={0.5 - i * 0.05} pointerEvents="none" />)}
        <Land d={d} tone="cin" glow />
        <path d={swellLines(100, 260, 1400, 300, 18, 5)} fill="none" stroke={C.goldDim} strokeWidth="0.7" opacity="0.5" clipPath="url(#clip-gyl)" pointerEvents="none" />
        <clipPath id="clip-gyl"><path d={d} /></clipPath>
        {[[300, 360, 1], [520, 470, 0.8], [880, 330, 1.1], [1160, 480, 0.9], [700, 300, 0.7]].map(([x, y, s], i) => <Ruins key={i} x={x} y={y} s={s} seed={i + 2} />)}
        <SealSigil x={1060} y={400} r={64} />
        <Spot x={880} y={330} name="前线遗迹" note="两界顶层修炼者打出来的疆场" side="t" len={70} ctx={ctx} size={22} />
        <Spot x={1060} y={400} name="封印" note="连环计所封 · 与殇帝决战" side="b" len={120} ctx={ctx} size={22} col={C.cinHi} mark="none" />
        <Title x={480} y={150} name="高原" sub="世外 · 无边无际" size={80} fill={C.moon} />
        <Txt x={800} y={740} size={17} fill={C.silk} ls={3}>诸天万界坠其上，亦填不满一隅 · 仙帝也难走完全部地域</Txt>
        <Txt x={800} y={770} size={13} fill={C.silk} ls={2} op={0.75} cls="fine">行进受压制 · 唯天元境以上可极速通行</Txt>
        <Portal x={110} y={420} label="主位面" to="zhutian" ctx={ctx} dir="l" />
        <Portal x={1500} y={420} label="异界" to="yijie" ctx={ctx} dir="r" />
        <Seal x={1520} y={90} text="高原" s={32} />
      </g>
    );
  },
};

/* ═════════════════════ 异界 ═════════════════════ */
const YJ_PTS = coastPts(800, 520, 620, 340, 53, { wob: 0.24, lobes: 4 });
const yijie: PlateDef = {
  W: 1600, H: 1000,
  regions: {},
  Render: ({ ctx }) => {
    const d = spline(YJ_PTS);
    const m = peaks(330, 520, 14, 1.3, 55), m2 = peaks(1000, 760, 11, 1.1, 57);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={160} seed={8} col={C.violetHi} />
        <Land d={d} tone="violet" glow />
        {[m, m2].map((mm, i) => (
          <g key={i} pointerEvents="none">
            <path d={mm.outline} fill={C.ink} fillOpacity="0.6" stroke={C.violetHi} strokeWidth="1.3" />
            <path d={mm.hatch} fill="none" stroke={C.violetHi} strokeWidth="0.6" opacity="0.7" />
          </g>
        ))}
        <ellipse cx={800} cy={520} rx={1100} ry={800} fill="url(#g-erode)" pointerEvents="none" />
        <Throne x={800} y={430} s={1.3} />
        <Spot x={800} y={300} name="殇帝" note="力压众雄不败 · 独战多位顶级修炼者" side="r" len={120} ctx={ctx} size={26} col={C.cinHi} mark="ring" />
        <Title x={800} y={640} name="异界" sub="寂灭之另一端 · 规模与主位面相当" size={88} fill={C.moon} subFill={C.violetHi} />
        <Txt x={800} y={930} size={15} fill={C.silk} ls={2} op={0.8} cls="fine">两界只有一方全灭，另一方方能生存 · 天元境前往异界不受压制</Txt>
        <Portal x={130} y={60} label="高原" to="gaoyuan" ctx={ctx} dir="l" />
        <Seal x={1520} y={90} text="异界" s={32} col={C.violet} />
      </g>
    );
  },
};

/* ═════════════════════ 诸天万界 ═════════════════════ */
const wanjie: PlateDef = {
  W: 1600, H: 1000,
  regions: {},
  Render: ({ ctx }) => {
    const R = rng(71);
    const pts = scatter([[60, 120], [1540, 120], [1540, 900], [60, 900]], 46, 72, 120);
    return (
      <g>
        <Stars x={0} y={0} w={1600} h={1000} n={320} seed={71} />
        {pts.map((p, i) => {
          const kind = i % 3 === 1 ? 1 : i % 4 === 0 ? 2 : 0;
          return <World key={i} x={p[0]} y={p[1]} r={10 + R() * 26} kind={kind} seed={i * 7} />;
        })}
        <Title x={800} y={130} name="诸天万界" sub="其余破碎的与辉煌的大世界" size={72} />
        {ctx.talisman ? (
          <g>
            <circle cx={1210} cy={640} r={100} fill="url(#g-glow)" pointerEvents="none" />
            <image href={lotusUrl} x={1150} y={580} width={120} height={120} pointerEvents="none" />
            <Spot x={1210} y={640} name="福地投影" note="持通行符者可入" side="b" len={80} ctx={ctx} size={22} mark="none" />
            <Portal x={1210} y={790} label="入福地" to="fudi" ctx={ctx} dir="r" />
          </g>
        ) : (
          <Txt x={1210} y={660} size={14} fill={C.goldDim} ls={3}>（持通行符，福地方显）</Txt>
        )}
        <Txt x={800} y={950} size={15} fill={C.silk} ls={2} op={0.8}>数不胜数 · 总体与主线没有太大关系 · 仙王可自由穿梭其间</Txt>
        <Portal x={130} y={60} label="诸天" to="zhutian" ctx={ctx} dir="u" />
      </g>
    );
  },
};

/* ═════════════════════ 福地 ═════════════════════ */
const fudi: PlateDef = {
  W: 1200, H: 1000,
  regions: {},
  Render: ({ ctx }) => {
    const rays = Array.from({ length: 48 }, (_, i) => i);
    return (
      <g>
        <circle cx={600} cy={470} r={430} fill="url(#g-glow)" opacity="0.7" pointerEvents="none" />
        {rays.map((i) => {
          const a = (i / 48) * Math.PI * 2;
          return <line key={i} x1={600 + Math.cos(a) * 300} y1={470 + Math.sin(a) * 300} x2={600 + Math.cos(a) * (i % 2 ? 360 : 420)} y2={470 + Math.sin(a) * (i % 2 ? 360 : 420)} stroke={C.gold} strokeWidth={i % 2 ? 0.6 : 1.1} opacity="0.55" pointerEvents="none" />;
        })}
        <circle cx={600} cy={470} r={300} fill="none" stroke={C.goldHi} strokeWidth="1.6" pointerEvents="none" />
        <circle cx={600} cy={470} r={286} fill="none" stroke={C.gold} strokeWidth="0.8" strokeDasharray="2 6" className="spin-dash" pointerEvents="none" />
        <image href={lotusUrl} x={330} y={200} width={540} height={540} pointerEvents="none" className="breathe" />
        <Spot x={600} y={430} name="混沌莲" note="孟古所炼化 · 以混沌大道融入本源之心" side="r" len={250} ctx={ctx} size={24} mark="dot" />
        <Talisman x={150} y={470} s={1.3} glyph="通" />
        <Spot x={150} y={590} name="通行符" note="可在任何地方显现福地投影" side="b" len={20} ctx={ctx} size={20} mark="none" />
        <Talisman x={1050} y={470} s={1.3} glyph="破" paper={C.ink3} />
        <Spot x={1050} y={590} name="破界符" note="强行离开上界所用" side="b" len={20} ctx={ctx} size={20} mark="none" />
        <Title x={600} y={110} name="福地" sub="一位受伤仙帝的道场 · 浮游于诸天" size={70} />
        <Txt x={600} y={900} size={16} fill={C.silk} ls={2}>可出现在诸天万界各个地方 · 持通行符者，可在任何地方显现其投影而入</Txt>
        <Txt x={600} y={930} size={13} fill={C.silk} ls={2} op={0.75} cls="fine">福地中的准仙帝放话诸天：境界高于孟古者不得出手，否则必将以牙还牙</Txt>
        <Frame W={1200} H={1000} />
      </g>
    );
  },
};

export const OUTER: Record<string, PlateDef> = { zhutian, shangcang, renjian, diyu, gaoyuan, yijie, wanjie, fudi };
export type { PlateCtx };
