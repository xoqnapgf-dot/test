import { motion } from "framer-motion";
import {
  Sunrise, Gem, Sprout, Egg, Scroll, Sparkles, Compass, CloudFog, Flame,
  Flower2, Wind, Music, Landmark, Eye, PartyPopper, Sun, MoveUp, Mountain,
  Tornado, Wheat, Hourglass, Waves, AudioLines, CloudLightning, MoonStar,
  CircleDot, Feather, Lock, Infinity as InfinityIcon, TrendingUp, Shell,
  Crown, Orbit, type LucideIcon,
} from "lucide-react";

const ICONS: Record<string, LucideIcon> = {
  sunrise: Sunrise, gem: Gem, sprout: Sprout, egg: Egg, scroll: Scroll,
  sparkles: Sparkles, compass: Compass, cloudFog: CloudFog, flame: Flame,
  flower: Flower2, wind: Wind, music: Music, landmark: Landmark, eye: Eye,
  partyPopper: PartyPopper, sun: Sun, moveUp: MoveUp, mountain: Mountain,
  tornado: Tornado, wheat: Wheat, hourglass: Hourglass, waves: Waves,
  audioLines: AudioLines, cloudLightning: CloudLightning, moonStar: MoonStar,
  circleDot: CircleDot, feather: Feather, lock: Lock, infinity: InfinityIcon,
  trendingUp: TrendingUp, shell: Shell, yinYang: Orbit, crown: Crown,
};

export function HeavenIcon({ name, className, size = 18 }: { name: string; className?: string; size?: number }) {
  const C = ICONS[name] ?? Sparkles;
  return <C className={className} size={size} strokeWidth={1.5} aria-hidden />;
}

