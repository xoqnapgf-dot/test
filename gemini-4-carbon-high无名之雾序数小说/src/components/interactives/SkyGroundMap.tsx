import React, { useState } from "react";
import { FishtailMark, WorkbenchCorners } from "../BookOrnaments";
import { Del12, Eps, GammaOrd, M, OmegaOrd, Pi11, Pi12, PsiB, W1CK } from "../MathGlyph";
import { useReading } from "../ReadingHelpers";

interface BridgeTier {
  id: string;
  tag: string;
  skyStory: string;
  skyMath: React.ReactNode;
  groundStory: string;
  groundMath: React.ReactNode;
  theory: React.ReactNode;
  note: React.ReactNode;
  zone: "ground" | "bells" | "cardinals" | "zfc";
}

const TIERS: BridgeTier[] = [
  {
    id: "pa",
    tag: "未借天",
    skyStory: "无需抬头借云（只在地上叠天门塔）",
    skyMath: "仅用 ω 与次方",
    groundStory: "初定碑",
    groundMath: <Eps sub="0" />,
    theory: <>皮亚诺算术 PA / ACA<sub>0</sub></>,
    note: "最日常的自然数算术：在地上把天门叠成无穷高塔就够了，连双环铜盘都不必动用。",
    zone: "ground",
  },
  {
    id: "atr",
    tag: "未借天",
    skyStory: "无需借云（双环自吞，亦等价于单钟自叠）",
    skyMath: <>双环自吞 / <M>Ω<sup>Ω</sup></M></>,
    groundStory: "闭环碑",
    groundMath: <GammaOrd sub="0" />,
    theory: <>ATR<sub>0</sub>（算术超限递归）</>,
    note: "费弗曼与许特（1964）测出的经典「直谓分析」天花板（注：直谓的精确边界学界仍有讨论）。",
    zone: "ground",
  },
  {
    id: "bho",
    tag: "借单钟",
    skyStory: "第一座悬钟及其云端指数塔",
    skyMath: <><OmegaOrd sub="1" />（即 ℵ<sub>1</sub>）</>,
    groundStory: "初钟之影（巴赫曼–霍华德序数）",
    groundMath: <><PsiB sub="0" arg={<OmegaOrd sub="2" />} /> / <M>ψ(ε<sub>Ω+1</sub>)</M></>,
    theory: <>KPω（带无穷公理的轻量集合论） / ID<sub>1</sub></>,
    note: <>换成布赫霍尔茨多钟尺后，这块碑简记为 <PsiB sub="0" arg={<OmegaOrd sub="2" />} />；它依然躺在地面可数竹筐里。</>,
    zone: "bells",
  },
  {
    id: "bo",
    tag: "借群钟",
    skyStory: "一整列悬钟（一号钟、二号钟、三号钟…）的汇聚处",
    skyMath: <><OmegaOrd sub="ω" />（即 ℵ<sub>ω</sub>）</>,
    groundStory: "群钟碑（布赫霍尔茨序数）",
    groundMath: <PsiB sub="0" arg={<OmegaOrd sub="ω" />} />,
    theory: <><Pi11 />-CA<sub>0</sub>（二阶算术五大子系统之首） / ID<sub>&lt;ω</sub></>,
    note: "二号钟砸开一号钟的云塔死胡同，三号钟砸开二号钟的死胡同……像瀑布一样逐层倒灌回青石古道。",
    zone: "bells",
  },
  {
    id: "tfbo",
    tag: "群钟叠塔",
    skyStory: "群钟汇聚处之上再垒叠不动的云塔",
    skyMath: <Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />,
    groundStory: "群钟塔影（塔凯蒂–费弗曼–布赫霍尔茨序数）",
    groundMath: <PsiB sub="0" arg={<Eps sub={<><OmegaOrd sub="ω" /> + 1</>} />} />,
    theory: <><Pi11 />-CA + BI / ID<sub>ω</sub></>,
    note: <>布赫霍尔茨（1986）这套多钟折叠尺本身的封顶位置，比前一站群钟碑 <PsiB sub="0" arg={<OmegaOrd sub="ω" />} /> 还要高出一截。</>,
    zone: "bells",
  },
  {
    id: "inacc",
    tag: "借绝崖",
    skyStory: "用下方零件怎么拼都够不着的绝崖（不可达）",
    skyMath: <>不可达基数 <M>I</M></>,
    groundStory: "崖影可数碑",
    groundMath: "Jäger 式折叠上限",
    theory: <>KPi（与 <Del12 />-CA + BI 等强）</>,
    note: "头一回借用大基数的名字当高空参照星——但折回地面的礁石，照样是可数、可计算的。",
    zone: "cardinals",
  },
  {
    id: "mahlo",
    tag: "借群峰",
    skyStory: "任何不跳步的路都躲不开绝崖的地形（马洛）",
    skyMath: <>马洛基数 <M>M</M></>,
    groundStory: "群峰折影碑",
    groundMath: "Rathjen（1994）折叠上限",
    theory: "KPM（递归马洛集合论）",
    note: "借马洛地形做多级折影。其实不必真有大基数，拿雾后的「递归马洛可数序数」当参照也能算出同一块碑。",
    zone: "cardinals",
  },
  {
    id: "wc",
    tag: "借高天",
    skyStory: "两两染色必有等大同色集的高天（弱紧及更强）",
    skyMath: <>弱紧基数 <M>K</M> / 稳定序数</>,
    groundStory: "高天折影碑",
    groundMath: "Rathjen / Arai 序数体系",
    theory: <><Pi12 />-CA<sub>0</sub> 层面</>,
    note: "现代证明论耗费数十年攀上的极深前沿——却依旧远远停在白雾之前。",
    zone: "cardinals",
  },
  {
    id: "zfc",
    tag: "尚未绘完",
    skyStory: "远超现有折影尺（人类尚未写出它的记号手册）",
    skyMath: "尚无显式折叠记号",
    groundStory: "现代集合论公理大全的封顶石碑",
    groundMath: <>|ZFC| &lt; <W1CK /></>,
    theory: <>ZFC（若 <Pi11 />-可靠）</>,
    note: "注意区分：ZFC 当然能轻松证明白雾存在、悬钟存在；但若只看 ZFC 能给具体机关盒逐张盖出「无底洞免检章」的高度上限，它依然被封死在雾前！",
    zone: "zfc",
  },
];

