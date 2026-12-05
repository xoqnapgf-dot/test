import type {
  ButtonHTMLAttributes,
  CSSProperties,
  InputHTMLAttributes,
  ReactNode,
} from "react";
import { cn } from "../utils/cn";

export function SectionHeading({
  index,
  title,
  meta,
  action,
}: {
  index: string;
  title: string;
  meta?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <div className="flex items-baseline gap-2.5">
        <span className="font-mono text-[9px] tracking-[0.18em] text-[var(--faint)]">
          {index}
        </span>
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.17em] text-[var(--ink-dim)]">
          {title}
        </h2>
      </div>
      {action ?? (
        <span className="font-mono text-[8px] uppercase tracking-[0.16em] text-[var(--faint)]">
          {meta}
        </span>
      )}
    </div>
  );
}

interface RangeProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "onChange" | "value"> {
  value: number;
  onChange: (value: number) => void;
  from?: string;
  to?: string;
}

export function Range({
  value,
  min = 0,
  max = 1,
  step = 0.01,
  from = "#819d94",
  to = "#f0c08e",
  className,
  onChange,
  ...rest
}: RangeProps) {
  const numericMin = Number(min);
  const numericMax = Number(max);
  const progress = Math.min(
    100,
    Math.max(0, ((value - numericMin) / (numericMax - numericMin)) * 100)
  );
  return (
    <input
      {...rest}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(event) => onChange(Number(event.target.value))}
      className={cn("ui-range", className)}
      style={
        {
          "--range-progress": `${progress}%`,
          "--range-from": from,
          "--range-to": to,
        } as CSSProperties
      }
    />
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  compact = false,
  disabled = false,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  compact?: boolean;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={cn(
        "toggle",
        checked && "is-on",
        compact && "toggle-compact",
        disabled && "opacity-40"
      )}
    >
      <span className="toggle-thumb" />
    </button>
  );
}

interface Option<T extends string> {
  value: T;
  label: string;
  hint?: string;
}

export function Segmented<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  className,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  className?: string;
}) {
  return (
    <div
      className={cn("segmented", className)}
      role="group"
      aria-label={ariaLabel}
    >
      {options.map((option) => (
        <button
          type="button"
          key={option.value}
          onClick={() => onChange(option.value)}
          aria-pressed={value === option.value}
          className={cn(
            "segmented-item",
            value === option.value && "is-active"
          )}
          title={option.hint}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function IconButton({
  children,
  label,
  className,
  active = false,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & {
  label: string;
  active?: boolean;
}) {
  return (
    <button
      {...rest}
      type="button"
      aria-label={label}
      title={label}
      className={cn("icon-button", active && "is-active", className)}
    >
      {children}
    </button>
  );
}

export function SwitchRow({
  label,
  description,
  checked,
  onChange,
  disabled,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (value: boolean) => void;
  disabled?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center justify-between gap-3 py-2",
        disabled && "opacity-45"
      )}
    >
      <div className="min-w-0">
        <div className="text-[11px] font-medium text-[var(--ink-dim)]">
          {label}
        </div>
        {description ? (
          <div className="mt-0.5 text-[9px] leading-relaxed text-[var(--faint)]">
            {description}
          </div>
        ) : null}
      </div>
      <Toggle
        checked={checked}
        onChange={onChange}
        label={label}
        compact
        disabled={disabled}
      />
    </div>
  );
}

export function Stat({
  value,
  label,
  accent,
}: {
  value: string | number;
  label: string;
  accent?: string;
}) {
  return (
    <div className="stat-cell">
      <span
        className="stat-value"
        style={accent ? { color: accent } : undefined}
      >
        {value}
      </span>
      <span className="stat-label">{label}</span>
    </div>
  );
}

export function AxisChip({ axis }: { axis: string }) {
  const color =
    axis === "X"
      ? "var(--axis-x)"
      : axis === "Y"
        ? "var(--axis-y)"
        : axis === "Z"
          ? "var(--axis-z)"
          : "var(--axis-w)";
  return (
    <span
      className="inline-flex h-[15px] w-[15px] items-center justify-center rounded-[3px] font-mono text-[8px] font-semibold"
      style={{
        color,
        backgroundColor: `color-mix(in srgb, ${color} 11%, transparent)`,
        boxShadow: `inset 0 0 0 0.5px color-mix(in srgb, ${color} 27%, transparent)`,
      }}
    >
      {axis}
    </span>
  );
}
