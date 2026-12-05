import { useRef } from 'react';
import { Caption, Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { FEATURES } from '../../data/site';
import { clamp, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function Features({ start = 105, end = 115 }: { start?: number; end?: number }) {
  const headRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const barRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useTick((t) => {
    const L = t - start;
    const dur = end - start;
    const out = clamp((dur - L) / 0.8);

    if (headRef.current) {
      const p = easeOutCubic(clamp(L / 0.9));
      headRef.current.style.opacity = String(p * out);
      headRef.current.style.transform = `translate3d(0, ${(1 - p) * 16}px, 0)`;
    }
    if (gridRef.current) {
      const p = easeOutCubic(clamp((L - 0.25) / 0.9));
      gridRef.current.style.opacity = String(p * out);
    }

    const n = FEATURES.length;
    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const at = 0.45 + i * 0.34;
      const p = easeOutCubic(clamp((L - at) / 0.75));
      el.style.opacity = String(p);
      el.style.transform = `translate3d(0, ${(1 - p) * 24}px, 0) scale(${0.96 + p * 0.04})`;
      el.style.clipPath = `inset(0 0 ${(1 - p) * 100}% 0 round 10px)`;
      const bar = barRefs.current[i];
      if (bar) {
        const bp = easeOutCubic(clamp((L - at - 0.08) / 0.85));
        bar.style.transform = `scaleX(${bp.toFixed(3)})`;
      }
    }
  }, [start, end]);

  return (
    <Scene start={start} end={end}>
      <div className="absolute inset-0 flex flex-col items-center justify-center px-3.5 sm:px-8">
        <div
          ref={headRef}
          className="mb-[clamp(10px,2.2vh,26px)] text-center"
          style={{ opacity: 0 }}
        >
          <div
            className="text-[clamp(10px,1vw,12px)] uppercase tracking-[0.34em] text-[#79aede]"
            style={{ fontFamily: F_NUM }}
          >
            CRAFTED FOR READERS &amp; ARCHIVISTS
          </div>
          <div
            className="mt-1 text-[clamp(19px,3vw,38px)] text-white"
            style={{ fontFamily: F_SERIF, letterSpacing: '0.1em' }}
          >
            为一个资料库做的一切
          </div>
        </div>

        <div
          ref={gridRef}
          className="grid w-full max-w-[1020px] grid-cols-2 gap-[clamp(6px,1.1vw,14px)] lg:grid-cols-4"
          style={{ opacity: 0 }}
        >
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="relative overflow-hidden rounded-[10px] border border-white/12 bg-black/55 px-[clamp(10px,1.3vw,18px)] py-[clamp(9px,1.3vw,18px)] backdrop-blur-md"
              style={{ opacity: 0 }}
            >
              <span
                ref={(el) => {
                  barRefs.current[i] = el;
                }}
                className="absolute inset-x-0 top-0 h-[2.5px] origin-left"
                style={{ background: `linear-gradient(90deg, ${f.accent}, transparent)`, transform: 'scaleX(0)' }}
              />
              <div className="flex items-center justify-between gap-2">
                <span
                  className="text-[clamp(9px,0.95vw,12px)] tracking-[0.2em] text-white/40"
                  style={{ fontFamily: F_NUM }}
                >
                  {String(i + 1).padStart(2, '0')}
                </span>
                <span
                  className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 text-[9.5px] tracking-[0.1em]"
                  style={{ fontFamily: F_NUM, color: f.accent }}
                >
                  {f.kbd}
                </span>
              </div>
              <div
                className="mt-1.5 text-[clamp(12.5px,1.35vw,17.5px)] font-semibold text-white"
                style={{ fontFamily: F_SANS }}
              >
                {f.title}
              </div>
              <p
                className="mt-1 text-[clamp(9.5px,0.98vw,12.5px)] leading-[1.65] text-white/60"
                style={{ fontFamily: F_SANS }}
              >
                {f.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      <Caption start={start + 0.8} end={end - 0.5}>
        深浅色主题切换 · 阅读位置恢复 · 手机窄屏按需浮出「返回 / 上一页」
      </Caption>
    </Scene>
  );
}
