import { useCallback, useEffect, useRef, useState } from 'react';
import { clock } from './clock';
import { Backdrop } from './Backdrop';
import { ParticleStage } from './ParticleStage';
import { CHAPTERS, DURATION, chapterIndexAt, direct, posterLook } from './director';
import { PhotoLayer, FilmOverlay, type Photo } from './Stage';
import { Overture } from './scenes/Overture';
import { Title } from './scenes/Title';
import { SiteReveal } from './scenes/SiteReveal';
import { Scale } from './scenes/Scale';
import { Cast } from './scenes/Cast';
import { DualPerspective } from './scenes/DualPerspective';
import { Depth } from './scenes/Depth';
import { Features } from './scenes/Features';
import { Finale } from './scenes/Finale';
import { Explore } from './Explore';
import { useTick } from '../components/Reveal';
import { audio } from '../lib/audio';
import { clamp, fmtTime } from '../lib/ease';
import { CHARACTERS, SITE, STATS } from '../data/site';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

/* 10 张定制生成场景插画与官方主视觉按 10 幕剧情无缝交替 */
/* 背景层：官方截图 / KV / 海报帧（media/official）与原创场景插画交替，按章节节奏淡入淡出 */
const PHOTOS: Photo[] = [
  { src: 'images/scene-01-overture-rain.jpg', from: -2, to: 12.5, opacity: 0.44, zoom: 1.1 },
  { src: 'media/official/mygo-kv1-official.jpg', from: 10.5, to: 28.0, opacity: 0.34, zoom: 1.08 },
  { src: 'media/official/shot-001.jpg', from: 24.5, to: 42.0, opacity: 0.28, zoom: 1.08 },
  { src: 'images/scene-06-archive-sanctum.jpg', from: 40.5, to: 54.0, opacity: 0.38, zoom: 1.1 },
  { src: 'media/official/shot-004.jpg', from: 52.5, to: 68.0, opacity: 0.4, zoom: 1.12 },
  { src: 'media/official/shot-062.jpg', from: 66.5, to: 82.0, opacity: 0.46, zoom: 1.12 },
  { src: 'media/official/shot-064.jpg', from: 80.5, to: 95.0, opacity: 0.38, zoom: 1.1 },
  { src: 'media/official/shot-084.jpg', from: 93.5, to: 106.0, opacity: 0.3, zoom: 1.1 },
  { src: 'images/scene-09-red-threads.jpg', from: 104.5, to: 116.0, opacity: 0.32, zoom: 1.08 },
  { src: 'media/official/mujica-hero-kv.jpg', from: 114.5, to: 128.0, opacity: 0.42, zoom: 1.1 },
];

