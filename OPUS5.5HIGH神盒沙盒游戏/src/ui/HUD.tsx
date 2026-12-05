import { useEffect, useRef, useState } from "react";
import { useStore, store } from "../game/store";
import { LORE, GUIDE_NAME } from "../game/data/lore";
import { getGame } from "../game/instance";
import { audio } from "../game/core/audio";
import guideImg from "../assets/guide.jpg";

function Corners() {
  return (
    <>
      <i className="corner tl" />
      <i className="corner tr" />
      <i className="corner bl" />
      <i className="corner br" />
    </>
  );
}

export function HUD() {
  const phase = useStore((s) => s.phase);
  const cur = useStore((s) => s.currentBox);
  const status = useStore((s) => s.boxStatus);
  const solved = useStore((s) => s.solved);
  const carrying = useStore((s) => s.carrying);
  const fps = useStore((s) => s.fps);
  const showFps = useStore((s) => s.settings.showFps);
  const panel = useStore((s) => s.panel);
  if (phase !== "playing" || panel) return null;
  const L = LORE[cur] ?? LORE[0];
  const count = solved.slice(1, 13).filter(Boolean).length;
  return (
    <>
      <div className="pointer-events-none fixed left-3 top-3 z-20 max-w-[min(360px,62vw)] sm:left-5 sm:top-5">
        <div className="panel pointer-events-auto px-4 py-3">
          <Corners />
          <div className="flex items-baseline gap-2">
            <span className="text-[11px] tracking-[0.3em]" style={{ color: L.accent }}>
              {L.stage}
            </span>
            <span className="text-[10px] tracking-[0.25em] text-white/35">{L.en}</span>
          </div>
          <div className="mt-0.5 text-[20px] font-semibold leading-tight text-[#f6ecd2] sm:text-[22px]">{L.name}</div>
          <div className="mt-2 flex items-start gap-2 text-[12px] leading-5 text-white/70">
            <span className="mt-[7px] inline-block h-1.5 w-1.5 shrink-0 rotate-45" style={{ background: L.accent }} />
            <span>{status}</span>
          </div>
          {carrying.length > 0 && (
            <div className="mt-2 flex flex-wrap gap-1">
              {carrying.map((c) => (
                <span key={c} className="chip">
                  {c}
                </span>
              ))}
            </div>
          )}
        </div>
        {showFps && <div className="mt-2 text-[10px] text-white/40 tabular-nums">{fps} FPS</div>}
      </div>

      <div className="fixed right-3 top-3 z-20 flex items-start gap-2 sm:right-5 sm:top-5">
        <div className="panel hidden px-3 py-2 sm:block">
          <Corners />
          <div className="text-[10px] tracking-[0.3em] text-white/40">概念碎片</div>
          <div className="mt-1 flex gap-[3px]">
            {Array.from({ length: 12 }, (_, i) => (
              <span key={i} className={`frag ${solved[i + 1] ? "on" : ""}`} style={{ ["--c" as string]: LORE[i + 1].accent }} title={LORE[i + 1].name} />
            ))}
          </div>
        </div>
        <div className="panel flex items-center gap-1 p-1">
          <span className="px-2 text-[13px] tabular-nums text-[#f3d79a] sm:hidden">{count}/12</span>
          <IconBtn label="地图 (M)" onClick={() => store.set({ panel: "map" })}>
            <path d="M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3z M9 3v15 M15 6v15" />
          </IconBtn>
          <IconBtn label="图鉴 (C)" onClick={() => store.set({ panel: "codex", codexFocus: cur })}>
            <path d="M4 4h7a3 3 0 013 3v13a2 2 0 00-2-2H4z M20 4h-5a3 3 0 00-3 3 M20 4v14h-6" />
          </IconBtn>
          <IconBtn label="设置 (Esc)" onClick={() => store.set({ panel: "settings" })}>
            <path d="M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.6 1.6 0 00.3 1.8l.1.1a2 2 0 11-2.8 2.8l-.1-.1a1.6 1.6 0 00-2.7 1.1V21a2 2 0 11-4 0v-.1A1.6 1.6 0 009 19.4a1.6 1.6 0 00-1.8.3l-.1.1a2 2 0 11-2.8-2.8l.1-.1A1.6 1.6 0 003 14.2H3a2 2 0 110-4h.1A1.6 1.6 0 004.6 9a1.6 1.6 0 00-.3-1.8l-.1-.1a2 2 0 112.8-2.8l.1.1A1.6 1.6 0 009 4.6V4a2 2 0 114 0v.1a1.6 1.6 0 001 1.5 1.6 1.6 0 001.8-.3l.1-.1a2 2 0 112.8 2.8l-.1.1a1.6 1.6 0 00-.3 1.8V10a1.6 1.6 0 001.5 1H21a2 2 0 110 4h-.1a1.6 1.6 0 00-1.5 1z" />
          </IconBtn>
        </div>
      </div>
      <Prompt />
      <Banner />
    </>
  );
}

