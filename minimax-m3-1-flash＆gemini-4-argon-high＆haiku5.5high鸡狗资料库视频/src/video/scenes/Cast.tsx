import { useRef } from 'react';
import { Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { CHARACTERS, type Character } from '../../data/site';
import { clamp, easeInOutCubic, easeOutCubic } from '../../lib/ease';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

type Props = {
  start: number;
  end: number;
  band: 'MyGO!!!!!' | 'Ave Mujica';
  accent: string;
  accent2: string;
  masked?: boolean;
  revealAt?: number;
  tagline: string;
  caption: string;
};

export function Cast({ start, end, band, accent, accent2, masked, revealAt, tagline }: Props) {
  const list = CHARACTERS.filter((c) => c.band === band);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const imgRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const baseImgRefs = useRef<(HTMLImageElement | null)[]>([]);
  const maskRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const glowRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const coneRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const headRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);
  const beamRef = useRef<HTMLDivElement>(null);
  const quoteBoxRef = useRef<HTMLDivElement>(null);
  const quoteSpkRef = useRef<HTMLSpanElement>(null);
  const quoteTxtRef = useRef<HTMLSpanElement>(null);

  useTick((t) => {
    const L = t - start;
    const dur = end - start;
    const out = clamp((dur - L) / 0.8);

    if (headRef.current) {
      const p = easeOutCubic(clamp(L / 1.05));
      headRef.current.style.opacity = String(p * out);
      headRef.current.style.transform = `translate3d(0, ${(1 - p) * 16}px, 0)`;
      headRef.current.style.letterSpacing = `${0.36 - p * 0.2}em`;
    }
    if (beamRef.current) {
      const p = easeOutCubic(clamp((L - 0.15) / 1.2));
      beamRef.current.style.opacity = String(p * out * 0.9);
      beamRef.current.style.transform = `scaleX(${p.toFixed(3)})`;
    }
    if (tagRef.current) {
      const p = easeOutCubic(clamp((L - 1.2) / 1.0));
      tagRef.current.style.opacity = String(p * out);
    }

    const n = list.length;
    // 当前聚光灯聚焦的角色索引
    const spotIdx = Math.min(n - 1, Math.max(0, Math.floor(clamp((L - 1.4) / (dur - 3.2)) * n)));

    if (quoteBoxRef.current && quoteSpkRef.current && quoteTxtRef.current) {
      const activeChar = list[spotIdx] || list[0];
      const qp = easeOutCubic(clamp((L - 1.2) / 0.8));
      quoteBoxRef.current.style.opacity = String(qp * out);
      quoteBoxRef.current.style.borderColor = `${activeChar.color}66`;
      quoteSpkRef.current.textContent = `${activeChar.name} · ${activeChar.dir}`;
      quoteSpkRef.current.style.color = activeChar.color;
      quoteTxtRef.current.textContent = activeChar.line;
    }

    for (let i = 0; i < n; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const at = 0.45 + i * 0.42;
      const p = easeOutCubic(clamp((L - at) / 1.05));
      const outP = clamp((dur - L) / 0.7);
      const isFocused = L > 1.5 && i === spotIdx;
      const lift = isFocused ? -8 : 0;

      el.style.opacity = String(p * outP);
      el.style.transform = `translate3d(0, ${(1 - p) * 42 + lift}px, 0) scale(${0.92 + p * 0.08 + (isFocused ? 0.035 : 0)})`;
      el.style.clipPath = `inset(${(1 - p) * 100}% -15% -10% -15%)`;

      const g = glowRefs.current[i];
      if (g) {
        const gp = easeOutCubic(clamp((L - at - 0.15) / 1.4));
        g.style.opacity = String(gp * outP * (isFocused ? 1 : 0.65));
        g.style.transform = `scale(${0.75 + gp * 0.45 + (isFocused ? 0.18 : 0)})`;
      }

      const cone = coneRefs.current[i];
      if (cone) {
        const cp = easeOutCubic(clamp((L - at) / 1.1));
        cone.style.opacity = String(cp * outP * (isFocused ? 0.55 : 0.22));
      }

      const img = imgRefs.current[i];
      if (img) {
        const ip = easeOutCubic(clamp((L - at - 0.15) / 1.15));
        img.style.transform = `translate3d(0, ${(1 - ip) * 20}px, 0)`;
        img.style.filter = `blur(${(1 - ip) * 6}px)`;
      }

      const mk = maskRefs.current[i];
      const baseImg = baseImgRefs.current[i];
      if (mk && revealAt !== undefined) {
        const rp = easeInOutCubic(clamp((L - (revealAt + i * 0.26)) / 0.9));
        mk.style.opacity = String(1 - rp);
        mk.style.transform = `translate3d(0, ${-rp * 14}px, 0) scale(${1 + rp * 0.08})`;
        mk.style.filter = `blur(${rp * 7}px)`;
        if (baseImg) {
          baseImg.style.opacity = String(rp);
        }
      } else if (baseImg) {
        baseImg.style.opacity = '1';
      }
    }
  }, [start, end, list.length, revealAt]);

  return (
    <Scene start={start} end={end}>
      {/* 顶部乐队名与副标 */}
      <div className="absolute inset-x-0 top-[clamp(56px,8vh,84px)] flex flex-col items-center px-4">
        <div
          ref={headRef}
          className="text-[clamp(22px,4.2vw,54px)] font-semibold leading-none text-white"
          style={{ fontFamily: F_SERIF, opacity: 0, textShadow: `0 0 32px ${accent}88` }}
        >
          {band}
        </div>
        <div
          ref={tagRef}
          className="mt-1.5 text-center text-[clamp(10px,1.15vw,14px)] tracking-[0.2em] text-white/70"
          style={{ fontFamily: F_SANS, opacity: 0 }}
        >
          {tagline}
        </div>
        <div
          className="mt-2 h-px w-[min(520px,76vw)] origin-center"
          style={{ background: `linear-gradient(90deg, transparent, ${accent}, ${accent2}, transparent)` }}
        >
          <div
            ref={beamRef}
            className="h-full w-full origin-left"
            style={{ background: `linear-gradient(90deg, ${accent}, ${accent2})`, transform: 'scaleX(0)', opacity: 0 }}
          />
        </div>
      </div>

      {/* 五人同屏舞台（桌面与移动端均完整显示 5 位成员，不裁切） */}
      <div className="absolute inset-x-0 bottom-[clamp(108px,16vh,148px)] top-[clamp(116px,18.5vh,170px)] flex items-end justify-center px-2 sm:px-6">
        <div className="grid h-full w-full max-w-[1220px] grid-cols-5 items-end gap-[clamp(4px,1.4vw,22px)]">
          {list.map((c: Character, i) => (
            <div
              key={c.id}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="relative flex h-full flex-col items-center justify-end"
              style={{ opacity: 0 }}
            >
              {/* 顶部追光灯锥 */}
              <span
                ref={(el) => {
                  coneRefs.current[i] = el;
                }}
                className="pointer-events-none absolute -top-[18%] bottom-[16%] w-[135%]"
                style={{
                  opacity: 0,
                  background: `linear-gradient(180deg, ${c.color}44 0%, ${c.color}12 65%, transparent 100%)`,
                  clipPath: 'polygon(35% 0%, 65% 0%, 100% 100%, 0% 100%)',
                  filter: 'blur(8px)',
                }}
              />

              {/* 角色背光光晕 */}
              <span
                ref={(el) => {
                  glowRefs.current[i] = el;
                }}
                className="pointer-events-none absolute bottom-[22%] left-1/2 h-[58%] w-[140%] -translate-x-1/2 rounded-full"
                style={{
                  opacity: 0,
                  background: `radial-gradient(closest-side, ${c.color}66, ${c.color}18 52%, transparent 78%)`,
                  filter: 'blur(12px)',
                }}
              />

              {/* 立绘容器 */}
              <span
                ref={(el) => {
                  imgRefs.current[i] = el;
                }}
                className="relative block max-h-[68%] w-full max-w-[186px] will-change-transform"
                style={{ aspectRatio: '1150 / 1741' }}
              >
                <img
                  ref={(el) => {
                    baseImgRefs.current[i] = el;
                  }}
                  src={c.img}
                  alt={c.name}
                  className="absolute inset-0 h-full w-full object-contain object-bottom"
                  style={{
                    opacity: masked ? 0 : 1,
                    filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.65))',
                  }}
                />
                {masked && c.maskImg ? (
                  <span
                    ref={(el) => {
                      maskRefs.current[i] = el;
                    }}
                    className="absolute inset-0 block"
                  >
                    <img
                      src={c.maskImg}
                      alt=""
                      className="absolute inset-0 h-full w-full object-contain object-bottom"
                      style={{ filter: 'drop-shadow(0 10px 22px rgba(0,0,0,0.7))' }}
                    />
                  </span>
                ) : null}
              </span>

              {/* 角色档案铭牌 */}
              <div className="relative z-10 mt-1.5 w-full rounded-lg border border-white/10 bg-black/55 px-1.5 py-1.5 text-center backdrop-blur-md sm:px-2.5 sm:py-2">
                <div
                  className="mx-auto mb-1 h-[2px] w-[72%] rounded-full"
                  style={{ background: `linear-gradient(90deg, transparent, ${c.color}, transparent)` }}
                />
                <div
                  className="truncate text-[clamp(11px,1.55vw,21px)] font-semibold leading-tight text-white"
                  style={{ fontFamily: F_SERIF }}
                >
                  {c.name}
                </div>
                <div
                  className="mt-0.5 truncate text-[clamp(8px,0.88vw,11.5px)] uppercase tracking-[0.12em] text-white/60 sm:tracking-[0.18em]"
                  style={{ fontFamily: F_NUM }}
                >
                  <span className="sm:hidden">{c.code || c.romaji}</span>
                  <span className="hidden sm:inline">
                    {c.code ? `${c.code} · ${c.romaji}` : `${c.romaji} · ${c.color}`}
                  </span>
                </div>
                <div
                  className="mt-0.5 hidden truncate text-[clamp(8.5px,0.88vw,11.5px)] text-white/50 sm:block"
                  style={{ fontFamily: F_SANS }}
                >
                  {c.flower ? `${c.flower}（${c.flowerMeaning}）` : `${c.role} · ${c.filesCount} 份档案`}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 底部动态角色代表台词栏 */}
      <div
        ref={quoteBoxRef}
        className="pointer-events-none absolute bottom-[clamp(64px,9vh,88px)] left-1/2 z-30 flex w-[min(780px,92vw)] -translate-x-1/2 items-center justify-center gap-2.5 rounded-full border border-white/15 bg-black/65 px-4 py-1.5 text-center backdrop-blur-md"
        style={{ opacity: 0 }}
      >
        <span
          ref={quoteSpkRef}
          className="shrink-0 text-[clamp(10px,1.1vw,13px)] font-semibold tracking-[0.08em]"
          style={{ fontFamily: F_SANS }}
        />
        <span className="text-white/30">｜</span>
        <span
          ref={quoteTxtRef}
          className="truncate text-[clamp(10.5px,1.2vw,14.5px)] text-white/90"
          style={{ fontFamily: F_SERIF }}
        />
      </div>
    </Scene>
  );
}
