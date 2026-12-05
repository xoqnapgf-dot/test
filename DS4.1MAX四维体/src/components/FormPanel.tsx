import { ArrowUpRight, RotateCcw, Sparkles } from "lucide-react";
import { useMemo } from "react";
import type { ObjectId, Polytope } from "../lib/geometry";
import { OBJECT_ORDER, POLYTOPES } from "../lib/geometry";
import { polytopeText, useLang } from "../lib/i18n";
import {
  applyRotation,
  formatSigned,
  projectVertex,
  type PlaneTuple,
} from "../lib/math4d";
import { cn } from "../utils/cn";
import { SectionHeading, Stat } from "./ui";

const GLYPH_ANGLES: Record<ObjectId, PlaneTuple> = {
  tesseract: [0.03, 0.02, 0.34, 0.01, 0.36, 0.28],
  cell16: [0.18, 0.32, 0.22, 0.34, 0.2, 0.26],
  cell24: [0.22, 0.42, 0.28, 0.16, 0.4, 0.24],
  cell5: [0.12, 0.2, 0.32, 0.3, 0.22, 0.15],
};

export function ObjectGlyph({
  polytope,
  size = 34,
  className,
}: {
  polytope: Polytope;
  size?: number;
  className?: string;
}) {
  const { edges, dots } = useMemo(() => {
    const projected = polytope.vertices.map((vertex) =>
      projectVertex(
        vertex,
        GLYPH_ANGLES[polytope.id],
        {
          eye4: 3.25,
          zoom: 1,
          cameraDistance: 4.65,
          yaw: 0.44,
          pitch: 0.23,
          flat4d: false,
          modelScale: polytope.modelScale,
        },
        { width: 100, height: 100 }
      )
    );
    const xs = projected.map((point) => point.screenX);
    const ys = projected.map((point) => point.screenY);
    const minX = Math.min(...xs);
    const maxX = Math.max(...xs);
    const minY = Math.min(...ys);
    const maxY = Math.max(...ys);
    const extent = Math.max(maxX - minX, maxY - minY) || 1;
    const pad = 10;
    const inner = 100 - pad * 2;
    const scale = inner / extent;
    const cx = (minX + maxX) / 2;
    const cy = (minY + maxY) / 2;
    const map = (value: number, center: number) =>
      pad + inner / 2 + (value - center) * scale;
    return {
      edges: polytope.edges
        .map(([a, b]) => {
          const from = projected[a];
          const to = projected[b];
          return `M${map(from.screenX, cx).toFixed(2)} ${map(from.screenY, cy).toFixed(2)}L${map(to.screenX, cx).toFixed(2)} ${map(to.screenY, cy).toFixed(2)}`;
        })
        .join(""),
      dots: projected.map((point) => ({
        x: map(point.screenX, cx),
        y: map(point.screenY, cy),
        t: point.visible ? Math.min(1, Math.max(0, (point.w + 1.5) / 3)) : 0,
      })),
    };
  }, [polytope]);

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d={edges}
        stroke="currentColor"
        strokeWidth="2.15"
        strokeLinecap="round"
        opacity={polytope.id === "cell24" ? 0.4 : 0.62}
      />
      {dots.map((dot, index) => (
        <circle
          key={index}
          cx={dot.x}
          cy={dot.y}
          r={polytope.id === "cell24" ? 1.1 : 1.7}
          fill="currentColor"
          opacity={0.3 + dot.t * 0.65}
        />
      ))}
    </svg>
  );
}