function IconBtn({ children, label, onClick }: { children: React.ReactNode; label: string; onClick: () => void }) {
  return (
    <button
      aria-label={label}
      title={label}
      onClick={() => {
        audio.sfx("ui");
        onClick();
      }}
      className="grid h-9 w-9 place-items-center rounded-md text-[#f3e6c4]/80 transition hover:bg-white/10 hover:text-white"
    >
      <svg viewBox="0 0 24 24" className="h-[18px] w-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </svg>
    </button>
  );
}

function Prompt() {
  const p = useStore((s) => s.prompt);
  const dialog = useStore((s) => s.dialog);
  const panel = useStore((s) => s.panel);
  const isTouch = useStore((s) => s.isTouch);
  if (!p || dialog || panel) return null;
  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-[22vh] z-20 flex justify-center sm:bottom-[14vh]">
      <div className="prompt">
        {!isTouch && (
          <span className="key relative">
            {p.hold && (
              <svg className="absolute -inset-[5px]" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="16" fill="none" stroke="rgba(255,255,255,0.12)" strokeWidth="2" />
                <circle cx="18" cy="18" r="16" fill="none" stroke="#f3d79a" strokeWidth="2" strokeDasharray={`${(p.progress ?? 0) * 100.5} 200`} transform="rotate(-90 18 18)" />
              </svg>
            )}
            E
          </span>
        )}
        <span>{p.text}</span>
        {p.hold && <span className="text-[11px] text-white/45">{isTouch ? "长按交互键" : "长按"}</span>}
      </div>
    </div>
  );
}

function Banner() {
  const b = useStore((s) => s.banner);
  const [show, setShow] = useState<typeof b>(null);
  useEffect(() => {
    if (!b) return;
    setShow(b);
    const id = setTimeout(() => setShow(null), 3600);
    return () => clearTimeout(id);
  }, [b?.key]);
  if (!show) return null;
  return (
    <div key={show.key} className="banner pointer-events-none fixed inset-x-0 top-[17vh] z-10 text-center">
      <div className="text-[12px] tracking-[0.6em] text-[#e9c784]/80">{show.stage}</div>
      <div className="title-glyph mt-2 text-[clamp(34px,6vw,64px)] leading-none">{show.title}</div>
      <div className="mx-auto mt-3 h-px w-40 bg-gradient-to-r from-transparent via-[#e9c784]/70 to-transparent" />
      <div className="mt-2 text-[10px] tracking-[0.5em] text-white/45">{show.sub}</div>
    </div>
  );
}

