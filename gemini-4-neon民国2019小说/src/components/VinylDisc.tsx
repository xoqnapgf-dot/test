import React from 'react';

interface VinylDiscProps {
  spinning: boolean;
  size?: number;
  labelChar?: string;
  className?: string;
}

export const VinylDisc: React.FC<VinylDiscProps> = ({
  spinning,
  size = 88,
  labelChar = '水',
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      aria-hidden="true"
      className={`${spinning ? 'vinyl-spinning' : ''} ${className}`}
    >
      <circle cx="60" cy="60" r="58" fill="#141210" stroke="#3B352D" strokeWidth="1.5" />
      {/* Concentric vinyl grooves */}
      <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(242,235,217,0.12)" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="47" fill="none" stroke="rgba(242,235,217,0.09)" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="42" fill="none" stroke="rgba(242,235,217,0.12)" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="37" fill="none" stroke="rgba(242,235,217,0.09)" strokeWidth="0.7" />
      <circle cx="60" cy="60" r="32" fill="none" stroke="rgba(242,235,217,0.14)" strokeWidth="0.8" />
      {/* Subtle sheen wedges */}
      <path
        d="M 60 60 L 14 26 A 56 56 0 0 1 42 7 Z"
        fill="rgba(230, 185, 61, 0.14)"
      />
      <path
        d="M 60 60 L 106 94 A 56 56 0 0 1 78 113 Z"
        fill="rgba(230, 185, 61, 0.12)"
      />
      {/* Vermilion center chop label */}
      <circle cx="60" cy="60" r="22" fill="#B5261E" stroke="#F2EBD9" strokeWidth="1.2" />
      <circle cx="60" cy="60" r="17" fill="none" stroke="rgba(242,235,217,0.6)" strokeWidth="0.8" strokeDasharray="2.5 2" />
      {size >= 64 ? (
        <text
          x="60"
          y="65"
          textAnchor="middle"
          fill="#F8F1E1"
          fontSize="15"
          fontWeight="700"
          style={{ fontFamily: '"SharpWaterSerif", serif' }}
        >
          {labelChar}
        </text>
      ) : (
        <circle cx="60" cy="60" r="9" fill="none" stroke="#E6B93D" strokeWidth="1.2" />
      )}
      <circle cx="60" cy="60" r="3.2" fill="#141210" stroke="#F2EBD9" strokeWidth="0.8" />
    </svg>
  );
};
