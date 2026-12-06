interface IconProps {
  className?: string;
  size?: number;
}

/** 朱砂方印（纯向量篆意框，用于卷首题签） */
export function CinnabarSeal({
  chars = "三清考",
  className = "",
}: {
  chars?: string;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center justify-center border-[1.5px] border-[#9e2d22] text-[#9e2d22] bg-[#9e2d22]/[0.06] font-editorial font-bold select-none px-1.5 py-1 text-[12px] leading-none tracking-[0.14em] ${className}`}
      style={{
        boxShadow: "inset 0 0 0 1px rgba(158, 45, 34, 0.35)",
      }}
      aria-hidden="true"
    >
      {chars}
    </span>
  );
}

/** 碑角记号徽饰（代表书生在碑角划的记号 A ∩ V_α，ratio 控制记号截断长度） */
export function SteleNotchGlyph({
  ratio = 1,
  color = "currentColor",
  className = "",
  label,
}: {
  ratio?: number;
  color?: string;
  className?: string;
  label?: string;
}) {
  const clamped = Math.max(0.18, Math.min(1, ratio));
  const markLen = 20 * clamped;
  return (
    <svg
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-label={label}
      role={label ? "img" : undefined}
      aria-hidden={label ? undefined : true}
    >
      <path
        d="M5 4 H21 L27 10 V28 H5 Z"
        stroke={color}
        strokeWidth="1.4"
        fill="none"
        opacity="0.85"
      />
      <path
        d="M21 4 V10 H27"
        stroke={color}
        strokeWidth="1.1"
        opacity="0.45"
      />
      {/* 碑角刻痕：随 α 缩小而截短 */}
      <line
        x1={10}
        y1={24}
        x2={10}
        y2={24 - markLen * 0.7}
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="square"
      />
      <line
        x1={15}
        y1={24}
        x2={15}
        y2={24 - markLen * 0.45}
        stroke={color}
        strokeWidth="1.2"
        opacity="0.65"
      />
    </svg>
  );
}

export function ScrollMenuIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <line x1="3" y1="5" x2="17" y2="5" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3" y1="10" x2="14" y2="10" stroke="currentColor" strokeWidth="1.5" />
      <line x1="3" y1="15" x2="17" y2="15" stroke="currentColor" strokeWidth="1.5" />
      <rect x="15.5" y="8.5" width="2" height="3" fill="currentColor" />
    </svg>
  );
}

export function CloseIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <line x1="4.5" y1="4.5" x2="15.5" y2="15.5" stroke="currentColor" strokeWidth="1.6" />
      <line x1="15.5" y1="4.5" x2="4.5" y2="15.5" stroke="currentColor" strokeWidth="1.6" />
    </svg>
  );
}

export function SwordIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <path d="M10 2 L11.6 13 H8.4 L10 2 Z" stroke="currentColor" strokeWidth="1.3" fill="currentColor" fillOpacity="0.14" />
      <line x1="5.5" y1="13" x2="14.5" y2="13" stroke="currentColor" strokeWidth="1.6" />
      <line x1="10" y1="13" x2="10" y2="18" stroke="currentColor" strokeWidth="1.6" />
      <circle cx="10" cy="18.2" r="1.1" fill="currentColor" />
    </svg>
  );
}

export function PearlIcon({ className = "", size = 18 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 20 20" fill="none" className={className} aria-hidden="true">
      <circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.1" strokeDasharray="2 2" opacity="0.6" />
      <circle cx="10" cy="10" r="4.5" stroke="currentColor" strokeWidth="1.4" fill="currentColor" fillOpacity="0.15" />
      <circle cx="8.8" cy="8.8" r="1.2" fill="currentColor" />
    </svg>
  );
}

export function ExpandIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M11 3H15V7M7 15H3V11M15 3L10.5 7.5M3 15L7.5 10.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

export function RefreshIcon({ className = "", size = 15 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M14.5 9a5.5 5.5 0 1 1-1.35-3.6M14.5 3.5v2.8h-2.8" stroke="currentColor" strokeWidth="1.45" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FlipIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M3 6.5h11.5l-2.8-2.8M15 11.5H3.5l2.8 2.8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronDownIcon({ className = "", size = 16 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 18 18" fill="none" className={className} aria-hidden="true">
      <path d="M4.5 6.75L9 11.25L13.5 6.75" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** 宋刻云头分隔线 */
export function CloudDivider({
  label,
  accent = "var(--rule-strong)",
}: {
  label?: string;
  accent?: string;
}) {
  return (
    <div className="flex items-center justify-center gap-3 my-8 select-none" aria-hidden={!label}>
      <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, transparent, ${accent})` }} />
      <svg width="24" height="10" viewBox="0 0 24 10" fill="none" aria-hidden="true">
        <path d="M1 5 H7 L12 1.5 L17 5 H23 L17 5 L12 8.5 L7 5" stroke={accent} strokeWidth="1.1" />
        <circle cx="12" cy="5" r="1.3" fill={accent} />
      </svg>
      {label && (
        <span className="font-ui text-xs tracking-[0.2em] text-[var(--ink-muted)] px-1">{label}</span>
      )}
      <svg width="24" height="10" viewBox="0 0 24 10" fill="none" aria-hidden="true">
        <path d="M1 5 H7 L12 1.5 L17 5 H23 L17 5 L12 8.5 L7 5" stroke={accent} strokeWidth="1.1" />
        <circle cx="12" cy="5" r="1.3" fill={accent} />
      </svg>
      <span className="h-px flex-1" style={{ background: `linear-gradient(270deg, transparent, ${accent})` }} />
    </div>
  );
}
