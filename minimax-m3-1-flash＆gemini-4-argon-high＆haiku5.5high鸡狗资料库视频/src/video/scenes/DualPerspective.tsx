import { useRef } from 'react';
import { Caption, Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { DUAL_PERSPECTIVE, FEATURED_RELATIONS } from '../../data/site';
import { clamp, easeInOutCubic, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function DualPerspective({ start, end }: { start: number; end: number }) {
  const headRef = useRef<HTMLDivElement>(null);
  const seamRef = useRef<HTMLDivElement>(null);
  const leftCardRef = useRef<HTMLDivElement>(null);
  const rightCardRef = useRef<HTMLDivElement>(null);
  const svgPathsRef = useRef<(SVGPathElement | null)[]>([]);
  const pillRefs = useRef<(HTMLDivElement | null)[]>([]);

  useTick((t) => {
    const L = t - start;
    const dur = end - start;
    const out = clamp((dur - L) / 0.85);

    if (headRef.current) {
      const p = easeOutCubic(clamp(L / 1.0));
      headRef.current.style.opacity = String(p * out);
      headRef.current.style.transform = `translate3d(0, ${(1 - p) * 18}px, 0)`;
    }

    // 中轴镜面裂开光束
    if (seamRef.current) {
      const p = easeOutCubic(clamp((L - 0.2) / 1.1));
      seamRef.current.style.opacity = String(p * out);
      seamRef.current.style.transform = `scaleY(${p.toFixed(3)})`;
    }

    // 左：祥子视角（从中轴向左展开）
    if (leftCardRef.current) {
      const p = easeInOutCubic(clamp((L - 0.65) / 1.25));
      leftCardRef.current.style.opacity = String(p * out);
      leftCardRef.current.style.transform = `perspective(1100px) translate3d(${(1 - p) * 42}px, 0, 0) rotateY(${(1 - p) * 14}deg)`;
      leftCardRef.current.style.clipPath = `inset(0 ${(1 - p) * 100}% 0 0 round 12px)`;
    }

    // 右：睦 / 墨缇丝视角（从中轴向右展开）
    if (rightCardRef.current) {
      const p = easeInOutCubic(clamp((L - 0.95) / 1.25));
      rightCardRef.current.style.opacity = String(p * out);
      rightCardRef.current.style.transform = `perspective(1100px) translate3d(${-(1 - p) * 42}px, 0, 0) rotateY(${-(1 - p) * 14}deg)`;
      rightCardRef.current.style.clipPath = `inset(0 0 0 ${(1 - p) * 100}% round 12px)`;
    }

    // 底部跨文件交叉引用连线与胶囊
    for (let i = 0; i < 6; i++) {
      const path = svgPathsRef.current[i];
      if (path) {
        const p = easeOutCubic(clamp((L - (3.2 + i * 0.35)) / 1.1));
        path.style.strokeDashoffset = String((1 - p) * 320);
        path.style.opacity = String(p * out * 0.75);
      }
      const pill = pillRefs.current[i];
      if (pill) {
        const p = easeOutCubic(clamp((L - (3.5 + i * 0.35)) / 0.9));
        pill.style.opacity = String(p * out);
        pill.style.transform = `translate3d(0, ${(1 - p) * 16}px, 0) scale(${0.92 + p * 0.08})`;
      }
    }
  }, [start, end]);

  const rels = FEATURED_RELATIONS.slice(0, 6);

  return (
    <Scene start={start} end={end}>
      <div className="absolute inset-x-0 bottom-[clamp(96px,13vh,120px)] top-[clamp(56px,8vh,84px)] flex flex-col items-center justify-center px-3 sm:px-8">
        {/* 标题 */}
        <div ref={headRef} className="mb-[clamp(6px,1.4vh,16px)] text-center" style={{ opacity: 0 }}>
          <div
            className="text-[clamp(9.5px,1vw,12px)] uppercase tracking-[0.34em] text-[#c9a227]"
            style={{ fontFamily: F_NUM }}
          >
            DUAL PERSPECTIVES &amp; CROSS-REFERENCE GRAPH
          </div>
          <div
            className="mt-0.5 text-[clamp(16px,2.7vw,36px)] text-white"
            style={{ fontFamily: F_SERIF, letterSpacing: '0.08em' }}
          >
            同一场假面舞会，两份互为镜像的底稿
          </div>
        </div>

        {/* 双视角对照主区 */}
        <div className="relative grid w-full max-w-[1060px] grid-cols-1 gap-2.5 md:grid-cols-2 md:gap-5">
          {/* 中轴裂光 */}
          <div
            ref={seamRef}
            className="pointer-events-none absolute inset-y-0 left-1/2 hidden w-[2px] -translate-x-1/2 origin-center md:block"
            style={{
              opacity: 0,
              background: 'linear-gradient(180deg, transparent, #7799CC, #fff, #779977, transparent)',
              boxShadow: '0 0 22px rgba(255,255,255,0.65)',
            }}
          />

          {/* 左：祥子视角 */}
          <div
            ref={leftCardRef}
            className="relative overflow-hidden rounded-[12px] border border-[#7799CC]/40 bg-[#0d1320]/85 p-3 backdrop-blur-md sm:p-4"
            style={{ opacity: 0, boxShadow: '0 20px 55px rgba(0,0,0,0.55)' }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#7799CC] shadow-[0_0_10px_#7799CC]" />
                <span className="text-[clamp(12.5px,1.4vw,17.5px)] font-semibold text-white" style={{ fontFamily: F_SERIF }}>
                  {DUAL_PERSPECTIVE.sakiko.title}
                </span>
              </div>
              <span
                className="rounded-full border border-[#7799CC]/40 bg-[#7799CC]/15 px-2 py-0.5 text-[9.5px] tracking-[0.1em] text-[#a9c6ee]"
                style={{ fontFamily: F_NUM }}
              >
                {DUAL_PERSPECTIVE.sakiko.badge}
              </span>
            </div>
            <p className="mt-1.5 hidden text-[clamp(11px,1.05vw,13px)] text-white/65 sm:block" style={{ fontFamily: F_SANS }}>
              {DUAL_PERSPECTIVE.sakiko.summary}
            </p>
            <div className="mt-2 space-y-1.5">
              {DUAL_PERSPECTIVE.sakiko.scenes.map((sc, idx) => (
                <div
                  key={sc.ep}
                  className={`rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1.5 ${idx === 2 ? 'hidden sm:block' : ''}`}
                >
                  <div className="text-[10.5px] font-medium text-[#8db4e8]" style={{ fontFamily: F_SANS }}>
                    {sc.ep}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[clamp(10px,0.98vw,12px)] leading-[1.55] text-white/80" style={{ fontFamily: F_SANS }}>
                    {sc.text}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 右：睦 / 墨缇丝视角 */}
          <div
            ref={rightCardRef}
            className="relative overflow-hidden rounded-[12px] border border-[#779977]/40 bg-[#101814]/85 p-3 backdrop-blur-md sm:p-4"
            style={{ opacity: 0, boxShadow: '0 20px 55px rgba(0,0,0,0.55)' }}
          >
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#779977] shadow-[0_0_10px_#779977]" />
                <span className="text-[clamp(12.5px,1.4vw,17.5px)] font-semibold text-white" style={{ fontFamily: F_SERIF }}>
                  {DUAL_PERSPECTIVE.mutsumi.title}
                </span>
              </div>
              <span
                className="rounded-full border border-[#779977]/40 bg-[#779977]/15 px-2 py-0.5 text-[9.5px] tracking-[0.1em] text-[#b4d2b4]"
                style={{ fontFamily: F_NUM }}
              >
                {DUAL_PERSPECTIVE.mutsumi.badge}
              </span>
            </div>
            <p className="mt-1.5 hidden text-[clamp(11px,1.05vw,13px)] text-white/65 sm:block" style={{ fontFamily: F_SANS }}>
              {DUAL_PERSPECTIVE.mutsumi.summary}
            </p>
            <div className="mt-2 space-y-1.5">
              {DUAL_PERSPECTIVE.mutsumi.scenes.map((sc, idx) => (
                <div
                  key={sc.ep}
                  className={`rounded-lg border border-white/8 bg-white/[0.03] px-2.5 py-1.5 ${idx === 2 ? 'hidden sm:block' : ''}`}
                >
                  <div className="text-[10.5px] font-medium text-[#9ec49e]" style={{ fontFamily: F_SANS }}>
                    {sc.ep}
                  </div>
                  <div className="mt-0.5 line-clamp-2 text-[clamp(10px,0.98vw,12px)] leading-[1.55] text-white/80" style={{ fontFamily: F_SANS }}>
                    {sc.text}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 跨文件交叉引用网络 */}
        <div className="relative mt-[clamp(6px,1.4vh,16px)] w-full max-w-[1060px]">
          <svg
            viewBox="0 0 1000 34"
            className="pointer-events-none hidden h-[28px] w-full md:block"
            preserveAspectRatio="none"
          >
            {rels.map((_, i) => {
              const targetX = 85 + i * 166;
              return (
                <path
                  key={i}
                  ref={(el) => {
                    svgPathsRef.current[i] = el;
                  }}
                  d={`M 500 2 C 500 18, ${targetX} 14, ${targetX} 32`}
                  fill="none"
                  stroke={i % 2 === 0 ? '#7799CC' : '#779977'}
                  strokeWidth="1.5"
                  strokeDasharray="320"
                  strokeDashoffset="320"
                />
              );
            })}
          </svg>

          <div className="grid grid-cols-3 gap-1.5 md:grid-cols-6 md:gap-2">
            {rels.map((r, i) => (
              <div
                key={r.file}
                ref={(el) => {
                  pillRefs.current[i] = el;
                }}
                className={`rounded-lg border border-white/12 bg-black/55 px-2 py-1.5 backdrop-blur-md ${
                  i >= 3 ? 'hidden md:block' : ''
                }`}
                style={{ opacity: 0 }}
              >
                <div className="truncate text-[10.5px] font-medium text-[#79aede]" style={{ fontFamily: F_NUM }}>
                  {r.file.split('/').pop()}
                </div>
                <div className="mt-0.5 truncate text-[9.5px] text-white/55" style={{ fontFamily: F_SANS }}>
                  {r.tag}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Caption start={start + 0.8} end={end - 0.6}>
        正文中提到的 灯x祥子.md、睦x墨缇丝.md 等文件名均自动转为站内交叉引用链接
      </Caption>
    </Scene>
  );
}
