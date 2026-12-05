import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

const base = {
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.4,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function PlayIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8.5 5.6 18 12l-9.5 6.4V5.6Z" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function PauseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <rect x="7" y="5.5" width="3.1" height="13" rx="0.5" fill="currentColor" stroke="none" />
      <rect x="13.9" y="5.5" width="3.1" height="13" rx="0.5" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function VolumeIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 9.2h3.4L12 5.4v13.2L7.4 14.8H4V9.2Z" />
      <path d="M15.3 8.2a5.2 5.2 0 0 1 0 7.6M17.8 5.8a8.5 8.5 0 0 1 0 12.4" />
    </svg>
  );
}

export function VolumeOffIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 9.2h3.4L12 5.4v13.2L7.4 14.8H4V9.2Z" />
      <path d="m16 9.5 5 5M21 9.5l-5 5" />
    </svg>
  );
}

export function ExpandIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M8.8 4.2H4.2v4.6M15.2 4.2h4.6v4.6M19.8 15.2v4.6h-4.6M8.8 19.8H4.2v-4.6" />
    </svg>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="8.3" />
      <path d="m15.5 8.5-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z" />
    </svg>
  );
}

export function SlidersIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 7h7M15 7h5M4 17h4M12 17h8M4 12h12M20 12h.01" />
      <circle cx="13" cy="7" r="2" />
      <circle cx="10" cy="17" r="2" />
      <circle cx="18" cy="12" r="2" />
    </svg>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m12 3.5 8.5 4.3L12 12.2 3.5 7.8 12 3.5Z" />
      <path d="m4 12 8 4.1 8-4.1M4 16.3l8 4.1 8-4.1" />
    </svg>
  );
}

export function SunIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <circle cx="12" cy="12" r="3.7" />
      <path d="M12 2.6v2.2M12 19.2v2.2M4.8 4.8l1.5 1.5M17.7 17.7l1.5 1.5M2.6 12h2.2M19.2 12h2.2M4.8 19.2l1.5-1.5M17.7 6.3l1.5-1.5" />
    </svg>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="m5 5 14 14M19 5 5 19" />
    </svg>
  );
}

export function ArrowUpRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M6.2 17.8 17.8 6.2M8.2 6.2h9.6v9.6" />
    </svg>
  );
}

export function ArrowRight(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.5 12h15M14 6.5l5.5 5.5-5.5 5.5" />
    </svg>
  );
}

export function ResetIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4.6 10.5a7.7 7.7 0 1 1 1.7 6.4" />
      <path d="M4.4 4.9v5.8h5.8" />
    </svg>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <svg {...base} {...props}>
      <path d="M4 8h16M4 16h16" />
    </svg>
  );
}

export function SoundWave({ active = false }: { active?: boolean }) {
  return (
    <span className="sound-wave" aria-hidden={!active}>
      {[0, 1, 2, 3].map((i) => (
        <span key={i} style={{ animationDelay: `${i * 0.16}s` }} className={active ? "is-live" : ""} />
      ))}
    </span>
  );
}
