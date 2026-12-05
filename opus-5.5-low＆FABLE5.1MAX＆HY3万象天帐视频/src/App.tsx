import type React from 'react';
import { useEffect, useRef, useState } from 'react';
import InkSky, { type SkyParams } from './gl/InkSky';
import { usePlayer } from './engine/player';
import { SCENES, TOTAL, lineAt, sceneAt } from './engine/timeline';
import { clamp, easeOut, seg } from './engine/anim';
import { OpenScene, MoxuScene } from './scenes/S1';
import { LawsScene, PillarsScene } from './scenes/S2';
import { MapScene } from './scenes/S3Map';
import { BeingsScene, LevelsScene, FiveScene } from './scenes/S4';
import { ErasScene, YearScene, OmensScene, EndScene } from './scenes/S5';
import { Spoken } from './scenes/spoken';
import { C, InkDefs, Seal } from './scenes/common';
import Particles from './fx/Particles';
import { Score } from './engine/audio';
import W from './data/world.json';
import { IMG } from './assets';

const REG: Record<string, (p: { t: number; s: (typeof SCENES)[number] }) => React.ReactElement> = {
  open: OpenScene, moxu: MoxuScene, laws: LawsScene, pillars: PillarsScene, beings: BeingsScene,
  levels: LevelsScene, five: FiveScene, eras: ErasScene, year: YearScene, omens: OmensScene, end: EndScene,
};

function sky(t: number): SkyParams {
  const id = SCENES[sceneAt(t)].id;
  let flood = 0;
  SCENES.forEach((s, i) => {
    if (i === 0 || s.id === 'cities') return;
    const d = t - s.start;
    if (d > -0.9 && d < 1.3) flood = Math.max(flood, d < 0 ? easeOut(1 + d / 0.9) : 1 - easeOut(d / 1.3));
  });
  const o = SCENES[0];
  const titleGold = id === 'open' ? clamp(seg(t, o.lines[1].start + o.lines[1].dur + 1, o.end - 2)) * 0.35 * (1 - seg(t, o.end - 1.5, o.end)) : 0;
  return {
    grid: ['moxu', 'laws', 'pillars', 'five', 'levels'].includes(id) ? 0.7 : id === 'eras' ? 0.35 : 0.12,
    gold: titleGold,
    flood: Math.min(0.97, flood * 0.95),
    warm: ['pillars', 'year', 'beings'].includes(id) ? 0.6 : 0.15,
    red: id === 'omens' ? 0.5 : id === 'end' ? 0.25 : id === 'five' ? 0.12 : 0,
  };
}

const fmt = (x: number) => `${Math.floor(x / 60)}:${String(Math.floor(x % 60)).padStart(2, '0')}`;

