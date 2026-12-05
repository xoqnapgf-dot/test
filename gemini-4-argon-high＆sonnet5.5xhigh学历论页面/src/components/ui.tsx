import React, { useEffect, useRef, useState } from 'react';
import type { LucideIcon } from 'lucide-react';

export const prefersReducedMotion = (): boolean =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Fires once when the element first scrolls into view. Degrades to "already seen" when unsupported. */
export function useInView<T extends Element = HTMLDivElement>(threshold = 0.12) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: '0px 0px -4% 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

export const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({
  children,
  className = '',
  delay = 0,
}) => {
  const [ref, seen] = useInView<HTMLDivElement>(0.06);
  return (
    <div
      ref={ref}
      className={`reveal ${seen ? 'is-in' : ''} ${className}`}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
    >
      {children}
    </div>
  );
};

export type Tone = 'gold' | 'blue' | 'seal' | 'green';

/** Qualitative 5-step meter. It is an illustration of the essay's wording, not a statistic. */
export const Meter: React.FC<{
  level: number;
  words: [string, string, string, string, string];
  tone?: Tone;
  label: string;
}> = ({ level, words, tone = 'gold', label }) => {
  const [ref, seen] = useInView<HTMLDivElement>(0.3);
  return (
    <div ref={ref} className="min-w-0">
      <div className="flex items-baseline justify-between gap-2 text-[0.82em]">
        <span className="text-[var(--text-secondary)]">{label}</span>
        <strong className={`tone-text-${tone} whitespace-nowrap`}>{words[Math.max(0, Math.min(4, level - 1))]}</strong>
      </div>
      <div className="mt-1.5 grid grid-cols-5 gap-1" role="img" aria-label={`${label}：${words[level - 1]}（示意刻度）`}>
        {[1, 2, 3, 4, 5].map((i) => (
          <span
            key={i}
            className={`meter-seg ${seen && i <= level ? `on tone-bg-${tone}` : ''}`}
            style={{ transitionDelay: `${i * 90}ms` }}
          />
        ))}
      </div>
    </div>
  );
};

export const IllustrativeNote: React.FC<{ children?: React.ReactNode }> = ({ children }) => (
  <p className="mt-2 text-[0.74em] leading-relaxed text-[var(--text-muted)]">
    {children ?? '示意刻度：编者依原文的定性描述绘制，不是统计数据。'}
  </p>
);

export const PanelHead: React.FC<{
  icon: LucideIcon;
  kicker: string;
  title: string;
  badge?: string;
}> = ({ icon: Icon, kicker, title, badge }) => (
  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
    <div className="flex min-w-0 items-start gap-3">
      <span className="icon-tile">
        <Icon className="h-[1.1em] w-[1.1em]" />
      </span>
      <div className="min-w-0">
        <div className="kicker">{kicker}</div>
        <h3 className="mt-0.5 font-serif text-[1.18em] font-bold leading-snug text-[var(--text-primary)]">{title}</h3>
      </div>
    </div>
    {badge && <span className="chip chip-gold">{badge}</span>}
  </div>
);

export function Tabs<T extends string>({
  items,
  value,
  onChange,
  label,
}: {
  items: { id: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
  label: string;
}) {
  return (
    <div className="flex flex-wrap gap-1.5" role="tablist" aria-label={label}>
      {items.map((it) => (
        <button
          key={it.id}
          type="button"
          role="tab"
          aria-selected={value === it.id}
          onClick={() => onChange(it.id)}
          className={`tab-btn ${value === it.id ? 'is-active' : ''}`}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

export const BulletList: React.FC<{ items: string[]; tone?: Tone }> = ({ items, tone = 'gold' }) => (
  <ul className="space-y-1.5 text-[0.86em] leading-relaxed text-[var(--text-primary)]">
    {items.map((it) => (
      <li key={it} className="flex items-start gap-2">
        <span className={`mt-[0.62em] h-1.5 w-1.5 shrink-0 rounded-full tone-bg-${tone}`} />
        <span className="min-w-0">{it}</span>
      </li>
    ))}
  </ul>
);
