import { useRef, type ReactNode } from 'react';
import { SceneCtx, useTick } from '../components/Reveal';
import { clamp, easeInOutCubic, easeOutCubic } from '../lib/ease';

/* ------------------------------------------------------------------ *
 * 场景容器：提供局部时间轴，并统一处理淡入淡出。
 * ------------------------------------------------------------------ */
export function Scene({
  start,
  end,
  className = '',
  children,
}: {
  start: number;
  end: number;
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useTick((t) => {
    const el = ref.current;
    if (!el) return;
    const fin = easeOutCubic(clamp((t - start) / 0.85));
    const fout = easeInOutCubic(clamp((end - t) / 0.65));
    const o = Math.min(fin, fout);
    el.style.opacity = String(o);
    el.style.visibility = o < 0.004 ? 'hidden' : 'visible';
    el.style.pointerEvents = 'none';
  }, [start, end]);

  return (
    <SceneCtx.Provider value={{ start, end }}>
      <div
        ref={ref}
        className={`pointer-events-none absolute inset-0 will-change-[opacity,transform] ${className}`}
        style={{ opacity: 0, visibility: 'hidden' }}
      >
        {children}
      </div>
    </SceneCtx.Provider>
  );
}

/* ------------------------------------------------------------------ *
 * 照片背景层：多张官方素材按时间段交叉淡入，并带镜头推移。
 * ------------------------------------------------------------------ */
export type Photo = { src: string; from: number; to: number; opacity: number; zoom?: number; focus?: string };

export function PhotoLayer({ photos }: { photos: Photo[] }) {
  const refs = useRef<(HTMLDivElement | null)[]>([]);

  useTick((t) => {
    for (let i = 0; i < photos.length; i++) {
      const el = refs.current[i];
      if (!el) continue;
      const p = photos[i];
      const inP = clamp((t - p.from) / 1.6);
      const outP = clamp((p.to - t) / 1.6);
      const o = Math.min(easeOutCubic(inP), easeOutCubic(outP)) * p.opacity;
      el.style.opacity = String(o);
      const z = p.zoom ?? 1.06;
      const k = 1 + (z - 1) * (1 - clamp((t - p.from) / Math.max(1, p.to - p.from)));
      el.style.transform = `scale(${k.toFixed(4)}) translate3d(0,0,0)`;
    }
  }, [photos]);

  return (
    <div className="absolute inset-0 overflow-hidden">
      {photos.map((p, i) => (
        <div
          key={p.src + i}
          ref={(el) => {
            refs.current[i] = el;
          }}
          className="absolute inset-0"
          style={{ opacity: 0 }}
        >
          <img
            src={p.src}
            alt=""
            className="h-full w-full object-cover"
            style={{ filter: 'saturate(0.92) contrast(1.06) brightness(0.72)' }}
            loading="lazy"
            decoding="async"
          />
        </div>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * 颗粒 + 暗角 + 上下黑边：把整块画面统一成一部「电影」。
 * ------------------------------------------------------------------ */
export function FilmOverlay({ bars = true }: { bars?: boolean }) {
  return (
    <>
      <div
        className="pointer-events-none absolute inset-0 z-30"
        style={{
          background:
            'radial-gradient(130% 100% at 50% 45%, rgba(0,0,0,0) 38%, rgba(0,0,0,0.42) 78%, rgba(0,0,0,0.72) 100%)',
        }}
      />
      <div
        className="pointer-events-none absolute inset-0 z-30 opacity-[0.16] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='0.55'/%3E%3C/svg%3E\")",
        }}
      />
      {bars && (
        <>
          <div className="pointer-events-none absolute inset-x-0 top-0 z-30 h-[clamp(14px,3.2vh,44px)] bg-black" />
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-[clamp(14px,3.2vh,44px)] bg-black" />
        </>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ *
 * 字幕条：每章底部的一行说明。
 * ------------------------------------------------------------------ */
export function Caption({ children, start, end }: { children: ReactNode; start: number; end: number }) {
  const ref = useRef<HTMLDivElement>(null);
  useTick((t) => {
    const el = ref.current;
    if (!el) return;
    const fin = easeOutCubic(clamp((t - start) / 0.7));
    const fout = easeOutCubic(clamp((end - t) / 0.55));
    const o = Math.min(fin, fout);
    el.style.opacity = String(o);
    el.style.transform = `translate3d(-50%, ${(1 - o) * 14}px, 0)`;
  }, [start, end]);
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute bottom-[clamp(64px,9vh,88px)] left-1/2 z-40 w-max max-w-[92vw] text-center"
      style={{ opacity: 0 }}
    >
      <span className="block truncate rounded-full border border-white/15 bg-black/65 px-3.5 py-1.5 text-[clamp(10px,1.25vw,14px)] tracking-[0.1em] text-white/90 backdrop-blur-md sm:px-4">
        {children}
      </span>
    </div>
  );
}
