import React from 'react';

interface BrassToggleProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  desc?: string;
}

export const BrassToggle: React.FC<BrassToggleProps> = ({ checked, onChange, label, desc }) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    onClick={() => onChange(!checked)}
    className="group flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left transition-all"
    style={{
      background: checked
        ? 'linear-gradient(135deg, rgba(var(--sf-accent-rgb), 0.14) 0%, rgba(255,250,238,0.03) 100%)'
        : 'rgba(255, 248, 232, 0.028)',
      boxShadow: checked
        ? 'inset 0 0 0 1px rgba(var(--sf-accent-rgb), 0.42)'
        : 'inset 0 0 0 1px rgba(255, 248, 232, 0.08)',
    }}
  >
    <div className="min-w-0">
      <div className="text-[13px] font-semibold text-[#F7F2E8]">{label}</div>
      {desc && <div className="mt-0.5 text-xs leading-snug text-[#E8DEC8]/65">{desc}</div>}
    </div>
    {/* Tactile brass mechanical switch */}
    <span
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-all duration-200"
      style={{
        background: checked
          ? 'linear-gradient(90deg, #9C7834, var(--sf-accent))'
          : 'rgba(8, 7, 6, 0.72)',
        boxShadow: checked
          ? 'inset 0 1px 2px rgba(0,0,0,0.35), 0 0 12px rgba(var(--sf-accent-rgb), 0.35)'
          : 'inset 0 1px 4px rgba(0,0,0,0.8), 0 0 0 1px rgba(255,248,232,0.14)',
      }}
    >
      <span
        className="h-5 w-5 rounded-full shadow-md transition-transform duration-200"
        style={{
          transform: checked ? 'translateX(20px)' : 'translateX(0px)',
          background: checked
            ? 'radial-gradient(circle at 35% 30%, #FFFFFF 0%, #FFF3CE 55%, #C9A04F 100%)'
            : 'radial-gradient(circle at 35% 30%, #8C857B 0%, #4E4942 80%)',
        }}
      />
    </span>
  </button>
);

interface OperaFaderProps {
  label: string;
  sub?: string;
  valueText: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  color?: string;
  onChange: (val: number) => void;
  onCommit?: () => void;
  onStep?: (delta: number) => void;
  stepDelta?: number;
}

export const OperaFader: React.FC<OperaFaderProps> = ({
  label,
  sub,
  valueText,
  value,
  min,
  max,
  step = 1,
  color = 'var(--sf-accent)',
  onChange,
  onCommit,
  onStep,
  stepDelta,
}) => {
  const pct = `${Math.max(0, Math.min(100, ((value - min) / Math.max(1e-6, max - min)) * 100)).toFixed(1)}%`;
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <div className="flex items-baseline gap-2 min-w-0">
          <span className="text-[13px] font-semibold text-[#F6F0E4]">{label}</span>
          {sub && <span className="truncate font-editorial text-xs italic text-[#E8DEC8]/58">{sub}</span>}
        </div>
        <span className="shrink-0 font-mono text-[13px] font-bold tabular-nums" style={{ color }}>
          {valueText}
        </span>
      </div>
      <div className="flex items-center gap-2">
        {onStep && stepDelta !== undefined && (
          <button
            type="button"
            onClick={() => onStep(-stepDelta)}
            className="flex h-7 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] font-mono text-xs font-bold text-[#F3ECDC] transition hover:bg-white/[0.14]"
          >
            −
          </button>
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          onMouseUp={onCommit}
          onTouchEnd={onCommit}
          className="opera-fader w-full"
          style={{ '--pct': pct, '--fader-color': color } as React.CSSProperties}
        />
        {onStep && stepDelta !== undefined && (
          <button
            type="button"
            onClick={() => onStep(stepDelta)}
            className="flex h-7 w-9 shrink-0 items-center justify-center rounded-full bg-white/[0.06] font-mono text-xs font-bold text-[#F3ECDC] transition hover:bg-white/[0.14]"
          >
            +
          </button>
        )}
      </div>
    </div>
  );
};
