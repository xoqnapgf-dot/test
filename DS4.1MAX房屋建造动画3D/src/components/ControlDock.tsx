import { useEffect, useRef, useState } from "react";
import { CHAPTERS, chapterAt, minutesSeconds } from "../data/chapters";
import type { FilmTelemetry } from "../three/film";
import { cn } from "../utils/cn";
import { CompassIcon, LayersIcon, PauseIcon, PlayIcon, SlidersIcon, VolumeIcon, VolumeOffIcon } from "./Icons";

export function ControlDock({
  telemetry,
  onSeek,
  onTogglePlay,
  onPlayChapter,
  onToggleMode,
  onOpenStudio,
  studioOpen,
  onToggleSound,
  soundEnabled,
  onFullscreen,
  onReset,
}: {
  telemetry: FilmTelemetry | null;
  onSeek: (time: number) => void;
  onTogglePlay: () => void;
  onPlayChapter: (index: number) => void;
  onToggleMode: () => void;
  onOpenStudio: () => void;
  studioOpen: boolean;
  onToggleSound: () => void;
  soundEnabled: boolean;
  onFullscreen: () => void;
  onReset: () => void;
}) {
  const [localTime, setLocalTime] = useState(0);
  const [scrubbing, setScrubbing] = useState(false);
  const valueRef = useRef(0);
  const time = scrubbing ? localTime : telemetry?.storyTime ?? 0;
  const duration = telemetry?.duration ?? 118;
  const fill = duration > 0 ? (time / duration) * 100 : 0;
  const current = chapterAt(time);
  const isPlaying = telemetry?.playing ?? true;
  const mode = telemetry?.mode ?? "cinematic";

  useEffect(() => {
    valueRef.current = time;
  }, [time]);

  const handleRange = (value: number) => {
    setLocalTime(value);
    onSeek(value);
  };

  return (
    <div className="absolute inset-x-3 bottom-3 z-40 sm:inset-x-5 sm:bottom-4 lg:inset-x-8">
      <div className="dock-glass">
        <div className="relative px-3 pb-1 pt-3 sm:px-5">
          <input
            className="range chapter-progress relative z-10 w-full"
            style={{ "--fill": `${fill}%` } as React.CSSProperties}
            type="range"
            min={0}
            max={duration}
            step={0.05}
            value={time}
            onPointerDown={() => setScrubbing(true)}
            onPointerUp={() => setScrubbing(false)}
            onPointerCancel={() => setScrubbing(false)}
            onChange={(event) => handleRange(Number(event.target.value))}
            aria-label="Film timeline"
          />
          <div className="pointer-events-none absolute inset-x-3 top-[19px] z-0 h-[5px] sm:inset-x-5">
            {CHAPTERS.map((chapter) => (
              <span key={chapter.index} className="absolute top-0 h-1.5 w-px bg-white/24" style={{ left: `${(chapter.start / duration) * 100}%` }} />
            ))}
          </div>
          <div className="pointer-events-none absolute inset-x-3 top-[7px] z-20 flex justify-between sm:inset-x-5">
            <span className="text-[6px] uppercase tracking-[.16em] text-white/25">00:00 / PROLOGUE</span>
            <span className="hidden text-[6px] uppercase tracking-[.16em] text-white/22 sm:block">1 FRAME = 1/60 SEC · CONTINUOUS TAKE</span>
            <span className="text-[6px] uppercase tracking-[.16em] text-white/25">{minutesSeconds(duration)} / TIDELINE</span>
          </div>
        </div>

        <div className="flex min-h-[65px] items-center gap-2 px-3 pb-2.5 sm:gap-3 sm:px-5">
          <button
            type="button"
            onClick={onTogglePlay}
            className="group relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[rgba(242,238,227,.38)] text-[var(--paper)] transition-all duration-300 hover:border-[var(--brass-bright)] hover:bg-[var(--brass)]/10"
            aria-label={isPlaying ? "Pause film" : "Play film"}
          >
            {isPlaying ? <PauseIcon className="h-[14px] w-[14px]" /> : <PlayIcon className="ml-0.5 h-[14px] w-[14px]" />}
            <span className="absolute inset-0 rounded-full border border-transparent transition-transform duration-500 group-hover:scale-125" />
          </button>

          <div className="w-[92px] shrink-0 sm:w-[104px]">
            <div className="ui-number flex items-baseline gap-1">
              <span className="text-[14px] font-light tracking-[.04em] text-[var(--paper)]">{minutesSeconds(time)}</span>
              <span className="text-[8px] tracking-[.06em] text-white/28">/ {minutesSeconds(duration)}</span>
            </div>
            <div className="mt-1 flex items-center gap-1.5 text-[6.5px] uppercase tracking-[.15em] text-white/33">
              <span className={cn("h-[3px] w-[3px] rounded-full", isPlaying ? "bg-[var(--brass)]" : "bg-white/30")} />
              {isPlaying ? "ROLLING" : "STANDBY"}
            </div>
          </div>

          <div className="hidden h-7 w-px bg-white/12 sm:block" />

          <div className="min-w-0 flex-1 sm:max-w-[270px]">
            <div className="flex items-baseline gap-2">
              <span className="hidden text-[8px] tabular-nums tracking-[.1em] text-[var(--brass)]/80 sm:inline">{current.number}</span>
              <span className="truncate text-[10px] tracking-[.12em] text-white/84">{current.zh}</span>
              <span className="hidden truncate text-[7px] uppercase tracking-[.16em] text-white/32 md:inline">{current.en}</span>
            </div>
            <div className="mt-1.5 hidden items-center gap-1 sm:flex">
              {CHAPTERS.map((chapter) => (
                <button
                  key={chapter.index}
                  type="button"
                  onClick={() => onPlayChapter(chapter.index)}
                  className={cn(
                    "group flex h-[6px] items-center",
                    chapter.index === current.index ? "w-8" : "w-4 hover:w-5",
                  )}
                  aria-label={`Play chapter ${chapter.number} ${chapter.zh}`}
                  title={`${chapter.number} · ${chapter.zh} / ${chapter.en}`}
                >
                  <span
                    className={cn(
                      "block h-px w-full transition-colors duration-300",
                      chapter.index < current.index
                        ? "bg-[var(--brass)]/60"
                        : chapter.index === current.index
                          ? "bg-[var(--brass-bright)]"
                          : "bg-white/22 group-hover:bg-white/48",
                    )}
                  />
                </button>
              ))}
              <span className="ml-1 text-[6px] uppercase tracking-[.14em] text-white/24">7 CHAPTERS</span>
            </div>
          </div>

          <div className="ml-auto flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={onToggleMode}
              className={cn(
                "group hidden h-[34px] items-center gap-2 border px-2.5 text-[8px] tracking-[.08em] transition-colors sm:flex",
                mode === "free"
                  ? "border-[var(--brass)]/40 bg-[var(--brass)]/10 text-[var(--brass-bright)]"
                  : "border-transparent text-white/52 hover:border-white/20 hover:text-white",
              )}
              title="自由漫游 / FREE FLY (WASD + CLICK)"
            >
              <CompassIcon className="h-[14px] w-[14px]" />
              <span className="hidden xl:inline">{mode === "free" ? "自由漫游中" : "自由漫游"}</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className={cn(
                "group hidden h-[34px] items-center gap-2 border px-2.5 text-[8px] tracking-[.08em] transition-colors md:flex",
                studioOpen
                  ? "border-[var(--brass)]/40 bg-[var(--brass)]/10 text-[var(--brass-bright)]"
                  : "border-transparent text-white/52 hover:border-white/20 hover:text-white",
              )}
              title="ArchViz Studio"
            >
              <LayersIcon className="h-[14px] w-[14px]" />
              <span className="hidden xl:inline">剖切 / 环境</span>
            </button>
            <button
              type="button"
              onClick={onOpenStudio}
              className="flex h-[34px] items-center gap-2 border border-[rgba(242,238,227,.18)] px-2.5 text-[8px] tracking-[.1em] text-white/76 transition-colors hover:border-[var(--brass)]/55 hover:text-[var(--brass-bright)] sm:px-3"
              title="Open realtime console"
            >
              <SlidersIcon className="h-[14px] w-[14px]" />
              <span className="hidden sm:inline">STUDIO</span>
              <span className="sm:hidden">控制</span>
            </button>
            <button
              type="button"
              onClick={onToggleSound}
              className={cn("icon-button hidden lg:inline-flex", soundEnabled && "is-active")}
              aria-label={soundEnabled ? "Mute soundscape" : "Enable soundscape"}
              title="实时配乐 / SOUNDSCAPE"
            >
              {soundEnabled ? <VolumeIcon className="h-[15px] w-[15px]" /> : <VolumeOffIcon className="h-[15px] w-[15px]" />}
            </button>
            <button type="button" className="icon-button hidden lg:inline-flex" onClick={onReset} aria-label="Reset view and settings" title="重置视图 / RESET">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="h-[15px] w-[15px]">
                <path d="M4.7 10.3a7.6 7.6 0 1 1 1.6 6.3" />
                <path d="M4.4 5v5.6h5.5" />
              </svg>
            </button>
            <button type="button" className="icon-button hidden 2xl:inline-flex" onClick={onFullscreen} aria-label="Enter fullscreen">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className="h-[15px] w-[15px]">
                <path d="M8.8 4.2H4.2v4.6M15.2 4.2h4.6v4.6M19.8 15.2v4.6h-4.6M8.8 19.8H4.2v-4.6" />
              </svg>
            </button>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-[7px] left-1/2 hidden -translate-x-1/2 items-center gap-1.5 text-[5.5px] uppercase tracking-[.18em] text-white/18 2xl:flex">
          <span>DRAG TO EXPLORE</span>
          <span className="h-px w-4 bg-white/16" />
          <span>SPACE · PAUSE</span>
          <span className="h-px w-4 bg-white/16" />
          <span>F · FREE CAMERA</span>
        </div>
      </div>
    </div>
  );
}
