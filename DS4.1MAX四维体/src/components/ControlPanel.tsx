import {
  CircleDot,
  Grid2X2,
  RotateCcw,
  Scissors,
  Shuffle,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import type { ReactNode } from "react";
import type { Polytope } from "../lib/geometry";
import { planeTitle, polytopeText, useLang } from "../lib/i18n";
import { PLANES, formatSigned, type PlaneTuple } from "../lib/math4d";
import { cn } from "../utils/cn";
import { Range, SectionHeading, Toggle } from "./ui";

export interface ControlPanelProps {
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
  sliceEdges: number;
  onAngleChange: (plane: number, value: number) => void;
  onRandomize: () => void;
  onAutoOrbit: (value: boolean) => void;
  onSpeed: (value: number) => void;
  onEye4: (value: number) => void;
  onZoom: (value: number) => void;
  onFlat4d: (value: boolean) => void;
  onOpacity: (value: number) => void;
  onShowFaces: (value: boolean) => void;
  onShowNodes: (value: boolean) => void;
  onShowDust: (value: boolean) => void;
  onSliceEnabled: (value: boolean) => void;
  onSliceCut: (value: number) => void;
  onReset: () => void;
  mobile?: boolean;
}

const PLANE_COLORS: Record<string, [string, string]> = {
  XY: ["#f0c08e", "#a9e5da"],
  XZ: ["#f0c08e", "#a8c6f2"],
  XW: ["#f0c08e", "#ddb3ee"],
  YZ: ["#a9e5da", "#a8c6f2"],
  YW: ["#a9e5da", "#ddb3ee"],
  ZW: ["#a8c6f2", "#ddb3ee"],
};

function PlaneSlider({
  index,
  angle,
  onChange,
}: {
  index: number;
  angle: number;
  onChange: (value: number) => void;
}) {
  const { t, lang } = useLang();
  const plane = PLANES[index];
  const [from, to] = PLANE_COLORS[plane.id];
  const degrees = Math.round(((((angle * 180) / Math.PI) % 360) + 360) % 360);
  return (
    <div className="plane-control">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1.5">
          <span className="plane-swatch" style={{ background: from }} />
          <span className="plane-swatch" style={{ background: to }} />
          <span className="font-mono text-[9px] font-medium tracking-[0.13em] text-[var(--ink-dim)]">
            {plane.id}
          </span>
          <span className="ml-0.5 text-[8px] tracking-[0.02em] text-[var(--faint)]">
            {planeTitle(lang, index)}
          </span>
        </div>
        <span className="font-mono text-[8.5px] tabular-nums text-[var(--muted)]">
          {String(degrees).padStart(3, "0")}°
        </span>
      </div>
      <Range
        value={angle}
        min={-Math.PI}
        max={Math.PI}
        step={0.002}
        from={from}
        to={to}
        onChange={onChange}
        aria-label={t("ctrl.planeAria", { plane: plane.id })}
        className="mt-1"
      />
    </div>
  );
}

function FieldLabel({
  children,
  value,
}: {
  children: ReactNode;
  value: string;
}) {
  return (
    <div className="mt-3 flex items-baseline justify-between first:mt-0">
      <span className="text-[9.5px] tracking-[0.01em] text-[var(--muted)]">
        {children}
      </span>
      <span className="font-mono text-[8px] tabular-nums tracking-[0.03em] text-[var(--faint)]">
        {value}
      </span>
    </div>
  );
}

function DisplayChip({
  active,
  onClick,
  children,
  label,
}: {
  active: boolean;
  onClick: () => void;
  children: ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn("display-chip", active && "is-active")}
    >
      {children}
      <span>{label}</span>
    </button>
  );
}

