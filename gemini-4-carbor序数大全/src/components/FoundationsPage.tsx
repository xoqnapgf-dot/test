import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Feather,
  ScrollText,
} from "lucide-react";
import {
  ConceptBlock,
  FOUNDATION_CHAPTERS,
  LARGE_CARDINAL_ANALOGUES,
  OCF_CROSS_MATRIX,
  REVERSE_MATH_LADDER,
  SYMBOL_DISAMBIGUATION,
} from "../data/foundationsData";
import { ALL_ORDINALS, EPISTEMIC_META, EpistemicStatus } from "../data/ordinalsData";

const RANK_BY_ID = new Map(ALL_ORDINALS.map((o) => [o.id, o.rank]));
import { CnfPlayground } from "./CnfPlayground";
import { MathTex, RichMath } from "./MathTex";
import { OcfCollapseDiagram } from "./OcfCollapseDiagram";

interface FoundationsPageProps {
  onInspectOrdinalById: (id: string) => void;
  onBackToAtlas: () => void;
}

function blockStyle(tag: ConceptBlock["tag"]) {
  switch (tag) {
    case "DEFINITION":
      return {
        bg: "var(--bg-paper)",
        border: "1px solid var(--rule)",
        left: "4px solid var(--accent-primary)",
        badgeBg: "var(--accent-primary-soft)",
        badgeInk: "var(--accent-primary)",
      };
    case "THEOREM":
      return {
        bg: "var(--frontier-bg)",
        border: "1px solid var(--frontier-border)",
        left: "4px solid var(--frontier-border)",
        badgeBg: "var(--frontier-badge-bg)",
        badgeInk: "var(--frontier-ink)",
      };
    case "WARNING":
      return {
        bg: "var(--ambiguous-bg)",
        border: "1.5px dashed var(--ambiguous-border)",
        left: "4px dashed var(--ambiguous-border)",
        badgeBg: "var(--ambiguous-badge-bg)",
        badgeInk: "var(--ambiguous-ink)",
      };
    case "INTUITION":
      return {
        bg: "var(--independent-bg)",
        border: "1px solid var(--independent-border)",
        left: "4px solid var(--independent-border)",
        badgeBg: "var(--independent-badge-bg)",
        badgeInk: "var(--independent-ink)",
      };
    default:
      return {
        bg: "var(--bg-subtle)",
        border: "1px solid var(--rule-strong)",
        left: "3px solid var(--ink-muted)",
        badgeBg: "var(--bg-paper)",
        badgeInk: "var(--ink-secondary)",
      };
  }
}

