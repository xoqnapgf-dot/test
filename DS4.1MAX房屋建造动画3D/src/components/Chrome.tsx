import { useEffect, useState } from "react";
import { CHAPTERS, chapterAt, type Chapter } from "../data/chapters";
import type { FilmTelemetry, ScreenCallout } from "../three/film";
import { cn } from "../utils/cn";
import {
  ArrowRight,
  ArrowUpRight,
  CloseIcon,
  ExpandIcon,
  MenuIcon,
  PlayIcon,
  VolumeIcon,
  VolumeOffIcon,
} from "./Icons";

export type InfoSection = "project" | "tectonics" | "film" | "studio" | null;

function BrandMark() {
  return (
    <svg viewBox="0 0 34 30" className="h-8 w-9 text-[var(--paper)]" fill="none" aria-hidden>
      <path d="M4 4.2h26" stroke="currentColor" strokeWidth="1.1" />
      <path d="M6.5 9.4h21" stroke="currentColor" strokeWidth=".7" opacity=".6" />
      <path d="M9.5 15 3 26h8.7L17 15H9.5Zm14.8 0L17.8 26H26l6.6-11h-8.3Z" stroke="currentColor" strokeWidth=".8" />
      <path d="M12.8 20.4h8.4" stroke="var(--brass)" strokeWidth=".8" />
    </svg>
  );
}

export function TopBar({
  soundEnabled,
  soundReady,
  onToggleSound,
  onOpenInfo,
  onFullscreen,
  onOpenStudio,
}: {
  soundEnabled: boolean;
  soundReady: boolean;
  onToggleSound: () => void;
  onOpenInfo: (section: Exclude<InfoSection, null>) => void;
  onFullscreen: () => void;
  onOpenStudio: () => void;
}) {
  return (
    <header className="pointer-events-none absolute inset-x-0 top-0 z-40">
      <div className="ui-scrim-top pointer-events-none absolute inset-x-0 top-0 h-[180px]" />
      <div className="relative flex h-[78px] items-center justify-between px-5 sm:px-7 lg:px-10">
        <button
          type="button"
          onClick={() => onOpenInfo("project")}
          className="pointer-events-auto flex items-center gap-3.5 text-left"
          aria-label="Open project dossier"
        >
          <BrandMark />
          <span className="block">
            <span className="block text-[10px] font-medium tracking-[0.27em] text-[var(--paper)]">MERIDIAN</span>
            <span className="mt-[3px] block text-[8px] tracking-[0.21em] text-[var(--paper-faint)]">ARCHITECTURE / FILM</span>
          </span>
        </button>

        <nav className="pointer-events-auto absolute left-1/2 hidden -translate-x-1/2 items-center gap-8 md:flex" aria-label="Primary">
          {(
            [
              ["项目", "PROJECT", "project"],
              ["构造", "TECTONICS", "tectonics"],
              ["影片", "FILM", "film"],
              ["事务所", "STUDIO", "studio"],
            ] as const
          ).map(([zh, en, key]) => (
            <button key={key} type="button" className="nav-link group flex items-baseline gap-2" onClick={() => onOpenInfo(key)}>
              <span className="text-[11px] tracking-[0.08em]">{zh}</span>
              <span className="text-[7px] tracking-[0.2em] text-[var(--paper-faint)] group-hover:text-[var(--brass)]">{en}</span>
            </button>
          ))}
        </nav>

        <div className="pointer-events-auto flex items-center gap-1.5">
          <div className="mr-2 hidden items-center gap-2 xl:flex">
            <span className="live-dot" />
            <span className="text-[8px] tracking-[0.18em] text-[rgba(242,238,227,.46)]">LIVE</span>
            <span className="text-[8px] uppercase tracking-[0.12em] text-[rgba(242,238,227,.52)]">REALTIME</span>
            <span className="mx-1 h-3 w-px bg-white/10" />
            <span className="text-[8px] tracking-[0.16em] text-[rgba(242,238,227,.35)]">WEBGL · PBR</span>
          </div>
          <button
            type="button"
            className={cn("icon-button", soundEnabled && "is-active")}
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Mute generative soundscape" : "Enable generative soundscape"}
            title={soundEnabled ? "静音 / MUTE" : "开启实时配乐 / SOUND ON"}
          >
            {soundEnabled ? <VolumeIcon className="h-[17px] w-[17px]" /> : <VolumeOffIcon className="h-[17px] w-[17px]" />}

            {!soundReady && <span className="sr-only">Sound requires a user gesture</span>}
          </button>
          <button type="button" className="icon-button hidden sm:inline-flex" onClick={onFullscreen} aria-label="Enter fullscreen" title="全屏 / FULLSCREEN">
            <ExpandIcon className="h-[16px] w-[16px]" />
          </button>
          <button
            type="button"
            className="ml-1 hidden border-l border-white/10 pl-3 text-left lg:block"
            onClick={onOpenStudio}
            aria-label="Open realtime studio"
          >
            <span className="ui-label block !text-[7px] !tracking-[.16em]">REALTIME</span>
            <span className="mt-1 block text-[10px] tracking-[.12em] text-[var(--paper)]">STUDIO ↗</span>
          </button>
          <button type="button" className="icon-button md:hidden" onClick={() => onOpenInfo("project")} aria-label="Open project information">
            <MenuIcon className="h-[18px] w-[18px]" />
          </button>
        </div>
      </div>
      <div className="mx-5 hidden h-px bg-white/10 sm:mx-7 sm:block lg:mx-10" />
    </header>
  );
}

