import { useCallback, useRef, useState } from "react";
import type { Stage } from "../scene/stages";
import { LOOP_SEC } from "../scene/stages";
import { cn } from "../utils/cn";

interface TimelineProps {
  stages: Stage[];
  progress: number; // 0..1
  currentStageIndex: number;
  onScrub: (p: number) => void;
  onCommit: (p: number) => void;
}

export default function Timeline({ stages, progress, currentStageIndex, onScrub, onCommit }: TimelineProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const [dragging, setDragging] = useState(false);

  const posFromEvent = useCallback((clientX: number) => {
    const el = trackRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }, []);

  const onPointerDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture(e.pointerId);
    setDragging(true);
    onScrub(posFromEvent(e.clientX));
  };
  const onPointerMove = (e: React.PointerEvent) => {
    if (!dragging) return;
    onScrub(posFromEvent(e.clientX));
  };
  const onPointerUp = (e: React.PointerEvent) => {
    if (!dragging) return;
    setDragging(false);
    onCommit(posFromEvent(e.clientX));
  };

  return (
    <div className="w-full select-none">
      <div className="mb-1.5 flex items-center justify-between font-mono text-[11px] tracking-widest text-amber-200/60">
        <span>00:00</span>
        <span>TIMELINE · {LOOP_SEC.toFixed(0)}s LOOP · 96 BPM · 8 BARS</span>
        <span>{LOOP_SEC.toFixed(0).padStart(2, "0")}:00</span>
      </div>
      <div
        ref={trackRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        className="relative flex h-16 w-full cursor-pointer overflow-hidden rounded-md border border-amber-900/50 bg-[#1a1410] shadow-inner"
      >
        {stages.map((s) => (
          <div
            key={s.index}
            style={{ flexBasis: `${(s.duration / LOOP_SEC) * 100}%` }}
            className={cn(
              "relative flex flex-shrink-0 flex-col justify-between border-r border-black/40 px-2 py-1.5 transition-colors",
              s.kind === "world" ? "bg-amber-900/25" : "bg-stone-700/25",
              currentStageIndex === s.index && "bg-amber-400/20"
            )}
          >
            <span className="font-mono text-[9px] uppercase tracking-wider text-amber-200/50">
              bar {s.index + 1}
            </span>
            <span
              className={cn(
                "truncate text-[11px] font-medium",
                s.kind === "world" ? "text-amber-100" : "text-stone-200"
              )}
            >
              {s.kind === "world" ? "🏔" : "🔍"} {s.label}
            </span>
          </div>
        ))}
        {/* playhead */}
        <div
          className="pointer-events-none absolute top-0 h-full w-[2px] bg-amber-300 shadow-[0_0_8px_2px_rgba(252,211,77,0.8)]"
          style={{ left: `${progress * 100}%` }}
        >
          <div className="absolute -top-1 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-amber-300" />
        </div>
      </div>
    </div>
  );
}
