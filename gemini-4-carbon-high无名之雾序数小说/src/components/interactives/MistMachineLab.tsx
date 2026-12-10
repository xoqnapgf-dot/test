import React, { useMemo, useState } from "react";
import { FishtailMark, WorkbenchCorners } from "../BookOrnaments";
import { M, OrdQ, W1CK } from "../MathGlyph";
import { useReading } from "../ReadingHelpers";

type RuleKey = "omega" | "omega2sum" | "omega2prod";

function v2(n: number): number {
  if (n === 0) return Infinity;
  let c = 0;
  let x = n;
  while (x % 2 === 0) {
    c += 1;
    x /= 2;
  }
  return c;
}

interface OrderRule {
  key: RuleKey;
  label: string;
  shapeStory: string;
  shapeMath: React.ReactNode;
  twoLineRule: string;
  groups: { title: string; items: number[] }[];
  compare: (a: number, b: number) => { dir: -1 | 0 | 1; reason: string };
}

const RULES: OrderRule[] = [
  {
    key: "omega",
    label: "规矩一：照常从小到大",
    shapeStory: "一道天门",
    shapeMath: <M>ω</M>,
    twoLineRule: "哪粒石子的数字小，哪粒就排在前面。",
    groups: [{ title: "一队排开", items: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] }],
    compare: (a, b) => {
      if (a === b) return { dir: 0, reason: "选的是同一粒石子。" };
      return a < b
        ? { dir: -1, reason: `${a} 比 ${b} 小，所以 ${a} 排在 ${b} 前面。` }
        : { dir: 1, reason: `${b} 比 ${a} 小，所以 ${b} 排在 ${a} 前面。` };
    },
  },
  {
    key: "omega2sum",
    label: "规矩二：偶数全排奇数前",
    shapeStory: "两道天门首尾相接",
    shapeMath: <M>ω + ω</M>,
    twoLineRule: "所有偶数一律排在所有奇数前头；同为偶数或同为奇数，再按原来的数字大小排。",
    groups: [
      { title: "前队 · 全体偶数", items: [0, 2, 4, 6, 8, 10, 12, 14] },
      { title: "后队 · 全体奇数", items: [1, 3, 5, 7, 9, 11, 13, 15] },
    ],
    compare: (a, b) => {
      if (a === b) return { dir: 0, reason: "选的是同一粒石子。" };
      const pa = a % 2;
      const pb = b % 2;
      if (pa !== pb) {
        return pa < pb
          ? { dir: -1, reason: `${a} 是偶数、${b} 是奇数；按盒内规矩偶数全在奇数前（哪怕数字 ${a > b ? `${a} 比 ${b} 大` : "也更小"}）。` }
          : { dir: 1, reason: `${b} 是偶数、${a} 是奇数；按盒内规矩偶数全在奇数前（哪怕数字 ${b > a ? `${b} 比 ${a} 大` : "也更小"}）。` };
      }
      return a < b
        ? { dir: -1, reason: `两粒都是${pa === 0 ? "偶数" : "奇数"}，按通常大小 ${a} 在前。` }
        : { dir: 1, reason: `两粒都是${pa === 0 ? "偶数" : "奇数"}，按通常大小 ${b} 在前。` };
    },
  },
  {
    key: "omega2prod",
    label: "规矩三：按能除几次 2 分队",
    shapeStory: "无穷多支天门队（0 押尾）",
    shapeMath: <M>ω<sup>2</sup> + 1</M>,
    twoLineRule: "先看各数最多能连除以几次 2，次数少的整队排前头；次数相同再比数字大小；能一直除下去的 0 单独押在全队最末。",
    groups: [
      { title: "含 0 个 2", items: [1, 3, 5, 7, 9, 11, 13, 15] },
      { title: "含 1 个 2", items: [2, 6, 10, 14] },
      { title: "含 2 个 2", items: [4, 12] },
      { title: "含 3 个 2", items: [8] },
      { title: "全队押尾", items: [0] },
    ],
    compare: (a, b) => {
      if (a === b) return { dir: 0, reason: "选的是同一粒石子。" };
      const va = v2(a);
      const vb = v2(b);
      if (va !== vb) {
        const labelA = a === 0 ? "0（押尾）" : `${a}（能连除 ${va} 次 2）`;
        const labelB = b === 0 ? "0（押尾）" : `${b}（能连除 ${vb} 次 2）`;
        return va < vb
          ? { dir: -1, reason: `${labelA} 所在分队排在 ${labelB} 前头，所以 ${a} 在前。` }
          : { dir: 1, reason: `${labelB} 所在分队排在 ${labelA} 前头，所以 ${b} 在前。` };
      }
      return a < b
        ? { dir: -1, reason: `两粒都能连除以 2 共 ${va} 次，同队里 ${a} 更小，排在前面。` }
        : { dir: 1, reason: `两粒都能连除以 2 共 ${va} 次，同队里 ${b} 更小，排在前面。` };
    },
  },
];

