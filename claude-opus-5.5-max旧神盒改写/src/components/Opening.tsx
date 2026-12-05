import { useState } from "react";
import { openings } from "../data/openings";
import { SectionHead } from "./ui";
import { cn } from "../utils/cn";

export function Opening() {
  const [active, setActive] = useState(openings[0].id);
  const piece = openings.find((o) => o.id === active) ?? openings[0];
  const index = openings.findIndex((o) => o.id === piece.id);

  return (
    <section id="opening" className="border-y border-[var(--line)] bg-[var(--paper-2)] py-20 md:py-28" aria-labelledby="opening-title">
      <div className="shell">
        <SectionHead
          index="04"
          kicker="试写 / OPENING PAGES"
          title={<span id="opening-title">先证明它能读，<br className="hidden md:block" />再谈它有多大。</span>}
          lede={
            <p>
              细纲可以写得漂亮，正文不会因此自动成立。下面三页是实际写出的开篇样章，分别检验：案件能不能在第一屏咬住人、第二卷的“文本恐惧”会不会变成故弄玄虚、终卷的选择有没有重量。
            </p>
          }
          aside={
            <div className="border-t border-[var(--line-strong)] pt-3">
              <div className="flex items-center justify-between">
                <span className="folio text-[8px] text-[var(--copper)]">非正文定稿</span>
                <span className="font-mono text-[10px] text-[var(--muted)]">{String(index + 1).padStart(2, "0")} / 03</span>
              </div>
              <p className="mt-2 text-[11px] leading-[1.9] text-[var(--muted)]">大约 2,400 字。用来对文风、节奏与人物口吻做压力测试；写作时仍会重写。</p>
            </div>
          }
        />

        <div className="mt-12 grid gap-8 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-3">
            <div className="lg:sticky lg:top-24">
              <div className="mb-3 flex items-baseline justify-between border-b border-[var(--line-strong)] pb-2">
                <span className="folio text-[8px] text-[var(--copper)]">选择样章</span>
                <span className="text-[10px] text-[var(--muted)]">SAMPLE</span>
              </div>
              <div role="tablist" aria-label="开篇样章" className="flex flex-col">
                {openings.map((o) => {
                  const selected = o.id === piece.id;
                  return (
                    <button
                      key={o.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      aria-controls={`opening-${o.id}`}
                      onClick={() => setActive(o.id)}
                      className={cn(
                        "group grid grid-cols-[2.2rem_1fr] items-baseline gap-3 border-b border-[var(--line)] py-4 text-left transition-colors",
                        selected ? "text-[var(--ink)]" : "text-[var(--muted)] hover:text-[var(--ink)]",
                      )}
                    >
                      <span className={cn("folio pt-0.5 text-[8px]", selected ? "text-[var(--vermilion)]" : "text-[var(--copper)]")}>{o.volume}</span>
                      <span>
                        <span className="serif block text-[16px] font-bold leading-snug">{o.title}</span>
                        <span className="mt-1 block text-[10px] leading-[1.7]">{o.chapter} · {o.title === "无顶之盒" ? "手稿" : o.title === "水进来了" ? "终卷" : "案发"}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
              <div className="mt-5 border border-[var(--line)] bg-[rgba(255,252,244,.4)] p-4">
                <div className="small-caps mb-2 text-[var(--copper)]">这段在做什么</div>
                <p className="text-[11.5px] leading-[1.9] text-[var(--muted)]">{piece.note}</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-9">
            <article
              id={`opening-${piece.id}`}
              role="tabpanel"
              key={piece.id}
              className="chapter-enter border border-[var(--line-strong)] bg-[color-mix(in_srgb,var(--paper)_86%,white)]"
            >
              <header className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--line)] px-5 py-4 md:px-8 md:py-5">
                <div>
                  <div className="folio text-[8px] text-[var(--copper)]">{piece.volume} / {piece.chapter} 试写页</div>
                  <h3 className="serif mt-1 text-[28px] font-bold leading-none tracking-tight md:text-[34px]">{piece.title}</h3>
                </div>
                <div className="text-right text-[10px] leading-[1.9] text-[var(--muted)]">
                  <div>{piece.time}</div>
                  <div>{piece.pov}</div>
                  <div className="mt-1 font-mono text-[9px] tracking-[0.12em] text-[var(--copper)]">DRAFT / NOT FINAL</div>
                </div>
              </header>

              <div className="px-5 py-7 md:px-8 md:py-9">
                <div className="prose-zh max-w-[62ch] text-[15px] leading-[2.05] md:text-[16px]">
                  {piece.text.map((p, i) => (
                    <p
                      key={i}
                      className={cn(
                        i === 0 &&
                          "first-letter:float-left first-letter:mr-2 first-letter:mt-1 first-letter:text-[3.1rem] first-letter:font-bold first-letter:leading-[0.82] first-letter:text-[var(--vermilion)]",
                      )}
                    >
                      {p}
                    </p>
                  ))}
                </div>
                <div className="mt-7 border-t border-[var(--line)] pt-4">
                  <p className="serif border-l-2 border-[var(--vermilion)] pl-4 text-[15px] leading-[1.9] text-[var(--ink)] md:text-[16px]">{piece.end}</p>
                </div>
              </div>

              <footer className="grid gap-5 border-t border-[var(--line)] bg-[rgba(17,23,19,.03)] px-5 py-5 md:grid-cols-3 md:px-8">
                {piece.craft.map((c) => (
                  <div key={c.k}>
                    <div className="small-caps mb-1 text-[var(--copper)]">{c.k}</div>
                    <p className="text-[11.5px] leading-[1.85] text-[var(--muted)]">{c.v}</p>
                  </div>
                ))}
              </footer>
            </article>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--line)] pt-3">
              <button
                type="button"
                onClick={() => setActive(openings[(index + openings.length - 1) % openings.length].id)}
                className="link-arrow text-[var(--copper)]"
              >
                ← 上一页
              </button>
              <p className="folio text-[8px] text-[var(--muted)]">页面内样章 / 不代替正文</p>
              <button
                type="button"
                onClick={() => setActive(openings[(index + 1) % openings.length].id)}
                className="link-arrow text-[var(--copper)]"
              >
                下一页 →
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