export function ObjectRail({
  objectId,
  onSelect,
}: {
  objectId: ObjectId;
  onSelect: (id: ObjectId) => void;
}) {
  const { t, lang } = useLang();
  return (
    <div className="object-rail" aria-label={t("form.railAria")}>
      {OBJECT_ORDER.map((id, index) => {
        const polytope = POLYTOPES[id];
        const text = polytopeText(lang, polytope);
        const active = id === objectId;
        return (
          <button
            type="button"
            key={id}
            onClick={() => onSelect(id)}
            className={cn("object-option", active && "is-active")}
            aria-pressed={active}
          >
            <span className="object-index font-mono">0{index + 1}</span>
            <span className="object-glyph">
              <ObjectGlyph polytope={polytope} size={38} />
            </span>
            <span className="min-w-0 flex-1 text-left">
              <span className="object-name block truncate text-[12px] font-medium tracking-[0.01em] text-[var(--ink-dim)]">
                {text.name}
              </span>
              <span className="mt-0.5 block font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--faint)]">
                {text.shortName}
              </span>
            </span>
            <span className="object-schlafli font-mono">{polytope.schlafli}</span>
          </button>
        );
      })}
    </div>
  );
}

export function VertexReadout({
  polytope,
  selectedVertex,
  angles,
  onClear,
}: {
  polytope: Polytope;
  selectedVertex: number | null;
  angles: PlaneTuple;
  onClear: () => void;
}) {
  const { t } = useLang();
  if (selectedVertex === null || !polytope.vertices[selectedVertex]) {
    return (
      <div className="vertex-empty">
        <span className="vertex-empty-ring" aria-hidden="true">
          <span />
        </span>
        <div>
          <div className="text-[10.5px] font-medium text-[var(--ink-dim)]">
            {t("probe.none")}
          </div>
          <p className="mt-1 max-w-[190px] text-[9px] leading-[1.6] text-[var(--faint)]">
            {t("probe.hint")}
          </p>
        </div>
      </div>
    );
  }

  const source = polytope.vertices[selectedVertex];
  const rotated = applyRotation(source, angles);
  const radius = Math.hypot(...source);
  return (
    <div className="vertex-readout">
      <div className="flex items-start justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] tracking-[0.13em] text-[var(--amber)]">
              VERTEX_{String(selectedVertex).padStart(2, "0")}
            </span>
            <span className="h-[3px] w-[3px] rounded-full bg-[var(--amber)]" />
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--faint)]">
              {t("probe.locked")}
            </span>
          </div>
          <div className="mt-1 text-[9px] text-[var(--faint)]">
            {t("probe.source")}
          </div>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="vertex-clear"
          aria-label={t("probe.clear")}
        >
          <RotateCcw size={10} />
        </button>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-1.5">
        {source.map((value, index) => (
          <div key={index} className="coordinate-cell">
            <span
              className="font-mono text-[9px]"
              style={{
                color: [
                  "var(--axis-x)",
                  "var(--axis-y)",
                  "var(--axis-z)",
                  "var(--axis-w)",
                ][index],
              }}
            >
              {["X", "Y", "Z", "W"][index]}
            </span>
            <span className="font-mono text-[10px] tabular-nums text-[var(--ink-dim)]">
              {formatSigned(value, 3)}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-2.5 flex items-center justify-between border-t border-[var(--line-soft)] pt-2.5">
        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--faint)]">
          |v| = <span className="text-[var(--muted)]">{radius.toFixed(3)}</span>
        </span>
        <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--faint)]">
          w′{" "}
          <span className="text-[var(--amber)]" title={t("probe.wTitle")}>
            {formatSigned(rotated[3] * polytope.modelScale, 2)}
          </span>
        </span>
      </div>
    </div>
  );
}

export function FormStats({ polytope }: { polytope: Polytope }) {
  const { t } = useLang();
  return (
    <div className="stats-grid">
      <Stat value={polytope.stats.vertices} label={t("stat.vertices")} />
      <Stat value={polytope.stats.edges} label={t("stat.edges")} />
      <Stat value={polytope.stats.faces} label={t("stat.faces")} />
      <Stat
        value={polytope.stats.cells}
        label={t("stat.cells")}
        accent={polytope.accent}
      />
    </div>
  );
}

