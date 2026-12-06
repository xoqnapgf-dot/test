import React from 'react';
import {
  Play,
  Pause,
  Maximize2,
  Bookmark,
  Radio,
  ShieldAlert,
  Terminal,
  FileText,
  Crosshair,
  Ticket,
} from 'lucide-react';
import { CHAPTERS, type BeatPresetId, type Chapter, type NovelBlock } from '../data/novel';
import { RichText } from './RichText';

interface ChapterReaderProps {
  fontSize: 'sm' | 'md' | 'lg';
  showNotes: boolean;
  isPlaying: boolean;
  activePreset: BeatPresetId;
  audioStep: number;
  onPlayPreset: (preset: BeatPresetId) => void;
  onStopAudio: () => void;
  onOpenLightbox: (img: { src: string; alt: string; plateNo: string; caption: string }) => void;
}

const QrStubGraphic: React.FC = () => (
  <svg width="64" height="64" viewBox="0 0 21 21" aria-hidden="true" className="shrink-0">
    <rect width="21" height="21" fill="#F6EEDB" />
    {/* Finder squares */}
    <path
      d="M1 1h7v7H1V1zm1 1v5h5V2H2zm1 1h3v3H3V3zm10-2h7v7h-7V1zm1 1v5h5V2h-5zm1 1h3v3h-3V3zM1 13h7v7H1v-7zm1 1v5h5v-5H2zm1 1h3v3H3v-3z"
      fill="#171411"
    />
    {/* Stylized data dots */}
    <path
      d="M9 1h2v2H9V1zm1 3h2v1h-2V4zM9 6h1v2H9V6zm2 1h1v2h-1V7zM1 9h2v1H1V9zm3 0h3v1H4V9zm4 0h2v2H8V9zm3 0h2v1h-2V9zm3 0h2v2h-2V9zm4 0h2v1h-2V9zM9 12h1v3H9v-3zm2 0h2v1h-2v-1zm3 0h2v2h-2v-2zm3 1h3v1h-3v-1zm-6 2h2v2h-2v-2zm3 1h1v4h-1v-4zm2 0h2v2h-2v-2zm3 0h1v2h-1v-2zM9 17h2v3H9v-3zm3 1h1v2h-1v-2zm4 1h4v1h-4v-1z"
      fill="#171411"
    />
  </svg>
);

