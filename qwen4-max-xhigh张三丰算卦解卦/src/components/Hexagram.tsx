import type { Bit } from "../data";
import { LINES } from "../data";
import { Icon } from "./Icons";

type Size = "sm" | "md" | "lg";
type Variant = "original" | "changed";

const DIMS: Record<Size, { barW: number; barH: number; gap: number; labelW: number; markerW: number; pad: number; font: number }> = {
  sm: { barW: 76, barH: 8, gap: 7, labelW: 0, markerW: 16, pad: 4, font: 9 },
  md: { barW: 112, barH: 11, gap: 9, labelW: 34, markerW: 20, pad: 5, font: 11 },
  lg: { barW: 156, barH: 14, gap: 12, labelW: 42, markerW: 26, pad: 7, font: 12 },
};

export interface HexagramFigureProps {
  bits: Bit[];
  variant: Variant;
  moving?: number[];
  size?: Size;
  showLabels?: boolean;
  highlightMoving?: boolean;
  selectedPos?: number | null;
  onSelect?: (pos: number) => void;
  tone?: "ink" | "paper";
  label: string;
  pulse?: boolean;
}

export function HexagramFigure({
  bits,
  variant,
  moving = [],
  size = "md",
  showLabels = true,
  highlightMoving = true,
  selectedPos = null,
  onSelect,
  tone = "paper",
  label,
  pulse = false,
}: HexagramFigureProps) {
  const d = DIMS[size];
  const labelW = showLabels ? d.labelW : 0;
  const W = d.pad * 2 + labelW + d.barW + d.markerW;
  const H = d.pad * 2 + d.barH * 6 + d.gap * 5;
  const yinGap = Math.round(d.barW * 0.22);
  const yinW = (d.barW - yinGap) / 2;

  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      className="hex-figure"
      data-tone={tone}
      role="img"
      aria-label={label}
      style={{ width: "100%", maxWidth: W, display: "block" }}
    >
      {LINES.map((line, i) => {
        const pos = 6 - i;
        const bit = bits[pos - 1];
        const isMoving = moving.includes(pos);
        const y = d.pad + i * (d.barH + d.gap);
        const x = d.pad + labelW;
        const cy = y + d.barH / 2;
        const selected = selectedPos === pos;
        const colorClass =
          isMoving && highlightMoving
            ? variant === "original"
              ? "hex-moving"
              : "hex-changed"
            : "hex-static";
        const interactive = Boolean(onSelect);
        const lineLabel = `${line.name}，${line.attr}，${line.state}${isMoving && variant === "original" ? "，动而变阴" : ""}`;
        return (
          <g
            key={pos}
            className={`hex-line-group${interactive ? " is-interactive" : ""}${selected ? " is-selected" : ""}`}
            role={interactive ? "button" : undefined}
            tabIndex={interactive ? 0 : undefined}
            aria-label={interactive ? lineLabel : undefined}
            aria-pressed={interactive ? selected : undefined}
            onClick={interactive ? () => onSelect?.(pos) : undefined}
            onKeyDown={
              interactive
                ? (e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onSelect?.(pos);
                    }
                  }
                : undefined
            }
          >
            {interactive && (
              <rect x={0} y={y - d.gap / 2} width={W} height={d.barH + d.gap} fill="transparent" />
            )}
            {selected && (
              <rect
                className="hex-select-ring"
                x={x - 5}
                y={y - 4}
                width={d.barW + 10}
                height={d.barH + 8}
                rx={3}
                fill="none"
              />
            )}
            {showLabels && (
              <text x={x - 8} y={cy} className="hex-label" fontSize={d.font} dominantBaseline="central" textAnchor="end">
                {line.name}
              </text>
            )}
            {bit === 1 ? (
              <rect className={`hex-line ${colorClass}`} x={x} y={y} width={d.barW} height={d.barH} rx={1.5} />
            ) : (
              <>
                <rect className={`hex-line ${colorClass}`} x={x} y={y} width={yinW} height={d.barH} rx={1.5} />
                <rect className={`hex-line ${colorClass}`} x={x + yinW + yinGap} y={y} width={yinW} height={d.barH} rx={1.5} />
              </>
            )}
            {variant === "original" && isMoving && (
              <g className={`hex-marker${highlightMoving ? " is-hot" : ""}${pulse ? " is-pulse" : ""}`}>
                <circle cx={x + d.barW + d.markerW / 2} cy={cy} r={d.barH * 0.42} fill="none" strokeWidth={1.6} />
              </g>
            )}
            {variant === "changed" && isMoving && highlightMoving && (
              <circle className="hex-changed-dot" cx={x + d.barW + d.markerW / 2} cy={cy} r={2.2} />
            )}
          </g>
        );
      })}
    </svg>
  );
}

export function HexagramPair({
  originalBits,
  changedBits,
  moving,
  size = "sm",
  tone = "ink",
  highlightMoving = true,
  pulse = false,
  onSelect,
  selectedPos,
}: {
  originalBits: Bit[];
  changedBits: Bit[];
  moving: number[];
  size?: Size;
  tone?: "ink" | "paper";
  highlightMoving?: boolean;
  pulse?: boolean;
  onSelect?: (pos: number) => void;
  selectedPos?: number | null;
}) {
  return (
    <div className="hex-pair" data-tone={tone}>
      <figure className="hex-pair-item">
        <figcaption>
          <span className="hex-pair-role">本卦</span>
          <span className="hex-pair-name">天风姤</span>
          <span className="hex-pair-no">44</span>
        </figcaption>
        <HexagramFigure
          bits={originalBits}
          variant="original"
          moving={moving}
          size={size}
          showLabels={false}
          highlightMoving={highlightMoving}
          tone={tone}
          label="本卦天风姤，自下而上：初爻阴，二至上五爻阳，二四上为动爻"
          pulse={pulse}
          onSelect={onSelect}
          selectedPos={selectedPos}
        />
      </figure>
      <div className="hex-pair-arrow" aria-hidden="true">
        <span className="hex-pair-moving">二·四·上</span>
        <Icon name="arrow-right" />
        <span className="hex-pair-note">老阳变阴</span>
      </div>
      <figure className="hex-pair-item">
        <figcaption>
          <span className="hex-pair-role">之卦</span>
          <span className="hex-pair-name">水山蹇</span>
          <span className="hex-pair-no">39</span>
        </figcaption>
        <HexagramFigure
          bits={changedBits}
          variant="changed"
          moving={moving}
          size={size}
          showLabels={false}
          highlightMoving={highlightMoving}
          tone={tone}
          label="之卦水山蹇，自下而上：初爻阴，二爻阴，三爻阳，四爻阴，五爻阳，上爻阴"
          onSelect={onSelect}
          selectedPos={selectedPos}
        />
      </figure>
    </div>
  );
}