export const MistMachineLab: React.FC = () => {
  const { mode } = useReading();
  const [ruleKey, setRuleKey] = useState<RuleKey>("omega2sum");
  const [pair, setPair] = useState<[number, number]>([14, 1]);
  const [reveal, setReveal] = useState<number>(0);
  const [scanMsg, setScanMsg] = useState<string>("");
  const [localMath, setLocalMath] = useState<boolean>(false);

  const showMath = mode !== "plain" || localMath;
  const rule = RULES.find((r) => r.key === ruleKey)!;
  const cmp = useMemo(() => rule.compare(pair[0], pair[1]), [rule, pair]);

  const handlePickStone = (n: number) => {
    setPair((prev) => [prev[1], n]);
  };

  const outsideOpacity = reveal / 100;

  const runProbe = () => {
    if (reveal < 50) {
      setScanMsg(
        "木齿轮盒子把所有可算路径乃至叠满停机先知的超算术路径全搜了一遍，铜铃回响：「未发现任何无限下坠细丝——在我眼里，它和真古道一模一样！」请把滑块拉向右侧「雾外地图视角」看真相。"
      );
    } else {
      setScanMsg(
        "退到雾外一眼看穿：后半截其实是跟分数一样稠密的无数截悬空副本（任意两截中间还夹着一截）。顺着朱砂弧线往左跳，一辈子也踩不到底！"
      );
    }
  };

  return (
    <div className="my-12 space-y-7">
      {/* Upper Instrument: Finite two-line sorting machine */}
      <div className="workbench-mist p-5 sm:p-7">
        <WorkbenchCorners mist />

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#cad4d0] pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-[0.78rem] font-bold tracking-[0.2em] text-[#285360]">
              <span>考工器物 · 肆（上盘）</span>
              <FishtailMark className="text-[#8ba1a6]" />
            </div>
            <h3 className="mt-1 text-[1.15rem] font-bold tracking-[0.05em] text-[#1c2321]">
              两行废话排无穷：木齿轮比大小机关盒
            </h3>
          </div>
          {mode === "plain" && (
            <button
              type="button"
              aria-pressed={localMath}
              onClick={() => setLocalMath((v) => !v)}
              className={`cursor-pointer border px-2.5 py-1.5 text-[0.8rem] ${
                localMath
                  ? "border-[#285360] bg-[#285360] text-[#faf6ed]"
                  : "border-[#b5c2be] bg-[#fafbf9] text-[#3a4542] hover:border-[#285360]"
              }`}
            >
              {localMath ? "隐去记号" : "对照记号"}
            </button>
          )}
        </div>

        <p className="mb-3.5 text-[0.92rem] leading-[1.8] text-[#323b38]">
          石子还是竹筐里那批最普通的自然数（这里摆出 <M>0</M> 到 <M>15</M> 作样）。不用多添一粒石子，只换一张两行字的比大小纸条，队形就立刻拉长。<strong>随手点两粒石子</strong>试试：
        </p>

        <div className="mb-4 flex flex-wrap gap-1.5">
          {RULES.map((r) => {
            const active = r.key === ruleKey;
            return (
              <button
                key={r.key}
                type="button"
                aria-pressed={active}
                onClick={() => {
                  setRuleKey(r.key);
                  if (r.key === "omega2sum") setPair([14, 1]);
                  if (r.key === "omega2prod") setPair([15, 2]);
                  if (r.key === "omega") setPair([3, 11]);
                }}
                className={`cursor-pointer border px-3 py-1.5 text-[0.83rem] transition-colors ${
                  active
                    ? "border-[#285360] bg-[#285360] font-bold text-[#f7f9f8]"
                    : "border-[#bdc9c5] bg-[#fafbf9] text-[#2c3532] hover:border-[#285360]"
                }`}
              >
                {r.label}
              </button>
            );
          })}
        </div>

        <div className="mb-4 border-l-[3px] border-[#285360] bg-[#e9efed] px-4 py-2.5 text-[0.89rem] text-[#23302d]">
          <span className="font-bold text-[#1f4754]">盒内纸条：</span>
          {rule.twoLineRule}
          <span className="ml-2 inline-block border border-[#c5d1cd] bg-[#fafbf9] px-2 py-0.5 text-[0.82rem] font-bold text-[#8f2d1d]">
            排出队形：{rule.shapeStory}
            {showMath ? <>（{rule.shapeMath}）</> : null}
          </span>
        </div>

        <div className="space-y-2.5">
          {rule.groups.map((grp) => (
            <div key={grp.title} className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 min-w-[6.6rem] text-[0.8rem] font-bold text-[#4a5854]">
                {grp.title}
              </span>
              {grp.items.map((n) => {
                const picked = pair[0] === n || pair[1] === n;
                return (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handlePickStone(n)}
                    aria-pressed={picked}
                    className={`flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border text-[0.84rem] transition-colors ${
                      picked
                        ? "border-[#a63826] bg-[#a63826] font-bold text-[#faf6ed]"
                        : "border-[#b6c3bf] bg-[#fafbf9] text-[#222927] hover:border-[#285360]"
                    }`}
                  >
                    {n}
                  </button>
                );
              })}
              {grp.title !== "全队押尾" && (
                <span className="px-1 text-[0.86rem] text-[#6a7874]">…</span>
              )}
            </div>
          ))}
        </div>

        <div className="mt-4 border-y border-r border-l-[3px] border-y-[#cbd5d2] border-r-[#cbd5d2] border-l-[#a63826] bg-[#fafbf9] px-4 py-3 text-[0.9rem] text-[#222927]">
          <span className="font-bold text-[#8f2d1d]">
            铜铃判词（{pair[0]} 与 {pair[1]}）：
          </span>
          <span>
            {cmp.dir === 0
              ? cmp.reason
              : cmp.dir < 0
                ? `${pair[0]} 排在 ${pair[1]} 前面。${cmp.reason}`
                : `${pair[1]} 排在 ${pair[0]} 前面。${cmp.reason}`}
          </span>
          <span className="mt-1 block text-[0.82rem] text-[#525f5b]">
            关键保证：哪怕把全体自然数全倒进去，你从任何一粒石子往回倒退着走，每跨回前一支分队后就只剩有限步，<strong>必定撞底停住</strong>——这就叫「良序」。
          </span>
        </div>
      </div>

      {/* Lower Instrument: Inside-mist vs Outside-map slider */}
      <div className="workbench-mist p-5 sm:p-7">
        <WorkbenchCorners mist />

        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-[#cad4d0] pb-3.5">
          <div>
            <div className="flex items-center gap-2 text-[0.78rem] font-bold tracking-[0.2em] text-[#8f2d1d]">
              <span>考工器物 · 肆（下盘）</span>
              <FishtailMark className="text-[#b89f97]" />
            </div>
            <h3 className="mt-1 text-[1.15rem] font-bold tracking-[0.05em] text-[#1c2321]">
              拨雾视界：同一条雾线，机器眼里与真地图眼里截然不同
            </h3>
          </div>
          <span className="border border-[#bac7c3] bg-[#edf2f0] px-2.5 py-0.5 text-[0.82rem] font-bold text-[#285360]">
            {reveal < 25 ? "当前：机关盒雾内视角" : reveal > 75 ? "当前：雾外真实全图" : "正在拨开白雾…"}
          </span>
        </div>

        <div className="mb-4 border border-[#c6d1cd] bg-[#f4f7f5] p-4">
          <div className="mb-2 flex justify-between text-[0.82rem] font-bold">
            <label htmlFor="mist-slider" className="text-[#465450]">
              雾内 · 只靠有限程序看
            </label>
            <span className="text-[#8f2d1d]">雾外 · 站在程序之外俯瞰</span>
          </div>
          <input
            id="mist-slider"
            type="range"
            min={0}
            max={100}
            value={reveal}
            onChange={(e) => {
              setReveal(Number(e.target.value));
              setScanMsg("");
            }}
            className="brass-slider"
          />
          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setReveal(0);
                setScanMsg("");
              }}
              className="cursor-pointer border border-[#b9c5c1] bg-[#fafbf9] px-3 py-1 text-[0.8rem] text-[#2c3532] hover:border-[#285360]"
            >
              回到雾内
            </button>
            <button
              type="button"
              onClick={() => {
                setReveal(100);
                setScanMsg("");
              }}
              className="cursor-pointer border border-[#a63826] bg-[#a63826] px-3 py-1 text-[0.8rem] font-bold text-[#faf6ed] hover:bg-[#8c2d1d]"
            >
              完全拨雾
            </button>
            <button
              type="button"
              onClick={runProbe}
              className="cursor-pointer border border-[#285360] bg-[#fafbf9] px-3 py-1 text-[0.8rem] font-bold text-[#285360] hover:bg-[#285360] hover:text-[#faf6ed]"
            >
              派机关盒搜查无底洞
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {/* Card A: Harrison pseudo-well-order */}
          <div className="border border-[#c5d0cc] bg-[#fafbf9] p-4">
            <p className="mb-2 text-[0.88rem] font-bold text-[#1d2523]">
              一、无底回廊（哈里森伪良序）{showMath ? <> · <W1CK /> · (1 + <OrdQ />)</> : null}
            </p>
            <svg
              viewBox="0 0 320 138"
              className="h-auto w-full border border-[#d6e0dc] bg-[#edf2ef]"
              role="img"
              aria-label="哈里森伪良序剖面：前段为真良序，雾后为稠密无底副本群"
            >
              <rect x="12" y="60" width="110" height="17" fill="#5b6965" rx="1" />
              <line x1="12" y1="60" x2="122" y2="60" stroke="#2a3431" strokeWidth="1.8" />
              <text x="67" y="100" textAnchor="middle" fill="#2a3431" fontSize="14.5" fontWeight="700">
                真古道
              </text>

              <rect
                x="128"
                y="60"
                width="178"
                height="17"
                fill="#7c8a86"
                opacity={Math.max(0.08, 1 - outsideOpacity * 0.94)}
                rx="1"
              />

              <g opacity={outsideOpacity}>
                {[
                  { x: 138, y: 68, w: 20 },
                  { x: 166, y: 60, w: 21 },
                  { x: 195, y: 52, w: 22 },
                  { x: 224, y: 44, w: 22 },
                  { x: 254, y: 36, w: 22 },
                  { x: 283, y: 28, w: 23 },
                ].map((seg, idx) => (
                  <g key={idx}>
                    <rect x={seg.x} y={seg.y} width={seg.w} height="9" fill="#285360" rx="1" />
                    <line
                      x1={seg.x + seg.w / 2}
                      y1={seg.y + 9}
                      x2={seg.x + seg.w / 2}
                      y2="100"
                      stroke="#7e9ca6"
                      strokeWidth="0.9"
                      strokeDasharray="2 3"
                    />
                  </g>
                ))}
                <path
                  d="M 294 28 Q 279 11, 264 36 Q 249 18, 234 44 Q 219 26, 204 52 Q 189 34, 174 60 Q 159 42, 146 68 L 132 73"
                  fill="none"
                  stroke="#a63826"
                  strokeWidth="2.1"
                />
                <polygon points="128,75 138,67 139,77" fill="#a63826" />
                <text x="220" y="120" textAnchor="middle" fill="#8f2d1d" fontSize="14.5" fontWeight="700">
                  ← 无底递降链
                </text>
              </g>

              <rect
                x="124"
                y="6"
                width="190"
                height="126"
                fill="#f0f3f1"
                opacity={(1 - outsideOpacity) * 0.74}
              />
              <line
                x1="125"
                y1="12"
                x2="125"
                y2="126"
                stroke="#4d6870"
                strokeWidth="1.6"
                strokeDasharray="4 3"
              />
              <text x="218" y="74" textAnchor="middle" fill="#394a46" fontSize="14.5" opacity={1 - outsideOpacity}>
                雾中看似平滑
              </text>
            </svg>
            <p className="mt-2.5 text-[0.87rem] leading-[1.76] text-[#38423f]">
              {reveal < 50
                ? "普通程序就能给它里面任意两粒石子比出先后，可世上没有任何程序（乃至超算术先知）能抓出它后半截的无底下坠链，也切不出真假分界点。"
                : "拨开雾才看见：前截是全部有字古道，后截密密麻麻浮着无数截悬空副本——明明没有底，却完美骗过了所有算法验伪。"}
            </p>
          </div>

          {/* Card B: Cliff inside machine vs gentle countable slope outside */}
          <div className="border border-[#c5d0cc] bg-[#fafbf9] p-4">
            <p className="mb-2 text-[0.88rem] font-bold text-[#1d2523]">
              二、雾线到底是崖，还是坡？{showMath ? <>（雾外 <M>cf(<W1CK />) = ω</M>）</> : null}
            </p>
            <svg
              viewBox="0 0 320 138"
              className="h-auto w-full border border-[#d6e0dc] bg-[#edf2ef]"
              role="img"
              aria-label="雾线在机关盒眼里像绝崖，在雾外地图上倾斜成可数步可逼近的缓坡"
            >
              <line x1="16" y1="116" x2="304" y2="116" stroke="#b4c0bc" strokeWidth="1.2" />

              {(() => {
                const topX = 246;
                const topY = 28 + outsideOpacity * 30;
                const kneeX = 238 - outsideOpacity * 192;
                const kneeY = 114;
                const slopeDeg = Math.round((Math.atan2(kneeY - topY, topX - kneeX) * 180) / Math.PI);
                const steps = [0.17, 0.36, 0.54, 0.71, 0.85];
                return (
                  <>
                    <path
                      d={`M 18 116 L ${kneeX} ${kneeY} L ${topX} ${topY} L 304 ${topY} L 304 116 Z`}
                      fill={outsideOpacity > 0.5 ? "#d7e1dd" : "#c4ceca"}
                      stroke="#384844"
                      strokeWidth="1.6"
                    />
                    <g opacity={outsideOpacity}>
                      {steps.map((t, i) => {
                        const px = kneeX + (topX - kneeX) * t;
                        const py = kneeY + (topY - kneeY) * t;
                        return (
                          <g key={i}>
                            <circle cx={px} cy={py} r="4.2" fill="#a63826" stroke="#faf6ed" strokeWidth="1" />
                            {i < 4 && (
                              <text x={px - 2} y={py - 10} textAnchor="middle" fill="#7c2719" fontSize="14.5">
                                {i + 1}
                              </text>
                            )}
                          </g>
                        );
                      })}
                    </g>
                    <g opacity={1 - outsideOpacity}>
                      <circle cx="80" cy="110" r="5" fill="#285360" />
                      <line x1="90" y1="110" x2="188" y2="110" stroke="#285360" strokeWidth="1.5" strokeDasharray="3 3" />
                      <text x="130" y="96" textAnchor="middle" fill="#224c59" fontSize="14.5">
                        永停崖下
                      </text>
                    </g>
                    <text x="275" y={topY - 8} textAnchor="middle" fill="#23302d" fontSize="14.5" fontWeight="700">
                      雾线
                    </text>
                    <text x="18" y="32" fill="#394642" fontSize="14.5">
                      坡度约 {slopeDeg}° · {reveal < 45 ? "如绝崖" : "实为缓坡"}
                    </text>
                  </>
                );
              })()}
            </svg>
            <p className="mt-2.5 text-[0.87rem] leading-[1.76] text-[#38423f]">
              {reveal < 50
                ? "在机关盒眼里，任何能用程序报出来的递增序列都会在半路封顶——雾线像一座怎么拼都够不着的绝崖。"
                : "站在程序之外看全图，它其实只要普通的一、二、三……可数那么多步就能逼到顶；只是没有任何一台机器报得出这串脚印。"}
            </p>
          </div>
        </div>

        {scanMsg && (
          <div className="mt-4 border-l-[3px] border-[#285360] bg-[#e9efed] px-4 py-3 text-[0.9rem] leading-[1.8] text-[#212f2c]">
            {scanMsg}
          </div>
        )}
      </div>
    </div>
  );
};