export function HeroTitle({ onOpenInfo }: { telemetry: FilmTelemetry | null; onOpenInfo: (section: Exclude<InfoSection, null>) => void }) {
  return (
    <section className="pointer-events-none absolute left-5 top-[104px] z-30 w-[min(86vw,555px)] sm:left-7 lg:left-10 lg:top-[126px]">
      <div className="ui-scrim-left pointer-events-none absolute -left-10 -top-10 h-[520px] w-[710px] max-w-[95vw] opacity-80" />
      <div className="relative">
        <div className="intro-rise flex items-center gap-3">
          <span className="brass-dot" />
          <span className="ui-label">PROJECT 07 — HAINAN, CHINA</span>
          <span className="h-px w-8 bg-white/20" />
          <span className="text-[8px] tracking-[.16em] text-[var(--paper-faint)]">18°15′N · 109°30′E</span>
        </div>
        <h1 className="intro-rise delay-1 font-display mt-6 text-[64px] font-light italic leading-[0.79] tracking-[-0.035em] text-[#f5f1e6] sm:text-[80px] lg:text-[97px]">
          Tideline
        </h1>
        <div className="intro-rise delay-2 mt-4 flex items-center gap-4 pl-[3px]">
          <span className="font-display text-[26px] font-light tracking-[0.22em] text-[rgba(242,238,227,.92)]">潮汐之间</span>
          <span className="h-px w-10 bg-[var(--brass)]/60" />
          <span className="text-[8px] uppercase tracking-[.24em] text-[rgba(242,238,227,.52)]">Cultural Pavilion</span>
        </div>
        <p className="intro-rise delay-3 mt-7 max-w-[370px] text-[11px] font-light leading-[2.05] tracking-[0.04em] text-[rgba(242,238,227,.68)]">
          一座顺应潮汐、季风与热带光线的海岸文化客厅。以结构为骨，以水面为镜，让公共空间在自然的呼吸中持续生长。
        </p>
        <div className="intro-rise delay-3 mt-7 flex items-center gap-5">
          <button
            type="button"
            onClick={() => onOpenInfo("project")}
            className="pointer-events-auto group flex items-center gap-3 text-[10px] tracking-[0.14em] text-[var(--paper)]"
          >
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-white/25 transition-colors duration-300 group-hover:border-[var(--brass)] group-hover:bg-[var(--brass)]/10">
              <ArrowUpRight className="h-3.5 w-3.5" />
            </span>
            探索项目档案
            <span className="text-[8px] tracking-[.18em] text-[var(--paper-faint)]">DOSSIER</span>
          </button>
        </div>
      </div>
    </section>
  );
}

