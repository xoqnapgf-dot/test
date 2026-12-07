import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

export const ScaleIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className}>
    <path d="M12 3v17M7 20h10M4 7h16" />
    <path d="M6 7l-2.8 6.5h5.6L6 7zM18 7l-2.8 6.5h5.6L18 7z" />
    <path d="M3.2 13.5a2.8 2.8 0 0 0 5.6 0M15.2 13.5a2.8 2.8 0 0 0 5.6 0" />
    <circle cx="12" cy="7" r="1.4" fill="currentColor" stroke="none" />
  </svg>
);

export const CompassIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <circle cx="12" cy="5.5" r="2" />
    <path d="M12 2v1.5M10.8 7.2L5.5 21M13.2 7.2L18.5 21" />
    <path d="M6.5 14.5a7.2 7.2 0 0 0 11 0" strokeDasharray="2 1.5" />
    <circle cx="12" cy="14" r="1" fill="currentColor" stroke="none" />
  </svg>
);

export const TuningForkIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <path d="M8 3v6.5a4 4 0 0 0 8 0V3M12 13.5V21M9.5 21h5" />
    <path d="M4.5 6.5a8 8 0 0 0 0 5M19.5 6.5a8 8 0 0 1 0 5" opacity="0.65" />
  </svg>
);

export const GearIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <circle cx="12" cy="12" r="3.2" />
    <circle cx="12" cy="12" r="7" strokeDasharray="3.2 2.3" strokeWidth="2.4" />
    <path d="M12 2.5v2.5M12 19v2.5M2.5 12H5M19 12h2.5" />
  </svg>
);

export const BookIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <path d="M4 4.5C4 3.7 4.7 3 5.5 3H19v16.5H5.5A1.5 1.5 0 0 0 4 21V4.5z" />
    <path d="M4 19.5h15M8 7h7M8 10.5h7M11.5 14l2 1.8-2 1.8-2-1.8 2-1.8z" />
  </svg>
);

export const PlayIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M6.5 4.2L20 12 6.5 19.8V4.2z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="4.5" width="4" height="15" />
    <rect x="14" y="4.5" width="4" height="15" />
  </svg>
);

export const RetryIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
    <path d="M4.5 11.5A7.5 7.5 0 1 1 6.7 17" />
    <path d="M4.5 6v5.5H10" />
  </svg>
);

export const KeyboardIcon: React.FC<IconProps> = ({ size = 17, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <rect x="2.5" y="6" width="19" height="12" rx="1.5" />
    <path d="M6 10h1.5M9.5 10H11M13 10h1.5M16.5 10H18M7 14h10" strokeWidth="1.8" />
  </svg>
);

export const MobileIcon: React.FC<IconProps> = ({ size = 17, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <rect x="6" y="2.5" width="12" height="19" rx="2" />
    <path d="M10.5 5.2h3M9.5 18.2h5" />
    <circle cx="12" cy="12" r="2.2" strokeDasharray="2 1.2" />
  </svg>
);

export const AutoClockIcon: React.FC<IconProps> = ({ size = 17, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <polygon points="12,2.5 21,12 12,21.5 3,12" />
    <circle cx="12" cy="12" r="3.4" />
    <circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ size = 18, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className}>
    <path d="M5 5l14 14M19 5L5 19" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className}>
    <path d="M4 9.5h4l5-4v13l-5-4H4v-5z" />
    <path d="M16.5 8.5a4.8 4.8 0 0 1 0 7M19 6a8.2 8.2 0 0 1 0 12" />
  </svg>
);

export const BackIcon: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className}>
    <path d="M15 5l-7 7 7 7M8 12h12" />
  </svg>
);

export const CornerFiligree: React.FC<{ className?: string; flipX?: boolean; flipY?: boolean }> = ({
  className = '',
  flipX = false,
  flipY = false,
}) => (
  <svg
    width="20"
    height="20"
    viewBox="0 0 20 20"
    fill="none"
    className={className}
    style={{
      transform: `scale(${flipX ? -1 : 1}, ${flipY ? -1 : 1})`,
    }}
  >
    <path d="M1 19V1h18" stroke="currentColor" strokeWidth="1.2" opacity="0.85" />
    <path d="M5 13V5h8" stroke="currentColor" strokeWidth="0.7" opacity="0.45" />
    <rect x="0.5" y="0.5" width="3" height="3" fill="currentColor" opacity="0.9" />
  </svg>
);
