import React from 'react';

interface P {
  className?: string;
  size?: number;
}
const S = (size: number, className: string, children: React.ReactNode, fill = 'none') => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>
    {children}
  </svg>
);

/** 方孔钱 */
export const CoinIcon: React.FC<P> = ({ className = '', size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className}>
    <defs>
      <radialGradient id="hxCoin" cx="35%" cy="30%" r="80%">
        <stop offset="0" stopColor="#fff1c2" />
        <stop offset="0.45" stopColor="#e8b04c" />
        <stop offset="1" stopColor="#8f5b16" />
      </radialGradient>
    </defs>
    <circle cx="12" cy="12" r="10" fill="url(#hxCoin)" stroke="#6b430f" strokeWidth="1.1" />
    <circle cx="12" cy="12" r="7.4" fill="none" stroke="#fff2c8" strokeOpacity="0.55" strokeWidth="0.9" />
    <rect x="9" y="9" width="6" height="6" rx="0.6" fill="#3d2608" stroke="#ffe7a6" strokeOpacity="0.6" strokeWidth="0.8" />
  </svg>
);

/** 玉珏生命 */
export const HeartIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(
    size,
    className,
    <>
      <path d="M12 20.5S4 15.3 4 9.4A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 8 2.1c0 5.9-8 11.1-8 11.1Z" fill="currentColor" fillOpacity="0.9" stroke="none" />
      <path d="M8.2 9.6a2 2 0 0 1 2-1.7" stroke="#fff" strokeOpacity="0.55" strokeWidth="1.3" />
    </>
  );

export const SwordIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M14.5 4.5 20 4l-.5 5.5-9 9-5-5 9-9Z" /><path d="m7.5 13.5 3 3" /><path d="M5 19l2.5-2.5" /></>);

export const SparkIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <path d="M12 2.8 14 10l7.2 2-7.2 2-2 7.2-2-7.2-7.2-2L10 10l2-7.2Z" fill="currentColor" stroke="none" />);

export const ShieldIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M12 3 19.5 6v5.6c0 4.6-3.2 8.2-7.5 9.6-4.3-1.4-7.5-5-7.5-9.6V6L12 3Z" /><path d="M12 7v10" strokeOpacity="0.5" /></>);

export const WardIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M12 3 19.5 6v5.6c0 4.6-3.2 8.2-7.5 9.6-4.3-1.4-7.5-5-7.5-9.6V6L12 3Z" /><path d="M9 11.5a3 3 0 1 0 6 0 3 3 0 0 0-6 0Z" /></>);

export const BoltIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <path d="M13 2.5 4.5 13.5H11l-1 8 8.5-11H12l1-8Z" />);

export const BootIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M3 12h7M5 8h6M7 16h5" /><path d="M14 5l6 7-6 7" /></>);

export const DropletIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <path d="M12 3s-6.5 7.4-6.5 11.8a6.5 6.5 0 0 0 13 0C18.5 10.4 12 3 12 3Z" fill="currentColor" fillOpacity="0.85" stroke="none" />);

/** 方形射程 */
export const TargetIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><rect x="3.5" y="3.5" width="17" height="17" rx="3" strokeDasharray="3 2.6" /><rect x="9" y="9" width="6" height="6" rx="1.2" /></>);

export const RefreshIcon: React.FC<P> = ({ className = '', size = 16 }) =>
  S(size, className, <><path d="M20 11a8 8 0 0 0-14.6-4.4L4 8.5" /><path d="M4 4v4.5h4.5" /><path d="M4 13a8 8 0 0 0 14.6 4.4L20 15.5" /><path d="M20 20v-4.5h-4.5" /></>);

/** 浑仪经验 */
export const ArrowUpIcon: React.FC<P> = ({ className = '', size = 16 }) =>
  S(size, className, <><path d="m7 14 5-5 5 5" /><path d="m7 19 5-5 5 5" strokeOpacity="0.55" /><path d="M5 5h14" /></>);

export const LockIcon: React.FC<P & { locked?: boolean }> = ({ className = '', size = 15, locked = true }) =>
  S(size, className, <><rect x="5" y="11" width="14" height="9.5" rx="2" /><path d={locked ? 'M8 11V8a4 4 0 0 1 8 0v3' : 'M8 11V8a4 4 0 0 1 7.6-1.7'} /><path d="M12 15v2" /></>);

export const BookIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M4 5.5C4 4.1 5.1 3 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5v-15Z" /><path d="M4 20.5A2.5 2.5 0 0 1 6.5 18H20v3H6.5" /><path d="M9 7.5h7M9 11h5" strokeOpacity="0.6" /></>);

