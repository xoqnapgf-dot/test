import { useEffect, useRef, useState } from "react";
import { contradictions, daily, identity } from "@/content/character";
import { useReducedMotion } from "@/hooks/useActive";
import { Section, SectionHeader, Slip, Sub } from "./Primitives";
import { cn } from "@/utils/cn";

function OriginalCell({
  row,
  on,
  delay,
}: {
  row: (typeof identity.registry)[number];
  on: boolean;
  delay: number;
}) {
  if (row.scraped === false) {
    return <span>{row.original}</span>;
  }
  if (row.scraped === "partial" && row.keep) {
    const [a, b] = row.original.split(row.keep);
    return (
      <span>
        <span className={cn("reg-scrape", on && "on")} style={{ animationDelay: `${delay}ms` }}>
          {a}
        </span>
        <span>{row.keep}</span>
        {b}
      </span>
    );
  }
  return (
    <span className={cn("reg-scrape", on && "on")} style={{ animationDelay: `${delay}ms` }}>
      {row.original}
    </span>
  );
}

export function Mingji() {
  const reduced = useReducedMotion();
  const [on, setOn] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  // 进入视野后自动削一次；没触发也无妨——两栏内容始终都在
  useEffect(() => {
    if (!("IntersectionObserver" in window)) return;
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.35 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <Section id="mingji">
      <SectionHeader num="卷一" title="名籍" note="一页籍簿。左边是籍正司写的，右边是他自己写的。中间隔着一把刀。" />

      <div ref={ref} className={cn("registry relative border border-ink/40 bg-paper-2/40", reduced && "no-motion")}>
        <div className="flex items-center justify-between gap-4 border-b border-ink/40 px-4 py-3 sm:px-6">
          <div className="display text-[0.95rem] tracking-[0.35em] text-ink-2">青阑郡籍正司 · 籍簿 · 阚氏第七房</div>
          <button
            type="button"
            onClick={() => setOn((v) => !v)}
            className={cn(
              "display shrink-0 border px-3 py-1 text-[0.9rem] tracking-[0.3em] transition-colors",
              on ? "border-ink/40 text-ink-3" : "border-zhu text-zhu"
            )}
            aria-pressed={on}
          >
            {on ? "复原" : "削"}
          </button>
        </div>

        <div className="hidden grid-cols-[6.5rem_1fr_1.2fr] gap-x-6 border-b border-ink/25 px-4 py-2 text-[0.8rem] tracking-[0.3em] text-ink-3 sm:px-6 md:grid">
          <span>栏</span>
          <span>籍正司所书</span>
          <span>今</span>
        </div>

        <ol className="m-0 list-none p-0">
          {identity.registry.map((row, i) => (
            <li
              key={row.label}
              className="grid grid-cols-1 gap-y-1 border-b border-ink/15 px-4 py-3 last:border-b-0 sm:px-6 md:grid-cols-[6.5rem_1fr_1.2fr] md:gap-x-6 md:py-4"
            >
              <div className="display text-[1rem] tracking-[0.15em] text-ink-2">{row.label}</div>
              <div className="text-[0.98rem] leading-[1.8]">
                <span className="mr-2 text-[0.78rem] tracking-[0.2em] text-ink-3 md:hidden">原</span>
                <OriginalCell row={row} on={on} delay={i * 110} />
              </div>
              <div className="text-[0.98rem] leading-[1.8]">
                <span className="mr-2 text-[0.78rem] tracking-[0.2em] text-zhu md:hidden">今</span>
                {row.rewrite}
              </div>
            </li>
          ))}
        </ol>
      </div>

      <Sub>别人怎么叫他</Sub>
      <ul className="m-0 grid list-none grid-cols-1 gap-x-10 gap-y-4 p-0 md:grid-cols-2">
        {identity.aliases.map((a) => (
          <li key={a.by} className="border-l-2 border-ink/30 pl-4">
            <div className="text-[0.82rem] tracking-[0.2em] text-ink-3">{a.by}</div>
            <div className="display mt-1 text-[1.4rem] leading-tight">{a.call}</div>
            <div className="mt-1 text-[0.95rem] text-ink-2">{a.note}</div>
          </li>
        ))}
      </ul>

      <Sub>对仗</Sub>
      <p className="measure mb-6 text-ink-2">他身上并存的八对。每一对都不是前后期，是同时。</p>
      <ul className="m-0 list-none p-0">
        {contradictions.map((c) => (
          <li
            key={c.left}
            className="display grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b border-ink/15 py-3 text-[1.15rem] leading-tight sm:text-[1.35rem]"
          >
            <span className="text-right">{c.left}</span>
            <span className="h-[7px] w-[7px] rounded-full bg-zhu" aria-hidden />
            <span>{c.right}</span>
          </li>
        ))}
      </ul>

      <Sub>起居</Sub>
      <ul className="measure m-0 list-none space-y-2 p-0">
        {daily.map((d) => (
          <li key={d} className="flex gap-3">
            <span className="mt-[0.85em] h-px w-4 shrink-0 bg-ink/60" aria-hidden />
            <span>{d}</span>
          </li>
        ))}
      </ul>

      <Slip className="max-w-[30rem]">你疼，所以你在。它不疼，所以它不在。</Slip>
    </Section>
  );
}
