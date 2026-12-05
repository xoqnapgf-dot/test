import { useCallback, useEffect, useRef, useState } from "react";
import { CheckCircle2, X } from "lucide-react";
import { ArchiveView } from "./components/Archive";
import { BoardView } from "./components/BoardView";
import {
  EvidenceView,
  PeopleView,
  TimelineView,
} from "./components/CaseViews";
import { Cover } from "./components/Cover";
import {
  MobileNav,
  SideRail,
  TopBar,
} from "./components/Chrome";
import { NotebookView, VerdictView } from "./components/NotebookVerdict";
import { GuideModal } from "./components/ui";
import { GameProvider, useGame } from "./state/GameContext";
import type { ViewId } from "./types";
import { scenesById } from "./data/scenes";

type Toast = { id: number; text: string };

function useRainSound(enabled: boolean) {
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const startedRef = useRef(false);

  useEffect(() => {
    if (!enabled) {
      if (gainRef.current && contextRef.current) {
        const ctx = contextRef.current;
        gainRef.current.gain.cancelScheduledValues(ctx.currentTime);
        gainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.18);
      }
      return;
    }
    if (!startedRef.current) {
      const AudioCtor =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return;
      try {
        const ctx = new AudioCtor();
        const buffer = ctx.createBuffer(1, ctx.sampleRate * 4, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        let last = 0;
        for (let i = 0; i < data.length; i += 1) {
          const white = Math.random() * 2 - 1;
          last = 0.985 * last + 0.015 * white;
          data[i] = last * 1.7;
        }
        const source = ctx.createBufferSource();
        source.buffer = buffer;
        source.loop = true;
        const low = ctx.createBiquadFilter();
        low.type = "lowpass";
        low.frequency.value = 920;
        low.Q.value = 0.45;
        const high = ctx.createBiquadFilter();
        high.type = "highpass";
        high.frequency.value = 120;
        const gain = ctx.createGain();
        gain.gain.value = 0;
        source.connect(low);
        low.connect(high);
        high.connect(gain);
        gain.connect(ctx.destination);
        source.start();
        contextRef.current = ctx;
        gainRef.current = gain;
        startedRef.current = true;
      } catch {
        return;
      }
    }
    const ctx = contextRef.current;
    const gain = gainRef.current;
    if (!ctx || !gain) return;
    void ctx.resume();
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setTargetAtTime(0.028, ctx.currentTime, 0.7);
    return () => {
      if (contextRef.current && gainRef.current) {
        gainRef.current.gain.cancelScheduledValues(ctx.currentTime);
        gainRef.current.gain.setTargetAtTime(0, ctx.currentTime, 0.2);
      }
    };
  }, [enabled]);

  useEffect(() => {
    if (!contextRef.current) return;
    const resume = () => void contextRef.current?.resume();
    document.addEventListener("pointerdown", resume, { once: true });
    document.addEventListener("keydown", resume, { once: true });
    return () => {
      document.removeEventListener("pointerdown", resume);
      document.removeEventListener("keydown", resume);
    };
  }, [enabled]);
}

function CaseApp() {
  const {
    save,
    started,
    start,
    openScene,
  } = useGame();
  const [showCover, setShowCover] = useState(!started);
  const [view, setView] = useState<ViewId>("archive");
  const [guideOpen, setGuideOpen] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const toastTimer = useRef<number | null>(null);
  useRainSound(save.soundOn);

  const showToast = useCallback((text: string) => {
    setToast({ id: Date.now(), text });
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const navigate = useCallback((next: ViewId) => {
    setShowCover(false);
    setView(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openArchiveFromCover = () => {
    start();
    const target = scenesById(save.currentScene) ? save.currentScene : "prologue";
    openScene(target);
    setShowCover(false);
    setView("archive");
    window.scrollTo({ top: 0, behavior: "auto" });
  };

  if (showCover || !started) {
    return (
      <>
        <div className="grain" aria-hidden="true" />
        <Cover
          onOpenArchive={openArchiveFromCover}
          onOpenNotebook={() => navigate("notebook")}
        />
        <div className="sr-only" aria-live="polite" />
      </>
    );
  }

  const renderView = () => {
    switch (view) {
      case "evidence":
        return <EvidenceView showToast={showToast} />;
      case "board":
        return <BoardView onNavigate={navigate} showToast={showToast} />;
      case "people":
        return <PeopleView onNavigate={navigate} />;
      case "timeline":
        return <TimelineView />;
      case "notebook":
        return (
          <NotebookView
            onNavigate={navigate}
            onHome={() => setShowCover(true)}
            showToast={showToast}
          />
        );
      case "verdict":
        return (
          <VerdictView
            onNavigate={navigate}
            onHome={() => setShowCover(true)}
            showToast={showToast}
          />
        );
      case "archive":
      default:
        return <ArchiveView onNavigate={navigate} showToast={showToast} />;
    }
  };

  return (
    <div className="app-root">
      <div
        className="desk-bg"
        style={{ backgroundImage: "url(images/cover-desk.jpg)" }}
        aria-hidden="true"
      />
      <div className="grain" aria-hidden="true" />
      <TopBar
        onNavigate={navigate}
        onGuide={() => setGuideOpen(true)}
        onHome={() => setShowCover(true)}
      />
      <div className="app-shell">
        <SideRail
          view={view}
          onNavigate={navigate}
          onHome={() => setShowCover(true)}
        />
        <main className="dossier-zone" id="case-main">
          <div className="dossier">
            <span className="dossier-clip" aria-hidden="true" />
            <span className="paper-hole" style={{ top: 17, right: 19 }} aria-hidden="true" />
            <div className="dossier-inner view-fade" key={view}>
              {renderView()}
            </div>
          </div>
        </main>
      </div>
      <MobileNav view={view} onNavigate={navigate} />

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      {toast ? (
        <div className="toast" role="status" aria-live="polite" key={toast.id}>
          <CheckCircle2 size={13} />
          {toast.text}
          <span className="toast-rule" />
          <span className="mono">已记入本机卷宗</span>
          <button
            type="button"
            onClick={() => setToast(null)}
            aria-label="关闭提示"
            style={{
              color: "rgba(231,222,203,.4)",
              display: "grid",
              placeItems: "center",
              padding: 2,
            }}
          >
            <X size={11} />
          </button>
        </div>
      ) : null}
    </div>
  );
}

export default function App() {
  return (
    <GameProvider>
      <CaseApp />
    </GameProvider>
  );
}