export default function App() {
  const P = usePlayer();
  const { t } = P;
  const [vp, setVp] = useState({ w: 1920, h: 1080 });
  const [subs, setSubs] = useState(true);
  const [idle, setIdle] = useState(false);
  const idleTimer = useRef(0);
  const barRef = useRef<HTMLDivElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const scale = Math.min(vp.w / 1920, vp.h / 1080);
  const portrait = vp.h > vp.w;

  useEffect(() => {
    const r = () => setVp({ w: innerWidth, h: innerHeight });
    r(); addEventListener('resize', r); addEventListener('orientationchange', r);
    return () => { removeEventListener('resize', r); removeEventListener('orientationchange', r); };
  }, []);
  useEffect(() => {
    const wake = () => { setIdle(false); clearTimeout(idleTimer.current); idleTimer.current = window.setTimeout(() => setIdle(true), 2600); };
    addEventListener('mousemove', wake); addEventListener('touchstart', wake, { passive: true }); wake();
    return () => { removeEventListener('mousemove', wake); removeEventListener('touchstart', wake); };
  }, []);
  useEffect(() => {
    const k = (e: KeyboardEvent) => {
      if (!P.started && (e.code === 'Space' || e.code === 'Enter')) { e.preventDefault(); P.play(); return; }
      if (e.code === 'Space') { e.preventDefault(); if (P.playing) P.pause(); else P.play(); }
      else if (e.code === 'ArrowRight') P.seek(t + 5);
      else if (e.code === 'ArrowLeft') P.seek(t - 5);
      else if (e.code === 'PageDown' || e.code === 'KeyN') { const i = sceneAt(t); if (i < SCENES.length - 1) P.seek(SCENES[i + 1].start + 0.01); }
      else if (e.code === 'PageUp' || e.code === 'KeyP') { const i = sceneAt(t); P.seek(SCENES[Math.max(0, t - SCENES[i].start > 2 ? i : i - 1)].start + 0.01); }
      else if (e.code === 'KeyC') setSubs((v) => !v);
      else if (e.code === 'KeyV') P.toggleVoice();
      else if (e.code === 'KeyM') P.toggleMusic();
      else if (e.code === 'KeyF') toggleFs();
    };
    addEventListener('keydown', k); return () => removeEventListener('keydown', k);
  });
  useEffect(() => { (window as unknown as { __wx: unknown }).__wx = { seek: P.seek, pause: P.pause, play: P.play, scenes: SCENES, total: TOTAL, score: P.getScore, step: P.step, Score }; });

  const toggleFs = () => { if (document.fullscreenElement) document.exitFullscreen?.(); else document.documentElement.requestFullscreen?.().catch(() => {}); };
  const si = sceneAt(t); const scene = SCENES[si];
  const line = lineAt(t);
  const isMap = scene.id === 'map' || scene.id === 'cities';
  const Comp = REG[scene.id];
  const seekFromBar = (clientX: number) => { const r = barRef.current!.getBoundingClientRect(); P.seek(clamp((clientX - r.left) / r.width) * TOTAL); };
  const saying = W.sayings[(si * 3 + 1) % W.sayings.length] as string;
  const showUI = !P.playing || !idle;
  const ended = P.started && !P.playing && t >= TOTAL - 0.1;

  return (
    <div className="fixed inset-0 overflow-hidden select-none touch-none" style={{ background: '#070605', cursor: showUI ? 'default' : 'none' }}>
      <InkDefs />
      <InkSky params={sky(t)} time={t} />
      {/* letterbox frame lines (only visible when viewport is not 16:9) */}
      {P.started && <div className="absolute left-1/2 top-1/2 pointer-events-none" style={{ width: 1920 * scale, height: 1080 * scale, transform: 'translate(-50%,-50%)', boxShadow: '0 0 0 1px rgba(216,180,106,.12), 0 0 120px rgba(0,0,0,.6)' }} />}
      {/* stage */}
      <div className="absolute left-1/2 top-1/2" style={{ width: 1920, height: 1080, transform: `translate(-50%,-50%) scale(${scale})` }} onClick={() => P.started && (P.playing ? P.pause() : P.play())}>
        {P.started && (isMap ? <MapScene t={t} /> : Comp ? <Comp t={t} s={scene} /> : null)}
        {P.started && <Particles t={t} />}
        {/* cinematic grain + vignette (self-contained, no images) */}
        <div className="grain" />
        <div className="vignette" />

        {P.started && (
          <div className="absolute right-[90px] top-[140px] font-song text-[17px] tracking-[0.35em] text-right" style={{ color: C.ash, opacity: 0.55 * clamp(seg(t, scene.start + 1, scene.start + 2.5)) * (1 - seg(t, scene.end - 1, scene.end)) * (['open', 'end', 'levels', 'five', 'map', 'cities'].includes(scene.id) ? 0 : 1) }}>
            <div className="text-[12px] font-mono tracking-[0.5em] mb-1" style={{ color: C.red }}>账房谚</div>{saying}
          </div>
        )}
        {/* paused badge */}
        {P.started && !P.playing && !ended && !(window as unknown as { __wx_quiet?: boolean }).__wx_quiet && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-[120px] h-[120px] rounded-full flex items-center justify-center" style={{ background: 'rgba(8,6,4,.55)', border: `1px solid ${C.gold}`, boxShadow: '0 0 60px rgba(0,0,0,.6)' }}>
              <svg width="40" height="46"><path d="M4 0 L40 23 L4 46Z" fill={C.goldHi} /></svg>
            </div>
          </div>
        )}
      </div>

      {/* subtitles — outside the stage so they stay legible on any screen */}
      {P.started && subs && line && (
        <div className="absolute inset-x-0 flex justify-center pointer-events-none px-4 transition-[bottom] duration-300" style={{ bottom: showUI ? 'calc(78px + 1.5vh)' : '5vh', opacity: clamp((line.start + line.dur + 0.5 - t) / 0.4) }}>
          <div className="subs font-song text-center" style={{ color: '#f2e8cf', fontSize: 'clamp(13px, 1.6vw, 30px)', letterSpacing: '0.12em', maxWidth: '86vw', padding: '0.3em 1.2em' }}>
            <Spoken line={line} t={t} hi={[]} />
          </div>
        </div>
      )}

      {/* rotate hint when in portrait during playback */}
      {P.started && portrait && (
        <div className="absolute inset-0 flex items-end justify-center pb-28 pointer-events-none z-20">
          <div className="rotate-hint font-song text-[14px] tracking-[0.3em] text-center px-5 py-3" style={{ color: C.gold }}>
            <div className="text-[26px] mb-1">▢</div>旋转设备至横屏 · 画面更大更清晰
          </div>
        </div>
      )}
      {/* start gate */}
      {!P.started && <Gate onStart={P.play} portrait={portrait} />}

      {/* controls */}
      {P.started && (
        <div className="absolute inset-x-0 bottom-0 px-3 sm:px-10 pb-3 pt-14 transition-opacity duration-500" style={{ opacity: showUI ? 1 : 0, background: 'linear-gradient(transparent, rgba(5,4,3,.9))', pointerEvents: showUI ? 'auto' : 'none' }}>
          <div ref={barRef} className="relative h-6 cursor-pointer group touch-none" onPointerDown={(e) => { (e.target as HTMLElement).setPointerCapture(e.pointerId); seekFromBar(e.clientX); }} onPointerMove={(e) => { const r = barRef.current!.getBoundingClientRect(); setHover(clamp((e.clientX - r.left) / r.width) * TOTAL); if (e.buttons) seekFromBar(e.clientX); }} onPointerLeave={() => setHover(null)}>
            <div className="absolute left-0 right-0 top-[11px] h-[2px] bg-[#3a3329]" />
            <div className="absolute left-0 top-[11px] h-[2px]" style={{ width: `${(t / TOTAL) * 100}%`, background: C.gold, boxShadow: '0 0 10px rgba(216,180,106,.7)' }} />
            {SCENES.map((s) => <div key={s.id} className="absolute top-[7px] w-[2px] h-[10px]" style={{ left: `${(s.start / TOTAL) * 100}%`, background: s.start <= t ? C.red : '#5b544a' }} />)}
            <div className="absolute top-[5px] w-[14px] h-[14px] rotate-45 -ml-[7px]" style={{ left: `${(t / TOTAL) * 100}%`, background: C.red, border: `1px solid ${C.goldHi}` }} />
            {hover !== null && <div className="absolute -top-9 -translate-x-1/2 px-3 py-1 text-[13px] font-song whitespace-nowrap rounded-sm" style={{ left: `${(hover / TOTAL) * 100}%`, background: 'rgba(20,16,12,.95)', color: C.bone, border: '1px solid rgba(216,180,106,.35)' }}>{SCENES[sceneAt(hover)].title} · {fmt(hover)}</div>}
          </div>
          <div className="mt-1 flex items-center gap-2 sm:gap-5 text-[12px] sm:text-[14px] font-song nobar" style={{ color: C.bone, overflowX: 'auto' }}>
            <button className="ctl w-10" onClick={() => (P.playing ? P.pause() : P.play())} aria-label="播放/暂停">{P.playing ? <svg width="14" height="16"><rect x="1" width="4" height="16" fill="currentColor" /><rect x="9" width="4" height="16" fill="currentColor" /></svg> : <svg width="14" height="16"><path d="M1 0 L14 8 L1 16Z" fill="currentColor" /></svg>}</button>
            <span className="font-mono tabular-nums" style={{ color: C.ash }}>{fmt(t)} / {fmt(TOTAL)}</span>
            <span className="hidden md:inline tracking-[0.3em]" style={{ color: C.gold }}>{scene.title}</span>
            <div className="flex-1" />
            <div className="hidden lg:flex gap-1">
              {SCENES.map((s, i) => <button key={s.id} className="ctl px-2 text-[12px]" style={{ color: i === si ? C.goldHi : C.ash }} onClick={() => P.seek(s.start + 0.01)} title={s.title}>{s.title.split(' · ')[1]}</button>)}
            </div>
            <button className="ctl px-2" onClick={() => setSubs((v) => !v)} style={{ color: subs ? C.goldHi : C.ash }}>字幕</button>
            <button className="ctl px-2" onClick={P.toggleVoice} style={{ color: P.voiceOn ? C.goldHi : C.ash }}>旁白</button>
            <button className="ctl px-2" onClick={P.toggleMusic} style={{ color: P.musicOn ? C.goldHi : C.ash }}>配乐</button>
            <button className="ctl px-2 hidden sm:inline-flex" onClick={toggleFs}>全屏</button>
          </div>
        </div>
      )}
      {ended && (
        <button className="absolute left-1/2 bottom-[18vh] -translate-x-1/2 gate-btn" onClick={() => { P.seek(0); P.play(); }}>重 开 卷</button>
      )}
    </div>
  );
}