export const SkyGroundMap: React.FC = () => {
  const { mode } = useReading();
  const [selectedId, setSelectedId] = useState<string>("bo");
  const [localMath, setLocalMath] = useState<boolean>(false);

  const showMath = mode !== "plain" || localMath;
  const current = TIERS.find((t) => t.id === selectedId) ?? TIERS[3];
  const currentIdx = TIERS.findIndex((t) => t.id === selectedId);

  const zoneTabCls = (zone: BridgeTier["zone"], active: boolean) => {
    if (!active) return "border-[#cbbda3] bg-[#faf6ed] text-[#353028] hover:border-[#876429]";
    if (zone === "ground") return "border-[#876429] bg-[#876429] text-[#faf6ed]";
    if (zone === "bells") return "border-[#285360] bg-[#285360] text-[#faf6ed]";
    if (zone === "cardinals") return "border-[#a63826] bg-[#a63826] text-[#faf6ed]";
    return "border-[#4b585c] bg-[#4b585c] text-[#faf6ed]";
  };

  return (
    <div className="workbench-paper my-12 p-5 sm:p-8">
      <WorkbenchCorners />

      <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-[#cabca2] pb-4">
        <div>
          <div className="flex items-center gap-2 text-[0.78rem] font-bold tracking-[0.2em] text-[#285360]">
            <span>考工器物 · 叁</span>
            <FishtailMark className="text-[#96a9af]" />
          </div>
          <h3 className="mt-1 text-[1.2rem] font-bold tracking-[0.06em] text-[#1d1b17]">
            天星垂影图：星辰在天，礁石全在雾前
          </h3>
        </div>
        {mode === "plain" && (
          <button
            type="button"
            aria-pressed={localMath}
            onClick={() => setLocalMath((v) => !v)}
            className={`cursor-pointer border px-2.5 py-1.5 text-[0.8rem] transition-colors ${
              localMath
                ? "border-[#285360] bg-[#285360] text-[#faf6ed]"
                : "border-[#bfa982] bg-[#faf6ed] text-[#4d463b] hover:border-[#285360]"
            }`}
          >
            {localMath ? "隐去记号" : "对照记号"}
          </button>
        )}
      </div>

      {/* Explicit scale-change banner */}
      {showMath && (
        <div className="mb-5 border-l-[3px] border-[#285360] bg-[#e3ecef] px-4 py-2.5 text-[0.86rem] leading-[1.74] text-[#1a3b46]">
          <strong>换尺提醒：</strong>
          第四折的单钟 <M>ψ</M>（Madore 尺）从 <M>ψ(0) = ε<sub>0</sub></M>、<M>ψ(Ω) = ζ<sub>0</sub></M> 起算；
          本折起请出群钟，换用<strong>带层号下标的布赫霍尔茨多钟尺 <PsiB sub="ν" arg="α" /></strong>（1986），起点变为{" "}
          <M><PsiB sub="0" arg="0" /> = 1</M>、<M><PsiB sub="0" arg={<OmegaOrd sub="1" />} /> = ε<sub>0</sub></M>、
          <M><PsiB sub="0" arg={<OmegaOrd sub="2" />} /> = 初钟之影</M>。两把尺子下标不同，切勿串读。
        </div>
      )}

      {/* Selectable stepping station tabs */}
      <p className="mb-2 text-[0.83rem] text-[#5c5448]">
        点选下方任意一站，顺着垂线往下看「天上借了谁 → 地上立出谁 → 撑住哪本公理册」：
      </p>
      <div className="mb-6 flex flex-wrap gap-1.5" role="tablist" aria-label="选择折影阶梯">
        {TIERS.map((tier) => {
          const active = tier.id === selectedId;
          return (
            <button
              key={tier.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSelectedId(tier.id)}
              className={`cursor-pointer border px-2.5 py-1.5 text-[0.82rem] transition-colors ${zoneTabCls(
                tier.zone,
                active
              )} ${active ? "font-bold" : ""}`}
            >
              <span className="mr-1 text-[0.75rem] opacity-80">{tier.tag}·</span>
              <span>{tier.groundStory.replace(/（.*）/, "")}</span>
            </button>
          );
        })}
      </div>

      {/* Bespoke Vertical Plumb-Line Cross Section (Replacing generic 3-column cards) */}
      <div className="border border-[#c7b89c] bg-[#faf6ed]">
        {/* Upper Sky Stratum */}
        <div className="border-b border-dashed border-[#96aeb6] bg-gradient-to-b from-[#e1ecee] to-[#eef4f5] px-5 py-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="text-[0.78rem] font-bold tracking-[0.16em] text-[#285360]">
              【上层 · 云端借来的参照星】
            </span>
            <span className="text-[0.79rem] text-[#49666f]">
              {current.zone === "ground"
                ? "本站在地面即可搭成，尚未借天"
                : current.zone === "zfc"
                  ? "远超现有折影工具"
                  : "身处不可数高空 · 竹筐装不下"}
            </span>
          </div>
          <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
            <p className="m-0 text-[1.08rem] font-bold text-[#152d36]">{current.skyStory}</p>
            {showMath && (
              <span className="border border-[#abc2c9] bg-[#fafcfd] px-2.5 py-0.5 text-[0.9rem] text-[#224c59]">
                {current.skyMath}
              </span>
            )}
          </div>
        </div>

        {/* Vertical Collapsing Plumb-Line Connector */}
        <div className="flex items-center justify-center gap-3 border-b border-[#dfd4bf] bg-[#f3ede0] py-2 text-[0.8rem] text-[#6d5935]">
          <span aria-hidden="true" className="h-[1px] w-10 bg-[#cbbca1]" />
          <span className="inline-flex items-center gap-1.5 font-bold">
            <svg width="14" height="16" viewBox="0 0 14 16" fill="none" aria-hidden="true">
              <path
                d="M7 1V14M7 14L3 10M7 14L11 10"
                stroke={current.zone === "ground" ? "#876429" : "#285360"}
                strokeWidth="1.6"
              />
            </svg>
            <span>
              {current.zone === "ground"
                ? "无需折影 · 直接在地面垒出"
                : current.zone === "zfc"
                  ? "按公理册能证实的无底洞免检证收束回地面"
                  : "经有限字数漏斗 · 垂光指认地面空缺"}
            </span>
          </span>
          <span aria-hidden="true" className="h-[1px] w-10 bg-[#cbbca1]" />
        </div>

        {/* Lower Ground Stratum + Proof-Theoretic Ledger */}
        <div className="grid grid-cols-1 divide-y divide-[#dfd4bf] md:grid-cols-12 md:divide-x md:divide-y-0">
          <div className="p-5 sm:px-6 md:col-span-7">
            <span className="text-[0.78rem] font-bold tracking-[0.16em] text-[#8f2d1d]">
              【下层 · 落在青石古道上的里程碑】
            </span>
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
              <p className="m-0 text-[1.14rem] font-bold text-[#1d1b17]">{current.groundStory}</p>
              {showMath && (
                <span className="border border-[#d8cbb4] bg-[#efe7d6] px-2.5 py-0.5 text-[0.92rem] text-[#8f2d1d]">
                  {current.groundMath}
                </span>
              )}
            </div>
            <p className="mt-2 mb-0 inline-block border-l-2 border-[#876429] pl-2.5 text-[0.82rem] font-bold text-[#684c1c]">
              真实身份：仍然可数 · 仍然有机械图纸（可计算） · 仍在白雾之前
            </p>
          </div>

          <div className="bg-[#f6f1e6] p-5 sm:px-6 md:col-span-5">
            <span className="text-[0.78rem] font-bold tracking-[0.16em] text-[#595143]">
              【对应刻度 · 撑住哪本公理册】
            </span>
            <p className="mt-1.5 mb-0 text-[1.04rem] font-bold text-[#1d1b17]">{current.theory}</p>
            <p className="mt-2 mb-0 text-[0.83rem] leading-[1.7] text-[#524b3f]">
              即这本公理册能够给具体机关盒盖出「绝无无底洞」免检章的最高上限。
            </p>
          </div>
        </div>
      </div>

      {/* Plain explanation of current station */}
      <p className="mt-4 mb-5 border-l-[3px] border-[#876429] pl-3.5 text-[0.94rem] leading-[1.84] text-[#2e2b24]">
        {current.note}
      </p>

      {/* Non-linear road compression bar showing all 9 stones left of the mist */}
      <div className="border border-[#cabca2] bg-[#faf6ed] p-4">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[0.8rem]">
          <span className="font-bold text-[#4a4337]">
            古道全景位置示意（第 {currentIdx + 1}/9 站，非等比例）
          </span>
          <span className="font-bold text-[#285360]">
            白雾线{showMath ? <> <W1CK /></> : null} → 遥远门外才是首钟{showMath ? <> <OmegaOrd sub="1" /></> : null}
          </span>
        </div>
        <div className="flex h-7 w-full overflow-hidden border border-[#bfa982]">
          <div className="flex flex-[70] items-center justify-around bg-[#e9e0ce] px-1">
            {TIERS.map((t) => (
              <button
                key={t.id}
                type="button"
                aria-label={t.groundStory}
                onClick={() => setSelectedId(t.id)}
                className={`h-3 w-3 cursor-pointer rotate-45 border transition-transform ${
                  t.id === selectedId
                    ? "scale-125 border-[#faf6ed] bg-[#a63826]"
                    : "border-[#876429] bg-[#bfa26d] hover:scale-110"
                }`}
              />
            ))}
          </div>
          <div
            className="flex flex-[16] items-center justify-center border-l-2 border-dashed border-[#5c747c] bg-[#e6ecea] text-[0.78rem] font-bold text-[#35525b]"
            title="白雾之后的无名可数荒原"
          >
            白雾
          </div>
          <div
            className="flex flex-[14] items-center justify-center border-l border-[#285360] bg-[#cfe0e5] text-[0.78rem] font-bold text-[#183a45]"
            title="真正的不可数世界起点"
          >
            不可数
          </div>
        </div>
        <div className="mt-2 flex flex-wrap justify-between gap-2 text-[0.79rem] text-[#5c5448]">
          <span>↑ 上面全部 9 站（连同 |ZFC|）统统挤在左段有字石道里</span>
          <span>中间整片白雾依旧装在可数竹筐中</span>
        </div>
      </div>
    </div>
  );
};