export function Player() {
  const [started, setStarted] = useState(false);
  const [explore, setExplore] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [chapter, setChapter] = useState(0);
  const [showUI, setShowUI] = useState(true);

  const barRef = useRef<HTMLDivElement>(null);
  const barFillRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const chapterRef = useRef<HTMLSpanElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef(0);

  /* ---------------- 时钟 ---------------- */
  useEffect(() => {
    clock.setDuration(DURATION);
    clock.start();
    posterLook();
    const off = clock.on((t) => {
      direct(t);
      const p = clamp(t / DURATION);
      if (barFillRef.current) barFillRef.current.style.width = `${(p * 100).toFixed(3)}%`;
      if (knobRef.current) knobRef.current.style.left = `${(p * 100).toFixed(3)}%`;
      if (timeRef.current) timeRef.current.textContent = `${fmtTime(t)} / ${fmtTime(DURATION)}`;
      const ci = chapterIndexAt(t);
      setChapter((prev) => (prev === ci ? prev : ci));
      if (t >= DURATION - 0.02) {
        setPlaying(false);
      }
    });
    return off;
  }, []);

  /* ---------------- 交互 ---------------- */
  const startPlayback = useCallback(
    async (fromSec = 0) => {
      setExplore(false);
      setStarted(true);
      try {
        await audio.start();
        audio.setMuted(muted);
      } catch {
        /* 音频不可用时静默播放 */
      }
      clock.seek(fromSec);
      clock.play();
      setPlaying(true);
    },
    [muted],
  );

  const toggle = useCallback(() => {
    if (!started) {
      void startPlayback(0);
      return;
    }
    if (clock.time >= DURATION - 0.02) {
      void startPlayback(0);
      return;
    }
    clock.toggle();
    setPlaying(clock.playing);
  }, [started, startPlayback]);

  const seekTo = useCallback((t: number) => {
    clock.seek(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (explore) return;
      if (e.code === 'Space' || e.key === 'k') {
        e.preventDefault();
        toggle();
      } else if (e.key === 'ArrowRight') {
        seekTo(clock.time + 5);
      } else if (e.key === 'ArrowLeft') {
        seekTo(clock.time - 5);
      } else if (e.key === 'm' || e.key === 'M') {
        setMuted((m) => {
          audio.setMuted(!m);
          return !m;
        });
      } else if (e.key === 'f' || e.key === 'F') {
        const el = document.documentElement;
        if (document.fullscreenElement) void document.exitFullscreen();
        else void el.requestFullscreen?.();
      } else if (e.key >= '1' && e.key <= '9') {
        const i = Number(e.key) - 1;
        if (CHAPTERS[i]) {
          if (!started) void startPlayback(CHAPTERS[i].start);
          else seekTo(CHAPTERS[i].start);
        }
      } else if (e.key === '0' && CHAPTERS[9]) {
        if (!started) void startPlayback(CHAPTERS[9].start);
        else seekTo(CHAPTERS[9].start);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle, seekTo, explore, started, startPlayback]);

  const onPointerMove = useCallback(() => {
    setShowUI(true);
    if (hideTimer.current) window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (clock.playing) setShowUI(false);
    }, 3000);
  }, []);

  useEffect(() => {
    if (!playing) {
      setShowUI(true);
      return;
    }
    hideTimer.current = window.setTimeout(() => setShowUI(false), 3000);
    return () => window.clearTimeout(hideTimer.current);
  }, [playing]);

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    audio.setMuted(m);
  };

  const goExplore = useCallback(() => {
    setExplore(true);
    clock.pause();
    setPlaying(false);
  }, []);

  /* ---------------- 探索模式 ---------------- */
  if (explore) {
    return (
      <Explore
        onReplay={() => {
          setExplore(false);
          if (!started) void startPlayback(0);
          else {
            clock.play();
            setPlaying(true);
          }
        }}
        onJumpToTime={(sec) => {
          void startPlayback(sec);
        }}
      />
    );
  }

  /* ---------------- 海报（开场） ---------------- */
  if (!started) {
    return (
      <div ref={rootRef} className="fixed inset-0 overflow-hidden bg-[#05070c]">
        <div className="absolute inset-0">
          <img
            src="images/scene-01-overture-rain.jpg"
            alt=""
            className="h-full w-full object-cover opacity-45"
            style={{ filter: 'saturate(0.95) contrast(1.06)' }}
          />
        </div>
        <div className="absolute inset-0" style={{ mixBlendMode: 'screen', opacity: 0.92 }}>
          <Backdrop />
        </div>
        <ParticleStage />
        <FilmOverlay />
        <Poster
          onPlay={() => void startPlayback(0)}
          onExplore={goExplore}
          onJumpChapter={(sec) => void startPlayback(sec)}
        />
      </div>
    );
  }

  /* ---------------- 放映中 ---------------- */
  return (
    <div
      ref={rootRef}
      className="fixed inset-0 overflow-hidden bg-[#05070c] select-none"
      onPointerMove={onPointerMove}
    >
      {/* 背景场景美术层 */}
      <div className="absolute inset-0">
        <PhotoLayer photos={PHOTOS} />
      </div>

      {/* GLSL 大气着色器 */}
      <div className="absolute inset-0" style={{ mixBlendMode: 'screen' }}>
        <Backdrop />
      </div>

      {/* 前景动态粒子与五线谱 */}
      <ParticleStage />

      {/* 顶部悬浮章节快切与模式栏 */}
      <div
        className={`absolute inset-x-0 top-[clamp(14px,3.2vh,44px)] z-50 flex items-center justify-between gap-2 px-3 pt-1.5 transition-opacity duration-500 sm:px-6 ${
          showUI || !playing ? 'opacity-100' : 'opacity-30 hover:opacity-100'
        }`}
      >
        <div className="flex items-center gap-1 overflow-x-auto rounded-full border border-white/12 bg-black/55 p-1 backdrop-blur-md no-bar">
          {CHAPTERS.map((c, idx) => {
            const active = idx === chapter;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => seekTo(c.start)}
                className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10.5px] tracking-[0.06em] transition ${
                  active ? 'bg-white font-semibold text-black' : 'text-white/65 hover:text-white'
                }`}
                style={{ fontFamily: F_SANS }}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={goExplore}
          className="shrink-0 rounded-full border border-[#79aede]/45 bg-black/60 px-3.5 py-1 text-[11px] font-medium tracking-[0.12em] text-[#b4d8f8] backdrop-blur-md transition hover:bg-[#79aede]/25"
          style={{ fontFamily: F_SANS }}
        >
          📂 交互预览 / 角色图鉴
        </button>
      </div>

      {/* 10 幕实时场景 */}
      <div className="absolute inset-0 z-20">
        <Overture />
        <Title />
        <SiteReveal />
        <Scale />
        <Cast
          start={53}
          end={67}
          band="MyGO!!!!!"
          accent="#77BBDD"
          accent2="#FFDD88"
          tagline="「就算迷路也没关系，哪怕迷路着也要前进。」"
          caption="MyGO!!!!! · 高松灯 / 千早爱音 / 要乐奈 / 长崎素世 / 椎名立希"
        />
        <Cast
          start={67}
          end={81}
          band="Ave Mujica"
          accent="#AA4477"
          accent2="#BB9955"
          masked
          revealAt={7.2}
          tagline="Oblivionis · Mortis · Doloris · Timoris · Amoris"
          caption="Ave Mujica · 丰川祥子 / 若叶睦 / 三角初华 / 八幡海铃 / 祐天寺若麦"
        />
        <DualPerspective start={81} end={94} />
        <Depth start={94} end={105} />
        <Features start={105} end={115} />
        <Finale
          start={115}
          end={126.5}
          onExplore={goExplore}
          onReplay={() => void startPlayback(0)}
        />
      </div>

      <FilmOverlay />

      {/* 转场光扫 */}
      <Sweep />

      {/* 底部控制条 */}
      <div
        className={`absolute inset-x-0 bottom-0 z-50 transition-opacity duration-500 ${
          showUI || !playing ? 'opacity-100' : 'opacity-0'
        }`}
      >
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/85 to-transparent" />
        <div className="relative px-3 pb-2.5 sm:px-6 sm:pb-4">
          {/* 进度条 */}
          <div
            ref={barRef}
            className="group relative mb-1.5 h-5 cursor-pointer"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              seekTo(((e.clientX - r.left) / r.width) * DURATION);
            }}
          >
            <div className="absolute inset-x-0 top-1/2 h-[3.5px] -translate-y-1/2 overflow-hidden rounded-full bg-white/20">
              <div
                ref={barFillRef}
                className="h-full rounded-full bg-gradient-to-r from-[#79aede] via-[#c093c5] to-[#AA4477]"
                style={{ width: '0%' }}
              />
            </div>
            <div
              ref={knobRef}
              className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white opacity-0 shadow-[0_0_10px_rgba(255,255,255,0.8)] transition-opacity group-hover:opacity-100"
              style={{ left: '0%' }}
            />
            {CHAPTERS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={`${c.label} · ${c.title}`}
                onClick={(e) => {
                  e.stopPropagation();
                  seekTo(c.start);
                }}
                className="absolute top-1/2 h-2.5 w-[2px] -translate-y-1/2 rounded-full bg-white/50 transition-colors hover:bg-white"
                style={{ left: `${(c.start / DURATION) * 100}%` }}
              />
            ))}
          </div>

          <div className="flex items-center gap-2.5 text-white/85 sm:gap-4">
            <button
              type="button"
              onClick={toggle}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 transition hover:bg-white/25 sm:h-9 sm:w-9"
              aria-label={playing ? '暂停' : '播放'}
            >
              {playing ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <rect x="6" y="5" width="4" height="14" rx="1" />
                  <rect x="14" y="5" width="4" height="14" rx="1" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <path d="M8 5.5v13l11-6.5z" />
                </svg>
              )}
            </button>

            <span
              ref={timeRef}
              className="shrink-0 text-[11px] tabular-nums text-white/65 sm:text-xs"
              style={{ fontFamily: F_NUM }}
            >
              00:00 / {fmtTime(DURATION)}
            </span>

            <span
              ref={chapterRef}
              className="min-w-0 flex-1 truncate text-[11px] tracking-[0.1em] text-white/70 sm:text-[13px]"
              style={{ fontFamily: F_SANS }}
            >
              {CHAPTERS[chapter].label} · {CHAPTERS[chapter].title}
            </span>

            <button
              type="button"
              onClick={toggleMute}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 sm:h-9 sm:w-9"
              aria-label={muted ? '取消静音' : '静音'}
            >
              {muted ? (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H3v6h3l5 4zM22 9l-6 6M16 9l6 6" />
                </svg>
              ) : (
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M11 5 6 9H3v6h3l5 4zM16 9a4 4 0 0 1 0 6M19 6a8 8 0 0 1 0 12" />
                </svg>
              )}
            </button>

            <a
              href={SITE.url}
              target="_blank"
              rel="noreferrer"
              className="hidden shrink-0 rounded-full border border-white/20 px-3.5 py-1.5 text-[11.5px] tracking-[0.12em] text-white/85 transition hover:bg-white/12 sm:inline-block"
              style={{ fontFamily: F_SANS }}
            >
              打开资料库 ↗
            </a>

            <button
              type="button"
              onClick={() => void document.documentElement.requestFullscreen?.()}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/10 transition hover:bg-white/20 sm:h-9 sm:w-9"
              aria-label="全屏"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4 fill-none stroke-current" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * 开场海报（Poster）
 * ------------------------------------------------------------------ */
function Poster({
  onPlay,
  onExplore,
  onJumpChapter,
}: {
  onPlay: () => void;
  onExplore: () => void;
  onJumpChapter: (sec: number) => void;
}) {
  return (
    <div className="absolute inset-0 z-20 flex flex-col items-center justify-center px-4 py-8">
      {/* 顶部双团官方 LOGO */}
      <div className="flex items-center gap-[clamp(12px,2.8vw,36px)]">
        <img
          src="brand/mygo-logo.svg"
          alt="It's MyGO!!!!!"
          className="w-[clamp(76px,14vw,165px)] drop-shadow-[0_0_26px_rgba(90,170,215,0.6)]"
        />
        <span className="text-[clamp(14px,2.2vw,28px)] font-light text-white/75" style={{ fontFamily: F_SERIF }}>
          ×
        </span>
        <img
          src="brand/mujica-logo.svg"
          alt="Ave Mujica"
          className="w-[clamp(94px,17vw,210px)] drop-shadow-[0_0_28px_rgba(210,80,140,0.55)]"
        />
      </div>

      <h1
        className="mt-[clamp(12px,2.6vh,28px)] text-center text-[clamp(22px,4.4vw,56px)] font-semibold leading-tight text-white"
        style={{ fontFamily: F_SERIF, textShadow: '0 4px 44px rgba(0,0,0,0.75)' }}
      >
        MyGO!!!!! × Ave Mujica
        <span className="ml-[0.3em] text-[0.62em] tracking-[0.2em] text-white/90">资料库</span>
      </h1>

      <p
        className="mt-[clamp(6px,1.5vh,14px)] max-w-[88vw] text-center text-[clamp(12px,1.5vw,19px)] font-light tracking-[0.14em] text-white/80"
        style={{ fontFamily: F_SANS }}
      >
        {SITE.subtitle}
      </p>

      {/* 核心档案指标 */}
      <div
        className="mt-[clamp(10px,2vh,20px)] flex flex-wrap items-center justify-center gap-x-[clamp(10px,1.8vw,20px)] gap-y-1 rounded-full border border-white/15 bg-black/45 px-5 py-1.5 text-[clamp(10px,1.2vw,14px)] tracking-[0.16em] text-white/75 backdrop-blur-md"
        style={{ fontFamily: F_SANS }}
      >
        <span>
          <b className="text-[#79aede]" style={{ fontFamily: F_NUM }}>
            {STATS.files}
          </b>{' '}
          个核验文件
        </span>
        <span className="text-white/25">·</span>
        <span>
          <b className="text-[#c093c5]" style={{ fontFamily: F_NUM }}>
            {STATS.dirs}
          </b>{' '}
          个目录
        </span>
        <span className="text-white/25">·</span>
        <span>
          <b className="text-[#c9a227]" style={{ fontFamily: F_NUM }}>
            {STATS.mb}
          </b>{' '}
          MB 文本
        </span>
        <span className="text-white/25">·</span>
        <span>
          <b className="text-[#77DD77]" style={{ fontFamily: F_NUM }}>
            26
          </b>{' '}
          话动画 +{' '}
          <b className="text-[#FF8899]" style={{ fontFamily: F_NUM }}>
            133
          </b>{' '}
          章手游对白
        </span>
      </div>

      {/* 10 位角色立绘缩略横幅 */}
      <div className="mt-[clamp(12px,2.4vh,24px)] flex max-w-[92vw] items-center justify-center gap-1.5 sm:gap-2.5">
        {CHARACTERS.map((c) => (
          <div
            key={c.id}
            onClick={onExplore}
            title={`${c.name} (${c.band} · ${c.role})`}
            className="group relative h-[clamp(44px,6.8vh,68px)] w-[clamp(28px,4.2vw,46px)] cursor-pointer overflow-hidden rounded-lg border border-white/15 bg-black/55 transition hover:-translate-y-1 hover:border-white/50"
          >
            <div
              className="absolute inset-x-0 bottom-0 h-1"
              style={{ background: c.color }}
            />
            <img src={c.img} alt={c.name} className="h-full w-full object-contain object-top pt-1" />
          </div>
        ))}
      </div>

      {/* 主播放按钮与交互预览入口 */}
      <div className="mt-[clamp(14px,2.8vh,30px)] flex flex-wrap items-center justify-center gap-3.5">
        <button
          type="button"
          onClick={onPlay}
          className="group relative flex items-center gap-3 rounded-full bg-white px-7 py-3 text-[clamp(12.5px,1.35vw,15px)] font-semibold tracking-[0.18em] text-black shadow-[0_0_38px_rgba(121,174,222,0.55)] transition hover:scale-[1.03]"
          style={{ fontFamily: F_SANS }}
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
            <path d="M8 5.5v13l11-6.5z" />
          </svg>
          <span>播放官方宣传片 ({fmtTime(DURATION)})</span>
        </button>

        <button
          type="button"
          onClick={onExplore}
          className="rounded-full border border-white/25 bg-black/55 px-6 py-3 text-[clamp(12px,1.3vw,14.5px)] font-medium tracking-[0.16em] text-white/90 backdrop-blur-md transition hover:border-white/50 hover:bg-white/15"
          style={{ fontFamily: F_SANS }}
        >
          📂 交互式资料库 &amp; 角色图鉴
        </button>
      </div>

      {/* 10 幕分镜直达胶囊 */}
      <div className="mt-[clamp(12px,2.2vh,22px)] flex max-w-[92vw] flex-wrap items-center justify-center gap-1.5">
        {CHAPTERS.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => onJumpChapter(c.start)}
            className="rounded-full border border-white/10 bg-black/40 px-2.5 py-0.5 text-[10px] tracking-[0.08em] text-white/55 transition hover:border-white/35 hover:text-white/90"
            style={{ fontFamily: F_SANS }}
          >
            {c.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ *
 * 章节之间的光扫
 * ------------------------------------------------------------------ */
function Sweep() {
  const ref = useRef<HTMLDivElement>(null);
  useTick((t) => {
    const el = ref.current;
    if (!el) return;
    const WIPES = [
      { at: 66.6, dur: 1.4, c1: '#2a0d18', c2: '#AA4477' },
      { at: 80.6, dur: 1.3, c1: '#142030', c2: '#779977' },
      { at: 114.6, dur: 1.5, c1: '#0b1a26', c2: '#4a7fb5' },
    ];
    let opacity = 0;
    let tf = 'translate3d(0,0,0)';
    let bg = 'transparent';
    for (const w of WIPES) {
      const p = clamp((t - w.at) / w.dur);
      if (p <= 0 || p >= 1) continue;
      opacity = 1;
      bg = `linear-gradient(90deg, ${w.c1}, ${w.c2})`;
      if (p < 0.45) {
        const e = p / 0.45;
        tf = `translate3d(0,0,0) scaleX(${e.toFixed(3)})`;
      } else {
        const e = (p - 0.45) / 0.55;
        tf = `translate3d(${((1 - e) * 100).toFixed(2)}%, 0, 0) scaleX(1)`;
      }
    }
    el.style.opacity = String(opacity * 0.88);
    el.style.transform = tf;
    el.style.background = bg;
  }, []);
  return (
    <div
      ref={ref}
      className="pointer-events-none absolute inset-0 z-[35] origin-left opacity-0"
      style={{ mixBlendMode: 'screen' }}
    />
  );
}
