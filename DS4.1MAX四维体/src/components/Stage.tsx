import { CircleDashed, Move3d, Orbit, ScanLine, X } from "lucide-react";
import { useEffect, useState, type RefObject } from "react";
import type { Polytope } from "../lib/geometry";
import { polytopeText, presetText, useLang } from "../lib/i18n";
import { applyRotation, formatSigned, type PlaneTuple } from "../lib/math4d";
import { PRESETS } from "../lib/presets";
import { cn } from "../utils/cn";
import HyperCanvas from "./HyperCanvas";
import { AxisChip } from "./ui";

interface StageProps {
  polytope: Polytope;
  angles: PlaneTuple;
  autoOrbit: boolean;
  speed: number;
  eye4: number;
  zoom: number;
  flat4d: boolean;
  opacity: number;
  showFaces: boolean;
  showNodes: boolean;
  showDust: boolean;
  sliceEnabled: boolean;
  sliceCut: number;
  selectedVertex: number | null;
  activePreset: string | null;
  fps: number;
  onAnglesChange: (angles: PlaneTuple) => void;
  onSelectVertex: (index: number | null) => void;
  onZoomChange: (zoom: number) => void;
  onFps: (fps: number) => void;
  onPreset: (id: string) => void;
  onClearSelection: () => void;
  onUserInteract: () => void;
  hasInteracted: boolean;
  viewResetToken: number;
  sliceEdges: number;
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export function PresetRail({
  activePreset,
  onPreset,
  className,
}: {
  activePreset: string | null;
  onPreset: (id: string) => void;
  className?: string;
}) {
  const { t, lang } = useLang();
  return (
    <div
      className={cn("preset-rail", className)}
      role="group"
      aria-label={t("stage.presetsAria")}
    >
      <span className="preset-rail-label">
        <Orbit size={10} />
        <span className="hidden sm:inline">{t("stage.view")}</span>
      </span>
      {PRESETS.map((preset, index) => {
        const text = presetText(lang, preset);
        return (
          <button
            key={preset.id}
            type="button"
            onClick={() => onPreset(preset.id)}
            aria-pressed={activePreset === preset.id}
            className={cn(
              "preset-button",
              activePreset === preset.id && "is-active"
            )}
            title={text.caption}
          >
            <span className="preset-index">
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>{text.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export default function Stage({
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
  selectedVertex,
  activePreset,
  fps,
  onAnglesChange,
  onSelectVertex,
  onZoomChange,
  onFps,
  onPreset,
  onClearSelection,
  onUserInteract,
  hasInteracted,
  viewResetToken,
  sliceEdges,
  canvasRef,
}: StageProps) {
  const { t, lang } = useLang();
  const text = polytopeText(lang, polytope);
  const [coarsePointer, setCoarsePointer] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(pointer: coarse)");
    const update = () =>
      setCoarsePointer(
        query.matches ||
          (navigator.maxTouchPoints > 0 && window.innerWidth < 900)
      );
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const stats: [number, string][] = [
    [polytope.stats.vertices, t("stat.vertices")],
    [polytope.stats.edges, t("stat.edges")],
    [polytope.stats.faces, t("stat.faces")],
    [polytope.stats.cells, t("stat.cells")],
  ];

  return (
    <section className="stage-shell" aria-label={t("stage.aria")}>
      <div className="stage-ambient" aria-hidden="true" />
      <div className="stage-grid" aria-hidden="true" />
      <div className="stage-glow" aria-hidden="true" />

      <HyperCanvas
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
        onAnglesChange={onAnglesChange}
        onSelectVertex={onSelectVertex}
        onZoomChange={onZoomChange}
        onFps={onFps}
        onUserInteract={onUserInteract}
        viewResetToken={viewResetToken}
        ariaLabel={t("stage.canvasAria")}
        canvasRef={canvasRef}
      />

      <div className="stage-top-left">
        <div className="observation-eyebrow">
          <span className="observation-index">{t("stage.observation")}</span>
          <span className="observation-line" />
          <span className="observation-schlafli font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--faint)]">
            {t("stage.schlafli", { s: polytope.schlafli })}
          </span>
        </div>
        <div key={`${polytope.id}-${lang}`} className="stage-title-swap">
          <h1 className="stage-title">
            {text.name}
            <span className="stage-title-mark">⁴ᴰ</span>
          </h1>
          <div className="mt-1 flex items-center gap-2">
            <span className="stage-form-tag">{text.shortName}</span>
            <span className="stage-tagline max-w-[230px] text-[9px] leading-relaxed text-[var(--faint)] sm:max-w-[300px]">
              {text.tagline}
            </span>
          </div>
        </div>
      </div>

      <div className="stage-top-right">
        <div className="projection-chip">
          <span className={cn("live-dot", autoOrbit && "is-live")} />
          <span>{autoOrbit ? t("stage.evolving") : t("stage.held")}</span>
          <span className="projection-chip-divider" />
          <span>{flat4d ? t("stage.flat") : t("stage.perspective")}</span>
        </div>
        <div className="axis-legend" aria-label={t("stage.axisAria")}>
          {["X", "Y", "Z", "W"].map((axis) => (
            <span key={axis} className="axis-legend-item">
              <AxisChip axis={axis} />
              <span>{axis}</span>
            </span>
          ))}
        </div>
      </div>

      {!hasInteracted ? (
        <div className="stage-cue" aria-hidden="true">
          <span className="stage-cue-orbit" />
          <span className="stage-cue-arrow">↔</span>
          <div>
            <div className="stage-cue-title">{t("stage.cueTitle")}</div>
            <div className="stage-cue-sub">
              {coarsePointer ? t("stage.cueSubTouch") : t("stage.cueSub")}
            </div>
          </div>
        </div>
      ) : null}

      <div className="stage-stats">
        {stats.map(([value, label]) => (
          <div key={label} className="stage-stat">
            <span className="stage-stat-value">
              {String(value).padStart(2, "0")}
            </span>
            <span className="stage-stat-label">{label}</span>
          </div>
        ))}
      </div>

      {sliceEnabled ? (
        <div className="slice-badge">
          <ScanLine size={10} />
          <span className="font-mono">W = {formatSigned(sliceCut, 2)}</span>
          <span className="slice-badge-divider" />
          <span className="uppercase tracking-[0.12em]">
            {t("stage.cutEdges", { n: sliceEdges })}
          </span>
        </div>
      ) : null}

      {selectedVertex !== null && polytope.vertices[selectedVertex] ? (
        <div className="stage-probe">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-[8px] tracking-[0.1em] text-[var(--amber)]">
              VERTEX_{String(selectedVertex).padStart(2, "0")}
            </span>
            <button
              type="button"
              onClick={onClearSelection}
              className="stage-probe-close"
              aria-label={t("probe.release")}
            >
              <X size={9} />
            </button>
          </div>
          <div className="stage-probe-grid">
            {["X", "Y", "Z", "W"].map((axis, index) => (
              <div key={axis} className="stage-probe-cell">
                <span>{axis}</span>
                <span>
                  {polytope.vertices[selectedVertex][index] > 0 ? "+" : "−"}
                  {Math.abs(polytope.vertices[selectedVertex][index]).toFixed(2)}
                </span>
              </div>
            ))}
          </div>
          <div className="stage-probe-foot">
            <span>{t("probe.wAfter")}</span>
            <span className="stage-probe-w">
              {(
                applyRotation(polytope.vertices[selectedVertex], angles)[3] *
                polytope.modelScale
              ).toFixed(2)}
            </span>
          </div>
        </div>
      ) : null}

      <div className="stage-footer">
        <div className="stage-hint">
          <Move3d size={11} />
          <span>{t("stage.drag")}</span>
          <span className="stage-hint-separator">·</span>
          <span className="hidden sm:inline">{t("stage.shiftDrag")}</span>
          <span className="hidden font-mono text-[7px] uppercase tracking-[0.1em] sm:inline">
            {t("stage.space3")}
          </span>
          <span className="stage-hint-separator hidden sm:inline">·</span>
          <span className="hidden sm:inline">{t("stage.scroll")}</span>
          <span className="hidden font-mono text-[7px] uppercase tracking-[0.1em] sm:inline">
            {t("stage.scale")}
          </span>
        </div>
        <PresetRail
          activePreset={activePreset}
          onPreset={onPreset}
          className="stage-preset-rail hidden md:flex"
        />
        <div className="stage-status">
          <span className="flex items-center gap-1">
            <CircleDashed size={9} />
            <span className="font-mono">{fps || 60}</span>
            <span className="hidden lg:inline">fps</span>
          </span>
          <span className="stage-hint-separator" />
          <span className="font-mono">
            {selectedVertex !== null
              ? `V_${String(selectedVertex).padStart(2, "0")}`
              : t("stage.orbit")}
          </span>
        </div>
      </div>
    </section>
  );
}
