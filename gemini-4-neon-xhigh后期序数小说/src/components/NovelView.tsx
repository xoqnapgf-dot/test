import React from 'react';
import { NOVEL_META, NOVEL_SECTIONS } from '../data/novel';

interface NovelViewProps {
  fontSizeClass: string;
  onOpenAppendix: () => void;
  highlightedParaId: string | null;
}

export const NovelView: React.FC<NovelViewProps> = ({
  fontSizeClass,
  onOpenAppendix,
  highlightedParaId,
}) => {
  return (
    <article className="mx-auto max-w-[44rem] px-5 sm:px-8 pt-8 sm:pt-14 pb-28">
      {/* Frontispiece Bookplate Header */}
      <header className="mb-12 sm:mb-16">
        <div className="mb-6 flex items-center justify-between text-[13px] tracking-[0.18em] text-[var(--ink-secondary)]">
          <span>{NOVEL_META.authorLine}</span>
          <span className="inline-flex items-center gap-1.5">
            <span className="inline-block w-2 h-2 bg-[var(--accent-seal)]" aria-hidden="true" />
            <span>六折全本</span>
          </span>
        </div>

        {/* Hero Bookplate */}
        <div className="overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] p-1.5 sm:p-2">
          <img
            src="./images/hero-stair.jpg"
            alt="雨雾石阶自湿冷拱门盘旋而上，天井对面矗立着高不可攀的黑青石壁"
            width={1536}
            height={1024}
            className="w-full h-auto block object-cover aspect-[3/2]"
          />
        </div>

        {/* Title Block crafted like a stitched folio title-page */}
        <div className="mt-8 sm:mt-10 border-b border-[var(--border-hairline)] pb-8 sm:pb-10">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h1 className="text-[36px] sm:text-[46px] font-bold tracking-[0.22em] leading-tight text-[var(--ink-primary)]">
                {NOVEL_META.title}
              </h1>
              <p className="mt-2.5 text-[15px] sm:text-[16px] tracking-[0.16em] text-[var(--ink-secondary)]">
                {NOVEL_META.subtitle}
              </p>
            </div>
            {/* Quiet carved stair-step rule motif */}
            <svg
              viewBox="0 0 88 28"
              className="w-[76px] h-[24px] text-[var(--ink-secondary)] opacity-60 shrink-0"
              aria-hidden="true"
            >
              <path
                d="M2 25 H22 V19 H42 V13 H62 V7 H86"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
              />
              <line x1="2" y1="25" x2="86" y2="25" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
            </svg>
          </div>
        </div>
      </header>

      {/* Six Sections — Pure Quiet Fiction */}
      <div className="space-y-16 sm:space-y-20">
        {NOVEL_SECTIONS.map((sec, secIndex) => (
          <section
            key={sec.id}
            id={sec.id}
            data-nav-section={sec.id}
            className="scroll-mt-16"
          >
            {/* Landing-Step Section Header */}
            <div className="mb-7 sm:mb-9">
              <div className="flex items-center gap-3 text-[13px] tracking-[0.2em] text-[var(--accent-seal)] font-bold">
                <span className="inline-flex items-center justify-center w-6 h-6 border border-[var(--accent-seal)]/60 text-[12px] leading-none">
                  {sec.numeral}
                </span>
                <span>第{sec.numeral}折</span>
                <span className="flex-1 h-px bg-[var(--border-hairline)]" aria-hidden="true" />
              </div>
              <h2 className="mt-3 text-[24px] sm:text-[28px] font-bold tracking-[0.1em] text-[var(--ink-primary)] leading-snug">
                {sec.title}
              </h2>
              <p className="mt-1 text-[14px] tracking-[0.08em] text-[var(--ink-secondary)]">
                {sec.subtitle}
              </p>
            </div>

            {/* Section Opening Editorial Plate (silent, no caption) */}
            {sec.plate && (
              <div className="my-8 sm:my-10 mx-auto max-w-[26rem] overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] p-1.5">
                <img
                  src={sec.plate.src}
                  alt={sec.plate.alt}
                  width={960}
                  height={1440}
                  className="w-full h-auto block object-cover aspect-[2/3]"
                />
              </div>
            )}

            {/* Paragraphs */}
            <div className={`space-y-5 sm:space-y-6 text-[var(--ink-primary)] leading-[1.98] ${fontSizeClass}`}>
              {sec.paragraphs.map((para) => {
                const isHighlighted = highlightedParaId === para.id;
                return (
                  <React.Fragment key={para.id}>
                    <p
                      id={para.id}
                      className={`indent-[2em] text-justify tracking-[0.02em] transition-colors duration-500 rounded-[2px] ${
                        isHighlighted
                          ? 'bg-[var(--accent-seal)]/10 px-2.5 py-1.5 -mx-2.5 border-l-2 border-[var(--accent-seal)]'
                          : ''
                      }`}
                    >
                      {para.text}
                    </p>
                    {para.afterPlate && (
                      <div className="my-9 sm:my-11 mx-auto max-w-[26rem] overflow-hidden rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] p-1.5">
                        <img
                          src={para.afterPlate.src}
                          alt={para.afterPlate.alt}
                          width={960}
                          height={1440}
                          className="w-full h-auto block object-cover aspect-[2/3]"
                        />
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>

            {/* Quiet stepped end-mark between sections */}
            {secIndex < NOVEL_SECTIONS.length - 1 && (
              <div className="mt-12 sm:mt-16 flex items-center justify-center gap-3 opacity-55" aria-hidden="true">
                <span className="w-10 h-px bg-[var(--border-strong)]" />
                <span className="w-1.5 h-1.5 rotate-45 border border-[var(--ink-secondary)]" />
                <span className="w-10 h-px bg-[var(--border-strong)]" />
              </div>
            )}
          </section>
        ))}
      </div>

      {/* Colophon & Quiet Gate to Appendix */}
      <footer className="mt-16 sm:mt-20 border-t border-[var(--border-hairline)] pt-10">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 rounded-[2px] border border-[var(--border-hairline)] bg-[var(--paper-card)] px-5 py-6 sm:px-7">
          <div>
            <div className="text-[13px] tracking-[0.18em] text-[var(--ink-secondary)]">
              正文终 · 另有别册
            </div>
            <p className="mt-1.5 text-[15px] leading-relaxed text-[var(--ink-primary)]">
              正文之外另立一册附录，收有逐折对照、图解与详表，阅毕可自行翻开。
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenAppendix}
            className="shrink-0 min-h-[44px] px-5 py-2.5 text-[14px] font-bold tracking-[0.1em] rounded-[2px] border border-[var(--ink-primary)] bg-[var(--ink-primary)] text-[#F6F3EC] hover:bg-[var(--accent-wall)] hover:border-[var(--accent-wall)] transition-colors cursor-pointer"
          >
            翻开附录 →
          </button>
        </div>
      </footer>
    </article>
  );
};
