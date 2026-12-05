import { useState } from "react";
import { useInView } from "../lib/hooks";
import { Figure } from "./Blocks";

const Arrow = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={`h-5 w-5 ${className}`} fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h14M13 6l6 6-6 6" />
  </svg>
);

/* ─────────────── 序 · 三重否定与三重肯定 ─────────────── */
export function NegationsGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const cols = [
    { k: "并非", items: ["一句空洞的口号", "某种特定的情境", "刻板的教条"], neg: true },
    { k: "代表", items: ["一种根本性的东西", "一种不妥协的态度", "一种方向"], neg: false },
    { k: "指引", items: ["如何去对待自由", "恢复自由", "认识自由与秩序之间复杂而隐秘的关系"], neg: false },
  ];
  return (
    <Figure label="图解 0 · 句式结构" title="它不是什么，它是什么">
      <div ref={ref} className={`grid gap-4 md:grid-cols-[1fr_auto_1fr_auto_1fr] md:items-stretch ${inView ? "in" : ""}`}>
        {cols.map((c, ci) => (
          <div key={c.k} className="contents">
            <div className={`node p-4 sm:p-5 ${ci === 1 ? "hot" : ""}`}>
              <p className={`font-brush t-2xl leading-none ${c.neg ? "text-mute" : "text-accent"}`}>{c.k}</p>
              <ul className="mt-4 space-y-2.5">
                {c.items.map((it, i) => (
                  <li key={it} className="relative t-sm leading-relaxed text-ink2">
                    <span className={c.neg ? "text-mute" : "text-ink"}>{it}</span>
                    {c.neg && (
                      <span
                        className="strike-line absolute left-0 top-1/2 h-[1.5px] w-full bg-blood"
                        style={{ ["--d" as string]: `${500 + i * 220}ms` }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            </div>
            {ci < 2 && (
              <div className="flex items-center justify-center text-accent">
                <Arrow className="rotate-90 md:rotate-0" />
              </div>
            )}
          </div>
        ))}
      </div>
    </Figure>
  );
}

/* ─────────────── 壹 · 意愿 ∩ 能力 = 绝对自由 ─────────────── */
export function VennGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Figure label="图解 1 · 自由的边界" title="想做 ∩ 能做 ＝ 绝对自由">
      <div ref={ref} className={`grid items-center gap-8 md:grid-cols-[1.15fr_1fr] ${inView ? "in" : ""}`}>
        <div className="relative mx-auto w-full max-w-[520px]" style={{ aspectRatio: "600 / 440" }}>
          <svg viewBox="0 0 600 440" className="absolute inset-0 h-full w-full" aria-hidden>
            <defs>
              <clipPath id="vA">
                <circle cx="245" cy="225" r="130" />
              </clipPath>
              <radialGradient id="vGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0" stopColor="var(--accent)" stopOpacity=".55" />
                <stop offset="1" stopColor="var(--accent)" stopOpacity=".12" />
              </radialGradient>
            </defs>
            {/* 外环：物理后果 */}
            <ellipse
              cx="300"
              cy="225"
              rx="285"
              ry="205"
              fill="none"
              stroke="var(--mute)"
              strokeWidth="1.2"
              className="dash-move"
              vectorEffect="non-scaling-stroke"
            />
            <circle cx="355" cy="225" r="130" fill="url(#vGlow)" clipPath="url(#vA)" className="flicker" />
            <circle
              cx="245"
              cy="225"
              r="130"
              fill="none"
              stroke="var(--ink)"
              strokeOpacity=".7"
              strokeWidth="1.5"
              className="draw"
              style={{ ["--len" as string]: 820 }}
              vectorEffect="non-scaling-stroke"
            />
            <circle
              cx="355"
              cy="225"
              r="130"
              fill="none"
              stroke="var(--ink)"
              strokeOpacity=".7"
              strokeWidth="1.5"
              className="draw"
              style={{ ["--len" as string]: 820, ["--d" as string]: "300ms" }}
              vectorEffect="non-scaling-stroke"
            />
          </svg>
          <Lbl x={27} y={51} main="想做" sub="意愿 · 本能" />
          <Lbl x={73} y={51} main="能做到" sub="物理能力" />
          <div className="absolute left-1/2 top-[51%] -translate-x-1/2 -translate-y-1/2 text-center">
            <p className="font-brush t-xl leading-none text-accent" style={{ textShadow: "var(--glow)" }}>
              绝对
              <br />
              自由
            </p>
          </div>
          <p className="absolute left-1/2 top-[1.5%] -translate-x-1/2 whitespace-nowrap rounded-full bg-[var(--surface-solid)] px-3 py-0.5 font-mono t-2xs tracking-[0.12em] text-mute">
            外环 · 物理后果与自然规律
          </p>
        </div>

        <ol className="space-y-3">
          {[
            ["想做", "个体的意愿所致——本能的释放赤裸而直接。"],
            ["能做到", "其力量足以支撑这一意愿的达成；自由的边界 ＝ 物理能力的边界。"],
            ["交集", "主观目的与客观现实相统一：确实可以做到，并且也想要去做。"],
            ["外环", "反杀、复仇、自然反噬——属于自然规律演化的范畴，而非对自由的剥夺。"],
          ].map(([k, v], i) => (
            <li key={k} className={`node flex gap-3 p-3.5 ${i === 2 ? "hot" : ""}`}>
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full border border-[var(--line-strong)] font-mono text-[11px] text-accent">
                {i + 1}
              </span>
              <span className="t-sm leading-relaxed text-ink2">
                <b className="mr-1.5 text-ink">{k}</b>
                {v}
              </span>
            </li>
          ))}
          <li className="flex gap-3 px-3.5 pt-1">
            <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center font-mono text-sm text-blood">✕</span>
            <span className="t-sm leading-relaxed text-mute">
              <b className="mr-1.5 line-through decoration-blood">豁免物理后果的“自由”</b>
              ——不是现实人类的自由，而是超现实幻想。
            </span>
          </li>
        </ol>
      </div>
    </Figure>
  );
}

function Lbl({ x, y, main, sub }: { x: number; y: number; main: string; sub: string }) {
  return (
    <div className="absolute -translate-x-1/2 -translate-y-1/2 text-center" style={{ left: `${x}%`, top: `${y}%` }}>
      <p className="font-serif t-base font-bold text-ink">{main}</p>
      <p className="mt-0.5 font-mono t-2xs tracking-wider text-mute">{sub}</p>
    </div>
  );
}

/* ─────────────── 壹 · 一千米跑者 ─────────────── */
export function RunnerGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  const stages = [
    { t: "起跑", s: "想要去跑一千米 ＋ 有相应的体力", r: "主观目的与客观现实相统一", ok: true },
    { t: "途中", s: "意外摔跤 · 突发心脏病", r: "未能完成目标", ok: false },
    { t: "跑完之后", s: "被查出使用了兴奋剂", r: "结局与最初目的产生巨大偏差", ok: false },
  ];
  return (
    <Figure label="图解 2 · 起点与结局" title="结果，不能反过来否定起点">
      <div ref={ref} className={`relative ${inView ? "in" : ""}`}>
        {/* 跑道：桌面横向，手机纵向，均不需要横向滚动 */}
        <div className="pointer-events-none absolute bottom-0 left-[15px] top-0 w-px bg-[var(--line-strong)] md:bottom-auto md:left-[8%] md:right-[8%] md:top-[15px] md:h-px md:w-auto">
          <span
            className={`absolute -left-[5px] -top-[5px] h-[11px] w-[11px] rounded-full bg-accent ${inView ? "run-dot" : ""}`}
            style={{ boxShadow: "var(--glow)" }}
          />
        </div>
        <ol className="grid gap-6 md:grid-cols-3 md:gap-5">
          {stages.map((st, i) => (
            <li key={st.t} className="relative pl-10 md:pl-0 md:pt-10">
              <span
                className={`absolute left-[9px] top-1 h-[13px] w-[13px] rounded-full border-2 md:left-1/2 md:top-[9px] md:-translate-x-1/2 ${
                  st.ok ? "border-accent bg-accent" : "border-[var(--line-strong)] bg-[var(--surface-solid)]"
                }`}
              />
              <div className={`node h-full p-4 md:text-center ${st.ok ? "hot" : ""}`}>
                <p className="font-mono t-2xs uppercase tracking-[0.3em] text-mute">0{i + 1}</p>
                <p className={`mt-1 font-brush t-xl ${st.ok ? "text-accent" : "text-ink"}`}>{st.t}</p>
                <p className="mt-2 t-sm leading-relaxed text-ink2">{st.s}</p>
                <p className={`mt-3 border-t border-line pt-3 t-xs ${st.ok ? "text-accent" : "text-mute"}`}>
                  {st.ok ? "✓ " : "→ "}
                  {st.r}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div className="mt-8 flex flex-col items-center gap-3 text-center sm:flex-row sm:justify-center sm:gap-5">
          <span className="chip t-xs">
            后续的“结果”与“意外”
          </span>
          <span className="font-brush t-xl text-blood">≠</span>
          <span className="chip t-xs" style={{ borderColor: "var(--accent)", color: "var(--accent)" }}>
            否定起跑时的绝对自由
          </span>
        </div>
      </div>
    </Figure>
  );
}

/* ─────────────── 贰 · 原始时代 vs 后自由时代（可交互） ─────────────── */
type Step = { k: string; d: string; tags?: string[]; state?: "ok" | "gate" | "dead" | "hot" };
export function GateGraphic() {
  const [mode, setMode] = useState<"primal" | "modern">("modern");
  const primal: Step[] = [
    { k: "原始冲动", d: "纯粹出自本能和随性喜好", state: "hot" },
    { k: "物理能力", d: "仅受自然物理规律考验", state: "ok" },
    { k: "直接贯彻", d: "本能意志在客观现实中得到最直接的贯彻", state: "ok" },
    { k: "物理后果", d: "自然规律演化的范畴，而非对自由的剥夺", state: "ok" },
  ];
  const modern: Step[] = [
    { k: "原始冲动", d: "例如杀人或夺取他人财产", state: "hot" },
    {
      k: "关卡一 · 动机产生",
      d: "思想预检与自我阉割：迎头撞上",
      tags: ["法律的威慑", "道德的谴责", "良心的拷问"],
      state: "gate",
    },
    {
      k: "权衡利弊",
      d: "抽象规则已深度内化为心理机制",
      tags: ["对稳定生活的依恋", "对漫长刑期的恐惧", "不愿亡命天涯"],
      state: "gate",
    },
    { k: "萌芽即自我否定", d: "并非源于物理客观条件的不允许", state: "dead" },
    {
      k: "关卡二 · 能力施展",
      d: "即便冲破道德防线、具备物理条件——无形的规则网络剥夺施展能力的条件",
      tags: ["有钱", "有健全的四肢", "仍买不到一把菜刀"],
      state: "gate",
    },
    { k: "能力与结果被切断", d: "阻碍他的不是行走或沟通能力，而是抽象法律秩序", state: "dead" },
  ];
  const steps = mode === "primal" ? primal : modern;
  return (
    <Figure label="图解 3 · 双重扼杀" title="一个冲动，两种命运">
      <div className="mb-6 flex justify-center">
        <div role="tablist" className="inline-flex rounded-full border border-line p-1">
          {(
            [
              ["primal", "原始时代"],
              ["modern", "后自由时代"],
            ] as const
          ).map(([k, l]) => (
            <button
              key={k}
              role="tab"
              type="button"
              aria-selected={mode === k}
              onClick={() => setMode(k)}
              className={`whitespace-nowrap rounded-full px-3.5 py-2 font-serif t-sm tracking-wider transition sm:px-6 sm:tracking-widest ${
                mode === k ? "bg-accent text-[var(--bg)]" : "text-mute hover:text-ink"
              }`}
            >
              {l}
            </button>
          ))}
        </div>
      </div>
      <div key={mode} className="relative mx-auto max-w-[640px]">
        <div className="absolute bottom-6 left-[19px] top-6 w-px bg-[var(--line-strong)]">
          {mode === "primal" && <span className="flow-dot" />}
        </div>
        <ol className="space-y-3">
          {steps.map((s, i) => (
            <li
              key={s.k}
              className="reveal in relative pl-12"
              style={{ ["--d" as string]: `${i * 120}ms` }}
            >
              <span
                className={`absolute left-[8px] top-4 grid h-[23px] w-[23px] place-items-center rounded-full border font-mono text-[10px] ${
                  s.state === "dead"
                    ? "border-blood bg-[var(--surface-solid)] text-blood"
                    : s.state === "gate"
                      ? "border-[var(--line-strong)] bg-[var(--surface-solid)] text-ink"
                      : "border-accent bg-accent text-[var(--bg)]"
                }`}
              >
                {s.state === "dead" ? "✕" : s.state === "gate" ? "‖" : i + 1}
              </span>
              <div className={`node p-3.5 sm:p-4 ${s.state === "hot" ? "hot" : ""} ${s.state === "dead" ? "dead" : ""}`}>
                <p className={`font-serif t-base font-bold ${s.state === "dead" ? "text-blood" : "text-ink"}`}>{s.k}</p>
                <p className="mt-1 t-sm leading-relaxed text-ink2">{s.d}</p>
                {s.tags && (
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {s.tags.map((t) => (
                      <span key={t} className="chip t-xs">
                        {t}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-center t-xs text-mute">
          {mode === "primal" ? "唯一的考验来自物理世界本身。" : "切换到「原始时代」对照：没有任何抽象关卡。"}
        </p>
      </div>
    </Figure>
  );
}

/* ─────────────── 贰 · 抽象构念 → 物理实体 → 真实世界 ─────────────── */
const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);
const IC = {
  law: "M7 3h8l3 3v15H7zM15 3v3h3M10 10h5M10 14h5M10 18h3",
  moral: "M12 3v18M5 7h14M5 7l-3 7a3 3 0 0 0 6 0zM19 7l-3 7a3 3 0 0 0 6 0zM8 21h8",
  ethic: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 9a3 3 0 1 0 0 6 3 3 0 0 0 0-6z",
  police: "M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5zM9 12l2 2 4-4",
  court: "M3 21h18M4 10h16M12 3l9 5H3zM6 10v8M10 10v8M14 10v8M18 10v8",
  prison: "M4 3h16v18H4zM8 3v18M12 3v18M16 3v18M4 12h16",
};
export function StrataGraphic() {
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <Figure label="图解 4 · 嫁接" title="抽象规则如何干预物理世界">
      <div ref={ref} className={`mx-auto max-w-[720px] ${inView ? "in" : ""}`}>
        {/* 顶层：抽象构念 */}
        <div className="node relative border-dashed p-4 sm:p-5" style={{ borderStyle: "dashed" }}>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="font-serif t-lg font-bold text-ink">抽象构念</p>
            <p className="font-mono t-2xs tracking-wider text-mute">非物理世界天然存在的实体</p>
          </div>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["法律", IC.law],
              ["道德", IC.moral],
              ["伦理观念", IC.ethic],
            ].map(([n, d]) => (
              <div key={n} className="flex flex-col items-center gap-1.5 rounded-xl py-3 text-accent" style={{ background: "var(--accent-soft)" }}>
                <Icon d={d} />
                <span className="t-sm text-ink">{n}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 t-xs text-mute">来源：</p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {["统治阶级的需要", "特定群体的偏好", "理性互动中的妥协"].map((t) => (
              <span key={t} className="chip t-xs">
                {t}
              </span>
            ))}
          </div>
        </div>

        <Connector text="为了干预真实的物理世界，不得不创造" />

        {/* 中层：物理执行实体 */}
        <div className="node p-4 sm:p-5" style={{ borderWidth: 2 }}>
          <p className="font-serif t-lg font-bold text-ink">切实的物理执行实体</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {[
              ["警察", IC.police],
              ["法院", IC.court],
              ["监狱", IC.prison],
            ].map(([n, d]) => (
              <div key={n} className="flex flex-col items-center gap-1.5 rounded-xl border border-line py-3 text-ink">
                <Icon d={d} />
                <span className="t-sm">{n}</span>
              </div>
            ))}
          </div>
        </div>

        <Connector text="强行嫁接" />

        {/* 底层：物理世界 */}
        <div
          className="relative overflow-hidden rounded-[inherit] p-4 sm:p-5"
          style={{ background: "linear-gradient(180deg, var(--accent-soft), transparent)", border: "1px solid var(--accent)", borderRadius: 16 }}
        >
          <p className="font-serif t-lg font-bold text-ink">真实的物理事件与人类整体</p>
          <p className="mt-2 t-sm leading-relaxed text-ink2">
            作为客观规律存在的 <span className="relative inline-block text-accent">人类最初的绝对自由<span className="strike-line absolute left-0 top-1/2 h-[1.5px] w-full bg-blood" style={{ ["--d" as string]: "1400ms" }} /></span> 被直接否定。
          </p>
        </div>

        <div className="mt-6 grid gap-2 sm:grid-cols-4">
          {["数千年的演变", "侵蚀人类自身的理性", "本能的恐惧、质疑、自我否定", "被扭曲为天经地义的真理"].map((t, i) => (
            <div key={t} className="relative node p-3 text-center t-xs leading-relaxed text-ink2">
              <span className="block font-mono text-[10px] text-accent">0{i + 1}</span>
              {t}
            </div>
          ))}
        </div>
      </div>
    </Figure>
  );
}

function Connector({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-3 py-3 pl-6">
      <svg viewBox="0 0 12 40" className="h-10 w-3 shrink-0 text-accent" aria-hidden>
        <path d="M6 0v34M1 29l5 6 5-6" fill="none" stroke="currentColor" strokeWidth="1.4" className="dash-move" />
      </svg>
      <span className="font-serif t-xs italic tracking-wider text-mute">{text}</span>
    </div>
  );
}
