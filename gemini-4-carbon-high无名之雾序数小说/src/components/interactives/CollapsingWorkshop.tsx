import React, { useState } from "react";
import { FishtailMark, WorkbenchCorners } from "../BookOrnaments";
import { Eps, Eta, GammaOrd, M, OmegaOrd, Phi, PsiM, Zeta } from "../MathGlyph";
import { useReading } from "../ReadingHelpers";

type RuleBreak = "valid" | "dropInSet" | "dropStrict" | "dropBell";

interface PermitStage {
  id: string;
  short: string;
  permitStory: string;
  permitMath: React.ReactNode;
  outputStory: string;
  outputMath: React.ReactNode;
  status: "active" | "frozen" | "breakthrough" | "exhausted";
  bellUsed: boolean;
  headline: string;
  explain: string;
  groundFill: number;
  skyHeight: number;
}

const PERMIT_STAGES: PermitStage[] = [
  {
    id: "0",
    short: "空",
    permitStory: "空",
    permitMath: <M>0</M>,
    outputStory: "初定碑",
    outputMath: <><PsiM arg="0" /> = <Eps sub="0" /></>,
    status: "active",
    bellUsed: false,
    headline: "漏斗尚未开闸，仅靠口袋石子加、乘、叠塔",
    explain:
      "没有任何东西比「空」更早，所以漏斗此刻一粒料也不收。单靠地上石子做有限次加、乘、叠塔，最高只能靠近初定碑——于是地上头一块没被点到名的空碑，就是初定碑。",
    groundFill: 10,
    skyHeight: 6,
  },
  {
    id: "1",
    short: "一",
    permitStory: "一",
    permitMath: <M>1</M>,
    outputStory: "二号初定碑",
    outputMath: <><PsiM arg="1" /> = <Eps sub="1" /></>,
    status: "active",
    bellUsed: false,
    headline: "放行「空」，初定碑变成实砖落进点名簿",
    explain:
      "「空」原本就在口袋里，而且排在准许签「一」前面。把它送进漏斗，刚才找出的初定碑正式写进点名簿；拿它继续叠塔，空缺立刻被推到二号初定碑。",
    groundFill: 17,
    skyHeight: 11,
  },
  {
    id: "w",
    short: "天门",
    permitStory: "天门",
    permitMath: <M>ω</M>,
    outputStory: "天门号初定碑",
    outputMath: <><PsiM arg="ω" /> = <Eps sub="ω" /></>,
    status: "active",
    bellUsed: false,
    headline: "所有有限数字全数放行",
    explain:
      "一、二、三……全都既能拼出、又排在天门之前，漏斗把一整串初定碑倒进点名簿。地上头一块空白，正好退到这一整串的汇聚处。",
    groundFill: 25,
    skyHeight: 16,
  },
  {
    id: "e0",
    short: "初定碑",
    permitStory: "初定碑",
    permitMath: <Eps sub="0" />,
    outputStory: "「初定」号初定碑",
    outputMath: <><PsiM arg={<Eps sub="0" />} /> = <Eps sub={<Eps sub="0" />} /></>,
    status: "active",
    bellUsed: false,
    headline: "点名簿刚造出的新砖，反手就能再投进漏斗",
    explain:
      "因为「初定碑」刚才已经写进点名簿了，凡排在它前面的石头工坊都能拼出来再折一次，把地上的空白一路往远处赶。",
    groundFill: 32,
    skyHeight: 22,
  },
  {
    id: "z0",
    short: "自吻碑",
    permitStory: "自吻碑",
    permitMath: <Zeta sub="0" />,
    outputStory: "自吻碑",
    outputMath: <><PsiM arg={<Zeta sub="0" />} /> = <Zeta sub="0" /></>,
    status: "active",
    bellUsed: false,
    headline: "准许签与地上空白，头一回迎面撞上",
    explain:
      "把初定碑一次接一次回投进漏斗，逼到的汇聚处正是自吻碑。此刻点名簿刚好填满自吻碑以下的所有石阶，唯独还没有「自吻碑」自己。",
    groundFill: 40,
    skyHeight: 28,
  },
  {
    id: "z0p1",
    short: "自吻加一",
    permitStory: "自吻碑加一",
    permitMath: <M><Zeta sub="0" /> + 1</M>,
    outputStory: "自吻碑（卡死不动）",
    outputMath: <><PsiM arg={<><Zeta sub="0" /> + 1</>} /> = <Zeta sub="0" /></>,
    status: "frozen",
    bellUsed: false,
    headline: "锈锁！门槛虽然放宽了，点名簿里却拿不出货",
    explain:
      "准许签确实允许投放「自吻碑」了——可第二道门禁死死卡着：只能投「点名簿里已经写得出名字」的东西！簿子里要么是比自吻碑矮的小石头，要么是天上的悬钟，中间全是断层，根本拿不出自吻碑去投。",
    groundFill: 40,
    skyHeight: 34,
  },
  {
    id: "g0",
    short: "闭环碑",
    permitStory: "闭环碑（仍在悬钟之下）",
    permitMath: <GammaOrd sub="0" />,
    outputStory: "自吻碑（依旧卡死不动）",
    outputMath: <><PsiM arg={<GammaOrd sub="0" />} /> = <Zeta sub="0" /></>,
    status: "frozen",
    bellUsed: false,
    headline: "地上任你拉多高，漏斗全程哑火",
    explain:
      "把准许签拉过青金碑、闭环碑、甚至拉过万槽碑也没用！因为从自吻碑一直到悬钟脚下这整整一大截，点名簿里一粒石头都没有，能投进去的翻来覆去还是老面孔。",
    groundFill: 40,
    skyHeight: 49,
  },
  {
    id: "bellp1",
    short: "悬钟加一",
    permitStory: "悬钟加一",
    permitMath: <M><OmegaOrd /> + 1</M>,
    outputStory: "破冰！跨过自吻碑的下一塔",
    outputMath: <><PsiM arg={<><OmegaOrd /> + 1</>} /> = <Eps sub={<><Zeta sub="0" /> + 1</>} /></>,
    status: "breakthrough",
    bellUsed: true,
    headline: "轰然破冰！口袋里打第一天起就揣着「悬钟名牌」",
    explain:
      "悬钟压根不用从地上拼——它的名牌天生就在四粒初始石子里！准许签一跨过悬钟，名牌立刻获准入斗，把悬钟的影子（正好就是刚才卡死亿万步的自吻碑！）砸成实砖落回点名簿，断层瞬间接通！",
    groundFill: 54,
    skyHeight: 74,
  },
  {
    id: "bell2",
    short: "悬钟复悬钟",
    permitStory: "悬钟乘悬钟（二次方）",
    permitMath: <M><OmegaOrd /><sup>2</sup></M>,
    outputStory: "青金碑",
    outputMath: <><PsiM arg={<><OmegaOrd /><sup>2</sup></>} /> = <Eta sub="0" /></>,
    status: "active",
    bellUsed: true,
    headline: "云端轻搭一梁，地上连破一整串自吻死锁",
    explain:
      "云上每多加一座悬钟，地上就砸开下一座自吻碑的冻。等云梁搭到「悬钟乘悬钟」，垂回地面的光斑已经一步跨到了青金碑。",
    groundFill: 64,
    skyHeight: 80,
  },
  {
    id: "bellbell",
    short: "悬钟叠悬钟",
    permitStory: "悬钟的悬钟次方",
    permitMath: <M><OmegaOrd /><sup><OmegaOrd /></sup></M>,
    outputStory: "闭环碑",
    outputMath: <><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /></sup></>} /> = <GammaOrd sub="0" /></>,
    status: "active",
    bellUsed: true,
    headline: "昔日榨干整只双环铜盘的终点，如今只是云端一次自叠",
    explain:
      "工坊没添一只新铜环，只用最普通的乘幂把口袋里的悬钟拿自己叠了一回，地上光斑便稳稳踩在了双环铜盘的闭环碑上。",
    groundFill: 75,
    skyHeight: 85,
  },
  {
    id: "svo",
    short: "悬钟叠天门层",
    permitStory: "悬钟的「悬钟的天门次方」",
    permitMath: <M><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></M>,
    outputStory: "有限匣尽头（小维布伦）",
    outputMath: <><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>ω</sup></sup></>} /> = 小维布伦序数</>,
    status: "active",
    bellUsed: true,
    headline: "三环、四环、百环、千环与枯枝赌局，一束光尽收脚底",
    explain:
      "天上用天门给悬钟的幂次计数，地上立刻越过四轮孤碑（阿克曼序数）和任意有限多只环拼出的全部铜匣。",
    groundFill: 84,
    skyHeight: 90,
  },
  {
    id: "lvo",
    short: "悬钟三叠",
    permitStory: "三层悬钟指数塔",
    permitMath: <M><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></M>,
    outputStory: "万槽碑（大维布伦）",
    outputMath: <><PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup><OmegaOrd /></sup></sup></>} /> = 大维布伦序数</>,
    status: "active",
    bellUsed: true,
    headline: "连超限长槽的尽头，也不过是天上多叠了一层悬钟",
    explain:
      "千万记住：不管云上脚手架搭得多吓人，漏斗指出的万槽碑依然老老实实躺在地面可数竹筐里，半寸也没飞上天。",
    groundFill: 92,
    skyHeight: 95,
  },
  {
    id: "bho",
    short: "云塔尽头",
    permitStory: "以悬钟为底叠不动的云塔",
    permitMath: <Eps sub={<><OmegaOrd /> + 1</>} />,
    outputStory: "初钟之影（二次永冻）",
    outputMath: <><PsiM arg={<Eps sub={<><OmegaOrd /> + 1</>} />} /> = 巴赫曼–霍华德序数</>,
    status: "exhausted",
    bellUsed: true,
    headline: "单钟气数耗尽：云端自己也撞上了叠不动的塔尖",
    explain:
      "拿悬钟一层层自叠到顶后，口袋里再没有比悬钟更大的第二块名牌来救场了。从此往后准许签拉得再高，这只单钟漏斗也永久定格在「初钟之影」。",
    groundFill: 100,
    skyHeight: 100,
  },
];

