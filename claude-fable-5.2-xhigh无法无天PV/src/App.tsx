import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent as ReactKeyboardEvent, PointerEvent as ReactPointerEvent } from "react";
import { Synth } from "./pv/audio";
import { buildFrame } from "./pv/director";
import { Renderer } from "./pv/gl";
import { LOCKUP, glyphSvgPath } from "./pv/glyphs";
import { FONT_SPECS, drawFrame } from "./pv/scenes2d";
import { buildSdfAtlas } from "./pv/sdf";
import { BAR, BEAT, DURATION, SCENES, TOTAL_BARS } from "./pv/timeline";

interface Store {
  t: number;
  playing: boolean;
  clock: number;
  mx: number;
  my: number;
  mAct: number;
  lastMove: number;
  si: number;
}

const pad = (n: number, l = 2) => String(n).padStart(l, "0");
const fmt = (t: number) => `${pad(Math.floor(t / 60))}:${pad(Math.floor(t % 60))}.${Math.floor((t * 10) % 10)}`;

const btn =
  "pointer-events-auto inline-flex h-10 items-center justify-center gap-2 border border-bone/25 px-3 font-mono text-[10px] uppercase tracking-[0.18em] text-bone/85 transition-colors hover:border-blood hover:bg-blood hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blood sm:h-8";

/** the wordmark, straight from the hand-plotted polygons */
function Wordmark({ className }: { className?: string }) {
  const paths = useMemo(() => LOCKUP.map(glyphSvgPath), []);
  return (
    <svg viewBox="0 -40 3990 1020" className={className} role="img" aria-label="无法无天">
      {paths.map((d, i) => (
        <path key={i} d={d} transform={`translate(${i * 990} 0)`} fill="currentColor" />
      ))}
    </svg>
  );
}