export function FormFacts({ polytope }: { polytope: Polytope }) {
  const { t, lang } = useLang();
  const text = polytopeText(lang, polytope);
  const rows: [string, string][] = [
    [t("form.symmetry"), polytope.symmetryGroup],
    [t("form.order"), polytope.symmetryOrder.toLocaleString("en-US")],
    [t("form.dual"), text.dual],
    [t("form.vertexFigure"), text.vertexFigure],
  ];
  return (
    <>
      <div className="mt-2.5 flex items-center gap-2 border-t border-[var(--line-soft)] pt-2.5">
        <span className="h-[5px] w-[5px] rotate-45 border border-[var(--amber)] opacity-70" />
        <span className="text-[9px] leading-relaxed text-[var(--faint)]">
          {t("form.boundedBy", {
            n: polytope.stats.cells,
            cell: text.cellName,
          })}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-2 gap-x-3 gap-y-[5px]">
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex items-baseline justify-between gap-1 border-b border-[var(--line-soft)] pb-[4px]"
          >
            <span className="font-mono text-[6.5px] uppercase tracking-[0.08em] text-[var(--faint)]">
              {label}
            </span>
            <span
              className="truncate font-mono text-[7.5px] text-[var(--muted)]"
              title={value}
            >
              {value}
            </span>
          </div>
        ))}
      </div>
    </>
  );
}

export default function FormPanel({
  objectId,
  polytope,
  onSelectObject,
  selectedVertex,
  onClearSelected,
  angles,
}: {
  objectId: ObjectId;
  polytope: Polytope;
  onSelectObject: (id: ObjectId) => void;
  selectedVertex: number | null;
  onClearSelected: () => void;
  angles: PlaneTuple;
}) {
  const { t } = useLang();
  return (
    <aside className="side-panel form-panel" aria-label={t("form.panelAria")}>
      <div className="flex items-center justify-between border-b border-[var(--line-soft)] px-4 py-3">
        <div className="flex items-center gap-2">
          <Sparkles size={11} className="text-[var(--amber)]" />
          <span className="font-mono text-[8px] uppercase tracking-[0.19em] text-[var(--muted)]">
            {t("form.index")}
          </span>
        </div>
        <span className="font-mono text-[7.5px] uppercase tracking-[0.15em] text-[var(--faint)]">
          {t("form.count")}
        </span>
      </div>

      <div className="panel-scroll">
        <div className="px-2 pt-2">
          <ObjectRail objectId={objectId} onSelect={onSelectObject} />
        </div>

        <div className="px-4 pt-4">
          <SectionHeading
            index="01"
            title={t("form.geometry")}
            meta={t("form.exact")}
          />
          <FormStats polytope={polytope} />
          <FormFacts polytope={polytope} />
        </div>

        <div className="px-4 pt-5">
          <SectionHeading
            index="02"
            title={t("form.probe")}
            action={
              selectedVertex !== null ? (
                <span className="flex items-center gap-1 font-mono text-[8px] uppercase tracking-[0.1em] text-[var(--amber)]">
                  {t("form.active")} <ArrowUpRight size={9} />
                </span>
              ) : (
                <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-[var(--faint)]">
                  {t("form.idle")}
                </span>
              )
            }
          />
          <div className="mt-2.5">
            <VertexReadout
              polytope={polytope}
              selectedVertex={selectedVertex}
              angles={angles}
              onClear={onClearSelected}
            />
          </div>
        </div>

        <div className="px-4 py-5">
          <div className="method-note">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[7.5px] uppercase tracking-[0.17em] text-[var(--faint)]">
                {t("form.noteTitle")}
              </span>
              <span className="font-mono text-[7px] text-[var(--faint)]">
                R⁴ → R³ → R²
              </span>
            </div>
            <p className="mt-2 text-[9px] leading-[1.7] text-[var(--muted)]">
              {t("form.noteBody")}
            </p>
            <div className="mt-2.5 font-mono text-[8.5px] leading-relaxed text-[var(--faint)]">
              p′ = p<sub>xyz</sub> · d₄ / (d₄ − w)
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
