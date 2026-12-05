import { useCallback, useEffect, useRef, useState } from "react";
import { formatLux, luxStore, LUX_MAX, T_THRESHOLD, useLux, luxToT } from "../store/lux";
import { cn } from "../utils/cn";

const TICKS = [80000, 10000, 1000, 100, 10, 0];

export default function LuxControl() {
  const s = useLux();
  const trackRef = useRef<HTMLDivElement>(null);
  const [drag, setDrag] = useState(false);
  const [vertical, setVertical] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 820px)");
    const f = () => setVertical(mq.matches);
    f();
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);

  const fromPointer = useCallback(
    (e: PointerEvent | React.PointerEvent) => {
      const el = trackRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const t = vertical ? 1 - (e.clientY - r.top) / r.height : (e.clientX - r.left) / r.width;
      luxStore.setT(t);
    },
    [vertical],
  );

  useEffect(() => {
    if (!drag) return;
    const move = (e: PointerEvent) => fromPointer(e);
    const up = () => setDrag(false);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [drag, fromPointer]);

  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.1 : 0.02;
    if (e.key === "ArrowUp" || e.key === "ArrowRight") (e.preventDefault(), luxStore.nudge(step));
    if (e.key === "ArrowDown" || e.key === "ArrowLeft") (e.preventDefault(), luxStore.nudge(-step));
    if (e.key === "Home") luxStore.setT(1);
    if (e.key === "End") luxStore.setT(0);
  };

  const status =
    s.phase === "active" ? "收容失效" : s.phase === "restoring" ? "备用电源切换" : s.warn > 0.6 ? "临近阈值" : s.warn > 0 ? "照度偏低" : "照明维持";
  const ledClass = s.phase !== "nominal" ? "led--bad" : s.warn > 0 ? "led--warn" : "led--ok";
  const pct = s.t * 100;

  return (
    <div
      className={cn(
        "fixed z-[55] select-none",
        vertical ? "right-5 top-1/2 -translate-y-1/2 w-[112px]" : "left-3 right-3 bottom-3",
      )}
      aria-label="收容单元照度调节器"
    >
      <div className={cn("folder corner", vertical ? "px-3 pt-3 pb-4" : "px-4 pt-2.5 pb-2")} style={{ background: "rgba(10,11,14,.86)", backdropFilter: "blur(6px)" }}>
        <div className={cn("flex items-center gap-2", vertical ? "justify-between" : "")}>
          <span className="eyebrow !text-[9.5px]">LUX</span>
          <span className={cn("led", ledClass)} />
          {!vertical && (
            <>
              <span className="mono num leading-none text-[16px] ml-2" style={{ color: s.phase !== "nominal" ? "var(--color-seal)" : s.warn > 0 ? "var(--color-amber)" : "#fff" }}>
                {formatLux(s.lux)}
              </span>
              <span className="mono text-[10px] tracking-[.18em] text-ink-dim ml-auto">{status}</span>
              <span className="mono text-[9px] tracking-[.12em] text-seal ml-3">禁止 &lt;10 lx</span>
            </>
          )}
        </div>
        {vertical && (
          <>
            <div className="mono num leading-none mt-2 text-[20px]" style={{ color: s.phase !== "nominal" ? "var(--color-seal)" : s.warn > 0 ? "var(--color-amber)" : "#fff" }}>
              {formatLux(s.lux)}
            </div>
            <div className="mono text-[10px] tracking-[.18em] text-ink-dim mt-1">{status}</div>
          </>
        )}

        <div className={cn("flex", vertical ? "mt-4 gap-3 h-[300px]" : "mt-1 gap-1 flex-col")}>
          {/* ticks */}
          <div className={cn("relative mono num text-[9px] text-ink-faint", vertical ? "w-10 h-full" : "h-3 order-2")}>
            {TICKS.map((v) => {
              const t = v === 0 ? 0 : luxToT(v);
              const style = vertical ? { bottom: `calc(${t * 100}% - 5px)` } : { left: `calc(${t * 100}% - 1.2em)` };
              return (
                <span key={v} className={cn("absolute whitespace-nowrap", vertical ? "right-0" : "top-0", v === 10 && "text-seal")} style={style}>
                  {v >= 1000 ? v / 1000 + "k" : v}
                  {v === 10 && " ◂"}
                </span>
              );
            })}
          </div>
          {/* track */}
          <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-valuemin={0}
            aria-valuemax={LUX_MAX}
            aria-valuenow={Math.round(s.lux)}
            aria-valuetext={`${formatLux(s.lux)} lux`}
            aria-disabled={s.locked}
            onKeyDown={onKey}
            onPointerDown={(e) => {
              if (s.locked) return;
              (e.target as HTMLElement).setPointerCapture?.(e.pointerId);
              setDrag(true);
              fromPointer(e);
            }}
            className={cn(
              "relative outline-none focus-visible:ring-1 ring-white/50",
              vertical ? "w-9 h-full" : "h-8 w-full order-1",
              s.locked ? "cursor-not-allowed" : "cursor-grab active:cursor-grabbing",
            )}
          >
            <div className={cn("absolute lux-track", vertical ? "left-1/2 -translate-x-1/2 w-[6px] inset-y-0" : "top-1/2 -translate-y-1/2 h-[6px] inset-x-0 rotate-180")} />
            {/* prohibited band */}
            <div
              className="absolute hatch border border-seal/50"
              style={
                vertical
                  ? { left: 0, right: 0, bottom: 0, height: `${T_THRESHOLD * 100}%` }
                  : { top: 0, bottom: 0, left: 0, width: `${T_THRESHOLD * 100}%` }
              }
            />
            {/* thumb */}
            <div
              className="lux-thumb absolute flex items-center justify-center"
              style={vertical ? { left: 0, right: 0, bottom: `calc(${pct}% - 7px)`, height: 14 } : { top: 0, bottom: 0, left: `calc(${pct}% - 7px)`, width: 14 }}
            >
              <div className={cn("bg-white shadow-[0_0_12px_rgba(255,255,255,.7)]", vertical ? "w-full h-[3px]" : "h-full w-[3px]")} />
              <div className={cn("absolute border border-white/80", vertical ? "inset-x-0 h-[14px]" : "inset-y-0 w-[14px]")} />
            </div>
          </div>
        </div>
        {vertical && (
          <div className="mono text-[9px] leading-snug tracking-[.12em] text-seal mt-3">
            禁止低于 10 lx<br />
            <span className="text-ink-faint">拖动 · ↑↓</span>
          </div>
        )}
      </div>
    </div>
  );
}