const RULE_BREAKS: { key: RuleBreak; label: string; verdictTitle: string; verdict: React.ReactNode }[] = [
  {
    key: "valid",
    label: "严守三条铁律",
    verdictTitle: "运转正常 · 永远产出可数新碑",
    verdict: "口袋只有四粒石子，每步只做有限次加乘幂，且只许折「点名簿自己已写出且排在签前」的名字——因此整本簿子永远只有可数行，地面永远剩着头一块空白。",
  },
  {
    key: "dropInSet",
    label: "拆律一：不必先写出",
    verdictTitle: "折叠崩溃！点名簿暴涨成不可数，空缺彻底溢干",
    verdict: (
      <>
        若改成「只要排在签前就能投，不必先由工坊写出」（只留 <M>ξ &lt; α</M>），它在自吻碑处就不会冻结，而是挨个吐出所有初定碑。等签移到悬钟时，漏斗一口气吞进不可数多个数，把悬钟下整条古道塞得水泄不通，再也找不出可数空缺！
      </>
    ),
  },
  {
    key: "dropStrict",
    label: "拆律二：准许等于自己",
    verdictTitle: "自指死循环！规则当场咬断自己",
    verdict: (
      <>
        若放宽成「小于<strong>或等于</strong>准许签」（<M>ξ ≤ α</M>），还没算出「今日空白是谁」，就准你把「今日空白」自己先写进点名簿——既规定它不在簿里，又把它塞进簿里，当场自相矛盾。
      </>
    ),
  },
  {
    key: "dropBell",
    label: "拆律三：抽走悬钟名牌",
    verdictTitle: "永困自吻碑，再无破冰之日",
    verdict: (
      <>
        若口袋里拿走悬钟名牌、只剩地面三石（<M>0, 1, ω</M>），工坊就失去那枚天生越过断层的种子。准许签往高处拉上亿万里，漏斗也只会永远卡死在第一座自吻碑上。
      </>
    ),
  },
];

