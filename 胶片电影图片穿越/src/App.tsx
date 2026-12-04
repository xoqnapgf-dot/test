import { useState } from "react";
import Timeline from "./components/Timeline";
import LayerPanel from "./components/LayerPanel";
import ExportPanel from "./components/ExportPanel";
import { useZoomLoop } from "./hooks/useZoomLoop";

const WORLD_LEGEND = [
  { world: "Snowy Mountains", object: "Pocket Watch", note: "swinging on its chain · a 1950s man walks in" },
  { world: "Sea Cliffs", object: "Box Camera Lens", note: "a whale swims across the sky" },
  { world: "Desert Dunes", object: "Magnifying Glass", note: "long dusk shadows" },
  { world: "Misty Lake", object: "Hand Mirror", note: "back to the mountains" },
];

export default function App() {
  const {
    canvasRef,
    ready,
    loadProgress,
    playing,
    progress,
    currentStageIndex,
    stages,
    toggles,
    setToggle,
    volume,
    setVolume,
    togglePlay,
    scrub,
    commitScrub,
    exportLoop,
    exportState,
  } = useZoomLoop();

  const [notesOpen, setNotesOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#0b0806] text-amber-50">
      <FilmStrip />

      <header className="mx-auto max-w-6xl px-4 pb-2 pt-8 text-center">
        <p className="font-mono text-[11px] uppercase tracking-[0.35em] text-amber-400/70">
          An After Effects&ndash;style collage loop
        </p>
        <h1 className="mt-2 font-serif text-4xl font-bold tracking-tight text-amber-50 sm:text-5xl">
          Infinite Zoom <span className="text-amber-400">·</span> Through Vintage Glass
        </h1>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-amber-200/55">
          A seamless 20-second flight through four black-and-white halftone cutout portals &mdash; a
          pocket watch, a box camera lens, a magnifying glass, a hand mirror &mdash; each opening onto
          the next faded travel-photo landscape. Built as a live canvas engine, not a pre-rendered clip.
        </p>
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-4 px-4 pb-10 lg:grid-cols-[1fr_300px]">
        <section className="flex flex-col gap-3">
          <div className="relative overflow-hidden rounded-xl border-[6px] border-[#2a1f16] bg-black shadow-[0_0_0_1px_rgba(0,0,0,0.6),0_30px_60px_-20px_rgba(0,0,0,0.8)]">
            <div className="aspect-video w-full">
              <canvas ref={canvasRef} className="h-full w-full" />
            </div>

            {!ready && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/90">
                <div className="h-10 w-10 animate-spin rounded-full border-2 border-amber-400/30 border-t-amber-400" />
                <p className="font-mono text-xs uppercase tracking-widest text-amber-200/70">
                  Loading collage assets&hellip; {Math.round(loadProgress * 100)}%
                </p>
              </div>
            )}

            {ready && (
              <button
                onClick={togglePlay}
                aria-label={playing ? "Pause" : "Play"}
                className="group absolute inset-0 flex items-center justify-center bg-black/0 transition-colors hover:bg-black/20"
              >
                {!playing && (
                  <span className="flex h-16 w-16 items-center justify-center rounded-full border border-amber-300/70 bg-black/50 text-amber-200 opacity-90 backdrop-blur-sm transition-transform group-hover:scale-105">
                    <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7 fill-current">
                      <path d="M8 5v14l11-7z" />
                    </svg>
                  </span>
                )}
              </button>
            )}

            <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5 rounded bg-black/50 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-amber-200/80 backdrop-blur-sm">
              <span className={`h-1.5 w-1.5 rounded-full ${playing ? "animate-pulse bg-red-500" : "bg-stone-500"}`} />
              {playing ? "Playing" : "Paused"} · 1920×1080 · 30fps
            </div>
            <div className="pointer-events-none absolute right-3 top-3 rounded bg-black/50 px-2 py-1 font-mono text-[10px] uppercase tracking-widest text-amber-200/80 backdrop-blur-sm">
              {stages[currentStageIndex]?.label}
            </div>
          </div>

          <Timeline
            stages={stages}
            progress={progress}
            currentStageIndex={currentStageIndex}
            onScrub={scrub}
            onCommit={commitScrub}
          />

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-amber-900/50 bg-[#1a1410] px-4 py-3">
            <button
              onClick={togglePlay}
              className="rounded border border-amber-500/60 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-amber-200 hover:bg-amber-500/20"
            >
              {playing ? "Pause" : "Play"}
            </button>
            <p className="font-mono text-[11px] text-amber-200/50">
              {(progress * 20).toFixed(1)}s / 20.0s &middot; bar {currentStageIndex + 1} / 8
            </p>
          </div>

          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {WORLD_LEGEND.map((w) => (
              <div key={w.world} className="rounded-md border border-amber-900/40 bg-[#160f0a] p-2.5">
                <p className="text-[12px] font-semibold text-amber-100">{w.world}</p>
                <p className="text-[11px] text-amber-400/80">through the {w.object}</p>
                <p className="mt-1 text-[10px] leading-snug text-amber-200/40">{w.note}</p>
              </div>
            ))}
          </div>
        </section>

        <aside className="flex flex-col gap-4">
          <LayerPanel toggles={toggles} setToggle={setToggle} volume={volume} setVolume={setVolume} />
          <ExportPanel exportState={exportState} onExport={exportLoop} />
        </aside>
      </main>

      <section className="mx-auto max-w-6xl px-4 pb-16">
        <button
          onClick={() => setNotesOpen((v) => !v)}
          className="w-full rounded-md border border-amber-900/50 bg-[#1a1410] px-4 py-3 text-left text-xs font-semibold uppercase tracking-widest text-amber-200/80 hover:bg-amber-950/40"
        >
          {notesOpen ? "▾" : "▸"} How this loop is actually built (process notes &amp; honest substitutions)
        </button>
        {notesOpen && (
          <div className="mt-2 space-y-3 rounded-md border border-amber-900/40 bg-[#140d09] p-5 text-[12px] leading-relaxed text-amber-200/70">
            <p>
              <strong className="text-amber-100">Tooling reality check:</strong> this build does not have
              access to Magnific MCP, Seedream, GPT transparent-cutout generation, Kling 2.5, or Lyria 3 &mdash;
              those services aren't part of this environment's toolset. Everything below was produced with
              general-purpose AI image generation plus a hand-built web engine, and every substitution is
              listed honestly rather than silently faked.
            </p>
            <ul className="list-disc space-y-1.5 pl-5">
              <li>
                <strong className="text-amber-100">Art:</strong> 4 vintage collage landscapes and 6 black-and-white
                halftone paper-cutout sheets (pocket watch, camera lens, magnifying glass, hand mirror, a
                5-item extras sheet, and a man/whale sheet) were generated as the 10 source images, each
                designed with its own white torn-paper border baked in &mdash; so no chroma-key or alpha
                extraction step was needed for compositing.
              </li>
              <li>
                <strong className="text-amber-100">Depth / parallax:</strong> there is no depth-map model in
                this toolchain, so instead of true depth-based layers, each landscape is split into 3
                feathered horizontal bands (far / mid / near) from the same photo and scaled at different
                rates (Z = 0.45 / 0.8 / 1.22, matching the requested exponent range) to fake depth parallax.
              </li>
              <li>
                <strong className="text-amber-100">The zoom:</strong> every portal (watch glass, lens, loupe,
                mirror) scales from a fixed screen-space anchor with <code>scale(t) = scale₀·(scaleₑ/scale₀)^t</code>
                &mdash; linear time, exponential scale &mdash; which is exactly the "constant-speed, duration
                proportional to log(zoom)" behaviour, verified by scrubbing the timeline above frame by frame.
              </li>
              <li>
                <strong className="text-amber-100">Man &amp; whale:</strong> generated as halftone cutouts (to
                match the collage aesthetic) rather than photoreal green-screen renders, since there's no Kling
                access here; they're animated procedurally (walk/swim drift, bob, stepped motion) rather than
                true AI-generated motion frames.
              </li>
              <li>
                <strong className="text-amber-100">Motion rate:</strong> all cutout layers (objects, extras,
                man, whale) sample their animation clock at 15fps and hold for two frames ("on twos"), while
                the camera/background move at full 30fps, exactly as specified.
              </li>
              <li>
                <strong className="text-amber-100">Music:</strong> no Lyria access, so the score is synthesized
                directly with the Web Audio API &mdash; a sample-accurate look-ahead scheduler plays a 96&nbsp;BPM,
                8-bar (20.000s) music-box waltz (Am–F–C–G–Am–F–Dm–E) that resolves back into itself on loop.
              </li>
              <li>
                <strong className="text-amber-100">Delivery:</strong> this is a real interactive web app (not a
                static mock), and the "Render &amp; Download" panel uses <code>canvas.captureStream()</code> +{" "}
                <code>MediaRecorder</code> to actually encode one loop with audio, in-browser, under 30&nbsp;MB.
              </li>
            </ul>
          </div>
        )}
      </section>

      <footer className="border-t border-amber-900/40 py-6 text-center font-mono text-[10px] uppercase tracking-widest text-amber-200/30">
        Infinite Zoom — vintage collage loop · built with React + Canvas2D + Web Audio
      </footer>
    </div>
  );
}

function FilmStrip() {
  return (
    <div
      aria-hidden
      className="h-3 w-full bg-[#120c08]"
      style={{
        backgroundImage:
          "repeating-linear-gradient(90deg, #000 0px, #000 8px, transparent 8px, transparent 20px)",
        backgroundPosition: "center",
      }}
    />
  );
}
