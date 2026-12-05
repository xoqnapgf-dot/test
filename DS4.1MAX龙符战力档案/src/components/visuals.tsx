import { useId } from "react";
import { cn } from "../utils/cn";

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="1" y="1" width="62" height="62" rx="3" fill="none" stroke="currentColor" strokeOpacity="0.35" />
      <rect x="6" y="6" width="52" height="52" fill="none" stroke="currentColor" strokeOpacity="0.14" />
      <path
        d="M20 46V23c0-4 3-7 8-7h8c7 0 12 5 12 12 0 8-6 13-14 13h-8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.1"
        strokeLinecap="round"
      />
      <path d="M26 41v9" stroke="#c65641" strokeWidth="3" strokeLinecap="round" />
      <circle cx="44" cy="45" r="3" fill="#c65641" />
      <path d="M11 13h3M11 16v-3M53 51h-3M53 48v3" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}

export function OrbitSeal({ className }: { className?: string }) {
  const uid = useId().replace(/[:]/g, "");
  const topArc = `topArc-${uid}`;
  const bottomArc = `bottomArc-${uid}`;
  const glow = `orbitGlow-${uid}`;
  const trigrams = ["乾", "兑", "离", "震", "巽", "坎", "艮", "坤"];
  return (
    <div className={cn("relative aspect-square w-full", className)} aria-hidden="true">
      <div className="absolute inset-[20%] rounded-full bg-gold/10 blur-3xl" />
      <svg viewBox="0 0 400 400" className="relative h-full w-full overflow-visible">
        <defs>
          <radialGradient id={glow} cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#c9a96a" stopOpacity="0.13" />
            <stop offset="70%" stopColor="#c9a96a" stopOpacity="0.02" />
            <stop offset="100%" stopColor="#c9a96a" stopOpacity="0" />
          </radialGradient>
          <path id={topArc} d="M 84 200 A 116 116 0 0 1 316 200" fill="none" />
          <path id={bottomArc} d="M 316 200 A 116 116 0 0 1 84 200" fill="none" />
        </defs>
        <circle cx="200" cy="200" r="188" fill={`url(#${glow})`} />
        <circle cx="200" cy="200" r="180" fill="none" stroke="#c9a96a" strokeOpacity="0.17" />
        <circle cx="200" cy="200" r="152" fill="none" stroke="#c9a96a" strokeOpacity="0.1" />
        <circle
          cx="200"
          cy="200"
          r="166"
          fill="none"
          stroke="#c9a96a"
          strokeOpacity="0.44"
          strokeWidth="0.7"
          strokeDasharray="1 7"
          className="animate-spin-slow origin-center"
        />
        <circle
          cx="200"
          cy="200"
          r="134"
          fill="none"
          stroke="#82a58e"
          strokeOpacity="0.3"
          strokeWidth="0.7"
          strokeDasharray="20 8 2 8"
          className="animate-spin-reverse origin-center"
        />
        <circle cx="200" cy="200" r="104" fill="none" stroke="#c9a96a" strokeOpacity="0.24" />
        <circle cx="200" cy="200" r="96" fill="none" stroke="#c9a96a" strokeOpacity="0.08" />

        {trigrams.map((t, i) => {
          const angle = (i / 8) * Math.PI * 2 - Math.PI / 2;
          const x = 200 + Math.cos(angle) * 166;
          const y = 200 + Math.sin(angle) * 166;
          return (
            <text
              key={t}
              x={x}
              y={y + 3.5}
              textAnchor="middle"
              fill="#c9a96a"
              fillOpacity="0.72"
              fontSize="10"
              fontFamily="'Noto Serif SC', serif"
              letterSpacing="1"
            >
              {t}
            </text>
          );
        })}

        <g opacity="0.55">
          <path d="M200 16v14M200 370v14M16 200h14M370 200h14" stroke="#c9a96a" strokeWidth="0.8" />
          <circle cx="200" cy="30" r="2.2" fill="#c65641" />
          <circle cx="368" cy="200" r="1.6" fill="#c9a96a" />
          <circle cx="200" cy="368" r="1.4" fill="#82a58e" />
          <circle cx="30" cy="200" r="1.4" fill="#c9a96a" />
        </g>

        <g>
          <rect x="148" y="148" width="104" height="104" fill="#0a0e0b" fillOpacity="0.86" stroke="#c9a96a" strokeOpacity="0.55" />
          <rect x="155" y="155" width="90" height="90" fill="none" stroke="#c9a96a" strokeOpacity="0.18" />
          <text
            x="200"
            y="221"
            textAnchor="middle"
            fill="#e4cd99"
            fontSize="62"
            fontFamily="'Ma Shan Zheng', 'Noto Serif SC', serif"
          >
            龍
          </text>
          <rect x="255" y="238" width="18" height="18" fill="#c65641" fillOpacity="0.92" />
          <text x="264" y="251" textAnchor="middle" fill="#f1decf" fontSize="10" fontFamily="'Noto Serif SC', serif">
            符
          </text>
        </g>

        <text fill="#c9a96a" fillOpacity="0.42" fontSize="7.5" letterSpacing="4" fontFamily="'Cormorant Garamond', 'Noto Serif SC', serif">
          <textPath href={`#${topArc}`} startOffset="50%" textAnchor="middle">
            THE ORDER OF HEAVEN
          </textPath>
        </text>
        <text fill="#82a58e" fillOpacity="0.45" fontSize="7" letterSpacing="3.4" fontFamily="'Cormorant Garamond', 'Noto Serif SC', serif">
          <textPath href={`#${bottomArc}`} startOffset="50%" textAnchor="middle">
            COSMOLOGY · ARCHIVE · 01
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export function StarField({ className }: { className?: string }) {
  const stars = Array.from({ length: 44 }, (_, i) => {
    const angle = (i * 137.508 * Math.PI) / 180;
    const radius = 12 + ((i * 47) % 88);
    return {
      x: 50 + Math.cos(angle) * radius * 0.72,
      y: 50 + Math.sin(angle) * radius * 0.58,
      r: i % 9 === 0 ? 1.3 : i % 4 === 0 ? 0.9 : 0.55,
      o: 0.16 + ((i * 13) % 40) / 100,
    };
  });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className={cn("pointer-events-none absolute inset-0 h-full w-full", className)} aria-hidden="true">
      {stars.map((s, i) => (
        <circle key={i} cx={s.x} cy={s.y} r={s.r * 0.22} fill={i % 11 === 0 ? "#c65641" : "#d9cba9"} opacity={s.o} />
      ))}
    </svg>
  );
}

const chain = [
  { name: "微尘", sub: "基本单位", accent: false },
  { name: "小千", sub: "×1,000", accent: false },
  { name: "中千", sub: "累计 ×10⁶", accent: false },
  { name: "大千", sub: "断层", accent: true },
  { name: "天元", sub: "1 元 = 1 大千", accent: false },
  { name: "天界", sub: "质变", accent: false },
];

export function WorldChain({ compact = false }: { compact?: boolean }) {
  return (
    <div className={cn("relative", compact ? "py-2" : "py-4")}>
      <div className="absolute left-[7%] right-[7%] top-[27px] h-px bg-gradient-to-r from-gold/20 via-gold/45 to-gold/20 md:top-[31px]" />
      <div className="relative flex items-start justify-between gap-0">
        {chain.map((node, i) => (
          <div key={node.name} className="group flex min-w-0 flex-1 flex-col items-center text-center">
            <div
              className={cn(
                "relative z-10 flex h-6 w-6 items-center justify-center rounded-full border transition-colors",
                node.accent
                  ? "border-cinnabar/70 bg-ink-900 text-cinnabar-2"
                  : "border-gold/45 bg-ink-900 text-gold group-hover:border-gold-2"
              )}
            >
              {node.accent ? (
                <span className="block h-[7px] w-[7px] rotate-45 border border-current" />
              ) : (
                <span className="block h-1 w-1 rounded-full bg-current" />
              )}
            </div>
            <p
              className={cn(
                "mt-3 whitespace-nowrap text-[12.5px] tracking-[0.06em] md:text-[13.5px]",
                node.accent ? "text-cinnabar-2" : "text-parchment"
              )}
            >
              {node.name}
            </p>
            <p className="mt-1 hidden text-[9.5px] tracking-[0.03em] text-faint sm:block">{node.sub}</p>
            {i < chain.length - 1 && (
              <span className="absolute top-[24px] h-[3px] w-[3px] rounded-full bg-gold/50 md:top-[28px]" style={{ left: `${(i + 0.5) * (100 / chain.length)}%` }} />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function InkSignature({ className }: { className?: string }) {
  const raw = useId();
  const gradientId = `sig-${raw.replace(/[:]/g, "")}`;
  return (
    <svg viewBox="0 0 260 48" className={cn("w-full", className)} fill="none" aria-hidden="true">
      <path
        d="M2 30c31-14 51 8 76-1 20-7 22-21 38-15 17 7 1 26 21 25 22-1 28-24 48-18 15 5 11 19 30 14 14-4 22-11 43-14"
        stroke={`url(#${gradientId})`}
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path d="M216 40c9-2 18-2 26 0M190 44c6-1 12-1 18 0" stroke="#c65641" strokeOpacity="0.55" strokeWidth="0.9" />
      <defs>
        <linearGradient id={gradientId} x1="0" x2="260" gradientUnits="userSpaceOnUse">
          <stop stopColor="#c9a96a" stopOpacity="0.05" />
          <stop offset="0.4" stopColor="#c9a96a" stopOpacity="0.7" />
          <stop offset="1" stopColor="#c9a96a" stopOpacity="0.12" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function VerdictStamp({ className }: { className?: string }) {
  const raw = useId();
  const arcId = `stampArc-${raw.replace(/[:]/g, "")}`;
  return (
    <div className={cn("relative flex h-[122px] w-[122px] items-center justify-center", className)} aria-hidden="true">
      <svg viewBox="0 0 140 140" className="absolute inset-0 h-full w-full">
        <circle cx="70" cy="70" r="58" fill="none" stroke="#c65641" strokeOpacity="0.55" />
        <circle cx="70" cy="70" r="52" fill="none" stroke="#c65641" strokeOpacity="0.24" strokeDasharray="2 4" />
        <path id={arcId} d="M 70 70 m -43 0 a 43 43 0 1 1 86 0 a 43 43 0 1 1 -86 0" fill="none" />
        <text fill="#c65641" fontSize="8.4" letterSpacing="2.6" fontFamily="'Cormorant Garamond', 'Noto Serif SC', serif">
          <textPath href={`#${arcId}`} startOffset="2%">
            EVIDENCE · CHAIN · EVIDENCE · CHAIN ·
          </textPath>
        </text>
      </svg>
      <div className="relative flex flex-col items-center">
        <span className="font-display text-[28px] leading-none text-cinnabar-2">存疑</span>
        <span className="mt-1.5 text-[8px] tracking-[0.22em] text-cinnabar/80">UNRESOLVED</span>
      </div>
    </div>
  );
}

export function CharacterSigil({
  glyph,
  tone = "gold",
  size = 44,
  className,
  watermark = false,
}: {
  glyph: string;
  tone?: "gold" | "jade" | "cinnabar" | "slate";
  size?: number;
  className?: string;
  watermark?: boolean;
}) {
  const raw = useId();
  const uid = raw.replace(/[:]/g, "");
  const colors = {
    gold: { line: "#c9a96a", bright: "#e4cd99", deep: "#7d6338" },
    jade: { line: "#82a58e", bright: "#b6d2bf", deep: "#4d6a58" },
    cinnabar: { line: "#c65641", bright: "#e59a86", deep: "#7d3526" },
    slate: { line: "#8d99a8", bright: "#c5ced8", deep: "#555f6b" },
  }[tone];
  const grad = `sigilGrad-${uid}`;
  const ticks = Array.from({ length: 12 }, (_, i) => i);

  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={cn(watermark ? "opacity-[0.16]" : "", className)}
      aria-hidden="true"
    >
      <defs>
        <radialGradient id={grad} cx="50%" cy="45%" r="55%">
          <stop offset="0%" stopColor={colors.bright} stopOpacity="0.26" />
          <stop offset="65%" stopColor={colors.line} stopOpacity="0.06" />
          <stop offset="100%" stopColor={colors.deep} stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="47" fill={`url(#${grad})`} />
      <circle cx="50" cy="50" r="46" fill="none" stroke={colors.line} strokeOpacity="0.55" />
      <circle cx="50" cy="50" r="41" fill="none" stroke={colors.line} strokeOpacity="0.2" strokeDasharray="2 3" />
      <path d="M50 6 L94 50 L50 94 L6 50 Z" fill="none" stroke={colors.line} strokeOpacity="0.28" />
      {ticks.map((tick) => {
        const angle = (tick / ticks.length) * Math.PI * 2 - Math.PI / 2;
        const x1 = 50 + Math.cos(angle) * 43;
        const y1 = 50 + Math.sin(angle) * 43;
        const x2 = 50 + Math.cos(angle) * (tick % 3 === 0 ? 37 : 39.5);
        const y2 = 50 + Math.sin(angle) * (tick % 3 === 0 ? 37 : 39.5);
        return <line key={tick} x1={x1} y1={y1} x2={x2} y2={y2} stroke={colors.line} strokeOpacity={tick % 3 === 0 ? 0.65 : 0.28} strokeWidth={tick % 3 === 0 ? 1 : 0.6} />;
      })}
      <circle cx="50" cy="50" r="31" fill="none" stroke={colors.line} strokeOpacity="0.35" />
      <circle cx="50" cy="50" r="27" fill="#0a0e0b" fillOpacity={watermark ? 0.2 : 0.65} />
      <text
        x="50"
        y="61"
        textAnchor="middle"
        fill={colors.bright}
        fontSize="30"
        fontFamily="'Ma Shan Zheng', 'Noto Serif SC', serif"
      >
        {glyph}
      </text>
      <rect x="69" y="69" width="9" height="9" fill={colors.line} fillOpacity="0.75" transform="rotate(45 73.5 73.5)" />
      <path d="M50 0v5M50 95v5M0 50h5M95 50h5" stroke={colors.line} strokeOpacity="0.5" strokeWidth="0.8" />
    </svg>
  );
}
