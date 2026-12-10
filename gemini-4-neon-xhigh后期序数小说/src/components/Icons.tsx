import React from 'react';

interface IconProps {
  className?: string;
}

export const StairIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M3 16h4v-4h4V8h4V4h2" />
    <path d="M3 16h14" opacity="0.4" />
  </svg>
);

export const WallIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M13 2v16" />
    <path d="M13 5h3M13 9h4M13 13h3M13 17h4" />
    <path d="M3 17h4v-3h3" opacity="0.55" />
  </svg>
);

export const LedgerIndexIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M4 5h12M4 10h9M4 15h12" />
    <rect x="14.5" y="8.5" width="2" height="3" fill="currentColor" stroke="none" />
  </svg>
);

export const CloseIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M5 5l10 10M15 5L5 15" />
  </svg>
);

export const BookMarkIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M5 3h10v14l-5-3.2L5 17V3z" />
  </svg>
);

export const StepDownIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M4 4h4v4h4v4h4v4" />
    <path d="M16 12v4h-4" />
  </svg>
);

export const DoorOpenIcon: React.FC<IconProps> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="square" className={className} aria-hidden="true">
    <path d="M4 17V4a6 6 0 0112 0v13" />
    <path d="M2 17h16" />
    <path d="M7 17c1-3 3.5-5 6.5-6" opacity="0.65" />
  </svg>
);

export const ChevronIcon: React.FC<IconProps & { open?: boolean }> = ({ className = 'w-4 h-4', open = false }) => (
  <svg
    viewBox="0 0 20 20"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.6"
    strokeLinecap="square"
    className={`${className} transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    aria-hidden="true"
  >
    <path d="M5 8l5 5 5-5" />
  </svg>
);
