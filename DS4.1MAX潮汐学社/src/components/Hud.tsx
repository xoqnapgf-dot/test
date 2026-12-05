import { useState } from "react";
import {
  ArrowUpRight,
  CameraIcon,
  ChevronRight,
  CompassIcon,
  InfoIcon,
  MutedIcon,
  SectionIcon,
  SoundIcon,
  SunIcon,
  VolumeBars,
} from "./icons";
import { CHAPTERS, FILM_DURATION, HOTSPOTS, formatSunTime, formatTime } from "../data/chapters";
import type { ExperienceParams, FrameReport } from "../three/engine";

interface HudProps {
  report: FrameReport | null;
  params: ExperienceParams;
  audioOn: boolean;
  level: number;
  onParams: (patch: Partial<ExperienceParams>) => void;
  onSeek: (time: number) => void;
  onToggleSound: () => void;
  onOpenInfo: () => void;
}

function Mark() {
  return (
    <svg viewBox="0 0 34 34" className="h-8 w-8 text-[#f1eee4]" aria-hidden>
      <circle cx="17" cy="17" r="15.2" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
      <path d="M17 5.5v10.2L25 21" fill="none" stroke="currentColor" strokeWidth="0.9" />
      <circle cx="17" cy="17" r="1.5" fill="currentColor" />
      <path d="M9.5 24.5c3-1.2 10.5-1.6 15-1" fill="none" stroke="#e08a4d" strokeWidth="0.9" />
    </svg>
  );
}

function tempColor(kelvin: number) {
  if (kelvin < 2800) return "#ff9a5f";
  if (kelvin < 4000) return "#ffc081";
  if (kelvin < 5200) return "#ffe0b5";
  if (kelvin < 6800) return "#fff3db";
  return "#d3e3f4";
}

