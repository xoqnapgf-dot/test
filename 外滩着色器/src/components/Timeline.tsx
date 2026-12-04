import { useMemo, useRef, useState, useCallback } from "react";
import { paletteGradientCSS, TIME_PRESETS } from "../engine/palette";
import { IconPause, IconPlay, IconSun, IconMoon } from "./Icons";

export function phaseName(h: number) {
  if (h < 4.5) return { cn: "深夜", en: "Deep Night" };
  if (h < 6) return { cn: "破晓", en: "Daybreak" };
  if (h < 8) return { cn: "清晨", en: "Morning" };
  if (h < 11) return { cn: "上午", en: "Forenoon" };
  if (h < 13.5) return { cn: "正午", en: "Noon" };
  if (h < 17) return { cn: "午后", en: "Afternoon" };
  if (h < 18.6) return { cn: "黄昏", en: "Golden Hour" };
  if (h < 20) return { cn: "蓝调时刻", en: "Blue Hour" };
  return { cn: "夜", en: "Night" };
}

export function fmtHour(h: number) {
  const hh = Math.floor(h) % 24;
  const mm = Math.floor((h - Math.floor(h)) * 60);
  return `${String(hh).padStart(2, "0")}:${String(mm).padStart(2, "0")}`;
}

interface Props {
  hour: number;
  auto: boolean;
  speed: number;
  onHour: (h: number) => void;
  onAuto: (a: boolean) => void;
  onSpeed: (s: number) => void;
}

const SPEEDS = [
  { v: 0.03, label: "×0.3" },
  { v: 0.1, label: "×1" },
  { v: 0.35, label: "×3.5" },
  { v: 1.2, label: "×12" },
];

export function Timeline({ hour, auto, speed, onHour, onAuto, onSpeed }: Props) {
  const grad = useMemo(() => paletteGradientCSS(), []);
  const bar = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const wasAuto = useRef(false);

  const fromEvent = useCallback(
    (clientX: number) => {
      const r = bar.current!.getBoundingClientRect();
      const t = Math.min(0.9999, Math.max(0, (clientX - r.left) / r.width));
      onHour(t * 24);
    },
    [onHour],
  );

  const sunUp = hour > 6 && hour < 18.6;

  return (
    <div className="glass rounded-2xl px-4 pt-3 pb-3 w-full select-none">
      <div className="flex items-center gap-3 mb-2.5">
        <button
          onClick={() => onAuto(!auto)}
          className="w-9 h-9 shrink-0 rounded-full grid place-items-center bg-white/10 hover:bg-white/20 transition text-amber-50"
          title={auto ? "暂停时间流逝 (空格)" : "让时间流动 (空格)"}
        >
          {auto ? <IconPause width={15} height={15} /> : <IconPlay width={15} height={15} />}
        </button>
        <div className="flex items-baseline gap-2 min-w-[132px]">
          <span className="font-serif-cn text-2xl tabular-nums tracking-wide text-amber-50">{fmtHour(hour)}</span>
          <span className="text-[11px] text-white/55 flex items-center gap-1">
            {sunUp ? <IconSun width={12} height={12} /> : <IconMoon width={12} height={12} />}
            {phaseName(hour).cn}
          </span>
        </div>
        <div className="hidden md:flex gap-1 ml-auto flex-wrap justify-end">
          {TIME_PRESETS.map((p) => (
            <button
              key={p.label}
              onClick={() => onHour(p.h)}
              className="px-2.5 py-1 rounded-full text-[11.5px] tracking-wider bg-white/[0.06] hover:bg-white/15 border border-white/10 text-white/80 transition"
              title={p.en}
            >
              {p.label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-1 ml-auto md:ml-2 shrink-0">
          {SPEEDS.map((s) => (
            <button
              key={s.v}
              onClick={() => {
                onSpeed(s.v);
                onAuto(true);
              }}
              className={`px-1.5 py-0.5 rounded text-[10.5px] tabular-nums transition ${
                Math.abs(speed - s.v) < 1e-3 ? "bg-amber-100/90 text-slate-900" : "text-white/60 hover:text-white"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>
      <div
        ref={bar}
        className="relative h-7 rounded-full cursor-pointer touch-none"
        style={{ background: grad, boxShadow: "inset 0 0 0 1px rgba(255,255,255,0.12)" }}
        onPointerDown={(e) => {
          (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
          wasAuto.current = auto;
          if (auto) onAuto(false);
          setDrag(true);
          fromEvent(e.clientX);
        }}
        onPointerMove={(e) => drag && fromEvent(e.clientX)}
        onPointerUp={() => {
          setDrag(false);
          if (wasAuto.current) onAuto(true);
        }}
        onPointerCancel={() => setDrag(false)}
      >
        {/* ticks */}
        {Array.from({ length: 25 }).map((_, i) => (
          <div
            key={i}
            className="absolute top-0 bottom-0 flex flex-col justify-end items-center pointer-events-none"
            style={{ left: `${(i / 24) * 100}%` }}
          >
            <div className={`w-px ${i % 6 === 0 ? "h-2.5 bg-white/70" : "h-1.5 bg-white/35"}`} />
          </div>
        ))}
        {[0, 6, 12, 18].map((h) => (
          <span key={h} className="absolute top-1 text-[9px] text-white/70 pointer-events-none tabular-nums" style={{ left: `calc(${(h / 24) * 100}% + 4px)` }}>
            {String(h).padStart(2, "0")}
          </span>
        ))}
        <div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 pointer-events-none"
          style={{ left: `${(hour / 24) * 100}%` }}
        >
          <div className="w-[18px] h-[18px] rounded-full bg-amber-50 shadow-[0_0_0_4px_rgba(255,240,210,0.25),0_0_18px_rgba(255,220,160,0.9)]" />
        </div>
      </div>
    </div>
  );
}
