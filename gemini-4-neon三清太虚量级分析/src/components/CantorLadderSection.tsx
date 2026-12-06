import { useState } from "react";
import {
  LARGE_CARDINAL_LADDER,
  ZIZAI_INTERNAL_LADDER,
  type ReadingMode,
} from "../data/cosmologyData";
import { Formula, RichText } from "./MathExpr";
import { SteleNotchGlyph } from "./Icons";

export function CantorLadderSection({ mode }: { mode: ReadingMode }) {
  const [view, setView] = useState<"full" | "zizai">("full");
  const [selectedFullId, setSelectedFullId] = useState<string>("ineffable");
  const [selectedZizaiLvl, setSelectedZizaiLvl] = useState<number>(9);
  const [onlyAnchors, setOnlyAnchors] = useState<boolean>(false);

  // 自上而下展示（高处在上，低处在下，契合「高处」「踏洞天往上走」的空间感）
  const fullDesc = [...LARGE_CARDINAL_LADDER].reverse();
  const visibleFull = onlyAnchors
    ? fullDesc.filter((r) => Boolean(r.highlight) || r.id === "aleph0" || r.id === "continuum" || r.id === "measurable" || r.id === "reinhardt-berkeley")
    : fullDesc;

  const activeFull =
    LARGE_CARDINAL_LADDER.find((r) => r.id === selectedFullId) ??
    LARGE_CARDINAL_LADDER[10];

  const activeZizai =
    ZIZAI_INTERNAL_LADDER.find((r) => r.level === selectedZizaiLvl) ??
    ZIZAI_INTERNAL_LADDER[0];

  const getHighlightStyle = (hl?: string) => {
    switch (hl) {
      case "qingwei":
        return { bar: "#7f5714", bg: "bg-[#f6efe0]", border: "border-[#c7a866]", badge: "玉清 · 清微天" };
      case "dual":
        return { bar: "#1b6052", bg: "bg-[#e4f0ed]", border: "border-[#78a89d]", badge: "太清 ≡ 上清" };
      case "zizai":
        return { bar: "#27586c", bg: "bg-[#e6eff2]", border: "border-[#8db0be]", badge: "自在天 · 群洞天" };
      case "island":
        return { bar: "#27586c", bg: "bg-[#eef4f6]", border: "border-[#a7c1cc]", badge: "最小洞天" };
      case "gate":
        return { bar: "#9e2d22", bg: "bg-[#f7e8e6]", border: "border-[#d39a93]", badge: "破诛仙阵门槛" };
      case "cliff":
        return { bar: "#9e2d22", bg: "bg-[#221a19]", border: "border-[#9e2d22]", badge: "V = L 悬崖", dark: true };
      default:
        return null;
    }
  };

  return (
    <section
      id="sec-ladder"
      className="py-16 sm:py-24 px-4 sm:px-6 lg:px-10 bg-[var(--paper-warm)] border-y border-[var(--rule)]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="chapter-rule mb-3">
          <span className="font-ui text-xs tracking-[0.22em] font-semibold text-[var(--zizai)]">
            卷二 · 康托尔天阶
          </span>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-4xl font-bold tracking-tight">
              全景大基数坐标：三清到底有多高？
            </h2>
            <p className="mt-2.5 text-[15px] sm:text-base text-[var(--ink-secondary)] leading-relaxed">
              高处在上，低处在下。点击任意一级阶梯查看其严格定义、提出年份、与哥德尔可构造宇宙{" "}
              <Formula code="V = L" className="whitespace-nowrap" /> 的相容性，以及对应的原文角色与道场。
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex border border-[var(--rule-strong)] bg-[var(--paper-soft)]" role="tablist">
              <button
                type="button"
                role="tab"
                aria-selected={view === "full"}
                onClick={() => setView("full")}
                className={`px-3.5 py-2 font-ui text-xs font-semibold cursor-pointer transition-colors ${
                  view === "full"
                    ? "bg-[var(--ink)] text-[#faf7f0]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--paper)]"
                }`}
              >
                ZFC 全景天阶（18 级）
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={view === "zizai"}
                onClick={() => setView("zizai")}
                className={`px-3.5 py-2 font-ui text-xs font-semibold cursor-pointer border-l border-[var(--rule-strong)] transition-colors ${
                  view === "zizai"
                    ? "bg-[var(--zizai)] text-[#faf7f0]"
                    : "text-[var(--ink-secondary)] hover:bg-[var(--zizai-soft)]"
                }`}
              >
                原文「自下而上」（9 级）
              </button>
            </div>
            {view === "full" && (
              <button
                type="button"
                onClick={() => setOnlyAnchors((v) => !v)}
                aria-pressed={onlyAnchors}
                className={`px-3 py-2 font-ui text-xs border cursor-pointer transition-colors ${
                  onlyAnchors
                    ? "bg-[var(--cinnabar-soft)] text-[var(--cinnabar)] border-[var(--cinnabar)] font-semibold"
                    : "bg-[var(--paper-soft)] text-[var(--ink-secondary)] border-[var(--rule-strong)] hover:border-[var(--ink)]"
                }`}
              >
                {onlyAnchors ? "显示全部 18 级" : "仅看关键锚点"}
              </button>
            )}
          </div>
        </div>

        {view === "full" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 左侧阶梯列表 */}
            <div className="lg:col-span-7 space-y-1.5">
              {/* 区域快捷锚点提示 */}
              <div className="flex flex-wrap gap-2 pb-2 font-ui text-xs text-[var(--ink-muted)]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#7f5714]" /> 玉清·清微天
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#1b6052]" /> 太清≡上清
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#9e2d22]" /> 破阵门槛 / V=L 断崖
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 bg-[#8a8376]" /> 参照阶梯
                </span>
              </div>

              {visibleFull.map((rung) => {
                const isSelected = rung.id === selectedFullId;
                const hl = getHighlightStyle(rung.highlight);
                const isCliff = rung.highlight === "cliff";

                return (
                  <button
                    key={rung.id}
                    type="button"
                    onClick={() => setSelectedFullId(rung.id)}
                    className={`w-full text-left border transition-all cursor-pointer px-3.5 py-2.5 flex items-center gap-3 ${
                      isCliff
                        ? isSelected
                          ? "bg-[#1a1515] text-[#f5efe6] border-[#c99d45] ring-1 ring-[#c99d45]"
                          : "bg-[#251f1e] text-[#ede7dd] border-[#7a352c] hover:border-[#c99d45]"
                        : isSelected
                        ? "bg-[var(--ink)] text-[#f5f1e6] border-[var(--ink)] shadow-sm"
                        : hl
                        ? `${hl.bg} ${hl.border} text-[var(--ink)] hover:border-[var(--ink)]`
                        : "bg-[var(--paper-soft)] border-[var(--rule)] text-[var(--ink)] hover:border-[var(--rule-strong)]"
                    }`}
                  >
                    {/* 左侧色柱与序次 */}
                    <span
                      className="w-1 self-stretch shrink-0"
                      style={{
                        backgroundColor: isSelected
                          ? "#c99d45"
                          : hl
                          ? hl.bar
                          : "#b8ae99",
                      }}
                    />
                    <span
                      className={`font-math text-xs w-6 shrink-0 font-bold ${
                        isSelected || isCliff ? "text-[#d4be8a]" : "text-[var(--ink-muted)]"
                      }`}
                    >
                      {String(rung.rank).padStart(2, "0")}
                    </span>

                    {/* 名称与英文 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-editorial font-bold text-sm sm:text-[15px]">
                          <Formula code={rung.zhName} className="font-editorial" />
                        </span>
                        {hl && (
                          <span
                            className={`font-ui text-xs px-1.5 py-0.5 font-semibold leading-none ${
                              isCliff
                                ? "bg-[#9e2d22] text-[#faf7f0]"
                                : isSelected
                                ? "bg-[#c99d45] text-[#1a1917]"
                                : "bg-[var(--paper-soft)] text-[var(--ink)] border border-[var(--rule-strong)]"
                            }`}
                          >
                            {hl.badge}
                          </span>
                        )}
                      </div>
                      <div
                        className={`font-ui text-xs mt-0.5 truncate ${
                          isSelected || isCliff ? "text-[#d1cbc0]" : "text-[var(--ink-muted)]"
                        }`}
                      >
                        <Formula code={rung.enName} className="font-ui" /> · {rung.tierHint}
                      </div>
                    </div>

                    {/* V=L 状态小标 */}
                    <span
                      className={`hidden sm:inline-block font-ui text-xs shrink-0 px-2 py-0.5 border ${
                        isSelected || isCliff
                          ? "border-[#5c656c] text-[#e5dfd4]"
                          : rung.inL.startsWith("是")
                          ? "border-[#9ab5ae] text-[#1b6052] bg-[#e4f0ed]/60"
                          : "border-[#d4a59f] text-[#9e2d22] bg-[#f7e8e6]/60"
                      }`}
                    >
                      {rung.inL.startsWith("是") ? "V=L 相容" : "V≠L"}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* 右侧粘性详情玉简 */}
            <div className="lg:col-span-5 lg:sticky lg:top-20">
              <div className="song-frame p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3 pb-4 border-b border-[var(--rule)]">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 font-ui text-xs">
                      <span className="px-2 py-0.5 bg-[var(--ink)] text-[#faf7f0] font-math font-bold">
                        第 {activeFull.rank} / 18 阶
                      </span>
                      <span className="text-[var(--ink-muted)]">{activeFull.band}</span>
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold mt-2">
                      <Formula code={activeFull.zhName} className="font-editorial" />
                    </h3>
                    <p className="font-ui text-xs text-[var(--ink-muted)] mt-0.5">
                      <Formula code={activeFull.enName} className="font-ui" /> · {activeFull.origin}
                    </p>
                  </div>
                  <SteleNotchGlyph
                    ratio={0.22 + (activeFull.rank / 18) * 0.78}
                    color={
                      activeFull.highlight === "qingwei"
                        ? "#7f5714"
                        : activeFull.highlight === "dual"
                        ? "#1b6052"
                        : activeFull.highlight === "cliff" || activeFull.highlight === "gate"
                        ? "#9e2d22"
                        : "#27586c"
                    }
                    className="shrink-0"
                  />
                </div>

                {/* 对应设定 */}
                <div className="mt-4 p-3 bg-[var(--paper)] border-l-[3px] border-[var(--ink)]">
                  <div className="font-ui text-xs text-[var(--ink-muted)]">对应本设定</div>
                  <div className="font-editorial text-sm sm:text-[15px] font-bold mt-0.5 text-[var(--ink)]">
                    <Formula code={activeFull.textMatch} />
                  </div>
                </div>

                {/* 核心形式化 */}
                {mode !== "plain" && (
                  <div className="mt-4">
                    <div className="font-ui text-xs font-semibold text-[var(--ink-secondary)] mb-1">
                      核心定义 / 刻画
                    </div>
                    <Formula
                      block
                      code={activeFull.formula}
                      className="bg-[var(--paper)] border border-[var(--rule)] text-[var(--ink)]"
                    />
                  </div>
                )}

                {/* 白话释义 */}
                <p className="mt-4 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={activeFull.summary} />
                </p>

                {/* 硬核注记 */}
                <div
                  className={`mt-4 pt-3.5 border-t border-[var(--rule)] text-xs sm:text-[13px] font-ui text-[var(--ink-secondary)] leading-relaxed ${
                    mode === "plain" ? "hidden" : "block"
                  }`}
                >
                  <span className="font-semibold text-[var(--ink)]">
                    {mode === "formal" ? "【定理注记·展开】" : "进阶注记："}
                  </span>
                  <RichText text={activeFull.formalNote} />
                </div>

                {/* 元信息栅格 */}
                <div className="mt-4 pt-3.5 border-t border-[var(--rule)] grid grid-cols-2 gap-3 font-ui text-xs">
                  <div className="bg-[var(--paper)] p-2.5 border border-[var(--rule)]">
                    <div className="text-[var(--ink-muted)]">哥德尔 L 相容性</div>
                    <div className="font-semibold mt-0.5 text-[var(--ink)]">{activeFull.inL}</div>
                  </div>
                  <div className="bg-[var(--paper)] p-2.5 border border-[var(--rule)]">
                    <div className="text-[var(--ink-muted)]">谱系位置</div>
                    <div className="font-semibold mt-0.5 text-[var(--ink)]">{activeFull.tierHint}</div>
                  </div>
                </div>

                {/* 上下步进 */}
                <div className="mt-4 flex items-center justify-between gap-2 pt-2">
                  <button
                    type="button"
                    disabled={activeFull.rank <= 1}
                    onClick={() => {
                      const prev = LARGE_CARDINAL_LADDER.find((r) => r.rank === activeFull.rank - 1);
                      if (prev) setSelectedFullId(prev.id);
                    }}
                    className="px-3 py-1.5 font-ui text-xs border border-[var(--rule-strong)] bg-[var(--paper)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ink)]"
                  >
                    ↓ 降一级
                  </button>
                  <span className="font-ui text-xs text-[var(--ink-muted)]">
                    按「弱→强」相容性序
                  </span>
                  <button
                    type="button"
                    disabled={activeFull.rank >= LARGE_CARDINAL_LADDER.length}
                    onClick={() => {
                      const next = LARGE_CARDINAL_LADDER.find((r) => r.rank === activeFull.rank + 1);
                      if (next) setSelectedFullId(next.id);
                    }}
                    className="px-3 py-1.5 font-ui text-xs border border-[var(--rule-strong)] bg-[var(--paper)] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed hover:border-[var(--ink)]"
                  >
                    ↑ 升一级
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* 原文「自在天 · 自下而上」9 级还原交互 */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-6 space-y-2">
              <p className="font-ui text-xs text-[var(--ink-muted)] pb-1">
                还原原文自在天「在自在天里出现过的，从低到高。点一级看。」并补全每级的精确数理标定：
              </p>
              {ZIZAI_INTERNAL_LADDER.map((item) => {
                const active = item.level === selectedZizaiLvl;
                return (
                  <button
                    key={item.level}
                    type="button"
                    onClick={() => setSelectedZizaiLvl(item.level)}
                    className={`w-full text-left px-4 py-3 border transition-colors cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? "bg-[var(--zizai)] text-[#f7f5ef] border-[var(--zizai)]"
                        : "bg-[var(--paper-soft)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--zizai)]"
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        className={`font-math text-xs font-bold w-5 shrink-0 ${
                          active ? "text-[#b8d8e4]" : "text-[var(--zizai)]"
                        }`}
                      >
                        L{item.level}
                      </span>
                      <div className="min-w-0">
                        <div className="font-editorial font-bold text-[15px] flex items-center gap-2">
                          <span>{item.name}</span>
                          <span
                            className={`font-ui text-xs font-normal ${
                              active ? "text-[#d9e9ef]" : "text-[var(--ink-muted)]"
                            }`}
                          >
                            · {item.tag}
                          </span>
                        </div>
                        <div
                          className={`font-math text-xs truncate mt-0.5 ${
                            active ? "text-[#dcecf2]" : "text-[var(--ink-muted)]"
                          }`}
                        >
                          <Formula code={item.mathCode} />
                        </div>
                      </div>
                    </div>
                    <span
                      className={`font-ui text-xs px-2 py-0.5 shrink-0 border ${
                        active
                          ? "border-[#9bc2d1] text-[#f0f7fa]"
                          : item.certainty === "确证"
                          ? "border-[var(--yuyu-border)] text-[var(--yuyu)] bg-[var(--yuyu-soft)]"
                          : "border-[var(--qingwei-border)] text-[var(--qingwei)] bg-[var(--qingwei-soft)]"
                      }`}
                    >
                      {item.certainty}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-6 lg:sticky lg:top-20">
              <div className="song-frame p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 pb-4 border-b border-[var(--rule)]">
                  <div>
                    <span className="font-ui text-xs text-[var(--zizai)] font-semibold tracking-wider">
                      自在天内部第 {activeZizai.level} 级 · {activeZizai.tag}
                    </span>
                    <h3 className="text-2xl font-bold mt-1">{activeZizai.name}</h3>
                  </div>
                  <SteleNotchGlyph ratio={activeZizai.notchRatio} color="#27586c" />
                </div>

                <div className="mt-4">
                  <div className="font-ui text-xs text-[var(--ink-muted)] mb-1">数理标定</div>
                  <Formula
                    block
                    code={activeZizai.mathCode}
                    className="bg-[var(--zizai-soft)] border border-[var(--zizai-border)] text-[var(--zizai)] font-bold"
                  />
                </div>

                <blockquote className="mt-4 pl-3.5 border-l-2 border-[var(--zizai)] font-editorial text-sm sm:text-[15px] text-[var(--ink)] italic">
                  {activeZizai.originalCue}
                </blockquote>

                <p className="mt-4 text-sm sm:text-[15px] text-[var(--ink-secondary)] leading-relaxed">
                  <RichText text={activeZizai.explanation} />
                </p>

                <div className="mt-4 pt-3 border-t border-[var(--rule)] font-ui text-xs text-[var(--ink-muted)]">
                  置信标签：<strong>{activeZizai.certainty}</strong>（区分「定理直接锁死」与「依赖小无量基数等隐含假设的条件标定」）。
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