const InterceptCard: React.FC<{ block: Extract<NovelBlock, { type: 'intercept' }> }> = ({
  block,
}) => {
  if (block.variant === 'cctv') {
    return (
      <figure
        className="my-8 sm:my-10 p-5 sm:p-6 border-2 relative overflow-hidden"
        style={{
          backgroundColor: '#0E1511',
          borderColor: '#2F7E5A',
          color: '#BFEBD4',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#2F7E5A]/50">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4 text-[#47C98B]" />
            <span className="font-mono-code text-xs sm:text-sm font-bold tracking-wider text-[#E6F8EE]">
              {block.heading}
            </span>
          </div>
          <span className="font-mono-code text-xs px-2 py-0.5 bg-[#B5261E] text-[#FAF4E8] font-bold tracking-widest">
            ● {block.stamp}
          </span>
        </div>
        <div className="font-mono-code text-xs text-[#79B89A] mb-3 tracking-wide">{block.meta}</div>
        <div className="space-y-1.5 font-mono-code text-xs sm:text-sm leading-relaxed">
          {block.body.map((line, idx) => (
            <p
              key={idx}
              className={line.includes('ERR_') ? 'text-[#F07167] font-bold' : 'text-[#CDEFD9]'}
            >
              {line}
            </p>
          ))}
        </div>
        {block.footer && (
          <div className="mt-4 pt-2.5 border-t border-[#2F7E5A]/40 font-mono-code text-xs text-[#79B89A] flex justify-between">
            <span>{block.footer}</span>
            <span>REC 00:00:00</span>
          </div>
        )}
      </figure>
    );
  }

  if (block.variant === 'qr-stub') {
    return (
      <figure
        className="my-8 sm:my-10 p-5 sm:p-6 stub-perforation border-l-4 border-r-4 relative"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderLeftColor: 'var(--vermilion)',
          borderRightColor: 'var(--rule-strong)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <Ticket className="w-4 h-4 shrink-0" style={{ color: 'var(--vermilion)' }} />
              <span className="font-serif-display text-sm sm:text-base" style={{ color: 'var(--ink-primary)' }}>
                {block.heading}
              </span>
              <span className="seal-chop text-xs">{block.stamp}</span>
            </div>
            <div className="font-mono-code text-xs mb-3" style={{ color: 'var(--ink-muted)' }}>
              {block.meta}
            </div>
            <div className="space-y-1 text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
              {block.body.map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
          <div className="flex sm:flex-col items-center gap-2 sm:pl-5 sm:border-l border-dashed" style={{ borderColor: 'var(--rule-soft)' }}>
            <div className="p-1.5 border bg-[#F6EEDB]" style={{ borderColor: '#171411' }}>
              <QrStubGraphic />
            </div>
            <span className="font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
              油纸防伪码
            </span>
          </div>
        </div>
        {block.footer && (
          <div
            className="mt-4 pt-2.5 border-t border-dashed font-mono-code text-xs"
            style={{ borderColor: 'var(--rule-soft)', color: 'var(--ink-muted)' }}
          >
            {block.footer}
          </div>
        )}
      </figure>
    );
  }

  if (block.variant === 'bbs-post') {
    return (
      <figure
        className="my-8 sm:my-10 border-2 p-5 sm:p-6"
        style={{
          backgroundColor: 'var(--bg-elevated)',
          borderColor: 'var(--vermilion)',
          boxShadow: 'var(--shadow-card)',
        }}
      >
        <div
          className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b"
          style={{ borderColor: 'var(--rule-soft)' }}
        >
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 shrink-0" style={{ color: 'var(--vermilion)' }} />
            <span className="font-mono-code text-xs sm:text-sm font-bold" style={{ color: 'var(--ink-primary)' }}>
              {block.heading}
            </span>
          </div>
          <span className="seal-chop text-xs">{block.stamp}</span>
        </div>
        <div className="font-mono-code text-xs mb-3" style={{ color: 'var(--ink-muted)' }}>
          {block.meta}
        </div>
        <div className="space-y-2 text-sm leading-relaxed" style={{ color: 'var(--ink-primary)' }}>
          {block.body.map((line, i) => (
            <p key={i} className={i === 0 ? 'font-serif-display text-base' : ''}>
              {line.split('[涂黑]').map((seg, si, arr) => (
                <React.Fragment key={si}>
                  {seg}
                  {si < arr.length - 1 && (
                    <span
                      className="inline-block px-2 mx-0.5 text-xs font-mono-code align-baseline select-none"
                      style={{ backgroundColor: 'var(--ink-primary)', color: 'var(--ink-primary)' }}
                      title="已依督军署要求涂黑"
                    >
                      ■■■
                    </span>
                  )}
                </React.Fragment>
              ))}
            </p>
          ))}
        </div>
        {block.footer && (
          <div
            className="mt-4 pt-2.5 border-t font-mono-code text-xs font-bold"
            style={{ borderColor: 'var(--rule-soft)', color: 'var(--vermilion)' }}
          >
            {block.footer}
          </div>
        )}
      </figure>
    );
  }

  if (block.variant === 'tactical') {
    return (
      <figure
        className="my-8 sm:my-10 border-2 p-5 sm:p-6"
        style={{
          backgroundColor: '#161B21',
          borderColor: '#5B7C99',
          color: '#E7EEF4',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-[#5B7C99]/50">
          <div className="flex items-center gap-2">
            <Crosshair className="w-4 h-4 text-[#E6B93D]" />
            <span className="font-serif-display text-sm sm:text-base text-[#F7F1E2]">
              {block.heading}
            </span>
          </div>
          <span className="font-mono-code text-xs px-2 py-0.5 border border-[#E6B93D] text-[#E6B93D] font-bold">
            {block.stamp}
          </span>
        </div>
        <div className="font-mono-code text-xs text-[#9BB4C9] mb-3">{block.meta}</div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {block.body.map((line, i) => {
            const parts = line.split('：');
            return (
              <div
                key={i}
                className="p-3 border border-[#5B7C99]/40 bg-[#0F1318]/80 text-xs sm:text-sm leading-relaxed"
              >
                <div className="font-mono-code text-xs font-bold text-[#E6B93D] mb-1">
                  {parts[0]}
                </div>
                <div className="text-[#E0E8EF]">{parts.slice(1).join('：')}</div>
              </div>
            );
          })}
        </div>
        {block.footer && (
          <div className="mt-3 pt-2.5 border-t border-[#5B7C99]/35 text-xs text-[#9BB4C9]">
            {block.footer}
          </div>
        )}
      </figure>
    );
  }

  // Telegraph & Program variants
  const isProgram = block.variant === 'program';
  return (
    <figure
      className="my-8 sm:my-10 broadsheet-double-border p-5 sm:p-7"
      style={{
        backgroundColor: 'var(--bg-surface)',
        boxShadow: 'var(--shadow-card)',
      }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b" style={{ borderColor: 'var(--rule-strong)' }}>
        <div className="flex items-center gap-2">
          {isProgram ? (
            <Radio className="w-4 h-4" style={{ color: 'var(--vermilion)' }} />
          ) : (
            <FileText className="w-4 h-4" style={{ color: 'var(--brass)' }} />
          )}
          <span className="font-serif-display text-base sm:text-lg" style={{ color: 'var(--ink-primary)' }}>
            {block.heading}
          </span>
        </div>
        <span className="seal-chop text-xs">{block.stamp}</span>
      </div>
      <div className="font-mono-code text-xs mb-3 tracking-wider" style={{ color: 'var(--ink-muted)' }}>
        {block.meta}
      </div>
      <div className={`space-y-2 text-sm leading-relaxed ${isProgram ? 'font-serif-display' : ''}`} style={{ color: 'var(--ink-primary)' }}>
        {block.body.map((line, i) => (
          <p
            key={i}
            className={isProgram ? 'py-1.5 border-b border-dashed last:border-b-0' : ''}
            style={isProgram ? { borderColor: 'var(--rule-soft)' } : undefined}
          >
            {line}
          </p>
        ))}
      </div>
      {block.footer && (
        <div className="mt-3 pt-2.5 border-t text-xs" style={{ borderColor: 'var(--rule-soft)', color: 'var(--ink-muted)' }}>
          {block.footer}
        </div>
      )}
    </figure>
  );
};

const ChapterOpener: React.FC<{
  chapter: Chapter;
  isCurrentBeatPlaying: boolean;
  onToggleBeat: () => void;
  onOpenLightbox: ChapterReaderProps['onOpenLightbox'];
}> = ({ chapter, isCurrentBeatPlaying, onToggleBeat, onOpenLightbox }) => {
  const isSplitLayout = chapter.index % 2 === 0;

  return (
    <div className="max-w-[1220px] mx-auto px-4 sm:px-6 lg:px-10 pt-10 sm:pt-14 pb-6">
      {/* Top double rule with track code */}
      <div
        className="broadsheet-rule-top pt-3.5 pb-4 flex flex-wrap items-center justify-between gap-2 text-xs"
      >
        <div className="flex flex-wrap items-center gap-3">
          <span
            className="font-mono-code font-bold tracking-[0.2em] uppercase px-2 py-0.5 text-[#FAF4E8]"
            style={{ backgroundColor: chapter.accent }}
          >
            {chapter.folioCode}
          </span>
          <span className="font-mono-code" style={{ color: 'var(--ink-secondary)' }}>
            {chapter.timeframe}
          </span>
          <span className="hidden md:inline" style={{ color: 'var(--ink-muted)' }}>
            · {chapter.location}
          </span>
        </div>

        <button
          type="button"
          onClick={onToggleBeat}
          className="inline-flex items-center gap-1.5 px-3 py-1 border text-xs font-bold transition-colors"
          style={{
            borderColor: isCurrentBeatPlaying ? chapter.accent : 'var(--rule-strong)',
            backgroundColor: isCurrentBeatPlaying ? chapter.accent : 'var(--bg-surface)',
            color: isCurrentBeatPlaying ? '#FAF4E8' : 'var(--ink-primary)',
          }}
        >
          {isCurrentBeatPlaying ? (
            <>
              <Pause className="w-3.5 h-3.5" />
              <span>暂停 · {chapter.beatLabel}</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5" />
              <span>伴奏 · {chapter.beatLabel}</span>
            </>
          )}
        </button>
      </div>

      {isSplitLayout ? (
        /* Even chapters: asymmetrical editorial split masthead + wide plate */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-end mt-2">
          <div className="lg:col-span-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-baseline gap-3">
                <span
                  className="font-serif-display text-6xl sm:text-7xl leading-none"
                  style={{ color: chapter.accent }}
                >
                  {chapter.numeral}
                </span>
                <span className="text-xs font-mono-code tracking-widest uppercase" style={{ color: 'var(--ink-muted)' }}>
                  第{chapter.numeral}回 / 共伍回
                </span>
              </div>
              <h2
                className="mt-3 font-serif-display leading-[1.2] tracking-wide"
                style={{
                  fontSize: 'clamp(1.6rem, 2.65vw, 2.25rem)',
                  color: 'var(--ink-primary)',
                  textWrap: 'balance',
                }}
              >
                {chapter.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                {chapter.subtitle}
              </p>
            </div>
            <blockquote
              className="pl-4 border-l-3 text-sm sm:text-base italic leading-relaxed py-1"
              style={{ borderColor: chapter.accent, color: 'var(--ink-secondary)' }}
            >
              “{chapter.epigraph}”
            </blockquote>
            <div className="text-xs" style={{ color: 'var(--ink-muted)' }}>
              {chapter.remakeMapping}
            </div>
          </div>

          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() =>
                onOpenLightbox({
                  src: chapter.heroImage,
                  alt: chapter.heroAlt,
                  plateNo: chapter.heroPlateNo,
                  caption: `${chapter.title} — ${chapter.location}`,
                })
              }
              className="group relative block w-full text-left border-2 overflow-hidden bg-[#12100E]"
              style={{ borderColor: 'var(--rule-strong)' }}
              aria-label={`放大查看${chapter.heroPlateNo}`}
            >
              <img
                src={chapter.heroImage}
                alt={chapter.heroAlt}
                loading={chapter.index === 1 ? 'eager' : 'lazy'}
                className="w-full aspect-video object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              />
              <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-code bg-[#12100E]/82 text-[#F2EBD9] border border-[#F2EBD9]/30">
                <Maximize2 className="w-3 h-3" />
                <span>放大</span>
              </span>
            </button>
            <div className="mt-2 flex items-center justify-between text-xs" style={{ color: 'var(--ink-muted)' }}>
              <span className="font-mono-code font-bold">{chapter.heroPlateNo}</span>
              <span className="truncate ml-3">{chapter.location}</span>
            </div>
          </div>
        </div>
      ) : (
        /* Odd chapters: monumental full-width centered broadsheet header + wide plate */
        <div className="mt-2">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-5">
            <div className="flex items-start sm:items-baseline gap-4">
              <span
                className="font-serif-display text-6xl sm:text-7xl lg:text-8xl leading-[0.88] shrink-0"
                style={{ color: chapter.accent }}
              >
                {chapter.numeral}
              </span>
              <div>
                <h2
                  className="font-serif-display leading-[1.14] tracking-wide"
                  style={{
                    fontSize: 'clamp(1.9rem, 4.1vw, 3.2rem)',
                    color: 'var(--ink-primary)',
                  }}
                >
                  {chapter.title}
                </h2>
                <p className="mt-1.5 text-sm sm:text-base" style={{ color: 'var(--ink-secondary)' }}>
                  {chapter.subtitle}
                </p>
              </div>
            </div>
            <div className="md:max-w-xs md:text-right">
              <p className="text-sm italic leading-relaxed" style={{ color: 'var(--ink-secondary)' }}>
                “{chapter.epigraph}”
              </p>
              <p className="mt-1 text-xs" style={{ color: 'var(--ink-muted)' }}>
                {chapter.remakeMapping}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              onOpenLightbox({
                src: chapter.heroImage,
                alt: chapter.heroAlt,
                plateNo: chapter.heroPlateNo,
                caption: `${chapter.title} — ${chapter.location}`,
              })
            }
            className="group relative block w-full text-left border-2 overflow-hidden bg-[#12100E]"
            style={{ borderColor: 'var(--rule-strong)' }}
            aria-label={`放大查看${chapter.heroPlateNo}`}
          >
            <img
              src={chapter.heroImage}
              alt={chapter.heroAlt}
              loading={chapter.index === 1 ? 'eager' : 'lazy'}
              className="w-full aspect-video max-h-[560px] object-cover transition-transform duration-500 group-hover:scale-[1.015]"
            />
            <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-mono-code bg-[#12100E]/82 text-[#F2EBD9] border border-[#F2EBD9]/30">
              <Maximize2 className="w-3.5 h-3.5" />
              <span>查看大图</span>
            </span>
          </button>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--ink-muted)' }}>
            <span className="font-mono-code font-bold">{chapter.heroPlateNo}</span>
            <span>{chapter.location}</span>
          </div>
        </div>
      )}
    </div>
  );
};

export const ChapterReader: React.FC<ChapterReaderProps> = ({
  fontSize,
  showNotes,
  isPlaying,
  activePreset,
  audioStep,
  onPlayPreset,
  onStopAudio,
  onOpenLightbox,
}) => {
  const proseClass =
    fontSize === 'sm' ? 'prose-size-sm' : fontSize === 'lg' ? 'prose-size-lg' : 'prose-size-md';

  return (
    <main id="novel-body" className="relative w-full">
      {CHAPTERS.map((chapter) => {
        const isChapterBeatActive = isPlaying && activePreset === chapter.beatPreset;

        return (
          <article
            key={chapter.id}
            id={chapter.id}
            className="scroll-mt-14 pb-12 sm:pb-16"
            aria-labelledby={`${chapter.id}-heading`}
          >
            <span id={`${chapter.id}-heading`} className="sr-only">
              第{chapter.numeral}回 {chapter.title}
            </span>

            <ChapterOpener
              chapter={chapter}
              isCurrentBeatPlaying={isChapterBeatActive}
              onToggleBeat={() =>
                isChapterBeatActive ? onStopAudio() : onPlayPreset(chapter.beatPreset)
              }
              onOpenLightbox={onOpenLightbox}
            />

            {/* Main Narrative Column — zero lopsided empty columns, clean intentional margins */}
            <div className="max-w-[740px] mx-auto px-5 sm:px-8 pt-4 sm:pt-6 relative">
              {chapter.blocks.map((block, bIdx) => {
                if (block.type === 'paragraph') {
                  const useDropCap =
                    Boolean(block.dropCap) &&
                    block.text.length >= 42 &&
                    /^[\u4e00-\u9fff]/.test(block.text);
                  return (
                    <div key={bIdx} className="relative my-5 sm:my-6">
                      <p
                        className={`font-serif-body text-justify tracking-[0.015em] ${proseClass} ${
                          useDropCap ? 'drop-cap-paragraph' : ''
                        }`}
                        style={{ color: 'var(--ink-primary)' }}
                      >
                        <RichText text={block.text} />
                      </p>

                      {block.note && showNotes && (
                        <aside
                          className="mt-2.5 xl:mt-0 xl:absolute xl:top-0 xl:left-full xl:ml-8 xl:w-[232px] p-3 border-l-2 text-xs leading-[1.7]"
                          style={{
                            borderColor: 'var(--vermilion)',
                            backgroundColor: 'var(--bg-surface)',
                            color: 'var(--ink-secondary)',
                          }}
                        >
                          <div
                            className="flex items-center gap-1 font-bold mb-1"
                            style={{ color: 'var(--vermilion)' }}
                          >
                            <Bookmark className="w-3 h-3 shrink-0" />
                            <span>{block.note.label}</span>
                          </div>
                          <p>{block.note.body}</p>
                        </aside>
                      )}
                    </div>
                  );
                }

                if (block.type === 'scene-break') {
                  return (
                    <div
                      key={bIdx}
                      className="my-10 sm:my-12 flex items-center gap-3 sm:gap-4"
                      role="separator"
                    >
                      <span
                        className="h-px flex-1"
                        style={{ backgroundColor: 'var(--rule-strong)' }}
                      />
                      <span
                        className="font-mono-code text-xs sm:text-sm font-bold tracking-[0.14em] px-3 py-1 border shrink-0"
                        style={{
                          borderColor: chapter.accent,
                          color: chapter.accent,
                          backgroundColor: 'var(--bg-surface)',
                        }}
                      >
                        {block.label}
                      </span>
                      <span
                        className="h-px flex-1"
                        style={{ backgroundColor: 'var(--rule-strong)' }}
                      />
                    </div>
                  );
                }

                if (block.type === 'plate') {
                  return (
                    <figure
                      key={bIdx}
                      className="my-10 sm:my-12 sm:-mx-8 lg:-mx-20"
                    >
                      <button
                        type="button"
                        onClick={() =>
                          onOpenLightbox({
                            src: block.src,
                            alt: block.alt,
                            plateNo: block.plateNo,
                            caption: block.caption,
                          })
                        }
                        className="group relative block w-full text-left border-2 overflow-hidden bg-[#12100E]"
                        style={{ borderColor: 'var(--rule-strong)' }}
                        aria-label={`放大查看${block.plateNo}`}
                      >
                        <img
                          src={block.src}
                          alt={block.alt}
                          loading="lazy"
                          className={`w-full object-cover transition-transform duration-500 group-hover:scale-[1.015] ${
                            block.aspect === 'fourThree' ? 'aspect-[4/3]' : 'aspect-video'
                          }`}
                        />
                        <span className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1 text-xs font-mono-code bg-[#12100E]/82 text-[#F2EBD9] border border-[#F2EBD9]/30">
                          <Maximize2 className="w-3 h-3" />
                          <span>放大</span>
                        </span>
                      </button>
                      <figcaption
                        className="mt-2 px-1 flex flex-wrap items-center justify-between gap-2 text-xs"
                        style={{ color: 'var(--ink-muted)' }}
                      >
                        <span className="font-mono-code font-bold">{block.plateNo}</span>
                        <span>{block.caption}</span>
                      </figcaption>
                    </figure>
                  );
                }

                if (block.type === 'intercept') {
                  return <InterceptCard key={bIdx} block={block} />;
                }

                if (block.type === 'verse') {
                  const isVerseActive = isPlaying && activePreset === block.preset;
                  return (
                    <figure
                      key={bIdx}
                      className="my-9 sm:my-11 sm:-mx-5 p-6 sm:p-8 border-l-4 vinyl-groove-bg relative overflow-hidden"
                      style={{
                        backgroundColor: 'var(--bg-inset)',
                        borderLeftColor: chapter.accent,
                        borderTop: '1px solid rgba(242,235,217,0.18)',
                        borderRight: '1px solid rgba(242,235,217,0.18)',
                        borderBottom: '1px solid rgba(242,235,217,0.18)',
                        color: 'var(--ink-on-dark)',
                      }}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 mb-5 border-b border-[#F2EBD9]/18">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="font-mono-code text-xs px-2 py-0.5 bg-[#E6B93D] text-[#141210] font-bold tracking-wider">
                              {block.tag}
                            </span>
                            <span className="font-mono-code text-xs text-[#C9BDA6]">
                              {block.bpm} BPM
                            </span>
                          </div>
                          <div className="font-serif-display text-lg sm:text-xl text-[#FAF4E8]">
                            {block.title}
                          </div>
                          <div className="text-xs text-[#C9BDA6] mt-0.5">
                            执麦：{block.speaker}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            isVerseActive ? onStopAudio() : onPlayPreset(block.preset)
                          }
                          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-bold tracking-wider border transition-colors shrink-0"
                          style={{
                            borderColor: isVerseActive ? '#E6B93D' : 'rgba(242,235,217,0.35)',
                            backgroundColor: isVerseActive ? '#E6B93D' : 'rgba(242,235,217,0.08)',
                            color: isVerseActive ? '#141210' : '#F2EBD9',
                          }}
                        >
                          {isVerseActive ? (
                            <>
                              <Pause className="w-3.5 h-3.5" />
                              <span>暂停鼓点</span>
                            </>
                          ) : (
                            <>
                              <Play className="w-3.5 h-3.5" />
                              <span>开麦配乐</span>
                            </>
                          )}
                        </button>
                      </div>

                      <div className="space-y-2.5 sm:space-y-3">
                        {block.lines.map((line, lIdx) => {
                          const highlight =
                            isVerseActive && audioStep % block.lines.length === lIdx;
                          return (
                            <p
                              key={lIdx}
                              className="text-base sm:text-lg leading-[1.78] pl-3 border-l-2 transition-colors"
                              style={{
                                borderColor: highlight ? '#E6B93D' : 'rgba(242,235,217,0.16)',
                                color: highlight ? '#F6D778' : '#F2EBD9',
                              }}
                            >
                              {line}
                            </p>
                          );
                        })}
                      </div>

                      {block.footnote && (
                        <p className="mt-5 pt-3 border-t border-[#F2EBD9]/14 text-xs text-[#B8AC95]">
                          {block.footnote}
                        </p>
                      )}
                    </figure>
                  );
                }

                return null;
              })}

              {/* End-of-chapter broadsheet colophon mark */}
              <div className="mt-12 pt-5 border-t flex items-center justify-between text-xs" style={{ borderColor: 'var(--rule-soft)', color: 'var(--ink-muted)' }}>
                <span className="font-mono-code">
                  — END OF TRACK 0{chapter.index} —
                </span>
                <span className="seal-chop text-xs" style={{ borderColor: chapter.accent, color: chapter.accent }}>
                  第{chapter.numeral}回 毕
                </span>
              </div>
            </div>
          </article>
        );
      })}
    </main>
  );
};
