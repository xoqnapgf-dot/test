import React from 'react';

interface IconProps {
  className?: string;
  size?: number;
}

export const PlayIcon: React.FC<IconProps> = ({ className, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M6 4.5L20 12L6 19.5V4.5Z" />
  </svg>
);

export const PauseIcon: React.FC<IconProps> = ({ className, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M6 4.5H10.5V19.5H6V4.5ZM13.5 4.5H18V19.5H13.5V4.5Z" />
  </svg>
);

export const PrevActIcon: React.FC<IconProps> = ({ className, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M5 5H7.5V19H5V5ZM19 5.5L9.5 12L19 18.5V5.5Z" />
  </svg>
);

export const NextActIcon: React.FC<IconProps> = ({ className, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
    <path d="M16.5 5H19V19H16.5V5ZM5 5.5L14.5 12L5 18.5V5.5Z" />
  </svg>
);

export const VolumeIcon: React.FC<IconProps & { muted?: boolean }> = ({ className, size = 17, muted }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M4 9.5H8.5L14 5V19L8.5 14.5H4V9.5Z" fill="currentColor" stroke="none" />
    {muted ? (
      <path d="M17 9L21 15M21 9L17 15" />
    ) : (
      <>
        <path d="M17 9.2C18.2 10.6 18.2 13.4 17 14.8" />
        <path d="M19.8 6.8C22 9.6 22 14.4 19.8 17.2" />
      </>
    )}
  </svg>
);

export const ChaptersIcon: React.FC<IconProps> = ({ className, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M4 6H20M4 12H16M4 18H20" />
    <path d="M19 10L21.5 12L19 14" />
  </svg>
);

export const ExportVideoIcon: React.FC<IconProps> = ({ className, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M12 3.5V14.5M12 14.5L7.5 10M12 14.5L16.5 10" />
    <path d="M4 16.5V20H20V16.5" />
  </svg>
);

export const CameraSnapIcon: React.FC<IconProps> = ({ className, size = 16 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M3.5 7.5H7.5L9.2 5H14.8L16.5 7.5H20.5V19H3.5V7.5Z" />
    <circle cx="12" cy="13" r="3.4" />
  </svg>
);

export const FullscreenIcon: React.FC<IconProps & { active?: boolean }> = ({ className, size = 16, active }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" className={className} aria-hidden="true">
    {active ? (
      <path d="M9 4V9H4M15 4V9H20M9 20V15H4M15 20V15H20" />
    ) : (
      <path d="M4 9V4H9M20 9V4H15M4 15V20H9M20 15V20H15" />
    )}
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className, size = 18 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M5 5L19 19M19 5L5 19" />
  </svg>
);

export const ReplayIcon: React.FC<IconProps> = ({ className, size = 17 }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M5 9.5C6.2 6.2 9.4 4 13 4C17.4 4 21 7.6 21 12C21 16.4 17.4 20 13 20C9.5 20 6.5 17.8 5.4 14.7" />
    <path d="M4 4.5V9.8H9.3" />
  </svg>
);

export const AspectIcon: React.FC<IconProps & { portrait?: boolean }> = ({ className, size = 16, portrait }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="square" className={className} aria-hidden="true">
    {portrait ? (
      <rect x="7" y="3" width="10" height="18" />
    ) : (
      <rect x="3" y="6" width="18" height="12" />
    )}
  </svg>
);
