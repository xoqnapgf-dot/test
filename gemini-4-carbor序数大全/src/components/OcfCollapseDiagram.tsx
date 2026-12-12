import React, { useState } from "react";
import { MathTex, RichMath } from "./MathTex";

interface OcfStage {
  argTex: string;
  gapTex: string;
  gapPercent: number; // position along the lower ray [0, Ω)
  argPercent: number; // position along the upper ray [Ω, ε_{Ω+1}]
  countableSamples: string[];
  uncountableSamples: string[];
  explanation: string;
  stalled?: boolean;
}

const STAGES: OcfStage[] = [
  {
    argTex: "0",
    gapTex: "\\varepsilon_0",
    gapPercent: 14,
    argPercent: 4,
    countableSamples: ["0", "1", "\\omega", "\\omega^\\omega", "\\omega^{\\omega^\\omega}"],
    uncountableSamples: ["\\Omega", "\\Omega+1", "\\Omega^\\Omega"],
    explanation:
      "在 Madore 闭包 $C(0)$ 中，原料只有 $0, 1, \\omega, \\Omega$ 与加乘幂（**尚不允许调用任何 $\\psi(\\xi)$**）。下方被填满到 $\\omega \\uparrow\\uparrow n$，因此落在 $\\Omega$ 下方的**第一个空隙**是 $\\psi(0) = \\varepsilon_0$！",
  },
  {
    argTex: "1",
    gapTex: "\\varepsilon_1",
    gapPercent: 25,
    argPercent: 10,
    countableSamples: ["\\dots", "\\varepsilon_0", "\\varepsilon_0+1", "\\omega^{\\varepsilon_0+1}", "\\varepsilon_0^{\\varepsilon_0}"],
    uncountableSamples: ["\\Omega", "\\Omega + \\varepsilon_0", "\\Omega^{\\varepsilon_0}"],
    explanation:
      "指标升至 $1$ 后，**刚刚的漏洞 $\\psi(0) = \\varepsilon_0$ 被当作新砖头扔回 $C(1)$**！瞬间触发以 $\\omega$ 为底的新幂塔，把 $[\\varepsilon_0, \\varepsilon_1)$ 全部填满，新漏洞右移至 $\\psi(1) = \\varepsilon_1$。",
  },
  {
    argTex: "\\Omega",
    gapTex: "\\zeta_0 = \\varphi(2,0)",
    gapPercent: 40,
    argPercent: 24,
    countableSamples: ["\\varepsilon_0", "\\varepsilon_1", "\\varepsilon_\\omega", "\\varepsilon_{\\varepsilon_0}", "\\varepsilon_{\\varepsilon_{\\varepsilon_0}}"],
    uncountableSamples: ["\\Omega", "\\Omega\\cdot 2", "\\Omega^\\Omega"],
    explanation:
      "指标越过所有可数序数抵达 $\\Omega$！凡是 $C(\\Omega)$ 中构造出的可数序数 $\\xi < \\Omega$ 现在都能喂给 $\\psi(\\xi) = \\varepsilon_\\xi$。反复套娃 $\\psi(0), \\psi(\\psi(0)), \\dots$ 填满 $\\zeta_0$ 以下，新漏洞即 $\\psi(\\Omega) = \\zeta_0$！",
  },
  {
    argTex: "\\Omega^\\Omega",
    gapTex: "\\Gamma_0 = \\varphi(1,0,0)",
    gapPercent: 56,
    argPercent: 46,
    countableSamples: ["\\zeta_0", "\\eta_0", "\\varphi(\\omega,0)", "\\varphi(\\varepsilon_0,0)", "\\varphi(\\varphi(\\varepsilon_0,0),0)"],
    uncountableSamples: ["\\Omega^2", "\\Omega^\\omega", "\\Omega^{\\varepsilon_0}", "\\Omega^{\\Gamma_0}"],
    explanation:
      "上方允许使用 $\\Omega^\\xi\\;(\\xi < \\Omega)$ 作为燃料喂给 $\\psi$，生成整条二元维布伦层级 $\\varphi(\\xi, 0)$。嵌套对角化 $\\psi(\\Omega), \\psi(\\Omega^{\\psi(\\Omega)}), \\dots$ 一举冲抵费弗曼–许特序数 $\\Gamma_0$！",
  },
  {
    argTex: "\\Omega^{\\Omega^\\omega}",
    gapTex: "\\mathrm{SVO}",
    gapPercent: 70,
    argPercent: 64,
    countableSamples: ["\\Gamma_0", "\\varphi(1,0,0,0)", "\\varphi(1,0,0,0,0)", "\\dots"],
    uncountableSamples: ["\\Omega^{\\Omega^2}", "\\Omega^{\\Omega^3}", "\\Omega^{\\Omega^n}"],
    explanation:
      "上方 $\\Omega$ 的二重指数攀升至 $\\omega$，坍缩到下方恰好解锁任意有限变元的维布伦函数，漏洞跃至**小维布伦序数 $\\mathrm{SVO}$**。",
  },
  {
    argTex: "\\Omega^{\\Omega^\\Omega}",
    gapTex: "\\mathrm{LVO}",
    gapPercent: 83,
    argPercent: 80,
    countableSamples: ["\\mathrm{SVO}", "\\varphi\\!\\binom{1}{\\mathrm{SVO}}", "\\varphi\\!\\binom{1}{\\varphi\\!\\binom{1}{\\mathrm{SVO}}}"],
    uncountableSamples: ["\\Omega^{\\Omega^{\\mathrm{SVO}}}", "\\Omega^{\\Omega^\\Omega}"],
    explanation:
      "上方抵达三层幂塔 $\\Omega^{\\Omega^\\Omega}$，下方超限变元位置坐标实现自举嵌套，漏洞精准落在**大维布伦序数 $\\mathrm{LVO}$**。",
  },
  {
    argTex: "\\varepsilon_{\\Omega+1}",
    gapTex: "\\mathrm{BHO}",
    gapPercent: 95,
    argPercent: 96,
    countableSamples: ["\\varepsilon_0", "\\Gamma_0", "\\mathrm{LVO}", "\\psi(\\Omega^{\\Omega^{\\Omega^\\Omega}})", "\\dots"],
    uncountableSamples: ["\\Omega", "\\Omega^\\Omega", "\\Omega^{\\Omega^\\Omega}", "\\varepsilon_{\\Omega+1}\\text{ (封顶)}"],
    explanation:
      "上方耗尽了单靠 $0, 1, \\omega, \\Omega$ 与加乘幂能造出的一切序数（极限 $\\varepsilon_{\\Omega+1}$）。即使再把 $\\alpha$ 增大到 $\\varepsilon_{\\Omega+1}+1$，因它不在闭包中，**漏洞永远停滞于 $\\mathrm{BHO} = \\psi(\\varepsilon_{\\Omega+1})$**——除非引入第二不可数基数 $\\Omega_2$！",
    stalled: true,
  },
];