function Gate({ onStart, portrait }: { onStart: () => void; portrait: boolean }) {
  const [k, setK] = useState(0);
  const [now, setNow] = useState(0);
  useEffect(() => { let r = 0; const s = performance.now(); const f = () => { const d = (performance.now() - s) / 1000; setK(Math.min(1, d / 2)); setNow(d); r = requestAnimationFrame(f); }; r = requestAnimationFrame(f); return () => cancelAnimationFrame(r); }, []);
  const e = easeOut(k);
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 overflow-hidden" style={{ opacity: e }}>
      <img src={IMG('ledger')} alt="" className="absolute inset-0 w-full h-full object-cover pointer-events-none" style={{ opacity: 0.38, mixBlendMode: 'screen', transform: `scale(${1.12 - 0.06 * e})`, animation: 'gateDrift 24s ease-in-out infinite alternate', maskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 75%)', WebkitMaskImage: 'radial-gradient(ellipse 70% 70% at 50% 50%, #000 20%, transparent 75%)' }} />
      <div className="absolute inset-[14px] sm:inset-[26px] pointer-events-none" style={{ border: '1px solid rgba(216,180,106,.28)' }} />
      <div className="absolute inset-[20px] sm:inset-[34px] pointer-events-none" style={{ border: '1px solid rgba(216,180,106,.14)' }} />
      <div className="relative">
        <div className="font-mono text-[10px] sm:text-[13px] tracking-[0.6em]" style={{ color: C.red }}>墨序司 · 异闻籍 · 世界观影像志</div>
        <div className="relative inline-block">
          <div className="font-brush title-gold ink mt-3 leading-none whitespace-nowrap" style={{ fontSize: portrait ? 'min(19vw, 150px)' : 'min(11vw, 170px)', transform: `translateY(${(1 - e) * 20}px)`, backgroundPosition: `${((now * 0.16) % 1.5) * 220 - 60}% 0, 0 0` }}>万象天账</div>
          <div className="absolute -right-8 sm:-right-16 top-2 sm:top-5 scale-[.5] sm:scale-100 origin-top-left"><Seal text="墨序司" size={78} p={seg(k, 0.5, 0.8)} /></div>
        </div>
        <div className="font-song mt-4 sm:mt-6 text-[15px] sm:text-[22px] tracking-[0.5em]" style={{ color: C.bone }}>天不造物，天记账。</div>
        <div className="mt-6 sm:mt-8 mx-auto flex flex-wrap justify-center gap-x-3 gap-y-1 max-w-[760px] font-song text-[11px] sm:text-[13px] tracking-[0.2em]" style={{ color: C.ash, opacity: seg(k, 0.4, 1) }}>
          {SCENES.map((s, i) => <span key={s.id}>{s.title}{i < SCENES.length - 1 && <span style={{ color: C.red, marginLeft: 12 }}>·</span>}</span>)}
        </div>
        <button className="gate-btn mt-8 sm:mt-12" onClick={onStart}>启 卷</button>
        <div className="mt-6 sm:mt-8 font-song text-[11px] sm:text-[13px] tracking-[0.25em] leading-loose" style={{ color: C.ash }}>
          全片约 {Math.round(TOTAL / 60)} 分钟 · 含旁白与配乐 · 建议佩戴耳机{portrait ? <><br /><span style={{ color: C.goldHi }}>▢ 旋转设备横屏观看，画面更大</span></> : null}<br />
          <span className="hidden sm:inline">空格 播放/暂停 · ← → 快退快进 · N / P 切章 · C 字幕 · V 旁白 · M 配乐 · F 全屏</span>
        </div>
      </div>
    </div>
  );
}
