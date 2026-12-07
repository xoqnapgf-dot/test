import React, { useEffect, useRef, useState } from 'react';
import { ACTS, ENVELOPES, SONG_META, getActAt } from '../data/songData';
import { formatTimeShort } from '../engine/easings';

interface TimelineScrubberProps {
  currentTime: number;
  onSeek: (sec: number) => void;
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({ currentTime, onSeek }) => {
  const barRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverSec, setHoverSec] = useState<number | null>(null);
  const [hoverX, setHoverX] = useState<number>(0);
  const draggingRef = useRef(false);

  // Render crisp 12-Act waveform ribbon into canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    const bars = 128;
    const step = w / bars;
    const progressRatio = Math.max(0, Math.min(1, currentTime / SONG_META.duration));

    for (let i = 0; i < bars; i++) {
      const u = i / bars;
      const t = u * SONG_META.duration;
      const act = getActAt(t);
      const envIdx = Math.min(ENVELOPES.wave.length - 1, Math.floor(t * SONG_META.sampleHz));
      const amp = (ENVELOPES.wave[envIdx] || 40) / 255;
      const bh = Math.max(4, amp * (h - 10));
      const x = i * step;
      const isPlayed = u <= progressRatio;

      ctx.fillStyle = isPlayed ? act.accent : 'rgba(255, 255, 255, 0.24)';
      ctx.fillRect(x + 0.8, h - bh - 4, Math.max(1.5, step - 1.8), bh);
    }

    // Crisp 12-Act boundary ticks along bottom rail
    for (let i = 1; i < ACTS.length; i++) {
      const x = (ACTS[i].start / SONG_META.duration) * w;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.fillRect(x, 0, 1.5, h);
    }

    // Playhead diamond needle
    const px = progressRatio * w;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(px - 1.5, 0, 3, h);
  }, [currentTime]);

  const calcSecFromClientX = (clientX: number): number => {
    const el = barRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    return ratio * SONG_META.duration;
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    draggingRef.current = true;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    onSeek(calcSecFromClientX(e.clientX));
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    const el = barRef.current;
    if (el) {
      const rect = el.getBoundingClientRect();
      setHoverX(Math.max(48, Math.min(rect.width - 48, e.clientX - rect.left)));
      setHoverSec(calcSecFromClientX(e.clientX));
    }
    if (draggingRef.current) {
      onSeek(calcSecFromClientX(e.clientX));
    }
  };

  const handlePointerUp = () => {
    draggingRef.current = false;
  };

  const hoverAct = hoverSec !== null ? getActAt(hoverSec) : null;

  return (
    <div
      ref={barRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={() => {
        draggingRef.current = false;
        setHoverSec(null);
      }}
      className="group relative h-9 w-full cursor-pointer select-none touch-none flex items-center"
      role="slider"
      aria-label="MV 播放进度条"
      aria-valuemin={0}
      aria-valuemax={Math.round(SONG_META.duration)}
      aria-valuenow={Math.round(currentTime)}
    >
      {/* Hover preview pill showing exact Act + timestamp */}
      {hoverSec !== null && hoverAct && (
        <div
          className="pointer-events-none absolute -top-9 z-20 -translate-x-1/2 whitespace-nowrap border border-[#00D8FF]/45 bg-[#060A16]/95 px-2.5 py-1 text-xs shadow-lg"
          style={{ left: `${hoverX}px` }}
        >
          <span className="font-mono font-extrabold" style={{ color: hoverAct.accent }}>
            {hoverAct.code}
          </span>
          <span className="mx-1.5 font-zh font-bold text-white">{hoverAct.name}</span>
          <span className="font-mono text-white/75">{formatTimeShort(hoverSec)}</span>
        </div>
      )}

      <canvas
        ref={canvasRef}
        width={640}
        height={32}
        className="h-7 w-full block opacity-90 transition-opacity group-hover:opacity-100"
      />
    </div>
  );
};
