import React from 'react';
import { computeSquareImgStyle } from '../game/portraits';

/** 精准头部裁切方形头像（与战场 Canvas 方形棋子逐像素同源） */
export const SquarePortrait: React.FC<{
  artKey: string;
  alt: string;
  className?: string;
}> = ({ artKey, alt, className = '' }) => {
  const st = computeSquareImgStyle(artKey);
  return (
    <div className={`relative overflow-hidden bg-[#151820] ${className}`}>
      <img
        src={st.src}
        alt={alt}
        draggable={false}
        style={{
          position: 'absolute',
          width: st.width,
          maxWidth: 'none',
          height: 'auto',
          left: st.left,
          top: st.top,
        }}
        className="pointer-events-none select-none"
      />
    </div>
  );
};

/** 精致古铜 / 霜银四角 L 型镶嵌角饰（赋予面板实体牌匣雕琢感） */
export const CornerBrackets: React.FC<{
  tone?: 'gold' | 'silver' | 'crimson';
  size?: number;
  inset?: number;
}> = ({ tone = 'gold', size = 8, inset = -1 }) => {
  const color =
    tone === 'silver'
      ? 'rgba(224, 232, 242, 0.72)'
      : tone === 'crimson'
        ? 'rgba(238, 126, 132, 0.72)'
        : 'rgba(232, 198, 126, 0.72)';

  const base: React.CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
    pointerEvents: 'none',
    borderColor: color,
  };

  return (
    <>
      <span style={{ ...base, top: inset, left: inset, borderTopWidth: 1.5, borderLeftWidth: 1.5 }} />
      <span style={{ ...base, top: inset, right: inset, borderTopWidth: 1.5, borderRightWidth: 1.5 }} />
      <span style={{ ...base, bottom: inset, left: inset, borderBottomWidth: 1.5, borderLeftWidth: 1.5 }} />
      <span style={{ ...base, bottom: inset, right: inset, borderBottomWidth: 1.5, borderRightWidth: 1.5 }} />
    </>
  );
};

/** 菱形珠宝分割细线 */
export const DiamondDivider: React.FC<{ className?: string; tone?: 'gold' | 'silver' }> = ({
  className = '',
  tone = 'gold',
}) => {
  const c = tone === 'silver' ? '#c8d2de' : '#d6b26a';
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <span
        className="flex-1 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${c}55)` }}
      />
      <svg width="8" height="8" viewBox="0 0 8 8" className="shrink-0 opacity-80">
        <polygon points="4,0.5 7.5,4 4,7.5 0.5,4" fill={c} />
      </svg>
      <span
        className="flex-1 h-px"
        style={{ background: `linear-gradient(90deg, ${c}55, transparent)` }}
      />
    </div>
  );
};

/** 标题页定制旋转「衡天星盘」纹章（替代平庸的纯文字标题） */
export const AstrolabeCrest: React.FC<{ className?: string }> = ({ className = '' }) => (
  <svg
    viewBox="0 0 260 260"
    className={`pointer-events-none select-none ${className}`}
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="ht-gold" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stopColor="#fff0c2" stopOpacity="0.85" />
        <stop offset="50%" stopColor="#d9ad54" stopOpacity="0.62" />
        <stop offset="100%" stopColor="#8a6522" stopOpacity="0.35" />
      </linearGradient>
      <linearGradient id="ht-silver" x1="0" y1="1" x2="1" y2="0">
        <stop offset="0%" stopColor="#eef4fa" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#8f9dac" stopOpacity="0.2" />
      </linearGradient>
    </defs>
    {/* 外环缓缓顺时针旋转 */}
    <g className="astro-spin">
      <circle cx="130" cy="130" r="118" fill="none" stroke="url(#ht-gold)" strokeWidth="0.9" strokeDasharray="3 5" />
      <circle cx="130" cy="130" r="108" fill="none" stroke="url(#ht-gold)" strokeWidth="1.1" />
      {Array.from({ length: 12 }).map((_, i) => {
        const a = (i * Math.PI) / 6;
        const x1 = 130 + Math.cos(a) * 102;
        const y1 = 130 + Math.sin(a) * 102;
        const x2 = 130 + Math.cos(a) * 114;
        const y2 = 130 + Math.sin(a) * 114;
        return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="#e8c882" strokeWidth={i % 3 === 0 ? 1.8 : 0.9} opacity="0.65" />;
      })}
      <circle cx="130" cy="14" r="3.5" fill="#ffe9a8" opacity="0.8" />
      <circle cx="130" cy="246" r="3" fill="#dce5f0" opacity="0.7" />
    </g>
    {/* 内环逆时针旋转 */}
    <g className="astro-spin-rev">
      <circle cx="130" cy="130" r="82" fill="none" stroke="url(#ht-silver)" strokeWidth="0.9" />
      <polygon
        points="130,54 196,130 130,206 64,130"
        fill="none"
        stroke="url(#ht-gold)"
        strokeWidth="0.75"
        opacity="0.45"
      />
      <polygon
        points="130,54 196,130 130,206 64,130"
        fill="none"
        stroke="url(#ht-silver)"
        strokeWidth="0.75"
        opacity="0.35"
        transform="rotate(45 130 130)"
      />
    </g>
  </svg>
);

