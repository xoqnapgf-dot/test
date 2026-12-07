import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  SONG_ACTS,
  SONG_DURATION,
  WAVEFORM_DATA,
  type SpeakerId,
} from '../data/songData';
import { formatTimecode } from '../engine/midiSampler';
import { getLyricSnippetAt } from '../engine/mvRenderer';

interface TimelineScrubberProps {
  currentTime: number;
  onSeek: (sec: number) => void;
  onScrubStart?: () => void;
  onScrubEnd?: () => void;
}

function getSpeakerAt(sec: number): SpeakerId {
  for (let i = 0; i < SONG_ACTS.length; i++) {
    const a = SONG_ACTS[i];
    if (sec < a.end || i === SONG_ACTS.length - 1) return a.speaker;
  }
  return 'narrator';
}

function barColor(speaker: SpeakerId, played: boolean, idx: number): string {
  if (speaker === 'marx') {
    return played ? '#e6a54b' : 'rgba(222, 134, 62, 0.30)';
  }
  if (speaker === 'dmitri') {
    return played ? '#7ad3f7' : 'rgba(92, 182, 232, 0.30)';
  }
  if (speaker === 'duel') {
    const isL = idx % 2 === 0;
    return isL
      ? played ? '#d45a3d' : 'rgba(212, 90, 61, 0.34)'
      : played ? '#7ad3f7' : 'rgba(122, 211, 247, 0.34)';
  }
  if (speaker === 'choir') {
    return played ? '#e8edf5' : 'rgba(182, 216, 242, 0.28)';
  }
  return played ? '#c4b8a4' : 'rgba(176, 172, 166, 0.24)';
}

