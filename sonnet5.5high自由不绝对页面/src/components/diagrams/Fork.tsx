import { useEffect, useState } from "react";
import Infog, { CheckIcon } from "./Infog";
import { useInView } from "../../lib/hooks";

const NEEDS = [
  { t: "起始于客观的物理现实", n: "最底层" },
  { t: "建立在人类建构之上", n: "中间层" },
  { t: "在任何时候都具备绝对的普适性与一致性", n: "贯穿始终" },
];

export default function Fork() {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  const [k, setK] = useState(0);
  const [hv, setHv] = useState<0 | 1 | null>(null);

  useEffect(() => {
    if (!seen) return;
    const ts = [600, 1200, 1800].map((ms, i) => window.setTimeout(() => setK(i + 1), ms));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [seen]);

  const card = (i: 0 | 1) =>
    "relative min-w-0 border-2 p-5 transition-all duration-500 " +
    (hv === i ? "border-accent -translate-y-1" : "border-rule") +
    (hv !== null && hv !== i ? " opacity-60" : "");

  return (
    <Infog
      tag="肆"
      title="一个社会，只有两条路"
      lead="想要维持最低限度的秩序，原文给出的岔口。"
      src="它要么必须像原始社会那样，彻底抛弃后天的人类构念，纯粹遵循物理原理进行赤裸裸的掠夺与防卫；要么，它就必须包含一套能够完美处理自然物理世界与人类主观构念相互交错的机制。"
    >
      <div ref={ref}>
        <div className="mx-auto max-w-[24rem] border border-ink bg-ink px-4 py-3 text-center text-[0.98rem] font-semibold leading-snug text-paper">
          一个社会，想要维持最低限度的秩序
        </div>
        {/* 分叉线 */}
        <svg viewBox="0 0 100 18" preserveAspectRatio="none" className="mx-auto block h-9 w-full max-w-[34rem] text-ink" aria-hidden="true">
          <path d="M50 0V7M50 7H25V18M50 7H75V18" fill="none" stroke="currentColor" strokeWidth="1.4" vectorEffect="non-scaling-stroke" />
        </svg>

        <div className="grid gap-5 md:grid-cols-2">
          <div className={card(0) + " flex flex-col"} onPointerEnter={() => setHv(0)} onPointerLeave={() => setHv(null)}>
            <p className="m-0 text-[0.74rem] font-semibold tracking-[0.3em] text-accent">要么 · 其一</p>
            <h4 className="mb-2 mt-1 text-[1.5rem] font-normal" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.06em" }}>
              像原始社会那样
            </h4>
            <p className="m-0 text-[0.96rem] leading-[1.85]">彻底抛弃后天的人类构念，纯粹遵循物理原理进行赤裸裸的掠夺与防卫。</p>
            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-dashed border-rule pt-5 text-[0.9rem]">
              <span className="border border-dashed border-faint px-3 py-1 text-faint line-through decoration-accent decoration-2">后天构念</span>
              <svg width="26" height="14" viewBox="0 0 26 14" className="text-accent" aria-hidden="true"><path d="M2 7h21M17 2l6 5-6 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
              <span className="border-2 border-ink bg-ink px-3 py-1 font-semibold text-paper">物理原理</span>
            </div>
          </div>

          <div className={card(1)} onPointerEnter={() => setHv(1)} onPointerLeave={() => setHv(null)}>
            <p className="m-0 text-[0.74rem] font-semibold tracking-[0.3em] text-accent">要么 · 其二</p>
            <h4 className="mb-2 mt-1 text-[1.5rem] font-normal" style={{ fontFamily: "var(--font-brush)", letterSpacing: "0.06em" }}>
              一套完美的机制
            </h4>
            <p className="m-0 text-[0.96rem] leading-[1.85]">必须包含一套能够完美处理自然物理世界与人类主观构念相互交错的机制，而它——</p>
            <ol className="m-0 mt-4 flex list-none flex-col-reverse gap-1.5 p-0">
              {NEEDS.map((x, i) => {
                const on = k > i;
                return (
                  <li
                    key={x.t}
                    className="flex items-center gap-3 border border-rule px-3 py-2 transition-all duration-700"
                    style={{
                      background: on ? "var(--accent-soft)" : "transparent",
                      borderColor: on ? "var(--accent)" : undefined,
                      opacity: on ? 1 : 0.35,
                      transform: on ? "none" : "translateY(8px)",
                      marginLeft: `${(2 - i) * 0}rem`,
                    }}
                  >
                    <span className={"grid h-6 w-6 flex-none place-items-center rounded-full border-2 " + (on ? "border-accent bg-accent text-[var(--accent-ink)]" : "border-rule")}>
                      {on && <CheckIcon size={13} />}
                    </span>
                    <span className="min-w-0 text-[0.92rem] leading-snug">
                      <span className="mr-2 text-[0.68rem] tracking-[0.2em] text-faint">{x.n}</span>
                      {x.t}
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </Infog>
  );
}
