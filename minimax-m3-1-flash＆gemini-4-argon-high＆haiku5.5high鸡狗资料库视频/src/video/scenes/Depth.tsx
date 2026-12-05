import { useRef } from 'react';
import { Caption, Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { SECTIONS } from '../../data/site';
import { clamp, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function Depth({ start = 94, end = 105 }: { start?: number; end?: number }) {
  const headRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLDivElement | null)[]>([]);
  const bigRef = useRef<HTMLDivElement>(null);

  useTick((t) => {
    const L = t - start;
    const dur = end - start;
    const out = clamp((dur - L) / 0.8);

    if (headRef.current) {
      const p = easeOutCubic(clamp(L / 0.95));
      headRef.current.style.opacity = String(p * out);
      headRef.current.style.transform = `translate3d(0, ${(1 - p) * 16}px, 0)`;
    }
    if (bigRef.current) {
      const p = easeOutCubic(clamp((L - 0.2) / 1.3));
      bigRef.current.style.opacity = String(p * out * 0.14);
      bigRef.current.style.transform = `translate3d(0, ${(1 - p) * 32}px, 0) scale(${1.06 - p * 0.06})`;
    }
    if (listRef.current) {
      const p = easeOutCubic(clamp((L - 0.35) / 1.0));
      listRef.current.style.opacity = String(p * out);
    }

    const n = SECTIONS.length;
    for (let i = 0; i < n; i++) {
      const el = rowRefs.current[i];
      if (!el) continue;
      const at = 0.55 + i * 0.32;
      const p = easeOutCubic(clamp((L - at) / 0.8));
      el.style.opacity = String(p);
      el.style.transform = `translate3d(${(-1 + p) * 38}px, 0, 0)`;
      el.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0 round 8px)`;
    }
  }, [start, end]);

  return (
    <Scene start={start} end={end}>
      <div
        ref={bigRef}
        className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-[clamp(120px,24vw,340px)] leading-none text-white"
        style={{ fontFamily: F_NUM, opacity: 0 }}
      >
        00_ARCHIVE
      </div>

      <div className="absolute inset-0 flex flex-col items-center justify-center px-3 sm:px-8">
        <div
          ref={headRef}
          className="mb-[clamp(10px,2vh,22px)] text-center"
          style={{ opacity: 0 }}
        >
          <div
            className="text-[clamp(10px,1vw,12px)] uppercase tracking-[0.34em] text-[#c9a227]"
            style={{ fontFamily: F_NUM }}
          >
            SEVEN PILLARS OF 00_剧情区
          </div>
          <div
            className="mt-1 text-[clamp(19px,3vw,38px)] text-white"
            style={{ fontFamily: F_SERIF, letterSpacing: '0.1em' }}
          >
            从第 1 话台词底稿，到剧场版《prima aurora》
          </div>
        </div>

        <div ref={listRef} className="w-full max-w-[940px] space-y-1.5" style={{ opacity: 0 }}>
          {SECTIONS.map((s, i) => (
            <div
              key={s.key}
              ref={(el) => {
                rowRefs.current[i] = el;
              }}
              className="flex items-center gap-[clamp(8px,1.4vw,18px)] rounded-lg border border-white/10 bg-black/55 px-3 py-[clamp(6px,1.1vh,11px)] backdrop-blur-md"
              style={{ opacity: 0 }}
            >
              <span
                className="h-[clamp(22px,3vh,32px)] w-[3.5px] shrink-0 rounded-full"
                style={{ background: s.color, boxShadow: `0 0 12px ${s.color}` }}
              />
              <img
                src={s.img}
                alt=""
                className="hidden h-8 w-14 shrink-0 rounded object-cover border border-white/10 sm:block"
              />
              <span
                className="w-[clamp(84px,13vw,165px)] shrink-0 truncate text-[clamp(9.5px,1vw,12.5px)] tracking-[0.05em] text-white/55"
                style={{ fontFamily: F_NUM }}
              >
                {s.key}
              </span>
              <span
                className="min-w-0 flex-1 truncate text-[clamp(12px,1.4vw,18px)] font-medium text-white"
                style={{ fontFamily: F_SANS }}
              >
                {s.title}
              </span>
              <span
                className="hidden shrink-0 text-[clamp(10.5px,1.08vw,13.5px)] text-white/55 md:inline"
                style={{ fontFamily: F_SANS }}
              >
                {s.desc}
              </span>
              <span
                className="shrink-0 rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[clamp(9px,0.95vw,11.5px)] text-white/75"
                style={{ fontFamily: F_NUM }}
              >
                {s.count}
              </span>
              {s.locked ? (
                <span className="shrink-0 rounded border border-[#c9a227]/45 bg-[#c9a227]/15 px-1.5 py-0.5 text-[10px] text-[#e7c55a]">
                  🔒 已定稿
                </span>
              ) : null}
              {s.updating ? (
                <span className="shrink-0 rounded border border-[#79aede]/45 bg-[#79aede]/15 px-1.5 py-0.5 text-[10px] text-[#9ec9f0]">
                  更新中
                </span>
              ) : null}
            </div>
          ))}
        </div>
      </div>

      <Caption start={start + 0.8} end={end - 0.5}>
        金色锁 = 已定稿（逐句核对完成） · 「更新中」= 随新活动与剧场版持续补充
      </Caption>
    </Scene>
  );
}
