import { useId } from "react";

/**
 * 日影 —— the page's through-line.
 * 书名「无光明昼」，卷三「日暮穷途」：a pale sun that sinks below the horizon as you read.
 * progress 0 → sun high in the grey sky; progress 1 → sun below the horizon.
 */
export function sunColor(p: number) {
  // pale bone light → dim blood → ember
  const a = [232, 227, 215];
  const b = [181, 68, 47];
  const c = [74, 30, 22];
  const lerp = (x: number[], y: number[], t: number) => x.map((v, i) => Math.round(v + (y[i] - v) * t));
  const rgb = p < 0.6 ? lerp(a, b, p / 0.6) : lerp(b, c, (p - 0.6) / 0.4);
  return `rgb(${rgb[0]}, ${rgb[1]}, ${rgb[2]})`;
}

export default function SunDial({ progress }: { progress: number }) {
  const uid = useId().replace(/:/g, "");
  const glowId = `sunGlow-${uid}`;
  const clipId = `aboveHorizon-${uid}`;
  const p = Math.max(0, Math.min(1, progress));
  const W = 200;
  const H = 74;
  const cx = W / 2;
  const horizon = 56;
  const R = 78;
  // angle (degrees): 84° (high) → 12° (just below the right horizon at the very end; touches the ridge ≈ 94%)
  const deg = 84 - p * 72;
  const rad = (deg * Math.PI) / 180;
  const sx = cx + R * Math.cos(rad) - 6;
  const sy = horizon + 22 - R * Math.sin(rad);
  const col = sunColor(p);
  const glow = Math.max(0, 1 - p * 1.15);
  const pct = Math.round(p * 100);
  const label = p > 0.97 ? "日暮穷途" : p > 0.66 ? "日暮" : p > 0.33 ? "日昃" : "昼";

  return (
    <div className="select-none" aria-label={`阅读进度 ${pct}%`} role="img">
      <svg width="100%" viewBox={`0 0 ${W} ${H}`} className="block overflow-visible">
        <defs>
          <radialGradient id={glowId}>
            <stop offset="0%" stopColor={col} stopOpacity={0.55 * glow} />
            <stop offset="100%" stopColor={col} stopOpacity={0} />
          </radialGradient>
          <clipPath id={clipId}>
            <rect x="-20" y="-40" width={W + 40} height={horizon + 40} />
          </clipPath>
        </defs>
        {/* the sun's path */}
        <path
          d={`M ${cx - R - 6} ${horizon + 22} A ${R} ${R} 0 0 1 ${cx + R - 6} ${horizon + 22}`}
          fill="none"
          stroke="rgba(232,227,215,0.12)"
          strokeDasharray="1.5 4"
          clipPath={`url(#${clipId})`}
        />
        <g clipPath={`url(#${clipId})`}>
          <circle cx={sx} cy={sy} r={22} fill={`url(#${glowId})`} />
          <circle cx={sx} cy={sy} r={5.2} fill={col} />
        </g>
        {/* horizon: a low ridge line */}
        <path
          d={`M 0 ${horizon} L 34 ${horizon - 3} L 52 ${horizon - 1} L 78 ${horizon - 6} L 96 ${horizon - 2} L 128 ${horizon - 4} L 150 ${horizon} L ${W} ${horizon - 1}`}
          fill="none"
          stroke="rgba(232,227,215,0.35)"
          strokeWidth="1"
        />
        <line x1="0" x2={W} y1={horizon + 0.5} y2={horizon + 0.5} stroke="rgba(232,227,215,0.08)" />
      </svg>
      <div className="mt-1.5 flex items-baseline justify-between">
        <span className="font-brush text-[17px] text-ink-dim" style={{ color: p > 0.5 ? col : undefined }}>
          {label}
        </span>
        <span className="font-mono text-[12px] tabular-nums tracking-wider text-ink-faint">已读 {pct}%</span>
      </div>
    </div>
  );
}
