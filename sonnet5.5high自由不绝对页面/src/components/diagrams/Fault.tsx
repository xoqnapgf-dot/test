import { useEffect, useState } from "react";
import Infog from "./Infog";
import { useInView } from "../../lib/hooks";

export default function Fault() {
  const [ref, seen] = useInView<HTMLDivElement>(0.35);
  const [split, setSplit] = useState(false);

  useEffect(() => {
    if (!seen) return;
    const t = window.setTimeout(() => setSplit(true), 700);
    return () => window.clearTimeout(t);
  }, [seen]);

  const gap = split ? "1.6rem" : "0rem";

  return (
    <Infog
      tag="肆"
      title="一条逻辑上的断层"
      lead="奥地利经济学派，以及安那其资本主义阵营。点按“合上 / 裂开”。"
      src="它们一方面激烈地承认物理实在性，抗拒任何公权力的强制干预；另一方面，它们却又强行引入了带有强烈主观偏好和人类后天构念的规则——最典型代表便是“互不侵犯原则”。"
    >
      <div ref={ref}>
        <div className="relative grid gap-0 md:grid-cols-2" style={{ columnGap: gap, rowGap: gap, transition: "all .9s cubic-bezier(.5,0,.2,1)" }}>
          <div className="relative border-2 border-ink p-5" style={{ background: "var(--paper)" }}>
            <p className="m-0 text-[0.72rem] font-semibold tracking-[0.3em] text-faint">一方面 · 承认</p>
            <h4 className="mb-3 mt-1 text-[1.45rem] font-normal" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.06em" }}>
              物理实在性
            </h4>
            <ul className="m-0 list-none space-y-2 p-0 text-[0.94rem] leading-[1.75]">
              <li className="flex gap-2"><i className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-ink" />激烈地承认物理实在性</li>
              <li className="flex gap-2"><i className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-ink" />抗拒任何公权力的强制干预</li>
            </ul>
          </div>
          <div className="relative border-2 border-dashed border-accent p-5" style={{ background: "var(--accent-soft)" }}>
            <p className="m-0 text-[0.72rem] font-semibold tracking-[0.3em] text-accent">另一方面 · 引入</p>
            <h4 className="mb-3 mt-1 text-[1.45rem] font-normal" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.06em" }}>
              后天构念的规则
            </h4>
            <ul className="m-0 list-none space-y-2 p-0 text-[0.94rem] leading-[1.75]">
              <li className="flex gap-2"><i className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-accent" />带有强烈主观偏好和人类后天构念</li>
              <li className="flex gap-2"><i className="mt-[0.7em] h-1.5 w-1.5 flex-none bg-accent" />最典型代表：“互不侵犯原则”</li>
            </ul>
          </div>
          {/* 裂缝标签 */}
          <div
            className="pointer-events-none absolute left-1/2 top-0 z-10 whitespace-nowrap border border-accent bg-card px-3 py-1 text-[0.74rem] font-semibold tracking-[0.25em] text-accent transition-all duration-700"
            style={{ opacity: split ? 1 : 0, transform: `translate(-50%, -50%) scale(${split ? 1 : 0.7})` }}
          >
            逻辑断裂
          </div>
        </div>

        <div className="mt-4 flex justify-center">
          <button type="button" className="chip" aria-pressed={split} onClick={() => setSplit((s) => !s)}>
            {split ? "合上" : "裂开"}
          </button>
        </div>

        {/* 推演链 */}
        <ol className="m-0 mt-7 flex list-none flex-col gap-0 p-0 md:flex-row md:items-stretch">
          {[
            "“自我所有权”以及“互不侵犯”本身",
            "沦为一种私人口味与道德偏见的强加",
            "与所猛烈批判的国家主义强权别无二致",
          ].map((t, i, arr) => (
            <li key={t} className="flex min-w-0 flex-col items-stretch md:flex-1 md:flex-row">
              <div
                className="flex flex-1 items-center border border-rule px-4 py-3 text-[0.94rem] leading-snug transition-all duration-700"
                style={{
                  opacity: split ? 1 : 0.35,
                  transitionDelay: `${i * 0.25}s`,
                  background: i === arr.length - 1 ? "var(--ink)" : "transparent",
                  color: i === arr.length - 1 ? "var(--paper)" : undefined,
                }}
              >
                {t}
              </div>
              {i < arr.length - 1 && (
                <div className="grid place-items-center py-1 text-accent md:px-1.5 md:py-0" aria-hidden="true">
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="rotate-90 md:rotate-0">
                    <path d="M4 12h16M14 6l6 6-6 6" />
                  </svg>
                </div>
              )}
            </li>
          ))}
        </ol>
      </div>
    </Infog>
  );
}
