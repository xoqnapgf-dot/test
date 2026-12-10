import React, { useState } from "react";
import { FishtailMark, WorkbenchCorners } from "../BookOrnaments";
import { Eps, Eta, GammaOrd, M, Phi, Zeta } from "../MathGlyph";
import { useReading } from "../ReadingHelpers";

type TabKey = "dial" | "swallow" | "jump";

interface OuterOption {
  id: string;
  story: string;
  angle: number;
  math: React.ReactNode;
}

interface InnerOption {
  id: string;
  story: string;
  angle: number;
  math: React.ReactNode;
}

const OUTER_OPTIONS: OuterOption[] = [
  { id: "0", story: "零 · 叠小塔", angle: 0, math: "0" },
  { id: "1", story: "一 · 朱砂墨", angle: 50, math: "1" },
  { id: "2", story: "二 · 玄墨", angle: 100, math: "2" },
  { id: "3", story: "三 · 青金墨", angle: 150, math: "3" },
  { id: "w", story: "天门号墨", angle: 215, math: "ω" },
  { id: "e0", story: "初定作墨", angle: 280, math: <Eps sub="0" /> },
];

const INNER_OPTIONS: InnerOption[] = [
  { id: "0", story: "头一座", angle: 0, math: "0" },
  { id: "1", story: "第二座", angle: 82, math: "1" },
  { id: "w", story: "天门号", angle: 175, math: "ω" },
];

