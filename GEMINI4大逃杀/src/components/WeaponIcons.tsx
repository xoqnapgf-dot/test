import React from 'react';
import { BuildMaterialType, BuildPieceType, ItemCategory } from '../game/types';

export const WeaponSvgIcon: React.FC<{
  category: ItemCategory;
  className?: string;
}> = ({ category, className = 'w-11 h-7' }) => {
  switch (category) {
    case 'pickaxe':
      return (
        <svg viewBox="0 0 64 48" className={className} fill="none">
          <path
            d="M18 42L42 14"
            stroke="currentColor"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          <path
            d="M27 9C36 8 46 13 52 22C45 19 39 18 34 19L27 9Z"
            fill="#38bdf8"
            stroke="currentColor"
            strokeWidth="2"
          />
          <path
            d="M42 14L25 8L32 18L42 14Z"
            fill="#f472b6"
          />
        </svg>
      );

    case 'ar':
      return (
        <svg viewBox="0 0 80 40" className={className} fill="currentColor">
          {/* Stock + Receiver + Barrel + Angled Mag + Sight */}
          <path d="M6 16H19V25L8 28L6 16Z" />
          <rect x="19" y="13" width="33" height="9" rx="1.5" />
          <rect x="52" y="15.5" width="22" height="3.5" rx="1" />
          <rect x="69" y="14.5" width="4" height="5.5" rx="0.8" />
          <rect x="27" y="9" width="12" height="4" rx="1" />
          <path d="M23 22H29L27 32H21L23 22Z" />
          <path d="M35 22H42L45 35H38L35 22Z" />
        </svg>
      );

    case 'shotgun':
      return (
        <svg viewBox="0 0 80 40" className={className} fill="currentColor">
          <path d="M5 20L19 16H50V22H22L10 30L5 20Z" />
          <rect x="49" y="15" width="25" height="3.5" rx="1" />
          <rect x="49" y="19.5" width="21" height="2.6" rx="1" opacity="0.82" />
          <rect x="46" y="21" width="14" height="4.5" rx="1.5" />
        </svg>
      );

    case 'smg':
      return (
        <svg viewBox="0 0 80 40" className={className} fill="currentColor">
          <rect x="16" y="13" width="32" height="10" rx="2" />
          <rect x="48" y="16" width="15" height="3.5" rx="1" />
          <path d="M10 15H16V22H11L10 15Z" />
          <path d="M24 23H30L28 33H22L24 23Z" />
          <path d="M37 23H43L41 36H35L37 23Z" />
          <rect x="26" y="9.5" width="10" height="3.5" rx="1" />
        </svg>
      );

    case 'sniper':
      return (
        <svg viewBox="0 0 88 40" className={className} fill="currentColor">
          <path d="M4 17H18V24L6 27L4 17Z" />
          <rect x="18" y="15" width="28" height="7" rx="1" />
          <rect x="46" y="16.8" width="36" height="3" rx="0.8" />
          <rect x="80" y="15.3" width="5" height="6" rx="1" />
          {/* Scope */}
          <rect x="24" y="8.5" width="19" height="4.2" rx="1.5" />
          <rect x="28" y="12.5" width="2.8" height="3" />
          <rect x="36" y="12.5" width="2.8" height="3" />
          <path d="M23 22H28L26 30H21L23 22Z" />
          <rect x="33" y="22" width="7" height="6" rx="0.8" />
        </svg>
      );

    case 'shield_small':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="19" y="7" width="10" height="5" rx="1.5" fill="#d97706" />
          <path
            d="M17 14H31L33 22V38C33 40.2 31.2 42 29 42H19C16.8 42 15 40.2 15 38V22L17 14Z"
            fill="#00d8ff"
            stroke="#e0f2fe"
            strokeWidth="2.4"
          />
          <path d="M20 23V36" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
        </svg>
      );

    case 'shield_big':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <rect x="17" y="6" width="14" height="5" rx="1.5" fill="#b45309" />
          <rect x="15" y="11" width="18" height="3.5" rx="1" fill="#cbd5e1" />
          <path
            d="M15 15H33L38 24V37C38 40.3 35.3 43 32 43H16C12.7 43 10 40.3 10 37V24L15 15Z"
            fill="#0284c7"
            stroke="#bae6fd"
            strokeWidth="2.4"
          />
          <path
            d="M12 26H36V37C36 39.2 34.2 41 32 41H16C13.8 41 12 39.2 12 37V26Z"
            fill="#00d8ff"
          />
        </svg>
      );

    case 'medkit':
      return (
        <svg viewBox="0 0 48 48" className={className} fill="none">
          <path d="M18 13V9.5C18 8.4 18.9 7.5 20 7.5H28C29.1 7.5 30 8.4 30 9.5V13" stroke="#e2e8f0" strokeWidth="3" />
          <rect x="8" y="13" width="32" height="26" rx="4" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="2" />
          <rect x="21.5" y="19" width="5" height="14" rx="1" fill="#ef4444" />
          <rect x="17" y="23.5" width="14" height="5" rx="1" fill="#ef4444" />
        </svg>
      );
  }
};

