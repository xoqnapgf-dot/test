import { useCallback, useEffect, useRef, useState } from "react";
import { CHAPTERS, DURATION, T, chapterAt, useTimeline } from "../core/timeline";
import { audio } from "../audio/engine";

const fmt = (t: number) => `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, "0")}`;

export function seek(t: number) {
  const s = useTimeline.getState();
  const nt = Math.max(0, Math.min(DURATION - 0.01, t));
  useTimeline.setState({ time: nt, free: false });
  if (s.playing) audio.play(nt);
}
export function togglePlay() {
  const s = useTimeline.getState();
  if (s.playing) {
    useTimeline.setState({ playing: false });
    audio.stop();
  } else {
    const from = s.time >= DURATION - 0.05 ? 0 : s.time;
    useTimeline.setState({ playing: true, time: from, free: false });
    audio.play(from);
  }
}

/* ------------------------------- icons ------------------------------- */
const I = {
  play: <path d="M7 5.5v13l11-6.5z" fill="currentColor" />,
  pause: (
    <g fill="currentColor">
      <rect x="6.5" y="5.5" width="3.6" height="13" rx="1" />
      <rect x="13.9" y="5.5" width="3.6" height="13" rx="1" />
    </g>
  ),
  sound: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 10v4h3.5L12 18V6L7.5 10z" fill="currentColor" stroke="none" />
      <path d="M15.5 9.2a4 4 0 0 1 0 5.6M18 7a7 7 0 0 1 0 10" />
    </g>
  ),
  mute: (
    <g fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <path d="M4 10v4h3.5L12 18V6L7.5 10z" fill="currentColor" stroke="none" />
      <path d="M16 9.5l5 5M21 9.5l-5 5" />
    </g>
  ),
  orbit: (
    <g fill="none" stroke="currentColor" strokeWidth="1.5">
      <ellipse cx="12" cy="12" rx="9" ry="3.6" />
      <ellipse cx="12" cy="12" rx="3.6" ry="9" />
      <circle cx="12" cy="12" r="1.6" fill="currentColor" />
    </g>
  ),
  replay: (
    <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" />
      <path d="M4.5 4.5v4h4" />
    </g>
  ),
};
const Icon = ({ k }: { k: keyof typeof I }) => (
  <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]">
    {I[k]}
  </svg>
);

function Btn({ onClick, active, label, children }: { onClick: () => void; active?: boolean; label: string; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`group flex h-10 items-center gap-2 rounded-full border px-3.5 text-[11px] tracking-[0.18em] backdrop-blur-md transition-all duration-300 ${
        active
          ? "border-white/60 bg-white text-black"
          : "border-white/15 bg-black/30 text-white/80 hover:border-white/40 hover:text-white"
      }`}
    >
      {children}
    </button>
  );
}

/* ------------------------------ timeline ------------------------------ */
function Timeline() {
  const bar = useRef<HTMLDivElement>(null);
  const fill = useRef<HTMLDivElement>(null);
  const knob = useRef<HTMLDivElement>(null);
  const clock = useRef<HTMLSpanElement>(null);
  const playing = useTimeline((s) => s.playing);
  const chap = useTimeline((s) => chapterAt(s.time));
  const [hover, setHover] = useState<number | null>(null);

  useEffect(() => {
    let raf = 0;
    const loop = () => {
      const t = useTimeline.getState().time;
      const p = (t / DURATION) * 100;
      if (fill.current) fill.current.style.width = `${p}%`;
      if (knob.current) knob.current.style.left = `${p}%`;
      if (clock.current) clock.current.textContent = `${fmt(t)} / ${fmt(DURATION)}`;
      raf = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(raf);
  }, []);

  const tAt = useCallback((x: number) => {
    const r = bar.current!.getBoundingClientRect();
    return ((x - r.left) / r.width) * DURATION;
  }, []);
  const onDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    seek(tAt(e.clientX));
  };
  const onMove = (e: React.PointerEvent) => {
    setHover(tAt(e.clientX));
    if (e.buttons === 1) seek(tAt(e.clientX));
  };

  return (
    <div className="pointer-events-auto flex w-full items-center gap-4">
      <button
        onClick={togglePlay}
        aria-label={playing ? "暂停" : "播放"}
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition hover:bg-white hover:text-black"
      >
        <Icon k={playing ? "pause" : "play"} />
      </button>
      <div className="relative flex-1">
        <div className="relative mb-2 hidden h-4 text-[10px] tracking-[0.2em] text-white/40 sm:block">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => seek(c.start + 0.01)}
              className={`absolute top-0 whitespace-nowrap text-left transition-colors hover:text-white ${i === chap ? "text-white" : ""}`}
              style={{ left: `${(c.start / DURATION) * 100}%` }}
            >
              <span className="font-display">{c.no}</span>
              {i === chap && <span className="ml-2">{c.en}</span>}
            </button>
          ))}
        </div>
        <div
          ref={bar}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerLeave={() => setHover(null)}
          className="relative h-6 cursor-pointer touch-none"
        >
          <div className="absolute inset-x-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded-full bg-white/12">
            <div ref={fill} className="h-full bg-gradient-to-r from-[#5b8cff] via-[#9fc0ff] to-white" />
          </div>
          {CHAPTERS.slice(1).map((c) => (
            <div
              key={c.id}
              className="absolute top-1/2 h-2.5 w-px -translate-y-1/2 bg-white/35"
              style={{ left: `${(c.start / DURATION) * 100}%` }}
            />
          ))}
          <div
            ref={knob}
            className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_14px_rgba(140,180,255,0.9)]"
          />
          {hover !== null && (
            <div
              className="font-display pointer-events-none absolute -top-6 -translate-x-1/2 rounded bg-white/90 px-1.5 py-0.5 text-[9px] text-black"
              style={{ left: `${(hover / DURATION) * 100}%` }}
            >
              {fmt(Math.max(0, hover))}
            </div>
          )}
        </div>
      </div>
      <span ref={clock} className="font-display hidden w-24 shrink-0 text-right text-[10px] tracking-widest text-white/50 sm:block" />
    </div>
  );
}

