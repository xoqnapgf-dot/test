import React from "react";
import { ArrowLeftRight, Scale, X } from "lucide-react";
import {
  ALL_ORDINALS,
  compareOrdinalsPair,
  HORIZON_MARKERS,
  OrdinalEntry,
} from "../data/ordinalsData";
import { MathTex, RichMath } from "./MathTex";

interface OrdinalComparatorProps {
  leftId: string;
  rightId: string;
  onChangeLeft: (id: string) => void;
  onChangeRight: (id: string) => void;
  onClose: () => void;
  onInspect: (ord: OrdinalEntry) => void;
}

const CLASSIC_DUELS = [
  { label: "EBO vs |KPi|", a: "ebo", b: "kpi" },
  { label: "Π¹₂-CA₀ vs Π₁-收集", a: "pi12-ca0", b: "pi1-collection" },
  { label: "|ZFC| vs ω₁ᶜᴷ", a: "pto-zfc", b: "church-kleene" },
  { label: "TREE(n) vs BHO", a: "labelled-kruskal", b: "bho" },
  { label: "BO vs TFBO", a: "bo", b: "tfbo" },
  { label: "κ^{Π₃} vs σ₂ᵃᵈᵐ", a: "rec-wc", b: "sigma2-adm" },
  { label: "σ₂ᵃᵈᵐ vs ITTM λ", a: "sigma2-adm", b: "ittm" },
  { label: "β_ZFC vs δ¹₂", a: "beta-zfc", b: "delta12" },
  { label: "δ¹₃ vs ω₁ᴸ", a: "delta13", b: "omega1-l" },
  { label: "ω₁ᴸ vs ω₁", a: "omega1-l", b: "omega-1" },
  { label: "Z₂ vs TON 猜想", a: "z2", b: "taranovsky" },
  { label: "|ZFC| vs β_ZFC", a: "pto-zfc", b: "beta-zfc" },
];

