import { useRef } from 'react';
import { Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { clamp, easeInOutCubic, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", "Source Han Serif SC", serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

export function Overture() {
  const line = useRef<HTMLDivElement>(null);
  const tag = useRef<HTMLDivElement>(null);
  const l1 = useRef<HTMLDivElement>(null);
  const l2 = useRef<HTMLDivElement>(null);
  const l3 = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useTick((t) => {
    if (line.current) {
      const p = clamp(t / 1.8);
      const w = easeOutCubic(p) * 48;
      const o = clamp(t / 0.7) * clamp((10.4 - t) / 1.2);
      line.current.style.width = `${w}%`;
      line.current.style.opacity = String(o * 0.9);
      line.current.style.filter = `blur(${6 * (1 - p)}px)`;
    }
    if (tag.current) {
      const p = easeOutCubic(clamp((t - 0.5) / 1.2));
      tag.current.style.opacity = String(p * clamp((9.6 - t) / 1.0));
      tag.current.style.transform = `translate3d(0, ${(1 - p) * 14}px, 0)`;
    }
    if (l1.current) {
      const p = clamp((t - 1.8) / 1.4);
      const e = easeOutCubic(p);
      l1.current.style.opacity = String(e * clamp((8.2 - t) / 1.1));
      l1.current.style.transform = `translate3d(0, ${(1 - e) * 24}px, 0)`;
      l1.current.style.letterSpacing = `${0.16 + (1 - e) * 0.2}em`;
      l1.current.style.filter = `blur(${(1 - e) * 6}px)`;
    }
    if (l2.current) {
      const p = clamp((t - 4.4) / 1.4);
      const e = easeOutCubic(p);
      l2.current.style.opacity = String(e * clamp((8.5 - t) / 1.1));
      l2.current.style.transform = `translate3d(0, ${(1 - e) * 24}px, 0)`;
      l2.current.style.letterSpacing = `${0.16 + (1 - e) * 0.2}em`;
      l2.current.style.filter = `blur(${(1 - e) * 6}px)`;
    }
    if (l3.current) {
      const p = clamp((t - 7.8) / 1.2);
      const e = easeOutCubic(p);
      const out = clamp((10.6 - t) / 0.8);
      l3.current.style.opacity = String(e * out);
      l3.current.style.transform = `translate3d(0, ${(1 - e) * 16}px, 0) scale(${0.94 + e * 0.06})`;
      l3.current.style.letterSpacing = `${0.28 - e * 0.06}em`;
      l3.current.style.filter = `blur(${(1 - e) * 5}px)`;
    }
    if (dot.current) {
      const p = clamp((t - 9.1) / 1.1);
      const e = easeInOutCubic(p);
      dot.current.style.opacity = String(e * clamp((10.9 - t) / 0.6));
      dot.current.style.transform = `scale(${0.2 + e * 2.6})`;
    }
  }, []);

  return (
    <Scene start={0} end={11}>
      <div
        ref={line}
        className="absolute left-1/2 top-1/2 h-px -translate-x-1/2 -translate-y-1/2"
        style={{
          width: '0%',
          opacity: 0,
          background:
            'linear-gradient(90deg, rgba(119,187,221,0) 0%, rgba(150,205,235,0.95) 35%, rgba(233,240,250,1) 50%, rgba(170,60,110,0.9) 65%, rgba(170,60,110,0) 100%)',
          boxShadow: '0 0 26px rgba(160,210,240,0.55)',
        }}
      />

      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(12px,2.4vh,26px)] px-6">
        <div
          ref={tag}
          className="mb-1 text-center text-[clamp(10px,1.1vw,13px)] tracking-[0.42em] text-[#9ec9f0]/80"
          style={{ fontFamily: F_NUM, opacity: 0 }}
        >
          IT&apos;S MYGO!!!!! × AVE MUJICA ARCHIVE
        </div>
        <div
          ref={l1}
          className="text-center text-[clamp(22px,4.4vw,56px)] font-light text-white/95"
          style={{ fontFamily: F_SERIF, opacity: 0, letterSpacing: '0.16em' }}
        >
          听过的旋律会散场，
        </div>
        <div
          ref={l2}
          className="text-center text-[clamp(22px,4.4vw,56px)] font-light text-white/95"
          style={{ fontFamily: F_SERIF, opacity: 0, letterSpacing: '0.16em' }}
        >
          写下来的台词不会。
        </div>
        <div
          ref={l3}
          className="mt-[clamp(4px,1.2vh,14px)] text-center text-[clamp(28px,5.6vw,76px)] text-white"
          style={{ fontFamily: F_SERIF, opacity: 0, letterSpacing: '0.28em', textShadow: '0 0 40px rgba(160,205,235,0.55)' }}
        >
          留下来。
        </div>
      </div>

      <div
        ref={dot}
        className="absolute left-1/2 top-1/2 h-2 w-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white"
        style={{ opacity: 0, boxShadow: '0 0 30px 8px rgba(200,225,245,0.6)' }}
      />
    </Scene>
  );
}