/* ------------------------------ captions ------------------------------ */
function Caption() {
  const chap = useTimeline((s) => chapterAt(s.time));
  const free = useTimeline((s) => s.free);
  const c = CHAPTERS[chap];
  return (
    <div key={c.id + String(free)} className="caption max-w-[min(520px,80vw)]">
      <div className="flex items-center gap-3 text-[11px] tracking-[0.35em] text-white/55">
        <span className="font-display text-white">{c.no}</span>
        <span className="h-px w-10 bg-white/40" />
        <span className="font-display">{c.en}</span>
      </div>
      <h2 className="mt-3 text-[clamp(26px,3.6vw,46px)] font-semibold leading-tight tracking-[0.04em] text-white">{c.zh}</h2>
      <div className="mt-3 space-y-1">
        {c.lines.map((l, i) => (
          <p key={l} className="caption-line text-[13px] tracking-[0.12em] text-white/65" style={{ animationDelay: `${0.35 + i * 0.18}s` }}>
            {l}
          </p>
        ))}
      </div>
    </div>
  );
}

const SPECS = [
  { v: "+67%", k: "GPU 计算单元", s: "vs. PS5" },
  { v: "+28%", k: "内存速度", s: "vs. PS5" },
  { v: "45%", k: "渲染速度最高提升", s: "游戏渲染" },
  { v: "2TB", k: "SSD 存储", s: "Wi‑Fi 7" },
];
function Specs() {
  const show = useTimeline((s) => s.time > T.hero[0] + 1.2 || s.free);
  if (!show) return null;
  return (
    <div className="pointer-events-none absolute right-[3.5vw] top-1/2 hidden -translate-y-[58%] flex-col gap-2.5 lg:flex">
      {SPECS.map((x, i) => (
        <div
          key={x.k}
          className="spec w-[200px] rounded-xl border border-white/10 bg-black/25 px-4 py-2.5 backdrop-blur-xl"
          style={{ animationDelay: `${i * 0.14}s` }}
        >
          <div className="text-[26px] font-light leading-none tracking-tight text-white tabular-nums">{x.v}</div>
          <div className="mt-1 text-[12px] tracking-[0.14em] text-white/70">{x.k}</div>
          <div className="font-display mt-0.5 text-[9px] tracking-[0.3em] text-white/35">{x.s}</div>
        </div>
      ))}
    </div>
  );
}

