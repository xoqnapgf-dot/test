import { useState } from "react";
import {
  abstract,
  colophon,
  journal,
  keywords,
  sections,
  title,
  type Block,
} from "../content/paper";
import { sortedRefs } from "../content/refs";
import { images } from "../lib/images";
import { bodyStats, citedKeys } from "../lib/stats";
import { FigCompress } from "./FigCompress";
import { FigModel } from "./FigModel";
import { FigRadar } from "./FigRadar";
import { Rich } from "./Rich";
import { Seal } from "./Seal";
import { Equation, Propositions, TableAnalysis, TableCompare } from "./Tables";

function Brush() {
  return (
    <svg
      viewBox="0 0 400 12"
      preserveAspectRatio="none"
      className="mt-4 h-[11px] w-44"
      aria-hidden="true"
    >
      <defs>
        <filter id="brush-rough" x="-2%" y="-80%" width="104%" height="260%">
          <feTurbulence type="fractalNoise" baseFrequency="0.03 0.6" numOctaves="2" seed="4" result="n" />
          <feDisplacementMap in="SourceGraphic" in2="n" scale="2" />
        </filter>
      </defs>
      <path
        filter="url(#brush-rough)"
        d="M0 6.4 C70 2.6, 150 8.8, 250 5.4 S 370 5.6, 400 4.6 L 400 6.2 C 360 7.8, 290 9.4, 230 8.4 S 90 10, 0 8 Z"
        fill="var(--ink)"
        opacity="0.6"
      />
    </svg>
  );
}

function SectionHead({ id, index, title: t, en }: { id: string; index: string; title: string; en: string }) {
  return (
    <header id={id} className="mb-7 mt-16 scroll-mt-24">
      <div className="double-rule mb-6" />
      <div className="flex items-end gap-5">
        <span className="latin text-[3.1rem] italic leading-[0.9] text-[var(--vermillion)] opacity-90">
          {index}
        </span>
        <div className="pb-1">
          <h2 className="text-[1.5rem] font-bold leading-tight tracking-[0.2em]">{t}</h2>
          <div className="latin mt-0.5 text-[16px] italic text-[var(--ink-faint)]">{en}</div>
        </div>
      </div>
      <Brush />
    </header>
  );
}

function renderBlock(b: Block, i: number) {
  switch (b.t) {
    case "p":
      return (
        <p key={i} className={b.dropcap ? "drop-cap" : undefined}>
          <Rich text={b.text} />
        </p>
      );
    case "h3":
      return (
        <h3 key={i} className="sub-head">
          {b.text}
        </h3>
      );
    case "quote":
      return (
        <blockquote key={i} className="pull-quote">
          {b.text}
        </blockquote>
      );
    case "fig-model":
      return <FigModel key={i} />;
    case "fig-compress":
      return <FigCompress key={i} />;
    case "fig-radar":
      return <FigRadar key={i} />;
    case "table-compare":
      return <TableCompare key={i} />;
    case "table-analysis":
      return <TableAnalysis key={i} />;
    case "eq":
      return <Equation key={i} />;
    case "props":
      return <Propositions key={i} />;
  }
}