export function Toasts() {
  const toasts = useStore((s) => s.toasts);
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[9vh] z-30 flex flex-col items-center gap-2 px-4 sm:top-24">
      {toasts.map((t) => (
        <div key={t.id} className={`toast ${t.kind ?? "info"}`}>
          {t.kind === "fragment" && <span className="toast-gem" />}
          <div>
            <div className="text-[14px] text-[#f8eed6]">{t.title}</div>
            {t.sub && <div className="mt-0.5 text-[11.5px] text-white/55">{t.sub}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}

export function Dialog() {
  const d = useStore((s) => s.dialog);
  const [shown, setShown] = useState(0);
  const line = d ? d.lines[d.index] : "";
  const typing = shown < line.length;
  const ref = useRef<number>(0);
  useEffect(() => {
    setShown(0);
    if (!d) return;
    let n = 0;
    const id = window.setInterval(() => {
      n += 1;
      setShown(n);
      if (n >= line.length) clearInterval(id);
    }, 28);
    ref.current = id;
    return () => clearInterval(id);
  }, [d?.index, d?.lines, line]);

  const advance = () => {
    const cur = store.get().dialog;
    if (!cur) return;
    if (shown < cur.lines[cur.index].length) {
      clearInterval(ref.current);
      setShown(cur.lines[cur.index].length);
      return;
    }
    audio.sfx("ui");
    if (cur.index + 1 < cur.lines.length) store.set({ dialog: { ...cur, index: cur.index + 1 } });
    else {
      store.set({ dialog: null });
      cur.onDone?.();
    }
  };
  useEffect(() => {
    if (!d) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key.toLowerCase();
      if (k === "e" || k === "f" || k === " " || k === "enter") {
        e.preventDefault();
        advance();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });
  if (!d) return null;
  const isGuide = d.speaker === GUIDE_NAME;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-[max(env(safe-area-inset-bottom),12px)] sm:pb-8" onClick={advance}>
      <div className="dialog panel w-[min(820px,100%)] cursor-pointer p-4 sm:p-5">
        <Corners />
        <div className="flex gap-4">
          {isGuide ? (
            <img src={guideImg} alt="" className="h-16 w-16 shrink-0 rounded-sm object-cover ring-1 ring-[#e9c784]/40 sm:h-20 sm:w-20" />
          ) : (
            <div className="grid h-16 w-16 shrink-0 place-items-center rounded-sm bg-white/5 text-[28px] text-[#e9c784] ring-1 ring-[#e9c784]/30 sm:h-20 sm:w-20">◆</div>
          )}
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] tracking-[0.3em] text-[#e9c784]">{d.speaker}</span>
              <span className="text-[10px] text-white/30 tabular-nums">
                {d.index + 1} / {d.lines.length}
              </span>
            </div>
            <p className="mt-2 min-h-[3.6em] text-[15px] leading-7 text-[#f6ecd2] sm:text-[16px]">
              {line.slice(0, shown)}
              {typing && <span className="caret" />}
            </p>
          </div>
        </div>
        <div className="mt-1 text-right text-[11px] text-white/35">{typing ? "" : d.index + 1 < d.lines.length ? "点击 / E 继续 →" : "点击 / E 结束"}</div>
      </div>
    </div>
  );
}

export function TouchControls() {
  const isTouch = useStore((s) => s.isTouch);
  const phase = useStore((s) => s.phase);
  const prompt = useStore((s) => s.prompt);
  const dialog = useStore((s) => s.dialog);
  const panel = useStore((s) => s.panel);
  const knob = useRef<HTMLDivElement>(null);
  const base = useRef<HTMLDivElement>(null);
  const active = useRef<number | null>(null);
  if (!isTouch || phase !== "playing" || panel) return null;
  const move = (cx: number, cy: number) => {
    const r = base.current!.getBoundingClientRect();
    let x = (cx - (r.left + r.width / 2)) / (r.width / 2);
    let y = (cy - (r.top + r.height / 2)) / (r.height / 2);
    const l = Math.hypot(x, y);
    if (l > 1) {
      x /= l;
      y /= l;
    }
    knob.current!.style.transform = `translate(${x * 34}px, ${y * 34}px)`;
    const g = getGame();
    if (g) g.joy.set(x, y);
  };
  const end = () => {
    active.current = null;
    knob.current!.style.transform = "";
    getGame()?.joy.set(0, 0);
  };
  return (
    <>
      {!dialog && (
        <div
          ref={base}
          className="joy fixed bottom-[max(env(safe-area-inset-bottom),24px)] left-6 z-20"
          onPointerDown={(e) => {
            active.current = e.pointerId;
            (e.target as HTMLElement).setPointerCapture(e.pointerId);
            move(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => active.current === e.pointerId && move(e.clientX, e.clientY)}
          onPointerUp={end}
          onPointerCancel={end}
        >
          <div ref={knob} className="joy-knob" />
        </div>
      )}
      {!dialog && (
        <div className="fixed bottom-[max(env(safe-area-inset-bottom),24px)] right-5 z-20 flex flex-col items-end gap-3">
          <div className="flex gap-2">
            <button className="round-btn" aria-label="逆时针旋转视角" onClick={() => getGame()?.rotateCam(0.6)}>
              <svg viewBox="0 0 24 24" className="mx-auto h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M3 12a9 9 0 1 0 3-6.7" />
                <path d="M3 4v5h5" />
              </svg>
            </button>
            <button className="round-btn" aria-label="顺时针旋转视角" onClick={() => getGame()?.rotateCam(-0.6)}>
              <svg viewBox="0 0 24 24" className="mx-auto h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 4v5h-5" />
              </svg>
            </button>
          </div>
          <button
            className={`action-btn ${prompt ? "on" : ""}`}
            onPointerDown={(e) => {
              e.preventDefault();
              getGame()?.setAction(true);
            }}
            onPointerUp={() => getGame()?.setAction(false)}
            onPointerLeave={() => getGame()?.setAction(false)}
          >
            {prompt?.hold ? "长按" : "交互"}
          </button>
        </div>
      )}
    </>
  );
}
