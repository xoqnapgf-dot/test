import { useId } from "react";
import { solarPhase, timeOfDayLabel } from "../data/chapters";
import type { FilmTelemetry } from "../three/film";
import { ArrowUpRight, LayersIcon, SunIcon } from "./Icons";

function cctToColor(kelvin: number) {
  const k = Math.max(1800, Math.min(9000, kelvin)) / 100;
  let r: number;
  let g: number;
  let b: number;
  if (k <= 66) {
    r = 255;
    g = 99.47 * Math.log(k) - 161.12;
    b = k <= 19 ? 0 : 138.52 * Math.log(k - 10) - 305.04;
  } else {
    r = 329.7 * Math.pow(k - 60, -0.1332);
    g = 288.12 * Math.pow(k - 60, -0.0755);
    b = 255;
  }
  return `rgb(${Math.max(0, Math.min(255, r))}, ${Math.max(0, Math.min(255, g))}, ${Math.max(0, Math.min(255, b))})`;
}

function formatLux(lux: number) {
  if (lux < 10) return lux.toFixed(1);
  return Math.round(lux).toLocaleString("en-US");
}

function PlanRadar({ telemetry }: { telemetry: FilmTelemetry }) {
  const id = useId().replace(/:/g, "");
  const cameraX = telemetry.camera.planX * 100;
  const cameraY = telemetry.camera.planY * 100;
  const degree = 180 - (telemetry.camera.heading * 180) / Math.PI;
  const section = telemetry.section;
  const axis = telemetry.sectionAxis;
  return (
    <div className="relative">
      <div className="map-grid relative h-[152px] overflow-hidden border border-white/10 bg-[#081311]/70">
        <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" role="img" aria-label="Live plan radar with camera and section position">
          <defs>
            <pattern id={`${id}-hatch`} width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <line x1="0" y1="0" x2="0" y2="4" stroke="rgba(242,238,227,.16)" strokeWidth=".45" />
            </pattern>
          </defs>
          <rect x="2" y="2" width="96" height="96" fill="none" stroke="rgba(242,238,227,.13)" strokeWidth=".35" />
          <line x1="50" y1="2" x2="50" y2="98" stroke="rgba(242,238,227,.07)" strokeWidth=".3" />
          <line x1="2" y1="50" x2="98" y2="50" stroke="rgba(242,238,227,.07)" strokeWidth=".3" />
          {/* Pool outline */}
          <rect x="28.5" y="51" width="43" height="32" fill="rgba(56,113,110,.13)" stroke="rgba(126,189,181,.33)" strokeWidth=".45" />
          <path d="M31 56.4c6-2 10 2 17 0s10-1 17 0 8 2 7 4-6 1-12 0-9 1-16 0-10-1-14 0" fill="none" stroke="rgba(126,189,181,.25)" strokeWidth=".42" />
          <path d="M31 62c5-1.5 11 1.5 18 0s13-1 18 0" fill="none" stroke="rgba(126,189,181,.2)" strokeWidth=".35" />
          <text x="35" y="79" fill="rgba(126,189,181,.54)" fontSize="2.9" letterSpacing=".7">REFLECTING POOL</text>
          {/* Building plan: main volume, terrace cut and cantilever roof */}
          <path d="M37 18h27v14h-5v9H37z" fill="rgba(242,238,227,.1)" stroke="rgba(242,238,227,.67)" strokeWidth=".55" />
          <path d="M37 18h27v14h-5v9H37z" fill={`url(#${id}-hatch)`} opacity=".32" />
          <path d="M35 16h31v18h-4v9H35z" fill="none" stroke="rgba(217,177,123,.62)" strokeWidth=".5" strokeDasharray="1.6 1.2" />
          <rect x="37" y="18" width="3.7" height="14" fill="rgba(242,238,227,.14)" stroke="rgba(242,238,227,.34)" strokeWidth=".3" />
          <rect x="48.4" y="24" width="4.9" height="8" fill="rgba(242,238,227,.03)" stroke="rgba(242,238,227,.28)" strokeWidth=".3" />
          <line x1="42" y1="18" x2="42" y2="32" stroke="rgba(242,238,227,.16)" strokeWidth=".3" />
          <line x1="47" y1="18" x2="47" y2="32" stroke="rgba(242,238,227,.16)" strokeWidth=".3" />
          <line x1="52" y1="18" x2="52" y2="32" stroke="rgba(242,238,227,.16)" strokeWidth=".3" />
          <line x1="57" y1="18" x2="57" y2="32" stroke="rgba(242,238,227,.16)" strokeWidth=".3" />
          <text x="38.5" y="14.3" fill="rgba(242,238,227,.52)" fontSize="2.75" letterSpacing=".68">PAVILION · L02</text>
          <text x="48.5" y="35.4" fill="rgba(217,177,123,.72)" fontSize="2.3" letterSpacing=".5">TERRACE</text>
          <text x="82" y="23" fill="rgba(242,238,227,.38)" fontSize="2.6" letterSpacing=".7">N</text>
          <path d="M83 26v-6m-1.4 1.6L83 20l1.4 1.6" fill="none" stroke="rgba(242,238,227,.43)" strokeWidth=".45" />
          {section > 0.02 && (
            <>
              {axis === "x" && <line x1={35 + (1 - section) * 24} y1="14" x2={35 + (1 - section) * 24} y2="87" stroke="#d9b17b" strokeWidth=".55" strokeDasharray="2 1.2" />}
              {axis === "z" && <line x1="26" y1={19 + (1 - section) * 23} x2="82" y2={19 + (1 - section) * 23} stroke="#d9b17b" strokeWidth=".55" strokeDasharray="2 1.2" />}
              {axis === "y" && <circle cx="50" cy="34" r="11" fill="none" stroke="#d9b17b" strokeWidth=".5" strokeDasharray="2 1.2" />}
            </>
          )}
          <g transform={`translate(${cameraX},${cameraY}) rotate(${degree})`}>
            <path d="M0 -5 L4.2 4.2 L0 2.4 L-4.2 4.2Z" fill="#f0cc98" opacity=".95" />
            <circle r="8" fill="none" stroke="rgba(240,204,152,.35)" strokeWidth=".38" />
            <circle r="12.5" fill="none" stroke="rgba(240,204,152,.13)" strokeWidth=".3" />
          </g>
          <line x1={cameraX} y1={cameraY} x2={(telemetry.camera.targetX + 46) / 92 * 100} y2={(telemetry.camera.targetZ + 26) / 82 * 100} stroke="rgba(240,204,152,.28)" strokeWidth=".4" strokeDasharray="1 1" />
        </svg>
        <div className="absolute bottom-2 left-2.5 flex items-center gap-2 text-[6px] uppercase tracking-[.15em] text-white/32">
          <span className="h-[1px] w-3 bg-[var(--brass)]/70" />
          CAM / {telemetry.camera.x.toFixed(1)} · {telemetry.camera.z.toFixed(1)}
        </div>
        <div className="absolute right-2.5 top-2.5 flex items-center gap-1.5 bg-[#07100f]/60 px-1.5 py-1 text-[6px] uppercase tracking-[.14em] text-white/42">
          <span className="live-dot !h-[3px] !w-[3px]" />
          LIVE PLAN
        </div>
      </div>
    </div>
  );
}