export default function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const glRef = useRef<HTMLCanvasElement>(null);
  const flatRef = useRef<HTMLCanvasElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLSpanElement>(null);
  const progRef = useRef<HTMLDivElement>(null);
  const hideTimer = useRef<number>(0);
  const store = useRef<Store>({ t: 0, playing: true, clock: 0, mx: 0, my: 0, mAct: 0, lastMove: -1e9, si: 0 });
  const synth = useMemo(() => new Synth(), []);
  const soundRef = useRef(false);

  const [playing, setPlaying] = useState(true);
  const [sound, setSound] = useState(false);
  const [si, setSi] = useState(0);
  const [ended, setEnded] = useState(false);
  const [ui, setUi] = useState(true);
  const [early, setEarly] = useState(true);
  const [dismissed, setDismissed] = useState(false);
  const [noGL, setNoGL] = useState(false);
  const [hud] = useState(() => new URLSearchParams(window.location.search).get("hud") !== "0");
  const [narrow] = useState(() => window.matchMedia("(max-width: 639px)").matches);

  // ------------------------------------------------------------ render loop
  useEffect(() => {
    const glCanvas = glRef.current!;
    const flat = flatRef.current!;
    const S = store.current;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let renderer: Renderer | null = null;
    try {
      renderer = new Renderer(glCanvas);
      renderer.setSdf(buildSdfAtlas());
    } catch (err) {
      console.warn("[无法无天] WebGL2 不可用，退回 Canvas 2D。", err);
      renderer = null;
    }
    const layer = renderer ? document.createElement("canvas") : flat;
    const ctx = layer.getContext("2d")!;
    if (!renderer) setNoGL(true);

    let W = 2;
    let H = 2;
    let sc = 1;
    // render budget in pixels; drops automatically if the machine can't hold the frame rate
    let budget = 3.0e6;
    const resize = () => {
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      sc = Math.min(window.devicePixelRatio || 1, 2);
      if (cw * ch * sc * sc > budget) sc = Math.sqrt(budget / (cw * ch));
      W = Math.max(2, Math.round(cw * sc));
      H = Math.max(2, Math.round(ch * sc));
      glCanvas.width = W;
      glCanvas.height = H;
      layer.width = W;
      layer.height = H;
      renderer?.resize(W, H);
    };
    resize();
    window.addEventListener("resize", resize);

    // web fonts for the secondary type (the title needs none)
    let ready = false;
    Promise.all(FONT_SPECS.map(([spec, sample]) => document.fonts.load(spec, sample).catch(() => []))).then(() => {
      ready = true;
    });

    const params = new URLSearchParams(window.location.search);
    const adaptive = !params.has("t");
    let slowAcc = 0;
    let slowN = 0;
    if (params.has("t")) {
      S.t = Math.max(0, Math.min(DURATION, parseFloat(params.get("t") || "0") || 0));
      S.playing = false;
      setPlaying(false);
    }
    (window as unknown as { __pv: unknown }).__pv = {
      seek: (t: number) => {
        S.t = t;
        S.playing = false;
      },
      store: S,
      synth,
      get ready() {
        return ready;
      },
    };

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const raw = (now - last) / 1000;
      const dt = Math.min(0.2, raw);
      last = now;
      S.clock += dt;
      if (adaptive && raw < 0.4) {
        slowAcc += raw;
        if (++slowN >= 24) {
          const avg = slowAcc / slowN;
          if (avg > 0.024 && budget > 0.6e6) {
            budget *= avg > 0.05 ? 0.5 : 0.75;
            resize();
          }
          slowAcc = 0;
          slowN = 0;
        }
      }
      if (S.playing) {
        S.t += dt;
        if (S.t >= DURATION) {
          S.t = DURATION;
          S.playing = false;
          setPlaying(false);
          setEnded(true);
        }
      }
      synth.tick(S.t, S.playing);
      const target = now - S.lastMove < 1800 ? 1 : 0;
      S.mAct += (target - S.mAct) * Math.min(1, dt * 5);

      const f = buildFrame({
        t: S.t,
        clock: S.clock,
        w: W,
        h: H,
        dpr: sc,
        mouseX: S.mx,
        mouseY: S.my,
        mouseAct: S.mAct,
        noGL: !renderer,
        reduce,
        playing: S.playing,
      });
      drawFrame(ctx, f);
      renderer?.render(layer, f);

      if (f.si !== S.si) {
        S.si = f.si;
        setSi(f.si);
      }
      if (timeRef.current) timeRef.current.textContent = fmt(S.t);
      if (barRef.current) {
        const b = Math.min(TOTAL_BARS - 1, Math.floor(S.t / BAR));
        barRef.current.textContent = `${pad(b + 1)}.${Math.floor((S.t - b * BAR) / BEAT) + 1}`;
      }
      if (progRef.current) progRef.current.style.transform = `scaleX(${S.t / DURATION})`;
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [synth]);

  // ------------------------------------------------------------ transport
  const poke = useCallback(() => {
    setUi(true);
    window.clearTimeout(hideTimer.current);
    hideTimer.current = window.setTimeout(() => {
      if (store.current.playing) setUi(false);
    }, 2600);
  }, []);

  const seek = useCallback(
    (t: number) => {
      const S = store.current;
      S.t = Math.max(0, Math.min(DURATION - 0.01, t));
      synth.reset();
      setEnded(false);
    },
    [synth],
  );

  const togglePlay = useCallback(() => {
    const S = store.current;
    if (S.t >= DURATION - 0.02) S.t = 0;
    S.playing = !S.playing;
    setPlaying(S.playing);
    setEnded(false);
    synth.reset();
    poke();
  }, [synth, poke]);

  const replay = useCallback(
    (withSound: boolean) => {
      const S = store.current;
      S.t = 0;
      S.playing = true;
      setPlaying(true);
      setEnded(false);
      if (withSound) {
        soundRef.current = true;
        synth.setMuted(false);
        setSound(true);
      }
      synth.reset();
      poke();
    },
    [synth, poke],
  );

  const toggleSound = useCallback(() => {
    const next = !soundRef.current;
    soundRef.current = next;
    synth.setMuted(!next);
    setSound(next);
  }, [synth]);

  const toggleFull = useCallback(() => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void rootRef.current?.requestFullscreen?.();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      const k = e.key.toLowerCase();
      if (k === " " && tag !== "BUTTON") {
        e.preventDefault();
        togglePlay();
      } else if (k === "arrowright") seek(store.current.t + BAR);
      else if (k === "arrowleft") seek(store.current.t - BAR);
      else if (k === "m") toggleSound();
      else if (k === "f") toggleFull();
      else if (k === "r") replay(false);
      else return;
      poke();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [togglePlay, seek, toggleSound, toggleFull, replay, poke]);

  useEffect(() => {
    poke();
    const id = window.setTimeout(() => setEarly(false), 14000);
    return () => {
      window.clearTimeout(id);
      window.clearTimeout(hideTimer.current);
    };
  }, [poke]);

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    const S = store.current;
    S.mx = (e.clientX - r.left - r.width / 2) / r.height;
    S.my = (e.clientY - r.top - r.height / 2) / r.height;
    S.lastMove = performance.now();
    poke();
  };

  const scrub = (e: ReactPointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    seek(((e.clientX - r.left) / r.width) * DURATION);
  };
  const scrubKey = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Home") seek(0);
    if (e.key === "End") seek(DURATION - BAR);
  };

  const scene = SCENES[si];
  const wantSound = !sound && !dismissed && !ended;
  // on phones the header itself carries the sound call-to-action, so keep it up for the first seconds
  const show = ui || !playing || (narrow && early && wantSound);
  const showPrompt = hud && wantSound && (early || show) && scene.id !== "end";

  return (
    <div
      ref={rootRef}
      onPointerMove={onMove}
      className={`fixed inset-0 touch-none overflow-hidden bg-ink select-none ${show ? "" : "cursor-none"}`}
    >
      <canvas
        ref={glRef}
        onClick={togglePlay}
        role="img"
        aria-label="无法无天 — 动态标志宣传片：手写多边形字形、GLSL 着色器与实时合成配乐"
        className={`absolute inset-0 h-full w-full ${noGL ? "hidden" : "block"}`}
      />
      <canvas
        ref={flatRef}
        onClick={togglePlay}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full ${noGL ? "block" : "hidden"}`}
      />

      {hud && (
        <>
          {/* ---- top bar */}
          <header
            className={`pointer-events-none absolute inset-x-0 top-0 flex h-12 items-center justify-between gap-3 border-b border-bone/10 bg-ink/90 px-3 transition-transform duration-500 sm:px-5 ${
              show ? "translate-y-0" : "-translate-y-full"
            }`}
          >
            <div className="flex min-w-0 items-center gap-3">
              <Wordmark className="h-5 w-auto shrink-0 text-bone" />
              <span className="hidden border border-blood px-1.5 py-0.5 font-mono text-[9px] font-bold tracking-[0.25em] text-blood sm:inline">
                PV
              </span>
              <span className="hidden font-mono text-[9px] tracking-[0.18em] whitespace-nowrap text-bone/30 xl:inline">
                空格 暂停 · ← → 跳小节 · M 声音 · F 全屏
              </span>
            </div>
            <div className="flex min-w-0 items-baseline gap-2 font-mono text-[10px] tracking-[0.2em] text-bone/70">
              <span className="font-bold text-blood">{pad(si + 1)}</span>
              <span className="text-bone/35">/ {pad(SCENES.length)}</span>
              <span className="font-song text-[13px] font-black tracking-[0.15em] text-bone">{scene.zh}</span>
              <span className="hidden truncate md:inline">{scene.en}</span>
              <span className="hidden truncate text-bone/35 lg:inline">— {scene.tech}</span>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={toggleSound}
                aria-pressed={sound}
                aria-label={sound ? "关闭声音" : "打开声音"}
                className={`${btn} ${wantSound ? "max-sm:border-blood max-sm:bg-blood max-sm:font-bold max-sm:text-ink" : ""}`}
              >
                <span className={`h-1.5 w-1.5 ${sound ? "bg-blood" : wantSound ? "blink bg-current" : "bg-bone/30"}`} />
                {sound ? "声音 开" : wantSound ? <><span className="sm:hidden">开声 ▶</span><span className="max-sm:hidden">声音 关</span></> : "声音 关"}
              </button>
              <button type="button" onClick={toggleFull} className={`${btn} max-sm:hidden`} aria-label="全屏 Fullscreen">
                全屏
              </button>
            </div>
          </header>

          {/* ---- bottom bar */}
          <footer
            className={`pointer-events-none absolute inset-x-0 bottom-0 border-t border-bone/10 bg-ink/90 px-3 pt-2 pb-3 transition-transform duration-500 sm:px-5 ${
              show ? "translate-y-0" : "translate-y-full"
            }`}
          >
            <div className="flex items-center gap-3">
              <button type="button" onClick={togglePlay} className={`${btn} w-20 shrink-0`} aria-label={playing ? "暂停" : "播放"}>
                {playing ? "暂停 ❚❚" : ended ? "重播 ↻" : "播放 ▶"}
              </button>
              <div
                role="slider"
                tabIndex={0}
                aria-label="时间轴 Timeline"
                aria-valuemin={0}
                aria-valuemax={Math.round(DURATION)}
                aria-valuenow={Math.round(scene.startBar * BAR)}
                aria-valuetext={`${scene.zh} ${scene.en}`}
                onKeyDown={scrubKey}
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  scrub(e);
                }}
                onPointerMove={(e) => {
                  if (e.buttons & 1) scrub(e);
                }}
                className="pointer-events-auto relative min-w-0 flex-1 cursor-pointer py-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blood"
              >
                <div className="pointer-events-none flex">
                  {SCENES.map((s, i) => (
                    <div
                      key={s.id}
                      style={{ flexGrow: s.bars, flexBasis: 0 }}
                      className={`min-w-0 border-l pb-1.5 pl-1.5 font-mono text-[9px] tracking-[0.14em] ${
                        i === si ? "border-blood text-bone" : "border-bone/25 text-bone/40"
                      }`}
                    >
                      <span className={i === si ? "text-blood" : ""}>{pad(i + 1)}</span>
                      <span className="ml-1.5 hidden font-song text-[11px] font-bold sm:inline">{s.zh}</span>
                    </div>
                  ))}
                </div>
                <div className="pointer-events-none relative h-[3px] bg-bone/15">
                  <div ref={progRef} className="absolute inset-0 origin-left bg-blood" style={{ transform: "scaleX(0)" }} />
                </div>
              </div>
              <div className="shrink-0 text-right font-mono text-[10px] leading-tight tracking-[0.12em] text-bone/80 tabular-nums">
                <div>
                  <span ref={timeRef}>00:00.0</span>
                  <span className="hidden text-bone/35 sm:inline"> / {fmt(DURATION)}</span>
                </div>
                <div className="text-bone/40">
                  BAR <span ref={barRef}>01.1</span>
                </div>
              </div>
            </div>
          </footer>

          {/* ---- sound prompt */}
          {showPrompt && (
            <p className="pointer-events-none absolute inset-x-0 top-12 bg-ink/85 py-1 text-center font-mono text-[9px] tracking-[0.2em] text-bone/70 sm:hidden">
              含快速闪烁与震屏 · FLASHING IMAGERY
            </p>
          )}
          {showPrompt && (
            <div className="pointer-events-none absolute inset-x-0 top-16 flex flex-col items-center gap-2 px-4 max-sm:hidden">
              <div className="pointer-events-auto flex shadow-[5px_5px_0_0_var(--color-ink)]">
                <button
                  type="button"
                  onClick={() => replay(true)}
                  className="flex h-11 items-center gap-3 bg-blood px-4 font-mono text-[11px] font-bold tracking-[0.2em] text-ink transition-colors hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone"
                >
                  <span className="blink h-2 w-2 bg-ink" />
                  开声重播
                  <span className="hidden opacity-60 sm:inline">REPLAY WITH SOUND</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDismissed(true)}
                  aria-label="关闭提示"
                  className="h-11 w-11 border-l border-ink/30 bg-blood font-mono text-sm font-bold text-ink transition-colors hover:bg-bone focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bone"
                >
                  ×
                </button>
              </div>
              <p className="bg-ink/80 px-2 py-1 font-mono text-[9px] tracking-[0.2em] text-bone/70">
                含快速闪烁与震屏 · FLASHING IMAGERY
              </p>
            </div>
          )}

          {/* ---- after the last bar: the end card stays alive under the cursor */}
          {ended && (
            <p className="pointer-events-none absolute inset-x-0 top-16 text-center font-mono text-[9px] tracking-[0.24em] text-bone/55 max-sm:hidden">
              移动光标，推一推它 · MOVE THE CURSOR
            </p>
          )}

          {noGL && (
            <p className="pointer-events-none absolute top-14 left-3 bg-blood px-2 py-1 font-mono text-[9px] tracking-[0.16em] text-ink sm:left-5">
              此设备不支持 WebGL2 — 正在以无着色器模式播放
            </p>
          )}
        </>
      )}
    </div>
  );
}