function describeDial(outerId: string, innerId: string): {
  title: string;
  mathExpr: React.ReactNode;
  mathAlias: React.ReactNode;
  plain: string;
  sequence: string;
  mathSeq: React.ReactNode;
} {
  const outer = OUTER_OPTIONS.find((o) => o.id === outerId)!;
  const inner = INNER_OPTIONS.find((i) => i.id === innerId)!;
  const mathExpr = (
    <Phi
      args={
        <>
          {outer.math}, {inner.math}
        </>
      }
    />
  );

  if (outerId === "0") {
    if (innerId === "0")
      return {
        title: "第一块实石",
        mathExpr,
        mathAlias: <M>ω<sup>0</sup> = 1</M>,
        plain: "外环停在零，还不找不动点，只拿天门当底算次方。零次方就是脚边最朴素的那一块实石。",
        sequence: "一步到位，不用无穷逼近。",
        mathSeq: <M>1</M>,
      };
    if (innerId === "1")
      return {
        title: "一道天门",
        mathExpr,
        mathAlias: <M>ω<sup>1</sup> = ω</M>,
        plain: "一块石、两块石、三块石……所有有限步走完之后，头一块比它们都高的碑。",
        sequence: "一石 → 二石 → 三石 → 四石 → … 的汇聚处",
        mathSeq: <M>sup&#123;0, 1, 2, 3, …&#125;</M>,
      };
    return {
      title: "天门叠天门",
      mathExpr,
      mathAlias: <M>ω<sup>ω</sup></M>,
      plain: "天门的二次方、三次方、四次方……任意有限层盒子全都装完后的汇聚处，离「叠不动」的初定碑还远得很。",
      sequence: "天门 → 天门二次方 → 天门三次方 → … 的汇聚处",
      mathSeq: <M>sup&#123;ω, ω<sup>2</sup>, ω<sup>3</sup>, …&#125;</M>,
    };
  }

  if (outerId === "1") {
    if (innerId === "0")
      return {
        title: "初定碑",
        mathExpr,
        mathAlias: <Eps sub="0" />,
        plain: "头一块「往头上再叠一层天门也纹丝不动」的石碑。零号规矩在它身上第一次失效。",
        sequence: "一石 → 天门 → 二层天门塔 → 三层天门塔 → … 的汇聚处",
        mathSeq: <M>sup&#123;1, ω, ω<sup>ω</sup>, ω<sup>ω<sup>ω</sup></sup>, …&#125;</M>,
      };
    if (innerId === "1")
      return {
        title: "二号初定碑",
        mathExpr,
        mathAlias: <Eps sub="1" />,
        plain: "先在初定碑顶上多垫一石打破原地打转，再拿天门一层层往上叠（和拿初定碑自己当底叠塔，最终停在同一处）。",
        sequence: "初定加一 → 天门叠它 → 再叠一层天门 → … 的汇聚处",
        mathSeq: (
          <M>
            sup&#123;ε<sub>0</sub> + 1, ω<sup>ε<sub>0</sub>+1</sup>, …&#125; = sup&#123;ε<sub>0</sub>, ε<sub>0</sub><sup>ε<sub>0</sub></sup>, …&#125;
          </M>
        ),
      };
    return {
      title: "天门号初定碑",
      mathExpr,
      mathAlias: <Eps sub="ω" />,
      plain: "第一、第二、第三……整串初定碑排到头。不用再叠塔，它的汇聚处天然就是一块初定碑。",
      sequence: "初定碑 → 二号初定 → 三号初定 → … 的汇聚处",
      mathSeq: <M>sup&#123;ε<sub>0</sub>, ε<sub>1</sub>, ε<sub>2</sub>, …&#125;</M>,
    };
  }

  if (outerId === "2") {
    if (innerId === "0")
      return {
        title: "自吻碑",
        mathExpr,
        mathAlias: <Zeta sub="0" />,
        plain: "朱砂排队号终于追上了碑身自己！往头上叠天门它不动，把碑身塞进朱砂排队号里它还是不动。",
        sequence: "初定碑 → 「初定」号初定碑 → 再套一层朱砂号 → … 的汇聚处",
        mathSeq: <M>sup&#123;0, ε<sub>0</sub>, ε<sub>ε<sub>0</sub></sub>, ε<sub>ε<sub>ε<sub>0</sub></sub></sub>, …&#125;</M>,
      };
    if (innerId === "1")
      return {
        title: "第二座自吻碑",
        mathExpr,
        mathAlias: <Zeta sub="1" />,
        plain: "千万不能直接拿自吻碑去套朱砂号（会原地锁死）！必须先多垫一石，再一轮轮套朱砂号直到第二次追平。",
        sequence: "自吻加一 → 套一次朱砂号 → 套两次朱砂号 → … 的汇聚处",
        mathSeq: <M>sup&#123;ζ<sub>0</sub> + 1, ε<sub>ζ<sub>0</sub>+1</sub>, ε<sub>ε<sub>ζ<sub>0</sub>+1</sub></sub>, …&#125;</M>,
      };
    return {
      title: "天门号自吻碑",
      mathExpr,
      mathAlias: <Zeta sub="ω" />,
      plain: "第一、第二、第三……整串自吻碑的汇聚处。不用重新追赶，它天生同时免疫叠塔与朱砂排队号。",
      sequence: "自吻碑 → 第二座自吻 → 第三座自吻 → … 的汇聚处",
      mathSeq: <M>sup&#123;ζ<sub>0</sub>, ζ<sub>1</sub>, ζ<sub>2</sub>, …&#125;</M>,
    };
  }

  if (outerId === "3") {
    if (innerId === "0")
      return {
        title: "青金碑",
        mathExpr,
        mathAlias: <Eta sub="0" />,
        plain: "玄墨的排队号也追上了自己。叠小塔、朱砂号、玄墨号——前三种功夫涂上去全都留不下新痕。",
        sequence: "自吻碑 → 「自吻」号自吻碑 → 再套一层玄墨号 → … 的汇聚处",
        mathSeq: <M>sup&#123;0, ζ<sub>0</sub>, ζ<sub>ζ<sub>0</sub></sub>, ζ<sub>ζ<sub>ζ<sub>0</sub></sub></sub>, …&#125;</M>,
      };
    if (innerId === "1")
      return {
        title: "第二座青金碑",
        mathExpr,
        mathAlias: <Eta sub="1" />,
        plain: "青金碑顶上垫一片薄石，再把玄墨排队号一轮轮往里套，直到第二次追平。",
        sequence: "青金加一 → 套一次玄墨号 → 套两次玄墨号 → … 的汇聚处",
        mathSeq: <M>sup&#123;η<sub>0</sub> + 1, ζ<sub>η<sub>0</sub>+1</sub>, ζ<sub>ζ<sub>η<sub>0</sub>+1</sub></sub>, …&#125;</M>,
      };
    return {
      title: "天门号青金碑",
      mathExpr,
      mathAlias: <Eta sub="ω" />,
      plain: "一整串青金碑排到头的汇聚处，自动稳稳停在公共不动点上。",
      sequence: "青金碑 → 第二座青金 → 第三座青金 → … 的汇聚处",
      mathSeq: <M>sup&#123;η<sub>0</sub>, η<sub>1</sub>, η<sub>2</sub>, …&#125;</M>,
    };
  }

  if (outerId === "w") {
    if (innerId === "0")
      return {
        title: "百墨不侵碑",
        mathExpr,
        mathAlias: <Phi args="ω, 0" />,
        plain: "外环拧到了「天门」。零号、一号、二号、一百号……凡是有限数字叫得出来的墨色，泼上去全都不动！",
        sequence: "实石 → 初定碑 → 自吻碑 → 青金碑 → 四号墨首碑 → … 的汇聚处",
        mathSeq: <M>sup&#123;φ(0,0), φ(1,0), φ(2,0), φ(3,0), …&#125;</M>,
      };
    if (innerId === "1")
      return {
        title: "第二座百墨不侵碑",
        mathExpr,
        mathAlias: <Phi args="ω, 1" />,
        plain: "先加一打破静止，再把一号、二号、三号……所有有限号墨色轮流过一遍取汇聚处。",
        sequence: "以「百墨加一」为起点，顺次涂遍一、二、三…号墨再收束",
        mathSeq: <M>sup&#123;φ(n, φ(ω, 0) + 1) : n &lt; ω&#125;</M>,
      };
    return {
      title: "天门号百墨不侵碑",
      mathExpr,
      mathAlias: <Phi args="ω, ω" />,
      plain: "留神别认错：这里铜盘依然只有两只环，外环才走到天门——离闭环碑（更别提小维布伦）还差着十万八千里。",
      sequence: "头一座 → 第二座 → 第三座百墨不侵碑 → … 的汇聚处",
      mathSeq: <M>sup&#123;φ(ω, 0), φ(ω, 1), φ(ω, 2), …&#125;</M>,
    };
  }

  if (innerId === "0")
    return {
      title: "初定作墨 · 首碑",
      mathExpr,
      mathAlias: <Phi args={<><Eps sub="0" />, 0</>} />,
      plain: "直接拿整座「初定碑」当墨色编号刻进外环！凡编号比初定碑小的无穷多种墨，泼上来全无反应。",
      sequence: "外环从零一路爬向初定碑时，各色墨首碑的汇聚处",
      mathSeq: <M>sup&#123;φ(α, 0) : α &lt; ε<sub>0</sub>&#125;</M>,
    };
  if (innerId === "1")
    return {
      title: "初定作墨 · 次碑",
      mathExpr,
      mathAlias: <Phi args={<><Eps sub="0" />, 1</>} />,
      plain: "在首碑顶上垫一石后，再次扛住所有编号小于初定碑的墨色的第二座静止碑。",
      sequence: "越过首碑后，对全部早先墨色的第二处公共不动点",
      mathSeq: <M>sup&#123;φ(α, φ(ε<sub>0</sub>, 0) + 1) : α &lt; ε<sub>0</sub>&#125;</M>,
    };
  return {
    title: "初定作墨 · 天门碑",
    mathExpr,
    mathAlias: <Phi args={<><Eps sub="0" />, ω</>} />,
    plain: "连这一串也还在双环铜盘肚子里——切换上方「喂回外环」，看怎么把整只双环铜盘彻底榨干！",
    sequence: "初定作墨首碑 → 次碑 → 三碑 → … 的汇聚处",
    mathSeq: <M>sup&#123;φ(ε<sub>0</sub>, n) : n &lt; ω&#125;</M>,
  };
}

