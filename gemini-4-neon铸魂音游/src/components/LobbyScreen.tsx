import React, { useEffect, useMemo, useRef, useState } from 'react';
import type { ChartData, DiffLevel, PlatformId } from '../data/chartsData';
import { CHART_ORDER, CHARTS } from '../data/chartsData';
import {
  LOBBY_BG_URL,
  PORTRAIT_URLS,
  SONG_META,
  SONG_SECTIONS,
  STAGE_BG_URLS,
  WAVEFORM_512,
} from '../data/songMeta';
import { LYRIC_LINES } from '../data/lyricsData';
import type { GameSettings, RecordMap, UiThemeId } from '../state/settings';
import { formatKeyCode, getChartId, SFX_PACKS, UI_THEMES } from '../state/settings';
import { sfxEngine } from '../audio/sfxEngine';
import {
  AutoClockIcon,
  BookIcon,
  CompassIcon,
  GearIcon,
  KeyboardIcon,
  MobileIcon,
  PauseIcon,
  PlayIcon,
  ScaleIcon,
  TuningForkIcon,
} from './BrassIcons';

interface LobbyScreenProps {
  platform: PlatformId;
  recommendedPlatform: PlatformId;
  level: DiffLevel;
  autoPlay: boolean;
  startSectionSec: number;
  settings: GameSettings;
  records: RecordMap;
  previewPlaying: boolean;
  previewTime: number;
  onSelectPlatform: (p: PlatformId) => void;
  onSelectLevel: (lv: DiffLevel) => void;
  onSelectStartSection: (sec: number) => void;
  onToggleAuto: (next: boolean) => void;
  onChangeTheme: (theme: UiThemeId) => void;
  onTogglePreview: () => void;
  onSeekPreview: (sec: number) => void;
  onStart: () => void;
  onOpenSfx: () => void;
  onOpenSettings: () => void;
  onOpenLibretto: () => void;
}

const LEVELS: DiffLevel[] = [12, 23, 29];

const MEDALLION_STYLE: Record<
  DiffLevel,
  { name: string; color: string; rim: string; grad: string; glow: string }