export const OrdinalComparator: React.FC<OrdinalComparatorProps> = ({
  leftId,
  rightId,
  onChangeLeft,
  onChangeRight,
  onClose,
  onInspect,
}) => {
  const left = ALL_ORDINALS.find((o) => o.id === leftId) ?? ALL_ORDINALS[32];
  const right = ALL_ORDINALS.find((o) => o.id === rightId) ?? ALL_ORDINALS[35];
  const result = compareOrdinalsPair(left, right);
  const total = ALL_ORDINALS.length;

  const pctA = ((left.rank - 1) / (total - 1)) * 100;
  const pctB = ((right.rank - 1) / (total - 1)) * 100;
  const minPct = Math.min(pctA, pctB);
  const spanPct = Math.abs(pctA - pctB);

  const relColor =
    result.tone === "warn"
      ? "var(--ambiguous-ink)"
      : result.tone === "conj"
      ? "var(--conjectural-ink)"
      : result.tone === "leap"
      ? "var(--frontier-ink)"
      : "var(--accent-primary)";

  const relBg =
    result.tone === "warn"
      ? "var(--ambiguous-badge-bg)"
      : result.tone === "conj"
      ? "var(--conjectural-badge-bg)"
      : result.tone === "leap"
      ? "var(--frontier-badge-bg)"
      : "var(--accent-primary-soft)";

  return (
    <section
      className="animate-reveal rounded-xl p-4 sm:p-5 mb-6"
      style={{
        backgroundColor: "var(--bg-paper)",
        border: "1.5px solid var(--accent-primary)",
        boxShadow: "var(--shadow-card-hover)",
      }}
      aria-label="序数两两排位比大小"
    >
      <div className="flex items-center justify-between gap-2 pb-3 mb-3 border-b" style={{ borderColor: "var(--rule)" }}>
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4" style={{ color: "var(--accent-primary)" }} />
          <h2 className="font-serif-editorial text-base font-bold">
            两两排位比大小 · 任意 <MathTex tex="\binom{67}{2} = 2211" /> 组对照
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="p-1 rounded cursor-pointer"
          style={{ color: "var(--ink-muted)", backgroundColor: "var(--bg-subtle)" }}
          aria-label="收起比大小面板"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Classic tricky pairs */}
      <div className="flex flex-wrap items-center gap-1.5 mb-4">
        <span className="text-[11px] font-mono-code mr-1" style={{ color: "var(--ink-muted)" }}>
          易排反经典：
        </span>
        {CLASSIC_DUELS.map((d) => {
          const active =
            (left.id === d.a && right.id === d.b) ||
            (left.id === d.b && right.id === d.a);
          return (
            <button
              key={d.label}
              type="button"
              onClick={() => {
                onChangeLeft(d.a);
                onChangeRight(d.b);
              }}
              className="text-[11px] px-2 py-0.5 rounded cursor-pointer transition-colors"
              style={{
                backgroundColor: active ? "var(--accent-primary)" : "var(--bg-subtle)",
                color: active ? "var(--accent-primary-text)" : "var(--ink-secondary)",
                border: `1px solid ${active ? "var(--accent-primary)" : "var(--rule)"}`,
              }}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      {/* Selector Row */}
      <div className="grid grid-cols-1 md:grid-cols-[1fr_auto_1fr] gap-2.5 items-center mb-4">
        <select
          value={left.id}
          onChange={(e) => onChangeLeft(e.target.value)}
          className="w-full px-3 py-2 rounded-md text-xs sm:text-sm outline-none cursor-pointer"
          style={{
            backgroundColor: "var(--bg-canvas)",
            border: "1px solid var(--rule-strong)",
            color: "var(--ink-primary)",
          }}
          aria-label="选择左侧序数 A"
        >
          {ALL_ORDINALS.map((o) => (
            <option key={o.id} value={o.id}>
              #{String(o.rank).padStart(2, "0")} · {o.nameZh}（{o.tierTag}）
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => {
            onChangeLeft(right.id);
            onChangeRight(left.id);
          }}
          className="mx-auto inline-flex items-center justify-center w-9 h-9 rounded-full cursor-pointer transition-colors shrink-0"
          style={{
            backgroundColor: "var(--bg-subtle)",
            border: "1px solid var(--rule-strong)",
            color: "var(--ink-secondary)",
          }}
          title="互换左右"
          aria-label="互换左右序数"
        >
          <ArrowLeftRight className="w-3.5 h-3.5" />
        </button>

        <select
          value={right.id}
          onChange={(e) => onChangeRight(e.target.value)}
          className="w-full px-3 py-2 rounded-md text-xs sm:text-sm outline-none cursor-pointer"
          style={{
            backgroundColor: "var(--bg-canvas)",
            border: "1px solid var(--rule-strong)",
            color: "var(--ink-primary)",
          }}
          aria-label="选择右侧序数 B"
        >
          {ALL_ORDINALS.map((o) => (
            <option key={o.id} value={o.id}>
              #{String(o.rank).padStart(2, "0")} · {o.nameZh}（{o.tierTag}）
            </option>
          ))}
        </select>
      </div>

      {/* Verdict equation card */}
      <div
        className="rounded-lg p-4"
        style={{
          backgroundColor: "var(--bg-canvas)",
          border: "1px solid var(--rule)",
        }}
      >
        <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 py-1">
          <button
            type="button"
            onClick={() => onInspect(left)}
            className="text-center px-3 py-1.5 rounded-md cursor-pointer hover:opacity-80"
            style={{ backgroundColor: "var(--bg-paper)", border: "1px solid var(--rule)" }}
          >
            <div className="text-[10.5px] font-mono-code" style={{ color: "var(--frontier-ink)" }}>
              A · #{String(left.rank).padStart(2, "0")} / {total}
            </div>
            <div className="text-base sm:text-lg mt-0.5 max-w-[240px] overflow-x-auto">
              <MathTex tex={left.tex} />
            </div>
            <div className="text-[11px] truncate max-w-[210px]" style={{ color: "var(--ink-secondary)" }}>
              {left.nameZh}
            </div>
            <div className="font-serif-editorial text-[10.5px] truncate max-w-[210px]" style={{ color: "var(--brass-ink)" }}>
              「{left.imagery.epithet}」
            </div>
          </button>

          <div className="flex flex-col items-center">
            <span
              className="px-4 py-1.5 rounded-full text-xl sm:text-2xl font-bold"
              style={{ backgroundColor: relBg, color: relColor }}
            >
              <MathTex tex={result.relationTex} />
            </span>
            <span className="text-[11px] font-mono-code mt-1.5 text-center" style={{ color: relColor }}>
              {result.relationLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={() => onInspect(right)}
            className="text-center px-3 py-1.5 rounded-md cursor-pointer hover:opacity-80"
            style={{ backgroundColor: "var(--bg-paper)", border: "1px solid var(--rule)" }}
          >
            <div className="text-[10.5px] font-mono-code" style={{ color: "var(--independent-ink)" }}>
              B · #{String(right.rank).padStart(2, "0")} / {total}
            </div>
            <div className="text-base sm:text-lg mt-0.5 max-w-[240px] overflow-x-auto">
              <MathTex tex={right.tex} />
            </div>
            <div className="text-[11px] truncate max-w-[210px]" style={{ color: "var(--ink-secondary)" }}>
              {right.nameZh}
            </div>
            <div className="font-serif-editorial text-[10.5px] truncate max-w-[210px]" style={{ color: "var(--brass-ink)" }}>
              「{right.imagery.epithet}」
            </div>
          </button>
        </div>

        {/* Visual #01 -> #67 ruler plotting A, B, and the 4 threshold ticks */}
        <div className="mt-4 pt-3 border-t" style={{ borderColor: "var(--rule)" }}>
          <div className="relative h-6 flex items-center mx-1">
            <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: "var(--rule)" }} />
            <div
              className="absolute h-1.5 rounded-full"
              style={{
                left: `${minPct}%`,
                width: `${spanPct}%`,
                backgroundColor: relColor,
              }}
            />
            {HORIZON_MARKERS.map(({ rank, marker }) => {
              const hp = ((rank - 1.5) / (total - 1)) * 100;
              return (
                <div
                  key={marker.id}
                  className="absolute w-[1.5px] h-4 -translate-x-1/2 opacity-65"
                  style={{ left: `${hp}%`, backgroundColor: "var(--ink-muted)" }}
                  title={marker.code}
                />
              );
            })}
            <div
              className="absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 border-2 shadow"
              style={{
                left: `${pctA}%`,
                backgroundColor: "var(--frontier-border)",
                borderColor: "var(--bg-paper)",
              }}
              title={`A: #${left.rank} ${left.nameZh}`}
            />
            <div
              className="absolute w-3.5 h-3.5 rounded-full -translate-x-1/2 border-2 shadow"
              style={{
                left: `${pctB}%`,
                backgroundColor: "var(--independent-border)",
                borderColor: "var(--bg-paper)",
              }}
              title={`B: #${right.rank} ${right.nameZh}`}
            />
          </div>
          <div className="flex items-center justify-between text-[10px] font-mono-code mt-0.5" style={{ color: "var(--ink-muted)" }}>
            <span>#01 ω</span>
            <span>#27 BHO</span>
            <span>#50 ω₁ᶜᴷ</span>
            <span>#62 δ¹₂</span>
            <span>#67 ω₁</span>
          </div>
        </div>

        <p className="text-xs sm:text-[13.5px] leading-6 mt-3" style={{ color: "var(--ink-secondary)" }}>
          <RichMath text={result.explanation} />
        </p>
      </div>
    </section>
  );
};