export function Article() {
  const [lang, setLang] = useState<"zh" | "en">("zh");
  const cited = sortedRefs.filter((r) => citedKeys.includes(r.key));

  return (
    <article className="article">
      <div
        className="sheet-wash"
        style={{ backgroundImage: `url("${images.wash}")` }}
        aria-hidden="true"
      />

      <header className="relative mb-12 text-center">
        <div className="mb-5 flex justify-center">
          <Seal size={64} />
        </div>
        <div className="sans text-[11px] tracking-[0.38em] text-[var(--vermillion)]">
          {journal.name} · {journal.articleType}
        </div>
        <h1 className="mt-5 text-[1.9rem] font-bold leading-[1.4] tracking-[0.14em] sm:text-[2.5rem]">
          {title.zh}
        </h1>
        <div className="mx-auto mt-4 max-w-[30em] text-[1rem] leading-8 tracking-[0.1em] text-[var(--ink-soft)] [text-wrap:balance]">
          {title.sub}
        </div>
        <div className="latin mx-auto mt-3 max-w-[40em] text-[17px] italic leading-7 text-[var(--ink-faint)]">
          {title.en}
        </div>
        <div className="sans mt-6 flex flex-wrap justify-center gap-x-6 gap-y-1 text-[11.5px] tracking-[0.2em] text-[var(--ink-faint)]">
          <span>{journal.issue}</span>
          <span>正文约 {bodyStats.cjk.toLocaleString("en-US")} 汉字</span>
          <span>参考文献 {cited.length} 条</span>
        </div>
        <div className="mx-auto mt-8 h-px w-16 bg-[var(--vermillion)] opacity-70" />
      </header>

      {/* 摘要 */}
      <section
        id="abstract"
        className="scroll-mt-24 border border-[var(--rule)] bg-[var(--card)] px-5 py-6 sm:px-8"
        aria-labelledby="abs-title"
      >
        <div className="mb-3 flex items-end justify-between gap-3">
          <div className="flex items-baseline gap-3">
            <h2 id="abs-title" className="sans text-[13px] font-bold tracking-[0.5em] text-[var(--vermillion)]">
              摘 要
            </h2>
            <span className="latin text-[15px] italic text-[var(--ink-faint)]">Abstract</span>
          </div>
          <div className="tabs sans" role="tablist" aria-label="摘要语言">
            <button type="button" role="tab" aria-selected={lang === "zh"} onClick={() => setLang("zh")}>
              中文
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={lang === "en"}
              style={{ marginRight: 0 }}
              onClick={() => setLang("en")}
            >
              English
            </button>
          </div>
        </div>
        {lang === "zh" ? (
          <>
            <p lang="zh" className="!mb-4 text-[0.98rem] !leading-[2] text-[var(--ink-soft)]">
              {abstract.zh}
            </p>
            <div className="text-[0.92rem] leading-8 text-[var(--ink-soft)]">
              <span className="sans mr-3 tracking-[0.22em] text-[var(--vermillion)]">关键词</span>
              {keywords.zh.map((k, i) => (
                <span key={k}>
                  {i > 0 && (
                    <span className="mx-2 inline-block text-[var(--rule-strong)]" aria-hidden="true">
                      /
                    </span>
                  )}
                  <span className="inline-block whitespace-nowrap">{k}</span>
                </span>
              ))}
            </div>
          </>
        ) : (
          <>
            <p
              lang="en"
              className="ref-font flat !mb-4 !text-left text-[0.97rem] !leading-[1.8] text-[var(--ink-soft)]"
              style={{ hyphens: "auto" }}
            >
              {abstract.en}
            </p>
            <div className="ref-font text-[0.92rem] leading-7 text-[var(--ink-soft)]">
              <span className="sans mr-3 tracking-[0.22em] text-[var(--vermillion)]">Keywords</span>
              {keywords.en.join("; ")}
            </div>
          </>
        )}
      </section>

      {sections.map((s) => (
        <div key={s.id}>
          <SectionHead id={s.id} index={s.index} title={s.title} en={s.en} />
          {s.blocks.map((b, i) => renderBlock(b, i))}
        </div>
      ))}

      {/* 参考文献 */}
      <section id="refs" className="mt-16 scroll-mt-24">
        <div className="double-rule mb-6" />
        <div className="flex items-end gap-5">
          <h2 className="text-[1.5rem] font-bold tracking-[0.2em]">参考文献</h2>
          <span className="latin pb-0.5 text-[16px] italic text-[var(--ink-faint)]">References</span>
        </div>
        <Brush />
        <ol className="mt-7 space-y-3">
          {cited.map((r) => (
            <li
              key={r.key}
              id={`ref-${r.key}`}
              className="ref-font scroll-mt-28 rounded-sm text-[14px] leading-[1.7] text-[var(--ink-soft)]"
              style={{ paddingLeft: "1.8em", textIndent: "-1.8em" }}
            >
              {r.full}
            </li>
          ))}
        </ol>
      </section>

      {/* 版记 */}
      <footer className="mt-16 border-t border-[var(--rule)] pt-8">
        <div className="flex justify-center opacity-90">
          <Seal size={44} />
        </div>
        <div className="sans mt-4 text-center text-[11px] tracking-[0.32em] text-[var(--vermillion)]">
          {journal.name}
        </div>
        <div className="latin text-center text-[15px] italic text-[var(--ink-faint)]">
          {journal.nameEn}
        </div>
        <div className="sans mx-auto mt-5 max-w-[34em] space-y-2 text-[12px] leading-[1.9] tracking-[0.04em] text-[var(--ink-faint)]">
          <div>{colophon.format}</div>
          <div>{colophon.scope}</div>
        </div>
      </footer>
    </article>
  );
}
