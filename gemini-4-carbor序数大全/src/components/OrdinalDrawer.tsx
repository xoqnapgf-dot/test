import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  Compass,
  Copy,
  Feather,
  GitCompareArrows,
  Info,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  EPISTEMIC_META,
  OrdinalEntry,
  RELATION_META,
  ZONE_LABEL,
} from "../data/ordinalsTypes";
import { MathTex, RichMath } from "./MathTex";

interface OrdinalDrawerProps {
  ordinal: OrdinalEntry | null;
  allOrdinals: OrdinalEntry[];
  onClose: () => void;
  onSelect: (ordinal: OrdinalEntry) => void;
  onPinToCompare?: (ordinal: OrdinalEntry) => void;
}

export const OrdinalDrawer: React.FC<OrdinalDrawerProps> = ({
  ordinal,
  allOrdinals,
  onClose,
  onSelect,
  onPinToCompare,
}) => {
  const [copied, setCopied] = useState(false);
  const currentIdx = ordinal ? allOrdinals.findIndex((o) => o.id === ordinal.id) : -1;
  const prevOrd = currentIdx > 0 ? allOrdinals[currentIdx - 1] : null;

  useEffect(() => {
    setCopied(false);
  }, [ordinal?.id]);

  const handleCopySummary = async () => {
    if (!ordinal) return;
    const refLine = ordinal.references[0]
      ? `核心文献：${ordinal.references[0].authors} (${ordinal.references[0].year}), ${ordinal.references[0].title}.`
      : "";
    const payload = `[#${String(ordinal.rank).padStart(2, "0")}/${allOrdinals.length}] ${ordinal.nameZh} (${ordinal.nameEn}) — 「${ordinal.imagery.epithet}」\nLaTeX: ${ordinal.tex}\n状态：${EPISTEMIC_META[ordinal.status].label} | 层次：${ordinal.tierTag}\n意象读法：${ordinal.imagery.metaphor}\n比喻边界：${ordinal.imagery.rigorBoundary}\n${refLine}`;
    try {
      await navigator.clipboard.writeText(payload);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard unavailable in restricted context
    }
  };
  const nextOrd =
    currentIdx >= 0 && currentIdx < allOrdinals.length - 1
      ? allOrdinals[currentIdx + 1]
      : null;

  useEffect(() => {
    if (!ordinal) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && prevOrd) onSelect(prevOrd);
      if (e.key === "ArrowRight" && nextOrd) onSelect(nextOrd);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [ordinal, prevOrd, nextOrd, onClose, onSelect]);

  if (!ordinal) return null;

  const meta = EPISTEMIC_META[ordinal.status];
  const zoneInfo = ZONE_LABEL[ordinal.zone];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label={`${ordinal.nameZh} 学术卷宗`}
    >
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/45 backdrop-blur-[2px] transition-opacity"
        onClick={onClose}
      />

      {/* Drawer Sheet */}
      <aside
        className="animate-drawer-in relative z-10 w-full max-w-2xl h-full flex flex-col overflow-hidden"
        style={{
          backgroundColor: "var(--bg-paper)",
          borderLeft: `1px solid var(--rule-strong)`,
          boxShadow: "var(--shadow-drawer)",
        }}
      >
        {/* Top bar */}
        <div
          className="shrink-0 flex items-center justify-between gap-3 px-6 py-3.5 border-b"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--rule)",
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0 text-xs">
            <span
              className="font-mono-code font-semibold px-2 py-0.5 rounded shrink-0"
              style={{
                backgroundColor: zoneInfo.color,
                color: "#ffffff",
              }}
            >
              排位 #{String(ordinal.rank).padStart(2, "0")} / {allOrdinals.length}
            </span>
            <span className="truncate" style={{ color: "var(--ink-muted)" }}>
              {zoneInfo.name} · {ordinal.tierTag}
            </span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs cursor-pointer"
              style={{
                backgroundColor: "var(--bg-paper)",
                border: "1px solid var(--rule)",
                color: copied ? "var(--frontier-ink)" : "var(--ink-secondary)",
              }}
              title="复制该序数的排位、意象与引用摘要"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">{copied ? "已复制" : "复制"}</span>
            </button>
            {onPinToCompare && (
              <button
                type="button"
                onClick={() => onPinToCompare(ordinal)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: "var(--bg-paper)",
                  border: "1px solid var(--rule-strong)",
                  color: "var(--ink-primary)",
                }}
              >
                <Scale className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">比大小</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
            className="p-1.5 rounded-md cursor-pointer transition-colors"
            style={{
              backgroundColor: "var(--bg-paper)",
              border: "1px solid var(--rule)",
              color: "var(--ink-secondary)",
            }}
            aria-label="关闭抽屉"
          >
            <X className="w-4 h-4" />
          </button>
          </div>
        </div>

        {/* Live Neighbor Rank Context Strip */}
        <div
          className="shrink-0 px-4 sm:px-6 py-2 border-b flex items-center justify-between gap-2 text-[11px] overflow-x-auto"
          style={{
            backgroundColor: "var(--bg-canvas)",
            borderColor: "var(--rule)",
          }}
        >
          {prevOrd ? (
            <button
              type="button"
              onClick={() => onSelect(prevOrd)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded cursor-pointer shrink-0 hover:opacity-80"
              style={{ color: "var(--ink-muted)", backgroundColor: "var(--bg-paper)", border: "1px solid var(--rule)" }}
            >
              <span className="font-mono-code">#{String(prevOrd.rank).padStart(2, "0")}</span>
              <span className="max-w-[95px] truncate">{prevOrd.nameZh}</span>
            </button>
          ) : (
            <span className="font-mono-code shrink-0 opacity-60" style={{ color: "var(--ink-muted)" }}>
              ⊥ 起点
            </span>
          )}

          {prevOrd && (
            <span className="font-bold shrink-0" style={{ color: "var(--frontier-ink)" }}>
              <MathTex tex={RELATION_META[prevOrd.relToNext ?? "<"].tex} />
            </span>
          )}

          <span
            className="font-mono-code font-bold px-2.5 py-0.5 rounded shrink-0"
            style={{
              backgroundColor: "var(--accent-primary)",
              color: "var(--accent-primary-text)",
            }}
          >
            当前 #{String(ordinal.rank).padStart(2, "0")}
          </span>

          {nextOrd && (
            <span className="font-bold shrink-0" style={{ color: "var(--frontier-ink)" }}>
              <MathTex tex={RELATION_META[ordinal.relToNext ?? "<"].tex} />
            </span>
          )}

          {nextOrd ? (
            <button
              type="button"
              onClick={() => onSelect(nextOrd)}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded cursor-pointer shrink-0 hover:opacity-80"
              style={{ color: "var(--ink-muted)", backgroundColor: "var(--bg-paper)", border: "1px solid var(--rule)" }}
            >
              <span className="font-mono-code">#{String(nextOrd.rank).padStart(2, "0")}</span>
              <span className="max-w-[95px] truncate">{nextOrd.nameZh}</span>
            </button>
          ) : (
            <span className="font-mono-code shrink-0 opacity-60" style={{ color: "var(--independent-ink)" }}>
              ⊤ 不可数终点
            </span>
          )}
        </div>

        {/* Scrollable dossier content */}
        <div className="flex-1 overflow-y-auto px-6 sm:px-8 py-6 space-y-6">
          {/* Header Hero Formula */}
          <header
            className="pb-5 border-b"
            style={{ borderColor: "var(--rule)" }}
          >
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span
                className="inline-flex items-center gap-1.5 text-xs font-medium px-2.5 py-0.5 rounded-sm font-mono-code"
                style={{
                  backgroundColor: meta.badgeBgVar,
                  color: meta.inkVar,
                  border: `1px ${ordinal.status === "ambiguous" ? "dashed" : "solid"} ${meta.borderVar}`,
                }}
              >
                <span>{meta.glyph}</span>
                <span>{meta.label}</span>
                <span className="opacity-70 text-[10px]">· {meta.english}</span>
              </span>
              <span
                className="text-xs px-2 py-0.5 rounded-sm"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  color: "var(--ink-secondary)",
                }}
              >
                {ordinal.kindLabel}
              </span>
            </div>

            <div className="katex-formula-hero py-2 overflow-x-auto">
              <MathTex tex={ordinal.tex} />
            </div>

            {ordinal.altTex && ordinal.altTex.length > 0 && (
              <div
                className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs mt-1"
                style={{ color: "var(--ink-muted)" }}
              >
                <span>等价/别名：</span>
                {ordinal.altTex.map((t) => (
                  <MathTex key={t} tex={t} />
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 mt-3">
              <h2 className="font-serif-editorial text-2xl font-bold leading-snug">
                {ordinal.nameZh}
              </h2>
              <span
                className="font-serif-editorial text-sm font-medium"
                style={{ color: "var(--brass-ink)" }}
              >
                「{ordinal.imagery.epithet}」
              </span>
            </div>
            <p className="text-sm mt-0.5" style={{ color: "var(--ink-muted)" }}>
              {ordinal.nameEn}
            </p>

            <p
              className="text-sm leading-7 mt-3"
              style={{ color: "var(--ink-secondary)" }}
            >
              <RichMath text={ordinal.summary} />
            </p>
          </header>

          {/* Literary & Concrete Intuition Plate + Rigor Boundary */}
          <section className="marginalia-card p-4 sm:p-5">
            <div
              className="text-[11px] font-mono-code tracking-wider uppercase font-semibold flex items-center gap-1.5 mb-2"
              style={{ color: "var(--brass-ink)" }}
            >
              <Feather className="w-3.5 h-3.5" />
              <span>意象读法 · 具象譬喻 · 「{ordinal.imagery.epithet}」</span>
            </div>
            <p
              className="font-serif-editorial text-[14.5px] leading-[1.85]"
              style={{ color: "var(--ink-primary)" }}
            >
              <RichMath text={ordinal.imagery.metaphor} />
            </p>
            <div
              className="mt-3 pt-2.5 border-t flex items-start gap-2 text-xs leading-6"
              style={{
                borderColor: "var(--brass-border)",
                color: "var(--brass-ink)",
              }}
            >
              <ShieldCheck className="w-3.5 h-3.5 shrink-0 mt-1" />
              <span>
                <strong className="font-semibold">比喻边界（严谨锚点）：</strong>
                <RichMath text={ordinal.imagery.rigorBoundary} />
              </span>
            </div>
          </section>

          {/* Exact order caveat */}
          {ordinal.exactOrderCaveat && (
            <div
              className="rounded-lg p-3.5 text-xs leading-relaxed flex gap-2.5"
              style={{
                backgroundColor: "var(--bg-subtle)",
                border: "1px dashed var(--rule-strong)",
                color: "var(--ink-secondary)",
              }}
            >
              <Info className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--ink-muted)" }} />
              <div>
                <strong className="font-semibold" style={{ color: "var(--ink-primary)" }}>
                  序位置说明：
                </strong>
                <RichMath text={ordinal.exactOrderCaveat} />
              </div>
            </div>
          )}

          {/* Special Status / Frontier / Dispute Box */}
          {ordinal.statusNote && (
            <section
              className="rounded-lg p-4 sm:p-5"
              style={{
                backgroundColor: meta.badgeBgVar,
                border: `${ordinal.status === "ambiguous" ? "1.5px dashed" : "1px solid"} ${meta.borderVar}`,
                borderLeftWidth: ordinal.status === "conjectural" ? "5px" : "4px",
                borderLeftStyle: ordinal.status === "conjectural" ? "double" : ordinal.status === "ambiguous" ? "dashed" : "solid",
              }}
            >
              <h3
                className="text-sm font-bold flex items-center gap-2 mb-2"
                style={{ color: meta.inkVar }}
              >
                <span>{meta.glyph}</span>
                <span>{ordinal.statusNote.heading}</span>
              </h3>
              <p
                className="text-[13.5px] leading-7"
                style={{ color: "var(--ink-primary)" }}
              >
                <RichMath text={ordinal.statusNote.body} />
              </p>
              {ordinal.statusNote.verdict && (
                <div
                  className="mt-3 pt-2.5 border-t text-xs leading-6"
                  style={{
                    borderColor: meta.borderVar,
                    color: meta.inkVar,
                  }}
                >
                  <strong>严谨定性：</strong>
                  <RichMath text={ordinal.statusNote.verdict} />
                </div>
              )}
            </section>
          )}

          {/* 4-cell key parameters */}
          <section className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            <div
              className="rounded-lg p-3"
              style={{ backgroundColor: "var(--bg-subtle)", border: "1px solid var(--rule)" }}
            >
              <div className="text-[11px] mb-1" style={{ color: "var(--ink-muted)" }}>
                基数（势）|α|
              </div>
              <div className="text-sm font-medium">
                <MathTex tex={ordinal.cardinalityTex} />
              </div>
            </div>
            <div
              className="rounded-lg p-3"
              style={{ backgroundColor: "var(--bg-subtle)", border: "1px solid var(--rule)" }}
            >
              <div className="text-[11px] mb-1" style={{ color: "var(--ink-muted)" }}>
                共尾度 cf(α)
              </div>
              <div className="text-sm font-medium">
                <MathTex tex={ordinal.cofinalityTex} />
              </div>
            </div>
            <div
              className="rounded-lg p-3 col-span-2"
              style={{ backgroundColor: "var(--bg-subtle)", border: "1px solid var(--rule)" }}
            >
              <div className="text-[11px] mb-1" style={{ color: "var(--ink-muted)" }}>
                可计算 / 可定义层级
              </div>
              <div className="text-xs leading-5 font-medium">
                <RichMath text={ordinal.computabilityClass} />
              </div>
            </div>
          </section>

          {/* Formal Definition */}
          <section>
            <h3 className="font-serif-editorial text-base font-bold flex items-center gap-2 mb-2.5">
              <BookOpen className="w-4 h-4" style={{ color: "var(--ink-muted)" }} />
              严格定义与构造
            </h3>
            <div
              className="text-[14px] leading-7 rounded-lg p-4"
              style={{
                backgroundColor: "var(--bg-canvas)",
                border: "1px solid var(--rule)",
                color: "var(--ink-secondary)",
              }}
            >
              <RichMath text={ordinal.formalDefinition} />
            </div>
          </section>

          {/* Structural Coordinates */}
          <section className="grid grid-cols-1 gap-3">
            {[
              { label: "基本列 α[n] / 闭包刻画", content: ordinal.fundamentalSeqOrClosure },
              { label: "对应形式系统 / 组合定理", content: ordinal.theoryEquivalent },
              { label: "增长层级 / 模型论特征", content: ordinal.growthOrModelProperty },
            ].map((row) => (
              <div
                key={row.label}
                className="rounded-lg p-3.5"
                style={{
                  backgroundColor: "var(--bg-subtle)",
                  border: "1px solid var(--rule)",
                }}
              >
                <div
                  className="text-[11px] font-mono-code uppercase tracking-wide mb-1"
                  style={{ color: "var(--ink-muted)" }}
                >
                  {row.label}
                </div>
                <div className="text-[13.5px] leading-6" style={{ color: "var(--ink-primary)" }}>
                  <RichMath text={row.content} />
                </div>
              </div>
            ))}
          </section>

          {/* Cross-notation table */}
          {ordinal.crossNotations.length > 0 && (
            <section>
              <h3 className="font-serif-editorial text-base font-bold flex items-center gap-2 mb-2.5">
                <GitCompareArrows className="w-4 h-4" style={{ color: "var(--ink-muted)" }} />
                跨体系记法对照
              </h3>
              <div
                className="rounded-lg overflow-hidden border"
                style={{ borderColor: "var(--rule)" }}
              >
                <table className="w-full text-left text-xs sm:text-sm border-collapse">
                  <tbody>
                    {ordinal.crossNotations.map((cn, idx) => (
                      <tr
                        key={cn.system}
                        style={{
                          backgroundColor: idx % 2 === 0 ? "var(--bg-canvas)" : "var(--bg-paper)",
                          borderTop: idx > 0 ? "1px solid var(--rule)" : undefined,
                        }}
                      >
                        <td
                          className="py-2.5 px-3.5 font-medium w-[38%]"
                          style={{ color: "var(--ink-muted)" }}
                        >
                          {cn.system}
                        </td>
                        <td className="py-2.5 px-3.5 overflow-x-auto">
                          <MathTex tex={cn.tex} />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Complexity leap */}
          <section>
            <h3 className="font-serif-editorial text-base font-bold flex items-center gap-2 mb-2">
              <Layers className="w-4 h-4" style={{ color: "var(--ink-muted)" }} />
              复杂度跃迁机制
            </h3>
            <p className="text-[14px] leading-7" style={{ color: "var(--ink-secondary)" }}>
              <RichMath text={ordinal.complexityLeap} />
            </p>
          </section>

          {/* Applications & independence */}
          {ordinal.applications.length > 0 && (
            <section>
              <h3 className="font-serif-editorial text-base font-bold flex items-center gap-2 mb-2.5">
                <Sparkles className="w-4 h-4" style={{ color: "var(--ink-muted)" }} />
                重要定理、组合应用与独立性
              </h3>
              <ul className="space-y-2.5">
                {ordinal.applications.map((app, idx) => (
                  <li
                    key={idx}
                    className="flex gap-2.5 text-[13.5px] leading-7"
                    style={{ color: "var(--ink-secondary)" }}
                  >
                    <span
                      className="font-mono-code text-xs mt-1.5 shrink-0"
                      style={{ color: "var(--ink-muted)" }}
                    >
                      0{idx + 1}.
                    </span>
                    <span>
                      <RichMath text={app} />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* Primary references */}
          {ordinal.references.length > 0 && (
            <section className="pt-4 border-t" style={{ borderColor: "var(--rule)" }}>
              <h3 className="font-serif-editorial text-sm font-bold flex items-center gap-2 mb-2.5" style={{ color: "var(--ink-muted)" }}>
                <Compass className="w-4 h-4" />
                核心文献索引
              </h3>
              <ol className="space-y-2 text-xs leading-6" style={{ color: "var(--ink-muted)" }}>
                {ordinal.references.map((ref, idx) => (
                  <li key={idx}>
                    [{idx + 1}] <span style={{ color: "var(--ink-secondary)" }}>{ref.authors}</span> ({ref.year}).{" "}
                    <em className="italic">{ref.title}</em>. {ref.venue}.
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* Sticky prev/next footer */}
        <footer
          className="shrink-0 grid grid-cols-2 gap-2 px-4 sm:px-6 py-3 border-t"
          style={{
            backgroundColor: "var(--bg-subtle)",
            borderColor: "var(--rule)",
          }}
        >
          <button
            type="button"
            disabled={!prevOrd}
            onClick={() => prevOrd && onSelect(prevOrd)}
            className="flex items-center gap-2 px-3 py-2 rounded-md text-left transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed min-w-0"
            style={{
              backgroundColor: "var(--bg-paper)",
              border: "1px solid var(--rule)",
            }}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" style={{ color: "var(--ink-muted)" }} />
            <div className="min-w-0">
              <div className="text-[10px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
                {prevOrd ? `#${String(prevOrd.rank).padStart(2, "0")} 降阶` : "已达起点"}
              </div>
              <div className="text-xs font-medium truncate">
                {prevOrd ? prevOrd.nameZh : "—"}
              </div>
            </div>
          </button>

          <button
            type="button"
            disabled={!nextOrd}
            onClick={() => nextOrd && onSelect(nextOrd)}
            className="flex items-center justify-end gap-2 px-3 py-2 rounded-md text-right transition-colors cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed min-w-0"
            style={{
              backgroundColor: "var(--bg-paper)",
              border: "1px solid var(--rule)",
            }}
          >
            <div className="min-w-0">
              <div className="text-[10px] font-mono-code" style={{ color: "var(--ink-muted)" }}>
                {nextOrd ? `#${String(nextOrd.rank).padStart(2, "0")} 升阶` : "已抵终点 ω₁"}
              </div>
              <div className="text-xs font-medium truncate">
                {nextOrd ? nextOrd.nameZh : "—"}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 shrink-0" style={{ color: "var(--ink-muted)" }} />
          </button>
        </footer>
      </aside>
    </div>
  );
};
