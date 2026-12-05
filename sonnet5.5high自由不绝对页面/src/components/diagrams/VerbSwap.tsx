import { useEffect, useRef, useState } from "react";
import Infog from "./Infog";
import { useInView } from "../../lib/hooks";

type M = "pursue" | "restore";

export default function VerbSwap() {
  const [m, setM] = useState<M>("pursue");
  const [ref, seen] = useInView<HTMLDivElement>(0.45);
  const touched = useRef(false);

  useEffect(() => {
    if (!seen) return;
    const t = window.setTimeout(() => {
      if (!touched.current) setM("restore");
    }, 1500);
    return () => window.clearTimeout(t);
  }, [seen]);

  const pick = (v: M) => {
    touched.current = true;
    setM(v);
  };
  const r = m === "restore";

  return (
    <Infog
      tag="伍"
      title="一个动词的分量"
      lead="“追求”与“恢复”，一字之差，对“自由”的看法截然相反。"
      src="追求与争取，在词义上暗示着自由是一种有待社会赐予、有待契约批准的后天建构物，这在无形中承认了统治与奴役的先在性；而“恢复”则是一种事实宣告，它表明绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态。"
    >
      <div ref={ref}>
        {/* 句子 */}
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-2 py-4 text-center" style={{ fontFamily: "var(--font-brush)" }} aria-live="polite">
          <span className="text-[1.6rem] text-muted">我们在</span>
          <span className="relative inline-block min-w-[4.2ch] text-[2.6rem] leading-[1.2] text-accent transition-all duration-500 sm:text-[3.4rem]" key={m} style={{ animation: "fade-up .6s ease both" }}>
            {r ? "恢复" : "追求"}
          </span>
          <span className="relative inline-block text-[2.6rem] leading-[1.2] sm:text-[3.4rem]">
            自由
            {/* 栅栏 */}
            <i
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-[-0.15em] inset-y-0"
              style={{
                background: "repeating-linear-gradient(90deg, var(--steel) 0 2.5px, transparent 2.5px 0.42em)",
                opacity: r ? 0 : 0.6,
                transform: r ? "translateY(-130%)" : "none",
                transition: "transform .9s cubic-bezier(.6,0,.2,1), opacity .9s",
              }}
            />
          </span>
        </div>

        <div className="mt-2 flex flex-wrap justify-center gap-2" role="group" aria-label="切换动词">
          <button type="button" className="chip" aria-pressed={!r} onClick={() => pick("pursue")}>
            追求 / 争取
          </button>
          <button type="button" className="chip chip-accent" aria-pressed={r} onClick={() => pick("restore")}>
            恢复
          </button>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2">
          <div className="border-2 p-5 transition-all duration-500" style={{ borderColor: !r ? "var(--ink)" : "var(--rule)", opacity: !r ? 1 : 0.5 }}>
            <p className="m-0 text-[0.72rem] font-semibold tracking-[0.3em] text-faint">“追求”与“争取”</p>
            <p className="mb-0 mt-2 text-[0.96rem] leading-[1.85]">暗示自由是一种有待社会赐予、有待契约批准的后天建构物。</p>
            <p className="mb-0 mt-3 border-t border-dashed border-rule pt-3 text-[0.9rem] leading-[1.8] text-muted">→ 这在无形中承认了统治与奴役的先在性。</p>
          </div>
          <div className="border-2 p-5 transition-all duration-500" style={{ borderColor: r ? "var(--accent)" : "var(--rule)", background: r ? "var(--accent-soft)" : "transparent", opacity: r ? 1 : 0.5 }}>
            <p className="m-0 text-[0.72rem] font-semibold tracking-[0.3em] text-accent">“恢复”</p>
            <p className="mb-0 mt-2 text-[0.96rem] leading-[1.85]">是一种事实宣告。</p>
            <p className="mb-0 mt-3 border-t border-dashed border-rule pt-3 text-[0.9rem] leading-[1.8] text-ink">→ 绝对自由是每一个自然个体与生俱来的、最基本的物理实然状态。</p>
          </div>
        </div>
      </div>
    </Infog>
  );
}
