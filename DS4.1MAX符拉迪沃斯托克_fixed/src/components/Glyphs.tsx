import type { GlyphKind } from "../data/tour";

type IconProps = { className?: string };

const stroke = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function LandmarkGlyph({
  kind,
  className = "",
}: {
  kind: GlyphKind;
  className?: string;
}) {
  if (kind === "bridge" || kind === "russky") {
    return (
      <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
        <g {...stroke}>
          <path d="M8 64h104M8 70h104" opacity=".5" />
          <path d="M8 64c18-24 36-31 52-31s34 7 52 31" opacity=".75" />
          <path d="M34 63V27l14 36M86 63V27L72 63" />
          <path d="M14 64v-9M24 64v-15M34 64v-8M44 64v-14M54 64v-7M66 64v-7M76 64v-14M86 64v-8M96 64v-15M106 64v-9" opacity=".7" />
          <path d="M4 80h112" opacity=".22" />
          {kind === "russky" ? (
            <>
              <path d="M50 49c6 8 14 8 20 0" opacity=".6" />
              <circle cx="60" cy="22" r="1.6" fill="currentColor" stroke="none" />
            </>
          ) : (
            <path d="M18 76h84" opacity=".3" />
          )}
        </g>
      </svg>
    );
  }
  if (kind === "funicular") {
    return (
      <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
        <g {...stroke}>
          <path d="M14 74 94 24" />
          <path d="M22 78 101 28" opacity=".45" />
          <path d="M8 76h106" opacity=".35" />
          <rect x="36" y="48" width="18" height="14" rx="2" transform="rotate(-32 45 55)" />
          <rect x="67" y="31" width="18" height="14" rx="2" transform="rotate(-32 76 38)" />
          <path d="M20 80h16v-5H20zM88 30V18M88 18h16" opacity=".7" />
          <circle cx="97" cy="12" r="5" />
          <path d="M14 82h92" opacity=".2" />
        </g>
      </svg>
    );
  }
  if (kind === "station") {
    return (
      <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
        <g {...stroke}>
          <path d="M18 72h84" />
          <path d="M24 66V43h72v23" />
          <path d="M24 43 35 31h50l11 12" />
          <path d="M44 43v-6h32v6" opacity=".6" />
          <path d="M56 31V19h8v12M52 19h16" />
          <circle cx="60" cy="14" r="4.4" />
          <path d="M31 50h12M47 50h12M63 50h12M79 50h9M31 59h12M47 59h12M63 59h12M79 59h9" opacity=".7" />
          <path d="M14 72v-9M106 72v-9" opacity=".5" />
          <path d="M36 80h48" opacity=".4" />
        </g>
      </svg>
    );
  }
  if (kind === "lighthouse") {
    return (
      <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
        <g {...stroke}>
          <path d="M8 76c12-8 20-3 30-7 12 4 22-1 32 4 10-5 22 2 42 3" opacity=".7" />
          <path d="M46 70c3-13 4-26 6-35h16c2 9 3 22 6 35z" />
          <path d="M51 43h18M53 53h14M56 62h8" opacity=".7" />
          <path d="M48 35h24v-7H48zM54 28v-6h12v6" />
          <path d="M60 22v-6M54 16h12" />
          <path d="M54 16c-9-5-18-2-24 5M66 16c9-5 18-2 24 5" opacity=".5" />
          <path d="M6 80h108" opacity=".2" />
        </g>
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 90" className={className} aria-hidden="true">
      <g {...stroke}>
        <circle cx="60" cy="46" r="34" opacity=".35" />
        <circle cx="60" cy="46" r="25" opacity=".25" />
        <path d="M12 66h32M76 66h32M46 20l8 9M66 73l8-9" opacity=".55" />
        <path d="m60 18 8 24-8 8-8-8 8-24Z" />
        <path d="M60 50v22" />
        <path d="M48 60h24" opacity=".4" />
        <circle cx="60" cy="46" r="2.4" fill="currentColor" stroke="none" />
      </g>
    </svg>
  );
}

export const Icon = {
  Play: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M8.4 5.6v12.8L19 12 8.4 5.6Z" fill="currentColor" />
    </svg>
  ),
  Pause: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M8 5h2.6v14H8zM13.4 5H16v14h-2.6z" fill="currentColor" />
    </svg>
  ),
  Prev: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M6 5v14M19 5 9 12l10 7V5Z" {...stroke} />
    </svg>
  ),
  Next: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M18 5v14M5 5l10 7L5 19V5Z" {...stroke} />
    </svg>
  ),
  Sun: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" {...stroke} />
      <path d="M12 2v2.4M12 19.6V22M2 12h2.4M19.6 12H22M5 5l1.7 1.7M17.3 17.3 19 19M19 5l-1.7 1.7M6.7 17.3 5 19" {...stroke} />
    </svg>
  ),
  Dusk: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M3 17h18M5 20h14M8 17a4 4 0 1 1 8 0M12 3v3M5 8l2 1.4M19 8l-2 1.4" {...stroke} />
    </svg>
  ),
  Moon: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" {...stroke} />
    </svg>
  ),
  SoundOn: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z" {...stroke} />
      <path d="M15 9a4 4 0 0 1 0 6M17.5 6.5a7 7 0 0 1 0 11" {...stroke} />
    </svg>
  ),
  SoundOff: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4v-5Z" {...stroke} />
      <path d="m16 9 5 6M21 9l-5 6" {...stroke} />
    </svg>
  ),
  Tags: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="6" cy="7" r="2.2" {...stroke} />
      <circle cx="17" cy="16" r="2.2" {...stroke} />
      <path d="M8 8.6 15 14.4M6 9.2V19h6" {...stroke} opacity=".6" />
    </svg>
  ),
  Reset: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 10a8 8 0 1 1 2 7M4 4v6h6" {...stroke} />
    </svg>
  ),
  Close: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" {...stroke} />
    </svg>
  ),
  Arrow: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M5 19 19 5M9 5h10v10" {...stroke} />
    </svg>
  ),
  Archive: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 7h16v13H4zM3 4h18v3H3zM9 11h6" {...stroke} />
    </svg>
  ),
  Note: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M6 3h9l4 4v14H6V3Z" {...stroke} />
      <path d="M15 3v5h4M9 12h7M9 16h7" {...stroke} opacity=".65" />
    </svg>
  ),
  Expand: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" {...stroke} />
    </svg>
  ),
  Compass: ({ className }: IconProps) => (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="9" {...stroke} />
      <path d="m15.5 8.5-2 5-5 2 2-5 5-2Z" {...stroke} />
    </svg>
  ),
};