export const TimelineScrubber: React.FC<TimelineScrubberProps> = ({
  currentTime,
  onSeek,
  onScrubStart,
  onScrubEnd,
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [hoverSec, setHoverSec] = useState<number | null>(null);
  const [hoverPct, setHoverPct] = useState<number>(0);
  const [dragging, setDragging] = useState(false);

  // Downsample 512 waveform points cleanly to 160 crisp vertical engraving bars
  const bars = useMemo(() => {
    const out: Array<{ amp: number; speaker: SpeakerId }> = [];
    const target = 160;
    const step = WAVEFORM_DATA.length / target;
    for (let i = 0; i < target; i++) {
      const s0 = Math.floor(i * step);
      const s1 = Math.max(s0 + 1, Math.floor((i + 1) * step));
      let peak = 0;
      for (let k = s0; k < s1 && k < WAVEFORM_DATA.length; k++) {
        if (WAVEFORM_DATA[k] > peak) peak = WAVEFORM_DATA[k];
      }
      const sec = ((i + 0.5) / target) * SONG_DURATION;
      out.push({
        amp: Math.min(1, peak / 0.7756),
        speaker: getSpeakerAt(sec),
      });
    }
    return out;
  }, []);

  const drawWaveform = useCallback(() => {
    const canvas = canvasRef.current;
    const wrap = trackRef.current;
    if (!canvas || !wrap) return;
    const rect = wrap.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const cw = Math.max(100, Math.round(rect.width * dpr));
    const ch = Math.max(24, Math.round(rect.height * dpr));
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, cw, ch);

    const progress = Math.max(0, Math.min(1, currentTime / SONG_DURATION));
    const midY = ch * 0.54;
    const maxHalf = ch * 0.42;

    // Hairline baseline
    ctx.fillStyle = 'rgba(255,255,255,0.09)';
    ctx.fillRect(0, midY, cw, Math.max(1, dpr * 0.75));

    const n = bars.length;
    const slotW = cw / n;
    const bw = Math.max(1.2 * dpr, slotW * 0.58);

    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n;
      const played = f <= progress;
      const b = bars[i];
      const bh = Math.max(2.2 * dpr, b.amp * maxHalf * 2);
      const x = i * slotW + (slotW - bw) * 0.5;
      ctx.fillStyle = barColor(b.speaker, played, i);
      ctx.fillRect(x, midY - bh * 0.55, bw, bh);
    }

    // Act boundary hairline ticks
    ctx.fillStyle = 'rgba(244, 240, 232, 0.22)';
    for (let i = 1; i < SONG_ACTS.length; i++) {
      const ax = (SONG_ACTS[i].start / SONG_DURATION) * cw;
      ctx.fillRect(ax, 0, Math.max(1, dpr * 0.8), ch);
    }

    // Hover needle
    if (hoverSec !== null) {
      const hx = (hoverSec / SONG_DURATION) * cw;
      ctx.fillStyle = 'rgba(255,255,255,0.42)';
      ctx.fillRect(hx - 0.5 * dpr, 0, dpr, ch);
    }

    // Active playhead needle (engraved ivory blade)
    const px = progress * cw;
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(px - 1 * dpr, 0, 2 * dpr, ch);
  }, [bars, currentTime, hoverSec]);

  useEffect(() => {
    drawWaveform();
  }, [drawWaveform]);

  useEffect(() => {
    const wrap = trackRef.current;
    if (!wrap || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => drawWaveform());
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [drawWaveform]);

  const clientXToTime = (clientX: number): { sec: number; pct: number } => {
    const el = trackRef.current;
    if (!el) return { sec: 0, pct: 0 };
    const r = el.getBoundingClientRect();
    const pct = Math.max(0, Math.min(1, (clientX - r.left) / Math.max(1, r.width)));
    return { sec: pct * SONG_DURATION, pct };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setDragging(true);
    onScrubStart?.();
    const { sec, pct } = clientXToTime(e.clientX);
    setHoverSec(sec);
    setHoverPct(pct);
    onSeek(sec);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const { sec, pct } = clientXToTime(e.clientX);
    setHoverSec(sec);
    setHoverPct(pct);
    if (dragging) {
      onSeek(sec);
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragging) {
      e.currentTarget.releasePointerCapture(e.pointerId);
      setDragging(false);
      onScrubEnd?.();
    }
  };

  const hoverAct = useMemo(() => {
    if (hoverSec === null) return null;
    for (let i = 0; i < SONG_ACTS.length; i++) {
      const a = SONG_ACTS[i];
      if (hoverSec < a.end || i === SONG_ACTS.length - 1) return a;
    }
    return null;
  }, [hoverSec]);

  const hoverLyric = useMemo(() => {
    if (hoverSec === null) return null;
    return getLyricSnippetAt(hoverSec);
  }, [hoverSec]);

  const activeActId = useMemo(() => {
    for (let i = 0; i < SONG_ACTS.length; i++) {
      const a = SONG_ACTS[i];
      if (currentTime < a.end || i === SONG_ACTS.length - 1) return a.id;
    }
    return SONG_ACTS[0].id;
  }, [currentTime]);

  return (
    <div className="relative w-full select-none">
      {/* Hover preview floating plate */}
      {hoverSec !== null && hoverAct && (
        <div
          className="pointer-events-none absolute -top-2 z-30 -translate-y-full border border-white/15 bg-[#070a10]/95 px-3 py-1.5 backdrop-blur-md shadow-2xl"
          style={{
            left: `clamp(72px, ${(hoverPct * 100).toFixed(2)}%, calc(100% - 72px))`,
            transform: 'translate(-50%, -100%)',
            maxWidth: 'min(340px, 82vw)',
          }}
        >
          <div className="flex items-center justify-center gap-2 font-mono-draft text-[11px] tracking-wider whitespace-nowrap">
            <span className="text-[#f4efe6] font-semibold">{formatTimecode(hoverSec, true)}</span>
            <span className="text-white/30">·</span>
            <span
              className={
                hoverAct.speaker === 'marx'
                  ? 'text-[#e6a54b]'
                  : hoverAct.speaker === 'dmitri'
                    ? 'text-[#7ad3f7]'
                    : hoverAct.speaker === 'duel'
                      ? 'text-[#f2f6fb]'
                      : 'text-[#e8c47a]'
              }
            >
              {hoverAct.roman} {hoverAct.label}
            </span>
          </div>
          {hoverLyric && (
            <div className="mt-0.5 truncate text-center font-serif-display text-[12px] italic text-white/80">
              {hoverLyric.text}
            </div>
          )}
        </div>
      )}

      {/* Waveform scrubbing strip */}
      <div
        ref={trackRef}
        role="slider"
        tabIndex={0}
        aria-label="播放进度时间轴"
        aria-valuemin={0}
        aria-valuemax={Math.round(SONG_DURATION)}
        aria-valuenow={Math.round(currentTime)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onPointerLeave={() => {
          if (!dragging) setHoverSec(null);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') {
            e.preventDefault();
            onSeek(Math.max(0, currentTime - 5));
          } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            onSeek(Math.min(SONG_DURATION, currentTime + 5));
          }
        }}
        className="relative h-9 sm:h-10 w-full cursor-pointer touch-none overflow-hidden border-y border-white/12 bg-black/45 transition-colors hover:border-white/24 focus:outline-none focus-visible:border-[#7ad3f7]"
      >
        <canvas ref={canvasRef} className="block h-full w-full" />
      </div>

      {/* Interactive Act Ribbon underneath waveform (hidden below sm to stay airy on 375px phone) */}
      <div className="mt-1 hidden sm:flex w-full items-stretch gap-px">
        {SONG_ACTS.map((act) => {
          const widthPct = ((act.end - act.start) / SONG_DURATION) * 100;
          const isCurrent = act.id === activeActId;
          const accent =
            act.speaker === 'marx'
              ? isCurrent ? 'border-[#e6a54b] text-[#ffd48a] bg-[#e6a54b]/12' : 'border-white/10 text-white/48 hover:text-[#e6a54b] hover:border-[#e6a54b]/50'
              : act.speaker === 'dmitri'
                ? isCurrent ? 'border-[#7ad3f7] text-[#e0f5ff] bg-[#7ad3f7]/12' : 'border-white/10 text-white/48 hover:text-[#7ad3f7] hover:border-[#7ad3f7]/50'
                : act.speaker === 'duel'
                  ? isCurrent ? 'border-white/80 text-white bg-white/10' : 'border-white/10 text-white/48 hover:text-white hover:border-white/45'
                  : isCurrent ? 'border-[#e8c47a]/80 text-[#f5ecd6] bg-white/8' : 'border-white/10 text-white/45 hover:text-[#e8c47a] hover:border-[#e8c47a]/45';
          return (
            <button
              key={act.id}
              type="button"
              onClick={() => onSeek(act.start + 0.02)}
              title={`${act.roman}. ${act.label} (${act.en}) — ${formatTimecode(act.start)}`}
              style={{ width: `${widthPct}%` }}
              className={`group flex h-5 min-w-0 items-center justify-center border-t px-0.5 text-[11px] leading-none transition-colors cursor-pointer ${accent}`}
            >
              <span className="truncate font-serif-zh">
                {widthPct > 8.5 ? `${act.roman} ${act.label}` : act.short}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
