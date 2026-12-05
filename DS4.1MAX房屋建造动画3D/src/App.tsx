import { useCallback, useEffect, useRef, useState } from "react";
import { ArchitectureFilm, type FilmTelemetry, type SectionAxis } from "./three/film";
import type { WeatherState } from "./three/environment";
import { Soundscape } from "./audio/soundscape";
import { CalloutLayer, EndCard, ErrorScreen, FilmCaption, HeroTitle, LoadingVeil, TopBar, type InfoSection } from "./components/Chrome";
import { ControlDock } from "./components/ControlDock";
import { InfoOverlay } from "./components/InfoOverlay";
import { Instruments } from "./components/Instruments";
import { StudioPanel } from "./components/StudioPanel";
import { cn } from "./utils/cn";

const DEFAULT_TELEMETRY: FilmTelemetry = {
  storyTime: 70,
  duration: 118,
  chapterIndex: 5,
  playing: true,
  hours: 18.32,
  manualTime: false,
  mode: "cinematic",
  section: 0,
  sectionAxis: "x",
  explosion: 0,
  callouts: [],
  sun: { altitude: -4.8, azimuth: 290, kelvin: 5418, lux: 0.4, daylight: 0, night: 0.73 },
  camera: { x: -15.8, y: 1.7, z: 23, targetX: 1.5, targetZ: 7.5, heading: 0.8, fov: 42, planX: 0.33, planY: 0.6 },
  fps: 60,
  quality: 0.9,
  sectionManual: false,
  weather: { cloud: 0.33, fog: 0.22, wind: 0.42 },
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const filmRef = useRef<ArchitectureFilm | null>(null);
  const soundRef = useRef<Soundscape | null>(null);
  const [telemetry, setTelemetry] = useState<FilmTelemetry | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [studioOpen, setStudioOpen] = useState(false);
  const [infoSection, setInfoSection] = useState<InfoSection>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [soundReady, setSoundReady] = useState(false);
  const [exposure, setExposure] = useState(1.0);
  const [quality, setQuality] = useState(0.9);
  const [ended, setEnded] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    soundRef.current = new Soundscape();
    return () => {
      soundRef.current?.dispose();
      soundRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!canvasRef.current) return;
    let film: ArchitectureFilm | null = null;
    const fallbackTimer = window.setTimeout(() => setReady(true), 9000);
    try {
      film = new ArchitectureFilm(canvasRef.current, {
        onTelemetry: (next) => {
          setTelemetry(next);
          setEnded(!next.playing && next.storyTime >= next.duration - 0.05);
        },
        onReady: () => setReady(true),
        onError: (err) => {
          setError(err.message || "The real-time renderer could not be initialised.");
          setReady(true);
        },
        onEnded: () => setEnded(true),
        onModeChange: () => setEnded((currentEnded) => currentEnded),
      });
      filmRef.current = film;
      (window as unknown as { __tidelineFilm?: ArchitectureFilm }).__tidelineFilm = film;
    } catch (err) {
      setError(err instanceof Error ? err.message : "WebGL is unavailable in this environment.");
      setReady(true);
    }
    return () => {
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(fallbackTimer);
      film?.dispose();
      filmRef.current = null;
      const debugWindow = window as unknown as { __tidelineFilm?: ArchitectureFilm };
      delete debugWindow.__tidelineFilm;
    };
  }, []);

  useEffect(() => {
    if (!telemetry || !soundRef.current) return;
    soundRef.current.update(
      telemetry.storyTime,
      telemetry.chapterIndex,
      telemetry.weather.wind,
      telemetry.sun.altitude,
      telemetry.playing,
    );
  }, [telemetry?.storyTime, telemetry?.chapterIndex, telemetry?.weather.wind, telemetry?.sun.altitude, telemetry?.playing]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLInputElement || target instanceof HTMLTextAreaElement || target instanceof HTMLSelectElement) return;
      if (event.code === "Escape") {
        if (infoSection) setInfoSection(null);
        else if (studioOpen) setStudioOpen(false);
        return;
      }
      if (event.code === "Space" && !infoSection && !studioOpen) {
        event.preventDefault();
        filmRef.current?.toggle();
        setEnded(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [infoSection, studioOpen]);

  const handleToggleSound = async () => {
    const sound = soundRef.current;
    if (!sound) return;
    if (soundEnabled) {
      sound.disable();
      setSoundEnabled(false);
      showToast("声音已关闭 / SOUNDSCAPE MUTED");
      return;
    }
    try {
      const enabled = await sound.enable();
      if (!enabled) throw new Error("Audio context is not available.");
      setSoundEnabled(true);
      setSoundReady(true);
      showToast("实时配乐已开启 · 原创程序化音景 / GENERATIVE SCORE ON");
    } catch {
      showToast("此浏览器无法启动音频上下文 / AUDIO CONTEXT UNAVAILABLE");
    }
  };

  const handleFullscreen = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      showToast("浏览器未允许全屏 / FULLSCREEN NOT PERMITTED");
    }
  };

  const handleTogglePlay = () => {
    filmRef.current?.toggle();
    setEnded(false);
  };

  const handleSeek = (time: number) => {
    filmRef.current?.seek(time);
    setEnded(false);
  };

  const handlePlayChapter = (index: number) => {
    filmRef.current?.playChapter(index);
    setInfoSection(null);
    setEnded(false);
  };

  const handlePlayFromStart = () => {
    filmRef.current?.playFromStart();
    setInfoSection(null);
    setStudioOpen(false);
    setEnded(false);
  };

  const handleOpenInfo = (section: Exclude<InfoSection, null>) => {
    setInfoSection(section);
    setStudioOpen(false);
  };

  const handleSectionAxis = (axis: SectionAxis) => {
    filmRef.current?.setSectionAxis(axis);
  };

  const handleWeatherPreset = (weather: WeatherState) => {
    filmRef.current?.setWeather(weather);
  };

  const handleExposure = (next: number) => {
    setExposure(next);
    filmRef.current?.setExposure(next);
  };

  const handleQuality = (next: number) => {
    setQuality(next);
    filmRef.current?.setQuality(next);
  };

  const handleReset = useCallback(() => {
    const film = filmRef.current;
    if (!film) return;
    film.resetView();
    film.releaseTimeOfDay();
    film.releaseSection();
    film.releaseExplosion();
    film.setAutoWeather(true);
    film.setExposure(1);
    setExposure(1);
    film.setQuality(0.9);
    setQuality(0.9);
    showToast("视图与参数已复位 / AUTO PRESENTATION RESTORED");
  }, [showToast]);

  if (error) return <ErrorScreen message={error} />;

  const currentChapter = telemetry?.chapterIndex ?? 5;
  const showCallouts = !studioOpen && !infoSection && !ended;

  return (
    <div className="relative h-[100dvh] min-h-[560px] w-full overflow-hidden bg-[#07100f] text-[var(--paper)]">
      <canvas ref={canvasRef} className={cn("film-canvas", ready && "is-ready")} aria-label="Real-time architectural film of the Tideline cultural pavilion" />
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[210px] ui-scrim-top" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-[240px] ui-scrim-bottom" />
      <div className="pointer-events-none absolute inset-0 z-10 shadow-[inset_0_0_140px_rgba(1,8,7,.34)]" />
      <div className="grain-overlay" />

      <TopBar
        soundEnabled={soundEnabled}
        soundReady={soundReady}
        onToggleSound={handleToggleSound}
        onOpenInfo={handleOpenInfo}
        onFullscreen={handleFullscreen}
        onOpenStudio={() => setStudioOpen((open) => !open)}
      />
      <HeroTitle telemetry={telemetry} onOpenInfo={handleOpenInfo} />
      <FilmCaption current={currentChapter} playing={telemetry?.playing ?? true} onOpenChapters={() => setInfoSection("film")} />
      <CalloutLayer callouts={telemetry?.callouts ?? []} hidden={!showCallouts} />
      {!studioOpen && <Instruments telemetry={telemetry} onOpenStudio={() => setStudioOpen(true)} />}

      {telemetry && (
        <div className="pointer-events-none absolute right-4 top-[90px] z-30 border border-white/12 bg-[#07100f]/48 px-2 py-1.5 backdrop-blur-md xl:hidden">
          <div className="flex items-center gap-2">
            <span className="live-dot !h-[3px] !w-[3px]" />
            <span className="text-[7px] tabular-nums tracking-[.12em] text-white/65">{String(Math.floor(telemetry.hours)).padStart(2, "0")}:{String(Math.floor((telemetry.hours % 1) * 60)).padStart(2, "0")}</span>
            <span className="h-2 w-px bg-white/16" />
            <span className="text-[6px] uppercase tracking-[.12em] text-white/35">{Math.round(telemetry.sun.kelvin)}K</span>
          </div>
        </div>
      )}

      <ControlDock
        telemetry={telemetry}
        onSeek={handleSeek}
        onTogglePlay={handleTogglePlay}
        onPlayChapter={handlePlayChapter}
        onToggleMode={() => {
          filmRef.current?.toggleMode();
          setEnded(false);
        }}
        onOpenStudio={() => setStudioOpen((open) => !open)}
        studioOpen={studioOpen}
        onToggleSound={handleToggleSound}
        soundEnabled={soundEnabled}
        onFullscreen={handleFullscreen}
        onReset={handleReset}
      />

      <StudioPanel
        open={studioOpen}
        onClose={() => setStudioOpen(false)}
        telemetry={telemetry ?? DEFAULT_TELEMETRY}
        onTimeOfDay={(hours) => filmRef.current?.setTimeOfDay(hours)}
        onReleaseTime={() => filmRef.current?.releaseTimeOfDay()}
        onSection={(value) => {
          filmRef.current?.setSection(value);
          setEnded(false);
        }}
        onSectionAxis={handleSectionAxis}
        onReleaseSection={() => filmRef.current?.releaseSection()}
        onExplosion={(value) => {
          filmRef.current?.setExplosion(value);
          setEnded(false);
        }}
        onReleaseExplosion={() => filmRef.current?.releaseExplosion()}
        onWeather={(next) => filmRef.current?.setWeather(next)}
        onWeatherPreset={handleWeatherPreset}
        exposure={exposure}
        onExposure={handleExposure}
        quality={quality}
        onQuality={handleQuality}
        onResetView={handleReset}
      />

      {ended && !infoSection && <EndCard onReplay={handlePlayFromStart} />}

      <InfoOverlay
        section={infoSection}
        currentChapter={currentChapter}
        onClose={() => setInfoSection(null)}
        onNavigate={(section) => setInfoSection(section)}
        onPlayChapter={handlePlayChapter}
        onPlayFromStart={handlePlayFromStart}
      />

      <div
        className={cn(
          "pointer-events-none absolute bottom-[130px] left-1/2 z-[70] -translate-x-1/2 border border-white/16 bg-[#081311]/90 px-4 py-2 text-center text-[8px] tracking-[.1em] text-white/72 backdrop-blur-xl transition-all duration-500",
          toast ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0",
        )}
        role="status"
      >
        {toast}
      </div>

      <LoadingVeil ready={ready} label={ready ? "LIGHT FIELD READY" : "ASSEMBLING TECTONIC LIGHT FIELD"} />
      <div className="pointer-events-none absolute bottom-[6px] left-1/2 z-30 hidden -translate-x-1/2 text-[5.5px] uppercase tracking-[.22em] text-white/16 sm:block">
        OFFLINE PROCEDURAL ARCHVIZ · NO EXTERNAL TEXTURES
      </div>
    </div>
  );
}
