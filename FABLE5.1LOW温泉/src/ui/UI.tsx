import { useEffect, useState } from "react";
import { useStore, FOCUS_POINTS } from "../store";
import { audio } from "../audio";

const STATE_LABEL = { sealed: ["SEALED", "封闭"], breathing: ["BREATHING", "呼吸"], bloom: ["FULL BLOOM", "全开"] } as const;

export function UI() {
  const s = useStore();
  const [fs, setFs] = useState(false);
  const [shotFlash, setShotFlash] = useState(false);

  useEffect(() => { document.documentElement.dataset.light = s.light; }, [s.light]);
  useEffect(() => { const h = () => setFs(!!document.fullscreenElement); document.addEventListener("fullscreenchange", h); return () => document.removeEventListener("fullscreenchange", h); }, []);
  useEffect(() => { audio.setMuted(s.muted); }, [s.muted]);

  // keyboard
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement) return;
      const st = useStore.getState();
      if (st.phase === "loading") return;
      switch (e.key.toLowerCase()) {
        case " ": e.preventDefault(); if (st.phase === "intro") begin(); else st.cycleArtifact(); break;
        case "n": st.toggleLight(); break;
        case "x": st.setCutaway(!st.cutaway); break;
        case "h": st.toggleUI(); break;
        case "r": st.resetCamera(); break;
        case "t": begin(); break;
        case "m": st.toggleMuted(); break;
        case "f": toggleFs(); break;
        case "p": st.setPhotoMode(!st.photoMode); break;
        case "c": st.requestShot(); break;
        case "escape": if (st.photoMode) st.setPhotoMode(false); else if (st.phase === "tour") { st.setPhase("free"); } st.setFocus(null); break;
        default: {
          const n = parseInt(e.key); if (n >= 1 && n <= FOCUS_POINTS.length && st.phase === "free") st.setFocus(FOCUS_POINTS[n - 1].id);
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const begin = () => { audio.start(); audio.resume(); useStore.getState().setAudioStarted(); useStore.getState().startTour(); };
  const skip = () => { audio.start(); audio.resume(); useStore.getState().setAudioStarted(); useStore.getState().setPhase("free"); useStore.getState().resetCamera(); };
  const toggleFs = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.(); };

  useEffect(() => { if (s.shotRequest > 0) { setShotFlash(true); const t = setTimeout(() => setShotFlash(false), 500); return () => clearTimeout(t); } }, [s.shotRequest]);

  if (s.error) return <ErrorScreen msg={s.error} />;
  if (s.phase === "loading") return <Loading progress={s.progress} />;

  const hidden = s.uiHidden || s.photoMode;
  const [lab, labCn] = STATE_LABEL[s.artifact];

  return (
    <>
      {/* ───────── Intro title ───────── */}
      {s.phase === "intro" && (
        <div className="ui">
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center fade-in" style={{ background: "linear-gradient(180deg, rgba(10,8,6,0.15), rgba(10,8,6,0.55))" }}>
            <div className="mono vignette-text opacity-70 mb-6">The Impossible Artifact · 不可能造物</div>
            <h1 className="serif vignette-text" style={{ fontSize: "clamp(44px, 7vw, 112px)", lineHeight: 0.95, letterSpacing: "-0.01em", fontWeight: 400 }}>THE AQUIFER LUNG</h1>
            <div className="serif vignette-text mt-3" style={{ fontSize: "clamp(20px, 2.4vw, 34px)", letterSpacing: "0.5em", paddingLeft: "0.5em" }}>息 泉</div>
            <div className="w-12 h-px my-8" style={{ background: "#efe4d0", opacity: 0.6 }} />
            <p className="serif vignette-text max-w-md px-6 opacity-85" style={{ fontSize: 15, lineHeight: 1.6 }}>
              A ceramic lung the size of a temple stands in the salt pan of Ashkelen. By day it seals and stores heat. By night it breathes the desert and exhales water.
            </p>
            <div className="flex gap-3 mt-10">
              <button className="btn on" style={{ padding: "12px 22px", fontSize: 11 }} onClick={begin}>Begin the Approach · 开始导览</button>
              <button className="btn" style={{ padding: "12px 18px", fontSize: 11, color: "#efe4d0", borderColor: "rgba(239,228,208,0.5)" }} onClick={skip}>Explore freely</button>
            </div>
            <div className="mono vignette-text opacity-50 mt-8">66 s cinematic · sound on · best on a desktop GPU</div>
          </div>
        </div>
      )}

      {/* ───────── Tour caption ───────── */}
      {s.phase === "tour" && (
        <div className="ui">
          <div className="absolute left-0 right-0 bottom-12 flex flex-col items-center text-center px-6">
            {s.tourStep && (
              <div key={s.tourStep} className="fade-in">
                <div className="mono vignette-text opacity-60 mb-2">{s.tourStep.split("|")[1] ?? ""}</div>
                <div className="serif vignette-text caption" style={{ fontSize: "clamp(16px, 1.6vw, 22px)" }}>{s.tourStep.split("|")[0]}</div>
              </div>
            )}
          </div>
          <button className="btn absolute right-6 bottom-6" style={{ color: "#efe4d0", borderColor: "rgba(239,228,208,0.4)" }} onClick={() => { useStore.getState().setPhase("free"); useStore.getState().resetCamera(); }}>Skip · Esc</button>
          <TopBar minimal />
        </div>
      )}

      {/* ───────── Free exploration HUD ───────── */}
      {s.phase === "free" && (
        <div className={"ui" + (hidden ? " hidden" : "")}>
          <TopBar />
          {/* left: focus points */}
          <div className="absolute left-6 top-1/2 -translate-y-1/2 w-60 hide-narrow">
            <div className="mono opacity-60 mb-3">Observation points · 观察点</div>
            <div className="flex flex-col gap-1">
              {FOCUS_POINTS.map((f, i) => (
                <button key={f.id} className={"fp" + (s.focus === f.id ? " on" : "")} onClick={() => s.setFocus(s.focus === f.id ? null : f.id)}>
                  <span className="n">0{i + 1}</span>
                  <span className="t serif">{f.name}</span>
                  <span className="c serif">{f.cn}</span>
                </button>
              ))}
            </div>
            {s.focus && (
              <div key={s.focus} className="fade-in mt-5 pl-3 border-l rule" style={{ fontSize: 13, lineHeight: 1.55, opacity: 0.85 }}>
                {FOCUS_POINTS.find((f) => f.id === s.focus)?.line}
              </div>
            )}
          </div>

          {/* right: world state */}
          <div className="absolute right-6 top-1/2 -translate-y-1/2 flex flex-col items-end gap-5 hide-narrow">
            <div className="text-right">
              <div className="mono opacity-60 mb-1">Lung state · 状态</div>
              <div className="serif" style={{ fontSize: 26, lineHeight: 1 }}>{lab}</div>
              <div className="serif opacity-60" style={{ fontSize: 13 }}>{labCn}</div>
              <div className="h-px mt-2 ml-auto breath" style={{ width: 80, background: "var(--fg)", transformOrigin: "right", animationDuration: s.artifact === "sealed" ? "9s" : "4.6s" }} />
            </div>
            <div className="flex flex-col items-end gap-2">
              <button className="btn" onClick={s.cycleArtifact}><span className="key">Space</span>{s.artifact === "sealed" ? "Wake the Lung" : s.artifact === "breathing" ? "Full bloom" : "Seal"}</button>
              <button className={"btn" + (s.light === "night" ? " on" : "")} onClick={s.toggleLight}><span className="key">N</span>{s.light === "day" ? "Scorch day" : "Breath night"}</button>
              <button className={"btn" + (s.cutaway ? " on" : "")} onClick={() => s.setCutaway(!s.cutaway)}><span className="key">X</span>Section</button>
            </div>
          </div>

          {/* bottom: controls strip */}
          <div className="absolute left-6 right-6 bottom-5 flex items-end justify-between gap-4">
            <div className="mono opacity-60 hide-narrow" style={{ lineHeight: 2 }}>
              <span className="key">Drag</span>orbit &nbsp; <span className="key">Wheel</span>zoom &nbsp; <span className="key">⇧Drag</span>pan &nbsp; <span className="key">1–6</span>points &nbsp; <span className="key">H</span>hide ui &nbsp; <span className="key">P</span>photo
            </div>
            <div className="flex gap-2 flex-wrap justify-end">
              <button className="btn" onClick={begin}><span className="key">T</span>Replay tour</button>
              <button className="btn" onClick={s.resetCamera}><span className="key">R</span>Reset</button>
              <button className="btn" onClick={() => s.setPhotoMode(true)}><span className="key">P</span>Photo</button>
              <button className="btn" onClick={s.requestShot}><span className="key">C</span>Capture</button>
              <button className={"btn" + (fs ? " on" : "")} onClick={toggleFs}><span className="key">F</span>Full</button>
              <button className={"btn" + (s.muted ? "" : " on")} onClick={s.toggleMuted}><span className="key">M</span>{s.muted ? "Muted" : "Sound"}</button>
            </div>
          </div>
        </div>
      )}

      {/* hidden-UI hint & photo mode */}
      {s.phase === "free" && hidden && (
        <div className="fixed inset-0 z-20 pointer-events-none">
          <div className="absolute bottom-4 left-1/2 -translate-x-1/2 mono opacity-50 vignette-text caption">
            {s.photoMode ? "Photo mode · C capture · Esc exit" : "H to show interface"}
          </div>
          {s.photoMode && <div className="absolute inset-6 border" style={{ borderColor: "rgba(239,228,208,0.25)" }} />}
        </div>
      )}
      {shotFlash && <div className="fixed inset-0 z-30 pointer-events-none" style={{ background: "#efe4d0", animation: "fadeIn 0.4s reverse both" }} />}
    </>
  );
}