/* ------------------------------ overlay ------------------------------ */
export function Overlay() {
  const started = useTimeline((s) => s.started);
  const free = useTimeline((s) => s.free);
  const muted = useTimeline((s) => s.muted);
  const quality = useTimeline((s) => s.quality);
  const ui = useTimeline((s) => s.ui);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!useTimeline.getState().started) return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      } else if (e.code === "ArrowRight") seek(useTimeline.getState().time + 3);
      else if (e.code === "ArrowLeft") seek(useTimeline.getState().time - 3);
      else if (e.code === "KeyF") useTimeline.setState((s) => ({ free: !s.free }));
      else if (e.code === "KeyM") {
        const m = !useTimeline.getState().muted;
        useTimeline.setState({ muted: m });
        audio.setMuted(m);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  if (!started || !ui) return null;
  return (
    <div className="pointer-events-none fixed inset-0 z-10 select-none text-white">
      {/* cinematic letterbox */}
      <div className={`letterbox top-0 ${free ? "open" : ""}`} />
      <div className={`letterbox bottom-0 ${free ? "open" : ""}`} />

      <header className="absolute inset-x-0 top-0 flex items-start justify-between p-[clamp(14px,2.6vw,32px)]">
        <div className="flex items-center gap-3">
          <div className="font-display text-[15px] tracking-[0.3em]">PS5 PRO</div>
          <span className="hidden h-4 w-px bg-white/30 sm:block" />
          <div className="hidden text-[10px] tracking-[0.3em] text-white/50 sm:block">REAL‑TIME 3D FILM</div>
        </div>
        <div className="pointer-events-auto flex flex-wrap justify-end gap-2">
          <Btn
            label={muted ? "开启声音" : "静音"}
            onClick={() => {
              const m = !muted;
              useTimeline.setState({ muted: m });
              audio.setMuted(m);
            }}
          >
            <Icon k={muted ? "mute" : "sound"} />
          </Btn>
          <Btn label="画质" onClick={() => useTimeline.setState({ quality: quality === "high" ? "low" : "high" })}>
            <span className="font-display">{quality === "high" ? "HQ" : "LQ"}</span>
          </Btn>
          <Btn label="自由视角" active={free} onClick={() => useTimeline.setState({ free: !free })}>
            <Icon k="orbit" />
            <span className="hidden sm:inline">自由视角</span>
          </Btn>
          <Btn
            label="重播"
            onClick={() => {
              useTimeline.setState({ time: 0, playing: true, free: false });
              audio.play(0);
            }}
          >
            <Icon k="replay" />
          </Btn>
        </div>
      </header>

      <div className="absolute bottom-[calc(clamp(14px,2.6vw,32px)+86px)] left-[clamp(14px,4vw,64px)]">
        <Caption />
      </div>
      <Specs />
      {free && (
        <div className="hint absolute left-1/2 top-[18%] -translate-x-1/2 rounded-full border border-white/15 bg-black/40 px-4 py-2 text-[11px] tracking-[0.25em] text-white/70 backdrop-blur-md">
          拖动旋转 · 滚轮缩放 · 按 F 返回镜头
        </div>
      )}

      <footer className="absolute inset-x-0 bottom-0 px-[clamp(14px,4vw,64px)] pb-[clamp(14px,2.6vw,32px)]">
        <Timeline />
      </footer>
    </div>
  );
}

/* ------------------------------ intro gate ------------------------------ */
export function Gate() {
  const started = useTimeline((s) => s.started);
  const quality = useTimeline((s) => s.quality);
  const [leaving, setLeaving] = useState(false);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), 600);
    return () => clearTimeout(id);
  }, []);
  if (started && !leaving) return null;
  const go = () => {
    setLeaving(true);
    audio.ensure();
    useTimeline.setState({ started: true, playing: true, time: 0 });
    audio.play(0);
    setTimeout(() => setLeaving(false), 1400);
  };
  return (
    <div className={`gate fixed inset-0 z-20 flex flex-col items-center justify-center px-6 text-center text-white ${leaving ? "leave" : ""}`}>
      <div className="font-display text-[10px] tracking-[0.6em] text-white/45">REAL‑TIME 3D PRODUCT FILM</div>
      <h1 className="font-display mt-6 text-[clamp(44px,9vw,120px)] leading-none tracking-[0.12em]">
        PS5<span className="text-white/35"> </span>PRO
      </h1>
      <div className="mt-6 flex items-center gap-4 text-[12px] tracking-[0.35em] text-white/60">
        <span className="h-px w-10 bg-white/30" />
        组装 · 手柄 · 开机
        <span className="h-px w-10 bg-white/30" />
      </div>
      <button
        onClick={go}
        disabled={!ready}
        className="group mt-12 flex items-center gap-3 rounded-full border border-white/25 bg-white/[0.06] py-3.5 pl-5 pr-7 text-[13px] tracking-[0.3em] backdrop-blur-md transition-all duration-500 hover:border-white hover:bg-white hover:text-black disabled:opacity-30"
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-black transition group-hover:bg-black group-hover:text-white">
          <Icon k="play" />
        </span>
        开始播放
      </button>
      <div className="mt-8 flex items-center gap-3 text-[11px] tracking-[0.2em] text-white/40">
        <span>建议佩戴耳机</span>
        <span className="h-3 w-px bg-white/20" />
        <button
          className="pointer-events-auto underline-offset-4 hover:text-white hover:underline"
          onClick={() => useTimeline.setState({ quality: quality === "high" ? "low" : "high" })}
        >
          画质：{quality === "high" ? "高（HQ）" : "流畅（LQ）"}
        </button>
      </div>
      <p className="absolute bottom-6 max-w-xl px-6 text-[10px] leading-relaxed tracking-[0.12em] text-white/25">
        非官方概念展示 · 模型、动画、音效均为程序化实时生成 · PlayStation、PS5、DualSense 为索尼互动娱乐的商标
      </p>
    </div>
  );
}
