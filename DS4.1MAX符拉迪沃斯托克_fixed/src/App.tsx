import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import CityScene from "./components/CityScene";
import {
  ChapterCard,
  FallbackScene,
  Header,
  IntroCurtain,
  SceneTools,
  SideIndex,
  TourBar,
} from "./components/Chrome";
import { ArchiveDrawer, NotesModal } from "./components/Panels";
import { TOUR, type NightMode } from "./data/tour";
import { AmbientAudio } from "./lib/ambient";

const prefersReduced =
  typeof window !== "undefined" &&
  window.matchMedia &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function App() {
  const [stopIndex, setStopIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [mode, setMode] = useState<NightMode>("day");
  const [labels, setLabels] = useState(() =>
    typeof window === "undefined" ? true : window.innerWidth >= 680
  );
  const [archiveOpen, setArchiveOpen] = useState(false);
  const [archiveFocus, setArchiveFocus] = useState<string | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [stats, setStats] = useState({ buildings: 0, trees: 0 });
  const [ready, setReady] = useState(false);
  const [unsupported, setUnsupported] = useState(false);
  const [sceneKey, setSceneKey] = useState(0);
  const [curtainLeaving, setCurtainLeaving] = useState(false);
  const [curtainGone, setCurtainGone] = useState(false);
  const [started, setStarted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [soundOn, setSoundOn] = useState(false);
  const [resetTick, setResetTick] = useState(0);
  const [now, setNow] = useState(() => new Date());

  const playingRef = useRef(playing);
  playingRef.current = playing;
  const toastTimer = useRef<number | null>(null);
  const lastInteract = useRef(0);
  const audioRef = useRef<AmbientAudio | null>(null);
  const startedRef = useRef(started);
  startedRef.current = started;

  const stop = TOUR[stopIndex] ?? TOUR[0];

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 1000);
    return () => {
      window.clearInterval(timer);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const clock = useMemo(
    () =>
      new Intl.DateTimeFormat("en-GB", {
        timeZone: "Asia/Vladivostok",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hourCycle: "h23",
      }).format(now),
    [now]
  );
  const dateLabel = useMemo(
    () =>
      new Intl.DateTimeFormat("ru-RU", {
        timeZone: "Asia/Vladivostok",
        day: "2-digit",
        month: "short",
      })
        .format(now)
        .replace(".", "")
        .toUpperCase(),
    [now]
  );

  /* curtain: wait for the model, but never trap the guest outside */
  useEffect(() => {
    if (!ready && !unsupported) return;
    const delay = ready ? 650 : 260;
    const timerA = window.setTimeout(() => setCurtainLeaving(true), delay);
    const timerB = window.setTimeout(() => setCurtainGone(true), delay + 900);
    return () => {
      window.clearTimeout(timerA);
      window.clearTimeout(timerB);
    };
  }, [ready, unsupported]);

  useEffect(() => {
    const safety = window.setTimeout(() => {
      if (!ready) {
        setUnsupported(true);
        setReady(true);
      }
    }, 16000);
    return () => window.clearTimeout(safety);
  }, [ready]);

  useEffect(() => {
    if (started || !curtainGone || unsupported || prefersReduced) return;
    setStarted(true);
    setPlaying(true);
  }, [curtainGone, started, unsupported]);

  const dismissCurtain = useCallback(() => {
    setCurtainLeaving(true);
    window.setTimeout(() => setCurtainGone(true), 700);
  }, []);

  const handleReady = useCallback((nextStats: { buildings: number; trees: number }) => {
    setStats(nextStats);
    setReady(true);
  }, []);

  const handleUnsupported = useCallback(() => {
    setUnsupported(true);
    setPlaying(false);
    setReady(true);
  }, []);

  const handleProgress = useCallback((value: number) => {
    setProgress(value);
  }, []);

  const handleAdvance = useCallback(() => {
    setProgress(0);
    setStopIndex((current) => (current + 1) % TOUR.length);
  }, []);

  const handleInteract = useCallback(() => {
    const time = Date.now();
    if (time - lastInteract.current < 700) return;
    lastInteract.current = time;
    if (!playingRef.current) return;
    setPlaying(false);
    showToast("自动导览已暂停 · 现在可以自由环视沙盘");
  }, [showToast]);

  const jumpTo = useCallback((index: number, resume = true) => {
    const next = Math.max(0, Math.min(TOUR.length - 1, index));
    setStopIndex(next);
    setProgress(0);
    setArchiveOpen(false);
    setNotesOpen(false);
    if (resume) setPlaying(true);
  }, []);

  const handlePrev = useCallback(() => {
    setProgress(0);
    setStopIndex((current) => (current - 1 + TOUR.length) % TOUR.length);
  }, []);

  const handleNext = useCallback(() => {
    setProgress(0);
    setStopIndex((current) => (current + 1) % TOUR.length);
  }, []);

  const openArchive = useCallback(
    (focusId?: string | null) => {
      setPlaying(false);
      setArchiveFocus(focusId ?? null);
      setArchiveOpen(true);
      setNotesOpen(false);
    },
    []
  );

  const openNotes = useCallback(() => {
    setPlaying(false);
    setNotesOpen(true);
    setArchiveOpen(false);
  }, []);

  const closePanels = useCallback(() => {
    setArchiveOpen(false);
    setNotesOpen(false);
  }, []);

  const handleHome = useCallback(() => {
    setArchiveOpen(false);
    setNotesOpen(false);
    setStopIndex(0);
    setProgress(0);
  }, []);

  const toggleSound = useCallback(() => {
    if (!audioRef.current) audioRef.current = new AmbientAudio();
    if (soundOn) {
      audioRef.current.stop();
      setSoundOn(false);
    } else {
      audioRef.current
        .start()
        .then(() => setSoundOn(true))
        .catch(() => {
          setSoundOn(false);
          showToast("当前浏览器无法启动环境音");
        });
    }
  }, [soundOn, showToast]);

  useEffect(() => () => audioRef.current?.dispose(), []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => undefined);
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }, []);

  const handleReset = useCallback(() => {
    setResetTick((value) => value + 1);
    showToast("视角已回到本站构图");
  }, [showToast]);

  const cycleSpeed = useCallback(() => {
    setSpeed((current) => (current === 1 ? 1.5 : current === 1.5 ? 2 : 1));
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (archiveOpen || notesOpen) closePanels();
        else if (!curtainGone) dismissCurtain();
        return;
      }
      if (archiveOpen || notesOpen) return;
      const target = event.target as HTMLElement | null;
      if (target && /input|textarea|select/i.test(target.tagName)) return;
      if (event.code === "Space") {
        event.preventDefault();
        setPlaying((value) => !value);
        return;
      }
      if (event.key === "ArrowRight") {
        event.preventDefault();
        handleNext();
        return;
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        handlePrev();
        return;
      }
      if (event.key.toLowerCase() === "l") {
        setLabels((value) => !value);
        return;
      }
      if (event.key === "1") setMode("day");
      if (event.key === "2") setMode("dusk");
      if (event.key === "3") setMode("night");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [
    archiveOpen,
    notesOpen,
    curtainGone,
    closePanels,
    dismissCurtain,
    handleNext,
    handlePrev,
  ]);

  const openPanels = archiveOpen || notesOpen;

  return (
    <div className={`app mode-${mode} ${openPanels ? "has-panel" : ""}`}>
      <main className="stage">
        {unsupported ? (
          <FallbackScene />
        ) : (
          <CityScene
            key={sceneKey}
            stopIndex={stopIndex}
            playing={playing}
            speed={speed}
            mode={mode}
            labels={labels}
            resetTick={resetTick}
            onAdvance={handleAdvance}
            onProgress={handleProgress}
            onInteract={handleInteract}
            onReady={handleReady}
            onUnsupported={handleUnsupported}
            onSelectStop={(index) => jumpTo(index, true)}
            onOpenArchive={() => openArchive(null)}
          />
        )}
      </main>

      <div className="scene-shade" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      <Header
        mode={mode}
        onMode={setMode}
        clock={clock}
        dateLabel={dateLabel}
        soundOn={soundOn}
        onSound={toggleSound}
        archiveOpen={archiveOpen}
        notesOpen={notesOpen}
        onHome={handleHome}
        onArchive={() => openArchive(null)}
        onNotes={openNotes}
      />

      <div className="exhibit-tag" aria-hidden="true">
        <span className="exhibit-tag__rule" />
        <span>REALTIME DIORAMA</span>
        <strong>VLK · 047</strong>
        <span>43°06′56″N / 131°53′07″E</span>
      </div>

      <div className="chapter-dock">
        <ChapterCard
          key={stop.id}
          stop={stop}
          active
          onArchive={(id) => openArchive(id)}
        />
        <div className="chapter-dock__foot">
          <span className="chapter-dock__index">
            {stopIndex + 1 < 10 ? "0" : ""}
            {stopIndex + 1} / {String(TOUR.length).padStart(2, "0")}
          </span>
          <span className="chapter-dock__line" />
          <span className="chapter-dock__note">MODEL · NOT A SURVEY MAP</span>
        </div>
      </div>

      <SideIndex
        stopIndex={stopIndex}
        onSelect={(index) => jumpTo(index, true)}
        stats={stats}
        open={!openPanels}
      />

      <div className="map-legend" aria-hidden="true">
        <div className="map-legend__scale">
          <i />
          <i />
          <i />
        </div>
        <span>0</span>
        <span>500 m</span>
      </div>

      <SceneTools
        labels={labels}
        onLabels={() => setLabels((value) => !value)}
        onReset={handleReset}
        onFullscreen={toggleFullscreen}
        onArchive={() => openArchive(null)}
        onNotes={openNotes}
      />

      <TourBar
        stopIndex={stopIndex}
        progress={progress}
        playing={playing}
        speed={speed}
        labels={labels}
        onSelect={(index) => jumpTo(index, true)}
        onPrev={handlePrev}
        onNext={handleNext}
        onToggle={() => setPlaying((value) => !value)}
        onSpeed={cycleSpeed}
        onLabels={() => setLabels((value) => !value)}
      />

      {unsupported && (
        <div className="fallback-note" role="status">
          <div>
            <strong>已切换静态示意图</strong>
            <span>当前浏览器没有可用的 WebGL，动画无法绘制；站点与档案仍可浏览。</span>
          </div>
          <button
            type="button"
            onClick={() => {
              setUnsupported(false);
              setReady(false);
              setSceneKey((value) => value + 1);
            }}
          >
            重新尝试
          </button>
        </div>
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          <span className="toast__dot" />
          <span>{toast}</span>
          {!playing && (
            <button type="button" onClick={() => setPlaying(true)}>
              继续
            </button>
          )}
        </div>
      )}

      <ArchiveDrawer
        open={archiveOpen}
        focusId={archiveFocus}
        stopIndex={stopIndex}
        onClose={() => setArchiveOpen(false)}
        onSelect={(index) => jumpTo(index, true)}
        stats={stats}
      />

      <NotesModal
        open={notesOpen}
        onClose={() => setNotesOpen(false)}
        onPlay={() => setPlaying(true)}
        mode={mode}
        stats={stats}
      />

      {!curtainGone && (
        <IntroCurtain
          leaving={curtainLeaving}
          onSkip={dismissCurtain}
          status={unsupported ? "正在切换到静态示意图" : ready ? "沙盘就绪 · 正在点亮海面" : "正在搭起沙盘 · 铺设道路与海岸"}
        />
      )}

      <noscript>
        <div className="noscript">
          这座微缩沙盘使用 WebGL 实时绘制，请启用 JavaScript 后重新打开页面。
        </div>
      </noscript>
    </div>
  );
}
