import React from 'react';

interface SealStampProps {
  text: string;
  variant?: 'vermilion' | 'cobalt' | 'emerald' | 'brass';
  size?: 'sm' | 'md' | 'lg';
  rotate?: number;
  className?: string;
}

const VARIANT_CLASSES: Record<NonNullable<SealStampProps['variant']>, string> = {
  vermilion: 'text-vermilion border-vermilion bg-vermilion/[0.06]',
  cobalt: 'text-cobalt border-cobalt bg-cobalt/[0.06]',
  emerald: 'text-emerald border-emerald bg-emerald/[0.06]',
  brass: 'text-brass border-brass bg-brass/[0.06]'
};

const SIZE_CLASSES: Record<NonNullable<SealStampProps['size']>, string> = {
  sm: 'text-[12px] px-1.5 py-0.5 border-[1.5px] tracking-[0.1em]',
  md: 'text-[13px] px-2.5 py-1 border-2 tracking-[0.15em]',
  lg: 'text-[15px] px-3.5 py-1.5 border-2 tracking-[0.18em]'
};

export const SealStamp: React.FC<SealStampProps> = ({
  text,
  variant = 'vermilion',
  size = 'sm',
  rotate = -2.5,
  className = ''
}) => {
  return (
    <span
      className={`dossier-seal inline-flex items-center justify-center font-serif font-bold leading-none select-none rounded-[1px] ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      style={{ transform: `rotate(${rotate}deg)` }}
    >
      {text}
    </span>
  );
};

interface SectionHeaderProps {
  volumeNo: string;
  serial: string;
  title: string;
  subtitle: string;
  dark?: boolean;
  blueprint?: boolean;
  stamp?: string;
  folioGlyph?: string;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  volumeNo,
  serial,
  title,
  subtitle,
  dark = false,
  blueprint = false,
  stamp,
  folioGlyph
}) => {
  const borderCls = blueprint
    ? 'border-[#8FC2EE]/45'
    : dark
    ? 'border-[#4D4238]'
    : 'border-ink/35';

  const kickerCls = blueprint
    ? 'text-[#BFE0FF]'
    : dark
    ? 'text-brass-bright'
    : 'text-vermilion';

  const serialCls = blueprint
    ? 'text-[#A6CDF0]'
    : dark
    ? 'text-[#C2B4A3]'
    : 'text-ink-soft';

  const titleCls = blueprint || dark ? 'text-[#FAF6ED]' : 'text-ink';
  const subCls = blueprint
    ? 'text-[#D6EBFC]'
    : dark
    ? 'text-[#DDD1C1]'
    : 'text-ink-soft';

  const accentRuleCls = blueprint
    ? 'bg-[#FAE0A8]'
    : dark
    ? 'bg-vermilion-bright'
    : 'bg-vermilion';

  return (
    <header className={`relative mb-10 md:mb-12 pb-6 border-b-2 ${borderCls}`}>
      {/* Fine double-rule accent segment mimicking vintage letterpress masthead */}
      <span
        aria-hidden="true"
        className={`absolute left-0 -bottom-[2px] w-24 h-[3px] ${accentRuleCls}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {folioGlyph && (
            <span
              className={`w-6 h-6 inline-flex items-center justify-center font-serif font-bold text-[12px] border ${
                blueprint
                  ? 'border-[#FAE0A8]/80 text-[#FAE0A8] bg-[#163A5B]'
                  : dark
                  ? 'border-vermilion-bright text-[#FAF6ED] bg-vermilion/80'
                  : 'border-vermilion text-[#FAF6ED] bg-vermilion'
              }`}
            >
              {folioGlyph}
            </span>
          )}
          <span className={`font-serif font-bold text-[13px] tracking-[0.18em] whitespace-nowrap ${kickerCls}`}>
            {volumeNo}
          </span>
          <span
            className={`hidden sm:inline-block h-3 w-px ${
              blueprint ? 'bg-[#8FC2EE]/40' : dark ? 'bg-desk-line' : 'bg-ink/30'
            }`}
          />
          <span className={`font-mono text-[12px] tracking-[0.06em] ${serialCls}`}>
            {serial}
          </span>
        </div>
        {stamp && (
          <span
            className={`font-serif font-bold text-[12px] tracking-[0.16em] px-2.5 py-0.5 border-[1.5px] ${
              blueprint
                ? 'border-[#BFE0FF]/75 text-[#EAF4FF] bg-[#12314E]/60'
                : dark
                ? 'border-vermilion-bright text-[#F7A69E] bg-vermilion/15'
                : 'border-vermilion text-vermilion bg-vermilion/[0.04]'
            }`}
          >
            {stamp}
          </span>
        )}
      </div>
      <h2
        className={`font-serif font-bold text-[28px] sm:text-[35px] lg:text-[42px] leading-[1.18] tracking-[0.025em] ${titleCls}`}
      >
        {title}
      </h2>
      <p className={`mt-3 text-[15px] sm:text-[16px] leading-[1.74] max-w-3xl ${subCls}`}>
        {subtitle}
      </p>
    </header>
  );
};
