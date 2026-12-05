import { useState, type PointerEvent } from "react";
import type { WallpaperDef } from "../experience/catalog";
import { cn } from "../utils/cn";

export function HUD({
  visible,
  hovered,
  locked,
  isMobile,
  phase,
  onExit,
  fullscreen,
}: {
  visible: boolean;
  hovered: WallpaperDef | null;
  locked: boolean;
  isMobile: boolean;
  phase: string;
  fullscreen: WallpaperDef | null;
  onExit: () => void;
}) {
  if (fullscreen) {
    return (
      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/55 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-black/60 to-transparent" />

        <div className="absolute top-6 left-6 sm:top-8 sm:left-10">
          <p className="text-[10px] tracking-[0.45em] text-[#c4a36a] uppercase">Live Wallpaper</p>
          <h2 className="font-display mt-1 text-4xl text-[#f3ead8] sm:text-5xl">{fullscreen.title}</h2>
          <p className="mt-1 text-xs tracking-[0.28em] text-[#e8dcc8]/50 uppercase">{fullscreen.english}</p>
        </div>

        <button
          onClick={onExit}
          className="pointer-events-auto absolute top-6 right-6 border border-white/20 px-4 py-2 text-[10px] tracking-[0.32em] text-white/80 uppercase transition hover:border-[#c4a36a] hover:text-[#e8c98a] sm:top-8 sm:right-10"
        >
          返回长廊 · ESC
        </button>

        <div className="absolute right-6 bottom-8 left-6 flex items-end justify-between gap-6 sm:right-10 sm:bottom-10 sm:left-10">
          <p className="max-w-md text-[13px] leading-relaxed text-[#e8dcc8]/70">{fullscreen.description}</p>
          <p className="hidden text-right text-[10px] tracking-[0.22em] text-[#c4a36a]/70 uppercase sm:block">
            {fullscreen.technique}
            <span className="mt-1 block text-white/30">移动鼠标 · 视差</span>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "pointer-events-none absolute inset-0 z-20 transition-opacity duration-700",
        visible ? "opacity-100" : "opacity-0",
      )}
    >
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/50 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-black/55 to-transparent" />

      <div className="absolute top-5 left-5 sm:top-8 sm:left-8">
        <p className="font-display text-2xl tracking-[0.2em] text-[#f3ead8]">澄境</p>
        <p className="text-[10px] tracking-[0.42em] text-[#c4a36a]/80 uppercase">Aetherium</p>
      </div>

      <div className="absolute top-6 right-5 text-right sm:top-8 sm:right-8">
        <p className="text-[10px] tracking-[0.35em] text-white/40 uppercase">十面活壁</p>
        <p className="mt-1 text-[10px] tracking-[0.25em] text-[#c4a36a]/60">
          {phase === "intro" ? "开幕" : "漫步"}
        </p>
      </div>

      {locked && (
        <div className="absolute top-1/2 left-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2">
          <div className="absolute top-1/2 left-1/2 h-[7px] w-[7px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#e8c98a]/80" />
        </div>
      )}

      {hovered && (
        <div
          className={cn(
            "absolute bottom-36 left-1/2 w-[min(92vw,420px)] -translate-x-1/2 border border-[#c4a36a]/25 bg-black/45 px-6 py-5 backdrop-blur-md sm:bottom-24",
          )}
        >
          <p className="text-[10px] tracking-[0.4em] text-[#c4a36a] uppercase">{hovered.english}</p>
          <h3 className="font-display mt-1 text-3xl text-[#f3ead8]">{hovered.title}</h3>
          <p className="mt-2 text-[12px] leading-relaxed text-white/60">{hovered.description}</p>
          <p className="mt-3 text-[10px] tracking-[0.22em] text-white/35 uppercase">
            {isMobile ? "点按进入全屏" : "点击进入 · F"} · {hovered.technique}
          </p>
        </div>
      )}

      {!hovered && phase === "explore" && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 text-center">
          <p className="text-[10px] tracking-[0.32em] text-white/40 uppercase">
            {isMobile
              ? "拖拽环视 · 摇杆行走 · 点按画作"
              : locked
                ? "WASD 行走 · 鼠标环视 · 点击画作进入"
                : "点击画面锁定视角 · 拖拽也可环视"}
          </p>
        </div>
      )}
    </div>
  );
}

export function Joystick({
  visible,
  onChange,
}: {
  visible: boolean;
  onChange: (x: number, y: number) => void;
}) {
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  if (!visible) return null;

  const apply = (e: PointerEvent<HTMLDivElement>, el: HTMLDivElement, end = false) => {
    if (end) {
      setKnob({ x: 0, y: 0 });
      onChange(0, 0);
      return;
    }
    const v = stickVector(e, el);
    setKnob({ x: v.x, y: v.y });
    onChange(v.x, v.y);
  };

  return (
    <div
      className="pointer-events-auto absolute bottom-10 left-8 z-30 h-32 w-32 touch-none rounded-full border border-white/15 bg-black/30"
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        apply(e, e.currentTarget);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) apply(e, e.currentTarget);
      }}
      onPointerUp={(e) => {
        apply(e, e.currentTarget, true);
        try {
          e.currentTarget.releasePointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      }}
      onPointerCancel={(e) => apply(e, e.currentTarget, true)}
    >
      <div
        className="absolute top-1/2 left-1/2 h-10 w-10 rounded-full border border-[#c4a36a]/50 bg-white/15"
        style={{ transform: `translate(calc(-50% + ${knob.x * 36}px), calc(-50% + ${knob.y * 36}px))` }}
      />
    </div>
  );
}

function stickVector(e: PointerEvent<HTMLDivElement>, el: HTMLDivElement) {
  const r = el.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 2 - 1;
  const y = (e.clientY - r.top) / r.height * 2 - 1;
  const l = Math.hypot(x, y) || 1;
  const s = Math.min(1, l);
  return { x: (x / l) * s, y: (y / l) * s };
}
