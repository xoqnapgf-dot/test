import React from 'react';

interface IconProps {
  className?: string;
}

export const PrismIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M12 2.5L21 19.5H3L12 2.5Z" />
    <path d="M12 2.5V19.5" opacity="0.55" />
    <path d="M7.5 11L16.5 11" opacity="0.45" />
  </svg>
);

export const CompassRailIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 3V6M12 18V21M3 12H6M18 12H21" />
    <path d="M15.2 8.8L13.5 13.5L8.8 15.2L10.5 10.5L15.2 8.8Z" fill="currentColor" fillOpacity="0.25" />
  </svg>
);

export const VaultIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <circle cx="12" cy="12" r="4" />
    <path d="M12 8V12L14.5 13.5" />
    <path d="M6 8H7M6 16H7" />
  </svg>
);

export const PulseWaveIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M2 13H6L8.5 6L12 18L15 10L17.5 13H22" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const LayersCacheIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M12 3L21 7.8L12 12.6L3 7.8L12 3Z" />
    <path d="M3 12.2L12 17L21 12.2" />
    <path d="M3 16.5L12 21.3L21 16.5" opacity="0.6" />
  </svg>
);

export const ShieldAuditIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <path d="M12 2.5L20 5.8V11.8C20 16.7 16.6 20.4 12 21.8C7.4 20.4 4 16.7 4 11.8V5.8L12 2.5Z" />
    <path d="M8.5 12.2L10.8 14.5L15.8 9.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const RadarNodeIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className={className} aria-hidden="true">
    <circle cx="12" cy="12" r="9" opacity="0.35" />
    <circle cx="12" cy="12" r="5.5" opacity="0.65" />
    <circle cx="12" cy="12" r="2" fill="currentColor" />
    <path d="M12 12L18.5 5.5" strokeLinecap="round" />
  </svg>
);

export const SearchLensIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" className={className} aria-hidden="true">
    <circle cx="11" cy="11" r="6.5" />
    <path d="M16 16L20.5 20.5" strokeLinecap="round" />
  </svg>
);

export const SlidersIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" className={className} aria-hidden="true">
    <path d="M4 7H20M4 12H20M4 17H20" opacity="0.45" />
    <circle cx="9" cy="7" r="2.2" fill="#07090E" />
    <circle cx="16" cy="12" r="2.2" fill="#07090E" />
    <circle cx="11" cy="17" r="2.2" fill="#07090E" />
  </svg>
);

export const SparkResetIcon: React.FC<IconProps> = ({ className = 'w-3.5 h-3.5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className={className} aria-hidden="true">
    <path d="M4 12A8 8 0 1 1 6.3 17.7" strokeLinecap="round" />
    <path d="M4 7V12H9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const ChevronIcon: React.FC<IconProps & { open?: boolean }> = ({ className = 'w-4 h-4', open }) => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    className={`${className} transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    aria-hidden="true"
  >
    <path d="M6 9L12 15L18 9" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
