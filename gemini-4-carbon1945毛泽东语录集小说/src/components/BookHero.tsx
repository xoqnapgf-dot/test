import React from "react";
import { BookOpen, ScrollText, GitBranch } from "lucide-react";
import { KeroseneCanvas } from "./KeroseneCanvas";
import { TOTAL_NOVEL_CHARS, NOVEL_CHAPTERS } from "../data/chapters";

interface BookHeroProps {
  savedChapterIndex: number;
  onStartReading: () => void;
  onOpenCodex: () => void;
  onOpenWorldline: () => void;
}

export const BookHero: React.FC<BookHeroProps> = ({
  savedChapterIndex,
  onStartReading,
  onOpenCodex,
  onOpenWorldline,
}) => {
  const hasProgress = savedChapterIndex > 0;
  const savedChapter = NOVEL_CHAPTERS[savedChapterIndex] ?? NOVEL_CHAPTERS[0];

  return (
    <section className="relative w-full overflow-hidden bg-[#13100d] text-[#f4ede0]">
      {/* Full-bleed woodcut-and-gouache cover plate (strictly relative path) */}
      <div className="relative min-h-[540px] w-full sm:min-h-[600px] lg:min-h-[650px] flex items-end">
        <img
          src="./images/hero-liushudian.jpg"
          alt="一九四五年十一月延安柳树店石窑煤油灯下的竹纸秘本与红蓝铅笔"
          className="absolute inset-0 h-full w-full object-cover object-center select-none"
        />

        {/* Procedural kerosene-lamp atmospheric canvas */}
        <KeroseneCanvas />

        {/* Editorial gradient scrims for crisp readable typography without burying the art */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to top, rgba(16,13,10,0.95) 0%, rgba(16,13,10,0.72) 42%, rgba(16,13,10,0.24) 75%, rgba(16,13,10,0.38) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(to right, rgba(16,13,10,0.76) 0%, rgba(16,13,10,0.3) 55%, rgba(16,13,10,0.18) 100%)",
          }}
        />

        {/* Foreground literary title block */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 pb-12 pt-28 sm:px-8 sm:pb-16 lg:px-12">
          <div className="max-w-2xl">
            {/* Seal & archival line */}
            <div className="mb-4 flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center border border-[#d65b4c] bg-[#9f271e]/25 px-2.5 py-1 font-ui-sans text-[11px] font-semibold tracking-[0.18em] text-[#f39c91]">
                架空别史 · 中篇小说
              </span>
              <span className="font-ui-sans text-xs tracking-[0.14em] text-[#cbbca3]">
                一九四五延安柳树店 — 一九八四北京文津街
              </span>
            </div>

            {/* Book title */}
            <h1 className="font-serif-book text-5xl font-bold tracking-[0.12em] text-[#fbf6ec] sm:text-6xl lg:text-7xl drop-shadow-[0_2px_16px_rgba(0,0,0,0.6)]">
              墙与砖
            </h1>

            <p className="mt-3 font-serif-book text-lg tracking-[0.06em] text-[#e5d8c1] sm:text-xl">
              丙戌柳树店秘本与另一种时间
            </p>

            {/* Concise hook */}
            <p className="mt-5 max-w-xl font-serif-book text-[15px] leading-[1.9] text-[#cfc2ab] sm:text-[16px]">
              民国三十四年十一月十八日，延河初冰。刚从重庆归来养病的毛泽东，在旧书箱底摸到一册无头无尾、凡九十九条的竹纸铅印《语录集》。一支红蓝铅笔，一只长征铁皮箱，一场同一个未生之世隔空打了三十年的笔墨官司。
            </p>

            {/* Primary & secondary CTAs */}
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3.5">
              <button
                type="button"
                onClick={onStartReading}
                className="font-ui-sans inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm bg-[#a62b22] px-5 py-3 text-sm font-medium tracking-wider text-[#fbf6ec] shadow-lg transition-all hover:bg-[#bc342a]"
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>
                  {hasProgress
                    ? `续读 · ${savedChapter.numeral}`
                    : "展卷阅读 · 第一章"}
                </span>
              </button>

              <button
                type="button"
                onClick={onOpenCodex}
                className="font-ui-sans inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#d9ccb4]/35 bg-[#1d1813]/70 px-5 py-3 text-sm tracking-wide text-[#ebe0cc] backdrop-blur-xs transition-colors hover:border-[#d9ccb4]/70 hover:bg-[#2a221b]/80"
              >
                <ScrollText className="h-4 w-4 shrink-0 text-[#e28479]" />
                <span>秘本九十九条批注全录</span>
              </button>

              <button
                type="button"
                onClick={onOpenWorldline}
                className="font-ui-sans inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-sm border border-[#d9ccb4]/28 bg-[#1d1813]/40 px-4 py-3 text-sm tracking-wide text-[#d8cab3] transition-colors hover:border-[#d9ccb4]/65 hover:text-[#fbf6ec]"
              >
                <GitBranch className="h-4 w-4 shrink-0" />
                <span>世界线分岔谱</span>
              </button>
            </div>

            {/* Subtle bibliographic colophon line */}
            <div className="mt-7 flex flex-col gap-1.5 border-t border-[#e5d8c1]/15 pt-4 font-ui-sans text-xs text-[#b0a28c] sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-4">
              <span>小说正文全七章 · {TOTAL_NOVEL_CHARS.toLocaleString()} 字</span>
              <span className="hidden sm:inline opacity-50">·</span>
              <span>完整收录《语录集》原典 99 条（23,023 字）</span>
              <span className="hidden sm:inline opacity-50">·</span>
              <span>附毛氏红蓝铅笔及墨批 34 则</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
