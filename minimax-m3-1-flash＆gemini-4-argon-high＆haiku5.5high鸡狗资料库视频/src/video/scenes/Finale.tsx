import { useRef } from 'react';
import { Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { SITE, STATS } from '../../data/site';
import { clamp, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function Finale({
  start = 115,
  end = 126.5,
  onExplore,
  onReplay,
}: {
  start?: number;
  end?: number;
  onExplore?: () => void;
  onReplay?: () => void;
}) {
  const beamL = useRef<HTMLDivElement>(null);
  const beamR = useRef<HTMLDivElement>(null);
  const em = useRef<HTMLDivElement>(null);
  const cta = useRef<HTMLDivElement>(null);
  const url = useRef<HTMLDivElement>(null);
  const cred = useRef<HTMLDivElement>(null);
  const btns = useRef<HTMLDivElement>(null);

  useTick((t) => {
    const L = t - start;

    const beam = (el: React.RefObject<HTMLDivElement | null>, dir: number) => {
      const e = el.current;
      if (!e) return;
      const p = easeOutCubic(clamp((L - 0.15) / 1.3));
      e.style.opacity = String(p * 0.85);
      e.style.transform = `translate3d(${dir * (1 - p) * 100}%, 0, 0)`;
    };
    beam(beamL, -1);
    beam(beamR, 1);

    const mk = (el: React.RefObject<HTMLDivElement | null>, at: number, dur: number, y = 18) => {
      const e = el.current;
      if (!e) return;
      const p = easeOutCubic(clamp((L - at) / dur));
      e.style.opacity = String(p);
      e.style.transform = `translate3d(0, ${(1 - p) * y}px, 0)`;
      e.style.filter = `blur(${(1 - p) * 6}px)`;
    };

    mk(em, 0.35, 1.0, 0);
    mk(cta, 1.0, 1.1, 20);
    mk(url, 1.8, 0.9, 14);
    mk(cred, 2.5, 1.0, 12);
    mk(btns, 3.2, 1.0, 14);
    if (btns.current) {
      btns.current.style.pointerEvents = L >= 3.0 ? 'auto' : 'none';
    }
  }, [start, end]);

  return (
    <Scene start={start} end={end}>
      <div
        ref={beamL}
        className="pointer-events-none absolute inset-y-0 left-0 w-[56%] opacity-0"
        style={{
          background:
            'linear-gradient(90deg, rgba(74,127,181,0) 0%, rgba(74,127,181,0.32) 55%, rgba(140,205,240,0.48) 100%)',
          filter: 'blur(2px)',
          mixBlendMode: 'screen',
        }}
      />
      <div
        ref={beamR}
        className="pointer-events-none absolute inset-y-0 right-0 w-[56%] opacity-0"
        style={{
          background:
            'linear-gradient(270deg, rgba(170,68,119,0) 0%, rgba(170,68,119,0.32) 55%, rgba(230,120,170,0.48) 100%)',
          filter: 'blur(2px)',
          mixBlendMode: 'screen',
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center px-5 pb-[clamp(48px,8vh,84px)] pt-[clamp(44px,6vh,68px)] text-center">
        <div ref={em} className="flex items-center gap-4 opacity-0 sm:gap-7">
          <img
            src="brand/mygo-logo.svg"
            alt="It's MyGO!!!!!"
            className="w-[clamp(58px,10vw,124px)] drop-shadow-[0_0_22px_rgba(90,170,215,0.55)]"
          />
          <span className="text-[clamp(14px,2vw,26px)] font-light text-white/70" style={{ fontFamily: F_SERIF }}>
            ×
          </span>
          <img
            src="brand/mujica-logo.svg"
            alt="Ave Mujica"
            className="w-[clamp(74px,13vw,168px)] drop-shadow-[0_0_24px_rgba(210,80,140,0.5)]"
          />
        </div>

        <div
          ref={cta}
          className="mt-[clamp(12px,2.8vh,28px)] text-[clamp(24px,4.8vw,62px)] leading-tight text-white"
          style={{ fontFamily: F_SERIF, opacity: 0, textShadow: '0 6px 50px rgba(0,0,0,0.7)' }}
        >
          MyGO!!!!! × Ave Mujica 资料库
        </div>

        <div
          ref={url}
          className="mt-[clamp(10px,2vh,20px)] flex flex-wrap items-center justify-center gap-2.5 rounded-full border border-white/20 bg-black/50 px-[clamp(14px,2vw,24px)] py-[clamp(5px,0.9vh,9px)] text-[clamp(11px,1.3vw,16px)] tracking-[0.08em] text-white/90 backdrop-blur-md"
          style={{ fontFamily: F_NUM, opacity: 0 }}
        >
          <span>{SITE.host}</span>
          <span className="text-white/30">·</span>
          <span className="text-[#79aede]">{STATS.files} FILES</span>
          <span className="text-white/30">·</span>
          <span className="text-[#c9a227]">{STATS.mb} MB</span>
        </div>

        <div
          ref={cred}
          className="mt-[clamp(10px,2vh,22px)] max-w-[min(700px,90vw)] text-center text-[clamp(9.5px,1vw,12.5px)] leading-[1.75] text-white/60"
          style={{ fontFamily: F_SANS, opacity: 0 }}
        >
          {SITE.credit}
          <br />
          {SITE.disclaimer}
        </div>

        <div
          ref={btns}
          className="mt-[clamp(14px,2.8vh,28px)] flex flex-wrap items-center justify-center gap-3"
          style={{ opacity: 0 }}
        >
          <button
            type="button"
            onClick={onExplore}
            className="rounded-full bg-white px-6 py-2.5 text-[clamp(11.5px,1.15vw,13.5px)] font-semibold tracking-[0.14em] text-black shadow-[0_0_30px_rgba(255,255,255,0.45)] transition hover:scale-[1.03]"
            style={{ fontFamily: F_SANS }}
          >
            📂 进入交互式资料库与角色图鉴
          </button>
          <button
            type="button"
            onClick={onReplay}
            className="rounded-full border border-white/25 bg-black/60 px-5 py-2.5 text-[clamp(11px,1.1vw,13px)] tracking-[0.14em] text-white/90 backdrop-blur-md transition hover:bg-white/15"
            style={{ fontFamily: F_SANS }}
          >
            ↻ 重播宣传片
          </button>
          <a
            href={SITE.url}
            target="_blank"
            rel="noreferrer"
            className="rounded-full border border-[#79aede]/45 bg-[#79aede]/20 px-5 py-2.5 text-[clamp(11px,1.1vw,13px)] tracking-[0.14em] text-white backdrop-blur-md transition hover:bg-[#79aede]/35"
            style={{ fontFamily: F_SANS }}
          >
            访问线上资料库 ↗
          </a>
        </div>
      </div>
    </Scene>
  );
}