/** 仪式感八角鎏金飞翼启动按钮（替代平庸的圆角矩形） */
export const CeremonialLaunchButton: React.FC<{
  label: string;
  subLabel?: string;
  onClick: () => void;
  className?: string;
}> = ({ label, subLabel, onClick, className = '' }) => (
  <button
    type="button"
    onClick={onClick}
    className={`group relative inline-flex items-center justify-center cursor-pointer select-none transition-transform duration-200 hover:scale-[1.025] active:scale-[0.985] ${className}`}
  >
    {/* 左右对称雕刻古铜飞翼装饰 */}
    <svg
      width="34"
      height="42"
      viewBox="0 0 34 42"
      className="pointer-events-none -mr-1.5 opacity-85 transition-transform duration-300 group-hover:-translate-x-1"
      aria-hidden="true"
    >
      <path d="M32,12 L10,21 L32,30" fill="none" stroke="#e8c87e" strokeWidth="1.4" />
      <path d="M28,17 L16,21 L28,25" fill="#d9ad54" opacity="0.55" />
      <polygon points="4,21 9,18 12,21 9,24" fill="#fff0c2" />
    </svg>

    {/* 外层金属镶边 */}
    <div
      className="chamfer-hex p-[2px] shadow-[0_14px_34px_rgba(0,0,0,0.72),0_0_26px_rgba(232,188,96,0.34)] group-hover:shadow-[0_16px_38px_rgba(0,0,0,0.78),0_0_36px_rgba(250,212,120,0.52)] transition-shadow"
      style={{
        background: 'linear-gradient(135deg, #fff6d6 0%, #e0b254 45%, #8a5e18 78%, #ffe8a3 100%)',
      }}
    >
      {/* 内层鎏金按钮体 */}
      <div
        className="sheen-btn chamfer-hex relative px-11 py-3 flex flex-col items-center justify-center min-w-[216px]"
        style={{
          background: 'linear-gradient(180deg, #f5dca0 0%, #d9a94c 52%, #ad7924 100%)',
        }}
      >
        {/* 细微内刻双线 */}
        <span className="pointer-events-none absolute inset-x-4 top-[3px] h-px bg-[#fff9e2]/70" />
        <span className="pointer-events-none absolute inset-x-4 bottom-[3px] h-px bg-[#4a2f08]/45" />
        <span className="font-serif-display text-[20px] leading-tight font-bold tracking-[0.2em] text-[#1c1205] pl-[0.2em]">
          {label}
        </span>
        {subLabel && (
          <span className="text-[12px] font-semibold text-[#3f2907] tracking-wider mt-0.5">
            {subLabel}
          </span>
        )}
      </div>
    </div>

    <svg
      width="34"
      height="42"
      viewBox="0 0 34 42"
      className="pointer-events-none -ml-1.5 opacity-85 transition-transform duration-300 group-hover:translate-x-1"
      aria-hidden="true"
    >
      <path d="M2,12 L24,21 L2,30" fill="none" stroke="#e8c87e" strokeWidth="1.4" />
      <path d="M6,17 L18,21 L6,25" fill="#d9ad54" opacity="0.55" />
      <polygon points="30,21 25,18 22,21 25,24" fill="#fff0c2" />
    </svg>
  </button>
);

/* ==================== 全套定制手绘矢量微图标 ==================== */
export const IconSwords: React.FC<{ size?: number; className?: string }> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3.5 16.5L15.5 4.5M12 4.5H15.5V8" />
    <path d="M16.5 16.5L4.5 4.5M8 4.5H4.5V8" />
    <path d="M5.5 11.5L8.5 14.5M14.5 11.5L11.5 14.5" />
  </svg>
);

export const IconCrown: React.FC<{ size?: number; className?: string }> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M3 15L4.2 6.8L8 10L10 4.5L12 10L15.8 6.8L17 15H3Z" />
    <line x1="4" y1="17.2" x2="16" y2="17.2" />
  </svg>
);

