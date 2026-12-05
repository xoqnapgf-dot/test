import { useEffect } from "react";
import { ArrowUpRight, CloseIcon, InfoIcon, PlayIcon, SoundIcon } from "./icons";
import { CHAPTERS, FILM_DURATION, formatTime } from "../data/chapters";

export function LoadingScreen({
  ready,
  progress,
  error,
}: {
  ready: boolean;
  progress: { label: string; value: number };
  error: string | null;
}) {
  const pct = Math.round(Math.min(100, progress.value * 100));
  return (
    <div
      className={`fixed inset-0 z-[70] flex flex-col overflow-hidden bg-[#0a0f0d] transition-opacity duration-[1100ms] ${
        ready ? "pointer-events-none opacity-0" : "opacity-100"
      }`}
      aria-hidden={ready}
    >
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_70%_at_72%_28%,rgba(94,118,101,0.16),transparent_60%),radial-gradient(70%_60%_at_18%_88%,rgba(180,116,72,0.1),transparent_65%)]" />
      <div className="pointer-events-none absolute inset-0 opacity-[0.055] [background-image:linear-gradient(rgba(242,239,229,1)_1px,transparent_1px),linear-gradient(90deg,rgba(242,239,229,1)_1px,transparent_1px)] [background-size:72px_72px]" />
      <div className="relative flex items-center justify-between border-b border-white/10 px-5 py-5 md:px-8">
        <div className="flex items-center gap-3">
          <svg viewBox="0 0 34 34" className="h-7 w-7 text-white/80">
            <circle cx="17" cy="17" r="15.2" fill="none" stroke="currentColor" strokeWidth="0.7" opacity="0.6" />
            <path d="M17 5.5v10.2L25 21" fill="none" stroke="currentColor" strokeWidth="0.9" />
            <circle cx="17" cy="17" r="1.5" fill="currentColor" />
          </svg>
          <div>
            <div className="text-[10px] tracking-[0.32em] text-white/85">ATELIER VELA</div>
            <div className="mt-1 text-[7px] tracking-[0.22em] text-white/30 mono">ARCHITECTURE / REAL-TIME</div>
          </div>
        </div>
        <div className="text-right">
          <div className="tracking-[0.22em] text-white/35 mono text-[7.5px]">REALTIME ARCHVIZ</div>
          <div className="mt-1 text-[7.5px] tracking-[0.18em] text-[#d8a67b]/70 mono">FILM 01 / 2026</div>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col justify-center px-5 md:px-[8vw]">
        <div className="max-w-[660px]">
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-[#e08a4d]" />
            <span className="text-[8px] tracking-[0.3em] text-white/45 mono">A COASTAL RESEARCH PAVILION · SANYA, HAINAN</span>
          </div>
          <h1 className="mt-5 font-display text-[clamp(64px,9.5vw,128px)] leading-[0.8] tracking-[-0.03em] text-[#f3eee2]">
            Tidal
            <br />
            <span className="italic text-[#d8c3a6]">Institute</span>
          </h1>
          <div className="mt-5 flex items-center gap-5">
            <span className="text-[15px] tracking-[0.55em] text-[#eae3d4]/88">潮汐学社</span>
            <span className="h-px w-20 bg-white/22" />
            <span className="text-[8px] tracking-[0.22em] text-white/38 mono">18°09′N · 109°34′E</span>
          </div>
        </div>

        <div className="mt-12 max-w-[480px] md:mt-16">
          <div className="flex items-end justify-between">
            <span className="text-[8px] tracking-[0.22em] text-white/45 mono">
              {error ? "RENDERER OFFLINE" : ready ? "FRAME READY" : progress.label.toUpperCase()}
            </span>
            <span className="text-[9px] tracking-[0.1em] text-[#e6bf98] mono">{error ? "ERR" : `${String(pct).padStart(3, "0")}%`}</span>
          </div>
          <div className="relative mt-2 h-px w-full overflow-hidden bg-white/15">
            <div
              className="absolute inset-y-0 left-0 bg-[#e0a06c] transition-[width] duration-500"
              style={{ width: `${error ? 100 : pct}%` }}
            />
            {!ready && !error && <div className="loading-sweep absolute inset-y-0 w-24 bg-gradient-to-r from-transparent via-white/50 to-transparent" />}
          </div>
          <div className="mt-3 flex items-center justify-between text-[7px] tracking-[0.16em] text-white/25 mono">
            <span>PROCEDURAL GEOMETRY / PBR MATERIALS</span>
            <span>{error ? "WEBGL2 UNAVAILABLE" : "PREPARING FILM"}</span>
          </div>
          {error && (
            <div className="mt-5 border border-[#e08a4d]/40 bg-[#e08a4d]/5 p-3">
              <div className="text-[8px] tracking-[0.18em] text-[#efbd98] mono">FRAME COULD NOT START</div>
              <p className="mt-2 text-[10px] leading-relaxed text-white/55">
                {error} WebGL2 and hardware acceleration are required for this real-time film. Please use a current
                browser and reload the page.
              </p>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 border border-white/25 px-3 py-1.5 text-[8px] tracking-[0.18em] text-white/75 mono hover:border-[#e08a4d]"
              >
                RELOAD THE FRAME
              </button>
            </div>
          )}
        </div>

        <div className="pointer-events-none absolute bottom-[2vh] right-0 hidden w-[40%] max-w-[520px] pr-8 lg:block">
          <svg viewBox="0 0 420 250" className="w-full opacity-50">
            <defs>
              <linearGradient id="ldg" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#f0e6d5" stopOpacity="0.6" />
                <stop offset="1" stopColor="#f0e6d5" stopOpacity="0.05" />
              </linearGradient>
            </defs>
            <path d="M18 194h384M18 205h384" stroke="url(#ldg)" strokeWidth="0.7" />
            <path d="M46 192V152h282v40M58 152v-52M316 152v-52" fill="none" stroke="rgba(240,230,213,0.4)" strokeWidth="0.7" />
            <path d="M36 100 Q210 44 334 100 M36 100h298" fill="none" stroke="rgba(240,230,213,0.55)" strokeWidth="0.9" />
            {Array.from({ length: 13 }).map((_, i) => (
              <path key={i} d={`M${52 + i * 24} ${98 - Math.sin((i / 12) * Math.PI) * 14} L${52 + i * 24} 148`} stroke="rgba(240,230,213,0.18)" strokeWidth="0.5" />
            ))}
            <path d="M40 194h300l10 8H30Z" fill="rgba(240,230,213,0.08)" stroke="rgba(240,230,213,0.35)" strokeWidth="0.5" />
            <path d="M76 196h230M76 202h230" stroke="rgba(240,230,213,0.3)" strokeWidth="0.5" />
            {[0, 1, 2, 3, 4].map((i) => (
              <path key={i} d={`M${80 + i * 42} 194 v-3`} stroke="rgba(240,230,213,0.4)" strokeWidth="0.5" />
            ))}
            <path d="M176 152v-52M176 126h124" stroke="rgba(240,230,213,0.22)" strokeWidth="0.4" strokeDasharray="3 3" />
            <text x="184" y="128" fontSize="6.5" fill="rgba(240,230,213,0.5)" fontFamily="monospace" letterSpacing="1">24.0 M CLEAR SPAN</text>
            <text x="18" y="224" fontSize="6.5" fill="rgba(240,230,213,0.38)" fontFamily="monospace" letterSpacing="1">WEST ELEVATION / SCALE 1:200</text>
            <text x="332" y="224" fontSize="6.5" fill="rgba(240,230,213,0.38)" fontFamily="monospace" letterSpacing="1">A.V. 2026</text>
          </svg>
        </div>
      </div>

      <div className="relative flex items-center justify-between border-t border-white/10 px-5 py-5 text-[7px] tracking-[0.16em] text-white/25 mono md:px-8">
        <span className="flex items-center gap-2">
          <SoundIcon className="h-3 w-3" /> GENERATIVE SOUNDSCAPE · ENABLE AFTER LOAD
        </span>
        <span className="hidden sm:block">MULTI-FILE REACT + THREE.JS · ALL ASSETS LOCAL</span>
        <span>{formatTime(0)} / {formatTime(FILM_DURATION)}</span>
      </div>
    </div>
  );
}