interface SwallowStep {
  step: number;
  label: string;
  outerText: string;
  outputText: string;
  math: React.ReactNode;
  note: string;
  angle: number;
  radiusScale: number;
  locked?: boolean;
}

const SWALLOW_STEPS: SwallowStep[] = [
  {
    step: 0,
    label: "起手",
    outerText: "空",
    outputText: "第一块实石",
    math: <M>φ(0, 0) = 1</M>,
    note: "外环填零，内环归零。铜盘吐出最普通的一块石头。",
    angle: 0,
    radiusScale: 1,
  },
  {
    step: 1,
    label: "第一回灌",
    outerText: "一",
    outputText: "初定碑",
    math: <M>φ(1, 0) = ε<sub>0</sub></M>,
    note: "把刚吐出的「一」原样抄进外环。只喂了一回，就一步跨过所有有限层指数塔，立出初定碑。",
    angle: 68,
    radiusScale: 0.84,
  },
  {
    step: 2,
    label: "第二回灌",
    outerText: "初定碑",
    outputText: "「初定」号墨的首碑",
    math: <M>φ(ε<sub>0</sub>, 0)</M>,
    note: "把整座初定碑抄进外环当墨色号——玄墨、青金、百墨不侵碑一眨眼全被甩在脚后跟。",
    angle: 138,
    radiusScale: 0.68,
  },
  {
    step: 3,
    label: "第三回灌",
    outerText: "「初定」号墨首碑",
    outputText: "第三层回灌碑",
    math: <M>φ(φ(ε<sub>0</sub>, 0), 0)</M>,
    note: "不歇气，把刚立出的巨碑再塞回外环。每喂一次，连「墨色目录」本身都翻上一整重天。",
    angle: 210,
    radiusScale: 0.52,
  },
  {
    step: 4,
    label: "第四回灌",
    outerText: "第三层回灌碑",
    outputText: "第四层回灌碑",
    math: <M>φ(φ(φ(ε<sub>0</sub>, 0), 0), 0)</M>,
    note: "吐出来再喂回去，一环扣一环往圆心收紧。步步登天，却依旧只是可数的无穷一串。",
    angle: 282,
    radiusScale: 0.36,
  },
  {
    step: 5,
    label: "汇聚 · 自吞",
    outerText: "闭环碑",
    outputText: "闭环碑（纹丝不动）",
    math: <M>φ(<GammaOrd sub="0" />, 0) = <GammaOrd sub="0" /></M>,
    note: "取前面整串无穷回灌的汇聚处。把这座「闭环碑」再喂进外环，咔哒一声——吐出来的还是它自己！两只铜环彻底咬平。",
    angle: 360,
    radiusScale: 0.16,
    locked: true,
  },
];

