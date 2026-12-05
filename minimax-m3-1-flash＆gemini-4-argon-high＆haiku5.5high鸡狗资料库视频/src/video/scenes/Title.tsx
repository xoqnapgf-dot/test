import { useRef } from 'react';
import { Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { clamp, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", "Source Han Serif SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function Title() {
  const mygo = useRef<HTMLImageElement>(null);
  const muj = useRef<HTMLImageElement>(null);
  const cross = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLDivElement>(null);
  const ruleA = useRef<HTMLDivElement>(null);
  const ruleB = useRef<HTMLDivElement>(null);
  const sub = useRef<HTMLDivElement>(null);
  const stats = useRef<HTMLDivElement>(null);
  const glow = useRef<HTMLDivElement>(null);

  useTick((t) => {
    const L = t - 11;
    const mk = (el: React.RefObject<HTMLElement | null>, at: number, dur: number, extra?: (p: number) => string) => {
      const el2 = el.current;
      if (!el2) return;
      const p = clamp((L - at) / dur);
      const e = easeOutCubic(p);
      const out = clamp((12.4 - L) / 1.0);
      el2.style.opacity = String(e * out);
      el2.style.transform = extra ? extra(e) : `translate3d(0, ${(1 - e) * 18}px, 0)`;
      el2.style.filter = `blur(${(1 - e) * 8}px)`;
    };
    mk(mygo, 0.35, 1.3, (e) => `translate3d(0,0,0) scale(${1.14 - e * 0.14})`);
    mk(muj, 0.75, 1.3, (e) => `translate3d(0,0,0) scale(${1.14 - e * 0.14})`);
    mk(cross, 1.15, 0.8);
    mk(title, 1.7, 1.4);
    mk(sub, 3.1, 1.2);
    mk(stats, 4.3, 1.0);

    const rw = (el: React.RefObject<HTMLDivElement | null>, at: number) => {
      const e = el.current;
      if (!e) return;
      const p = clamp((L - at) / 1.2);
      e.style.transform = `scaleX(${easeOutCubic(p)})`;
      e.style.opacity = String(clamp(p) * clamp((12.4 - L) / 1.0));
    };
    rw(ruleA, 2.3);
    rw(ruleB, 2.45);

    if (glow.current) {
      const p = clamp((L - 0.3) / 1.6);
      glow.current.style.opacity = String(p * 0.85 * clamp((12.2 - L) / 1.2));
      glow.current.style.transform = `scale(${0.7 + p * 0.5})`;
    }
  }, []);

  return (
    <Scene start={11} end={24}>
      <div
        ref={glow}
        className="absolute left-1/2 top-1/2 h-[46vmin] w-[70vmin] -translate-x-1/2 -translate-y-1/2 rounded-full"
        style={{
          opacity: 0,
          background:
            'radial-gradient(closest-side, rgba(120,190,230,0.20) 0%, rgba(170,60,110,0.14) 45%, rgba(0,0,0,0) 78%)',
          filter: 'blur(10px)',
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
        {/* 官方 LOGO */}
        <div className="flex items-center justify-center gap-[clamp(12px,3vw,44px)]">
          <img
            ref={mygo}
            src="brand/mygo-logo.svg"
            alt="It's MyGO!!!!!"
            className="w-[clamp(96px,20vw,240px)] drop-shadow-[0_0_28px_rgba(90,170,215,0.55)]"
            style={{ opacity: 0 }}
          />
          <div
            ref={cross}
            className="text-[clamp(16px,2.6vw,34px)] font-light text-white/70"
            style={{ opacity: 0, fontFamily: F_SERIF }}
          >
            ×
          </div>
          <img
            ref={muj}
            src="brand/mujica-logo.svg"
            alt="Ave Mujica"
            className="w-[clamp(120px,24vw,300px)] drop-shadow-[0_0_30px_rgba(210,80,140,0.5)]"
            style={{ opacity: 0 }}
          />
        </div>

        {/* 主标题 */}
        <div
          ref={title}
          className="mt-[clamp(20px,4.4vh,52px)] text-center text-[clamp(26px,5.4vw,72px)] leading-tight text-white"
          style={{ fontFamily: F_SERIF, opacity: 0, textShadow: '0 4px 40px rgba(0,0,0,0.7)' }}
        >
          MyGO!!!!! × Ave Mujica
          <span className="ml-[0.35em] text-[0.62em] tracking-[0.2em] text-white/90">资料库</span>
        </div>

        <div className="mt-[clamp(12px,2.4vh,26px)] flex w-[min(640px,78vw)] flex-col items-center gap-[7px]">
          <div ref={ruleA} className="h-px w-full origin-left bg-gradient-to-r from-transparent via-white/45 to-white/5" style={{ opacity: 0 }} />
          <div ref={ruleB} className="h-px w-full origin-right bg-gradient-to-l from-transparent via-white/30 to-white/5" style={{ opacity: 0 }} />
        </div>

        <div
          ref={sub}
          className="mt-[clamp(12px,2.6vh,28px)] text-center text-[clamp(13px,1.9vw,24px)] font-light tracking-[0.16em] text-white/80"
          style={{ fontFamily: F_SANS, opacity: 0 }}
        >
          把两部动画的二十六话，写成一份可以检索的档案
        </div>

        <div
          ref={stats}
          className="mt-[clamp(14px,2.8vh,30px)] flex items-center gap-[clamp(10px,2vw,22px)] text-[clamp(11px,1.35vw,17px)] tracking-[0.2em] text-white/60"
          style={{ fontFamily: F_SANS, opacity: 0 }}
        >
          <span style={{ fontFamily: F_NUM }}>144</span>
          <span className="text-white/25">个文件</span>
          <span className="text-white/20">/</span>
          <span style={{ fontFamily: F_NUM }}>19</span>
          <span className="text-white/25">个目录</span>
          <span className="text-white/20">/</span>
          <span style={{ fontFamily: F_NUM }}>2.8</span>
          <span className="text-white/25">MB 纯文本</span>
        </div>
      </div>
    </Scene>
  );
}
