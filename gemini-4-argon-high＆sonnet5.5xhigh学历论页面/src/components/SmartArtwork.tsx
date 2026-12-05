import React, { useEffect, useRef, useState } from 'react';
import { Maximize2, X } from 'lucide-react';
import { INLINE_IMAGES } from '../data/inlineImages';
import type { ArtPlate } from '../data/editorial';
import { prefersReducedMotion } from './ui';

/* ---------------- image with inline fallback, pointer light and slight tilt ---------------- */
const ArtImage: React.FC<{
  src: string;
  alt: string;
  ratio: [number, number];
  onOpen: () => void;
  tilt?: boolean;
  eager?: boolean;
}> = ({ src, alt, ratio, onOpen, tilt = true, eager = false }) => {
  const [cur, setCur] = useState(src);
  const frame = useRef<HTMLButtonElement | null>(null);

  useEffect(() => setCur(src), [src]);

  const onError = () => {
    const fallback = INLINE_IMAGES[src];
    if (fallback && cur !== fallback) setCur(fallback);
  };

  const onMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    const el = frame.current;
    if (!el || e.pointerType !== 'mouse' || prefersReducedMotion()) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`);
    el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    if (tilt) {
      el.style.setProperty('--rx', `${((0.5 - y) * 4).toFixed(2)}deg`);
      el.style.setProperty('--ry', `${((x - 0.5) * 5).toFixed(2)}deg`);
    }
  };
  const onLeave = () => {
    const el = frame.current;
    if (!el) return;
    ['--rx', '--ry'].forEach((k) => el.style.setProperty(k, '0deg'));
    el.style.setProperty('--mx', '50%');
    el.style.setProperty('--my', '40%');
  };

  return (
    <button
      ref={frame}
      type="button"
      onClick={onOpen}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      aria-label={`放大查看：${alt}`}
      className="art-frame group"
      style={{ aspectRatio: `${ratio[0]} / ${ratio[1]}` }}
    >
      <img
        src={cur}
        onError={onError}
        alt={alt}
        width={ratio[0]}
        height={ratio[1]}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover transition-transform duration-[900ms] ease-out group-hover:scale-[1.035]"
      />
      <span className="art-vignette" aria-hidden="true" />
      <span className="art-spot" aria-hidden="true" />
      <span className="art-zoom" aria-hidden="true">
        <Maximize2 className="h-3.5 w-3.5" />
      </span>
    </button>
  );
};

/* ---------------- lightbox ---------------- */
const Lightbox: React.FC<{ src: string; alt: string; caption?: string; onClose: () => void }> = ({ src, alt, caption, onClose }) => {
  const [cur, setCur] = useState(src);
  const closeRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={alt} onClick={onClose}>
      <div className="lightbox-card" onClick={(e) => e.stopPropagation()}>
        <button ref={closeRef} type="button" onClick={onClose} className="lightbox-close" aria-label="关闭（Esc）">
          <X className="h-4 w-4" />
        </button>
        <img
          src={cur}
          alt={alt}
          onError={() => {
            const fb = INLINE_IMAGES[src];
            if (fb && cur !== fb) setCur(fb);
          }}
          className="max-h-[78vh] w-auto max-w-full rounded-lg object-contain"
        />
        {caption && <p className="mt-3 max-w-3xl text-center text-[0.9rem] leading-relaxed text-[#e9e1d2]">{caption}</p>}
      </div>
    </div>
  );
};

/* ---------------- chapter plate: image + caption + legend ---------------- */
export const SmartArtwork: React.FC<{ art: ArtPlate }> = ({ art }) => {
  const [open, setOpen] = useState(false);
  const tall = art.orient === 'tall';

  const legend = (
    <ol className="mt-4 grid gap-2.5 text-[0.86em] leading-relaxed sm:grid-cols-2 md:grid-cols-1 lg:grid-cols-1">
      {art.legend.map((l, i) => (
        <li key={l.k} className="flex items-start gap-2.5">
          <span className="legend-num">{i + 1}</span>
          <span className="min-w-0">
            <b className="text-[var(--text-primary)]">{l.k}</b>
            <span className="text-[var(--text-secondary)]"> — {l.v}</span>
          </span>
        </li>
      ))}
    </ol>
  );

  return (
    <figure className="plate">
      <div className="mb-3 flex items-center justify-between gap-2">
        <span className="kicker">{art.plate}</span>
        <span className="text-[0.72em] text-[var(--text-muted)]">AI 生成插图 · 点击放大</span>
      </div>

      {tall ? (
        <div className="grid gap-5 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)] md:items-center">
          <div className="mx-auto w-full max-w-[19rem] md:max-w-none">
            <ArtImage src={art.src} alt={art.alt} ratio={art.ratio} onOpen={() => setOpen(true)} />
          </div>
          <figcaption className="min-w-0">
            <p className="font-serif text-[1.08em] font-semibold leading-relaxed text-[var(--text-primary)]">{art.caption}</p>
            <div className="kicker mt-4">图例</div>
            {legend}
          </figcaption>
        </div>
      ) : (
        <>
          <ArtImage src={art.src} alt={art.alt} ratio={art.ratio} onOpen={() => setOpen(true)} />
          <figcaption className="mt-4">
            <p className="font-serif text-[1.05em] font-semibold leading-relaxed text-[var(--text-primary)]">{art.caption}</p>
            <div className="kicker mt-3">图例</div>
            <ol className="mt-3 grid gap-x-5 gap-y-2.5 text-[0.86em] leading-relaxed" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 15rem), 1fr))' }}>
              {art.legend.map((l, i) => (
                <li key={l.k} className="flex items-start gap-2.5">
                  <span className="legend-num">{i + 1}</span>
                  <span className="min-w-0">
                    <b className="text-[var(--text-primary)]">{l.k}</b>
                    <span className="text-[var(--text-secondary)]"> — {l.v}</span>
                  </span>
                </li>
              ))}
            </ol>
          </figcaption>
        </>
      )}

      {open && <Lightbox src={art.src} alt={art.alt} caption={art.caption} onClose={() => setOpen(false)} />}
    </figure>
  );
};

/* ---------------- hero frontispiece ---------------- */
export const HeroArtwork: React.FC<{ src: string; ratio: [number, number]; caption: string }> = ({ src, ratio, caption }) => {
  const [open, setOpen] = useState(false);
  return (
    <figure className="plate !p-2.5 sm:!p-3">
      <ArtImage src={src} alt="卷首铜版画：高塔、星盘与迷宫" ratio={ratio} onOpen={() => setOpen(true)} eager />
      <figcaption className="mt-2.5 px-1 text-[0.8em] leading-relaxed text-[var(--text-secondary)]">{caption}</figcaption>
      {open && <Lightbox src={src} alt="卷首铜版画：高塔、星盘与迷宫" caption={caption} onClose={() => setOpen(false)} />}
    </figure>
  );
};