export function InfoModal({
  open,
  onClose,
  onRestart,
  onExplore,
}: {
  open: boolean;
  onClose: () => void;
  onRestart: () => void;
  onExplore: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px]" onClick={onClose} />
      <aside className="animate-rise absolute inset-y-0 right-0 w-full max-w-[470px] overflow-y-auto border-l border-white/15 bg-[#0c1210]/97 thin-scroll">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/12 bg-[#0c1210]/95 px-5 py-4 backdrop-blur-xl md:px-6">
          <div className="flex items-center gap-2.5">
            <InfoIcon className="h-4 w-4 text-[#e3ae7e]" />
            <span className="text-[8px] tracking-[0.24em] text-white/55 mono">THE BRIEF / 项目说明</span>
          </div>
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-white/55 transition hover:border-[#e08a4d]/60 hover:text-white"
            aria-label="Close project notes"
          >
            <CloseIcon className="h-4 w-4" />
          </button>
        </div>

        <div className="px-5 py-6 md:px-6">
          <div className="text-[7.5px] tracking-[0.22em] text-white/30 mono">ATELIER VELA · FILM 01</div>
          <h2 className="mt-3 font-display text-[48px] leading-[0.9] tracking-[-0.025em] text-[#f1ecdf]">
            A pavilion that
            <br />
            keeps time with
            <br />
            <span className="italic text-[#efdcc1]">the tide.</span>
          </h2>
          <p className="mt-4 text-[11px] leading-[1.8] text-white/55">
            The Tidal Institute is a research pavilion set where the coastline dissolves. A
            board-formed concrete pier holds a long, quiet room; above it, a timber diagrid lifts
            at the edges like a sail taking wind. The project is imagined rather than built — an
            architectural study of threshold, salt air and changing light.
          </p>
          <p className="mt-2 text-[10px] leading-[1.8] text-white/35">
            潮汐学社坐落于海陆交界的潮线上。清水混凝土基座托起一个安静的长厅，胶合木格栅屋面在檐口轻轻抬升，如同一张迎风的帆。这是一个概念项目，研究建筑与潮汐、海盐与天光之间的关系。
          </p>

          <div className="mt-7 grid grid-cols-2 gap-x-5 gap-y-3 border-y border-white/12 py-4">
            {[
              ["CLIENT", "Tidal Research Trust"],
              ["PROGRAM", "Marine research / public"],
              ["SITE", "Sanya · Hainan · China"],
              ["COORDINATES", "18°09′N 109°34′E"],
              ["GFA", "4,820 m²"],
              ["PAVILION FOOTPRINT", "58 × 38 m"],
              ["STRUCTURE", "Concrete core + steel frame"],
              ["ROOF", "GL28h timber diagrid"],
              ["ENVELOPE", "Unitised low-iron glazing"],
              ["STATUS", "Concept · 2027"],
            ].map(([k, v]) => (
              <div key={k}>
                <div className="text-[6.5px] tracking-[0.16em] text-white/28 mono">{k}</div>
                <div className="mt-1 text-[9px] leading-snug text-white/65">{v}</div>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <div className="text-[8px] tracking-[0.22em] text-white/40 mono">THE FILM / 六章</div>
            <div className="mt-3">
              {CHAPTERS.map((c) => (
                <div key={c.id} className="flex items-start gap-3 border-b border-white/8 py-2.5">
                  <span className="w-4 pt-1 text-[7.5px] text-[#dcb18a]/75 mono">{c.index}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-[18px] leading-none text-white/82">{c.title}</span>
                      <span className="text-[7px] text-white/28 mono">{formatTime(c.start)} — {formatTime(c.end)}</span>
                    </div>
                    <div className="mt-1 text-[8px] leading-relaxed text-white/32">{c.titleZh} · {c.captionZh}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 border border-white/12 p-4">
            <div className="text-[8px] tracking-[0.2em] text-white/45 mono">METHOD / 制作说明</div>
            <p className="mt-2 text-[9px] leading-[1.8] text-white/42">
              The entire scene is generated in the browser from code: timber members are swept
              from measured splines, glazing follows a 2.4 m unitised module, and the landscape is
              a displaced mesh with instanced wind-driven planting. Surfaces use procedurally
              drawn board-form concrete, travertine, oak and oxidised-steel maps with roughness,
              normal and clear-coat responses. Lighting is a physical sun study (18.25° N) with
              ACES tone mapping, real planar water reflections, soft shadows and a restrained
              bloom/grain pipeline. The score is synthesised with WebAudio. No CDN, no external
              assets and no network calls are required at runtime.
            </p>
            <p className="mt-2 text-[8px] leading-relaxed text-white/25">
              This is a concept visualisation by Atelier Vela. Sound has been data-checked but was
              not auditioned on a physical monitoring system during production.
            </p>
          </div>

          <div className="mt-5">
            <div className="text-[8px] tracking-[0.2em] text-white/40 mono">CONTROLS / 操作</div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                ["SPACE", "Play / pause"],
                ["← →", "Seek ±5 s"],
                ["M", "Toggle sound"],
                ["C", "Cinematic camera"],
                ["WASD", "Free flight"],
                ["DRAG", "Look / orbit"],
                ["Q E", "Descend / ascend"],
                ["SHIFT", "Accelerate"],
              ].map(([k, v]) => (
                <div key={k} className="flex items-center gap-2 border border-white/8 px-2 py-1.5">
                  <span className="min-w-[38px] border border-white/12 px-1 py-0.5 text-center text-[7px] text-white/55 mono">{k}</span>
                  <span className="text-[8px] text-white/32">{v}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-2">
            <button
              onClick={() => {
                onRestart();
                onClose();
              }}
              className="flex items-center gap-2 bg-[#efe7d8] px-3.5 py-2.5 text-[8px] tracking-[0.16em] text-[#141a16] mono transition hover:bg-white"
            >
              <PlayIcon className="h-3 w-3" /> REPLAY THE FILM
            </button>
            <button
              onClick={() => {
                onExplore();
                onClose();
              }}
              className="flex items-center gap-2 border border-white/20 px-3.5 py-2.5 text-[8px] tracking-[0.16em] text-white/65 mono transition hover:border-[#e08a4d]/60 hover:text-white"
            >
              ENTER FREE FLIGHT <ArrowUpRight className="h-3 w-3" />
            </button>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-[7px] tracking-[0.15em] text-white/22 mono">
            <span>© ATELIER VELA 2026</span>
            <span>REALTIME / WEBGL2</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

export function EndedCard({
  onReplay,
  onExplore,
  onDismiss,
}: {
  onReplay: () => void;
  onExplore: () => void;
  onDismiss: () => void;
}) {
  return (
    <div className="animate-rise absolute bottom-[202px] left-1/2 z-30 w-[min(92vw,430px)] -translate-x-1/2 border border-white/15 bg-[#0b1210]/85 px-4 py-3.5 backdrop-blur-xl md:bottom-[218px]">
      <div className="flex items-center justify-between">
        <span className="flex items-center gap-2 text-[7.5px] tracking-[0.22em] text-[#e6bd93] mono">
          <span className="h-1.5 w-1.5 rounded-full bg-[#e08a4d]" /> FILM COMPLETE / 01:48
        </span>
        <button onClick={onDismiss} className="text-white/35 transition hover:text-white" aria-label="Dismiss">
          <CloseIcon className="h-3.5 w-3.5" />
        </button>
      </div>
      <div className="mt-2 font-display text-[23px] leading-none text-[#f1ebdf]">
        The pavilion remains; the tide returns.
      </div>
      <div className="mt-3 flex gap-2">
        <button
          onClick={onReplay}
          className="flex flex-1 items-center justify-center gap-2 bg-[#efe7d8] py-2 text-[8px] tracking-[0.16em] text-[#141a16] mono hover:bg-white"
        >
          <PlayIcon className="h-3 w-3" /> REPLAY
        </button>
        <button
          onClick={onExplore}
          className="flex flex-1 items-center justify-center gap-2 border border-white/18 py-2 text-[8px] tracking-[0.16em] text-white/65 mono hover:border-[#e08a4d]/60 hover:text-white"
        >
          EXPLORE <ArrowUpRight className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