export const BuildPieceSvg: React.FC<{
  piece: BuildPieceType;
  className?: string;
}> = ({ piece, className = 'w-6 h-6' }) => {
  if (piece === 'wall') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.3">
        <rect x="5" y="6" width="22" height="20" rx="1.5" />
        <line x1="5" y1="13" x2="27" y2="13" />
        <line x1="5" y1="20" x2="27" y2="20" />
        <line x1="16" y1="6" x2="16" y2="13" />
        <line x1="11" y1="13" x2="11" y2="20" />
        <line x1="21" y1="13" x2="21" y2="20" />
        <line x1="16" y1="20" x2="16" y2="26" />
      </svg>
    );
  }
  if (piece === 'ramp') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.4">
        <path d="M5 25L26 7V25H5Z" />
        <line x1="11" y1="20" x2="26" y2="20" />
        <line x1="18" y1="14" x2="26" y2="14" />
      </svg>
    );
  }
  if (piece === 'floor') {
    return (
      <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.3">
        <polygon points="16,9 29,17 16,25 3,17" />
        <line x1="9.5" y1="13" x2="22.5" y2="21" />
        <line x1="22.5" y1="13" x2="9.5" y2="21" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 32 32" className={className} fill="none" stroke="currentColor" strokeWidth="2.3">
      <polygon points="16,7 29,23 16,27 3,23" />
      <line x1="16" y1="7" x2="16" y2="27" />
    </svg>
  );
};

export const MaterialSvg: React.FC<{
  material: BuildMaterialType;
  className?: string;
}> = ({ material, className = 'w-5 h-5' }) => {
  if (material === 'wood') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <rect x="3" y="13" width="18" height="5" rx="2.5" fill="#d97706" stroke="#fef3c7" strokeWidth="1.2" />
        <rect x="5" y="7" width="14" height="5" rx="2.5" fill="#b45309" stroke="#fef3c7" strokeWidth="1.2" />
      </svg>
    );
  }
  if (material === 'brick') {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none">
        <rect x="3" y="13" width="8.5" height="5" rx="1" fill="#dc2626" stroke="#fecaca" strokeWidth="1" />
        <rect x="12.5" y="13" width="8.5" height="5" rx="1" fill="#b91c1c" stroke="#fecaca" strokeWidth="1" />
        <rect x="7" y="7" width="10" height="5" rx="1" fill="#ef4444" stroke="#fecaca" strokeWidth="1" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none">
      <path d="M4 8H20V11H14V14H20V17H4V14H10V11H4V8Z" fill="#94a3b8" stroke="#f1f5f9" strokeWidth="1.2" />
    </svg>
  );
};