export const IconInfinity: React.FC<{ size?: number; className?: string }> = ({ size = 15, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 22 14" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" className={className}>
    <path d="M6.5 11C3.8 11 2 9.3 2 7C2 4.7 3.8 3 6.5 3C9.2 3 11 7 11 7C11 7 12.8 11 15.5 11C18.2 11 20 9.3 20 7C20 4.7 18.2 3 15.5 3C12.8 3 11 7 11 7C11 7 9.2 11 6.5 11Z" />
  </svg>
);

export const IconBook: React.FC<{ size?: number; className?: string }> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M10 5.5C8.2 4.2 5.6 3.8 3 4.2V15.6C5.6 15.2 8.2 15.6 10 16.8C11.8 15.6 14.4 15.2 17 15.6V4.2C14.4 3.8 11.8 4.2 10 5.5Z" />
    <line x1="10" y1="5.5" x2="10" y2="16.8" />
  </svg>
);

export const IconRefresh: React.FC<{ size?: number; className?: string }> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M16.5 9.5A6.5 6.5 0 1 1 14.6 5" />
    <polyline points="12.5 4.2 16 4.5 15.5 8" />
  </svg>
);

export const IconXpUp: React.FC<{ size?: number; className?: string }> = ({ size = 14, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polyline points="5 12 10 7 15 12" />
    <polyline points="6.5 16 10 12.5 13.5 16" />
    <line x1="10" y1="3.5" x2="10" y2="4.5" />
  </svg>
);

export const IconLock: React.FC<{ locked: boolean; size?: number; className?: string }> = ({
  locked,
  size = 13,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <rect x="3.5" y="8" width="11" height="7.5" rx="1.5" />
    {locked ? (
      <path d="M6 8V5.5A3 3 0 0 1 12 5.5V8" />
    ) : (
      <path d="M6 8V5.5A3 3 0 0 1 11.7 4.2" />
    )}
  </svg>
);

export const IconVolume: React.FC<{ muted: boolean; size?: number; className?: string }> = ({
  muted,
  size = 14,
  className = '',
}) => (
  <svg width={size} height={size} viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="3.5,8 7.2,8 11,4.5 11,15.5 7.2,12 3.5,12" />
    {muted ? (
      <path d="M14 7.5L18 12.5M18 7.5L14 12.5" />
    ) : (
      <>
        <path d="M14 7.3A3.8 3.8 0 0 1 14 12.7" />
        <path d="M16.2 5.2A6.6 6.6 0 0 1 16.2 14.8" />
      </>
    )}
  </svg>
);

export const IconStat: React.FC<{
  kind: 'hp' | 'atk' | 'ap' | 'armor' | 'mr' | 'as' | 'ms' | 'mana' | 'range';
  size?: number;
}> = ({ kind, size = 13 }) => {
  const props = { width: size, height: size, viewBox: '0 0 18 18', fill: 'none', strokeWidth: 1.6, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  switch (kind) {
    case 'hp':
      return <svg {...props} stroke="#6ce6ad"><path d="M9 15S2.8 11 2.8 6.8A3.2 3.2 0 0 1 9 5.3A3.2 3.2 0 0 1 15.2 6.8C15.2 11 9 15 9 15Z" /></svg>;
    case 'atk':
      return <svg {...props} stroke="#f2be6b"><path d="M3.5 14.5L14 4M10.8 4H14V7.2M5.5 9.8L8.2 12.5" /></svg>;
    case 'ap':
      return <svg {...props} stroke="#8ad2ff"><polygon points="9,2 11.2,6.8 16,9 11.2,11.2 9,16 6.8,11.2 2,9 6.8,6.8" /></svg>;
    case 'armor':
      return <svg {...props} stroke="#d4c6a8"><path d="M9 2.5L14.5 4.8V9.2C14.5 12.4 12 14.8 9 15.8C6 14.8 3.5 12.4 3.5 9.2V4.8L9 2.5Z" /></svg>;
    case 'mr':
      return <svg {...props} stroke="#8cd6d4"><polygon points="9,2 15,6 15,12 9,16 3,12 3,6" /><circle cx="9" cy="9" r="2.2" /></svg>;
    case 'as':
      return <svg {...props} stroke="#f2d688"><polygon points="10.2,2 4,10 8.8,10 7.8,16 14,8 9.2,8" /></svg>;
    case 'ms':
      return <svg {...props} stroke="#c8d4e3"><path d="M2.5 12.5H12.5L15.5 9.5M4.5 8.5H11M6.5 5H13.5" /></svg>;
    case 'mana':
      return <svg {...props} stroke="#63c2f5"><path d="M9 2.5C9 2.5 4.5 8 4.5 11.2A4.5 4.5 0 0 0 13.5 11.2C13.5 8 9 2.5 9 2.5Z" /></svg>;
    case 'range':
      return <svg {...props} stroke="#dce4ee"><circle cx="9" cy="9" r="6" /><circle cx="9" cy="9" r="2" /><path d="M9 1.5V4M9 14V16.5M1.5 9H4M14 9H16.5" /></svg>;
  }
};