function TopBar({ report, audioOn, level, onToggleSound, onOpenInfo }: Pick<HudProps, "report" | "audioOn" | "level" | "onToggleSound" | "onOpenInfo">) {
  const fps = report?.fps ? Math.round(report.fps) : 0;
  const mode = report?.mode ?? "cinematic";
  return (
    <header className="absolute inset-x-0 top-0 z-40 flex h-[66px] items-center justify-between px-4 md:px-7">
      <div className="flex items-center gap-3.5">
        <Mark />
        <div className="leading-none">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-medium tracking-[0.32em] text-[#f2efe5]">ATELIER VELA</span>
            <span className="hidden h-px w-5 bg-white/25 sm:block" />
            <span className="hidden text-[9px] tracking-[0.2em] text-white/45 sm:block">建筑事务所</span>
          </div>
          <div className="mt-1.5 flex items-center gap-2 text-[8.5px] tracking-[0.22em] text-white/40 mono">
            <span>ARCHITECTURE</span>
            <span className="h-[3px] w-[3px] rounded-full bg-[#e08a4d]" />
            <span>REALTIME FILM</span>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 text-center lg:block">
        <div className="flex items-center justify-center gap-3 text-[10px] tracking-[0.26em] text-white/80">
          <span className="h-[3px] w-[3px] rounded-full bg-[#e08a4d]" />
          TIDAL INSTITUTE <span className="text-white/30">/</span> 潮汐学社
        </div>
        <div className="mt-1.5 text-[8px] tracking-[0.24em] text-white/35 mono">
          SANYA · HAINAN · 18°09′N 109°34′E &nbsp;—&nbsp; WEBGL2 REALTIME
        </div>
      </div>

      <div className="flex items-center gap-1.5 md:gap-2">
        <div className="mr-1 hidden items-center gap-2 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 md:flex">
          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#9fc28f]" />
          <span className="text-[8.5px] tracking-[0.16em] text-white/55 mono">
            LIVE · {fps > 1 ? fps : "—"} FPS
          </span>
        </div>
        <div className="mr-1 hidden items-center gap-2 rounded-full border border-white/10 px-3 py-1.5 lg:flex">
          <span className="text-[8.5px] tracking-[0.16em] text-white/45 mono">MODE</span>
          <span className="text-[8.5px] uppercase tracking-[0.16em] text-[#f0c294] mono">{mode}</span>
        </div>
        <button
          onClick={onToggleSound}
          className="group flex h-9 items-center gap-2 rounded-full border border-white/15 bg-black/20 px-3 text-white/75 transition hover:border-[#e08a4d]/60 hover:text-white"
          aria-label={audioOn ? "Mute generative soundscape" : "Enable generative soundscape"}
          title={audioOn ? "Mute soundscape" : "Enable soundscape"}
        >
          {audioOn ? <SoundIcon className="h-[15px] w-[15px]" /> : <MutedIcon className="h-[15px] w-[15px]" />}
          <VolumeBars level={level} active={audioOn} />
          <span className="hidden text-[8.5px] tracking-[0.12em] mono md:inline">{audioOn ? "ON" : "SOUND"}</span>
        </button>
        <button
          onClick={onOpenInfo}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 bg-black/20 text-white/70 transition hover:border-[#e08a4d]/60 hover:text-white"
          aria-label="Project notes and controls"
        >
          <InfoIcon className="h-4 w-4" />
        </button>
      </div>
    </header>
  );
}

function ProjectIntro({ onParams, onOpenInfo }: Pick<HudProps, "onParams" | "onOpenInfo">) {
  const [open, setOpen] = useState(true);
  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="absolute left-0 top-1/2 z-30 hidden -translate-y-1/2 border-y border-r border-white/15 bg-[#0c1310]/70 py-4 pl-3 pr-2 text-white/60 backdrop-blur-md transition hover:text-white lg:block"
        style={{ writingMode: "vertical-rl" }}
      >
        <span className="text-[8.5px] tracking-[0.3em] mono">PROJECT — TIDAL INSTITUTE 潮汐学社</span>
      </button>
    );
  }
  return (
    <aside className="animate-rise pointer-events-auto absolute left-4 top-[76px] z-30 hidden w-[318px] flex-col gap-4 border border-white/8 bg-[#081010]/52 p-5 backdrop-blur-[10px] sm:flex lg:left-7 xl:w-[335px] xl:gap-5">
      <div>
        <div className="flex items-center gap-3">
          <span className="h-px w-7 bg-[#e08a4d]" />
          <span className="text-[8.5px] tracking-[0.28em] text-white/65 mono">FILM 01 / 2026</span>
          <span className="text-[8.5px] tracking-[0.2em] text-white/35 mono">1:48</span>
          <button
            onClick={() => setOpen(false)}
            className="ml-auto flex h-5 w-5 items-center justify-center border border-white/15 text-white/40 transition hover:border-white/40 hover:text-white"
            aria-label="Collapse project panel"
          >
            <span className="mb-[2px] block h-px w-2 bg-current" />
          </button>
        </div>
        <h1 className="mt-3.5 font-display text-[clamp(52px,5vw,72px)] leading-[0.8] tracking-[-0.025em] text-[#f4f0e5] [text-shadow:0_2px_36px_rgba(0,0,0,0.52)]">
          Tidal
          <br />
          <span className="italic text-[#efdfc9]">Institute</span>
        </h1>
        <div className="mt-3 flex items-baseline gap-3">
          <span className="text-[15px] tracking-[0.4em] text-[#f1eadb]">潮汐学社</span>
          <span className="h-px flex-1 bg-white/20" />
          <span className="text-[8px] tracking-[0.2em] text-white/40 mono">4,820 m²</span>
        </div>
      </div>

      <p className="max-w-[300px] text-[11px] leading-[1.75] text-white/72 [text-shadow:0_1px_14px_rgba(0,0,0,0.5)]">
        A coastal research pavilion hovering at the tide line. Board-formed concrete, a
        long clear-span timber diagrid and a single sheet of still water.
        <span className="mt-1 block text-white/38">一座落在潮线上的海洋研究馆，以清水混凝土、长跨胶合木格栅与镜面水池构成。</span>
      </p>

      <div className="[@media(max-height:960px)]:hidden grid grid-cols-2 gap-x-5 gap-y-3 border-t border-white/15 pt-3">
        {[
          ["PROGRAM", "Research / public"],
          ["LOCATION", "Sanya, Hainan"],
          ["CLIENT", "Tidal Research Trust"],
          ["COMPLETION", "2027 · concept"],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="text-[7.5px] tracking-[0.24em] text-white/35 mono">{k}</div>
            <div className="mt-1 text-[10px] tracking-[0.03em] text-white/75">{v}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onParams({ cameraMode: "orbit", playing: false })}
          className="group flex items-center gap-2.5 border border-[#efdfc9]/40 bg-[#100f0c]/35 px-3 py-2.5 backdrop-blur-sm transition hover:border-[#e08a4d] hover:bg-[#e08a4d]/10"
        >
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border border-[#e9b98c]/60">
            <PlayMini />
          </span>
          <span className="whitespace-nowrap text-[8.5px] tracking-[0.17em] text-[#f1e8da] mono">ENTER THE MODEL</span>
          <ArrowUpRight className="h-3 w-3 shrink-0 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </button>
        <button
          onClick={onOpenInfo}
          className="whitespace-nowrap text-[8.5px] tracking-[0.15em] text-white/45 underline decoration-white/25 underline-offset-4 transition hover:text-white mono"
        >
          THE BRIEF
        </button>
      </div>

      <div className="short-hide flex items-center gap-3 border-t border-white/10 pt-2.5">
        <span className="text-[7.5px] tracking-[0.2em] text-white/30 mono">A FILM IN SIX CHAPTERS</span>
        <div className="flex flex-1 items-center gap-[3px]">
          {Array.from({ length: 6 }).map((_, i) => (
            <span key={i} className="h-[2px] flex-1 bg-white/15" />
          ))}
        </div>
        <span className="text-[7.5px] tracking-[0.14em] text-[#d9a678]/80 mono">▶ AUTO</span>
      </div>
    </aside>
  );
}

function PlayMini() {
  return (
    <svg viewBox="0 0 20 20" className="h-2.5 w-2.5 translate-x-[1px]">
      <path d="M6 4.2 15 10 6 15.8Z" fill="currentColor" />
    </svg>
  );
}

function Heliodon({ report }: { report: FrameReport | null }) {
  const sun = report?.sun;
  const hour = sun?.hour ?? 8.2;
  const elevation = sun?.elevation ?? 25;
  const azimuth = sun?.azimuth ?? 130;
  const kelvin = sun?.kelvin ?? 5500;
  const dayT = Math.max(0, Math.min(1, (hour - 6) / 12));
  const sx = 11 + dayT * 98;
  const sy = elevation > 0 ? 54 - (elevation / 90) * 44 : 55 + Math.min(12, -elevation * 0.35);
  const color = tempColor(kelvin);
  return (
    <div className="min-w-0 flex-1">
      <div className="flex items-center justify-between">
        <span className="text-[7.5px] tracking-[0.2em] text-white/40 mono">HELIODON</span>
        <span className="text-[7.5px] tracking-[0.12em] text-[#eac39b]/85 mono">{formatSunTime(hour)}</span>
      </div>
      <svg viewBox="0 0 120 64" className="mt-1.5 h-[57px] w-full" aria-label="Solar path">
        <defs>
          <linearGradient id="skyArc" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#e0a46c" stopOpacity="0.3" />
            <stop offset="1" stopColor="#e0a46c" stopOpacity="0.01" />
          </linearGradient>
          <radialGradient id="sunGlow">
            <stop offset="0" stopColor={color} stopOpacity="0.85" />
            <stop offset="1" stopColor={color} stopOpacity="0" />
          </radialGradient>
        </defs>
        <path d="M11 54 Q60 1 109 54" fill="url(#skyArc)" stroke="rgba(242,239,229,0.2)" strokeWidth="0.65" strokeDasharray="2 2.2" />
        <line x1="3" y1="54" x2="117" y2="54" stroke="rgba(242,239,229,0.16)" strokeWidth="0.5" />
        {elevation > 0 ? (
          <>
            <circle cx={sx} cy={sy} r="10" fill="url(#sunGlow)" />
            <circle cx={sx} cy={sy} r="2.8" fill={color} />
            <line x1={sx} y1={sy + 3} x2={sx} y2="54" stroke={color} strokeOpacity="0.22" strokeWidth="0.6" strokeDasharray="1.5 2" />
          </>
        ) : (
          <>
            <path d={`M${sx - 3} 58 h6`} stroke={color} strokeWidth="1" />
            <text x={Math.min(100, sx + 5)} y="59" fontSize="5.5" fill="rgba(242,239,229,0.5)" fontFamily="monospace">BELOW HORIZON</text>
          </>
        )}
        <text x="3" y="62" fontSize="4.6" fill="rgba(242,239,229,0.32)" fontFamily="monospace">06:00</text>
        <text x="98" y="62" fontSize="4.6" fill="rgba(242,239,229,0.32)" fontFamily="monospace">18:00</text>
        <line x1={sx} y1="51.5" x2={sx} y2="56.5" stroke="rgba(242,239,229,0.3)" strokeWidth="0.5" />
      </svg>
      <div className="mt-1 grid grid-cols-3 gap-1 border-t border-white/10 pt-1.5">
        {[
          ["ALT", `${Math.max(-90, elevation).toFixed(1)}°`],
          ["AZ", `${azimuth.toFixed(0)}°`],
          ["K", `${Math.round(kelvin / 100) * 100}`],
        ].map(([k, v]) => (
          <div key={k}>
            <div className="text-[6.5px] tracking-[0.16em] text-white/30 mono">{k}</div>
            <div className="mt-0.5 text-[9px] text-white/75 mono">{v}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function PlanRadar({ report }: { report: FrameReport | null }) {
  const cam = report?.camera ?? { x: 62, y: 11, z: 68, heading: 0 };
  const sx = Math.max(7, Math.min(113, 10 + ((cam.x + 38) / 76) * 100));
  const sy = Math.max(9, Math.min(73, 9 + ((cam.z + 34) / 86) * 62));
  const h = (cam.heading * Math.PI) / 180;
  const dirx = Math.sin(h);
  const diry = -Math.cos(h);
  const fov = 0.34;
  const len = 30;
  const p1 = [sx + (dirx * Math.cos(fov) - diry * Math.sin(fov)) * len, sy + (diry * Math.cos(fov) + dirx * Math.sin(fov)) * len];
  const p2 = [sx + (dirx * Math.cos(-fov) - diry * Math.sin(-fov)) * len, sy + (diry * Math.cos(-fov) + dirx * Math.sin(-fov)) * len];
  const active = report?.sectionAxis;
  const cut = report?.chapter;
  return (
    <div className="w-[104px] shrink-0">
      <div className="flex items-center justify-between">
        <span className="text-[7.5px] tracking-[0.18em] text-white/40 mono">PLAN / RADAR</span>
        <span className="h-1 w-1 rounded-full bg-[#9fc28f]" />
      </div>
      <svg viewBox="0 0 120 82" className="mt-1.5 h-[74px] w-full" aria-label="Plan radar with camera position">
        <defs>
          <pattern id="tidalHatch" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
            <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(156,190,186,0.16)" strokeWidth="0.6" />
          </pattern>
        </defs>
        <rect x="1.5" y="1.5" width="117" height="79" fill="rgba(16,30,29,0.22)" stroke="rgba(242,239,229,0.1)" strokeWidth="0.5" />
        <rect x="4" y="42" width="112" height="35" fill="url(#tidalHatch)" />
        <line x1="4" y1="42" x2="116" y2="42" stroke="rgba(158,200,196,0.24)" strokeWidth="0.5" />
        <rect x="25" y="22" width="70" height="38" fill="rgba(236,231,217,0.04)" stroke="rgba(242,239,229,0.5)" strokeWidth="0.7" />
        <rect x="25" y="22" width="70" height="6" fill="rgba(224,138,77,0.16)" stroke="rgba(224,138,77,0.45)" strokeWidth="0.4" />
        <rect x="36" y="31" width="14" height="17" fill="rgba(242,239,229,0.1)" stroke="rgba(242,239,229,0.3)" strokeWidth="0.4" />
        <line x1="55" y1="31" x2="88" y2="31" stroke="rgba(242,239,229,0.18)" strokeWidth="0.4" />
        <line x1="55" y1="42" x2="88" y2="42" stroke="rgba(242,239,229,0.12)" strokeWidth="0.4" />
        {[40, 50, 60, 70, 80].map((x) => (
          <circle key={x} cx={x} cy="22" r="0.8" fill="rgba(224,138,77,0.85)" />
        ))}
        {[30, 40, 50, 60].map((x) => (
          <circle key={`b${x}`} cx={x} cy="60" r="0.8" fill="rgba(224,138,77,0.55)" />
        ))}
        {active === "x" && <line x1="56" y1="18" x2="56" y2="64" stroke="#e08a4d" strokeWidth="0.8" strokeDasharray="2 1.5" />}
        {active === "y" && <line x1="21" y1="38" x2="99" y2="38" stroke="#e08a4d" strokeWidth="0.8" strokeDasharray="2 1.5" />}
        {active === "z" && <line x1="30" y1="18" x2="90" y2="64" stroke="#e08a4d" strokeWidth="0.8" strokeDasharray="2 1.5" />}
        <path d={`M${sx} ${sy} L${p1[0]} ${p1[1]} L${p2[0]} ${p2[1]} Z`} fill="rgba(240,201,160,0.14)" stroke="rgba(240,201,160,0.55)" strokeWidth="0.55" />
        <circle cx={sx} cy={sy} r="2.2" fill="#f4e8d7" stroke="rgba(12,18,16,0.9)" strokeWidth="0.7" />
        <text x="97" y="14" fontSize="6.2" fill="rgba(242,239,229,0.45)" fontFamily="monospace" letterSpacing="0.5">N</text>
        <path d="M100 17 l0 -6 l-2 2.2 M100 11 l2 2.2" fill="none" stroke="rgba(242,239,229,0.5)" strokeWidth="0.5" />
        <text x="6" y="78" fontSize="4.8" fill="rgba(242,239,229,0.32)" fontFamily="monospace">A—A′ SECTION</text>
        <text x="84" y="78" fontSize="4.8" fill="rgba(242,239,229,0.32)" fontFamily="monospace">1:500</text>
      </svg>
      <div className="mt-1 flex items-center justify-between border-t border-white/10 pt-1.5">
        <span className="text-[6.5px] tracking-[0.12em] text-white/30 mono">CAM Z</span>
        <span className="text-[8px] text-white/65 mono">{cam.z.toFixed(1)} m</span>
        <span className="text-[6.5px] tracking-[0.12em] text-white/30 mono">CH {String((cut ?? 0) + 1).padStart(2, "0")}</span>
      </div>
    </div>
  );
}

function ChapterRail({
  report,
  onSeek,
  onParams,
}: {
  report: FrameReport | null;
  onSeek: (t: number) => void;
  onParams: (patch: Partial<ExperienceParams>) => void;
}) {
  const active = report?.chapter ?? 0;
  const time = report?.time ?? 0;
  const chapter = CHAPTERS[active];
  const local = Math.min(1, Math.max(0, (time - chapter.start) / (chapter.end - chapter.start)));
  return (
    <aside className="pointer-events-auto absolute right-4 top-[76px] z-30 hidden w-[272px] flex-col gap-3 border border-white/12 bg-[#0a1210]/62 p-4 backdrop-blur-[14px] xl:flex 2xl:right-7 [@media(max-height:860px)]:hidden">
      <div className="flex items-center justify-between">
        <span className="text-[8px] tracking-[0.24em] text-white/55 mono">SEQUENCE / 06</span>
        <div className="flex items-center gap-2">
          <span className="text-[8px] tracking-[0.16em] text-[#e6bd91] mono">CH {String(active + 1).padStart(2, "0")}</span>
          <span className="h-px w-8 bg-white/25" />
        </div>
      </div>
      <div>
        {CHAPTERS.map((c, i) => {
          const isActive = i === active;
          return (
            <button
              key={c.id}
              onClick={() => {
                onParams({ cameraMode: "cinematic", playing: true });
                onSeek(c.start + 0.06);
              }}
              className={`group flex w-full items-center gap-3 border-b border-white/10 py-[7px] text-left transition ${
                isActive ? "text-[#f7f2e7]" : "text-white/58 hover:text-white/90"
              }`}
              aria-current={isActive ? "step" : undefined}
            >
              <span className={`w-4 text-[8px] mono ${isActive ? "text-[#f0a468]" : "text-white/38"}`}>{c.index}</span>
              <span className="min-w-0 flex-1">
                <span className={`block font-display ${isActive ? "text-[18px]" : "text-[16px]"} leading-none tracking-[0.01em]`}>
                  {c.title}
                </span>
                <span className={`mt-1 block truncate text-[8px] tracking-[0.16em] ${isActive ? "text-[#ecdcc4]/80" : "text-white/40"}`}>
                  {c.titleZh} · {c.captionZh.slice(0, 11)}
                </span>
              </span>
              <span className="flex flex-col items-end gap-1">
                <span className="text-[7.5px] text-white/40 mono">{formatTime(c.start)}</span>
                <span className="h-px w-6 overflow-hidden bg-white/12">
                  <span
                    className="block h-full origin-left bg-[#e08a4d]"
                    style={{ transform: `scaleX(${isActive ? Math.max(0.04, local) : 0})` }}
                  />
                </span>
              </span>
            </button>
          );
        })}
      </div>
      <div className="glass border-white/12 p-3 [@media(max-height:940px)]:hidden">
        <div className="flex items-center justify-between border-b border-white/10 pb-2">
          <span className="flex items-center gap-1.5 text-[8px] tracking-[0.18em] text-white/45 mono">
            <span className="h-1 w-1 rounded-full bg-[#9fc28f]" /> LIVE INSTRUMENTS
          </span>
          <span className="text-[7px] tracking-[0.15em] text-white/25 mono">SYNC 3D</span>
        </div>
        <div className="mt-2.5 flex gap-3">
          <Heliodon report={report} />
          <div className="w-px bg-white/10" />
          <PlanRadar report={report} />
        </div>
        <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-[7px] tracking-[0.12em] text-white/30 mono">
          <span className="flex items-center gap-1"><SunIcon className="h-2.5 w-2.5" /> AZ / ALT</span>
          <span className="text-white/55">
            {(report?.sun.azimuth ?? 0).toFixed(0)}° / {(report?.sun.elevation ?? 0).toFixed(1)}°
          </span>
          <span className="flex items-center gap-1"><CompassIcon className="h-2.5 w-2.5" /> CAM {report?.camera.heading.toFixed(0) ?? 0}°</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[7.5px] tracking-[0.18em] text-white/28 mono">VENUE / 18°09′N · 109°34′E</span>
        <span className="flex items-center gap-1 text-[7.5px] tracking-[0.16em] text-white/35 mono">
          <CameraIcon className="h-2.5 w-2.5" /> {report?.camera.y.toFixed(1) ?? "—"} M
        </span>
      </div>
    </aside>
  );
}

function CalloutLayer({ report }: { report: FrameReport | null }) {
  if (!report || !report.callouts.length) return null;
  if (typeof window === "undefined" || window.innerWidth < 1440 || window.innerHeight < 820) return null;
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const safe = report.callouts
    .filter((c) => c.visible)
    .map((c) => ({ ...c, px: (c.x / 100) * vw, py: (c.y / 100) * vh }))
    .filter((c) => c.px > vw * 0.52 && c.px < vw - 360 && c.py > 190 && c.py < vh - 270);
  const chosen: typeof safe = [];
  for (const c of safe) {
    if (chosen.length >= 1) break;
    if (chosen.some((other) => Math.abs(other.py - c.py) < 84)) continue;
    chosen.push(c);
  }
  return (
    <div className="pointer-events-none absolute inset-0 z-20 hidden xl:block">
      {chosen.map((c) => {
        const hs = HOTSPOTS.find((h) => h.id === c.id);
        if (!hs) return null;
        const left = hs.align === "right";
        return (
          <div key={c.id} className="animate-fade absolute" style={{ left: c.px, top: c.py }}>
            <span className="callout-line absolute -left-[62px] top-0 block h-px w-14 border-t border-dotted border-[#e8b585]/55" />
            <span className="absolute -left-[4px] -top-[4px] block h-[8px] w-[8px] rounded-full border border-[#f2c69b] bg-[#0c1210]/80 shadow-[0_0_0_4px_rgba(224,138,77,0.12)]">
              <span className="pulse-dot absolute inset-[1.5px] rounded-full bg-[#e08a4d]" />
            </span>
            <div
              className={`absolute top-0 w-[215px] -translate-y-1/2 border border-white/12 bg-[#0b1210]/72 px-2.5 py-2 backdrop-blur-md ${
                left ? "left-4" : "right-4 text-right"
              }`}
            >
              <div className="flex items-center gap-1.5" style={{ justifyContent: left ? "flex-start" : "flex-end" }}>
                <span className="h-1 w-1 rounded-full bg-[#e08a4d]" />
                <span className="text-[7px] tracking-[0.16em] text-white/35 mono">DETAIL</span>
              </div>
              <div className="mt-1 text-[10.5px] tracking-[0.01em] text-[#f1ede2]">
                {hs.label} <span className="text-white/40">/ {hs.labelZh}</span>
              </div>
              <div className="mt-1 font-mono text-[7.5px] leading-[1.5] tracking-[0.02em] text-[#dcb38a]/80">
                {hs.spec}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ExploreHint({ report, onParams }: Pick<HudProps, "report" | "onParams">) {
  if (!report || report.mode === "cinematic") return null;
  return (
    <div className="pointer-events-auto absolute left-1/2 top-[78px] z-30 -translate-x-1/2">
      <div className="flex items-center gap-3 border border-white/15 bg-[#0a100e]/70 px-3 py-2 backdrop-blur-xl">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#e08a4d]" />
        <span className="hidden text-[8px] tracking-[0.2em] text-white/55 mono sm:inline">
          {report.mode === "orbit" ? "ORBIT · DRAG TO ROTATE · SCROLL TO DOLLY" : "FREE FLIGHT · WASD + DRAG · SHIFT / Q E"}
        </span>
        <span className="text-[8px] tracking-[0.2em] text-white/55 mono sm:hidden">EXPLORE MODE</span>
        <button
          onClick={() => onParams({ cameraMode: "cinematic", playing: true })}
          className="ml-1 flex items-center gap-1.5 border-l border-white/15 pl-3 text-[8px] tracking-[0.18em] text-[#eac39b] transition hover:text-white mono"
        >
          CINEMATIC <ChevronRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}

export function Hud({ report, params, audioOn, level, onParams, onSeek, onToggleSound, onOpenInfo }: HudProps) {
  const chapter = CHAPTERS[report?.chapter ?? 0];
  return (
    <>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-36 bg-gradient-to-b from-black/55 via-black/15 to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[36%] bg-gradient-to-r from-black/32 to-transparent" />
      <TopBar report={report} audioOn={audioOn} level={level} onToggleSound={onToggleSound} onOpenInfo={onOpenInfo} />
      <ProjectIntro onParams={onParams} onOpenInfo={onOpenInfo} />
      <div className="pointer-events-none absolute left-5 top-[74px] z-20 sm:hidden">
        <div className="font-display text-[30px] leading-none text-[#f2ede1]">Tidal Institute</div>
        <div className="mt-1 text-[8px] tracking-[0.24em] text-white/45">潮汐学社 · ATELIER VELA</div>
      </div>
      <ChapterRail report={report} onSeek={onSeek} onParams={onParams} />
      <CalloutLayer report={report} />
      <ExploreHint report={report} onParams={onParams} />
      <div className="pointer-events-none absolute bottom-[196px] left-5 z-20 hidden max-w-[280px] [@media(max-height:940px)]:hidden sm:block lg:left-8 lg:bottom-[204px]">
        <div className="flex items-center gap-2">
          <span className="text-[8px] tracking-[0.2em] text-[#e3b78c]/85 mono">
            {chapter.index} / {chapter.title.toUpperCase()}
          </span>
          <span className="h-px flex-1 bg-white/15" />
        </div>
        <p className="mt-1.5 text-[9.5px] leading-relaxed tracking-[0.02em] text-white/42">
          {chapter.caption} <span className="text-white/28">— {chapter.note}</span>
        </p>
      </div>
      <div className="pointer-events-none absolute bottom-[204px] right-5 z-20 hidden items-center gap-2 text-[7.5px] tracking-[0.18em] text-white/30 mono [@media(max-height:940px)]:hidden xl:flex">
        <span className="h-1 w-1 rounded-full bg-[#e08a4d]" /> 108 SEC · ONE CONTINUOUS TAKE · {params.callouts ? "CALLOUTS ON" : "CALLOUTS OFF"}
      </div>
      <div className="pointer-events-none absolute bottom-[204px] left-1/2 z-20 hidden -translate-x-1/2 [@media(max-height:880px)]:hidden lg:block">
        <div className="flex items-center gap-2 opacity-45">
          <span className="h-px w-10 bg-gradient-to-r from-transparent to-white/50" />
          <span className="font-display text-[16px] italic text-white/75">
            {report?.ended ? "the pavilion remains, the tide returns" : chapter.caption}
          </span>
          <span className="h-px w-10 bg-gradient-to-l from-transparent to-white/50" />
        </div>
      </div>
      <div className="pointer-events-none absolute bottom-[202px] right-5 z-20 xl:hidden">
        <div className="flex items-center gap-1.5 text-[7.5px] text-white/35 mono">
          <SectionIcon className="h-3 w-3" /> CH {String((report?.chapter ?? 0) + 1).padStart(2, "0")} / 06
        </div>
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-0 flex justify-center">
        <span className="sr-only">Tidal Institute, a real-time architectural film</span>
      </div>
      <div className="pointer-events-none absolute right-5 top-[66px] z-20 hidden items-center gap-2 text-[7px] tracking-[0.18em] text-white/25 mono xl:flex">
        <span>{formatTime(report?.time ?? 0)} / {formatTime(FILM_DURATION)}</span>
        <span className="h-px w-5 bg-white/15" />
        <span>ATELIER VELA · A—A′</span>
      </div>
    </>
  );
}
