import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Renderer } from "./engine/renderer";
import { AudioEngine } from "./audio/engine";
import { CAPTIONS, CHAPTERS, TOTAL } from "./engine/director";
import { cn } from "./utils/cn";

type Phase = "loading" | "ready" | "running";

const DIP_TIMES = [65.1, 68.7, 79.7, 88.7, 100.7, 108.0, 120.8, 129.8];

function fmt(t: number) {
  const m = Math.floor(t / 60),
    s = Math.floor(t % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const rendererRef = useRef<Renderer | null>(null);
  const audioRef = useRef<AudioEngine | null>(null);
  const pendingSeek = useRef<number | null>(null);
  const lastTRef = useRef(0);
  const idleTimer = useRef<number | null>(null);

  const [phase, setPhase] = useState<Phase>("loading");
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("准备纸张 · preparing paper");
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [muted, setMuted] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);
  const [stats, setStats] = useState({ strokes: 0, regions: 0 });
  const [error, setError] = useState<string | null>(null);

  // ---------- setup ----------
  useEffect(() => {
    const canvas = canvasRef.current!;
    let renderer: Renderer;
    try {
      renderer = new Renderer(canvas);
    } catch (e) {
      setError(String(e));
      return;
    }
    rendererRef.current = renderer;
    setStats({ strokes: renderer.strokeCount, regions: renderer.regionCount });
    const audio = new AudioEngine();
    audioRef.current = audio;

    const doResize = () => {
      const r = wrapRef.current!.getBoundingClientRect();
      renderer.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 2));
      renderer.render(audio.time, performance.now() / 1000);
    };
    doResize();
    const ro = new ResizeObserver(doResize);
    ro.observe(wrapRef.current!);

    setLabel("削铅笔 · sharpening pencils");
    setProgress(0.04);
    audio
      .prepare((p, l) => {
        setProgress(0.05 + p * 0.95);
        setLabel(l);
      })
      .then(() => {
        setProgress(1);
        setPhase("ready");
      })
      .catch((e) => setError(String(e)));

    return () => ro.disconnect();
  }, []);

  // ---------- main loop ----------
  useEffect(() => {
    if (phase !== "running") return;
    let raf = 0;
    const loop = () => {
      const renderer = rendererRef.current!,
        audio = audioRef.current!;
      if (pendingSeek.current !== null) {
        const v = pendingSeek.current;
        pendingSeek.current = null;
        audio.seek(v);
        lastTRef.current = v;
      }
      const now = audio.time;
      renderer.setTime(now);
      renderer.render(now, performance.now() / 1000);
      audio.updateSfx(renderer.tool);
      // dip sounds when the brush goes to the jar (only on forward crossings)
      const prev = lastTRef.current;
      if (now > prev && now - prev < 1) for (const d of DIP_TIMES) if (prev < d && now >= d) audio.dip();
      lastTRef.current = now;
      if (renderer.frameCount % 6 === 0) setT(now);
      if (audio.playing && now >= audio.duration - 0.02) {
        audio.pause();
        setPlaying(false);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    // debugging / frame-check hook: jump to a time and pause
    (window as unknown as { __seek?: (v: number) => void }).__seek = (v: number) => {
      const renderer = rendererRef.current!,
        audio = audioRef.current!;
      audio.pause();
      setPlaying(false);
      audio.seek(v);
      renderer.setTime(v);
      renderer.render(v, performance.now() / 1000);
      lastTRef.current = v;
      setT(v);
    };
    (window as unknown as { __stats?: () => { t: number; frames: number } }).__stats = () => ({ t: audioRef.current!.time, frames: rendererRef.current!.frameCount });
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // ---------- controls ----------
  const start = useCallback(async () => {
    const audio = audioRef.current!;
    audio.init();
    await audio.play();
    setPlaying(true);
    setPhase("running");
  }, []);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current!;
    if (audio.playing) {
      audio.pause();
      setPlaying(false);
    } else {
      if (audio.time >= audio.duration - 0.05) {
        pendingSeek.current = 0;
        rendererRef.current!.rebuild(0);
      }
      await audio.play();
      setPlaying(true);
    }
  }, []);

  const seekTo = useCallback((v: number) => {
    pendingSeek.current = Math.max(0, Math.min(TOTAL, v));
    setT(v);
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      audioRef.current?.setMuted(!m);
      return !m;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) document.documentElement.requestFullscreen?.();
    else document.exitFullscreen?.();
  }, []);

  useEffect(() => {
    if (phase !== "running") return;
    const onKey = (e: KeyboardEvent) => {
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") seekTo(audioRef.current!.time + 5);
      else if (e.code === "ArrowLeft") seekTo(audioRef.current!.time - 5);
      else if (e.key === "m" || e.key === "M") toggleMute();
      else if (e.key === "f" || e.key === "F") toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [phase, togglePlay, seekTo, toggleMute, toggleFullscreen]);

  // auto-hide controls while playing
  const poke = useCallback(() => {
    setControlsVisible(true);
    if (idleTimer.current) window.clearTimeout(idleTimer.current);
    idleTimer.current = window.setTimeout(() => setControlsVisible(false), 3200);
  }, []);
  useEffect(() => {
    if (!playing) {
      setControlsVisible(true);
      if (idleTimer.current) window.clearTimeout(idleTimer.current);
    } else poke();
  }, [playing, poke]);

  const caption = useMemo(() => CAPTIONS.find((c) => t >= c.t0 && t <= c.t1), [t]);
  const chapter = useMemo(() => [...CHAPTERS].reverse().find((c) => t >= c.t) ?? CHAPTERS[0], [t]);
  const chapterIdx = CHAPTERS.indexOf(chapter);
  const capVisible = !!caption && Math.min(t - (caption?.t0 ?? 0), (caption?.t1 ?? 0) - t) > 0.35;

  return (
    <div
      ref={wrapRef}
      className="fixed inset-0 overflow-hidden bg-[#231d19] select-none"
      onMouseMove={poke}
      onTouchStart={poke}
      onClick={() => phase === "running" && !controlsVisible && poke()}
    >
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full block" />

      {/* ---------- title block ---------- */}
      {phase === "running" && (
        <div className={cn("absolute left-4 top-4 md:left-7 md:top-6 transition-opacity duration-700 pointer-events-none rounded-lg bg-[#f3eadb]/85 backdrop-blur-[3px] border border-[#2b2119]/10 shadow-[0_6px_20px_rgba(20,12,6,0.2)] px-4 py-2.5 md:px-5 md:py-3", controlsVisible ? "opacity-100" : "opacity-0")}>
          <div className="flex items-baseline gap-3">
            <h1 className="font-serif-cn text-[#2b2119] text-xl md:text-2xl tracking-[0.3em]">巴比伦</h1>
            <span className="font-serif-en text-[#8a7354] text-[10px] md:text-xs tracking-[0.25em] uppercase">Babylon · drawn live</span>
          </div>
          <div className="mt-1 flex items-center gap-2 text-[#4a3b2c] text-xs md:text-sm font-serif-cn">
            <span className="inline-block w-5 h-px bg-[#8a7354]/60" />
            <span key={chapter.zh} className="chapter-in">
              {chapterIdx + 1 < 10 ? `0${chapterIdx + 1}` : chapterIdx + 1} · {chapter.zh}
              <span className="ml-2 text-[#8a7354] font-serif-en italic">{chapter.en}</span>
            </span>
          </div>
        </div>
      )}

      {/* ---------- caption ---------- */}
      {phase === "running" && (
        <div className="absolute inset-x-0 bottom-[7.5rem] md:bottom-[8.5rem] flex justify-center px-4 pointer-events-none">
          <div className={cn("max-w-3xl text-center transition-all duration-500 rounded-lg px-5 py-2.5 md:px-7 md:py-3 bg-[#f3eadb]/88 backdrop-blur-[3px] shadow-[0_6px_24px_rgba(20,12,6,0.25)] border border-[#2b2119]/10", capVisible ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2")}>
            <p className="font-serif-cn text-[#2b2119] text-sm md:text-lg leading-relaxed">{caption?.zh}</p>
            <p className="font-serif-en text-[#6d5a43] text-[11px] md:text-sm italic mt-1">{caption?.en}</p>
          </div>
        </div>
      )}

      {/* ---------- control bar ---------- */}
      {phase === "running" && (
        <div className={cn("absolute inset-x-0 bottom-0 transition-opacity duration-500", controlsVisible ? "opacity-100" : "opacity-0 pointer-events-none")}>
          <div className="mx-auto max-w-5xl px-4 pb-4 md:pb-6">
            <div className="rounded-xl bg-[#17120f]/70 backdrop-blur-md border border-[#d8c7a5]/15 px-3 md:px-5 py-2.5 md:py-3 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
              {/* scrubber */}
              <div className="relative h-6 flex items-center">
                <div className="absolute inset-x-0 h-[3px] rounded bg-[#d8c7a5]/20" />
                <div className="absolute left-0 h-[3px] rounded bg-[#e2b85a]" style={{ width: `${(t / TOTAL) * 100}%` }} />
                {CHAPTERS.map((c) => (
                  <button
                    key={c.t}
                    title={`${c.zh} · ${c.en}`}
                    onClick={() => seekTo(c.t)}
                    className={cn("absolute -translate-x-1/2 w-2.5 h-2.5 rounded-full border transition-colors", t >= c.t ? "bg-[#e2b85a] border-[#e2b85a]" : "bg-[#17120f] border-[#d8c7a5]/60 hover:border-[#e2b85a]")}
                    style={{ left: `${(c.t / TOTAL) * 100}%` }}
                  />
                ))}
                <input
                  type="range"
                  min={0}
                  max={TOTAL}
                  step={0.05}
                  value={t}
                  onChange={(e) => seekTo(parseFloat(e.target.value))}
                  className="absolute inset-0 w-full opacity-0 cursor-pointer"
                  aria-label="timeline"
                />
              </div>
              <div className="mt-1.5 flex items-center gap-3 md:gap-4 text-[#eadfc9]">
                <button onClick={togglePlay} className="w-9 h-9 rounded-full bg-[#e2b85a] text-[#2a2016] flex items-center justify-center hover:bg-[#f0c86a] transition-colors" aria-label={playing ? "pause" : "play"}>
                  {playing ? (
                    <svg width="14" height="14" viewBox="0 0 14 14"><rect x="2" y="1" width="3.5" height="12" fill="currentColor" /><rect x="8.5" y="1" width="3.5" height="12" fill="currentColor" /></svg>
                  ) : (
                    <svg width="14" height="14" viewBox="0 0 14 14"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
                  )}
                </button>
                <span className="font-serif-en tabular-nums text-xs md:text-sm text-[#d8c7a5]">
                  {fmt(t)} <span className="opacity-50">/ {fmt(TOTAL)}</span>
                </span>
                <div className="hidden md:flex items-center gap-1.5 flex-1 overflow-hidden">
                  {CHAPTERS.map((c, i) => (
                    <button
                      key={c.t}
                      onClick={() => seekTo(c.t)}
                      className={cn("font-serif-cn text-xs px-2 py-0.5 rounded transition-colors whitespace-nowrap", i === chapterIdx ? "bg-[#d8c7a5]/15 text-[#f4ead6]" : "text-[#d8c7a5]/55 hover:text-[#f4ead6]")}
                    >
                      {c.zh}
                    </button>
                  ))}
                </div>
                <div className="flex-1 md:hidden" />
                <span className="hidden lg:inline font-serif-en text-[10px] text-[#d8c7a5]/40 tracking-wider">
                  {stats.strokes} strokes · {stats.regions} washes · space / ← → / M / F
                </span>
                <button onClick={toggleMute} className="w-8 h-8 rounded-full hover:bg-[#d8c7a5]/10 flex items-center justify-center" aria-label="mute">
                  {muted ? (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M18 9l-4 6M14 9l4 6" /></svg>
                  ) : (
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16 8.5a5 5 0 010 7M18.5 6a9 9 0 010 12" /></svg>
                  )}
                </button>
                <button onClick={toggleFullscreen} className="w-8 h-8 rounded-full hover:bg-[#d8c7a5]/10 flex items-center justify-center" aria-label="fullscreen">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------- loading / start ---------- */}
      {phase !== "running" && (
        <div className="absolute inset-0 flex items-center justify-center bg-[#17120f]/55 backdrop-blur-[2px]">
          <div className="relative w-[min(92vw,560px)] rounded-2xl bg-[#f3eadb] text-[#2b2119] shadow-[0_30px_80px_rgba(0,0,0,0.6)] overflow-hidden paper-card">
            <div className="px-8 pt-9 pb-8 md:px-12 md:pt-12 md:pb-10">
              <div className="flex items-end justify-between gap-6">
                <div>
                  <div className="font-serif-en text-[11px] tracking-[0.35em] uppercase text-[#8a7354]">Live drawing · c. 575 BCE</div>
                  <h1 className="font-serif-cn text-4xl md:text-5xl tracking-[0.2em] mt-2">巴比伦</h1>
                  <div className="font-serif-en italic text-[#6d5a43] mt-1 text-sm md:text-base">Babylon, drawn and painted in your browser</div>
                </div>
                <div className="hidden sm:block">
                  <div className="seal font-serif-cn">神<br />之<br />門</div>
                </div>
              </div>
              <p className="font-serif-cn text-[13px] md:text-sm leading-relaxed text-[#4a3b2c] mt-6">
                先用铅笔一笔一笔起稿：地平线、塔庙、伊什塔尔门、空中花园、幼发拉底河；再像水彩一样湿画铺色、深入刻画。
                场景按真实透视建模，画面与配乐全部由代码实时生成，没有一张图片。
              </p>
              <div className="mt-6">
                <div className="flex justify-between font-serif-en text-[11px] tracking-wider text-[#8a7354] uppercase">
                  <span>{phase === "ready" ? "ready · 一切就绪" : label}</span>
                  <span className="tabular-nums">{Math.round(progress * 100)}%</span>
                </div>
                <div className="mt-2 h-[3px] bg-[#2b2119]/10 rounded overflow-hidden">
                  <div className="h-full bg-[#2b2119] transition-[width] duration-300" style={{ width: `${progress * 100}%` }} />
                </div>
              </div>
              {error ? (
                <div className="mt-6 text-sm text-red-700 font-mono break-all">{error}</div>
              ) : (
                <button
                  onClick={start}
                  disabled={phase !== "ready"}
                  className={cn(
                    "mt-7 w-full h-12 rounded-full font-serif-cn tracking-[0.3em] text-base transition-all",
                    phase === "ready" ? "bg-[#2b2119] text-[#f3eadb] hover:bg-[#3d2f22] shadow-[0_8px_24px_rgba(43,33,25,0.35)]" : "bg-[#2b2119]/10 text-[#2b2119]/40 cursor-wait"
                  )}
                >
                  {phase === "ready" ? "开始作画" : "正在准备"}
                  <span className="font-serif-en tracking-normal text-sm ml-3 opacity-70">{phase === "ready" ? "Begin" : "preparing"}</span>
                </button>
              )}
              <div className="mt-4 font-serif-en text-[11px] text-[#8a7354] text-center tracking-wide">
                {stats.strokes} pencil strokes · {stats.regions} watercolour washes · 2′32″ with sound
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
