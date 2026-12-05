import { Check, Sparkles } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ControlPanel from "./components/ControlPanel";
import FormPanel, {
  FormFacts,
  FormStats,
  ObjectRail,
  VertexReadout,
} from "./components/FormPanel";
import GuideModal from "./components/GuideModal";
import Header from "./components/Header";
import Stage, { PresetRail } from "./components/Stage";
import { SectionHeading } from "./components/ui";
import { POLYTOPES, slicePolytope, type ObjectId } from "./lib/geometry";
import {
  LangProvider,
  polytopeText,
  presetText,
  translate,
  useLang,
  type Lang,
} from "./lib/i18n";
import { clamp, normalizeAngles, type PlaneTuple } from "./lib/math4d";
import { DEFAULT_ANGLES, PRESETS } from "./lib/presets";

const initialAngles = (): PlaneTuple => [...DEFAULT_ANGLES] as PlaneTuple;

const HAN_FONT_FACES = [
  '400 16px "Parallax Han Sans"',
  '700 16px "Parallax Han Sans"',
  '400 16px "Parallax Han Serif"',
];

function Sandbox() {
  const { t, lang, setLang } = useLang();
  const [objectId, setObjectId] = useState<ObjectId>("tesseract");
  const polytope = POLYTOPES[objectId];
  const text = polytopeText(lang, polytope);
  const [angles, setAngles] = useState<PlaneTuple>(initialAngles);
  const anglesRef = useRef(angles);
  anglesRef.current = angles;
  const [autoOrbit, setAutoOrbit] = useState(true);
  const [speed, setSpeed] = useState(0.38);
  const [eye4, setEye4] = useState(4.2);
  const [zoom, setZoom] = useState(1);
  const [flat4d, setFlat4d] = useState(false);
  const [opacity, setOpacity] = useState(0.82);
  const [showFaces, setShowFaces] = useState(true);
  const [showNodes, setShowNodes] = useState(true);
  const [showDust, setShowDust] = useState(true);
  const [sliceEnabled, setSliceEnabled] = useState(false);
  const [sliceCut, setSliceCut] = useState(0.18);
  const [selectedVertex, setSelectedVertex] = useState<number | null>(null);
  const [activePreset, setActivePreset] = useState<string | null>("atlas");
  const [fps, setFps] = useState(60);
  const [guideOpen, setGuideOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const [viewResetToken, setViewResetToken] = useState(0);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const toastTimer = useRef<number | null>(null);

  const notify = useCallback((message: string) => {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), text: message });
    toastTimer.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  useEffect(() => {
    const clock = window.setInterval(() => setNow(new Date()), 30000);
    return () => {
      window.clearInterval(clock);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
      if (timerRef.current) window.clearTimeout(timerRef.current);
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  const stopAnimation = () => {
    if (animationRef.current) {
      cancelAnimationFrame(animationRef.current);
      animationRef.current = null;
    }
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  };

  const animateAnglesTo = useCallback(
    (target: PlaneTuple, duration = 760, thenAuto?: boolean) => {
      stopAnimation();
      const from = [...anglesRef.current] as PlaneTuple;
      const deltas = target.map((angle, index) =>
        Math.atan2(Math.sin(angle - from[index]), Math.cos(angle - from[index]))
      );
      setAutoOrbit(false);
      const started = performance.now();
      const step = (time: number) => {
        const progress = clamp((time - started) / duration, 0, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        setAngles(
          normalizeAngles(
            from.map(
              (angle, index) => angle + deltas[index] * eased
            ) as PlaneTuple
          )
        );
        if (progress < 1) {
          animationRef.current = requestAnimationFrame(step);
        } else {
          animationRef.current = null;
          if (typeof thenAuto === "boolean") {
            timerRef.current = window.setTimeout(
              () => setAutoOrbit(thenAuto),
              80
            );
          }
        }
      };
      animationRef.current = requestAnimationFrame(step);
    },
    []
  );

  const applyPreset = useCallback(
    (id: string) => {
      const preset = PRESETS.find((entry) => entry.id === id);
      if (!preset) return;
      setActivePreset(preset.id);
      setSpeed(preset.speed);
      setEye4(preset.eye4);
      setZoom(preset.zoom);
      setFlat4d(preset.flat4d);
      setOpacity(preset.opacity);
      setSliceEnabled(preset.sliceEnabled);
      setSliceCut(preset.sliceCut);
      setSelectedVertex(null);
      animateAnglesTo(preset.angles, 820, preset.autoOrbit);
      notify(t("toast.view", { label: presetText(lang, preset).label }));
    },
    [animateAnglesTo, lang, notify, t]
  );

  const handleAngleChange = useCallback((plane: number, value: number) => {
    setAutoOrbit(false);
    setActivePreset(null);
    setAngles((current) => {
      const next = [...current] as PlaneTuple;
      next[plane] = value;
      return next;
    });
  }, []);

  const handleRandomize = useCallback(() => {
    stopAnimation();
    setAutoOrbit(false);
    setActivePreset(null);
    const strong = [0, 2, 4];
    const next = Array.from(
      { length: 6 },
      (_, index) =>
        (index % 2 === 0 ? -1 : 1) *
        (strong.includes(index) ? 1.5 : 0.7) *
        (0.25 + Math.random())
    ) as PlaneTuple;
    animateAnglesTo(normalizeAngles(next), 640);
    notify(t("toast.scrambled"));
  }, [animateAnglesTo, notify, t]);

  const handleReset = useCallback(() => {
    stopAnimation();
    setViewResetToken((token) => token + 1);
    setHasInteracted(false);
    setAngles(initialAngles());
    setAutoOrbit(true);
    setSpeed(0.38);
    setEye4(4.2);
    setZoom(1);
    setFlat4d(false);
    setOpacity(0.82);
    setShowFaces(true);
    setShowNodes(true);
    setShowDust(true);
    setSliceEnabled(false);
    setSliceCut(0.18);
    setSelectedVertex(null);
    setActivePreset("atlas");
    notify(t("toast.reset"));
  }, [notify, t]);

  const handleSelectObject = useCallback(
    (id: ObjectId) => {
      setObjectId(id);
      setSelectedVertex(null);
      const target = POLYTOPES[id];
      notify(
        t("toast.loaded", {
          name: polytopeText(lang, target).name,
          n: target.stats.vertices,
        })
      );
    },
    [lang, notify, t]
  );

  const handleChangeLang = useCallback(
    (next: Lang) => {
      if (next === lang) return;
      setLang(next);
      notify(translate(next, "toast.lang"));
    },
    [lang, notify, setLang]
  );

  const handleAnglesChange = useCallback((next: PlaneTuple) => {
    setAngles(next);
  }, []);

  const handleZoom = useCallback((next: number) => {
    setZoom(next);
  }, []);

  const handleFps = useCallback((next: number) => {
    setFps((current) => (Math.abs(current - next) > 2 ? next : current));
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement
        .requestFullscreen?.()
        .catch(() => notify(t("toast.fullscreen")));
    } else {
      document.exitFullscreen?.().catch(() => undefined);
    }
  }, [notify, t]);

  useEffect(() => {
    const onChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);

  const exportFrame = useCallback(async () => {
    const source = canvasRef.current;
    if (!source) return;
    try {
      await Promise.all(HAN_FONT_FACES.map((face) => document.fonts.load(face)));
    } catch {
      /* fall through — system fonts will be used */
    }
    const output = document.createElement("canvas");
    output.width = source.width;
    output.height = source.height;
    const ctx = output.getContext("2d");
    if (!ctx) return;
    const w = output.width;
    const h = output.height;
    const background = ctx.createLinearGradient(0, 0, w, h);
    background.addColorStop(0, "#090b0c");
    background.addColorStop(0.52, "#0c1010");
    background.addColorStop(1, "#080a0b");
    ctx.fillStyle = background;
    ctx.fillRect(0, 0, w, h);

    const glow = ctx.createRadialGradient(
      w * 0.5,
      h * 0.48,
      0,
      w * 0.5,
      h * 0.48,
      Math.max(w, h) * 0.55
    );
    glow.addColorStop(0, "rgba(91, 130, 120, 0.12)");
    glow.addColorStop(0.55, "rgba(48, 71, 68, 0.04)");
    glow.addColorStop(1, "rgba(8, 10, 11, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, w, h);

    ctx.drawImage(source, 0, 0);
    const unit = Math.max(16, Math.round(h * 0.022));
    const monoStack =
      '"JetBrains Mono Variable", "Parallax Han Sans", monospace';
    const sansStack =
      '"Instrument Sans Variable", "Parallax Han Sans", sans-serif';
    ctx.font = `500 ${unit * 0.46}px ${monoStack}`;
    ctx.fillStyle = "rgba(232, 228, 215, 0.7)";
    ctx.fillText("PARALLAX / 04", unit, unit * 1.3);
    ctx.fillStyle = "rgba(207, 204, 191, 0.42)";
    ctx.textAlign = "right";
    ctx.font = `500 ${unit * 0.46}px ${sansStack}`;
    const caption =
      lang === "zh"
        ? `${text.name} · ${polytope.name.toUpperCase()} — ${polytope.schlafli}`
        : `${polytope.name.toUpperCase()} — ${polytope.schlafli}`;
    ctx.fillText(caption, w - unit, unit * 1.3);

    ctx.textAlign = "left";
    ctx.font = `400 ${unit * 0.4}px ${sansStack}`;
    ctx.fillStyle = "rgba(209, 205, 192, 0.44)";
    const sliceLabel = sliceEnabled
      ? `W ${sliceCut.toFixed(2)}`
      : lang === "zh"
        ? "完整形体"
        : "FULL FORM";
    ctx.fillText(
      `R⁴ → R³ → R²   ·   d₄ ${eye4.toFixed(2)}   ·   ${sliceLabel}`,
      unit,
      h - unit * 1.05
    );
    ctx.textAlign = "right";
    ctx.fillText(
      new Date().toISOString().replace("T", " ").slice(0, 16) + " UTC",
      w - unit,
      h - unit * 1.05
    );
    const gradientLine = ctx.createLinearGradient(unit, 0, w - unit, 0);
    gradientLine.addColorStop(0, "rgba(240, 192, 142, 0.56)");
    gradientLine.addColorStop(1, "rgba(169, 229, 218, 0.08)");
    ctx.strokeStyle = gradientLine;
    ctx.lineWidth = Math.max(1, unit * 0.045);
    ctx.beginPath();
    ctx.moveTo(unit, h - unit * 1.7);
    ctx.lineTo(w - unit, h - unit * 1.7);
    ctx.stroke();

    output.toBlob((blob) => {
      if (!blob) {
        notify(t("toast.captureFail"));
        return;
      }
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = `parallax-${objectId}-${Date.now()}.png`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1500);
      notify(t("toast.captured"));
    }, "image/png");
  }, [
    eye4,
    lang,
    notify,
    objectId,
    polytope,
    sliceCut,
    sliceEnabled,
    t,
    text.name,
  ]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.tagName === "BUTTON" ||
        target?.isContentEditable
      ) {
        return;
      }
      if (guideOpen) {
        if (event.key === "Escape") setGuideOpen(false);
        return;
      }
      if (event.key === "?") setGuideOpen(true);
      else if (event.key === " ") {
        event.preventDefault();
        setAutoOrbit((value) => !value);
      } else if (event.key === "r" || event.key === "R") handleReset();
      else if (event.key === "s" || event.key === "S")
        setSliceEnabled((value) => !value);
      else if (event.key === "f" || event.key === "F") toggleFullscreen();
      else if (["1", "2", "3", "4"].includes(event.key)) {
        const ids: ObjectId[] = ["tesseract", "cell16", "cell24", "cell5"];
        handleSelectObject(ids[Number(event.key) - 1]);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [guideOpen, handleReset, handleSelectObject, toggleFullscreen]);

  const sliceEdges = useMemo(() => {
    if (!sliceEnabled) return 0;
    return slicePolytope(polytope, angles, sliceCut).segments.length;
  }, [angles, polytope, sliceCut, sliceEnabled]);

  const controlProps = {
    polytope,
    angles,
    autoOrbit,
    speed,
    eye4,
    zoom,
    flat4d,
    opacity,
    showFaces,
    showNodes,
    showDust,
    sliceEnabled,
    sliceCut,
    sliceEdges,
    onAngleChange: handleAngleChange,
    onRandomize: handleRandomize,
    onAutoOrbit: setAutoOrbit,
    onSpeed: setSpeed,
    onEye4: setEye4,
    onZoom: setZoom,
    onFlat4d: setFlat4d,
    onOpacity: setOpacity,
    onShowFaces: setShowFaces,
    onShowNodes: setShowNodes,
    onShowDust: setShowDust,
    onSliceEnabled: setSliceEnabled,
    onSliceCut: setSliceCut,
    onReset: handleReset,
  };

  return (
    <div className="app-shell">
      <Header
        objectName={`${text.name} · ${text.shortName}`}
        onOpenGuide={() => setGuideOpen(true)}
        onExport={() => {
          void exportFrame();
        }}
        onFullscreen={toggleFullscreen}
        isFullscreen={isFullscreen}
        isLive={autoOrbit}
        onToggleLive={() => setAutoOrbit((value) => !value)}
        onChangeLang={handleChangeLang}
      />

      <main className="studio">
        <div className="left-column">
          <FormPanel
            objectId={objectId}
            polytope={polytope}
            onSelectObject={handleSelectObject}
            selectedVertex={selectedVertex}
            onClearSelected={() => setSelectedVertex(null)}
            angles={angles}
          />
        </div>

        <div className="center-column">
          <div className="compact-object-rail">
            <ObjectRail objectId={objectId} onSelect={handleSelectObject} />
          </div>
          <Stage
            polytope={polytope}
            angles={angles}
            autoOrbit={autoOrbit}
            speed={speed}
            eye4={eye4}
            zoom={zoom}
            flat4d={flat4d}
            opacity={opacity}
            showFaces={showFaces}
            showNodes={showNodes}
            showDust={showDust}
            sliceEnabled={sliceEnabled}
            sliceCut={sliceCut}
            selectedVertex={selectedVertex}
            activePreset={activePreset}
            fps={fps}
            onAnglesChange={handleAnglesChange}
            onSelectVertex={setSelectedVertex}
            onZoomChange={handleZoom}
            onFps={handleFps}
            onPreset={applyPreset}
            onClearSelection={() => setSelectedVertex(null)}
            onUserInteract={() => {
              setAutoOrbit(false);
              setHasInteracted(true);
            }}
            hasInteracted={hasInteracted}
            viewResetToken={viewResetToken}
            sliceEdges={sliceEdges}
            canvasRef={canvasRef}
          />
          <PresetRail
            activePreset={activePreset}
            onPreset={applyPreset}
            className="compact-preset-rail"
          />
        </div>

        <div className="right-column">
          <ControlPanel {...controlProps} />
        </div>

        <div className="mobile-controls">
          <ControlPanel {...controlProps} mobile />
          <section
            className="mobile-dossier side-panel"
            aria-label={t("app.record")}
          >
            <div className="border-b border-[var(--line-soft)] px-4 py-3">
              <SectionHeading
                index="06"
                title={t("app.record")}
                meta={polytope.schlafli}
              />
            </div>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="dossier-title">{text.name}</h2>
                  <p className="mt-1 font-mono text-[7.5px] uppercase tracking-[0.12em] text-[var(--faint)]">
                    {text.family}
                  </p>
                </div>
                <span className="dossier-mark">4D</span>
              </div>
              <p className="mt-3 text-[10px] leading-[1.7] text-[var(--muted)]">
                {text.description}
              </p>
              <div className="mt-4">
                <FormStats polytope={polytope} />
                <FormFacts polytope={polytope} />
              </div>
              <div className="mt-4">
                <div className="mb-2 flex items-center justify-between">
                  <span className="font-mono text-[8px] uppercase tracking-[0.14em] text-[var(--faint)]">
                    {t("form.probe")}
                  </span>
                  <span className="font-mono text-[7px] uppercase tracking-[0.1em] text-[var(--faint)]">
                    {t("probe.tap")}
                  </span>
                </div>
                <VertexReadout
                  polytope={polytope}
                  selectedVertex={selectedVertex}
                  angles={angles}
                  onClear={() => setSelectedVertex(null)}
                />
              </div>
            </div>
          </section>
          <footer className="mobile-footer">
            <span className="flex items-center gap-1.5">
              <Sparkles size={10} />
              {t("app.footer")}
            </span>
            <span>
              {now.toLocaleDateString(lang === "zh" ? "zh-CN" : "en-GB", {
                day: "2-digit",
                month: "short",
              })}{" "}
              · {String(fps || 60)} FPS
            </span>
          </footer>
        </div>
      </main>

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <div
        className={`toast ${toast ? "is-visible" : ""}`}
        role="status"
        aria-live="polite"
      >
        <span className="toast-icon">
          <Check size={11} />
        </span>
        <span>{toast?.text ?? ""}</span>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <LangProvider>
      <Sandbox />
    </LangProvider>
  );
}