function Heliodon({ telemetry }: { telemetry: FilmTelemetry }) {
  const { altitude, azimuth, kelvin, lux } = telemetry.sun;
  const hour = telemetry.hours;
  const t = Math.max(0, Math.min(1, (hour - 6) / 12));
  const angle = t * Math.PI;
  const sunX = 140 - Math.cos(angle) * 118;
  const sunY = 91 - Math.sin(angle) * 62;
  const above = altitude > 0;
  const sunColor = cctToColor(kelvin);
  return (
    <div>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-[8px] uppercase tracking-[.17em] text-white/45">HELIODON / 日照轨迹仪</span>
        </div>
        <span className="text-[7px] uppercase tracking-[.16em] text-[var(--brass)]/80">{solarPhase(hour)}</span>
      </div>
      <div className="relative mt-1 h-[82px]">
        <svg viewBox="0 0 280 100" className="h-full w-full" aria-label={`Sun altitude ${altitude.toFixed(1)} degrees, azimuth ${azimuth.toFixed(1)} degrees`}>
          <defs>
            <linearGradient id="solar-arc" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="rgba(217,177,123,.22)" />
              <stop offset="45%" stopColor="rgba(242,238,227,.6)" />
              <stop offset="100%" stopColor="rgba(217,177,123,.2)" />
            </linearGradient>
            <radialGradient id="sun-glow">
              <stop offset="0%" stopColor={sunColor} stopOpacity=".78" />
              <stop offset="30%" stopColor={sunColor} stopOpacity=".2" />
              <stop offset="100%" stopColor={sunColor} stopOpacity="0" />
            </radialGradient>
          </defs>
          <path d="M22 91 Q140 -19 258 91" fill="none" stroke="rgba(242,238,227,.12)" strokeWidth=".8" strokeDasharray="2 3" />
          <path d="M22 91 Q140 -19 258 91" fill="none" stroke="url(#solar-arc)" strokeWidth=".55" strokeDasharray="28 1000" strokeDashoffset={-t * 272} pathLength="272" />
          <line x1="18" y1="91" x2="262" y2="91" stroke="rgba(242,238,227,.22)" strokeWidth=".5" />
          {[-60, -30, 0, 30, 60].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const r1 = 120;
            const r2 = 124;
            return (
              <line
                key={deg}
                x1={140 + Math.cos(Math.PI - rad) * r1}
                y1={91 - Math.sin(Math.PI - rad) * 61}
                x2={140 + Math.cos(Math.PI - rad) * r2}
                y2={91 - Math.sin(Math.PI - rad) * 64}
                stroke="rgba(242,238,227,.22)"
                strokeWidth=".5"
              />
            );
          })}
          <text x="22" y="99" fill="rgba(242,238,227,.3)" fontSize="5.5" letterSpacing="1">06:00</text>
          <text x="128" y="99" fill="rgba(242,238,227,.3)" fontSize="5.5" letterSpacing="1">12:00</text>
          <text x="238" y="99" fill="rgba(242,238,227,.3)" fontSize="5.5" letterSpacing="1">18:00</text>
          {above ? (
            <>
              <circle cx={sunX} cy={sunY} r="17" fill="url(#sun-glow)" opacity=".85" />
              <circle cx={sunX} cy={sunY} r="3.4" fill={sunColor} />
              <circle cx={sunX} cy={sunY} r="8" fill="none" stroke={sunColor} strokeOpacity=".22" strokeWidth=".6" />
            </>
          ) : (
            <circle cx={sunX} cy="87" r="2.3" fill="rgba(190,207,216,.65)" />
          )}
          <line x1={sunX} y1="91" x2={sunX} y2={Math.max(sunY, 87)} stroke={above ? sunColor : "rgba(190,207,216,.3)"} strokeWidth=".4" opacity=".32" />
        </svg>
        <span className="absolute bottom-0 left-0 text-[6px] uppercase tracking-[.16em] text-white/25">E</span>
        <span className="absolute bottom-0 right-0 text-[6px] uppercase tracking-[.16em] text-white/25">W</span>
      </div>
      <div className="mt-1 grid grid-cols-4 gap-2 border-t border-white/10 pt-2.5">
        <div>
          <div className="text-[6px] uppercase tracking-[.14em] text-white/30">ALT</div>
          <div className="mt-1 text-[10px] tabular-nums text-white/78">{altitude.toFixed(1)}°</div>
        </div>
        <div>
          <div className="text-[6px] uppercase tracking-[.14em] text-white/30">AZ</div>
          <div className="mt-1 text-[10px] tabular-nums text-white/78">{azimuth.toFixed(0)}°</div>
        </div>
        <div>
          <div className="text-[6px] uppercase tracking-[.14em] text-white/30">CCT</div>
          <div className="mt-1 flex items-center gap-1.5 text-[10px] tabular-nums text-white/78">
            <span className="h-[4px] w-[4px] rounded-full" style={{ background: sunColor, boxShadow: `0 0 6px ${sunColor}` }} />
            {kelvin.toFixed(0)}K
          </div>
        </div>
        <div>
          <div className="text-[6px] uppercase tracking-[.14em] text-white/30">ILLUM</div>
          <div className="mt-1 text-[10px] tabular-nums text-white/78">{formatLux(lux)} lx</div>
        </div>
      </div>
    </div>
  );
}

