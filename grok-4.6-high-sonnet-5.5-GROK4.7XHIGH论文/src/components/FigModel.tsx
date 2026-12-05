import { useState } from "react";
import { mechanisms } from "../content/paper";
import { Figure } from "./Figure";

const XS = [10, 30, 50, 70, 90];

export function FigModel() {
  const [active, setActive] = useState(0);
  const m = mechanisms[active];

  return (
    <Figure
      no="图 1"
      title="认知压缩模型"
      en="Political Affiliation Bias and Cognitive Compression"
      note="点击任一机制，查看它如何在认知层面起作用。"
    >
      <div className="flex flex-col items-center">
        <div className="sans border border-[var(--ink)]/25 px-6 py-2 text-[13px] tracking-[0.24em]">
          国家认同启动
        </div>
        <div className="h-5 w-px bg-[var(--rule-strong)]" />
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
        {mechanisms.map((it, i) => (
          <button
            key={it.id}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`node px-2 py-3 text-center ${i === 4 ? "col-span-2 sm:col-span-1" : ""}`}
          >
            <div className="latin text-[13px] italic tracking-[0.1em] text-[var(--gold)]">
              {it.index}
            </div>
            <div className="mt-0.5 text-[13px] font-semibold tracking-[0.06em]">
              {it.title}
            </div>
          </button>
        ))}
      </div>

      <svg
        className="hidden h-[70px] w-full sm:block"
        viewBox="0 0 100 40"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        {XS.map((x, i) => (
          <path
            key={x}
            d={`M${x} 0 C ${x} 22, 50 16, 50 40`}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeWidth={i === active ? 1.8 : 1}
            stroke={i === active ? "var(--vermillion)" : "var(--rule-strong)"}
            className={i === active ? "flow" : undefined}
          />
        ))}
      </svg>
      <div className="mx-auto h-6 w-px bg-[var(--rule-strong)] sm:hidden" />

      <div className="flex flex-col items-center">
        <div className="sans border border-[var(--vermillion)]/60 bg-[var(--highlight)] px-8 py-2.5 text-[14px] font-semibold tracking-[0.3em] text-[var(--vermillion)]">
          认知压缩
        </div>
        <div className="h-5 w-px bg-[var(--rule-strong)]" />
        <div className="sans text-center text-[12.5px] leading-6 tracking-[0.12em] text-[var(--ink-soft)]">
          <span className="inline-block whitespace-nowrap">判断力下降</span>
          <span className="mx-1.5 inline-block">·</span>
          <span className="inline-block whitespace-nowrap">整合复杂性降低</span>
          <span className="mx-1.5 inline-block">·</span>
          <span className="inline-block whitespace-nowrap">认知效率不足</span>
        </div>
      </div>

      <div className="mt-6 border-t border-[var(--rule)] pt-4" aria-live="polite">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
          <span className="text-[14px] font-bold tracking-[0.14em]">
            {m.index}　{m.title}
          </span>
          <span className="latin text-[14px] italic text-[var(--ink-faint)]">{m.en}</span>
        </div>
        <div className="mt-2 text-justify text-[14px] leading-[1.95] tracking-[0.02em] text-[var(--ink-soft)]">
          {m.body}
        </div>
      </div>
    </Figure>
  );
}