export const CollapsingWorkshop: React.FC = () => {
  const { mode } = useReading();
  const [stageIdx, setStageIdx] = useState<number>(5);
  const [ruleBreak, setRuleBreak] = useState<RuleBreak>("valid");
  const [localMath, setLocalMath] = useState<boolean>(false);

  const showMath = mode !== "plain" || localMath;
  const stage = PERMIT_STAGES[stageIdx];
  const brokenInfo = RULE_BREAKS.find((r) => r.key === ruleBreak)!;
  const isBroken = ruleBreak !== "valid";

  const statusBadge =
    isBroken
      ? { text: "铁律已破", cls: "border-[#d4644e] bg-[#3b1c16] text-[#f5b4a7]" }
      : stage.status === "frozen"
        ? { text: "锈锁冻结", cls: "border-[#d4644e] bg-[#381d17] text-[#f2b3a6]" }
        : stage.status === "breakthrough"
          ? { text: "名牌破冰", cls: "border-[#7eb0be] bg-[#1b3136] text-[#bee2ec]" }
          : stage.status === "exhausted"
            ? { text: "二次永冻", cls: "border-[#c8a362] bg-[#332816] text-[#eed5a1]" }
            : { text: "正在折影", cls: "border-[#8a6d3b] bg-[#2a2319] text-[#e5cfa4]" };

  const beamVisible = !isBroken && stage.bellUsed;

  return (
    <div className="workbench-rubbing my-12 p-5 text-[#ede5d6] sm:p-8">
      <WorkbenchCorners dark />

      {/* Header */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#3c3328] pb-4">
        <div>
          <div className="flex items-center gap-2 text-[0.78rem] font-bold tracking-[0.22em] text-[#d4b377]">
            <span>考工器物 · 贰</span>
            <FishtailMark className="text-[#6e5a37]" />
          </div>
          <h3 className="mt-1 text-[1.2rem] font-bold tracking-[0.06em] text-[#f6efe2]">
            乌金拓盘 · 折影工坊模拟器
            {showMath && (
              <span className="ml-2.5 text-[0.86rem] font-normal text-[#96c2cf]">
                Madore 式单钟 <M>ψ</M>
              </span>
            )}
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className={`border px-2.5 py-1 text-[0.78rem] font-bold tracking-[0.08em] ${statusBadge.cls}`}>
            {statusBadge.text}
          </span>
          {mode === "plain" && (
            <button
              type="button"
              aria-pressed={localMath}
              onClick={() => setLocalMath((v) => !v)}
              className={`cursor-pointer border px-2.5 py-1 text-[0.8rem] transition-colors ${
                localMath
                  ? "border-[#7eb0be] bg-[#285360] text-[#f6efe2]"
                  : "border-[#544635] bg-[#241f19] text-[#d2c9b8] hover:border-[#c8a362]"
              }`}
            >
              {localMath ? "隐去记号" : "对照记号"}
            </button>
          )}
        </div>
      </div>

      {/* Stage selector slider & quick jumps */}
      <div className="mb-6 border border-[#3d3429] bg-[#231f1a] p-4 sm:p-5">
        <div className="mb-2.5 flex flex-wrap items-baseline justify-between gap-2">
          <label htmlFor="permit-slider" className="text-[0.89rem] font-bold text-[#ede3cf]">
            推拉墙上「准许签」：
            <span className="ml-1.5 text-[#eb8d7b]">{stage.permitStory}</span>
            {showMath && (
              <span className="ml-2 text-[0.9rem] font-normal text-[#a0cad6]">
                （<M>α = </M>{stage.permitMath}）
              </span>
            )}
          </label>
          <span className="text-[0.8rem] text-[#b0a694]">
            第 {stageIdx + 1} / {PERMIT_STAGES.length} 站
          </span>
        </div>

        <input
          id="permit-slider"
          type="range"
          min={0}
          max={PERMIT_STAGES.length - 1}
          step={1}
          value={stageIdx}
          onChange={(e) => {
            setRuleBreak("valid");
            setStageIdx(Number(e.target.value));
          }}
          className="brass-slider brass-slider-dark"
        />

        <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {[
              { idx: 0, text: "起手 · 空" },
              { idx: 4, text: "撞上自吻碑" },
              { idx: 5, text: "锈锁（自吻+1）" },
              { idx: 7, text: "破冰（悬钟+1）" },
              { idx: 9, text: "吞下闭环碑" },
              { idx: 12, text: "云塔尽头" },
            ].map((q) => (
              <button
                key={q.idx}
                type="button"
                onClick={() => {
                  setRuleBreak("valid");
                  setStageIdx(q.idx);
                }}
                className={`cursor-pointer border px-2.5 py-1 text-[0.8rem] transition-colors ${
                  stageIdx === q.idx && !isBroken
                    ? q.idx === 5
                      ? "border-[#d4644e] bg-[#4a221b] font-bold text-[#fae5e0]"
                      : q.idx === 7
                        ? "border-[#7eb0be] bg-[#1f3d45] font-bold text-[#eaf6f9]"
                        : "border-[#c8a362] bg-[#3d311c] font-bold text-[#f9eed8]"
                    : "border-[#463c30] bg-[#181613] text-[#c9c0b0] hover:border-[#8a6d3b]"
                }`}
              >
                {q.text}
              </button>
            ))}
          </div>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => {
                setRuleBreak("valid");
                setStageIdx((i) => Math.max(0, i - 1));
              }}
              disabled={stageIdx === 0}
              className="cursor-pointer border border-[#524535] bg-[#181613] px-3 py-1 text-[0.82rem] text-[#eae2d3] hover:border-[#c8a362] disabled:opacity-35"
            >
              ← 退一签
            </button>
            <button
              type="button"
              onClick={() => {
                setRuleBreak("valid");
                setStageIdx((i) => Math.min(PERMIT_STAGES.length - 1, i + 1));
              }}
              disabled={stageIdx === PERMIT_STAGES.length - 1}
              className="cursor-pointer border border-[#c8a362] bg-[#876429]/35 px-3 py-1 text-[0.82rem] font-bold text-[#f7f0e2] hover:bg-[#876429]/55 disabled:opacity-35"
            >
              进一签 →
            </button>
          </div>
        </div>
      </div>

      {/* Central Chamber Diagram + Explanation */}
      <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        {/* SVG Vertical Projection Chamber on warm inkstone ground */}
        <div className="flex flex-col justify-between border border-[#3d3429] bg-[#14120f] p-4 lg:col-span-6">
          <div className="mb-1 flex items-center justify-between text-[0.79rem] text-[#92bcc8]">
            <span>云上 · 不可数空域</span>
            <span className="text-[#db9080]">右标 · 准许签高度</span>
          </div>

          <svg
            viewBox="0 0 360 218"
            className="h-auto w-full"
            role="img"
            aria-label="折影漏斗剖面图：高空悬钟、准许签、口袋四石与地面点名簿"
          >
            {/* Cloud horizon separating uncountable bell above from countable road below */}
            <line
              x1="12"
              y1="96"
              x2="348"
              y2="96"
              stroke="#685943"
              strokeWidth="1.2"
              strokeDasharray="4 4"
            />
            <text x="14" y="118" fill="#b4aa98" fontSize="17">
              地上 · 可数区
            </text>

            {/* Distant hanging bronze bell */}
            <g opacity={ruleBreak === "dropBell" ? 0.16 : 1} style={{ transition: "opacity 320ms ease" }}>
              <path
                d="M 150 50 C 150 26, 198 26, 198 50 L 208 70 L 140 70 Z"
                fill={beamVisible ? "#2d525c" : "#2b251e"}
                stroke={beamVisible ? "#92c0cd" : "#7c6b52"}
                strokeWidth="1.6"
              />
              <circle cx="174" cy="22" r="4.2" fill="none" stroke="#92c0cd" strokeWidth="1.5" />
              <text x="218" y="55" fill="#dfd8c8" fontSize="17" fontWeight="700">
                {ruleBreak === "dropBell" ? "已抽走" : "悬钟"}
              </text>
            </g>

            {/* Sky projection ray dropping when permit passes Omega */}
            {beamVisible && (
              <line
                x1="174"
                y1="70"
                x2="174"
                y2="140"
                stroke="#85b9c8"
                strokeWidth={stage.status === "breakthrough" ? "3.2" : "2"}
                strokeOpacity="0.92"
              />
            )}

            {/* Rising permit bar marker on right edge */}
            <line x1="330" y1="198" x2="330" y2="18" stroke="#473d30" strokeWidth="2.2" />
            <g
              style={{
                transform: `translateY(${192 - stage.skyHeight * 1.66}px)`,
                transition: "transform 420ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
            >
              <line x1="310" y1="0" x2="344" y2="0" stroke="#d4644e" strokeWidth="2.6" />
              <polygon points="308,0 318,-6 318,6" fill="#d4644e" />
            </g>

            {/* Freeze lock positioned cleanly above funnel rim */}
            {!isBroken && stage.status === "frozen" && (
              <g className="animate-lock-pulse">
                <circle cx="174" cy="122" r="11" fill="#3b1d17" stroke="#d4644e" strokeWidth="1.6" />
                <line x1="169" y1="117" x2="179" y2="127" stroke="#f5bcb0" strokeWidth="1.9" />
                <line x1="179" y1="117" x2="169" y2="127" stroke="#f5bcb0" strokeWidth="1.9" />
              </g>
            )}

            {/* Brass Collapsing Funnel */}
            <g>
              <polygon
                points="135,140 213,140 185,174 163,174"
                fill="#2b2318"
                stroke={
                  isBroken || stage.status === "frozen"
                    ? "#d4644e"
                    : stage.status === "breakthrough"
                      ? "#92c0cd"
                      : "#c8a362"
                }
                strokeWidth="1.7"
              />
              <rect x="170" y="174" width="8" height="11" fill="#876429" />
              <text
                x="174"
                y="162"
                textAnchor="middle"
                fill="#f6efe2"
                fontSize="17"
                fontWeight="700"
              >
                折影
              </text>
            </g>

            {/* Ground countable ruler: filled names vs first gap */}
            <rect x="16" y="196" width="280" height="10" rx="1" fill="#2c261f" />
            <rect
              x="16"
              y="196"
              width={
                ruleBreak === "dropInSet"
                  ? 280
                  : ruleBreak === "dropBell"
                    ? 112
                    : Math.max(22, (stage.groundFill / 100) * 258)
              }
              height="10"
              rx="1"
              fill={
                ruleBreak === "dropInSet"
                  ? "#a63826"
                  : stage.bellUsed && !isBroken
                    ? "#4d8796"
                    : "#9e7a3b"
              }
              style={{ transition: "width 420ms cubic-bezier(0.22, 1, 0.36, 1), fill 300ms ease" }}
            />
            {ruleBreak !== "dropInSet" && (
              <>
                {!isBroken && stage.status === "breakthrough" && (
                  <circle
                    key={`rip-${stageIdx}`}
                    cx={16 + Math.max(22, (stage.groundFill / 100) * 258)}
                    cy="201"
                    r="11"
                    fill="none"
                    stroke="#92c0cd"
                    strokeWidth="2"
                    className="animate-ripple"
                  />
                )}
                <circle
                  cx={16 + (ruleBreak === "dropBell" ? 112 : Math.max(22, (stage.groundFill / 100) * 258))}
                  cy="201"
                  r="6.5"
                  fill="#14120f"
                  stroke="#e2715a"
                  strokeWidth="2.5"
                  style={{ transition: "cx 420ms cubic-bezier(0.22, 1, 0.36, 1)" }}
                />
              </>
            )}
          </svg>

          <div className="mt-1.5 flex items-center justify-between gap-2 text-[0.79rem]">
            <span className="text-[#b3aa99]">点名簿已贴满区</span>
            <span className="text-[#e89d8d]">
              {ruleBreak === "dropInSet" ? "空缺消失！" : "○ 头一块空碑"}
            </span>
          </div>

          {/* Pocket of 4 initial seeds */}
          <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#332b22] pt-3">
            <span className="text-[0.8rem] text-[#a99f8e]">口袋四石：</span>
            {[
              { name: "空", m: "0", enabled: true, active: stageIdx >= 1 },
              { name: "一", m: "1", enabled: true, active: stageIdx >= 2 },
              { name: "天门", m: "ω", enabled: true, active: stageIdx >= 3 },
              {
                name: "悬钟名牌",
                m: "Ω",
                enabled: ruleBreak !== "dropBell",
                active: stage.bellUsed && ruleBreak !== "dropBell",
                isBell: true,
              },
            ].map((seed) => (
              <span
                key={seed.name}
                className={`border px-2.5 py-0.5 text-[0.8rem] transition-colors ${
                  !seed.enabled
                    ? "border-dashed border-[#5c3e37] text-[#856760] line-through"
                    : seed.isBell
                      ? seed.active
                        ? "border-[#85b9c8] bg-[#1e3940] font-bold text-[#eaf6f9]"
                        : "border-[#4b5c61] bg-[#1c2325] text-[#a7c4cc]"
                      : seed.active
                        ? "border-[#c8a362]/75 bg-[#302618] text-[#f2e6ce]"
                        : "border-[#463c30] bg-[#1d1a16] text-[#b2a897]"
                }`}
              >
                {seed.name}
                {showMath ? <span className="ml-1 opacity-85"><M>{seed.m}</M></span> : null}
                {seed.isBell && seed.enabled && !seed.active && (
                  <span className="ml-1 text-[0.78rem] text-[#8fb0ba]">（待放行）</span>
                )}
                {seed.isBell && seed.active && (
                  <span className="ml-1 text-[0.78rem] text-[#a8dbe8]">（已入斗）</span>
                )}
              </span>
            ))}
          </div>
        </div>

        {/* Live Readout Panel */}
        <div className="flex flex-col justify-between gap-4 lg:col-span-6">
          {!isBroken ? (
            <div
              className={`flex-1 border-y border-r border-l-[3px] p-5 ${
                stage.status === "frozen"
                  ? "border-y-[#5c3027] border-r-[#5c3027] border-l-[#d4644e] bg-[#261815]"
                  : stage.status === "breakthrough"
                    ? "border-y-[#3b5c66] border-r-[#3b5c66] border-l-[#85b9c8] bg-[#172529]"
                    : stage.status === "exhausted"
                      ? "border-y-[#6b552c] border-r-[#6b552c] border-l-[#c8a362] bg-[#251e13]"
                      : "border-y-[#42382c] border-r-[#42382c] border-l-[#9c7a44] bg-[#221e19]"
              }`}
            >
              <p className="text-[0.8rem] tracking-[0.1em] text-[#b3aa99]">漏斗此刻指认的地上新碑</p>
              <p className="mt-1.5 text-[1.28rem] font-bold text-[#f7f0e4]">{stage.outputStory}</p>
              {showMath && (
                <p className="mt-2 inline-block border border-[#3c3429] bg-[#14120f] px-3 py-1 text-[0.95rem] text-[#a2cfdc]">
                  {stage.outputMath}
                </p>
              )}
              <h4
                className={`mt-4 text-[0.98rem] font-bold ${
                  stage.status === "frozen"
                    ? "text-[#f2a696]"
                    : stage.status === "breakthrough"
                      ? "text-[#a6daea]"
                      : stage.status === "exhausted"
                        ? "text-[#e7c785]"
                        : "text-[#e4dbc8]"
                }`}
              >
                {stage.headline}
              </h4>
              <p className="mt-2 text-[0.94rem] leading-[1.88] text-[#dcd4c5]">{stage.explain}</p>
              {showMath && stage.id === "svo" && (
                <p className="mt-2 text-[0.84rem] text-[#aea595]">
                  注：前一站四轮孤碑（阿克曼序数 <Phi args="1,0,0,0" />）对应{" "}
                  <PsiM arg={<><OmegaOrd /><sup><OmegaOrd /><sup>2</sup></sup></>} />。
                </p>
              )}
            </div>
          ) : (
            <div className="flex-1 border-y border-r border-l-[3px] border-y-[#78392d] border-r-[#78392d] border-l-[#d4644e] bg-[#291815] p-5">
              <p className="text-[0.8rem] tracking-[0.12em] text-[#eb9988]">拆条件实验 · 异常警报</p>
              <p className="mt-2 text-[1.18rem] font-bold text-[#fae8e4]">
                {brokenInfo.verdictTitle}
              </p>
              <p className="mt-3 text-[0.95rem] leading-[1.88] text-[#eadbd6]">
                {brokenInfo.verdict}
              </p>
              <button
                type="button"
                onClick={() => setRuleBreak("valid")}
                className="mt-4 cursor-pointer border border-[#c8a362] bg-transparent px-3.5 py-1.5 text-[0.84rem] text-[#f2e8d4] hover:bg-[#c8a362]/15"
              >
                恢复三条铁律
              </button>
            </div>
          )}

          {/* Condition Removal Switchboard */}
          <div className="border border-[#3d3429] bg-[#1d1a16] p-4">
            <p className="mb-2.5 text-[0.82rem] font-bold tracking-[0.08em] text-[#d4b377]">
              亲手拆掉一条铁律，看工坊为什么非它不可：
            </p>
            <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2">
              {RULE_BREAKS.map((r) => {
                const active = ruleBreak === r.key;
                return (
                  <button
                    key={r.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setRuleBreak(r.key)}
                    className={`cursor-pointer border px-3 py-2 text-left text-[0.82rem] transition-colors ${
                      active
                        ? r.key === "valid"
                          ? "border-[#85b9c8] bg-[#1c3238] font-bold text-[#eaf6f9]"
                          : "border-[#d4644e] bg-[#43201a] font-bold text-[#fcebe8]"
                        : "border-[#3f362b] bg-[#151310] text-[#cbc2b2] hover:border-[#7d643a]"
                    }`}
                  >
                    {r.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