export const FoundationsPage: React.FC<FoundationsPageProps> = ({
  onInspectOrdinalById,
  onBackToAtlas,
}) => {
  const [openProofs, setOpenProofs] = useState<Record<string, boolean>>({});

  const toggleProof = (id: string) => {
    setOpenProofs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const scrollToChapter = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div>
      {/* Header Banner */}
      <section
        className="border-b"
        style={{
          backgroundColor: "var(--bg-paper)",
          borderColor: "var(--rule)",
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-11">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <span
              className="text-xs font-mono-code tracking-wider uppercase px-2.5 py-0.5 rounded-sm font-semibold"
              style={{
                backgroundColor: "var(--accent-primary)",
                color: "var(--accent-primary-text)",
              }}
            >
              VOLUME II · PREREQUISITES &amp; FOUNDATIONS
            </span>
            <button
              type="button"
              onClick={onBackToAtlas}
              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
              style={{
                backgroundColor: "var(--bg-subtle)",
                border: "1px solid var(--rule)",
                color: "var(--ink-secondary)",
              }}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              返回 67 级序数总排位
            </button>
          </div>

          <h1 className="font-serif-editorial text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            超限序数（<MathTex tex="\omega \to \omega_1" />）必修核心定义与概念
          </h1>
          <p
            className="text-[14.5px] sm:text-[15px] leading-7 mt-3 max-w-3xl"
            style={{ color: "var(--ink-secondary)" }}
          >
            要真正读懂从 <MathTex tex="\omega" /> 经{" "}
            <MathTex tex="\varepsilon_0, \Gamma_0, \mathrm{BHO}, \omega_1^{CK}, \delta^1_2" /> 直至不可数{" "}
            <MathTex tex="\omega_1" /> 的整座大厦，仅有名字清单远远不够。本卷按逻辑依赖顺次梳理{" "}
            <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
              8 大支柱模块
            </strong>
            ，内嵌可交互的康托尔范式算术引擎与 OCF 坍缩闭包图解；表中任意序数均可直接点击查阅完整卷宗。
          </p>

          {/* Compact horizontal chapter strip for mobile/tablet */}
          <div className="flex lg:hidden gap-1.5 overflow-x-auto pb-1 mt-5">
            {FOUNDATION_CHAPTERS.map((ch) => (
              <button
                key={ch.id}
                type="button"
                onClick={() => scrollToChapter(ch.id)}
                className="shrink-0 text-xs px-3 py-1.5 rounded-md cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--rule)",
                  color: "var(--ink-secondary)",
                }}
              >
                {ch.numeral} · {ch.title.slice(0, 6)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-9">
        <div className="flex gap-9 items-start">
          {/* Desktop Sticky TOC */}
          <aside className="hidden lg:block w-64 shrink-0 sticky top-[82px] max-h-[calc(100vh-104px)] overflow-y-auto pr-1">
            <div
              className="text-[11px] font-mono-code uppercase tracking-wider mb-3 pb-1.5 border-b"
              style={{ color: "var(--ink-muted)", borderColor: "var(--rule)" }}
            >
              章节目录 · CONTENTS
            </div>
            <nav className="space-y-1">
              {FOUNDATION_CHAPTERS.map((ch) => (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => scrollToChapter(ch.id)}
                  className="w-full text-left px-3 py-2 rounded-md transition-colors cursor-pointer hover:opacity-100"
                  style={{
                    color: "var(--ink-secondary)",
                    backgroundColor: "transparent",
                  }}
                >
                  <div className="text-[10.5px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
                    {ch.numeral}
                  </div>
                  <div className="text-[13px] font-medium leading-snug mt-0.5">
                    <RichMath text={ch.title} />
                  </div>
                </button>
              ))}
            </nav>

            <div
              className="mt-6 rounded-lg p-3.5 text-xs leading-6"
              style={{
                backgroundColor: "var(--bg-paper)",
                border: "1px solid var(--rule)",
                color: "var(--ink-muted)",
              }}
            >
              <div className="font-semibold mb-1 flex items-center gap-1.5" style={{ color: "var(--ink-primary)" }}>
                <ScrollText className="w-3.5 h-3.5" />
                推荐阅读路径
              </div>
              <ul className="space-y-1 text-[11.5px]">
                <li>• 初探超限：第 1 → 2 → 3 章</li>
                <li>• 理解大数与证明论：第 4 → 5 章</li>
                <li>• 跨越 <MathTex tex="\omega_1^{CK}" /> 到 <MathTex tex="\omega_1" />：第 6 → 7 → 8 章</li>
              </ul>
            </div>
          </aside>

          {/* Chapters Stream */}
          <div className="flex-1 min-w-0 space-y-14">
            {FOUNDATION_CHAPTERS.map((ch) => (
              <section key={ch.id} id={ch.id} className="scroll-mt-24">
                <header
                  className="pb-4 mb-5 border-b-2"
                  style={{ borderColor: "var(--rule-strong)" }}
                >
                  <div className="text-xs font-mono-code tracking-wider uppercase" style={{ color: "var(--ink-muted)" }}>
                    {ch.numeral} · {ch.english}
                  </div>
                  <h2 className="font-serif-editorial text-2xl sm:text-[27px] font-bold mt-1 leading-snug">
                    <RichMath text={ch.title} />
                  </h2>
                  <p
                    className="text-[14.5px] leading-7 mt-2.5"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    <RichMath text={ch.lead} />
                  </p>
                  <div className="marginalia-quote mt-3.5 pl-3.5 pr-3 py-2.5">
                    <div
                      className="text-[11px] font-mono-code font-semibold tracking-wider flex items-center gap-1.5 mb-1"
                      style={{ color: "var(--brass-ink)" }}
                    >
                      <Feather className="w-3.5 h-3.5" />
                      <span>一分钟具象譬喻</span>
                    </div>
                    <p
                      className="font-serif-editorial text-[13.5px] leading-[1.8]"
                      style={{ color: "var(--ink-primary)" }}
                    >
                      <RichMath text={ch.plainAnalogy} />
                    </p>
                  </div>
                </header>

                {/* Theorem / Definition / Warning Blocks */}
                <div className="space-y-4">
                  {ch.blocks.map((blk) => {
                    const st = blockStyle(blk.tag);
                    const proofOpen = !!openProofs[blk.id];
                    return (
                      <div
                        key={blk.id}
                        className="rounded-lg p-5 sm:p-6"
                        style={{
                          backgroundColor: st.bg,
                          border: st.border,
                          borderLeft: st.left,
                        }}
                      >
                        <div className="flex flex-wrap items-center gap-2 mb-2">
                          <span
                            className="text-[10.5px] font-mono-code font-semibold px-2 py-0.5 rounded-sm tracking-wider uppercase"
                            style={{
                              backgroundColor: st.badgeBg,
                              color: st.badgeInk,
                            }}
                          >
                            {blk.tagZh} · {blk.tag}
                          </span>
                        </div>
                        <h3 className="font-serif-editorial text-lg font-bold leading-snug">
                          <RichMath text={blk.title} />
                        </h3>
                        <p
                          className="text-[14px] leading-7 mt-2"
                          style={{ color: "var(--ink-secondary)" }}
                        >
                          <RichMath text={blk.body} />
                        </p>

                        {blk.formulaTex && (
                          <div
                            className="my-3.5 px-4 py-3 rounded-md overflow-x-auto"
                            style={{
                              backgroundColor: "var(--bg-canvas)",
                              border: "1px solid var(--rule)",
                            }}
                          >
                            <MathTex tex={blk.formulaTex} display />
                          </div>
                        )}

                        {blk.bullets && blk.bullets.length > 0 && (
                          <ul className="mt-3 space-y-2 text-[13.5px] leading-7" style={{ color: "var(--ink-secondary)" }}>
                            {blk.bullets.map((b, i) => (
                              <li key={i} className="flex gap-2.5">
                                <span
                                  className="mt-2.5 w-1.5 h-1.5 rounded-full shrink-0"
                                  style={{ backgroundColor: st.badgeInk }}
                                />
                                <span>
                                  <RichMath text={b} />
                                </span>
                              </li>
                            ))}
                          </ul>
                        )}

                        {blk.proofSketch && (
                          <div className="mt-4">
                            <button
                              type="button"
                              onClick={() => toggleProof(blk.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-md cursor-pointer"
                              style={{
                                backgroundColor: "var(--bg-paper)",
                                border: "1px solid var(--rule-strong)",
                                color: "var(--frontier-ink)",
                              }}
                            >
                              {proofOpen ? (
                                <>
                                  收起核心证明思路 <ChevronUp className="w-3.5 h-3.5" />
                                </>
                              ) : (
                                <>
                                  展开核心证明思路 (Proof Sketch) <ChevronDown className="w-3.5 h-3.5" />
                                </>
                              )}
                            </button>
                            {proofOpen && (
                              <div
                                className="mt-2.5 rounded-md p-4 text-[13px] leading-7"
                                style={{
                                  backgroundColor: "var(--bg-paper)",
                                  border: "1px solid var(--frontier-border)",
                                  color: "var(--ink-secondary)",
                                }}
                              >
                                <span className="font-serif-editorial italic font-semibold mr-1.5" style={{ color: "var(--ink-primary)" }}>
                                  证（梗概）.
                                </span>
                                <RichMath text={blk.proofSketch} />
                                <span className="inline-block ml-2 font-mono-code">∎</span>
                              </div>
                            )}
                          </div>
                        )}

                        {blk.relatedOrdinals && blk.relatedOrdinals.length > 0 && (
                          <div className="mt-4 pt-3 border-t flex flex-wrap items-center gap-2" style={{ borderColor: "var(--rule)" }}>
                            <span className="text-[11px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
                              关联全谱条目：
                            </span>
                            {blk.relatedOrdinals.map((rel) => (
                              <button
                                key={rel.id}
                                type="button"
                                onClick={() => onInspectOrdinalById(rel.id)}
                                className="inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded cursor-pointer transition-colors"
                                style={{
                                  backgroundColor: "var(--bg-paper)",
                                  border: "1px solid var(--rule-strong)",
                                  color: "var(--ink-primary)",
                                }}
                              >
                                <MathTex tex={rel.tex} className="text-xs" />
                                <span className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                                  ({rel.label})
                                </span>
                                <ArrowUpRight className="w-3 h-3" style={{ color: "var(--ink-muted)" }} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Chapter-specific Interactive Widget or Reference Table */}
                {ch.widget === "symbol-table" && (
                  <div
                    className="mt-6 rounded-xl overflow-hidden border"
                    style={{
                      backgroundColor: "var(--bg-paper)",
                      borderColor: "var(--rule-strong)",
                    }}
                  >
                    <div
                      className="px-5 py-3.5 border-b"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--rule)",
                      }}
                    >
                      <span className="text-[10.5px] font-mono-code uppercase tracking-wider block" style={{ color: "var(--ambiguous-ink)" }}>
                        TABLE 1.1 · HIGH-FREQUENCY DISAMBIGUATION
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold mt-0.5">
                        必读符号防混淆总表：ω / ℵ₀ / Ω / ω₁ / ω₁ᶜᴷ / ω₁ᴸ / δ¹ₙ
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                        <thead>
                          <tr
                            className="border-b text-[11px] font-mono-code"
                            style={{
                              backgroundColor: "var(--bg-canvas)",
                              borderColor: "var(--rule)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            <th className="py-2.5 px-3.5 min-w-[115px]">符号</th>
                            <th className="py-2.5 px-3.5 min-w-[130px]">读法与类别</th>
                            <th className="py-2.5 px-3.5 min-w-[100px]">基数（势）</th>
                            <th className="py-2.5 px-3.5 min-w-[210px]">严格含义</th>
                            <th className="py-2.5 px-3.5 min-w-[210px]">高频踩坑警示</th>
                          </tr>
                        </thead>
                        <tbody>
                          {SYMBOL_DISAMBIGUATION.map((row, idx) => (
                            <tr
                              key={idx}
                              onClick={() => onInspectOrdinalById(row.ordinalId)}
                              className="row-hoverable border-b cursor-pointer"
                              style={{
                                borderColor: "var(--rule)",
                                backgroundColor: idx % 2 === 0 ? "var(--bg-paper)" : "var(--bg-canvas)",
                              }}
                            >
                              <td className="py-3 px-3.5 font-medium">
                                <MathTex tex={row.symbol} />
                              </td>
                              <td className="py-3 px-3.5">
                                <div className="font-medium">{row.readAs}</div>
                                <div className="text-[11px]" style={{ color: "var(--ink-muted)" }}>
                                  {row.category}
                                </div>
                              </td>
                              <td className="py-3 px-3.5">
                                <MathTex tex={row.size} className="text-xs" />
                              </td>
                              <td className="py-3 px-3.5 leading-5" style={{ color: "var(--ink-secondary)" }}>
                                <RichMath text={row.meaning} />
                              </td>
                              <td className="py-3 px-3.5 leading-5" style={{ color: "var(--ambiguous-ink)" }}>
                                <RichMath text={row.trap} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {ch.widget === "cnf-playground" && <CnfPlayground />}

                {ch.widget === "ocf-diagram" && <OcfCollapseDiagram />}

                {ch.widgetSecondary === "ocf-matrix" && (
                  <div
                    className="mt-6 rounded-xl overflow-hidden border"
                    style={{
                      backgroundColor: "var(--bg-paper)",
                      borderColor: "var(--rule-strong)",
                    }}
                  >
                    <div
                      className="px-5 py-3.5 border-b"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--rule)",
                      }}
                    >
                      <span className="text-[10.5px] font-mono-code uppercase tracking-wider block" style={{ color: "var(--ambiguous-ink)" }}>
                        TABLE 4.1 · CROSS-NOTATION ROSETTA STONE
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold mt-0.5">
                        罗塞塔石碑：六大序数记法体系横向对照矩阵（防撞车）
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs">
                        <thead>
                          <tr
                            className="border-b font-mono-code text-[11px]"
                            style={{
                              backgroundColor: "var(--bg-canvas)",
                              borderColor: "var(--rule)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            <th className="py-2.5 px-3 min-w-[130px]">序数名</th>
                            <th className="py-2.5 px-3">常用简写</th>
                            <th className="py-2.5 px-3">Veblen φ</th>
                            <th className="py-2.5 px-3">Feferman θ(α, 0)</th>
                            <th className="py-2.5 px-3">简化 ϑ*</th>
                            <th className="py-2.5 px-3">Madore ψ</th>
                            <th className="py-2.5 px-3 min-w-[155px]">Buchholz (1986) ψ₀</th>
                          </tr>
                        </thead>
                        <tbody>
                          {OCF_CROSS_MATRIX.map((r, idx) => (
                            <tr
                              key={r.name}
                              onClick={() => onInspectOrdinalById(r.ordinalId)}
                              className="row-hoverable border-b cursor-pointer"
                              style={{
                                borderColor: "var(--rule)",
                                backgroundColor: r.name.includes("⚠")
                                  ? "var(--ambiguous-bg)"
                                  : idx % 2 === 0
                                  ? "var(--bg-paper)"
                                  : "var(--bg-canvas)",
                              }}
                            >
                              <td className="py-2.5 px-3 font-semibold">{r.name}</td>
                              <td className="py-2.5 px-3"><MathTex tex={r.common} /></td>
                              <td className="py-2.5 px-3"><MathTex tex={r.veblen} /></td>
                              <td className="py-2.5 px-3"><MathTex tex={r.feferman} /></td>
                              <td className="py-2.5 px-3"><MathTex tex={r.weiermann} /></td>
                              <td className="py-2.5 px-3"><MathTex tex={r.madore} /></td>
                              <td className="py-2.5 px-3"><MathTex tex={r.buchholz} /></td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <div
                      className="px-4 py-2.5 text-[11px] leading-5"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        color: "var(--ink-muted)",
                      }}
                    >
                      * 注：表格中“简化 <MathTex tex="\vartheta" />”列指仅含加法与 <MathTex tex="\omega^x" /> 闭包的常见一元变体（故 <MathTex tex="\vartheta(\Omega)=\zeta_0,\; \vartheta(\Omega^\Omega)=\Gamma_0" />）；在 Rathjen–Weiermann (1993) 原始内建二元 <MathTex tex="\varphi" /> 闭包的 <MathTex tex="\vartheta" /> 定义中，表达式与 Feferman <MathTex tex="\theta" /> 对齐（另有文献在不含加性跃迁时将 <MathTex tex="\mathrm{AO}" /> 记作 <MathTex tex="\vartheta(\Omega^3)" />）。点击任意行查看详细卷宗。
                    </div>
                  </div>
                )}

                {ch.widget === "reverse-math-table" && (
                  <div
                    className="mt-6 rounded-xl overflow-hidden border"
                    style={{
                      backgroundColor: "var(--bg-paper)",
                      borderColor: "var(--rule-strong)",
                    }}
                  >
                    <div
                      className="px-5 py-3.5 border-b"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--rule)",
                      }}
                    >
                      <span className="text-[10.5px] font-mono-code uppercase tracking-wider block" style={{ color: "var(--frontier-ink)" }}>
                        TABLE 5.1 · PROOF-THEORETIC CALIBRATION
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold mt-0.5">
                        形式公理系统与证明论序数总校准表（含逆数学五大系统）
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                        <thead>
                          <tr
                            className="border-b font-mono-code text-[11px]"
                            style={{
                              backgroundColor: "var(--bg-canvas)",
                              borderColor: "var(--rule)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            <th className="py-2.5 px-2.5 w-12">排位</th>
                            <th className="py-2.5 px-3.5 min-w-[200px]">形式系统 T</th>
                            <th className="py-2.5 px-3 min-w-[96px]">阶层定位</th>
                            <th className="py-2.5 px-3.5 min-w-[160px]">证明论序数 |T|</th>
                            <th className="py-2.5 px-3.5 min-w-[225px]">代表数学定理 / 状态说明</th>
                          </tr>
                        </thead>
                        <tbody>
                          {REVERSE_MATH_LADDER.map((row) => {
                            const m = EPISTEMIC_META[row.status as EpistemicStatus];
                            const r = RANK_BY_ID.get(row.ordinalId);
                            return (
                              <tr
                                key={row.theory}
                                onClick={() => onInspectOrdinalById(row.ordinalId)}
                                className="row-hoverable border-b cursor-pointer"
                                style={{
                                  borderColor: "var(--rule)",
                                  backgroundColor:
                                    row.status === "canonical" ? "var(--bg-paper)" : m.badgeBgVar,
                                  borderLeft:
                                    row.status === "canonical"
                                      ? undefined
                                      : `3px ${row.status === "ambiguous" ? "dashed" : "solid"} ${m.borderVar}`,
                                }}
                              >
                                <td className="py-2.5 px-2.5 font-mono-code text-[11px] font-semibold" style={{ color: "var(--ink-muted)" }}>
                                  {r ? `#${String(r).padStart(2, "0")}` : "—"}
                                </td>
                                <td className="py-2.5 px-3.5">
                                  <MathTex tex={row.theory} className="text-xs" />
                                </td>
                                <td className="py-2.5 px-3 text-[11px] font-mono-code" style={{ color: m.inkVar }}>
                                  {row.group}
                                </td>
                                <td className="py-2.5 px-3.5 font-medium">
                                  <MathTex tex={row.pto} className="text-xs" />
                                </td>
                                <td className="py-2.5 px-3.5 text-xs leading-5" style={{ color: "var(--ink-secondary)" }}>
                                  <RichMath text={row.modelOrNote} />
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                    <div
                      className="px-4 py-2 text-[11px] leading-5"
                      style={{ backgroundColor: "var(--bg-subtle)", color: "var(--ink-muted)" }}
                    >
                      * 标星记号来自 T. Arai（<code className="font-mono-code">arXiv:2311.12459v4</code>, 2025年8月）Theorem 1.3–1.4 预印本宣称，理论自身的大小排位严格定论，显式记法证明尚待独立同行期刊终审。
                    </div>
                  </div>
                )}

                {ch.widget === "large-cardinal-table" && (
                  <div
                    className="mt-6 rounded-xl overflow-hidden border"
                    style={{
                      backgroundColor: "var(--bg-paper)",
                      borderColor: "var(--rule-strong)",
                    }}
                  >
                    <div
                      className="px-5 py-3.5 border-b"
                      style={{
                        backgroundColor: "var(--bg-subtle)",
                        borderColor: "var(--rule)",
                      }}
                    >
                      <span className="text-[10.5px] font-mono-code uppercase tracking-wider block" style={{ color: "var(--independent-ink)" }}>
                        TABLE 6.1 · LARGE CARDINAL ↔ RECURSIVE ANALOGUE
                      </span>
                      <h4 className="font-serif-editorial text-base font-bold mt-0.5">
                        大基数与可数递归序数全息对偶表（注意：最小模型高度 ≫ ω₁ᶜᴷ ≫ 证明论序数！）
                      </h4>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs sm:text-[13px]">
                        <thead>
                          <tr
                            className="border-b font-mono-code text-[11px]"
                            style={{
                              backgroundColor: "var(--bg-canvas)",
                              borderColor: "var(--rule)",
                              color: "var(--ink-muted)",
                            }}
                          >
                            <th className="py-2.5 px-3.5 min-w-[160px]">不可数大基数原型</th>
                            <th className="py-2.5 px-3.5 min-w-[165px]">可数递归类比 (&gt; ω₁ᶜᴷ)</th>
                            <th className="py-2.5 px-3.5 min-w-[195px]">L_α 满足的公理</th>
                            <th className="py-2.5 px-3 min-w-[88px]">最小模型高</th>
                            <th className="py-2.5 px-3 min-w-[108px]">对应 PTO (&lt; ω₁ᶜᴷ)</th>
                          </tr>
                        </thead>
                        <tbody>
                          {LARGE_CARDINAL_ANALOGUES.map((row, idx) => (
                            <tr
                              key={idx}
                              onClick={() => onInspectOrdinalById(row.ordinalId)}
                              className="row-hoverable border-b cursor-pointer"
                              style={{
                                borderColor: "var(--rule)",
                                backgroundColor: idx % 2 === 0 ? "var(--bg-paper)" : "var(--bg-canvas)",
                              }}
                            >
                              <td className="py-2.5 px-3.5"><RichMath text={row.cardinal} /></td>
                              <td className="py-2.5 px-3.5 font-medium"><RichMath text={row.recursive} /></td>
                              <td className="py-2.5 px-3.5 text-xs" style={{ color: "var(--ink-secondary)" }}>
                                <RichMath text={row.axiomInL} />
                              </td>
                              <td className="py-2.5 px-3" style={{ color: "var(--independent-ink)" }}>
                                <MathTex tex={row.minModel} className="text-xs" />
                              </td>
                              <td className="py-2.5 px-3" style={{ color: "var(--frontier-ink)" }}>
                                <MathTex tex={row.pto} className="text-xs" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </section>
            ))}

            {/* Bottom jump back to Atlas */}
            <div
              className="rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border"
              style={{
                backgroundColor: "var(--bg-paper)",
                borderColor: "var(--rule-strong)",
              }}
            >
              <div>
                <div className="text-xs font-mono-code uppercase" style={{ color: "var(--ink-muted)" }}>
                  READY TO ASCEND · 回到星图
                </div>
                <h3 className="font-serif-editorial text-xl font-bold mt-1">
                  带上这套概念装备，重登从 <MathTex tex="\omega" /> 到 <MathTex tex="\omega_1" /> 的 67 级总排位天梯
                </h3>
              </div>
              <button
                type="button"
                onClick={onBackToAtlas}
                className="shrink-0 inline-flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--accent-primary)",
                  color: "var(--accent-primary-text)",
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                返回序数全谱
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