export function FilmCaption({
  current,
  playing,
  onOpenChapters,
}: {
  current: number;
  playing: boolean;
  onOpenChapters: () => void;
}) {
  const chapter = CHAPTERS[current] ?? CHAPTERS[0];
  const next = CHAPTERS[Math.min(CHAPTERS.length - 1, current + 1)];
  return (
    <div className="pointer-events-none absolute bottom-[136px] left-5 z-30 hidden items-end gap-4 sm:left-7 md:flex lg:left-10">
      <div className="pointer-events-auto border-l border-[var(--brass)]/60 pl-3.5">
        <div className="flex items-center gap-2">
          <span className="text-[7px] tabular-nums tracking-[.16em] text-[var(--brass-bright)]">{chapter.number}</span>
          <span className="h-px w-4 bg-white/22" />
          <span className="text-[7px] uppercase tracking-[.17em] text-[rgba(242,238,227,.47)]">{chapter.en}</span>
          <span className={cn("ml-1 h-[3px] w-[3px] rounded-full", playing ? "bg-[var(--brass)]" : "bg-white/30")} />
        </div>
        <div className="mt-1.5 flex items-baseline gap-2.5">
          <span className="text-[11px] tracking-[.12em] text-[rgba(242,238,227,.9)]">{chapter.zh}</span>
          <span className="text-[8px] tracking-[.06em] text-[rgba(242,238,227,.34)]">{chapter.subtitle}</span>
        </div>
      </div>
      <button
        type="button"
        onClick={onOpenChapters}
        className="pointer-events-auto group flex items-center gap-1.5 pb-0.5 text-[7px] uppercase tracking-[.15em] text-[rgba(242,238,227,.36)] transition-colors hover:text-[var(--brass-bright)]"
      >
        <span className="flex items-center gap-0.5">
          {CHAPTERS.map((item) => (
            <span
              key={item.index}
              className={cn(
                "block h-[3px] transition-all duration-300",
                item.index === current ? "w-4 bg-[var(--brass-bright)]" : item.index < current ? "w-2 bg-white/34" : "w-2 bg-white/16",
              )}
            />
          ))}
        </span>
        <ArrowRight className="h-2.5 w-2.5 transition-transform group-hover:translate-x-0.5" />
        <span className="hidden lg:inline">NEXT / {next.en}</span>
      </button>
    </div>
  );
}

export function LoadingVeil({ ready, label }: { ready: boolean; label: string }) {
  return (
    <div className={`loading-veil ${ready ? "is-ready" : ""}`} aria-hidden={ready}>
      <div className="relative w-[min(82vw,720px)]">
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BrandMark />
            <div>
              <div className="text-[9px] tracking-[.28em]">MERIDIAN</div>
              <div className="mt-1 text-[7px] tracking-[.2em] text-white/35">ARCHITECTURE / FILM</div>
            </div>
          </div>
          <div className="text-right text-[7px] leading-[1.9] tracking-[.17em] text-white/30">
            REAL-TIME ARCHVIZ
            <br />
            WEBGL 2 · ACES FILMIC
          </div>
        </div>
        <h1 className="font-display text-[clamp(56px,10vw,118px)] font-light italic leading-[.8] tracking-[-.03em] text-[#f3efe3]">Tideline</h1>
        <div className="mt-3 flex items-end justify-between">
          <div className="font-display text-[15px] tracking-[.34em] text-white/55">潮汐之间</div>
          <div className="text-[7px] uppercase tracking-[.22em] text-white/30">A study in light, water & structure</div>
        </div>
        <div className="loader-rule mt-12" />
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[8px] uppercase tracking-[.2em] text-white/55">{label}</span>
          <span className="text-[8px] tabular-nums tracking-[.14em] text-white/28">01 — 07</span>
        </div>
      </div>
    </div>
  );
}

