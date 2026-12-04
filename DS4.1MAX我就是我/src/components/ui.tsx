import type { ReactNode } from "react";

/* ————— Small line icons ————— */

type IconProps = { className?: string };

export function SearchIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      <circle cx="10.5" cy="10.5" r="6.5" />
      <path d="m15.5 15.5 5 5" strokeLinecap="round" />
    </svg>
  );
}

export function SunIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4" strokeLinecap="round" />
    </svg>
  );
}

export function MoonIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="M20.2 14.2A8.4 8.4 0 1 1 9.8 3.8a6.9 6.9 0 0 0 10.4 10.4Z" strokeLinejoin="round" />
    </svg>
  );
}

export function CloseIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="m6 6 12 12M18 6 6 18" strokeLinecap="round" />
    </svg>
  );
}

export function MenuIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="M3 7h18M3 12h18M3 17h18" strokeLinecap="round" />
    </svg>
  );
}

export function ArrowIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      <path d="m8 11 4 4 4-4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ExternalIcon({ className = "h-3 w-3" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" className={className} aria-hidden="true">
      <path d="M14 4h6v6M20 4l-8 8M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Checkmark({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
      <path d="m4 12.5 5.2 5L20 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function UpIcon({ className = "h-4 w-4" }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.3" className={className} aria-hidden="true">
      <path d="M12 20V5M6 11l6-6 6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/* ————— Brand mark ————— */

export function Mark({ className = "h-9 w-9" }: IconProps) {
  return (
    <svg viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="20" stroke="currentColor" strokeWidth="0.8" opacity="0.45" />
      <circle cx="24" cy="24" r="15.5" stroke="currentColor" strokeWidth="0.8" opacity="0.7" strokeDasharray="1 4" />
      <path d="M24 4v7M24 37v7M4 24h7M37 24h7" stroke="currentColor" strokeWidth="0.8" opacity="0.7" />
      <path d="M24 12 36 24 24 36 12 24Z" stroke="currentColor" strokeWidth="0.9" />
      <path d="M24 18.5 29.5 24 24 29.5 18.5 24Z" fill="currentColor" opacity="0.9" />
      <circle cx="24" cy="24" r="1.8" fill="var(--color-bg)" />
    </svg>
  );
}

/* ————— Astrolabe ————— */