export const OcfCollapseDiagram: React.FC = () => {
  const [idx, setIdx] = useState(3);
  const stage = STAGES[idx];

  return (
    <div
      className="rounded-xl p-5 my-6"
      style={{
        backgroundColor: "var(--bg-paper)",
        border: "1px solid var(--rule-strong)",
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b" style={{ borderColor: "var(--rule)" }}>
        <div>
          <span
            className="text-[11px] font-mono-code tracking-wider uppercase block"
            style={{ color: "var(--frontier-ink)" }}
          >
            INTERACTIVE DIAGRAM · MADORE ψ(α)
          </span>
          <h4 className="font-serif-editorial text-lg font-bold mt-0.5">
            动态图解：可数闭包 <MathTex tex="C(\alpha)" /> 如何“借道 <MathTex tex="\Omega" />”制造漏洞 <MathTex tex="\psi(\alpha)" />
          </h4>
        </div>
        <div
          className="text-xs px-3 py-1 rounded-full font-medium"
          style={{
            backgroundColor: stage.stalled ? "var(--ambiguous-badge-bg)" : "var(--frontier-badge-bg)",
            color: stage.stalled ? "var(--ambiguous-ink)" : "var(--frontier-ink)",
          }}
        >
          <MathTex tex={`\\psi(${stage.argTex}) = ${stage.gapTex}`} />
        </div>
      </div>

      {/* Stage selector */}
      <div className="flex flex-wrap gap-1.5 mb-5">
        {STAGES.map((s, i) => {
          const active = i === idx;
          return (
            <button
              key={s.argTex}
              type="button"
              onClick={() => setIdx(i)}
              className="px-3 py-1.5 rounded-md text-xs transition-colors cursor-pointer"
              style={{
                backgroundColor: active ? "var(--accent-primary)" : "var(--bg-subtle)",
                color: active ? "var(--accent-primary-text)" : "var(--ink-secondary)",
                border: `1px solid ${active ? "var(--accent-primary)" : "var(--rule)"}`,
              }}
            >
              <MathTex tex={`\\alpha = ${s.argTex}`} />
            </button>
          );
        })}
      </div>

      {/* Two parallel number lines with collapsing bridge */}
      <div
        className="rounded-lg p-4 sm:p-5 overflow-x-auto"
        style={{
          backgroundColor: "var(--bg-canvas)",
          border: "1px solid var(--rule)",
        }}
      >
        {/* Upper ray: uncountable fuel [Ω, ε_{Ω+1}] */}
        <div className="mb-1 flex items-center justify-between text-[11px] font-mono-code" style={{ color: "var(--independent-ink)" }}>
          <span>高维燃料轴：不可数域 [Ω, ε_(Ω+1)] 中落入 C(α) 的稀疏可数点</span>
          <span>|C(α)| = ℵ₀</span>
        </div>
        <div className="relative h-10 flex items-center">
          <div className="w-full h-1.5 rounded-full" style={{ backgroundColor: "var(--rule)" }} />
          <div
            className="absolute left-0 h-1.5 rounded-full transition-all duration-300 opacity-50"
            style={{
              width: `${stage.argPercent}%`,
              backgroundImage:
                "repeating-linear-gradient(90deg, var(--independent-border) 0 4px, transparent 4px 8px)",
            }}
          />
          {/* Pointer at α */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300 flex flex-col items-center"
            style={{ left: `${stage.argPercent}%` }}
          >
            <div
              className="w-4 h-4 rounded-full border-2"
              style={{
                backgroundColor: "var(--bg-paper)",
                borderColor: "var(--independent-border)",
              }}
            />
          </div>
        </div>
        <div className="flex flex-wrap gap-1.5 text-[11px] mb-2">
          <span style={{ color: "var(--ink-muted)" }}>可用高位燃料片段：</span>
          {stage.uncountableSamples.map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: "var(--independent-badge-bg)",
                color: "var(--independent-ink)",
              }}
            >
              <MathTex tex={t} />
            </span>
          ))}
        </div>

        {/* SVG collapsing projection arrow */}
        <svg viewBox="0 0 600 46" className="w-full h-11 overflow-visible my-0.5">
          <defs>
            <marker id="ocfArrow" markerWidth="7" markerHeight="7" refX="3.5" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 Z" fill="var(--frontier-border)" />
            </marker>
          </defs>
          <path
            d={`M ${(stage.argPercent / 100) * 600} 2 C ${(stage.argPercent / 100) * 600} 28, ${(stage.gapPercent / 100) * 600} 18, ${(stage.gapPercent / 100) * 600} 41`}
            fill="none"
            stroke="var(--frontier-border)"
            strokeWidth="2"
            strokeDasharray="4 3"
            markerEnd="url(#ocfArrow)"
          />
          <text
            x={((stage.argPercent + stage.gapPercent) / 200) * 600}
            y="21"
            textAnchor="middle"
            fontSize="11"
            fill="var(--frontier-ink)"
            className="font-mono-code"
          >
            坍缩 ψ(α) = min(Ω \ C(α))
          </text>
        </svg>

        {/* Lower ray: countable ocean [0, Ω) */}
        <div className="relative h-10 flex items-center">
          <div className="w-full h-2.5 rounded-full" style={{ backgroundColor: "var(--rule)" }} />
          {/* Filled initial segment [0, ψ(α)) */}
          <div
            className="absolute left-0 h-2.5 rounded-l-full transition-all duration-300"
            style={{
              width: `${stage.gapPercent}%`,
              backgroundColor: stage.stalled ? "var(--ambiguous-border)" : "var(--frontier-border)",
            }}
          />
          {/* The FIRST GAP pin */}
          <div
            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 transition-all duration-300"
            style={{ left: `${stage.gapPercent}%` }}
          >
            <div
              className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shadow"
              style={{
                backgroundColor: "var(--bg-elevated)",
                border: `2.5px solid ${stage.stalled ? "var(--ambiguous-border)" : "var(--frontier-border)"}`,
                color: stage.stalled ? "var(--ambiguous-ink)" : "var(--frontier-ink)",
              }}
            >
              ∘
            </div>
          </div>
          {/* Far right Ω cliff */}
          <div
            className="absolute right-0 top-1/2 -translate-y-1/2 h-6 w-1 rounded"
            style={{ backgroundColor: "var(--independent-border)" }}
            title="Ω = ω₁"
          />
        </div>
        <div className="flex items-center justify-between text-[11px] font-mono-code mt-0.5" style={{ color: "var(--ink-muted)" }}>
          <span>0（稠密填满的初段）</span>
          <span style={{ color: stage.stalled ? "var(--ambiguous-ink)" : "var(--frontier-ink)" }}>
            ↑ 第一个空隙 ψ(α)（仍是极小的可数递归序数！）
          </span>
          <span style={{ color: "var(--independent-ink)" }}>Ω (远在右侧 ∞)</span>
        </div>

        <div className="flex flex-wrap gap-1.5 text-[11px] mt-3">
          <span style={{ color: "var(--ink-muted)" }}>被填平的可数段示例：</span>
          {stage.countableSamples.map((t) => (
            <span
              key={t}
              className="px-1.5 py-0.5 rounded"
              style={{
                backgroundColor: "var(--frontier-badge-bg)",
                color: "var(--frontier-ink)",
              }}
            >
              <MathTex tex={t} />
            </span>
          ))}
        </div>
      </div>

      <p className="text-sm leading-relaxed mt-3.5" style={{ color: "var(--ink-secondary)" }}>
        <RichMath text={stage.explanation} />
      </p>
    </div>
  );
};
