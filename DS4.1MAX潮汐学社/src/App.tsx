import { useCallback, useEffect, useRef, useState } from "react";
import { Hud } from "./components/Hud";
import { StudioDock } from "./components/StudioDock";
import { EndedCard, InfoModal, LoadingScreen } from "./components/Overlays";
import { DEFAULT_PARAMS, createExperience, type ExperienceHandle, type ExperienceParams, type FrameReport } from "./three/engine";
import { Soundscape } from "./audio/soundscape";
import { FILM_DURATION } from "./data/chapters";

export default function App() {
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<ExperienceHandle | null>(null);
  const reportRef = useRef<FrameReport | null>(null);
  const soundRef = useRef<Soundscape | null>(null);

  const query = useRef(typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams());
  const [params, setParams] = useState<ExperienceParams>(() => ({
    ...DEFAULT_PARAMS,
    quality: (query.current.get("quality") as ExperienceParams["quality"]) || "high",
    playing: !query.current.has("pause"),
    callouts: query.current.get("callouts") !== "0",
  }));
  const hideChrome = query.current.get("chrome") === "0";
  const paramsRef = useRef(params);
  paramsRef.current = params;

  const [report, setReport] = useState<FrameReport | null>(null);
  const [ready, setReady] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState({ label: "Preparing the site", value: 0.06 });
  const [audioOn, setAudioOn] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [level, setLevel] = useState(0);
  const [infoOpen, setInfoOpen] = useState(false);
  const [endedDismissed, setEndedDismissed] = useState(false);

  const patchParams = useCallback((patch: Partial<ExperienceParams>) => {
    setParams((prev) => ({ ...prev, ...patch }));
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    const handle = createExperience(host, paramsRef.current, {
      onReport: (r) => {
        if (cancelled) return;
        reportRef.current = r;
        setReport(r);
        if (soundRef.current) {
          soundRef.current.setEnvironment(paramsRef.current.wind, r.night);
        }
      },
      onReady: () => {
        if (cancelled) return;
        setReady(true);
        setProgress({ label: "Frame ready", value: 1 });
      },
      onError: (message) => {
        if (cancelled) return;
        setError(message);
      },
      onChapter: (index) => {
        if (soundRef.current) soundRef.current.setMood(index);
      },
      onEnded: () => {
        setParams((prev) => ({ ...prev, playing: false }));
        setEndedDismissed(false);
      },
      onProgress: (label, value) => {
        if (cancelled) return;
        setProgress({ label, value });
      },
    });
    engineRef.current = handle;
    (window as unknown as { __tidal?: unknown }).__tidal = handle;
    const seekTo = query.current.get("seek");
    if (seekTo) {
      const t = Number(seekTo);
      if (Number.isFinite(t)) handle.seek(Math.max(0, Math.min(FILM_DURATION - 0.02, t)));
    }
    return () => {
      cancelled = true;
      handle.dispose();
      engineRef.current = null;
    };
  }, []);

  useEffect(() => {
    engineRef.current?.setParams(params);
  }, [params]);

  useEffect(() => {
    if (!ready) return;
    const id = window.setTimeout(() => setShowLoader(false), 1350);
    return () => window.clearTimeout(id);
  }, [ready]);

  useEffect(() => {
    if (!audioOn) {
      setLevel(0);
      return;
    }
    const id = window.setInterval(() => {
      setLevel(soundRef.current?.getLevel() ?? 0);
      const current = reportRef.current;
      if (current && soundRef.current) {
        soundRef.current.setMood(current.chapter);
        soundRef.current.setEnvironment(paramsRef.current.wind, current.night);
      }
    }, 130);
    return () => window.clearInterval(id);
  }, [audioOn]);

  useEffect(() => {
    soundRef.current?.setVolume(volume);
  }, [volume]);

  useEffect(() => {
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  const seek = useCallback((time: number) => {
    const t = Math.max(0, Math.min(FILM_DURATION - 0.01, time));
    engineRef.current?.seek(t);
    setEndedDismissed(false);
    setReport((prev) => (prev ? { ...prev, time: t, ended: false } : prev));
  }, []);

  const restart = useCallback(() => {
    engineRef.current?.seek(0);
    setParams((prev) => ({ ...prev, playing: true, cameraMode: "cinematic" }));
    setEndedDismissed(false);
    setReport((prev) => (prev ? { ...prev, time: 0, ended: false, playing: true } : prev));
  }, []);

  const toggleSound = useCallback(async () => {
    try {
      if (!soundRef.current) {
        const sound = new Soundscape();
        soundRef.current = sound;
        await sound.start();
        sound.setVolume(volume);
        sound.setMood(reportRef.current?.chapter ?? 0);
        setAudioOn(true);
        return;
      }
      if (audioOn) {
        await soundRef.current.suspend();
        setAudioOn(false);
      } else {
        await soundRef.current.resume();
        setAudioOn(true);
      }
    } catch (err) {
      console.warn("Soundscape unavailable", err);
      setAudioOn(false);
    }
  }, [audioOn, volume]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const el = document.activeElement as HTMLElement | null;
      const tag = el?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const k = e.key.toLowerCase();
      if (k === " " || e.code === "Space") {
        e.preventDefault();
        patchParams({ playing: !paramsRef.current.playing });
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        seek((reportRef.current?.time ?? 0) + 5);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        seek((reportRef.current?.time ?? 0) - 5);
      } else if (k === "m") {
        void toggleSound();
      } else if (k === "c") {
        patchParams({ cameraMode: "cinematic" });
      } else if (k === "i") {
        setInfoOpen((v) => !v);
      } else if (k === "f") {
        patchParams({ cameraMode: paramsRef.current.cameraMode === "cinematic" ? "walk" : "cinematic" });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [patchParams, seek, toggleSound]);

  const openExplore = useCallback(() => {
    const mode = window.innerWidth < 768 ? "walk" : "orbit";
    patchParams({ cameraMode: mode, playing: false });
  }, [patchParams]);

  return (
    <main className="relative h-[100dvh] w-full overflow-hidden bg-[#0a0f0d] text-[#f2efe5]">
      <div ref={hostRef} className="absolute inset-0 z-0 cursor-crosshair bg-[linear-gradient(180deg,#708997_0%,#a7b3ac_55%,#33433f_100%)]" />
      <div className="pointer-events-none absolute inset-0 z-[1] vignette-ui" />
      <div className="grain pointer-events-none absolute inset-0 z-[2]" />
      <div className="pointer-events-none absolute inset-0 z-[3] opacity-[0.035] [background-image:linear-gradient(rgba(242,239,229,0.9)_1px,transparent_1px)] [background-size:100%_4px] mix-blend-overlay" />
      <div className="pointer-events-none absolute inset-0 z-[4] flex items-center justify-center">
        {!ready && !error && (
          <div className="mono text-[8px] tracking-[0.3em] text-white/20">INITIALISING REALTIME SCENE</div>
        )}
      </div>

      {!hideChrome && <Hud
        report={report}
        params={params}
        audioOn={audioOn}
        level={level}
        onParams={patchParams}
        onSeek={seek}
        onToggleSound={() => void toggleSound()}
        onOpenInfo={() => setInfoOpen(true)}
      />}

      {!hideChrome && <StudioDock
        params={params}
        report={report}
        audioOn={audioOn}
        level={level}
        volume={volume}
        onVolume={setVolume}
        onParams={patchParams}
        onSeek={seek}
        onToggleSound={() => void toggleSound()}
        onRestart={restart}
      />}

      {!hideChrome && report?.ended && !endedDismissed && ready && (
        <EndedCard
          onReplay={restart}
          onExplore={() => {
            setEndedDismissed(true);
            openExplore();
          }}
          onDismiss={() => setEndedDismissed(true)}
        />
      )}

      {!hideChrome && <InfoModal
        open={infoOpen}
        onClose={() => setInfoOpen(false)}
        onRestart={restart}
        onExplore={openExplore}
      />}

      {showLoader && <LoadingScreen ready={ready} progress={progress} error={error} />}
    </main>
  );
}
