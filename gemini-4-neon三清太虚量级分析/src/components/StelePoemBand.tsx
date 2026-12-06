import { useState } from "react";
import { FlipIcon } from "./Icons";
import { Formula } from "./MathExpr";

const POEM_NOTES = [
  {
    line: "东南西北各无边",
    note: "无宫阙、无山门、填不满——正则基数与强极限基数的空间无界性，任意小于 κ 的集合皆占不满它。",
  },
  {
    line: "往去由来不问缘",
    note: "入口散在各处，来的不拦、走的不送；要走只能顺来时的坐标回去（考察队唯一确定的那一条）。",
  },
  {
    line: "旧事新史闲人赋",
    note: "既映照金身罗汉「追时间源头未果」，也隐隐与禹余天剑光往事、清微天劫书明晦形成三清互文。",
  },
  {
    line: "大罗无量自在天",
    note: "以「无量」之上再悬「自在天」收束，给出道场名号——道人刻毕，留发云游，破黄布一直没换。",
  },
];

export function StelePoemBand() {
  const [side, setSide] = useState<"back" | "front">("back");

  return (
    <section
      id="sec-stele"
      className="relative bg-[var(--stele-bg)] text-[var(--stele-ink)] py-16 sm:py-24 px-4 sm:px-6 lg:px-10 overflow-hidden"
    >
      {/* 墨拓石崖背景图（相对路径 ./images/） */}
      <img
        src="./images/stele-abyss.jpg"
        alt=""
        aria-hidden="true"
        className="absolute inset-0 w-full h-full object-cover opacity-42 pointer-events-none select-none"
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "linear-gradient(180deg, rgba(21,26,30,0.88) 0%, rgba(21,26,30,0.68) 48%, rgba(21,26,30,0.94) 100%)",
        }}
      />

      <div className="relative max-w-6xl mx-auto">
        <div className="flex items-center gap-3 mb-3">
          <span className="font-ui text-xs tracking-[0.24em] text-[#d6b269] font-semibold">
            间章 · 墨拓碑亭与悬崖剖面
          </span>
          <span className="h-px flex-1 bg-gradient-to-r from-[#5a666f] to-transparent" />
        </div>

        {/* 上半部：入口双面石碑翻转 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-5 flex flex-col items-center">
            <div
              className="w-full max-w-[320px] min-h-[340px] bg-[#14191d]/95 border border-[#4a5762] p-7 flex flex-col items-center justify-between text-center relative shadow-2xl"
              style={{
                clipPath: "polygon(0 0, calc(100% - 22px) 0, 100% 22px, 100% 100%, 0 100%)",
              }}
            >
              {/* 碑角刻痕装饰 */}
              <div className="w-full flex items-center justify-between text-xs font-ui text-[#9ca8b0]">
                <span>{side === "front" ? "碑 · 正面" : "碑 · 背面"}</span>
                <span>道人刻 · 骑牛者留</span>
              </div>

              {side === "front" ? (
                <div className="my-6 flex flex-col items-center">
                  <div className="writing-vertical text-4xl sm:text-5xl font-editorial font-bold text-[#f3ede0] tracking-[0.35em] py-4 border-y border-[#3d4a54]">
                    自在天
                  </div>
                  <p className="font-ui text-xs text-[#b5b0a5] mt-5 leading-relaxed">
                    「又在正面刻了『自在天』，给后来的人一个叫法。」
                  </p>
                </div>
              ) : (
                <div className="my-6 space-y-3.5 font-editorial text-lg sm:text-xl tracking-[0.14em] text-[#f3ede0]">
                  <p>东南西北各无边，</p>
                  <p>往去由来不问缘。</p>
                  <p>旧事新史闲人赋，</p>
                  <p className="text-[#e3c37f] font-bold">大罗无量自在天。</p>
                </div>
              )}

              <button
                type="button"
                onClick={() => setSide((s) => (s === "front" ? "back" : "front"))}
                className="inline-flex items-center gap-2 px-4 py-2 border border-[#72828e] bg-[#1e262c] hover:border-[#d6b269] text-[#f0ebe0] font-ui text-xs font-semibold cursor-pointer transition-colors"
              >
                <FlipIcon size={14} />
                {side === "front" ? "绕至碑背看四句诗" : "转回碑面看「自在天」"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 space-y-5">
            <div>
              <h2 className="text-2xl sm:text-3xl font-bold text-[#f4efe4]">
                一面立在所有入口边的碑
              </h2>
              <p className="mt-2 text-sm sm:text-[15px] text-[#ccc6b8] leading-relaxed">
                「有人说道人刻了很多面，也有人说碑只有一面，只是从哪个入口进来都看得见它。」原金身罗汉放下对空间与时间的执念，拦牛讨得四句诗——这是整套设定里最具道家空灵气韵的诗眼。
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {POEM_NOTES.map((item, idx) => (
                <div
                  key={idx}
                  className="bg-[#1b2227]/90 border border-[#36424c] p-3.5"
                >
                  <div className="font-editorial font-bold text-[#e6c886] text-base tracking-wider">
                    {item.line}
                  </div>
                  <p className="font-ui text-xs text-[#c7c1b4] mt-1.5 leading-relaxed">
                    {item.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 下半部：「仍在崖上」之谜 —— V = L 可构造宇宙悬崖剖面 */}
        <div className="mt-14 pt-12 border-t border-[#323d46]">
          <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
            <div>
              <span className="font-ui text-xs px-2 py-0.5 border border-[#c99d45] text-[#e3c37f] font-semibold">
                关键推论 · 注明原文未明言
              </span>
              <h3 className="text-xl sm:text-2xl font-bold text-[#f4efe4] mt-2.5">
                「比自在天、禹余天还高，仍在崖上」—— 什么是那座「崖」？
              </h3>
            </div>
          </div>

          {/* 清晰三段式悬崖剖面卡（窄屏自动纵向堆叠，绝不缩小 SVG 字体） */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-stretch">
            {/* 高原左段：V=L 相容区 */}
            <div className="md:col-span-6 bg-[#1b2328]/95 border border-[#5f7d8c] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 font-ui text-xs text-[#9ec7d6] font-semibold">
                  <span>高原之上 · 哥德尔可构造宇宙 L 相容区</span>
                  <span>V = L 成立</span>
                </div>
                <p className="mt-2.5 text-sm text-[#e5dfd3] leading-relaxed">
                  强不可达、马洛、弱紧致、完全不可描述、微妙、殆不可言说、<strong>不可言说</strong>（乃至完全不可言说、显著、Silver 基数），<strong>全部向下绝对到 <Formula code="L" /></strong>（Jensen–Kunen 1969）。这意味着本卷三清境<strong>全都稳稳站在「可构造高原」之内</strong>。
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#33444e] flex flex-wrap gap-2 font-ui text-xs">
                <span className="px-2 py-1 bg-[#27586c]/40 border border-[#6194a8] text-[#dff0f6]">
                  洞天 · 不可达
                </span>
                <span className="px-2 py-1 bg-[#1b6052]/40 border border-[#5aa393] text-[#dcf2ec]">
                  自在天 ≡ 禹余天 · 弱紧致
                </span>
                <span className="px-2 py-1 bg-[#7f5714]/45 border border-[#c99d45] text-[#f8e7be] font-semibold">
                  清微天 · 不可言说 ★
                </span>
              </div>
            </div>

            {/* 中间断崖：0# */}
            <div className="md:col-span-2 bg-[#2d1b19]/95 border-2 border-[#9e2d22] p-4 flex flex-col items-center justify-center text-center">
              <div className="font-math text-2xl font-bold text-[#f2a096]">
                <Formula code="0^{♯}" />
              </div>
              <div className="font-ui text-xs font-bold text-[#f7e8e6] mt-1">
                零井号断崖
              </div>
              <p className="font-ui text-xs text-[#d6b7b3] mt-1.5 leading-snug">
                一旦存在，即打破 <Formula code="V = L" />；<Formula code="V" /> 中一切不可数基数在 <Formula code="L" /> 内皆不可言说！
              </p>
            </div>

            {/* 崖外苍穹：V≠L */}
            <div className="md:col-span-4 bg-[#171c20]/95 border border-[#46515a] border-dashed p-5 flex flex-col justify-between">
              <div>
                <div className="font-ui text-xs text-[#c7c1b4] font-semibold">
                  崖外远空 · 非可构造大基数（<Formula code="V ≠ L" />）
                </div>
                <p className="mt-2.5 text-sm text-[#c8c2b5] leading-relaxed">
                  跨过断崖，便进入初等嵌入 <Formula code="j : V → M" /> 主导的大型大基数疆域——Dana Scott（1961）证明可测基数即令 <Formula code="V ≠ L" />。
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-[#2f3941] font-ui text-xs text-[#b5afa2] leading-relaxed">
                拉姆齐 → 可测 → 强 / 伍丁 → 超紧致 → 可扩张 → 巨大 → <Formula code="I_{0}" />（再上则舍 AC：Reinhardt / Berkeley）
              </div>
            </div>
          </div>

          <p className="mt-3 font-ui text-xs text-[#b5afa2]">
            注：作者未在给出片段中解释「崖」的确切设定名，以上「<Formula code="V=L" /> / <Formula code="0^{♯}" /> 分界」为基于大基数谱系结构的学理推论（亦有可能是作者自设地图中区分三清与更高界域的地形概念）。
          </p>
        </div>
      </div>
    </section>
  );
}