function TopBar({ minimal = false }: { minimal?: boolean }) {
  const s = useStore();
  return (
    <div className="absolute top-5 left-6 right-6 flex items-start justify-between">
      <div className={minimal ? "vignette-text" : ""}>
        <div className="serif" style={{ fontSize: 18, letterSpacing: "0.04em" }}>THE AQUIFER LUNG <span className="opacity-60 ml-1" style={{ fontSize: 14 }}>息泉</span></div>
        <div className="mono opacity-55 mt-1">Ashkelen Pan · Ghessari condensation engine</div>
      </div>
      {!minimal && (
        <div className="flex items-center gap-3">
          <span className="mono opacity-55 hide-narrow">Quality</span>
          {(["ultra", "high", "medium"] as const).map((q) => (
            <button key={q} className={"btn" + (s.quality === q ? " on" : "")} onClick={() => s.setQuality(q)}>{q}</button>
          ))}
          <button className="btn" onClick={s.toggleUI}><span className="key">H</span>Hide</button>
        </div>
      )}
      {minimal && <div className="mono vignette-text opacity-60">{s.light === "day" ? "Scorch" : "Breath"} · {STATE_LABEL[s.artifact][0]}</div>}
    </div>
  );
}

function Loading({ progress }: { progress: number }) {
  const steps = ["Throwing stoneware", "Casting bronze", "Blowing glass", "Banking the hearth"];
  const idx = Math.min(steps.length - 1, Math.floor(progress * steps.length));
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center" style={{ background: "#efe4d0", color: "#1b1612" }}>
      <div className="mono opacity-60 mb-5">The Impossible Artifact</div>
      <div className="serif" style={{ fontSize: "clamp(34px, 5vw, 64px)", lineHeight: 1 }}>THE AQUIFER LUNG</div>
      <div className="serif mt-2 opacity-70" style={{ letterSpacing: "0.5em", paddingLeft: "0.5em" }}>息 泉</div>
      <div className="loader-ring mt-10"><i style={{ width: `${Math.max(4, progress * 100)}%` }} /></div>
      <div className="mono opacity-60 mt-4">{steps[idx]} · {Math.round(progress * 100)}%</div>
      <div className="mono opacity-40 mt-12 text-center px-6" style={{ textTransform: "none", letterSpacing: "0.05em" }}>Compiling procedural shaders — on first open this may take a few seconds on the GPU.</div>
    </div>
  );
}

export function ErrorScreen({ msg }: { msg: string }) {
  return (
    <div className="fixed inset-0 z-50 flex flex-col items-center justify-center text-center px-6" style={{ background: "#efe4d0", color: "#1b1612" }}>
      <div className="mono opacity-60 mb-4">The Lung cannot breathe here</div>
      <div className="serif" style={{ fontSize: 30 }}>WebGL 2 is required</div>
      <p className="serif mt-4 max-w-md opacity-75" style={{ fontSize: 14, lineHeight: 1.6 }}>{msg}</p>
      <p className="mono opacity-60 mt-6" style={{ textTransform: "none", letterSpacing: "0.05em" }}>Try a desktop Chrome / Edge / Firefox with hardware acceleration enabled, then reload.</p>
      <button className="btn mt-6" style={{ color: "#1b1612", borderColor: "#1b1612" }} onClick={() => location.reload()}>Reload</button>
    </div>
  );
}