export function Sigil({ className = "" }: { className?: string }) {
  const ticks = Array.from({ length: 72 });
  return (
    <svg viewBox="0 0 600 600" fill="none" className={`sigil-svg ${className}`} aria-hidden="true">
      <g className="spin-slow" style={{ transformBox: "view-box", transformOrigin: "center" }}>
        <circle cx="300" cy="300" r="291" stroke="var(--color-gold)" strokeOpacity="0.3" strokeWidth="0.8" />
        <circle cx="300" cy="300" r="282" stroke="var(--color-gold)" strokeOpacity="0.2" strokeWidth="0.6" strokeDasharray="2 7" />
        {ticks.map((_, i) => {
          const major = i % 6 === 0;
          return (
            <line
              key={i}
              x1="300"
              y1="9"
              x2="300"
              y2={major ? 25 : 16}
              stroke="var(--color-gold)"
              strokeOpacity={major ? 0.55 : 0.24}
              strokeWidth={major ? 1 : 0.6}
              transform={`rotate(${i * 5} 300 300)`}
            />
          );
        })}
        <circle cx="300" cy="300" r="232" stroke="var(--color-gold)" strokeOpacity="0.26" strokeWidth="0.7" />
        <path d="M300 68a232 232 0 0 1 164 68" stroke="var(--color-gold2)" strokeOpacity="0.55" strokeWidth="1" />
        <path d="M300 532a232 232 0 0 1-164-68" stroke="var(--color-gold2)" strokeOpacity="0.55" strokeWidth="1" />
        {Array.from({ length: 12 }).map((_, i) => {
          const a = (i * 30 * Math.PI) / 180;
          const x = 300 + Math.cos(a) * 232;
          const y = 300 + Math.sin(a) * 232;
          return <circle key={i} cx={x} cy={y} r="1.7" fill="var(--color-gold)" opacity="0.7" />;
        })}
      </g>

      <g className="spin-reverse" style={{ transformBox: "view-box", transformOrigin: "center" }}>
        <ellipse cx="300" cy="300" rx="258" ry="118" stroke="var(--color-gold)" strokeOpacity="0.3" strokeWidth="0.7" strokeDasharray="3 6" transform="rotate(27 300 300)" />
        <ellipse cx="300" cy="300" rx="258" ry="118" stroke="var(--color-gold)" strokeOpacity="0.16" strokeWidth="0.7" transform="rotate(-27 300 300)" />
        <circle cx="300" cy="300" r="205" stroke="var(--color-gold)" strokeOpacity="0.34" strokeWidth="0.7" strokeDasharray="1 5" />
      </g>

      <g className="spin-mid" style={{ transformBox: "view-box", transformOrigin: "center" }}>
        <path d="M300 77v34M300 489v34M77 300h34M489 300h34" stroke="var(--color-gold)" strokeOpacity="0.65" strokeWidth="1" />
        <circle cx="300" cy="300" r="174" stroke="var(--color-gold)" strokeOpacity="0.2" strokeWidth="0.7" />
        <path d="M300 126 474 300 300 474 126 300Z" stroke="var(--color-gold)" strokeOpacity="0.28" strokeWidth="0.7" />
        <path d="M300 175 425 300 300 425 175 300Z" stroke="var(--color-gold2)" strokeOpacity="0.4" strokeWidth="0.7" strokeDasharray="2 5" />
        <circle cx="300" cy="126" r="2.4" fill="var(--color-gold2)" />
        <circle cx="474" cy="300" r="2.4" fill="var(--color-gold2)" />
        <circle cx="300" cy="474" r="2.4" fill="var(--color-gold2)" />
        <circle cx="126" cy="300" r="2.4" fill="var(--color-gold2)" />
      </g>

      <g opacity="0.75">
        <circle cx="300" cy="300" r="138" stroke="var(--color-line)" strokeWidth="0.8" />
        <path d="M300 60v-18M300 540v18" stroke="var(--color-gold)" strokeOpacity="0.35" />
      </g>
    </svg>
  );
}

/* ————— Layout pieces ————— */

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <div className={`ornament ${className}`} aria-hidden="true">
      <span className="diamond" />
    </div>
  );
}

export function SectionHead({
  num,
  label,
  en,
  title,
  aside,
  stamp,
}: {
  num: string;
  label: string;
  en: string;
  title: ReactNode;
  aside: ReactNode;
  stamp?: string;
}) {
  return (
    <header className="section-head" data-reveal>
      <div>
        <div className="section-head-mark">
          <span className="section-head-index">{num}</span>
          <span className="section-head-en">{en}</span>
          <span className="diamond-fill" aria-hidden="true" />
          <span className="section-head-en" style={{ color: "var(--color-muted)" }}>
            {label}
          </span>
        </div>
        <h2 className="section-title">{title}</h2>
      </div>
      <div className="section-aside">
        {stamp ? <span className="stamp">{stamp}</span> : null}
        {aside}
      </div>
    </header>
  );
}

export function MetaLine({ items }: { items: { k: string; v: string }[] }) {
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 font-sans text-[0.6rem] tracking-[0.14em] text-faint">
      {items.map((item) => (
        <span key={item.k} className="inline-flex items-center gap-2">
          <span className="text-gold">{item.k}</span>
          <span className="text-muted">{item.v}</span>
        </span>
      ))}
    </div>
  );
}

export function Aeo({ children }: { children: ReactNode }) {
  return <span className="font-mono text-[0.68em] tracking-wider text-faint">{children}</span>;
}