/** 朱文方印 */
export function SealStamp({
  char, size = 56, color = "#b03a2e", className = "",
}: { char: string; size?: number; color?: string; className?: string }) {
  return (
    <div
      className={`seal-stamp relative grid place-items-center select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden
    >
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full">
        <rect x="5" y="5" width="90" height="90" rx="10" fill={color} opacity="0.92" />
        <rect x="12" y="12" width="76" height="76" rx="6" fill="none" stroke="#f5e9d0" strokeWidth="2.4" opacity="0.85" />
        {/* 印面斑驳 */}
        <circle cx="22" cy="30" r="2.4" fill="#f5e9d0" opacity="0.25" />
        <circle cx="80" cy="70" r="3" fill="#f5e9d0" opacity="0.2" />
        <circle cx="70" cy="20" r="1.8" fill="#f5e9d0" opacity="0.3" />
        <path d="M8 60 q4 3 0 8" stroke="#f5e9d0" strokeWidth="1.6" fill="none" opacity="0.2" />
      </svg>
      <span
        className="relative font-brush leading-none"
        style={{ fontSize: size * 0.56, color: "#f7edd8", textShadow: "0 0 6px rgba(0,0,0,.25)" }}
      >
        {char}
      </span>
    </div>
  );
}

/** 旋转八卦环（线刻风） */
export function BaguaRing({
  size = 340, color = "currentColor", opacity = 0.35, duration = 90, className = "",
}: { size?: number; color?: string; opacity?: number; duration?: number; className?: string }) {
  // 八卦爻象：乾兑离震巽坎艮坤（自内向外三爻，1 为阳爻）
  const gua = [
    [1, 1, 1], [1, 1, 0], [1, 0, 1], [1, 0, 0],
    [0, 1, 1], [0, 1, 0], [0, 0, 1], [0, 0, 0],
  ];
  return (
    <motion.svg
      viewBox="0 0 200 200"
      width={size}
      height={size}
      className={className}
      style={{ opacity }}
      animate={{ rotate: 360 }}
      transition={{ duration, repeat: Infinity, ease: "linear" }}
      aria-hidden
    >
      <circle cx="100" cy="100" r="97" fill="none" stroke={color} strokeWidth="0.6" />
      <circle cx="100" cy="100" r="88" fill="none" stroke={color} strokeWidth="0.4" strokeDasharray="1.5 3" />
      <circle cx="100" cy="100" r="52" fill="none" stroke={color} strokeWidth="0.5" />
      {gua.map((g, i) => {
        const a = (i * 45 - 90) * (Math.PI / 180);
        const cx = 100 + Math.cos(a) * 70;
        const cy = 100 + Math.sin(a) * 70;
        return (
          <g key={i} transform={`translate(${cx} ${cy}) rotate(${i * 45})`}>
            {g.map((yao, j) => {
              const y = (j - 1) * 6;
              return yao ? (
                <rect key={j} x="-11" y={y - 1.4} width="22" height="2.8" fill={color} />
              ) : (
                <g key={j}>
                  <rect x="-11" y={y - 1.4} width="9.4" height="2.8" fill={color} />
                  <rect x="1.6" y={y - 1.4} width="9.4" height="2.8" fill={color} />
                </g>
              );
            })}
          </g>
        );
      })}
    </motion.svg>
  );
}

/** 太极图 */
export function Taiji({ size = 80, className = "", light = "#f2e8d5", dark = "#1a1410" }: { size?: number; className?: string; light?: string; dark?: string }) {
  return (
    <motion.svg
      viewBox="0 0 100 100" width={size} height={size} className={className}
      animate={{ rotate: 360 }} transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
      aria-hidden
    >
      <circle cx="50" cy="50" r="48" fill={dark} stroke={light} strokeWidth="1" />
      <path d="M50 2 A48 48 0 0 1 50 98 A24 24 0 0 1 50 50 A24 24 0 0 0 50 2" fill={light} />
      <circle cx="50" cy="26" r="7" fill={dark} />
      <circle cx="50" cy="74" r="7" fill={light} />
    </motion.svg>
  );
}

/** 祥云分隔线 */
export function CloudDivider({ color = "currentColor", className = "" }: { color?: string; className?: string }) {
  return (
    <svg viewBox="0 0 320 28" className={`h-6 w-64 ${className}`} fill="none" aria-hidden>
      <path d="M8 14 H118" stroke={color} strokeWidth="0.8" opacity="0.6" />
      <path d="M202 14 H312" stroke={color} strokeWidth="0.8" opacity="0.6" />
      <path
        d="M132 17 c-6 0 -9 -4 -7 -8 c2 -4 8 -4 10 -1 c1 -5 8 -7 12 -3 c3 -4 10 -4 12 1 c5 -2 10 2 8 7 c-1 4 -6 5 -9 4"
        stroke={color} strokeWidth="1.1" strokeLinecap="round"
      />
      <path d="M170 12 c6 -1 12 2 14 6 M176 8 c5 0 9 2 11 5" stroke={color} strokeWidth="0.9" strokeLinecap="round" opacity="0.8" />
      <circle cx="126" cy="14" r="1.4" fill={color} />
      <circle cx="194" cy="14" r="1.4" fill={color} />
    </svg>
  );
}

/** 回纹角框（四角 L 形 + 内折） */
export function CornerFrame({ color = "currentColor", className = "" }: { color?: string; className?: string }) {
  const c: React.CSSProperties = { borderColor: color };
  return (
    <div className={`pointer-events-none absolute inset-0 ${className}`} aria-hidden>
      <span className="absolute left-0 top-0 h-6 w-6 border-l-2 border-t-2 opacity-70" style={c} />
      <span className="absolute right-0 top-0 h-6 w-6 border-r-2 border-t-2 opacity-70" style={c} />
      <span className="absolute bottom-0 left-0 h-6 w-6 border-b-2 border-l-2 opacity-70" style={c} />
      <span className="absolute bottom-0 right-0 h-6 w-6 border-b-2 border-r-2 opacity-70" style={c} />
      <span className="absolute left-[7px] top-[7px] h-2.5 w-2.5 border-l border-t opacity-50" style={c} />
      <span className="absolute right-[7px] top-[7px] h-2.5 w-2.5 border-r border-t opacity-50" style={c} />
      <span className="absolute bottom-[7px] left-[7px] h-2.5 w-2.5 border-b border-l opacity-50" style={c} />
      <span className="absolute bottom-[7px] right-[7px] h-2.5 w-2.5 border-b border-r opacity-50" style={c} />
    </div>
  );
}

/** 竖排字 —— 逐字堆叠实现，不依赖字体竖排度量。
    任何系统 / 任何回退字体下都不会叠字、不塌缩；空格作半字留白。 */
export function VText({
  text,
  gap = "0.16em",
  className = "",
  style,
}: {
  text: string;
  gap?: string;
  className?: string;
  style?: React.CSSProperties;
}) {
  return (
    <span
      className={`inline-flex flex-col items-center ${className}`}
      style={{ gap, ...style }}
      role="text"
      aria-label={text}
    >
      {[...text].map((ch, i) =>
        ch === " " ? (
          <span key={i} aria-hidden style={{ height: "0.45em" }} />
        ) : (
          <span key={i} aria-hidden style={{ lineHeight: 1, letterSpacing: 0 }}>
            {ch}
          </span>
        )
      )}
    </span>
  );
}