export const SoundIcon: React.FC<P & { muted?: boolean }> = ({ className = '', size = 15, muted = false }) =>
  S(size, className, <><path d="M11 5 6.5 9H3.5v6h3L11 19V5Z" />{muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <><path d="M15.5 9a4.5 4.5 0 0 1 0 6" /><path d="M18.5 6.2a8.5 8.5 0 0 1 0 11.6" /></>}</>);

export const PauseIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <><rect x="6" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /><rect x="14" y="5" width="4" height="14" rx="1" fill="currentColor" stroke="none" /></>);

export const PlayIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <path d="M7 4.8 19.5 12 7 19.2V4.8Z" fill="currentColor" stroke="none" />);

export const FlameIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <path d="M12.6 2.5s5.4 4.2 5.4 10.1c0 4.2-2.7 7.8-6.3 8.6-3.6-.8-6.2-3.8-6.2-7.7 0-2.9 1.5-5.1 2.7-6.3.1 1.6 1 2.7 1.9 3-.6-2.8.7-5.9 2.5-7.7Z" fill="currentColor" stroke="none" />);

export const CloseIcon: React.FC<P> = ({ className = '', size = 18 }) => S(size, className, <path d="M6 6l12 12M18 6 6 18" />);

export const EyeIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <><path d="M2.5 12C4.8 7.5 8.1 5.5 12 5.5s7.2 2 9.5 6.5c-2.3 4.5-5.6 6.5-9.5 6.5S4.8 16.5 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></>);

/** 模式徽记：闯关（天梯塔） */
export const TowerIcon: React.FC<P> = ({ className = '', size = 22 }) =>
  S(size, className, <><path d="M8 21V9l4-5 4 5v12" /><path d="M5 21h14" /><path d="M10.5 13h3M10.5 17h3" /></>);

/** 模式徽记：人机对战（交锋双剑） */
export const VersusIcon: React.FC<P> = ({ className = '', size = 22 }) =>
  S(size, className, <><path d="m4 4 9 9M4 4v3.5M4 4h3.5" /><path d="m20 4-9 9M20 4v3.5M20 4h-3.5" /><path d="m7 15-3 3 2 2 3-3M17 15l3 3-2 2-3-3" /></>);

/** 模式徽记：无尽深渊（同心漩涡） */
export const AbyssIcon: React.FC<P> = ({ className = '', size = 22 }) =>
  S(size, className, <><path d="M12 3a9 9 0 1 1-9 9" /><path d="M12 7a5 5 0 1 1-5 5" /><circle cx="12" cy="12" r="1.4" fill="currentColor" /></>);

/** 模式徽记：自由演武（星仪） */
export const SandboxIcon: React.FC<P> = ({ className = '', size = 22 }) =>
  S(size, className, <><circle cx="12" cy="12" r="8.5" /><ellipse cx="12" cy="12" rx="8.5" ry="3.4" /><path d="M12 3.5v17" strokeOpacity="0.6" /><circle cx="12" cy="12" r="1.6" fill="currentColor" /></>);

export const CrownIcon: React.FC<P> = ({ className = '', size = 16 }) =>
  S(size, className, <><path d="M4 17 3 7l5 4 4-6 4 6 5-4-1 10H4Z" /><path d="M4 20h16" /></>);

/** 退出 / 返回主页 */
export const HomeIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M3.5 11 12 4l8.5 7" /><path d="M6 9.5V19.5h4.2V14h3.6v5.5H18V9.5" /></>);

export const ChevronDownIcon: React.FC<P> = ({ className = '', size = 13 }) =>
  S(size, className, <path d="m6 9 6 6 6-6" />);

export const MenuIcon: React.FC<P> = ({ className = '', size = 15 }) =>
  S(size, className, <><path d="M4 7h16" /><path d="M4 12h12" /><path d="M4 17h16" /></>);

export const SearchIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.2 4.2" /></>);

export const SwapIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <><path d="M4 8h15l-3.5-3.5" /><path d="M20 16H5l3.5 3.5" /></>);

export const ExitDoorIcon: React.FC<P> = ({ className = '', size = 14 }) =>
  S(size, className, <><path d="M10 4H5.5A1.5 1.5 0 0 0 4 5.5v13A1.5 1.5 0 0 0 5.5 20H10" /><path d="M14.5 8 19 12l-4.5 4" /><path d="M9 12h10" /></>);
