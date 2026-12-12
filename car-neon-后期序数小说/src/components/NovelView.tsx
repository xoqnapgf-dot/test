import React from 'react';
import { NOVEL_CHAPTERS, NOVEL_META } from '../data/novel';

interface NovelViewProps {
  highlightedParagraph: string | null;
  canReturnToAppendix: boolean;
  onReturnToAppendix: () => void;
  onOpenAppendix: () => void;
}

/** Blank dull cinnabar wax seal emblem (strictly zero text or engraving). */
const BlankWaxSeal: React.FC<{ size?: number }> = ({ size = 28 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 36 36"
    fill="none"
    aria-hidden="true"
    className="wax-seal-svg"
  >
    <circle cx="18" cy="18" r="15.5" fill="var(--seal-color)" opacity="0.92" />
    <circle
      cx="18"
      cy="18"
      r="12"
      stroke="var(--seal-rim)"
      strokeWidth="0.9"
      opacity="0.45"
    />
    <ellipse
      cx="13.5"
      cy="12.5"
      rx="4.5"
      ry="2.5"
      transform="rotate(-28 13.5 12.5)"
      fill="#ffffff"
      opacity="0.14"
    />
  </svg>
);

export const NovelView: React.FC<NovelViewProps> = ({
  highlightedParagraph,
  canReturnToAppendix,
  onReturnToAppendix,
  onOpenAppendix,
}) => {
  return (
    <article className="novel-shell" id="novel-top">
      {/* Return banner only shown right after jumping back from an appendix concordance card */}
      {canReturnToAppendix && (
        <div className="jump-return-bar" role="status">
          <span>已定位至对应正文段落</span>
          <button
            type="button"
            onClick={onReturnToAppendix}
            className="jump-return-btn"
          >
            返回附录原处 ↩
          </button>
        </div>
      )}

      {/* Title folio / front cover */}
      <header className="novel-cover">
        <div className="novel-cover-top">
          <div className="novel-title-group">
            <span className="novel-kicker">{NOVEL_META.subtitle}</span>
            <h1 className="novel-title">{NOVEL_META.title}</h1>
          </div>
          <div className="novel-seal-col">
            <BlankWaxSeal size={34} />
            <span className="novel-colophon">{NOVEL_META.colophon}</span>
          </div>
        </div>

        <div className="novel-cover-frame">
          <img
            src={NOVEL_META.coverImage}
            alt={NOVEL_META.coverAlt}
            className="novel-cover-img"
            width={1376}
            height={768}
            decoding="async"
          />
        </div>

        <div className="novel-cover-actions">
          <a href="#ch-1" className="cover-read-link">
            启卷阅读 ↓
          </a>
          <button
            type="button"
            onClick={onOpenAppendix}
            className="cover-appendix-link"
          >
            后卷 · 附录
          </button>
        </div>
      </header>

      {/* Seven quiet chapters */}
      <div className="novel-body">
        {NOVEL_CHAPTERS.map((chapter) => (
          <section
            key={chapter.id}
            id={chapter.id}
            className="novel-chapter"
            aria-labelledby={`${chapter.id}-heading`}
          >
            {/* Cyan-indigo cloth fold divider rule */}
            <div className="fold-rule" aria-hidden="true">
              <span className="fold-rule-layers" />
              <span className="fold-rule-notch" />
            </div>

            <header className="chapter-head">
              <span className="chapter-numeral">第{chapter.numeral}节</span>
              <h2 id={`${chapter.id}-heading`} className="chapter-title">
                {chapter.title}
              </h2>
              <p className="chapter-subtitle">{chapter.subtitle}</p>
            </header>

            {chapter.image && (
              <div className="chapter-plate">
                <img
                  src={chapter.image.src}
                  alt={chapter.image.alt}
                  className="chapter-plate-img"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            )}

            <div className="chapter-prose">
              {chapter.paragraphs.map((p) => {
                const isHl = highlightedParagraph === p.id;
                return (
                  <React.Fragment key={p.id}>
                    {p.sceneBreak && (
                      <div className="scene-break" aria-hidden="true">
                        <span />
                        <span />
                        <span />
                      </div>
                    )}
                    {p.isSlip ? (
                      <blockquote
                        id={p.id}
                        className={`novel-slip ${isHl ? 'is-highlighted' : ''}`}
                      >
                        <p>{p.text}</p>
                      </blockquote>
                    ) : (
                      <p
                        id={p.id}
                        className={`novel-p ${isHl ? 'is-highlighted' : ''}`}
                      >
                        {p.text}
                      </p>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Back flyleaf divider leading cleanly to Appendix */}
      <footer className="novel-end">
        <div className="end-fold-band" aria-hidden="true" />
        <BlankWaxSeal size={28} />
        <p className="end-mark">正卷终</p>
        <p className="end-whisper">青布隔页之后，另附校勘与图解。</p>
        <div className="end-actions">
          <button
            type="button"
            onClick={onOpenAppendix}
            className="volume-switch-btn is-primary"
          >
            翻开后卷 · 附录 →
          </button>
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, left: 0, behavior: 'auto' })}
            className="volume-switch-btn"
          >
            往回磕回封面 ↑
          </button>
        </div>
      </footer>
    </article>
  );
};