export const VeblenDial: React.FC = () => {
  const { mode } = useReading();
  const [tab, setTab] = useState<TabKey>("dial");
  const [outerId, setOuterId] = useState<string>("2");
  const [innerId, setInnerId] = useState<string>("0");
  const [swallowIdx, setSwallowIdx] = useState<number>(0);
  const [jumpBroken, setJumpBroken] = useState<boolean>(false);
  const [localMath, setLocalMath] = useState<boolean>(false);

  const showMath = mode !== "plain" || localMath;
  const outer = OUTER_OPTIONS.find((o) => o.id === outerId)!;
  const inner = INNER_OPTIONS.find((i) => i.id === innerId)!;
  const dialInfo = describeDial(outerId, innerId);
  const currentSwallow = SWALLOW_STEPS[swallowIdx];

  const tickMarks = Array.from({ length: 36 }, (_, i) => i * 10);

  return (
    <div className="workbench-paper my-12 p-5 sm:p-8">
      <WorkbenchCorners />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#cabca2] pb-4">
        <div>
          <div className="flex items-center gap-2 text-[0.78rem] font-bold tracking-[0.2em] text-[#7a5820]">
            <span>考工器物 · 壹</span>
            <FishtailMark className="text-[#b5a17d]" />
          </div>
          <h3 className="mt-1 text-[1.2rem] font-bold tracking-[0.06em] text-[#1d1b17]">
            双环与自吞铜盘
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex border border-[#bfa982] bg-[#faf6ed] p-0.5 text-[0.82rem]">
            {(
              [
                { k: "dial", label: "自由拨环" },
                { k: "swallow", label: "喂回外环" },
                { k: "jump", label: "跳步反例" },
              ] as const
            ).map((t) => (
              <button
                key={t.k}
                type="button"
                aria-pressed={tab === t.k}
                onClick={() => setTab(t.k)}
                className={`cursor-pointer border-0 px-3 py-1.5 transition-colors ${
                  tab === t.k
                    ? "bg-[#a63826] font-bold text-[#faf6ed]"
                    : "bg-transparent text-[#4a443a] hover:text-[#1d1b17]"
                }`}
              >
                {t.label}
              </button>
            ))}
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
      </div>

      {tab === "dial" && (
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
          {/* Interactive rotating brass SVG dial on warm inkstone bed */}
          <div className="flex flex-col items-center lg:col-span-5">
            <svg
              viewBox="0 0 280 280"
              className="h-auto w-full max-w-[270px] select-none"
              role="img"
              aria-label={`双环铜盘：外环${outer.story}，内环${inner.story}`}
            >
              {/* Warm Duan-inkstone base plate */}
              <circle cx="140" cy="140" r="132" fill="#231f1a" stroke="#876429" strokeWidth="1.6" />
              <circle cx="140" cy="140" r="125" fill="none" stroke="#c8a362" strokeOpacity="0.3" strokeWidth="1" />

              {/* Fixed top hairline index pointer */}
              <polygon points="140,6 134,20 146,20" fill="#a63826" />
              <line x1="140" y1="20" x2="140" y2="88" stroke="#d4644e" strokeWidth="1.2" strokeDasharray="2 3" />

              {/* Outer ring (kind of ink / first slot) */}
              <g
                style={{
                  transform: `rotate(${-outer.angle}deg)`,
                  transformOrigin: "140px 140px",
                  transition: "transform 520ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <circle cx="140" cy="140" r="108" fill="none" stroke="#ba9655" strokeWidth="26" />
                <circle cx="140" cy="140" r="121" fill="none" stroke="#694d1e" strokeWidth="1.2" />
                <circle cx="140" cy="140" r="95" fill="none" stroke="#694d1e" strokeWidth="1.2" />
                {tickMarks.map((deg) => (
                  <line
                    key={deg}
                    x1="140"
                    y1="20"
                    x2="140"
                    y2={deg % 30 === 0 ? "30" : "25"}
                    stroke="#2b2112"
                    strokeWidth={deg % 30 === 0 ? "1.3" : "0.75"}
                    transform={`rotate(${deg} 140 140)`}
                  />
                ))}
                {OUTER_OPTIONS.map((opt) => {
                  const selected = opt.id === outerId;
                  return (
                    <g key={opt.id} transform={`rotate(${opt.angle} 140 140)`}>
                      <circle
                        cx="140"
                        cy="33"
                        r={selected ? "5.2" : "3.2"}
                        fill={selected ? "#a63826" : "#2d2213"}
                        stroke={selected ? "#faf6ed" : "none"}
                        strokeWidth="1.2"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Inner ring (index along that ink / second slot) */}
              <g
                style={{
                  transform: `rotate(${-inner.angle}deg)`,
                  transformOrigin: "140px 140px",
                  transition: "transform 460ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
              >
                <circle cx="140" cy="140" r="76" fill="none" stroke="#d2b479" strokeWidth="20" />
                <circle cx="140" cy="140" r="86" fill="none" stroke="#694d1e" strokeWidth="1" />
                <circle cx="140" cy="140" r="66" fill="none" stroke="#694d1e" strokeWidth="1" />
                {tickMarks
                  .filter((_, idx) => idx % 2 === 0)
                  .map((deg) => (
                    <line
                      key={deg}
                      x1="140"
                      y1="54"
                      x2="140"
                      y2="61"
                      stroke="#2b2112"
                      strokeWidth="0.9"
                      transform={`rotate(${deg} 140 140)`}
                    />
                  ))}
                {INNER_OPTIONS.map((opt) => {
                  const selected = opt.id === innerId;
                  return (
                    <g key={opt.id} transform={`rotate(${opt.angle} 140 140)`}>
                      <circle
                        cx="140"
                        cy="64"
                        r={selected ? "4.6" : "2.8"}
                        fill={selected ? "#285360" : "#3a2e1b"}
                        stroke={selected ? "#faf6ed" : "none"}
                        strokeWidth="1.2"
                      />
                    </g>
                  );
                })}
              </g>

              {/* Center pine-soot core displaying the output monument */}
              <circle cx="140" cy="140" r="59" fill="#191613" stroke="#876429" strokeWidth="1.2" />
              <text
                x="140"
                y="128"
                textAnchor="middle"
                fill="#c8a362"
                fontSize="13.5"
                letterSpacing="1.5"
              >
                盘心吐碑
              </text>
              <text
                x="140"
                y="153"
                textAnchor="middle"
                fill="#f6efe2"
                fontSize="15"
                fontWeight="700"
              >
                {dialInfo.title}
              </text>
            </svg>
            <p className="mt-2.5 text-[0.82rem] text-[#5c5448]">
              外环管「用第几种墨」 · 内环管「挑第几座碑」
            </p>
          </div>

          {/* Controls and readout */}
          <div className="space-y-5 lg:col-span-7">
            <div>
              <p className="mb-2 text-[0.84rem] font-bold text-[#8f2d1d]">
                拨动外环 · 第几种墨{showMath ? <>（<M>α</M>）</> : null}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {OUTER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={outerId === opt.id}
                    onClick={() => setOuterId(opt.id)}
                    className={`cursor-pointer border px-3 py-1.5 text-[0.84rem] transition-colors ${
                      outerId === opt.id
                        ? "border-[#a63826] bg-[#a63826] font-bold text-[#faf6ed]"
                        : "border-[#c6b89e] bg-[#faf6ed] text-[#2c2821] hover:border-[#876429]"
                    }`}
                  >
                    {opt.story}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="mb-2 text-[0.84rem] font-bold text-[#285360]">
                拨动内环 · 该墨下第几座{showMath ? <>（<M>β</M>）</> : null}
              </p>
              <div className="flex flex-wrap gap-1.5">
                {INNER_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={innerId === opt.id}
                    onClick={() => setInnerId(opt.id)}
                    className={`cursor-pointer border px-3 py-1.5 text-[0.84rem] transition-colors ${
                      innerId === opt.id
                        ? "border-[#285360] bg-[#285360] font-bold text-[#faf6ed]"
                        : "border-[#c6b89e] bg-[#faf6ed] text-[#2c2821] hover:border-[#285360]"
                    }`}
                  >
                    {opt.story}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-y border-r border-l-[3px] border-y-[#cbbea6] border-r-[#cbbea6] border-l-[#876429] bg-[#faf6ed] p-4 sm:p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h4 className="text-[1.08rem] font-bold text-[#1d1b17]">{dialInfo.title}</h4>
                {showMath && (
                  <span className="border border-[#d3c6ae] bg-[#efe7d6] px-2.5 py-0.5 text-[0.92rem] text-[#224c59]">
                    {dialInfo.mathExpr} = {dialInfo.mathAlias}
                  </span>
                )}
              </div>
              <p className="mt-2.5 text-[0.94rem] leading-[1.84] text-[#333029]">
                {dialInfo.plain}
              </p>
              <div className="mt-3 border-t border-[#e4dac6] pt-2.5 text-[0.86rem] text-[#5a5347]">
                <span className="font-bold text-[#7a5820]">由哪一串台阶逼近：</span>
                <span>{dialInfo.sequence}</span>
                {showMath && (
                  <span className="mt-1 block text-[0.9rem] text-[#285360]">
                    {dialInfo.mathSeq}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === "swallow" && (
        <div className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12">
          <div className="flex flex-col items-center lg:col-span-5">
            <svg
              viewBox="0 0 280 280"
              className="h-auto w-full max-w-[270px]"
              role="img"
              aria-label={`外环回灌第${currentSwallow.step}步：${currentSwallow.outputText}`}
            >
              <circle cx="140" cy="140" r="130" fill="#1e1b17" stroke="#876429" strokeWidth="1.5" />
              {SWALLOW_STEPS.map((s) => {
                const r = 108 * s.radiusScale;
                const reached = s.step <= swallowIdx;
                const active = s.step === swallowIdx;
                return (
                  <circle
                    key={s.step}
                    cx="140"
                    cy="140"
                    r={r}
                    fill={s.locked && active ? "rgba(166, 56, 38, 0.26)" : "none"}
                    stroke={
                      active
                        ? s.locked
                          ? "#d4644e"
                          : "#dfc088"
                        : reached
                          ? "rgba(200,163,98,0.46)"
                          : "rgba(200,163,98,0.15)"
                    }
                    strokeWidth={active ? "2.4" : "1.1"}
                    strokeDasharray={s.step === 4 ? "4 3" : undefined}
                    style={{ transition: "all 380ms ease" }}
                  />
                );
              })}
              <path
                d="M 140 122 C 198 118, 224 72, 166 36"
                fill="none"
                stroke={currentSwallow.locked ? "#d4644e" : "#7eb0be"}
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <polygon
                points="158,33 170,31 166,42"
                fill={currentSwallow.locked ? "#d4644e" : "#7eb0be"}
              />
              <circle
                cx="140"
                cy="140"
                r="7"
                fill={currentSwallow.locked ? "#d4644e" : "#c8a362"}
              />
              <text
                x="140"
                y="247"
                textAnchor="middle"
                fill={currentSwallow.locked ? "#f0b0a2" : "#dfd7c7"}
                fontSize="14"
                fontWeight="700"
              >
                {currentSwallow.locked ? "圆心咬合 · 喂不动了" : `${currentSwallow.label}（${swallowIdx}/5）`}
              </text>
            </svg>
          </div>

          <div className="space-y-4 lg:col-span-7">
            <p className="text-[0.93rem] leading-[1.82] text-[#3a362e]">
              内环全程归零不动。每次点「把结果喂回外环」，就把盘心刚立出的石碑当作下一轮的「墨色编号」塞进外环——亲眼看外环如何追平自己。
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSwallowIdx((i) => Math.min(SWALLOW_STEPS.length - 1, i + 1))}
                disabled={swallowIdx === SWALLOW_STEPS.length - 1}
                className="cursor-pointer border border-[#a63826] bg-[#a63826] px-4 py-2 text-[0.88rem] font-bold text-[#faf6ed] transition-colors hover:bg-[#8c2d1d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {swallowIdx === SWALLOW_STEPS.length - 1 ? "已抵达闭环碑" : "把结果喂回外环 →"}
              </button>
              <button
                type="button"
                onClick={() => setSwallowIdx(0)}
                className="cursor-pointer border border-[#bba98c] bg-[#faf6ed] px-3.5 py-2 text-[0.86rem] text-[#3a362e] hover:border-[#876429]"
              >
                归零重转
              </button>
            </div>

            <div
              className={`border-y border-r border-l-[3px] p-4 sm:p-5 transition-colors ${
                currentSwallow.locked
                  ? "border-y-[#cca399] border-r-[#cca399] border-l-[#a63826] bg-[#f7eae5]"
                  : "border-y-[#cbbea6] border-r-[#cbbea6] border-l-[#876429] bg-[#faf6ed]"
              }`}
            >
              <div className="grid grid-cols-1 gap-2 text-[0.88rem] sm:grid-cols-2">
                <div>
                  <span className="text-[#665e51]">外环此刻填：</span>
                  <strong className="text-[#1d1b17]">{currentSwallow.outerText}</strong>
                </div>
                <div>
                  <span className="text-[#665e51]">盘心吐出：</span>
                  <strong className={currentSwallow.locked ? "text-[#922e1e]" : "text-[#224c59]"}>
                    {currentSwallow.outputText}
                  </strong>
                </div>
              </div>
              {showMath && (
                <p className="mt-2.5 border border-[#dfd5c1] bg-[#efe7d6] px-3 py-1.5 text-[0.94rem] text-[#1f4552]">
                  {currentSwallow.math}
                </p>
              )}
              <p className="mt-2.5 text-[0.93rem] leading-[1.82] text-[#312e27]">
                {currentSwallow.note}
              </p>
            </div>
          </div>
        </div>
      )}

      {tab === "jump" && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="max-w-[36rem] text-[0.93rem] leading-[1.82] text-[#37332b]">
              为什么反复回灌一定会在汇聚处撞出不动点？全靠<strong>「不跳步」</strong>三个字。把规矩改成「每走一步多蹦一石」，立刻失灵：
            </p>
            <div className="flex border border-[#bfa982] bg-[#faf6ed] p-0.5 text-[0.83rem]">
              <button
                type="button"
                aria-pressed={!jumpBroken}
                onClick={() => setJumpBroken(false)}
                className={`cursor-pointer border-0 px-3 py-1.5 ${
                  !jumpBroken
                    ? "bg-[#285360] font-bold text-[#faf6ed]"
                    : "bg-transparent text-[#4a443a]"
                }`}
              >
                守约 · 不跳步
              </button>
              <button
                type="button"
                aria-pressed={jumpBroken}
                onClick={() => setJumpBroken(true)}
                className={`cursor-pointer border-0 px-3 py-1.5 ${
                  jumpBroken
                    ? "bg-[#a63826] font-bold text-[#faf6ed]"
                    : "bg-transparent text-[#4a443a]"
                }`}
              >
                破约 · 逢顶多蹦一石
              </button>
            </div>
          </div>

          <div className="border border-[#cbbea6] bg-[#faf6ed] p-4 sm:p-6">
            <div className="relative flex flex-wrap items-center justify-between gap-y-5 py-3">
              <div
                aria-hidden="true"
                className="absolute top-[30px] right-4 left-4 hidden h-[1.5px] bg-[#c8b99d] sm:block"
              />
              {[
                { name: "起脚", sub: jumpBroken ? "0" : "1" },
                { name: "一步", sub: jumpBroken ? "1" : "天门" },
                { name: "二步", sub: jumpBroken ? "2" : "二层塔" },
                { name: "三步", sub: jumpBroken ? "3" : "三层塔" },
                { name: "…", sub: "愈逼愈近" },
                {
                  name: "汇聚处",
                  sub: jumpBroken ? "天门" : "不动点",
                  highlight: true,
                },
                ...(jumpBroken
                  ? [{ name: "规矩落脚", sub: "天门 + 1", overshoot: true }]
                  : []),
              ].map((pt, idx) => (
                <div
                  key={idx}
                  className="relative z-10 flex min-w-[68px] flex-col items-center text-center"
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center border-2 text-[0.76rem] font-bold ${
                      pt.overshoot
                        ? "border-[#a63826] bg-[#a63826] text-[#faf6ed]"
                        : pt.highlight
                          ? jumpBroken
                            ? "border-dashed border-[#6e6659] bg-[#efe7d6] text-[#4c463d]"
                            : "border-[#285360] bg-[#285360] text-[#faf6ed]"
                          : "border-[#876429] bg-[#faf6ed] text-[#6d501e]"
                    }`}
                  >
                    {pt.overshoot ? "!" : pt.highlight ? "◎" : idx + 1 === 5 ? "…" : idx + 1}
                  </span>
                  <span className="mt-2 text-[0.82rem] font-bold text-[#1d1b17]">{pt.name}</span>
                  <span className="text-[0.78rem] text-[#61594c]">{pt.sub}</span>
                </div>
              ))}
            </div>

            <div
              className={`mt-4 border-l-[3px] px-4 py-3 text-[0.92rem] leading-[1.82] ${
                jumpBroken
                  ? "border-[#a63826] bg-[#f7eae5] text-[#3a201b]"
                  : "border-[#285360] bg-[#e6eff1] text-[#1c3842]"
              }`}
            >
              {jumpBroken ? (
                <>
                  <strong>失锁！整条古道上一个不动点都不剩。</strong>
                  {showMath && (
                    <span className="mx-1.5">
                      （反例：<M>f(β) = β + 1</M>）
                    </span>
                  )}
                  前面无穷步明明聚在天门，可规矩到天门时偏要多迈一寸落到「天门加一」上——每次刚要追平就往前窜一步，永远追不上自己。
                </>
              ) : (
                <>
                  <strong>稳稳咬合。</strong>
                  {showMath && (
                    <span className="mx-1.5">
                      （正规函数：<M>f(λ) = sup&#123;f(α) : α &lt; λ&#125;</M>）
                    </span>
                  )}
                  因为守住「不跳步」，第 1、2、3……步脚印与规矩指出的第 2、3、4……步目标本来就是同一串队伍，聚向同一个汇聚处，被迫原地重合。
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
