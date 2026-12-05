import { useCallback, useEffect, useRef, useState } from 'react';
import { Engine } from './film/engine';
import { DURATION, warp, slope, stopwatch, STOP_TIME, tau, CORNERS, cornerTimes } from './film/timeline';
import { SHOTS, shotAt } from './film/cameras';
import { clamp, smooth, seg } from './film/math';
import AudioWorker from './film/audioWorker?worker&inline';

type Phase = 'loading' | 'ready' | 'playing' | 'paused' | 'ended';

interface Ctl {
  engine: Engine | null;
  ctx: AudioContext | null;
  pcm: { L: Float32Array; R: Float32Array; sr: number } | null;
  buf: AudioBuffer | null;
  src: AudioBufferSourceNode | null;
  gain: GainNode | null;
  playing: boolean;
  useAudio: boolean;
  anchorCtx: number;
  anchorT: number;
  anchorPerf: number;
  t: number;
  raf: number;
  muted: boolean;
  frames: number[];
  last: number;
  quality: number;
  dirty: boolean;
  reflOff: boolean;
}

const fmt = (t: number) => {
  const s = Math.max(0, t);
  const m = Math.floor(s / 60);
  const ss = Math.floor(s % 60);
  const f = Math.floor((s % 1) * 24);
  return `${String(m).padStart(2, '0')}:${String(ss).padStart(2, '0')}:${String(f).padStart(2, '0')}`;
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const C = useRef<Ctl>({
    engine: null, ctx: null, pcm: null, buf: null, src: null, gain: null, playing: false, useAudio: false,
    anchorCtx: 0, anchorT: 0, anchorPerf: 0, t: 0, raf: 0, muted: false, frames: [], last: 0, quality: 1, dirty: true, reflOff: false,
  });
  const urlT = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('t') : null;
  const [phase, setPhase] = useState<Phase>(urlT ? 'paused' : 'loading');
  const [prog, setProg] = useState(0);
  const [progLabel, setProgLabel] = useState('building scene');
  const [t, setT] = useState(urlT ? clamp(parseFloat(urlT) || 0, 0, DURATION) : 0);
  const [muted, setMuted] = useState(false);
  const [err, setErr] = useState('');
  const [audioReady, setAudioReady] = useState(false);
  const [film, setFilm] = useState({ w: 1280, h: 536 });
  const [ui, setUi] = useState(true);
  const uiTimer = useRef<number>(0);
  const phaseRef = useRef<Phase>('loading');
  phaseRef.current = phase;

  // ---- layout -------------------------------------------------------------------------------
  const layout = useCallback(() => {
    const W = window.innerWidth;
    const H = window.innerHeight;
    const asp = W / H < 1.15 ? 1.5 : 2.39;
    const w = Math.min(W, H * asp);
    const h = w / asp;
    setFilm({ w: Math.floor(w), h: Math.floor(h) });
  }, []);
  useEffect(() => {
    layout();
    window.addEventListener('resize', layout);
    return () => window.removeEventListener('resize', layout);
  }, [layout]);

  // ---- engine + audio synthesis ---------------------------------------------------------------
  useEffect(() => {
    const c = C.current;
    let cancelled = false;
    let worker: Worker | null = null;
    try {
      const engine = new Engine(canvasRef.current!);
      c.engine = engine;
      const pr = Math.min(window.devicePixelRatio || 1, 1.5);
      engine.resize(film.w, film.h, pr);
      engine.render(c.t);
    } catch (e) {
      console.error(e);
      setErr('WebGL could not start on this device. Try a recent desktop browser with hardware acceleration enabled.');
      return;
    }
    const finish = (L: Float32Array, R: Float32Array, sr: number) => {
      if (cancelled) return;
      c.pcm = { L, R, sr };
      setAudioReady(true);
      setProg(1);
      setPhase((p) => (p === 'loading' ? (urlT ? 'paused' : 'ready') : p));
    };
    const fallback = async () => {
      setProgLabel('synthesising audio (main thread)');
      await new Promise((r) => setTimeout(r, 60));
      const { renderAudio } = await import('./film/audio');
      const r = renderAudio();
      finish(r.L, r.R, r.sr);
    };
    try {
      worker = new AudioWorker();
      worker.onmessage = (ev: MessageEvent) => {
        const d = ev.data;
        if (d.type === 'progress') {
          setProg(d.p);
          setProgLabel('synthesising audio · ' + d.label);
        } else if (d.type === 'done') finish(d.L, d.R, d.sr);
      };
      worker.onerror = () => {
        worker?.terminate();
        fallback();
      };
      worker.postMessage({ type: 'go' });
    } catch {
      fallback();
    }
    (window as any).__film = {
      seek: (tt: number) => {
        c.t = clamp(tt, 0, DURATION);
        c.anchorT = c.t;
        c.dirty = true;
        setT(c.t);
      },
    };
    return () => {
      cancelled = true;
      worker?.terminate();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // resize engine on layout change
  useEffect(() => {
    const c = C.current;
    if (!c.engine) return;
    const pr = Math.min(window.devicePixelRatio || 1, 1.5) * c.quality;
    c.engine.resize(film.w, film.h, pr);
    c.dirty = true;
  }, [film]);

  // ---- clock ----------------------------------------------------------------------------------
  const getTime = () => {
    const c = C.current;
    if (!c.playing) return c.t;
    if (c.useAudio && c.ctx) return c.anchorT + (c.ctx.currentTime - c.anchorCtx);
    return c.anchorT + (performance.now() - c.anchorPerf) / 1000;
  };

  const stopSrc = () => {
    const c = C.current;
    if (c.src) {
      try {
        c.src.onended = null;
        c.src.stop();
      } catch {
        /* already stopped */
      }
      c.src.disconnect();
      c.src = null;
    }
  };

  const play = useCallback(async (from: number, withAudio: boolean) => {
    const c = C.current;
    stopSrc();
    c.useAudio = false;
    if (withAudio && c.pcm) {
      try {
        if (!c.ctx) {
          const AC = window.AudioContext || (window as any).webkitAudioContext;
          c.ctx = new AC({ sampleRate: c.pcm.sr });
          c.gain = c.ctx.createGain();
          c.gain.connect(c.ctx.destination);
        }
        if (c.ctx.state === 'suspended') await c.ctx.resume();
        if (!c.buf) {
          c.buf = c.ctx.createBuffer(2, c.pcm.L.length, c.pcm.sr);
          c.buf.copyToChannel(c.pcm.L as any, 0);
          c.buf.copyToChannel(c.pcm.R as any, 1);
        }
        c.gain!.gain.value = c.muted ? 0 : 1;
        const src = c.ctx.createBufferSource();
        src.buffer = c.buf;
        src.connect(c.gain!);
        src.start(0, Math.min(from, c.buf.duration - 0.01));
        c.src = src;
        c.anchorCtx = c.ctx.currentTime;
        c.useAudio = true;
      } catch (e) {
        console.warn('audio unavailable, continuing silent', e);
      }
    }
    c.anchorT = from;
    c.anchorPerf = performance.now();
    c.t = from;
    c.playing = true;
    c.frames = [];
    setPhase('playing');
  }, []);

  const pause = useCallback(() => {
    const c = C.current;
    c.t = clamp(getTime(), 0, DURATION);
    c.playing = false;
    stopSrc();
    setPhase('paused');
    c.dirty = true;
  }, []);

  const seekTo = useCallback(
    (tt: number) => {
      const c = C.current;
      tt = clamp(tt, 0, DURATION);
      const was = c.playing;
      c.t = tt;
      c.anchorT = tt;
      c.dirty = true;
      setT(tt);
      if (was) play(tt, c.useAudio || !!c.pcm);
      else if (phaseRef.current === 'ended') setPhase('paused');
    },
    [play]
  );

  const toggleMute = useCallback(() => {
    const c = C.current;
    c.muted = !c.muted;
    if (c.gain) c.gain.gain.value = c.muted ? 0 : 1;
    setMuted(c.muted);
  }, []);

  const fullscreen = useCallback(() => {
    const el = wrapRef.current;
    if (!el) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else el.requestFullscreen?.().catch(() => undefined);
  }, []);

  // ---- render loop -----------------------------------------------------------------------------
  useEffect(() => {
    const c = C.current;
    let uiAcc = 0;
    const loop = (now: number) => {
      c.raf = requestAnimationFrame(loop);
      const e = c.engine;
      if (!e) return;
      let tt = c.t;
      if (c.playing) {
        tt = getTime();
        if (tt >= DURATION + 0.35) {
          c.playing = false;
          stopSrc();
          c.t = DURATION;
          tt = DURATION;
          setPhase('ended');
          setT(DURATION);
        } else c.t = tt;
      } else if (!c.dirty) return;
      c.dirty = false;
      const tr = clamp(tt, 0, DURATION);
      const fade = smooth(seg(tr, 0, 0.7)) * (1 - smooth(seg(tr, DURATION - 0.8, DURATION + 0.01)));
      const flash = 0.32 * Math.exp(-Math.max(0, tr - 17.72) * 9) * (tr > 17.72 ? 1 : 0) + 0.12 * Math.exp(-Math.max(0, tr - 6.2) * 12) * (tr > 6.2 ? 1 : 0);
      e.render(tr, fade, flash);
      // adaptive quality (only while playing)
      if (c.playing) {
        c.frames.push(now - c.last);
        if (c.frames.length >= 45) {
          const avg = c.frames.reduce((a, b) => a + b, 0) / c.frames.length;
          c.frames = [];
          if (avg > 46 && c.quality > 0.55) {
            c.quality = Math.max(0.55, c.quality * 0.82);
            e.resize(film.w, film.h, Math.min(window.devicePixelRatio || 1, 1.5) * c.quality);
          } else if (avg > 62 && !c.reflOff) {
            c.reflOff = true;
            e.setReflection(false);
          }
        }
      }
      c.last = now;
      uiAcc += 1;
      if (uiAcc % 3 === 0 || !c.playing) setT(tr);
    };
    c.raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(c.raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [film]);

  // ---- keyboard / ui visibility --------------------------------------------------------------------
  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const c = C.current;
      if (phaseRef.current === 'loading') return;
      if (ev.code === 'Space') {
        ev.preventDefault();
        if (phaseRef.current === 'playing') pause();
        else if (phaseRef.current === 'ready') play(0, true);
        else play(phaseRef.current === 'ended' ? 0 : c.t, true);
      } else if (ev.code === 'ArrowRight') seekTo(c.t + 2);
      else if (ev.code === 'ArrowLeft') seekTo(c.t - 2);
      else if (ev.key === 'm') toggleMute();
      else if (ev.key === 'f') fullscreen();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [pause, play, seekTo, toggleMute, fullscreen]);

  const poke = () => {
    setUi(true);
    window.clearTimeout(uiTimer.current);
    uiTimer.current = window.setTimeout(() => setUi(false), 2600);
  };

  // ---- derived HUD ---------------------------------------------------------------------------------
  const s = warp(t);
  const sw = stopwatch(s);
  const slow = slope(t);
  const shot = shotAt(t);
  const stopped = t >= 17.7;
  const showSW = t >= 5.6 && t < 24.5;
  const done = CORNERS.map((c) => tau(s) >= cornerTimes(c).tightB + 0.04);
  const started = phase !== 'loading' && phase !== 'ready';
  const endCard = smooth(seg(t, 24.2, 25.4));
  const titleA = smooth(seg(t, 0.5, 1.0)) * (1 - smooth(seg(t, 2.0, 2.5)));
  const radioA = smooth(seg(t, 1.25, 1.45)) * (1 - smooth(seg(t, 2.1, 2.4)));

  return (
    <div ref={wrapRef} className="relative flex h-full w-full select-none items-center justify-center bg-black" onMouseMove={poke} onTouchStart={poke}>
      <div className="relative overflow-hidden bg-black" style={{ width: film.w, height: film.h }}>
        <canvas ref={canvasRef} className="block" style={{ width: film.w, height: film.h }} />

        {/* HUD */}
        {started && (
          <div className="pointer-events-none absolute inset-0" style={{ fontSize: Math.max(10, film.w / 105) }}>
            <div className="absolute left-[2.2%] top-[4%] flex items-center gap-2 opacity-90">
              <span className="rec-dot inline-block h-[0.7em] w-[0.7em] rounded-full bg-[#ff3b1f]" />
              <span className="mono tracking-[0.2em] text-white/80">CAM {shot.id}</span>
              <span className="tracking-[0.22em] text-white/55">· {shot.name}</span>
            </div>
            <div className="mono absolute right-[2.2%] top-[4%] text-right tracking-[0.15em] text-white/60">
              <div>{fmt(t)}</div>
              <div className={slow < 0.9 ? 'text-[#ff7a3a]' : 'text-white/40'}>{slow < 0.9 ? `SLOW-MO ×${slow.toFixed(2)}` : 'REAL TIME'}</div>
            </div>
            {/* stopwatch + wheels */}
            <div className="absolute bottom-[6%] left-[2.2%] flex items-end gap-[1.2em] transition-opacity duration-500" style={{ opacity: showSW ? 1 : 0 }}>
              <div>
                <div className="tracking-[0.3em] text-white/50" style={{ fontSize: '0.8em' }}>
                  STATIONARY TIME
                </div>
                <div className="mono glow-orange font-semibold leading-none text-[#ff6a2a]" style={{ fontSize: '4.2em' }}>
                  {sw.toFixed(2)}
                  <span className="ml-1 text-white/60" style={{ fontSize: '0.4em' }}>
                    s
                  </span>
                </div>
              </div>
              <div className="mb-[0.5em] grid grid-cols-4 gap-[0.5em]">
                {CORNERS.map((c, i) => (
                  <div
                    key={c.id}
                    className="mono flex flex-col items-center rounded-sm border px-[0.7em] py-[0.35em] tracking-widest"
                    style={{
                      borderColor: done[i] ? '#38ffa0' : 'rgba(255,255,255,.25)',
                      color: done[i] ? '#38ffa0' : 'rgba(255,255,255,.55)',
                      background: done[i] ? 'rgba(56,255,160,.1)' : 'rgba(0,0,0,.35)',
                      boxShadow: done[i] ? '0 0 14px rgba(56,255,160,.35)' : 'none',
                    }}
                  >
                    <span>{c.id}</span>
                    <span style={{ fontSize: '0.8em' }}>{done[i] ? 'LOCKED' : stopped ? '—' : 'WORK'}</span>
                  </div>
                ))}
              </div>
            </div>
            {/* opening titles */}
            <div className="absolute bottom-[10%] left-[3%]" style={{ opacity: titleA }}>
              <div className="tracking-[0.5em] text-[#ff6a2a]" style={{ fontSize: '0.95em' }}>
                APEX VELOCE · CAR 27 · LAP 27/57
              </div>
              <div className="font-black italic leading-[0.95] text-white" style={{ fontSize: '5.4em', textShadow: '0 4px 30px rgba(0,0,0,.6)' }}>
                PIT STOP
              </div>
            </div>
            <div className="mono absolute bottom-[6%] left-1/2 -translate-x-1/2 rounded-sm bg-black/55 px-[1.2em] py-[0.4em] tracking-[0.25em] text-white/90" style={{ opacity: radioA }}>
              RADIO ▸ “BOX, BOX.”
            </div>
            {/* end card */}
            <div className="absolute inset-0" style={{ opacity: endCard * 0.8, background: 'radial-gradient(ellipse 60% 62% at 50% 50%, rgba(2,4,10,.82), rgba(2,4,10,.35) 70%, rgba(0,0,0,0) 100%)' }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center" style={{ opacity: endCard, transform: `translateY(${(1 - endCard) * 14}px)` }}>
              <div className="tracking-[0.5em] text-white/60" style={{ fontSize: '0.95em' }}>
                FOUR TYRES · EIGHT CREW · ONE STOP
              </div>
              <div className="mono glow-orange font-semibold leading-none text-[#ff6a2a]" style={{ fontSize: '11em' }}>
                {STOP_TIME.toFixed(2)}
                <span className="ml-2 text-white/70" style={{ fontSize: '0.3em' }}>
                  s
                </span>
              </div>
              <div className="mt-[1.4em] max-w-[70%] text-white/55" style={{ fontSize: '0.78em', lineHeight: 1.6 }}>
                Fully procedural: geometry, textures, motion, particles and sound are generated in code. No external assets.
                <br />
                Real F1 crews are ~20 people; this film uses a simplified 8-person crew with floor-mounted air-lift posts. Reference: the official record is 1.80 s
                (McLaren, Qatar GP 2023).
              </div>
            </div>
          </div>
        )}

        {/* controls */}
        {started && (
          <div
            className="absolute inset-x-0 bottom-0 flex items-center gap-3 bg-gradient-to-t from-black/80 to-transparent px-[2.2%] pb-2 pt-8 transition-opacity duration-500"
            style={{ opacity: ui || phase !== 'playing' ? 1 : 0 }}
          >
            <button
              aria-label={phase === 'playing' ? 'Pause' : 'Play'}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-white/30 text-sm text-white hover:border-[#ff5a14] hover:text-[#ff5a14]"
              onClick={() => (phase === 'playing' ? pause() : play(phase === 'ended' ? 0 : C.current.t, !!C.current.pcm))}
            >
              {phase === 'playing' ? '❚❚' : phase === 'ended' ? '↻' : '▶'}
            </button>
            <div className="relative flex-1">
              <input
                type="range"
                className="scrub w-full"
                min={0}
                max={DURATION}
                step={0.01}
                value={t}
                onChange={(e) => seekTo(parseFloat(e.target.value))}
                aria-label="Timeline"
              />
              {SHOTS.slice(1).map((sh) => (
                <span key={sh.id} className="pointer-events-none absolute top-[9px] h-[5px] w-px bg-white/45" style={{ left: `${(sh.t0 / DURATION) * 100}%` }} />
              ))}
            </div>
            <span className="mono w-[4.8em] text-right text-xs text-white/60">{t.toFixed(1)} / 30.0</span>
            <button className="h-8 rounded-full border border-white/30 px-3 text-xs tracking-widest text-white hover:border-[#ff5a14]" onClick={toggleMute}>
              {muted ? 'SOUND OFF' : 'SOUND ON'}
            </button>
            <button className="h-8 rounded-full border border-white/30 px-3 text-xs tracking-widest text-white hover:border-[#ff5a14]" onClick={fullscreen}>
              FULL
            </button>
          </div>
        )}

        {/* start / loading overlay */}
        {(phase === 'loading' || phase === 'ready') && !err && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-[radial-gradient(ellipse_at_center,rgba(12,20,38,0.55),rgba(0,0,0,0.92))] text-center backdrop-blur-[2px]">
            <div className="tracking-[0.6em] text-[#ff6a2a]" style={{ fontSize: Math.max(10, film.w / 100) }}>
              A 30-SECOND PROCEDURAL FILM
            </div>
            <h1 className="font-black italic leading-none text-white" style={{ fontSize: Math.max(34, film.w / 11), textShadow: '0 6px 40px rgba(255,90,20,.35)' }}>
              PIT STOP
            </h1>
            <div className="mt-2 text-white/60" style={{ fontSize: Math.max(11, film.w / 95) }}>
              Detailed F1 car · 8-person crew · all four tyres · synthesised audio
            </div>
            <div className="mt-[2.2em]" style={{ fontSize: Math.max(11, film.w / 95) }}>
              {phase === 'loading' ? (
                <div className="w-[22em]">
                  <div className="mono mb-2 tracking-widest text-white/60">{progLabel}…</div>
                  <div className="h-[3px] w-full overflow-hidden rounded bg-white/15">
                    <div className="h-full bg-[#ff5a14] transition-all" style={{ width: `${Math.round(prog * 100)}%` }} />
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <button
                    className="rounded-full bg-[#ff5a14] px-[2.4em] py-[0.9em] font-bold tracking-[0.3em] text-black shadow-[0_0_40px_rgba(255,90,20,.6)] transition hover:scale-105 hover:bg-[#ff7a3a]"
                    onClick={() => {
                      C.current.muted = false;
                      play(0, true);
                    }}
                    disabled={!audioReady}
                  >
                    ▶ PLAY WITH SOUND
                  </button>
                  <button
                    className="tracking-[0.25em] text-white/50 underline-offset-4 hover:text-white hover:underline"
                    onClick={() => {
                      C.current.muted = true;
                      setMuted(true);
                      play(0, false);
                    }}
                  >
                    play without sound
                  </button>
                </div>
              )}
            </div>
            <div className="absolute bottom-[4%] text-white/35" style={{ fontSize: Math.max(9, film.w / 120) }}>
              space = play/pause · ← → = ±2 s · M = mute · F = fullscreen · headphones recommended
            </div>
          </div>
        )}
        {err && (
          <div className="absolute inset-0 flex items-center justify-center bg-black p-10 text-center text-white/80" style={{ fontSize: 16 }}>
            {err}
          </div>
        )}
      </div>
    </div>
  );
}