export default function ControlPanel({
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
  onAngleChange,
  onRandomize,
  onAutoOrbit,
  onSpeed,
  onEye4,
  onZoom,
  onFlat4d,
  onOpacity,
  onShowFaces,
  onShowNodes,
  onShowDust,
  onSliceEnabled,
  onSliceCut,
  onReset,
  mobile = false,
}: ControlPanelProps) {
  const { t, lang } = useLang();
  const text = polytopeText(lang, polytope);
  return (
    <aside
      className={cn("side-panel control-panel", mobile && "control-panel-mobile")}
      aria-label={t("ctrl.aria")}
    >
      <div className="control-head">
        <div className="flex items-center gap-2">
          <SlidersHorizontal size={12} className="text-[var(--amber)]" />
          <span className="font-mono text-[8px] uppercase tracking-[0.18em] text-[var(--muted)]">
            {t("ctrl.title")}
          </span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--faint)]">
          <span className="live-dot is-live" />
          <span>{autoOrbit ? t("ctrl.drifting") : t("ctrl.manual")}</span>
        </div>
      </div>

      <div className="panel-scroll">
        <section className="control-section">
          <SectionHeading
            index="03"
            title={t("ctrl.orientation")}
            action={
              <button
                type="button"
                className="text-action"
                onClick={onRandomize}
                title={t("ctrl.scrambleTitle")}
              >
                <Shuffle size={9} />
                {t("ctrl.scramble")}
              </button>
            }
          />

          <div className="mt-2 flex items-center justify-between rounded-[5px] border border-[var(--line-soft)] bg-[rgba(255,255,255,0.018)] px-2 py-[5px]">
            <span className="font-mono text-[7px] uppercase tracking-[0.15em] text-[var(--faint)]">
              {t("ctrl.tensor")}
            </span>
            <span className="font-mono text-[7px] uppercase tracking-[0.15em] text-[var(--faint)]">
              {t("ctrl.tensorMeta")}
            </span>
          </div>

          <div className="mt-2.5 space-y-[7px]">
            {angles.map((angle, index) => (
              <PlaneSlider
                key={PLANES[index].id}
                index={index}
                angle={angle}
                onChange={(value) => onAngleChange(index, value)}
              />
            ))}
          </div>

          <div className="mt-3 flex items-center justify-between border-t border-[var(--line-soft)] pt-2.5">
            <div className="flex items-center gap-2">
              <Toggle
                checked={autoOrbit}
                onChange={onAutoOrbit}
                label={t("ctrl.autoDrift")}
                compact
              />
              <button
                type="button"
                onClick={() => onAutoOrbit(!autoOrbit)}
                className="text-[10px] text-[var(--ink-dim)]"
              >
                {t("ctrl.autoDrift")}
              </button>
            </div>
            <span className="font-mono text-[8px] tabular-nums text-[var(--faint)]">
              {speed.toFixed(2)} rad/s
            </span>
          </div>
          <Range
            value={speed}
            min={0.08}
            max={1.4}
            step={0.01}
            from="#819d94"
            to="#f0c08e"
            onChange={onSpeed}
            aria-label={t("ctrl.speedAria")}
            className="mt-2"
          />
        </section>

        <section className="control-section">
          <SectionHeading
            index="04"
            title={t("ctrl.projection")}
            meta={t("ctrl.perspective")}
          />
          <div className="mt-3">
            <FieldLabel value={`d₄ ${eye4.toFixed(2)}`}>{t("ctrl.eye")}</FieldLabel>
            <Range
              value={eye4}
              min={2.15}
              max={7.5}
              step={0.01}
              from="#8fbfb4"
              to="#f0c08e"
              onChange={onEye4}
              aria-label={t("ctrl.eyeAria")}
            />
          </div>

          <div>
            <FieldLabel value={`${zoom.toFixed(2)}×`}>{t("ctrl.scale")}</FieldLabel>
            <Range
              value={zoom}
              min={0.55}
              max={1.85}
              step={0.01}
              from="#7f9b98"
              to="#d8d8c9"
              onChange={onZoom}
              aria-label={t("ctrl.scaleAria")}
            />
          </div>

          <div>
            <FieldLabel value={`${Math.round(opacity * 100)}%`}>
              {t("ctrl.veil")}
            </FieldLabel>
            <Range
              value={opacity}
              min={0.05}
              max={1.4}
              step={0.01}
              from="#5f847e"
              to="#e9c79d"
              onChange={onOpacity}
              aria-label={t("ctrl.veilAria")}
            />
          </div>

          <div className="mt-2 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Toggle
                checked={flat4d}
                onChange={onFlat4d}
                label={t("ctrl.orthoAria")}
                compact
              />
              <span className="text-[9px] text-[var(--muted)]">{t("ctrl.ortho")}</span>
            </div>
            <span className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-[var(--faint)]">
              {flat4d ? t("ctrl.orthoOn") : t("ctrl.orthoOff")}
            </span>
          </div>

          <div className="mt-3 grid grid-cols-3 gap-1">
            <DisplayChip
              active={showFaces}
              onClick={() => onShowFaces(!showFaces)}
              label={t("ctrl.cells")}
            >
              <Grid2X2 size={11} />
            </DisplayChip>
            <DisplayChip
              active={showNodes}
              onClick={() => onShowNodes(!showNodes)}
              label={t("ctrl.nodes")}
            >
              <CircleDot size={11} />
            </DisplayChip>
            <DisplayChip
              active={showDust}
              onClick={() => onShowDust(!showDust)}
              label={t("ctrl.field")}
            >
              <Sparkles size={11} />
            </DisplayChip>
          </div>
        </section>

        <section
          className={cn("control-section slice-section", sliceEnabled && "is-open")}
        >
          <SectionHeading
            index="05"
            title={t("ctrl.hyperplane")}
            action={
              <Toggle
                checked={sliceEnabled}
                onChange={onSliceEnabled}
                label={t("ctrl.sliceAria")}
                compact
              />
            }
          />
          <div className="mt-2 flex items-baseline justify-between">
            <span className="flex items-center gap-1.5 font-mono text-[8px] uppercase tracking-[0.11em] text-[var(--faint)]">
              <Scissors size={9} />
              w = {formatSigned(sliceCut, 2)}
            </span>
            <span className="font-mono text-[7.5px] uppercase tracking-[0.1em] text-[var(--faint)]">
              {sliceEnabled
                ? t("ctrl.cutEdges", { n: sliceEdges })
                : t("ctrl.surfaceHidden")}
            </span>
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[7px] text-[var(--faint)] opacity-70">
            <span>−1.85</span>
            <span>0</span>
            <span>+1.85</span>
          </div>
          <Range
            value={sliceCut}
            min={-1.85}
            max={1.85}
            step={0.005}
            from="#988d7f"
            to="#ffd09b"
            onChange={onSliceCut}
            aria-label={t("ctrl.slicePosAria")}
            className="mt-1"
          />
          <p className="mt-2 text-[8.5px] leading-[1.6] text-[var(--faint)]">
            {t("ctrl.sliceNote", { short: text.shortName, name: text.name })}
          </p>
        </section>

        <div className="flex items-center justify-between px-4 pb-4 pt-1">
          <button type="button" className="reset-button" onClick={onReset}>
            <RotateCcw size={10} />
            {t("ctrl.reset")}
          </button>
          <span className="font-mono text-[7px] tracking-[0.12em] text-[var(--faint)]">
            SO(4)
          </span>
        </div>
      </div>
    </aside>
  );
}