export function Instruments({ telemetry, onOpenStudio }: { telemetry: FilmTelemetry | null; onOpenStudio: () => void }) {
  if (!telemetry) return null;
  const chapter = telemetry.chapterIndex;
  return (
    <aside className="panel-scroll pointer-events-auto absolute right-5 top-[104px] z-30 hidden max-h-[calc(100dvh-284px)] w-[306px] overflow-y-auto xl:block 2xl:right-7 2xl:w-[318px]" aria-label="Live architectural instruments">
      <div className="panel-glass">
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="live-dot" />
            <span className="text-[8px] uppercase tracking-[.2em] text-white/65">LIVE INSTRUMENTS</span>
          </div>
          <span className="ui-number text-[10px] tracking-[.08em] text-[var(--brass-bright)]">{timeOfDayLabel(telemetry.hours)}</span>
        </div>
        <div className="p-4">
          <div className="mb-3 flex items-center justify-between">
            <div>
              <div className="text-[9px] tracking-[.14em] text-white/72">平面 / 视锥联动</div>
              <div className="mt-1 text-[6px] uppercase tracking-[.18em] text-white/28">PLAN / CAMERA / SECTION RADAR</div>
            </div>
            <button type="button" onClick={onOpenStudio} className="flex items-center gap-1.5 border border-white/14 px-2 py-1.5 text-[6px] uppercase tracking-[.14em] text-white/45 transition-colors hover:border-[var(--brass)]/50 hover:text-[var(--brass-bright)]">
              <LayersIcon className="h-2.5 w-2.5" /> SECTION
            </button>
          </div>
          <PlanRadar telemetry={telemetry} />
          <div className="mt-2 flex items-center justify-between text-[6px] uppercase tracking-[.12em] text-white/26">
            <span>LEVEL L01 / L02</span>
            <span className="flex items-center gap-1.5">
              <span className="h-[3px] w-3 bg-[var(--brass)]/65" />
              {telemetry.section > 0.01 ? `CUT ${(telemetry.section * 100).toFixed(0)}% / ${telemetry.sectionAxis.toUpperCase()}` : "CUT OFF"}
            </span>
          </div>
          <div className="my-4 h-px bg-white/10" />
          <Heliodon telemetry={telemetry} />
          <div className="mt-4 grid grid-cols-3 gap-2 border-t border-white/10 pt-3">
            <div>
              <div className="text-[6px] uppercase tracking-[.14em] text-white/27">WIND</div>
              <div className="mt-1 text-[9px] tabular-nums text-white/67">{telemetry.weather.wind.toFixed(2)} <span className="text-[6px] text-white/30">m/s</span></div>
            </div>
            <div>
              <div className="text-[6px] uppercase tracking-[.14em] text-white/27">CLOUD</div>
              <div className="mt-1 text-[9px] tabular-nums text-white/67">{(telemetry.weather.cloud * 100).toFixed(0)}<span className="text-[6px] text-white/30">%</span></div>
            </div>
            <div>
              <div className="text-[6px] uppercase tracking-[.14em] text-white/27">CAMERA</div>
              <div className="mt-1 text-[9px] tabular-nums text-white/67">{telemetry.camera.fov.toFixed(0)}<span className="text-[6px] text-white/30">°</span></div>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5">
            <span className="flex items-center gap-1.5 text-[6px] uppercase tracking-[.13em] text-white/27">
              <SunIcon className="h-2.5 w-2.5" /> {chapter < 5 ? "SOLAR STUDY" : "BLUE-HOUR SURVEY"}
            </span>
            <button type="button" onClick={onOpenStudio} className="flex items-center gap-1 text-[6px] uppercase tracking-[.13em] text-white/38 hover:text-[var(--brass-bright)]">
              OPEN CONSOLE <ArrowUpRight className="h-2.5 w-2.5" />
            </button>
          </div>
        </div>
      </div>
      <div className="mt-2 flex items-center justify-between px-1">
        <span className="text-[6px] uppercase tracking-[.16em] text-white/25">SITE PHOTOMETRY · IES / TM-30</span>
        <span className="text-[6px] uppercase tracking-[.16em] text-white/25">ACES / 35 MM</span>
      </div>
    </aside>
  );
}