> = {
  12: {
    name: 'HARD',
    color: '#FAD080',
    rim: '#E3A442',
    grad: 'radial-gradient(circle at 30% 25%, #5C3D18 0%, #2C1D0C 62%, #170F07 100%)',
    glow: 'rgba(234, 169, 79, 0.36)',
  },
  23: {
    name: 'EXPERT',
    color: '#FFAA94',
    rim: '#E25E44',
    grad: 'radial-gradient(circle at 30% 25%, #662219 0%, #31110D 62%, #190907 100%)',
    glow: 'rgba(226, 94, 68, 0.42)',
  },
  29: {
    name: 'MASTER',
    color: '#E6D4FF',
    rim: '#A982F5',
    grad: 'radial-gradient(circle at 30% 25%, #3C2466 0%, #1F1238 58%, #100920 100%)',
    glow: 'rgba(169, 130, 245, 0.46)',
  },
};

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export const LobbyScreen: React.FC<LobbyScreenProps> = ({
  platform,
  recommendedPlatform,
  level,
  autoPlay,
  startSectionSec,
  settings,
  records,
  previewPlaying,
  previewTime,
  onSelectPlatform,
  onSelectLevel,
  onSelectStartSection,
  onToggleAuto,
  onChangeTheme,
  onTogglePreview,
  onSeekPreview,
  onStart,
  onOpenSfx,
  onOpenSettings,
  onOpenLibretto,
}) => {
  const atmosCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const haloCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const jacketWrapRef = useRef<HTMLDivElement | null>(null);

  const [bgParallax, setBgParallax] = useState({ x: 0, y: 0 });
  const [tilt, setTilt] = useState({ rx: 0, ry: 0, gx: 50, gy: 35 });

  const chartId = getChartId(platform, level);
  const activeChart: ChartData = CHARTS[chartId];
  const activeRecord = records[chartId];
  const activePack = SFX_PACKS.find((p) => p.id === settings.sfxPack) ?? SFX_PACKS[0];

  const previewSec = useMemo(() => {
    if (!previewPlaying) return null;
    return SONG_SECTIONS.find((s) => previewTime >= s.start && previewTime < s.end) ?? SONG_SECTIONS[2];
  }, [previewPlaying, previewTime]);

  const previewLyric = useMemo(() => {
    if (!previewPlaying) {
      return {
        text: "You can't shoot a theorem, can't hang an axiom.",
        zh: '你无法枪决一条定理，无法绞死一条公理。',
      };
    }
    const found = LYRIC_LINES.find((l) => previewTime >= l.start - 0.15 && previewTime <= l.end + 0.4);
    return found
      ? { text: found.text, zh: found.zh }
      : { text: 'Ein neues Gespenst geht um in Europa.', zh: '一个新的幽灵，在欧洲上空游荡。' };
  }, [previewPlaying, previewTime]);

  // Smooth 88-bar waveform ribbon
  const waveBars = useMemo(() => {
    const out: { amp: number; color: string }[] = [];
    const total = 88;
    const chunk = WAVEFORM_512.length / total;
    for (let i = 0; i < total; i++) {
      const a = Math.floor(i * chunk);
      const b = Math.min(WAVEFORM_512.length, Math.floor((i + 1) * chunk));
      let mx = 0;
      for (let k = a; k < b; k++) mx = Math.max(mx, WAVEFORM_512[k]);
      const sec = (i / total) * SONG_META.duration;
      const s = SONG_SECTIONS.find((x) => sec >= x.start && sec < x.end) ?? SONG_SECTIONS[0];
      const color =
        s.faction === 'marx' ? '#E47254' :
        s.faction === 'dmitri' ? '#6CC4F2' :
        s.faction === 'chorus' ? '#E8C778' : '#A4B2BC';
      out.push({ amp: mx, color });
    }
    return out;
  }, []);

  // Warm floating salon dust motes (left) + moonlight frost (right)
  useEffect(() => {
    const canvas = atmosCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const motes = Array.from({ length: 44 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      vy: -(0.005 + Math.random() * 0.015),
      vx: (Math.random() - 0.5) * 0.004,
      r: 0.9 + Math.random() * 2.2,
      ph: Math.random() * Math.PI * 2,
      warm: i % 2 === 0,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(window.innerWidth * dpr);
      canvas.height = Math.round(window.innerHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    let last = performance.now() / 1000;
    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now() / 1000;
      const dt = Math.min(0.05, now - last);
      last = now;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const m of motes) {
        m.y += m.vy * dt;
        m.x += m.vx * dt;
        if (m.y < -0.04) { m.y = 1.04; m.x = Math.random(); }
        if (m.x < -0.02) m.x = 1.02;
        if (m.x > 1.02) m.x = -0.02;
        const al = 0.14 + 0.34 * (0.5 + 0.5 * Math.sin(now * 1.4 + m.ph));
        const isWarm = m.x < 0.52 ? true : m.x > 0.65 ? false : m.warm;
        ctx.fillStyle = isWarm ? `rgba(248, 198, 128, ${al})` : `rgba(176, 224, 255, ${al * 0.9})`;
        ctx.beginPath();
        ctx.arc(m.x * w + Math.sin(now * 0.6 + m.ph) * 12, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
    };
  }, []);

  // Radial 64-petal golden/blue audio halo orbiting the record jacket!
  useEffect(() => {
    const canvas = haloCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    const sz = 460;
    canvas.width = sz;
    canvas.height = sz;

    const loop = () => {
      raf = requestAnimationFrame(loop);
      const now = performance.now() / 1000;
      ctx.clearRect(0, 0, sz, sz);
      const cx = sz * 0.5;
      const cy = sz * 0.5;
      const baseR = 166;

      // Delicate antique brass astronomical orbits
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 198, 126, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(cx, cy, baseR + 28, 0, Math.PI * 2); ctx.stroke();

      ctx.translate(cx, cy);
      ctx.rotate(now * (previewPlaying ? 0.14 : 0.03));
      ctx.strokeStyle = 'rgba(154, 214, 248, 0.18)';
      ctx.setLineDash([2, 8]);
      ctx.beginPath(); ctx.arc(0, 0, baseR + 40, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);

      // 64 delicate radial waveform petals reacting smoothly to real Suno waveform!
      const wfIdxBase = Math.floor(((previewPlaying ? previewTime : SONG_META.previewStart) / SONG_META.duration) * WAVEFORM_512.length);
      const petals = 64;
      for (let i = 0; i < petals; i++) {
        const a = (i / petals) * Math.PI * 2;
        const sample = WAVEFORM_512[(wfIdxBase + i * 2) % WAVEFORM_512.length] ?? 0.3;
        const anim = previewPlaying
          ? 0.45 + 0.55 * Math.sin(now * 6.5 + i * 0.65)
          : 0.25 + 0.15 * Math.sin(now * 1.4 + i * 0.4);
        const len = 4 + sample * (previewPlaying ? 34 : 13) * anim;
        const x0 = Math.cos(a) * (baseR + 4);
        const y0 = Math.sin(a) * (baseR + 4);
        const x1 = Math.cos(a) * (baseR + 4 + len);
        const y1 = Math.sin(a) * (baseR + 4 + len);
        const isWarm = Math.cos(a) < 0;
        ctx.strokeStyle = isWarm
          ? `rgba(238, 176, 108, ${previewPlaying ? 0.55 : 0.24})`
          : `rgba(136, 208, 248, ${previewPlaying ? 0.55 : 0.24})`;
        ctx.lineWidth = i % 4 === 0 ? 2 : 1.2;
        ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
      }
      ctx.restore();
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [previewPlaying, previewTime]);

  const maxDensity = Math.max(4, ...activeChart.densityBars);
  const progressRatio = previewTime / SONG_META.duration;
  const activeBgUrl = previewSec ? STAGE_BG_URLS[previewSec.bg] : LOBBY_BG_URL;

  const handleJacketMove = (ev: React.MouseEvent<HTMLDivElement>) => {
    const el = jacketWrapRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const u = (ev.clientX - r.left) / r.width;
    const v = (ev.clientY - r.top) / r.height;
    setTilt({
      rx: (0.5 - v) * 10,
      ry: (u - 0.5) * 12,
      gx: Math.round(u * 100),
      gy: Math.round(v * 100),
    });
  };

  return (
    <div
      className="relative min-h-screen w-full overflow-x-clip bg-[var(--sf-bg)] text-[var(--sf-ink)]"
      onMouseMove={(e) => {
        if (window.innerWidth < 1024) return;
        setBgParallax({
          x: -(e.clientX / window.innerWidth - 0.5) * 16,
          y: -(e.clientY / window.innerHeight - 0.5) * 10,
        });
      }}
    >
      {/* FULL-BLEED PAINTED OPERA SALON BACKDROP */}
      <div
        className="pointer-events-none fixed inset-0 bg-cover bg-center transition-[background-image,opacity] duration-1000"
        style={{
          backgroundImage: `url('${LOBBY_BG_URL}')`,
          opacity: previewSec ? 0.28 : 0.62,
          transform: `translate3d(${bgParallax.x}px, ${bgParallax.y}px, 0) scale(1.03)`,
        }}
      />
      {previewSec && (
        <div
          className="pointer-events-none fixed inset-0 bg-cover bg-center transition-all duration-700"
          style={{
            backgroundImage: `url('${activeBgUrl}')`,
            opacity: 0.42,
            transform: `translate3d(${bgParallax.x}px, ${bgParallax.y}px, 0) scale(1.04)`,
          }}
        />
      )}

      {/* Soft cinematic chiaroscuro scrim (preserves rich painting warmth on edges, keeps right typography luminous!) */}
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'radial-gradient(ellipse 95% 80% at 28% 46%, rgba(16,12,10,0.22) 0%, rgba(13,10,9,0.68) 62%, rgba(9,7,6,0.92) 100%)',
        }}
      />
      <div
        className="pointer-events-none fixed inset-0"
        style={{
          background:
            'linear-gradient(105deg, rgba(28,16,12,0.18) 0%, rgba(13,10,9,0.52) 48%, rgba(10,12,17,0.82) 100%)',
        }}
      />
      <canvas ref={atmosCanvasRef} className="pointer-events-none fixed inset-0 h-full w-full" />

      {/* ==================== FLOATING BORDERLESS SALON HEADER ==================== */}
      <header className="relative z-20 mx-auto flex max-w-[1420px] flex-wrap items-center justify-between gap-3 px-5 pt-4 pb-2 sm:px-8 sm:pt-5">
        {/* Subtle engraved theater seal */}
        <div className="flex items-center gap-3">
          <span
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#1C1611]/75 text-[var(--sf-accent)] shadow-lg backdrop-blur-md"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.45), 0 6px 18px rgba(0,0,0,0.45)' }}
          >
            <ScaleIcon size={19} />
          </span>
          <div className="leading-tight">
            <div className="font-display text-sm font-bold tracking-[0.26em] text-[#FFF8E8]">
              SOULFORGER
            </div>
            <div className="font-editorial text-xs italic text-[#EAE0CC]/72">
              Opera Rhythm Recital · No. I
            </div>
          </div>
        </div>

        {/* Floating medallion action bar + 3 tactile theme wax dots */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* 3 quick UI theme swatches */}
          <div
            className="hidden items-center gap-1.5 rounded-full bg-[#14100D]/70 px-2.5 py-1.5 backdrop-blur-md md:flex"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.12)' }}
            title="切换沙龙主题材质"
          >
            {UI_THEMES.map((th) => {
              const active = settings.uiTheme === th.id;
              return (
                <button
                  key={th.id}
                  type="button"
                  onClick={() => { onChangeTheme(th.id); sfxEngine.play('uiClick', settings); }}
                  aria-label={`切换主题：${th.name}`}
                  title={th.name}
                  className="h-4 w-4 rounded-full transition-transform hover:scale-125"
                  style={{
                    backgroundColor: th.accent,
                    boxShadow: active ? '0 0 0 2px #14100D, 0 0 0 3.5px #FFFFFF' : 'inset 0 1px 2px rgba(255,255,255,0.45)',
                    transform: active ? 'scale(1.12)' : undefined,
                  }}
                />
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => { sfxEngine.play('uiClick', settings); onOpenSfx(); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181310]/76 px-3.5 py-2 text-xs font-semibold text-[#FAF4E8] shadow-md backdrop-blur-md transition hover:bg-[#261E18]"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.36)' }}
          >
            <TuningForkIcon size={15} className="text-[var(--sf-accent)]" />
            <span>留声调音</span>
            <span className="hidden text-[#E8DEC8]/68 sm:inline">· {activePack.name}</span>
          </button>

          <button
            type="button"
            onClick={() => { sfxEngine.play('uiClick', settings); onOpenSettings(); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181310]/76 px-3.5 py-2 text-xs font-semibold text-[#FAF4E8] shadow-md backdrop-blur-md transition hover:bg-[#261E18]"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.16)' }}
          >
            <GearIcon size={15} className="text-[var(--sf-secondary)]" />
            <span>舞台工坊</span>
            <span className="hidden font-mono text-xs text-[var(--sf-secondary)] sm:inline">{settings.noteSpeed.toFixed(1)}</span>
          </button>

          <button
            type="button"
            onClick={() => { sfxEngine.play('uiClick', settings); onOpenLibretto(); }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#181310]/76 px-3.5 py-2 text-xs font-semibold text-[#FAF4E8] shadow-md backdrop-blur-md transition hover:bg-[#261E18]"
            style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.16)' }}
          >
            <BookIcon size={15} className="text-[#F09274]" />
            <span>蓝书典籍</span>
          </button>
        </div>
      </header>

      {/* ==================== FIRST SCREEN: FULL-STAGE THEATRICAL SHOWCASE ==================== */}
      <main className="relative z-10 mx-auto max-w-[1420px] overflow-x-clip px-4 pt-3 pb-14 sm:px-8 lg:pt-4">
        <section className="grid min-h-[calc(100vh-116px)] items-center gap-8 lg:grid-cols-12 lg:gap-12">
          {/* LEFT 5 COLS: TACTILE VINYL RECORD + 3D PARALLAX HARDCOVER JACKET */}
          <div className="flex min-w-0 flex-col items-center lg:col-span-5">
            <div className="relative flex w-full max-w-[420px] items-center justify-center overflow-visible py-5 sm:py-6">
              {/* Real-time 64-petal radial audio halo */}
              <canvas
                ref={haloCanvasRef}
                className="pointer-events-none absolute top-1/2 left-1/2 h-[330px] w-[330px] -translate-x-1/2 -translate-y-1/2 opacity-95 sm:h-[440px] sm:w-[440px]"
                aria-hidden="true"
              />

              {/* Record sleeve + peeking spinning vinyl disc! */}
              <div
                ref={jacketWrapRef}
                onMouseMove={handleJacketMove}
                onMouseLeave={() => setTilt({ rx: 0, ry: 0, gx: 50, gy: 35 })}
                onClick={onTogglePreview}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTogglePreview(); } }}
                aria-label={previewPlaying ? '暂停原曲试听' : '点击唱片试听原曲'}
                className="group relative flex w-[66%] max-w-[310px] cursor-pointer items-center justify-center sm:w-[74%]"
                style={{ perspective: '900px' }}
              >
                {/* Sliding glossy black vinyl LP peeking out to the right */}
                <div
                  className={`pointer-events-none absolute top-1/2 aspect-square w-[92%] -translate-y-1/2 rounded-full transition-all duration-700 ease-out ${
                    previewPlaying
                      ? 'right-[-28%] opacity-100 sm:right-[-38%]'
                      : 'right-[-15%] opacity-88 group-hover:right-[-24%]'
                  }`}
                  style={{ boxShadow: '0 18px 46px rgba(0,0,0,0.82), inset 0 0 0 1px rgba(255,246,224,0.14)' }}
                >
                  <div
                    className={`vinyl-grooves relative flex h-full w-full items-center justify-center rounded-full ${
                      previewPlaying ? 'vinyl-disc-spin' : 'vinyl-disc-idle'
                    }`}
                  >
                    {/* Embossed brass center label */}
                    <div className="relative h-[34%] w-[34%] overflow-hidden rounded-full border-2 border-[#E3C27A]/80 shadow-inner">
                      <img src={SONG_META.coverUrl} alt="" className="h-full w-full object-cover opacity-85" />
                      <div className="absolute inset-0 bg-[#1B140C]/30" />
                      <div className="absolute top-1/2 left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#0D0A09] ring-1 ring-[#F5D688]" />
                    </div>
                  </div>
                </div>

                {/* 3D tilted hardcover oil-painting jacket with live foil specular sweep */}
                <div
                  className="relative z-10 w-full overflow-hidden rounded-lg transition-transform duration-200 ease-out"
                  style={{
                    transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) translateX(${previewPlaying ? '-10%' : '-4%'})`,
                    boxShadow:
                      '0 28px 64px rgba(0, 0, 0, 0.85), 0 0 0 1px rgba(236, 206, 138, 0.52), inset 0 1px 0 rgba(255,252,240,0.45)',
                  }}
                >
                  <img
                    src={SONG_META.coverUrl}
                    alt="《铸魂者》黑胶唱片精装封面"
                    className="aspect-square w-full object-cover transition duration-500 group-hover:scale-[1.03]"
                  />
                  {/* Interactive satin foil highlight */}
                  <div
                    className="pointer-events-none absolute inset-0 transition-opacity duration-300"
                    style={{
                      background: `radial-gradient(circle at ${tilt.gx}% ${tilt.gy}%, rgba(255,248,225,0.22) 0%, transparent 56%)`,
                    }}
                  />
                  {/* Soft book spine crease on far left */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-0 w-3"
                    style={{
                      background: 'linear-gradient(90deg, rgba(0,0,0,0.45), rgba(255,250,235,0.16) 45%, transparent)',
                    }}
                  />
                  {/* Floating play/pause badge on hover */}
                  <div className="absolute right-3 bottom-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#15110E]/82 text-[#FAE5A8] shadow-lg backdrop-blur-md transition group-hover:scale-110" style={{ boxShadow: 'inset 0 0 0 1px rgba(245,206,107,0.55)' }}>
                    {previewPlaying ? <PauseIcon size={14} /> : <PlayIcon size={14} />}
                  </div>
                </div>
              </div>
            </div>

            {/* Poetic quote + Borderless clickable 88-bar waveform preview ribbon */}
            <div className="mt-1 w-full max-w-[400px] text-center">
              <p className="font-editorial text-[16px] italic leading-snug text-[#FFF9EC] drop-shadow">
                “{previewLyric.text}”
              </p>
              <p className="mt-0.5 text-xs text-[var(--sf-accent)]">{previewLyric.zh}</p>

              <div className="mt-4 flex items-center gap-3">
                <button
                  type="button"
                  onClick={onTogglePreview}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/[0.09] text-[#FFF6DC] transition hover:bg-white/[0.18]"
                  aria-label={previewPlaying ? '暂停试听' : '播放试听'}
                >
                  {previewPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
                </button>
                <div
                  className="flex h-9 flex-1 cursor-pointer items-center gap-[1.8px]"
                  onClick={(e) => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    onSeekPreview(Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)) * SONG_META.duration);
                  }}
                  title="点击波形任意位置试听"
                >
                  {waveBars.map((wb, i) => {
                    const passed = previewPlaying && i / waveBars.length <= progressRatio;
                    return (
                      <span
                        key={i}
                        className="flex-1 rounded-full transition-opacity"
                        style={{
                          height: `${Math.max(12, Math.round(wb.amp * 100))}%`,
                          backgroundColor: passed ? '#FFF9E2' : wb.color,
                          opacity: passed ? 0.98 : 0.40 + wb.amp * 0.48,
                        }}
                      />
                    );
                  })}
                </div>
                <span className="shrink-0 font-mono text-xs text-[#E8DEC8]/75 tabular-nums">
                  {fmt(previewPlaying ? previewTime : SONG_META.previewStart)}
                </span>
              </div>
            </div>
          </div>

          {/* RIGHT 7 COLS: OPEN, BORDERLESS OPERA RECITAL CONSOLE */}
          <div className="flex min-w-0 flex-col gap-5 sm:gap-6 lg:col-span-7 lg:pl-4">
            {/* Title Monument (Directly over dark atmospheric backdrop — NO enclosing card!) */}
            <div>
              <div className="font-editorial text-sm italic tracking-[0.2em] text-[var(--sf-accent)]">
                Ein neues Gespenst · 三语哲学说唱交响
              </div>
              <div className="mt-1 flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <h1 className="title-foil text-5xl font-black tracking-[0.12em] sm:text-7xl">
                  {SONG_META.title}
                </h1>
                <span className="font-display text-xl font-bold tracking-[0.28em] text-[#F5EFE3]/78 sm:text-2xl">
                  {SONG_META.englishTitle}
                </span>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-x-3.5 gap-y-1 text-xs text-[#EFE5D2]/80">
                <span className="font-mono"><strong className="text-white">88</strong> BPM</span>
                <span className="opacity-35">·</span>
                <span className="font-mono"><strong className="text-white">4:13</strong></span>
                <span className="opacity-35">·</span>
                <span className="font-editorial text-sm italic text-[#F8E7BF]">B♭ Minor</span>
                <span className="opacity-35">·</span>
                <span>Marx <span className="opacity-65">(德)</span> × Dmitri <span className="opacity-65">(俄)</span> × Choir <span className="opacity-65">(英)</span></span>
              </div>
            </div>

            {/* Dual-Platform Sculpted Brass Pill Switcher */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div
                className="inline-flex rounded-full bg-[#120F0D]/80 p-1 backdrop-blur-md"
                style={{ boxShadow: 'inset 0 2px 6px rgba(0,0,0,0.6), 0 0 0 1px rgba(255,248,232,0.12)' }}
              >
                {(
                  [
                    { id: 'pc' as PlatformId, label: '电脑版 · PC', icon: <KeyboardIcon size={15} />, col: '#E8835C' },
                    { id: 'mobile' as PlatformId, label: '手机版 · MOBILE', icon: <MobileIcon size={15} />, col: '#6FC6F5' },
                  ] as const
                ).map((pl) => {
                  const active = platform === pl.id;
                  return (
                    <button
                      key={pl.id}
                      type="button"
                      onClick={() => { onSelectPlatform(pl.id); sfxEngine.play('uiClick', settings); }}
                      className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold transition-all sm:px-5"
                      style={{
                        background: active
                          ? 'linear-gradient(135deg, rgba(255,248,232,0.16) 0%, rgba(255,248,232,0.06) 100%)'
                          : 'transparent',
                        color: active ? '#FFFFFF' : 'rgba(235,225,208,0.64)',
                        boxShadow: active ? `inset 0 0 0 1px ${pl.col}99, 0 4px 14px rgba(0,0,0,0.45)` : 'none',
                      }}
                    >
                      <span style={{ color: active ? pl.col : 'currentColor' }}>{pl.icon}</span>
                      <span className="whitespace-nowrap">{pl.label}</span>
                      {recommendedPlatform === pl.id && (
                        <span className="hidden rounded-full bg-white/10 px-1.5 py-0.5 text-xs font-normal text-[var(--sf-accent)] sm:inline">
                          推荐
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              <span className="text-xs text-[#E8DEC8]/70">
                {platform === 'pc' ? '6 键防鬼键 · 可选键鼠圆规联动' : '12 轨自由变宽 · 仅 29 需多指'}
              </span>
            </div>

            {/* THREE SCULPTED WAX-SEAL / CUT-GEM DIFFICULTY MEDALLIONS */}
            <div className="grid grid-cols-3 gap-3 sm:gap-5">
              {LEVELS.map((lv) => {
                const cid = getChartId(platform, lv);
                const c = CHARTS[cid];
                const rec = records[cid];
                const m = MEDALLION_STYLE[lv];
                const active = level === lv;
                const fTag =
                  platform === 'mobile'
                    ? lv === 29 ? '3–4 指多押' : '纯双指 ≤2F'
                    : lv === 12 ? '6K 入门' : '6K · 键鼠';

                return (
                  <button
                    key={lv}
                    type="button"
                    onClick={() => {
                      onSelectLevel(lv);
                      sfxEngine.play(lv === 29 ? 'critTap' : 'tapPerfect', settings);
                    }}
                    className={`group relative flex flex-col items-center rounded-2xl px-2.5 py-4 text-center transition-all duration-200 sm:px-4 sm:py-5 ${
                      active ? '-translate-y-1 scale-[1.03]' : 'opacity-78 hover:opacity-100 hover:-translate-y-0.5'
                    }`}
                    style={{
                      background: active
                        ? m.grad
                        : 'linear-gradient(180deg, rgba(25,20,18,0.68) 0%, rgba(14,12,11,0.52) 100%)',
                      boxShadow: active
                        ? `0 18px 42px ${m.glow}, inset 0 0 0 1.5px ${m.rim}, inset 0 1px 0 rgba(255,252,240,0.35)`
                        : 'inset 0 0 0 1px rgba(255,248,232,0.11), 0 8px 22px rgba(0,0,0,0.35)',
                    }}
                  >
                    {/* Top carved ribbon label */}
                    <span
                      className="font-display text-xs font-extrabold tracking-[0.2em]"
                      style={{ color: active ? m.color : 'rgba(240,232,216,0.68)' }}
                    >
                      {m.name}
                    </span>

                    {/* Circular wax-seal inner ring cradling the level numeral */}
                    <div
                      className="my-2 flex h-16 w-16 items-center justify-center rounded-full transition-transform duration-200 group-hover:scale-105 sm:h-[74px] sm:w-[74px]"
                      style={{
                        background: active
                          ? 'radial-gradient(circle at 35% 30%, rgba(255,250,235,0.16), rgba(0,0,0,0.35))'
                          : 'rgba(0,0,0,0.28)',
                        boxShadow: active
                          ? `inset 0 0 0 1.5px ${m.rim}cc, 0 0 24px ${m.glow}`
                          : 'inset 0 0 0 1px rgba(255,248,232,0.14)',
                      }}
                    >
                      <span className="font-display text-3xl font-black leading-none text-white sm:text-4xl tabular-nums">
                        {lv}
                      </span>
                    </div>

                    <span
                      className="whitespace-nowrap text-xs font-semibold"
                      style={{
                        color: platform === 'mobile' && lv === 29 ? '#FBE08C' : 'rgba(244,236,222,0.88)',
                      }}
                    >
                      {fTag}
                    </span>
                    <span className="mt-0.5 font-mono text-xs text-[#E8DEC8]/62 tabular-nums">
                      {c.stats.totalCombo} 音
                    </span>

                    {rec && rec.badge !== 'NONE' && (
                      <span
                        className="absolute -top-2.5 right-3 rounded-full px-2 py-0.5 font-mono text-xs font-extrabold shadow"
                        style={{
                          backgroundColor: '#17120C',
                          color: rec.badge === 'AP' ? '#FFE48E' : rec.badge === 'FC' ? '#8CE0FF' : '#E5C169',
                          boxShadow: `inset 0 0 0 1px ${rec.badge === 'AP' ? '#FFE48E' : '#8CE0FF'}`,
                        }}
                      >
                        {rec.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* TRANSLUCENT CHART SILHOUETTE STREAM (Soft frosted glass, zero hard borders!) */}
            <div className="folio-soft rounded-2xl px-4 py-3.5 backdrop-blur-md sm:px-5">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-[#FFF9EC]">{activeChart.subtitle}</span>
                  <span className="text-[#E8DEC8]/45">·</span>
                  <span className="font-mono text-[#E8DEC8]/78">
                    NPS {activeChart.stats.avgNps.toFixed(1)} / <strong className="text-[var(--sf-accent)]">{activeChart.stats.peakNps.toFixed(1)}</strong>
                  </span>
                </div>
                {activeRecord ? (
                  <span className="font-mono font-bold text-[#F8DA82] tabular-nums">
                    BEST {activeRecord.score.toLocaleString()} · {activeRecord.rank}
                  </span>
                ) : (
                  <span className="font-editorial italic text-[#E8DEC8]/62">
                    {platform === 'mobile' && level === 29
                      ? `${activeChart.multiFingerCount3} 处三指 · ${activeChart.multiFingerCount4} 处四指`
                      : platform === 'mobile'
                      ? '已校验全程 0 多指'
                      : `键位 ${settings.pcKeys.map(formatKeyCode).join(' ')}`}
                  </span>
                )}
              </div>

              {/* Clean floating 93-bar density silhouette */}
              <div className="flex h-11 items-end gap-[1.5px]">
                {activeChart.densityBars.map((nps, bi) => {
                  const sec = Math.max(0, SONG_META.t0 + bi * SONG_META.barSec);
                  const s = SONG_SECTIONS.find((x) => sec >= x.start && sec < x.end) ?? SONG_SECTIONS[0];
                  const isMf =
                    platform === 'mobile' &&
                    level === 29 &&
                    activeChart.multiFingerSpans.some((sp) => sec >= sp.start && sec <= sp.end);
                  const col = isMf
                    ? '#F9DC82'
                    : s.faction === 'marx' ? '#E47254'
                    : s.faction === 'dmitri' ? '#6CC4F2'
                    : s.faction === 'chorus' ? '#E8C778'
                    : '#9AAAB6';
                  return (
                    <span
                      key={bi}
                      className="flex-1 rounded-t-full transition-all duration-300"
                      style={{
                        height: `${Math.max(6, Math.round((nps / maxDensity) * 100))}%`,
                        backgroundColor: col,
                        opacity: isMf ? 0.96 : 0.62,
                      }}
                    />
                  );
                })}
              </div>

              {/* Compact single line of note counts + quick chapter practice selector */}
              <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 pt-2 text-xs" style={{ borderTop: '1px solid rgba(255,248,232,0.08)' }}>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-[#E8DEC8]/80 tabular-nums">
                  <span><span className="text-[#6BCBFF]">TAP</span> {activeChart.stats.tap}</span>
                  <span><span className="text-[#B2F2FF]">TRC</span> {activeChart.stats.trace}</span>
                  <span><span className="text-[#F8DA82]">CRT</span> {activeChart.stats.critical}</span>
                  <span><span className="text-[#FF8590]">FLK</span> {activeChart.stats.flick}</span>
                  <span><span className="text-[#5CEAC4]">SLD</span> {activeChart.stats.slide}</span>
                </div>

                {/* Start section quick jump (practice any movement!) */}
                <label className="inline-flex items-center gap-1.5 text-xs text-[#E8DEC8]/78">
                  <span className="opacity-70">起点</span>
                  <select
                    value={startSectionSec}
                    onChange={(e) => { onSelectStartSection(Number(e.target.value)); sfxEngine.play('uiClick', settings); }}
                    className="rounded-full bg-[#15110E]/90 px-2.5 py-0.5 text-xs font-medium text-[#FAF3E4] outline-none"
                    style={{ boxShadow: 'inset 0 0 0 1px rgba(255,248,232,0.16)' }}
                  >
                    <option value={0}>全曲从头 (0:00)</option>
                    {SONG_SECTIONS.filter((s) => s.start > 0).map((s) => (
                      <option key={s.id} value={s.start}>
                        {s.zh} ({fmt(s.start)})
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            {/* LAUNCH BAY: SCULPTED GILDED BUTTON + CLOCKWORK AUTO SWITCH */}
            <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
              <button
                type="button"
                onClick={() => {
                  sfxEngine.ensureUnlocked();
                  sfxEngine.prewarmPack(settings.sfxPack);
                  sfxEngine.play('uiConfirm', settings);
                  onStart();
                }}
                className="btn-foil-sweep group relative flex flex-1 items-center justify-center gap-3.5 overflow-hidden rounded-full px-7 py-4 shadow-[0_18px_46px_rgba(0,0,0,0.65)] transition-all duration-200 hover:scale-[1.015] active:scale-[0.99]"
                style={{
                  background: autoPlay
                    ? 'linear-gradient(135deg, #274D70 0%, #1B3652 55%, #2D5A82 100%)'
                    : settings.uiTheme === 'bluebook'
                    ? 'linear-gradient(135deg, #D9F1FF 0%, #8FD0F2 48%, #5CA6D4 100%)'
                    : settings.uiTheme === 'forge'
                    ? 'linear-gradient(135deg, #F9D2A8 0%, #E38B56 50%, #C25E34 100%)'
                    : 'linear-gradient(135deg, #F7E1A4 0%, #DFB35C 48%, #C4903A 100%)',
                  color: autoPlay ? '#F2FAFF' : settings.uiTheme === 'bluebook' ? '#0B1824' : '#1E1408',
                  boxShadow: autoPlay
                    ? '0 16px 40px rgba(71,178,240,0.28), inset 0 1px 0 rgba(255,255,255,0.35)'
                    : '0 16px 44px rgba(var(--sf-accent-rgb), 0.34), inset 0 1px 0 rgba(255,253,242,0.75)',
                }}
              >
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full transition-transform group-hover:scale-110"
                  style={{
                    backgroundColor: autoPlay ? 'rgba(255,255,255,0.16)' : 'rgba(26,18,8,0.16)',
                  }}
                >
                  {autoPlay ? <AutoClockIcon size={18} /> : <PlayIcon size={17} />}
                </span>
                <div className="text-left">
                  <div className="text-lg font-black tracking-[0.22em]">
                    {autoPlay ? '启动 AUTO 演示' : startSectionSec > 0 ? '段落演练登台' : '登台演奏'}
                  </div>
                  <div className="font-editorial text-xs italic opacity-85">
                    {autoPlay
                      ? 'Automaton · 含虚拟指环与章节跳段'
                      : `${platform === 'pc' ? 'PC 6-Key' : 'Mobile 12-Lane'} · ${activeChart.diffName} LV.${level}${settings.playbackRate !== 1 ? ` · ${settings.playbackRate}×` : ''}${settings.mirrorMode ? ' · 镜像' : ''}`}
                  </div>
                </div>
              </button>

              {/* Tactile clockwork AUTO pill toggle */}
              <button
                type="button"
                onClick={() => { onToggleAuto(!autoPlay); sfxEngine.play('uiClick', settings); }}
                aria-pressed={autoPlay}
                className="flex items-center justify-between gap-3 rounded-full px-5 py-3.5 backdrop-blur-md transition sm:w-[196px]"
                style={{
                  background: autoPlay
                    ? 'linear-gradient(135deg, rgba(227,194,122,0.22), rgba(32,24,14,0.86))'
                    : 'rgba(18, 15, 13, 0.78)',
                  boxShadow: autoPlay
                    ? 'inset 0 0 0 1.5px rgba(247,212,114,0.78), 0 8px 24px rgba(0,0,0,0.4)'
                    : 'inset 0 0 0 1px rgba(255,248,232,0.16), 0 8px 24px rgba(0,0,0,0.4)',
                }}
              >
                <div className="text-left">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-[#FFF9EC]">
                    <AutoClockIcon size={14} className={autoPlay ? 'text-[#F8DA82]' : 'text-[#E8DEC8]/60'} />
                    <span>AUTO 打歌</span>
                  </div>
                  <div className="mt-0.5 text-xs text-[#E8DEC8]/65">
                    {autoPlay ? '已开启全连演示' : '手动演奏模式'}
                  </div>
                </div>
                <span
                  className="inline-flex h-6 w-10 shrink-0 items-center rounded-full p-0.5 transition-all"
                  style={{
                    backgroundColor: autoPlay ? '#E5BE62' : 'rgba(255,255,255,0.12)',
                  }}
                >
                  <span
                    className="h-5 w-5 rounded-full bg-white shadow transition-transform"
                    style={{ transform: autoPlay ? 'translateX(16px)' : 'translateX(0px)' }}
                  />
                </span>
              </button>
            </div>

            {platform === 'pc' && settings.mouseHybridEnabled && settings.pcFlickMode !== 'tap-assist' && (
              <div className="flex items-center gap-2 text-xs text-[#E8DEC8]/68">
                <CompassIcon size={14} className="shrink-0 text-[var(--sf-accent)]" />
                <span>已启用键鼠联动：键盘击打主音，鼠标按住拖弯滑条、甩动斩击 Flick（可在舞台工坊切纯键盘）</span>
              </div>
            )}
          </div>
        </section>

        {/* ==================== SECOND BAND: OPERA PLAYBILL (CAST + NOTE FOLIO + 6-CHART INDEX) ==================== */}
        <section className="mt-14 pt-10" style={{ borderTop: '1px solid rgba(227,194,122,0.22)' }}>
          <div className="mb-8 text-center">
            <div className="font-editorial text-sm italic tracking-[0.26em] text-[var(--sf-accent)]">
              Dramatis Personæ & Notation Guide
            </div>
            <h2 className="mt-1 text-2xl font-black tracking-[0.18em] text-[#FFF9EC]">
              剧目人物与音符图鉴
            </h2>
          </div>

          <div className="grid gap-6 lg:grid-cols-12">
            {/* Marx cameo portrait */}
            <div className="folio-soft flex items-center gap-4 rounded-2xl p-5 backdrop-blur-sm lg:col-span-4">
              <img
                src={PORTRAIT_URLS.marx}
                alt="Marx 德语哲学家油画肖像"
                className="h-24 w-24 shrink-0 rounded-full object-cover shadow-xl"
                style={{ boxShadow: '0 0 0 2px rgba(228,99,66,0.75), 0 12px 26px rgba(0,0,0,0.55)' }}
              />
              <div>
                <div className="font-editorial text-xs italic text-[#F49476]">Act I & III · London · Deutsch</div>
                <div className="font-display text-lg font-bold tracking-[0.2em] text-[#FFF8EC]">MARX</div>
                <p className="mt-1 text-xs leading-relaxed text-[#EDE3CE]/78">
                  煤气灯与炼铁厂烟雾中的质问者。重拍底鼓与顿弓弦乐，怒问“工厂与光明究竟属于谁”。
                </p>
              </div>
            </div>

            {/* Dmitri cameo portrait */}
            <div className="folio-soft flex items-center gap-4 rounded-2xl p-5 backdrop-blur-sm lg:col-span-4 lg:flex-row-reverse lg:text-right">
              <img
                src={PORTRAIT_URLS.dmitri}
                alt="Dmitri 俄国数学家油画肖像"
                className="h-24 w-24 shrink-0 rounded-full object-cover shadow-xl"
                style={{ boxShadow: '0 0 0 2px rgba(74,182,242,0.75), 0 12px 26px rgba(0,0,0,0.55)' }}
              />
              <div>
                <div className="font-editorial text-xs italic text-[#8AD6FF]">Act II & IV · St. Petersburg · Русский</div>
                <div className="font-display text-lg font-bold tracking-[0.2em] text-[#FFF8EC]">DMITRI</div>
                <p className="mt-1 text-xs leading-relaxed text-[#EDE3CE]/78">
                  寒冰运河与蓝色公理书的架构师。精密对称的钢琴分解和弦，冷峻宣告个体即王国。
                </p>
              </div>
            </div>

            {/* Quick 6-chart comparison switchboard */}
            <div className="folio-soft rounded-2xl p-5 backdrop-blur-sm lg:col-span-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-bold text-[#FFF8EC]">六张独立谱面一览</span>
                <span className="font-editorial italic text-[#E8DEC8]/65">点击即切</span>
              </div>
              <div className="grid grid-cols-2 gap-1.5 font-mono text-xs">
                {CHART_ORDER.map((cid) => {
                  const ch = CHARTS[cid];
                  const isSel = cid === chartId;
                  return (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => {
                        onSelectPlatform(ch.platform);
                        onSelectLevel(ch.level);
                        sfxEngine.play('uiClick', settings);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 transition"
                      style={{
                        background: isSel ? 'rgba(var(--sf-accent-rgb), 0.22)' : 'rgba(0,0,0,0.24)',
                        boxShadow: isSel ? 'inset 0 0 0 1px var(--sf-accent)' : 'none',
                        color: isSel ? '#FFFFFF' : '#E8DEC8',
                      }}
                    >
                      <span>{ch.platform === 'pc' ? 'PC' : 'MB'} {ch.level}</span>
                      <span className="opacity-70">{ch.stats.totalCombo}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 6-type PJSK V2 Notation Showcase (including TRACE & GUIDE!) */}
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { name: 'TAP', zh: '普通单键', desc: '1× 分值 · 精准敲击', bar: '#3EA8E8', top: '#E8F8FF', type: 'bar' },
              { name: 'TRACE', zh: '轻触晶珠', desc: '按住/扫过即 PERFECT', bar: '#A6ECFF', top: '#FFFFFF', type: 'trace' },
              { name: 'CRITICAL', zh: '黄金重音', desc: '2× 双倍分 · 金钟爆发', bar: '#E9BE56', top: '#FFF9DF', type: 'bar' },
              { name: 'FLICK', zh: '方向滑键', desc: '上/左/右划或甩鼠标', bar: '#DF4F56', top: '#FFE2E0', type: 'flick' },
              { name: 'SLIDE', zh: '曲线滑条', desc: '平滑变宽 · 含中继菱', bar: '#2EC4A6', top: '#DCFFF6', type: 'slide' },
              { name: 'GUIDE', zh: '叙事光带', desc: '纯视觉引导 · 不计失误', bar: '#E5C169', top: '#FFF3C4', type: 'guide' },
            ].map((it) => (
              <div key={it.name} className="folio-soft flex flex-col items-center rounded-2xl px-3 py-4 text-center">
                <div className="mb-2.5 flex h-7 w-full items-center justify-center">
                  {it.type === 'trace' ? (
                    <div className="relative flex w-16 items-center justify-center">
                      <span className="h-1.5 w-full rounded-full bg-[#A6ECFF]" />
                      <span className="absolute h-4 w-4 rotate-45 rounded-[2px] border border-[#0B3948] bg-white shadow" />
                    </div>
                  ) : it.type === 'guide' ? (
                    <div
                      className="h-6 w-14 rounded-sm"
                      style={{ background: 'linear-gradient(180deg, rgba(232,197,112,0.55), rgba(232,197,112,0.04))' }}
                    />
                  ) : (
                    <div
                      className="relative h-3.5 w-16 rounded-full border border-black/40 shadow"
                      style={{ background: `linear-gradient(180deg, ${it.top} 0%, ${it.bar} 50%, ${it.bar} 100%)` }}
                    >
                      {it.type === 'flick' && (
                        <span className="absolute -top-3 left-1/2 -translate-x-1/2 text-xs leading-none text-[#FF8A80]">▲</span>
                      )}
                      {it.type === 'slide' && (
                        <span className="absolute inset-x-2 -top-3.5 h-3.5 bg-[#2EC4A6]/35" />
                      )}
                    </div>
                  )}
                </div>
                <div className="font-mono text-xs font-bold text-[#FFF9EC]">{it.name}</div>
                <div className="mt-0.5 text-xs font-semibold text-[var(--sf-accent)]">{it.zh}</div>
                <div className="mt-0.5 text-xs text-[#E8DEC8]/65">{it.desc}</div>
              </div>
            ))}
          </div>
        </section>

        <footer className="mt-10 flex flex-wrap items-center justify-between gap-2 pt-5 text-xs text-[#E8DEC8]/52" style={{ borderTop: '1px solid rgba(255,248,232,0.08)' }}>
          <span>《铸魂者》SOULFORGER · 离线单曲音游 · 基于实测 5 轨 MIDI (4,761 音) 与 70 句逐词歌词对齐</span>
          <span className="font-mono">PERF ±45ms · GREAT ±85ms · GOOD ±112ms · ESC 暂停</span>
        </footer>
      </main>
    </div>
  );
};