function useViewport() {
  const [viewport, setViewport] = useState({ width: typeof window === "undefined" ? 1440 : window.innerWidth, height: typeof window === "undefined" ? 900 : window.innerHeight });
  useEffect(() => {
    const update = () => setViewport({ width: window.innerWidth, height: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);
  return viewport;
}

export function CalloutLayer({ callouts, hidden }: { callouts: ScreenCallout[]; hidden?: boolean }) {
  const viewport = useViewport();
  if (hidden || callouts.length === 0) return null;
  const wide = viewport.width >= 1280;
  const labelWidth = wide ? 196 : 176;
  const railRight = viewport.width - (wide ? 28 : 20);
  const baseY = Math.max(160, viewport.height - 232);
  const items = callouts.slice(0, 2).map((callout, index) => {
    const labelX = railRight - labelWidth - index * (labelWidth + 20);
    const labelY = baseY;
    return { ...callout, labelX, labelY };
  });
  return (
    <div className="pointer-events-none absolute inset-0 z-20 hidden sm:block" aria-hidden>
      <svg className="callout-leader absolute inset-0 h-full w-full" aria-hidden>
        {items.map((item, i) => {
          const startX = item.labelX + labelWidth;
          const startY = item.labelY + 18;
          const elbowX = Math.max(item.x + 22, startX + 16);
          return (
            <g key={item.id}>
              <path
                d={`M ${item.x} ${item.y} L ${elbowX} ${startY} L ${startX} ${startY}`}
                fill="none"
                stroke="rgba(242,238,227,.42)"
                strokeWidth="0.7"
              />
              <circle cx={item.x} cy={item.y} r="2.1" fill="#f0cc98" />
              <circle cx={item.x} cy={item.y} r="6.5" fill="none" stroke="rgba(240,204,152,.22)" strokeWidth=".7" />
              <text x={startX - 7} y={item.labelY + 13} fill="rgba(242,238,227,.3)" fontSize="5.6" letterSpacing="1.2" textAnchor="end">
                0{i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      {items.map((item, i) => (
        <div key={`${item.id}-${i}`} className="callout" style={{ left: item.labelX, top: item.labelY, width: labelWidth }}>
          <div className="flex items-center justify-between border-b border-white/18 pb-[5px]">
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] tracking-[.13em] text-[rgba(242,238,227,.95)]">{item.zh}</span>
              <span className="text-[5.5px] uppercase tracking-[.19em] text-[rgba(242,238,227,.36)]">{item.en}</span>
            </div>
            <span className="text-[5.5px] tabular-nums tracking-[.1em] text-[rgba(242,238,227,.28)]">{item.depth.toFixed(1)} m</span>
          </div>
          <div className="mt-[5px] flex items-center justify-between gap-2">
            <span className="text-[8px] tabular-nums tracking-[.06em] text-[var(--brass-bright)]">{item.metric}</span>
            <span className="text-right text-[5.5px] leading-[1.5] tracking-[.06em] text-[rgba(242,238,227,.44)]">{item.meta}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorScreen({ message }: { message: string }) {
  return (
    <div className="fixed inset-0 z-[120] grid place-items-center bg-[#07100f] px-6 text-center">
      <div className="max-w-[420px]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center border border-white/20 text-[var(--brass)]">
          <CloseIcon className="h-5 w-5" />
        </div>
        <h2 className="font-display mt-7 text-4xl font-light italic">The light field is unavailable.</h2>
        <p className="mt-4 text-[11px] leading-[2] tracking-[.04em] text-white/50">{message}</p>
        <p className="mt-6 text-[8px] uppercase leading-[1.9] tracking-[.18em] text-white/30">
          Enable WebGL in your browser, then reload the page.
          <br />
          请启用浏览器 WebGL 后重新载入。
        </p>
        <button type="button" onClick={() => window.location.reload()} className="mt-8 border border-white/25 px-5 py-3 text-[9px] uppercase tracking-[.2em] hover:border-[var(--brass)]">
          Reload
        </button>
      </div>
    </div>
  );
}

export function EndCard({ onReplay }: { onReplay: () => void }) {
  return (
    <div className="pointer-events-none absolute inset-0 z-20 flex items-end justify-center pb-[176px]">
      <div className="pointer-events-auto panel-glass flex items-center gap-6 px-5 py-4">
        <div>
          <span className="ui-label">FILM COMPLETE</span>
          <p className="font-display mt-1 text-xl font-light italic">Between the tides, the light remains.</p>
        </div>
        <button type="button" onClick={onReplay} className="flex items-center gap-2 border border-[var(--brass)]/45 px-4 py-2.5 text-[8px] uppercase tracking-[.18em] text-[var(--brass-bright)]">
          <PlayIcon className="h-3 w-3" /> Replay
        </button>
      </div>
    </div>
  );
}

export function findChapter(time: number): Chapter {
  return chapterAt(time);
}

export function openChapterLabel(chapter: Chapter) {
  return (
    <span className="flex items-center gap-3">
      {chapter.zh}
      <ArrowRight className="h-3 w-3" />
    </span>
  );
}
