import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CHART_RADAR,
  CHART_SECTIONS,
  NPS_CURVE_100,
  SONG_META,
  WAVEFORM_160,
  type ChartSection,
} from '../data/chartData';
import { LYRIC_LINES } from '../data/lyricsData';
import { soundEngine } from '../audio/soundEngine';
import { SOUND_PACKS, type BestRecord, type GameSettings } from '../types/game';
import { ChartMiniPreview } from './ChartMiniPreview';

interface EncoreLoungeProps {
  settings: GameSettings;
  best: BestRecord | null;
  onUpdateSettings: (next: GameSettings) => void;
  onStartPlay: (isAuto: boolean, sectionId?: string) => void;
  onOpenSettings: (tab?: 'gameplay' | 'audio' | 'visual' | 'assist') => void;
}

type LowerTab = 'blueprint' | 'lyrics' | 'record';

export const EncoreLounge: React.FC<EncoreLoungeProps> = ({
  settings,
  best,
  onUpdateSettings,
  onStartPlay,
  onOpenSettings,
}) => {
  const [selectedSecId, setSelectedSecId] = useState<string>(
    settings.gameplay.startSectionId && settings.gameplay.startSectionId !== 'intro'
      ? settings.gameplay.startSectionId
      : 'chorus1',
  );
  const [showSheet, setShowSheet] = useState(true);
  const [lowerTab, setLowerTab] = useState<LowerTab>('blueprint');
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const [previewTime, setPreviewTime] = useState(57.68);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);

  const selectedSec: ChartSection = useMemo(
    () => CHART_SECTIONS.find((s) => s.id === selectedSecId) ?? CHART_SECTIONS[0],
    [selectedSecId],
  );

  const activePack = useMemo(
    () => SOUND_PACKS.find((p) => p.id === settings.audio.pack) ?? SOUND_PACKS[0],
    [settings.audio.pack],
  );

  // Stop chorus preview cleanly on unmount or volume sync
  useEffect(() => {
    const a = previewAudioRef.current;
    if (a) {
      a.volume = Math.max(0, Math.min(1, settings.audio.masterVol * settings.audio.bgmVol * 0.82));
    }
  }, [settings.audio.masterVol, settings.audio.bgmVol]);

  useEffect(() => {
    const a = previewAudioRef.current;
    if (!a) return;
    const onTime = () => {
      setPreviewTime(a.currentTime);
      // Loop Chorus 1 highlight smoothly unless user selected another section to preview
      if (a.currentTime >= 202.2) {
        a.currentTime = 57.68;
      }
    };
    const onEnd = () => setPreviewPlaying(false);
    a.addEventListener('timeupdate', onTime);
    a.addEventListener('ended', onEnd);
    return () => {
      a.removeEventListener('timeupdate', onTime);
      a.removeEventListener('ended', onEnd);
      a.pause();
    };
  }, []);

  const stopPreview = () => {
    const a = previewAudioRef.current;
    if (a) a.pause();
    setPreviewPlaying(false);
  };

  const togglePreview = (seekTo?: number) => {
    const a = previewAudioRef.current;
    if (!a) return;
    soundEngine.unlock();
    if (previewPlaying && seekTo === undefined) {
      stopPreview();
      return;
    }
    const target = seekTo ?? 57.68; // Chorus 1 iconic drop!
    try { a.currentTime = target; } catch {}
    a.volume = Math.max(0, Math.min(1, settings.audio.masterVol * settings.audio.bgmVol * 0.82));
    a.play().then(() => setPreviewPlaying(true)).catch(() => setPreviewPlaying(false));
  };

  const launch = (isAuto: boolean, secId?: string) => {
    stopPreview();
    soundEngine.unlock();
    soundEngine.prewarm(settings.audio.pack);
    soundEngine.playUiTone('start');
    onStartPlay(isAuto, secId);
  };

  const nudgeSpeed = (delta: number) => {
    const next = Math.max(6.0, Math.min(12.0, Math.round((settings.gameplay.noteSpeed + delta) * 10) / 10));
    soundEngine.playUiTone('click');
    onUpdateSettings({ ...settings, gameplay: { ...settings.gameplay, noteSpeed: next } });
  };

  const toggleMirror = () => {
    soundEngine.playUiTone('click');
    onUpdateSettings({ ...settings, gameplay: { ...settings.gameplay, mirror: !settings.gameplay.mirror } });
  };

  const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;

  // Build SVG polyline path for real 100-bin NPS density curve
  const npsSvgPath = useMemo(() => {
    const maxV = Math.max(18, ...NPS_CURVE_100);
    const pts = NPS_CURVE_100.map((v, i) => {
      const x = (i / (NPS_CURVE_100.length - 1)) * 1000;
      const y = 78 - (v / maxV) * 66;
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    });
    return {
      line: `M ${pts.join(' L ')}`,
      area: `M 0,80 L ${pts.join(' L ')} L 1000,80 Z`,
    };
  }, []);

  // Composition bar segments
  const compSegments = [
    { label: 'TAP', count: SONG_META.stats.tap, color: '#0284C7' },
    { label: 'CRITICAL', count: SONG_META.stats.crit, color: '#D97706' },
    { label: 'HOLD / TICK', count: SONG_META.stats.holdEvents, color: '#0D9488' },
    { label: 'FLICK / C-FLICK', count: SONG_META.stats.flick + SONG_META.stats.cflick, color: '#E11D48' },
    { label: 'TRACE', count: SONG_META.stats.trace, color: '#7C3AED' },
  ];

  // Mood tint color per section on timeline
  const moodColor = (m: ChartSection['mood']) => {
    if (m === 'finale') return '#E11D48';
    if (m === 'chorus') return '#D97706';
    if (m === 'bridge') return '#EA580C';
    if (m === 'build') return '#7C3AED';
    return '#2563EB';
  };

  // Group lyrics by section for clean Liner Notes layout
  const lyricGroups = useMemo(() => {
    const out: { section: string; items: typeof LYRIC_LINES[number][] }[] = [];
    for (const ln of LYRIC_LINES) {
      const last = out[out.length - 1];
      if (!last || last.section !== ln.section) {
        out.push({ section: ln.section, items: [ln] });
      } else {
        last.items.push(ln);
      }
    }
    return out;
  }, []);

  return (
    <div className="relative min-h-screen w-full bg-[#F5F2EB] text-[#172033] overflow-x-hidden">
      <audio ref={previewAudioRef} src={SONG_META.audioSrc} preload="metadata" playsInline />

      {/* Luminous Daylight Conservatory Soft Background Layer */}
      <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden">
        <img
          src={SONG_META.stageBgSrc}
          alt=""
          className="w-full h-full object-cover opacity-[0.22] scale-105"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(1200px 680px at 18% 8%, rgba(255,255,255,0.84) 0%, rgba(244,247,252,0.74) 48%, rgba(245,242,235,0.95) 100%)',
          }}
        />
        {/* Delicate horizontal musical staff hairlines */}
        <svg className="absolute inset-0 w-full h-full opacity-[0.055]" preserveAspectRatio="none">
          <defs>
            <pattern id="staffLines" width="120" height="128" patternUnits="userSpaceOnUse">
              <line x1="0" y1="24" x2="120" y2="24" stroke="#1E3A8A" strokeWidth="0.9" />
              <line x1="0" y1="34" x2="120" y2="34" stroke="#1E3A8A" strokeWidth="0.9" />
              <line x1="0" y1="44" x2="120" y2="44" stroke="#1E3A8A" strokeWidth="0.9" />
              <line x1="0" y1="54" x2="120" y2="54" stroke="#1E3A8A" strokeWidth="0.9" />
              <line x1="0" y1="64" x2="120" y2="64" stroke="#1E3A8A" strokeWidth="0.9" />
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#staffLines)" />
        </svg>
        {/* Subtle prism diagonal sunlight ribbon */}
        <div
          className="absolute -top-24 -right-24 w-[620px] h-[620px] rounded-full opacity-35 blur-3xl"
          style={{
            background: 'conic-gradient(from 140deg, #BAE6FD, #FEF3C7, #FECDD3, #DDD6FE, #BAE6FD)',
          }}
        />
      </div>

      {/* Top Recital Program Header */}
      <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 pt-4 sm:pt-6 pb-3 flex items-center justify-between gap-3 border-b border-[#172033]/10">
        <div className="flex items-center gap-3 min-w-0">
          {/* Custom Geometric Prism Clef Emblem */}
          <div className="w-9 h-9 rounded-xl bg-[#172033] text-white flex items-center justify-center shadow-sm shrink-0">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <path d="M12 2.5L20 12L12 21.5L4 12L12 2.5Z" stroke="#FDE68A" strokeWidth="1.6" />
              <path d="M12 6.5L16.5 12L12 17.5L7.5 12L12 6.5Z" fill="#7DD3FC" fillOpacity="0.9" />
              <line x1="2.5" y1="12" x2="21.5" y2="12" stroke="#FFFFFF" strokeWidth="1.2" />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-serif italic font-semibold text-sm sm:text-base tracking-wide text-[#172033]">
                Luminous Prism Stage
              </span>
              <span className="hidden sm:inline text-xs font-mono text-slate-400">·</span>
              <span className="hidden sm:inline text-xs font-mono tracking-wider text-slate-500">
                SINGLE EDITION · 12-LANE APPEND
              </span>
            </div>
            <p className="text-xs text-slate-500 truncate">
              PJSK / OURNOTES 体系 · 手机多指专属（最高 6 指）· 稳定判定线
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenSettings('audio')}
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/80 hover:bg-white border border-slate-300/80 text-xs font-medium text-[#172033] shadow-2xs transition cursor-pointer"
          >
            <span className="w-2 h-2 rounded-full" style={{ background: activePack.accent }} />
            <span>音效：{activePack.nameZh}</span>
          </button>
          <button
            type="button"
            onClick={() => { soundEngine.playUiTone('click'); onOpenSettings('gameplay'); }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-white/90 hover:bg-white border border-slate-300 text-xs font-semibold text-[#172033] shadow-2xs transition cursor-pointer"
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
              <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
              <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
              <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
            </svg>
            <span>调音台</span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-8 py-6 sm:py-9 space-y-7 sm:space-y-9">
        {/* Mobile portrait gentle recommendation banner */}
        <div className="sm:hidden flex items-center gap-2.5 px-3.5 py-2 rounded-2xl bg-amber-50/90 border border-amber-200/80 text-amber-950 text-xs">
          <svg className="shrink-0 text-amber-600" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="6" width="20" height="12" rx="2.5" />
            <circle cx="18.5" cy="12" r="0.8" fill="currentColor" />
          </svg>
          <span>推荐<strong>横屏放置桌面</strong>以舒适体验 4–6 指 APPEND 31（竖屏亦可直接游玩或 AUTO 观赏）</span>
        </div>

        {/* ============================================================
            HERO: COLLECTOR'S SINGLE JACKET + VINYL + RECITAL CONTROLS
           ============================================================ */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-7 lg:gap-10 items-center">
          {/* Left: Square Album Sleeve + Sliding Glass Prism Vinyl */}
          <div className="lg:col-span-5 flex justify-center lg:justify-start">
            <div
              className="relative w-full max-w-[330px] sm:max-w-[380px] pr-6 sm:pr-12 select-none"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect();
                const nx = ((e.clientX - r.left) / r.width - 0.5) * 2;
                const ny = ((e.clientY - r.top) / r.height - 0.5) * 2;
                setTilt({ rx: -ny * 5.5, ry: nx * 6.5 });
              }}
              onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
            >
              {/* Translucent Iridescent Glass Vinyl Disc peeking behind sleeve */}
              <div
                className={`absolute top-1/2 -translate-y-1/2 right-0 w-[76%] aspect-square rounded-full transition-transform duration-700 ease-out shadow-xl ${
                  previewPlaying ? 'translate-x-2' : '-translate-x-4'
                }`}
                style={{
                  background:
                    'radial-gradient(circle at 50% 50%, #F7F5F0 0 13%, #172033 13.5% 15.5%, transparent 15.6%), repeating-radial-gradient(circle at 50% 50%, rgba(23,32,51,0.92) 0 2px, rgba(37,54,90,0.88) 2px 4px)',
                }}
              >
                {/* Rainbow vinyl specular highlight */}
                <div
                  className={`w-full h-full rounded-full opacity-45 mix-blend-screen ${previewPlaying ? 'animate-spin-slow' : ''}`}
                  style={{
                    background:
                      'conic-gradient(from 25deg, transparent 0deg, #7DD3FC 45deg, #FDE68A 75deg, transparent 120deg, transparent 200deg, #FDA4AF 245deg, #C4B5FD 275deg, transparent 325deg)',
                  }}
                />
                {/* Center foil disc label */}
                <div
                  className={`absolute inset-[34%] rounded-full border-2 border-amber-200/80 overflow-hidden shadow-inner ${
                    previewPlaying ? 'animate-spin-slow' : ''
                  }`}
                >
                  <img src={SONG_META.jacketSrc} alt="" className="w-full h-full object-cover opacity-90" />
                  <div className="absolute inset-[41%] rounded-full bg-[#F5F2EB] border border-slate-400" />
                </div>
              </div>

              {/* Collector's Hardcover Square Jacket */}
              <div
                className="relative aspect-square w-full rounded-[22px] overflow-hidden border-[3px] border-white shadow-[0_28px_65px_rgba(23,32,51,0.22),0_4px_14px_rgba(23,32,51,0.08)] transition-transform duration-200 ease-out bg-sky-100"
                style={{
                  transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
                }}
              >
                <img
                  src={SONG_META.jacketSrc}
                  alt="光速アンコール 曲绘封面"
                  className="w-full h-full object-cover"
                />
                {/* Delicate top glass bevel sheen */}
                <div
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    background:
                      'linear-gradient(130deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 38%, rgba(23,32,51,0.12) 100%)',
                  }}
                />

                {/* Top-left subtle Obi paper edition stamp */}
                <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-white/90 backdrop-blur-md border border-white text-xs font-mono font-bold text-[#172033] shadow-sm flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-gradient-to-tr from-[#7C3AED] to-[#EC4899]" />
                  OPUS 31
                </div>

                {/* Bottom-left Chorus Preview Floating Button */}
                <button
                  type="button"
                  onClick={() => togglePreview()}
                  className="absolute bottom-3 left-3 right-3 sm:right-auto px-3.5 py-2 rounded-full bg-[#172033]/82 hover:bg-[#172033] backdrop-blur-md border border-white/25 text-white text-xs font-semibold flex items-center justify-center sm:justify-start gap-2 shadow-lg transition cursor-pointer"
                >
                  {previewPlaying ? (
                    <>
                      <span className="flex items-end gap-[2px] h-3">
                        <span className="w-[2.5px] bg-amber-300 rounded-full eq-bar-1" />
                        <span className="w-[2.5px] bg-sky-300 rounded-full eq-bar-2" />
                        <span className="w-[2.5px] bg-rose-300 rounded-full eq-bar-3" />
                      </span>
                      <span className="font-mono text-xs tabular-nums">试听中 {fmt(previewTime)} · 暂停</span>
                    </>
                  ) : (
                    <>
                      <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" className="text-amber-300">
                        <polygon points="6,4 20,12 6,20" />
                      </svg>
                      <span>试听副歌 · Preview</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right: Editorial Single Typography + Level Badge + Launch Controls */}
          <div className="lg:col-span-7 space-y-5">
            {/* Level & Finger Classification Strip */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 pl-3 pr-2 py-1 rounded-full bg-gradient-to-r from-[#6D28D9] via-[#9333EA] to-[#DB2777] text-white shadow-sm">
                <span className="text-xs font-bold tracking-[0.12em]">APPEND</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-[#5B21B6] font-mono font-black text-xs leading-none">
                  Lv.{SONG_META.level}
                </span>
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-100/90 border border-amber-300/80 text-amber-950 text-xs font-bold">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                  <path d="M12 2L14.8 8.6L22 9.3L16.5 14L18.2 21L12 17.3L5.8 21L7.5 14L2 9.3L9.2 8.6L12 2Z" />
                </svg>
                多指 · MAX 6-FINGER
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/85 border border-slate-200 text-slate-700 text-xs font-mono">
                CHU 换算 {SONG_META.chunithmEquiv}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/80 border border-slate-200 text-slate-600 text-xs font-mono">
                ±{SONG_META.stats.syncMedianMs}ms 实测对齐
              </span>
            </div>

            {/* Song Title Lockup */}
            <div>
              <p className="font-serif italic text-sm sm:text-base tracking-[0.22em] text-amber-800/85">
                {SONG_META.romaji} · ENCORE RECITAL
              </p>
              <h1 className="font-jp mt-1 text-4xl sm:text-5xl lg:text-[56px] font-black tracking-tight text-[#172033] leading-[1.08]">
                {SONG_META.title}
              </h1>
              <p className="mt-2.5 text-sm text-slate-600 leading-relaxed max-w-xl">
                <span className="font-jp text-[#172033]/85">「判定ラインの上で、きみと踊る」</span>—— 依据 5 轨分轨 MIDI 与逐词人声全小节精校的正统 PJSK / OURNOTES 多指谱面。涵盖 3→2→1 歌词倒数、「全部」12 宽全屏金键、2Hold 外锁 4 指交互、6 指顺阶滚奏与终点 Trace 丝带。
              </p>
            </div>

            {/* Japanese Obi-Style Precision Specs Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {[
                { k: 'BPM', v: SONG_META.bpmDisplay, sub: '均值 189.2' },
                { k: 'COMBO', v: SONG_META.totalCombo.toLocaleString(), sub: `均 ${SONG_META.avgNps} NPS` },
                { k: 'SLIDES', v: `${SONG_META.stats.holds}`, sub: `${SONG_META.stats.trace} 颗 Trace` },
                { k: '6K / 5K', v: `${SONG_META.stats.sixFingerCount} / ${SONG_META.stats.fiveFingerCount}`, sub: `峰值 ${SONG_META.peakNps} NPS` },
              ].map((st) => (
                <div
                  key={st.k}
                  className="rounded-2xl bg-white/80 backdrop-blur-sm border border-[#172033]/10 px-3.5 py-2.5 shadow-2xs"
                >
                  <div className="text-xs font-mono tracking-wider text-slate-400">{st.k}</div>
                  <div className="text-lg sm:text-xl font-extrabold font-mono text-[#172033] tabular-nums mt-0.5 leading-tight">
                    {st.v}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{st.sub}</div>
                </div>
              ))}
            </div>

            {/* Primary Sculpted Launch Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                onClick={() => launch(false, 'intro')}
                className="group relative flex-1 overflow-hidden px-6 py-4 rounded-2xl bg-[#172033] hover:bg-[#1f2c47] text-white shadow-[0_14px_34px_rgba(23,32,51,0.28)] transition active:scale-[0.99] cursor-pointer text-left"
              >
                {/* Prism edge shimmer */}
                <span
                  className="absolute inset-y-0 -left-1/3 w-1/3 skew-x-[-20deg] bg-gradient-to-r from-transparent via-white/16 to-transparent group-hover:translate-x-[420%] transition-transform duration-700"
                />
                <div className="relative flex items-center justify-between gap-3">
                  <div>
                    <div className="font-serif italic text-xs tracking-[0.18em] text-amber-300">START PERFORMANCE</div>
                    <div className="text-lg font-black tracking-tight mt-0.5">开始演奏 · PLAY</div>
                  </div>
                  <span className="w-10 h-10 rounded-full bg-white/12 border border-white/25 flex items-center justify-center group-hover:scale-105 transition">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                      <polygon points="7,4 20,12 7,20" />
                    </svg>
                  </span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => launch(true, 'intro')}
                className="group sm:w-[232px] px-5 py-4 rounded-2xl bg-gradient-to-br from-[#FFFDF7] to-[#FEF3C7]/75 hover:from-white hover:to-[#FDE68A]/70 border-2 border-amber-400/80 text-[#172033] shadow-[0_10px_26px_rgba(217,119,6,0.14)] transition active:scale-[0.99] cursor-pointer text-left"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono text-xs font-bold tracking-[0.08em] text-amber-800">AUTO SHOWCASE</div>
                    <div className="text-base font-black tracking-tight mt-0.5">AUTO · 6指演示</div>
                  </div>
                  <span className="w-9 h-9 rounded-full bg-amber-400/25 border border-amber-500/40 text-amber-900 flex items-center justify-center">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="12" r="9" />
                      <polygon points="10,8 16,12 10,16" fill="currentColor" stroke="none" />
                    </svg>
                  </span>
                </div>
              </button>
            </div>

            {/* Quick Inline Tuning Bar (clean single row on desktop!) */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5 text-xs">
              {/* Inline Hi-Speed stepper */}
              <div className="inline-flex items-center gap-0.5 rounded-full bg-white/85 border border-slate-300/80 px-1 py-0.5 shadow-2xs">
                <button
                  type="button"
                  onClick={() => nudgeSpeed(-0.2)}
                  aria-label="降低流速"
                  className="w-6 h-6 rounded-full hover:bg-slate-100 font-mono font-bold text-slate-700 cursor-pointer"
                >
                  −
                </button>
                <span className="px-1 font-mono font-bold text-[#172033] tabular-nums">
                  SPD {settings.gameplay.noteSpeed.toFixed(1)}
                </span>
                <button
                  type="button"
                  onClick={() => nudgeSpeed(0.2)}
                  aria-label="提高流速"
                  className="w-6 h-6 rounded-full hover:bg-slate-100 font-mono font-bold text-slate-700 cursor-pointer"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={() => onOpenSettings('gameplay')}
                className="px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-slate-300/80 font-mono text-slate-700 cursor-pointer transition"
              >
                OFF {settings.gameplay.audioOffsetMs >= 0 ? `+${settings.gameplay.audioOffsetMs}` : settings.gameplay.audioOffsetMs}ms
              </button>

              <button
                type="button"
                onClick={toggleMirror}
                className={`px-2.5 py-1.5 rounded-full border font-mono font-semibold cursor-pointer transition ${
                  settings.gameplay.mirror
                    ? 'bg-[#172033] text-amber-200 border-[#172033]'
                    : 'bg-white/85 hover:bg-white text-slate-700 border-slate-300/80'
                }`}
              >
                MIRROR {settings.gameplay.mirror ? 'ON' : 'OFF'}
              </button>

              <button
                type="button"
                onClick={() => onOpenSettings('audio')}
                className="px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-slate-300/80 text-slate-700 cursor-pointer transition"
              >
                ♪ {activePack.nameZh}
              </button>

              <button
                type="button"
                onClick={() => onOpenSettings('visual')}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-slate-300/80 text-slate-700 cursor-pointer transition"
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="text-amber-600">
                  <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
                </svg>
                <span>皮肤特效</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  soundEngine.playUiTone('click');
                  onUpdateSettings({
                    ...settings,
                    assist: {
                      ...settings.assist,
                      viewportFrame: settings.assist.viewportFrame === 'phone' ? 'full' : 'phone',
                    },
                  });
                }}
                className="hidden lg:inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-white/85 hover:bg-white border border-slate-300/80 text-slate-700 cursor-pointer transition"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {settings.assist.viewportFrame === 'phone' ? (
                    <rect x="2" y="6" width="20" height="12" rx="2.5" />
                  ) : (
                    <path d="M3 7V5a2 2 0 0 1 2-2h2m10 0h2a2 2 0 0 1 2 2v2m0 10v2a2 2 0 0 1-2 2h-2M7 21H5a2 2 0 0 1-2-2v-2" />
                  )}
                </svg>
                <span>{settings.assist.viewportFrame === 'phone' ? '手机框' : '全屏'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* ============================================================
            INTERACTIVE DUAL-LAYER WAVEFORM × NPS RECITAL TIMELINE
           ============================================================ */}
        <section className="rounded-[26px] bg-white/82 backdrop-blur-md border border-white shadow-[0_14px_40px_rgba(23,32,51,0.07)] p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-4">
            <div>
              <p className="font-serif italic text-xs tracking-[0.2em] text-amber-700">
                INTERACTIVE SCORE TOPOLOGY
              </p>
              <h2 className="text-lg sm:text-xl font-black tracking-tight text-[#172033]">
                原曲波形 × Lv.31 谱面密度与段落直跳
              </h2>
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-500 font-mono">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-xs bg-sky-500/35 border border-sky-600/40" />
                实测音频波形
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-3 h-0.5 bg-amber-600 rounded-full" />
                NPS 密度曲线
              </span>
            </div>
          </div>

          {/* Interactive SVG Graph (readable on all widths, zero horizontal scroll!) */}
          <div className="relative w-full rounded-2xl bg-[#F4F6FA] border border-slate-200/90 overflow-hidden pt-2">
            <svg viewBox="0 0 1000 102" className="block w-full h-24 sm:h-28" preserveAspectRatio="none">
              <defs>
                <linearGradient id="npsGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D97706" stopOpacity="0.34" />
                  <stop offset="100%" stopColor="#D97706" stopOpacity="0.02" />
                </linearGradient>
                <linearGradient id="npsStroke" x1="0" y1="0" x2="1" y2="0">
                  <stop offset="0%" stopColor="#2563EB" />
                  <stop offset="32%" stopColor="#D97706" />
                  <stop offset="68%" stopColor="#EA580C" />
                  <stop offset="86%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#7C3AED" />
                </linearGradient>
              </defs>

              {/* Highlighted selected section band */}
              <rect
                x={(selectedSec.start / SONG_META.duration) * 1000}
                y="0"
                width={((selectedSec.end - selectedSec.start) / SONG_META.duration) * 1000}
                height="82"
                fill="rgba(37, 99, 235, 0.11)"
              />

              {/* Real 160-bar waveform from Suno JSON */}
              {WAVEFORM_160.map((amp, i) => {
                const x = (i / WAVEFORM_160.length) * 1000;
                const bh = Math.max(4, amp * 82);
                return (
                  <rect
                    key={i}
                    x={x}
                    y={80 - bh}
                    width={4.2}
                    height={bh}
                    rx={1}
                    fill="#93C5FD"
                    opacity={0.48}
                  />
                );
              })}

              {/* Real 100-bin Lv.31 NPS area & crisp curve */}
              <path d={npsSvgPath.area} fill="url(#npsGrad)" />
              <path d={npsSvgPath.line} fill="none" stroke="url(#npsStroke)" strokeWidth="2.6" strokeLinejoin="round" />

              {/* Section vertical dividers */}
              {CHART_SECTIONS.slice(1).map((sec) => (
                <line
                  key={sec.id}
                  x1={(sec.start / SONG_META.duration) * 1000}
                  y1="0"
                  x2={(sec.start / SONG_META.duration) * 1000}
                  y2="82"
                  stroke="#172033"
                  strokeOpacity="0.14"
                  strokeDasharray="2 3"
                />
              ))}

              {/* Preview playhead cursor */}
              {previewPlaying && (
                <line
                  x1={(previewTime / SONG_META.duration) * 1000}
                  y1="0"
                  x2={(previewTime / SONG_META.duration) * 1000}
                  y2="82"
                  stroke="#E11D48"
                  strokeWidth="2.5"
                />
              )}

              {/* Bottom 12-section clickable color ribbon */}
              {CHART_SECTIONS.map((sec) => {
                const x = (sec.start / SONG_META.duration) * 1000;
                const w = ((sec.end - sec.start) / SONG_META.duration) * 1000;
                const active = sec.id === selectedSec.id;
                return (
                  <g
                    key={sec.id}
                    className="cursor-pointer"
                    onClick={() => { soundEngine.playUiTone('click'); setSelectedSecId(sec.id); }}
                  >
                    <rect x={x} y="0" width={w} height="82" fill="transparent" />
                    <rect
                      x={x + 1}
                      y="84"
                      width={Math.max(2, w - 2)}
                      height="16"
                      rx="3"
                      fill={moodColor(sec.mood)}
                      opacity={active ? 1 : 0.36}
                    />
                  </g>
                );
              })}
            </svg>
          </div>

          {/* 12 Section Chips (clean wrapping grid with pro rhythm game technique tags!) */}
          <div className="mt-3 grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-1.5">
            {CHART_SECTIONS.map((sec) => {
              const active = sec.id === selectedSec.id;
              const proTags: Record<string, string> = {
                intro: '3→6K开门',
                verse1: '16分雨滴',
                pre1: '321倒数',
                chorus1: '6K招牌副歌',
                break: '2Hold+4K锁',
                verse2: '像素微光',
                pre2: '反向Flick',
                chorus2: '吉他副旋律',
                bridge: '暮光双交织',
                build: '双手机枪',
                final: '千键大瀑布',
                outro: '齐鼓终结',
              };
              return (
                <button
                  key={sec.id}
                  type="button"
                  onClick={() => { soundEngine.playUiTone('click'); setSelectedSecId(sec.id); }}
                  className={`group relative px-2.5 py-2 rounded-xl border text-left transition cursor-pointer overflow-hidden ${
                    active
                      ? 'bg-[#172033] text-white border-[#172033] shadow-md ring-1 ring-amber-300/40'
                      : 'bg-[#F8F6F1] hover:bg-white text-slate-700 border-slate-200/80 hover:shadow-xs'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1 text-xs font-mono">
                    <span className={active ? 'text-amber-300 font-bold' : 'text-slate-400'}>{sec.num}</span>
                    <span className={`font-bold px-1.5 py-0.2 rounded text-xs ${
                      active
                        ? 'bg-white/15 text-sky-200'
                        : (sec.maxFingers === 6 ? 'bg-rose-100 text-rose-700' : 'bg-slate-200/70 text-slate-600')
                    }`}>
                      {sec.maxFingers}K
                    </span>
                  </div>
                  <div className="text-xs font-bold truncate mt-0.5">{sec.labelZh}</div>
                  <div className={`text-xs font-mono mt-0.5 truncate ${active ? 'text-amber-200/85' : 'text-slate-500'}`}>
                    {proTags[sec.id] || `${sec.nps} NPS`}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Selected Section Spotlight & Direct Practice/AUTO Bar */}
          <div className="mt-4 pt-4 border-t border-slate-200/80 flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ background: moodColor(selectedSec.mood) }}
                />
                <span className="font-mono text-xs font-bold text-slate-500">
                  {selectedSec.num} · {fmt(selectedSec.start)} – {fmt(selectedSec.end)}
                </span>
                <span className="text-sm font-black text-[#172033]">
                  {selectedSec.name}（{selectedSec.labelZh}）
                </span>
                <span className="text-xs font-mono px-2 py-0.5 rounded-full bg-slate-100 border border-slate-200 text-slate-700">
                  {selectedSec.notes} notes · {selectedSec.nps} NPS · MAX {selectedSec.maxFingers}指
                </span>
              </div>
              <p className="text-xs text-slate-600 pl-4.5">{selectedSec.desc}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => togglePreview(selectedSec.start)}
                className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-300 text-xs font-semibold text-slate-700 transition cursor-pointer"
              >
                ♪ 试听此段
              </button>
              <button
                type="button"
                onClick={() => launch(false, selectedSec.id)}
                className="px-4 py-2 rounded-xl bg-[#172033] hover:bg-[#243250] text-white text-xs font-bold transition cursor-pointer"
              >
                从此段练习
              </button>
              <button
                type="button"
                onClick={() => launch(true, selectedSec.id)}
                className="px-4 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 border border-amber-300 text-amber-950 text-xs font-bold transition cursor-pointer"
              >
                AUTO 空降
              </button>
              <button
                type="button"
                onClick={() => { soundEngine.playUiTone('click'); setShowSheet((v) => !v); }}
                className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 border border-sky-200 text-sky-900 text-xs font-bold transition cursor-pointer"
              >
                {showSheet ? '收起平面谱纸' : '展开12轨谱纸'}
              </button>
            </div>
          </div>

          {/* Interactive 2D 12-Lane Score Sheet Preview (WebSekai style!) */}
          {showSheet && (
            <div className="mt-4">
              <ChartMiniPreview section={selectedSec} mirror={settings.gameplay.mirror} />
            </div>
          )}
        </section>

        {/* ============================================================
            LOWER TABBED DOSSIER: 6-FINGER BLUEPRINT / LYRICS / RECORD
           ============================================================ */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#172033]/12 pb-3">
            <div className="flex items-center gap-2">
              {([
                { id: 'blueprint', label: '6 指指法与音符图鉴' },
                { id: 'lyrics',    label: '完整歌词册 · 44 句' },
                { id: 'record',    label: '个人演奏记录' },
              ] as const).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => { soundEngine.playUiTone('click'); setLowerTab(t.id); }}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-bold transition cursor-pointer ${
                    lowerTab === t.id
                      ? 'bg-[#172033] text-white shadow-xs'
                      : 'bg-white/75 hover:bg-white text-slate-600 border border-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>
            {best && (
              <div className="text-xs font-mono text-slate-600 flex items-center gap-2">
                <span>BEST</span>
                <span className="font-bold text-[#172033]">{best.score.toLocaleString()}</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-100 border border-amber-300 text-amber-900 font-bold text-xs">
                  {best.clearRank} · {best.letterGrade}
                </span>
              </div>
            )}
          </div>

          {/* TAB 1: 6-FINGER BLUEPRINT & NOTE LEGEND */}
          {lowerTab === 'blueprint' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              {/* 12-Lane 6-Finger Ergonomic Map */}
              <div className="lg:col-span-7 rounded-[24px] bg-white/82 border border-white shadow-[0_10px_28px_rgba(23,32,51,0.05)] p-5 space-y-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-base font-black text-[#172033]">12 轨连续轨道 · 双手 6 指推荐分工</h3>
                  <span className="text-xs font-mono text-slate-500">0 跨度超限</span>
                </div>

                {/* Custom crisp HTML/grid diagram (keeps text >= 12px on every phone!) */}
                <div className="rounded-2xl bg-[#111B33] text-white p-3.5 sm:p-4 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2 text-center text-xs font-mono font-bold">
                    <div className="py-1 rounded-lg bg-sky-400/15 text-sky-200 border border-sky-300/25">
                      LEFT HAND · 左手 3 指 (Lane 0–5)
                    </div>
                    <div className="py-1 rounded-lg bg-amber-400/15 text-amber-200 border border-amber-300/25">
                      RIGHT HAND · 右手 3 指 (Lane 6–11)
                    </div>
                  </div>
                  <div className="grid grid-cols-6 gap-1.5">
                    {[
                      { f: 'L3', zh: '无名指', lanes: '0–1', key: 'S', left: true },
                      { f: 'L2', zh: '中指',   lanes: '2–3', key: 'D', left: true },
                      { f: 'L1', zh: '食指',   lanes: '4–5', key: 'F', left: true },
                      { f: 'R1', zh: '食指',   lanes: '6–7', key: 'J', left: false },
                      { f: 'R2', zh: '中指',   lanes: '8–9', key: 'K', left: false },
                      { f: 'R3', zh: '无名指', lanes: '10–11', key: 'L', left: false },
                    ].map((cell) => (
                      <div
                        key={cell.f}
                        className={`rounded-xl py-2.5 px-1 text-center border ${
                          cell.left
                            ? 'bg-sky-500/18 border-sky-300/35'
                            : 'bg-amber-500/18 border-amber-300/35'
                        }`}
                      >
                        <div className="font-mono font-black text-sm text-white">{cell.f}</div>
                        <div className="text-xs text-white/85 mt-0.5">{cell.zh}</div>
                        <div className="text-xs font-mono text-white/60 mt-0.5 hidden sm:block">轨 {cell.lanes}</div>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-slate-300/90 leading-relaxed pt-1">
                    核心 6 指技法：在 <strong className="text-amber-200">Inst Break (1:20)</strong> 与 <strong className="text-amber-200">Build / Outro</strong> 中，外侧 <span className="font-mono text-sky-200">L3 + R3</span> 压住双金边长条，内侧四指严格按 <span className="font-mono text-white">L-R-L-R</span> 双手交替拆解高速旋律；滑条终点采用 APPEND 正统<strong>终点 Trace</strong>并支持<strong>自由换手接续</strong>。
                  </p>
                </div>

                {/* Stacked Note Composition Bar */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-700">总物量构成（{SONG_META.totalCombo.toLocaleString()} Combo）</span>
                    <span className="font-mono text-slate-500">{SONG_META.stats.holds} 条弯曲滑条 · 69 条预引导光带</span>
                  </div>
                  <div className="h-3.5 w-full rounded-full overflow-hidden flex bg-slate-100 border border-slate-200">
                    {compSegments.map((seg) => (
                      <div
                        key={seg.label}
                        style={{
                          width: `${(seg.count / SONG_META.totalCombo) * 100}%`,
                          background: seg.color,
                        }}
                        title={`${seg.label}: ${seg.count}`}
                      />
                    ))}
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5 text-xs text-slate-600">
                    {compSegments.map((seg) => (
                      <span key={seg.label} className="inline-flex items-center gap-1.5 font-mono">
                        <span className="w-2.5 h-2.5 rounded-xs" style={{ background: seg.color }} />
                        <span>{seg.label}</span>
                        <strong className="text-[#172033]">{seg.count}</strong>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* 6-Axis APPEND Lv.31 Radar + Note Types Visual Key */}
              <div className="lg:col-span-5 rounded-[24px] bg-white/82 border border-white shadow-[0_10px_28px_rgba(23,32,51,0.05)] p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-black text-[#172033]">APPEND Lv.31 六维谱面倾向</h3>
                  <span className="text-xs font-mono text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-full font-bold">
                    総合技巧派
                  </span>
                </div>

                {/* Crisp SVG 6-Axis Hexagon Radar (legible >=12px labels!) */}
                <div className="rounded-2xl bg-[#F8F6F1] border border-slate-200/80 p-3 flex items-center justify-center">
                  <svg viewBox="0 0 280 205" className="w-full max-w-[300px] h-auto">
                    {(() => {
                      const cx = 140, cy = 104, rMax = 66;
                      const hexPts = (scale: number) =>
                        CHART_RADAR.map((_, i) => {
                          const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
                          return `${(cx + Math.cos(a) * rMax * scale).toFixed(1)},${(cy + Math.sin(a) * rMax * scale).toFixed(1)}`;
                        }).join(' ');
                      const valPts = CHART_RADAR.map((d, i) => {
                        const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
                        const r = (d.value / 100) * rMax;
                        return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
                      }).join(' ');
                      return (
                        <>
                          {[0.33, 0.66, 1.0].map((sc) => (
                            <polygon key={sc} points={hexPts(sc)} fill="none" stroke="#CBD5E1" strokeWidth="1" />
                          ))}
                          {CHART_RADAR.map((d, i) => {
                            const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
                            const ex = cx + Math.cos(a) * rMax;
                            const ey = cy + Math.sin(a) * rMax;
                            const lx = cx + Math.cos(a) * (rMax + 24);
                            const ly = cy + Math.sin(a) * (rMax + 18);
                            return (
                              <g key={d.key}>
                                <line x1={cx} y1={cy} x2={ex} y2={ey} stroke="#E2E8F0" strokeWidth="1" />
                                <text
                                  x={lx}
                                  y={ly}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                  fill="#172033"
                                  fontSize="12.5"
                                  fontWeight="700"
                                >
                                  {d.label} {d.value}
                                </text>
                              </g>
                            );
                          })}
                          <polygon
                            points={valPts}
                            fill="rgba(124, 58, 237, 0.22)"
                            stroke="#7C3AED"
                            strokeWidth="2.2"
                          />
                          {CHART_RADAR.map((d, i) => {
                            const a = -Math.PI / 2 + (i * Math.PI * 2) / 6;
                            const r = (d.value / 100) * rMax;
                            return (
                              <circle
                                key={d.key}
                                cx={cx + Math.cos(a) * r}
                                cy={cy + Math.sin(a) * r}
                                r="3.4"
                                fill="#D97706"
                                stroke="#FFFFFF"
                                strokeWidth="1.2"
                              />
                            );
                          })}
                        </>
                      );
                    })()}
                  </svg>
                </div>

                <h3 className="text-sm font-black text-[#172033] pt-1">音符图鉴 · PJSK / OURNOTES</h3>
                <div className="space-y-2.5">
                  {[
                    {
                      name: 'TAP · 天光单键',
                      desc: '到达判定线时轻触点击（支持 1–12 格自由宽度）',
                      chip: 'linear-gradient(180deg, #E0F2FE, #38BDF8 45%, #0284C7)',
                      tag: '1.0×',
                    },
                    {
                      name: 'CRITICAL · 琥珀金键',
                      desc: '强拍/重音双倍权重暴击键，附带星芒粒子与风铃泛音',
                      chip: 'linear-gradient(180deg, #FEFCE8, #FBBF24 45%, #D97706)',
                      tag: '2.0×',
                    },
                    {
                      name: 'FLICK / C-FLICK · 方向滑键',
                      desc: '顺箭头方向（上/左上/右上）快速轻扫，高潮齐发安可礼花',
                      chip: 'linear-gradient(180deg, #FFE4E6, #FB7185 45%, #E11D48)',
                      tag: '1.2–2.5×',
                    },
                    {
                      name: 'HOLD / SLIDE · 变宽丝带',
                      desc: '持续按住跟随弯曲丝带，自动收下菱形 Tick，支持换手',
                      chip: 'linear-gradient(180deg, #CCFBF1, #2DD4BF 45%, #0D9488)',
                      tag: '可换手',
                    },
                    {
                      name: 'TRACE · 紫晶轻触键',
                      desc: 'APPEND 专属！手指停留在判定区内经过即自动判 PERFECT',
                      chip: 'linear-gradient(180deg, #EDE9FE, #A78BFA 50%, #7C3AED)',
                      tag: '掠过即判',
                    },
                  ].map((it) => (
                    <div key={it.name} className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#F8F6F1]/90 border border-slate-200/70">
                      <div
                        className="shrink-0 w-14 h-5 rounded-md border-2 border-white shadow-xs"
                        style={{ background: it.chip }}
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-[#172033]">{it.name}</span>
                          <span className="text-xs font-mono text-slate-500 shrink-0">{it.tag}</span>
                        </div>
                        <p className="text-xs text-slate-600 mt-0.5 leading-snug">{it.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: COMPLETE LINER NOTES LYRICS */}
          {lowerTab === 'lyrics' && (
            <div className="rounded-[24px] bg-white/85 border border-white shadow-[0_10px_28px_rgba(23,32,51,0.05)] p-5 sm:p-7">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 mb-5 border-b border-slate-200">
                <div>
                  <span className="font-serif italic text-xs tracking-[0.2em] text-amber-700">LINER NOTES · COMPLETE LYRICS</span>
                  <h3 className="text-lg font-black text-[#172033] mt-0.5">《光速アンコール》完整歌词（与原曲时间轴逐句对齐）</h3>
                </div>
                <span className="text-xs text-slate-500">点击任意一句即可从该时刻试听</span>
              </div>
              <div className="columns-1 md:columns-2 gap-8 space-y-6">
                {lyricGroups.map((grp, gi) => (
                  <div key={gi} className="break-inside-avoid space-y-2 pb-2">
                    <div className="text-xs font-mono font-bold tracking-[0.16em] text-amber-700 uppercase flex items-center gap-2">
                      <span className="w-4 h-px bg-amber-400" />
                      {grp.section}
                    </div>
                    {grp.items.map((ln, li) => (
                      <button
                        key={li}
                        type="button"
                        onClick={() => togglePreview(Math.max(0, ln.start - 0.1))}
                        className="w-full text-left py-1.5 px-2.5 -mx-2.5 rounded-xl hover:bg-sky-50/90 transition cursor-pointer group"
                      >
                        <div className="flex items-baseline gap-2.5">
                          <span className="font-mono text-xs text-slate-400 group-hover:text-sky-600 shrink-0 tabular-nums">
                            {fmt(ln.start)}
                          </span>
                          <div>
                            <div className="font-jp text-sm font-bold text-[#172033] leading-snug">{ln.text}</div>
                            {ln.zh && <div className="text-xs text-slate-500 mt-0.5">{ln.zh}</div>}
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: PERSONAL BEST RECORD */}
          {lowerTab === 'record' && (
            <div className="rounded-[24px] bg-white/85 border border-white shadow-[0_10px_28px_rgba(23,32,51,0.05)] p-6">
              {best ? (
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 items-center">
                  <div className="col-span-2 sm:col-span-1 text-center p-4 rounded-2xl bg-[#172033] text-white">
                    <div className="font-serif italic text-xs tracking-widest text-amber-300">{best.clearRank}</div>
                    <div className="font-serif font-bold text-5xl mt-1 text-white">{best.letterGrade}</div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slate-400">BEST SCORE</div>
                    <div className="text-2xl font-black font-mono tabular-nums text-[#172033] mt-0.5">
                      {best.score.toLocaleString()}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slate-400">ACCURACY</div>
                    <div className="text-2xl font-black font-mono tabular-nums text-sky-700 mt-0.5">
                      {best.accuracy.toFixed(2)}%
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slate-400">MAX COMBO</div>
                    <div className="text-2xl font-black font-mono tabular-nums text-amber-700 mt-0.5">
                      {best.maxCombo} <span className="text-xs text-slate-400">/ {SONG_META.totalCombo}</span>
                    </div>
                  </div>
                  <div>
                    <div className="text-xs font-mono text-slate-400">PLAY COUNT</div>
                    <div className="text-2xl font-black font-mono tabular-nums text-[#172033] mt-0.5">
                      {best.playCount}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 space-y-3">
                  <p className="font-serif italic text-lg text-slate-500">No Encore Record Yet</p>
                  <p className="text-sm text-slate-600">
                    完成一次完整手打演奏后，你的最高分、准确度与评级将自动保存在本地浏览器。也可以先开启 <strong>AUTO 6指演示</strong> 熟悉整首谱面！
                  </p>
                  <div className="flex justify-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => launch(false, 'intro')}
                      className="px-5 py-2.5 rounded-full bg-[#172033] text-white text-xs font-bold cursor-pointer"
                    >
                      立即手打挑战
                    </button>
                    <button
                      type="button"
                      onClick={() => launch(true, 'intro')}
                      className="px-5 py-2.5 rounded-full bg-amber-100 border border-amber-300 text-amber-950 text-xs font-bold cursor-pointer"
                    >
                      观赏 AUTO 演示
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Minimal Elegant Footer Note */}
        <footer className="pt-4 pb-6 border-t border-[#172033]/10 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <div className="font-serif italic">
            《光速アンコール》 · Independent Single Rhythm Game · APPEND Lv.31
          </div>
          <div className="font-mono text-center sm:text-right">
            电脑观赏快捷键：A 切换 AUTO · Esc 暂停 · S D F J K L 辅助6指
          </div>
        </footer>
      </main>
    </div>
  );
};
