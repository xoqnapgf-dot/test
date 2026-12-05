import type { SVGProps } from "react";

type P = SVGProps<SVGSVGElement>;
const base = (p: P) => ({
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
  ...p,
});

export function PlayIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M8 5.5 19 12 8 18.5Z" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function PauseIcon(p: P) {
  return (
    <svg {...base(p)}>
      <rect x="7" y="5" width="3.2" height="14" fill="currentColor" stroke="none" />
      <rect x="13.8" y="5" width="3.2" height="14" fill="currentColor" stroke="none" />
    </svg>
  );
}
export function SoundIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 9.5h3l4-3.2v11.4L7 14.5H4Z" />
      <path d="M15 8.5a5 5 0 0 1 0 7" />
      <path d="M17.8 5.8a8.6 8.6 0 0 1 0 12.4" />
    </svg>
  );
}
export function MutedIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 9.5h3l4-3.2v11.4L7 14.5H4Z" />
      <path d="m16 9 5 6M21 9l-5 6" />
    </svg>
  );
}
export function InfoIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="8.4" />
      <path d="M12 10.8V17M12 7.4v.5" />
    </svg>
  );
}
export function SunIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M18.7 5.3l-1.4 1.4M6.7 17.3l-1.4 1.4" />
    </svg>
  );
}
export function SectionIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M4 7.5 12 3l8 4.5v9L12 21l-8-4.5Z" />
      <path d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  );
}
export function WindIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3 8.5h9.5a2.5 2.5 0 1 0-2.5-2.5M3 12.5h14a2.5 2.5 0 1 1-2.5 2.5M3 16.5h6" />
    </svg>
  );
}
export function CameraIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M3.5 7.5h4l1.6-2.2h5.8L16.5 7.5h4v11h-17Z" />
      <circle cx="12" cy="13" r="3.5" />
    </svg>
  );
}
export function CompassIcon(p: P) {
  return (
    <svg {...base(p)}>
      <circle cx="12" cy="12" r="8.4" />
      <path d="m15.4 8.6-2 4.8-4.8 2 2-4.8Z" />
    </svg>
  );
}
export function ChevronDown(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m6 9.5 6 6 6-6" />
    </svg>
  );
}
export function ChevronUp(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m6 14.5 6-6 6 6" />
    </svg>
  );
}
export function ChevronRight(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m9.5 6 6 6-6 6" />
    </svg>
  );
}
export function CloseIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
export function ExpandIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M20 15v5h-5" />
    </svg>
  );
}
export function ArrowUpRight(p: P) {
  return (
    <svg {...base(p)}>
      <path d="M6.5 17.5 17.5 6.5M8 6.5h9.5V16" />
    </svg>
  );
}
export function LayersIcon(p: P) {
  return (
    <svg {...base(p)}>
      <path d="m12 3 9 5-9 5-9-5Z" />
      <path d="m3 12.5 9 5 9-5M3 16.5l9 5 9-5" />
    </svg>
  );
}
export function VolumeBars({ level, active }: { level: number; active: boolean }) {
  const bars = [0.42, 0.78, 1, 0.62];
  return (
    <span className="flex h-3 items-end gap-[2px]" aria-hidden>
      {bars.map((b, i) => (
        <span
          key={i}
          className="w-[2px] rounded-full bg-current transition-[height] duration-150"
          style={{ height: active ? `${Math.max(22, Math.min(100, (level * 900 + 12) * b))}%` : `${b * 35}%` }}
        />
      ))}
    </span>
  );
}
