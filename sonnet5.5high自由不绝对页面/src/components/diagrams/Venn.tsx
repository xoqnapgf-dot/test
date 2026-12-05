import { useState } from "react";
import Infog from "./Infog";

type Sel = "L" | "R" | "X";

const NOTE: Record<Sel, { k: string; q: string }> = {
  L: { k: "想要去做 · 主观目的", q: "“只要是个体的意愿所致”" },
  R: { k: "确实可以做到 · 客观现实", q: "“其力量足以支撑这一意愿的达成”" },
  X: { k: "绝对自由 · 两者相统一", q: "“主观目的与客观现实相统一的绝对自由”" },
};

export default function Venn() {
  const [sel, setSel] = useState<Sel>("X");
  const on = (s: Sel) => sel === s;

  return (
    <Infog
      tag="壹"
      title="绝对自由的核心"
      lead="点按三个区域。绝对自由，正落在“想要”与“能够”重合的地方。"
      src="绝对自由的核心在于“确实可以做到，并且也想要去做”。至于随之而来的物理或生理后果，那属于自然规律演化的范畴，而非对自由的剥夺。"
    >
      <div className="grid items-center gap-6 md:grid-cols-[minmax(0,26rem)_1fr] md:gap-10">
        <div className="relative mx-auto w-full max-w-[26rem]" style={{ aspectRatio: "100 / 80" }}>
          <svg viewBox="0 0 100 80" className="absolute inset-0 h-full w-full" role="img" aria-label="想要去做与确实可以做到的交集是绝对自由">
            <defs>
              <clipPath id="venn-a">
                <circle cx="33" cy="40" r="32" />
              </clipPath>
            </defs>
            {/* 后果之环 */}
            <ellipse cx="50" cy="40" rx="49" ry="39.2" fill="none" stroke="var(--faint)" strokeWidth="0.35" strokeDasharray="1.4 1.8" />
            <circle
              cx="33"
              cy="40"
              r="32"
              onClick={() => setSel("L")}
              style={{ cursor: "pointer", transition: "all .4s" }}
              fill={on("L") ? "var(--steel)" : "transparent"}
              fillOpacity={on("L") ? 0.2 : 0}
              stroke="var(--steel)"
              strokeWidth={on("L") ? 1.2 : 0.7}
            />
            <circle
              cx="67"
              cy="40"
              r="32"
              onClick={() => setSel("R")}
              style={{ cursor: "pointer", transition: "all .4s" }}
              fill={on("R") ? "var(--steel)" : "transparent"}
              fillOpacity={on("R") ? 0.2 : 0}
              stroke="var(--steel)"
              strokeWidth={on("R") ? 1.2 : 0.7}
            />
            <circle
              cx="67"
              cy="40"
              r="32"
              clipPath="url(#venn-a)"
              onClick={() => setSel("X")}
              style={{ cursor: "pointer", transition: "all .4s" }}
              fill="var(--accent)"
              fillOpacity={on("X") ? 0.92 : 0.42}
            />
            {on("X") && (
              <circle cx="50" cy="40" r="6" fill="none" stroke="var(--accent)" strokeWidth="0.5" style={{ transformOrigin: "50px 40px", animation: "pulse-ring 1.8s ease-out infinite" }} />
            )}
          </svg>
          {/* 标签（HTML，随字号缩放） */}
          <div className="pointer-events-none absolute left-0 top-0 flex h-full w-[33%] flex-col items-center justify-center text-center leading-tight">
            <span className="text-[1.05rem] font-semibold">想要<br />去做</span>
            <span className="mt-1 text-[0.7rem] tracking-[0.1em] text-muted">主观目的</span>
          </div>
          <div className="pointer-events-none absolute right-0 top-0 flex h-full w-[33%] flex-col items-center justify-center text-center leading-tight">
            <span className="text-[1.05rem] font-semibold">确实<br />可以做到</span>
            <span className="mt-1 text-[0.7rem] tracking-[0.1em] text-muted">客观现实</span>
          </div>
          <div className="pointer-events-none absolute left-[34%] top-0 flex h-full w-[32%] items-center justify-center text-center">
            <span
              className="text-[1.3rem] leading-[1.15]"
              style={{ fontFamily: "var(--font-brush)", color: on("X") ? "var(--accent-ink)" : "var(--ink)", transition: "color .4s" }}
            >
              绝对
              <br />
              自由
            </span>
          </div>
        </div>

        <div className="min-w-0">
          <div className="flex flex-wrap gap-2" role="group" aria-label="选择区域">
            {(["L", "R", "X"] as Sel[]).map((s) => (
              <button key={s} type="button" aria-pressed={on(s)} className={"chip" + (s === "X" ? " chip-accent" : "")} onClick={() => setSel(s)}>
                {s === "L" ? "想要去做" : s === "R" ? "确实可以做到" : "二者重合"}
              </button>
            ))}
          </div>
          <div className="mt-5 min-h-[5.6rem] border-l-2 border-accent pl-4" aria-live="polite">
            <p className="m-0 text-[0.76rem] font-semibold tracking-[0.18em] text-accent">{NOTE[sel].k}</p>
            <p className="mt-2 text-[1.05rem] leading-relaxed">{NOTE[sel].q}</p>
          </div>
          <p className="mt-4 flex items-start gap-2.5 text-[0.84rem] leading-relaxed text-muted">
            <svg width="22" height="14" viewBox="0 0 22 14" className="mt-[0.35rem] flex-none" aria-hidden="true">
              <ellipse cx="11" cy="7" rx="10" ry="5.6" fill="none" stroke="var(--faint)" strokeDasharray="2 2.4" />
            </svg>
            外围虚线：随之而来的物理或生理后果——属于自然规律演化的范畴，而非对自由的剥夺。
          </p>
        </div>
      </div>
    </Infog>
  );
}
