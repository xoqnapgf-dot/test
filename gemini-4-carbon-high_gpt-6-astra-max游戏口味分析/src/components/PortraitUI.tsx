import { ArrowUpRight } from 'lucide-react';
import type { KeyboardEvent, ReactNode } from 'react';
import { shortName } from '../data/portraitData';

export type SelectGame = (id: number) => void;

export function BrandMark() {
  return (
    <svg viewBox="0 0 32 32" fill="none" aria-hidden="true" className="brand-mark">
      <path d="M4 7.5c4-1 8-.2 12 3.5 4-3.7 8-4.5 12-3.5v17c-4-1-8-.2-12 3.5-4-3.7-8-4.5-12-3.5z" stroke="currentColor" strokeWidth="1.5" />
      <path d="M16 11v17M9 4l7 4 7-4" stroke="currentColor" strokeWidth="1.5" />
    </svg>
  );
}

export function SectionLabel({ number, children }: { number: string; children: ReactNode }) {
  return <p className="section-label"><span>{number}</span><i aria-hidden="true" />{children}</p>;
}

export function Evidence({ ids, onSelect }: { ids: number[]; onSelect: SelectGame }) {
  if (!ids.length) return null;
  return (
    <div className="evidence">
      <span className="evidence-label">回看原评</span>
      {ids.map((id) => <button key={id} type="button" onClick={() => onSelect(id)}>{shortName(id)}<ArrowUpRight size={12} aria-hidden="true" /></button>)}
    </div>
  );
}

// The original reviews contain a few inline Markdown bold markers.
export function OriginalText({ children }: { children: string }) {
  return <>{children.split(/(\*\*[^*]+\*\*)/g).map((part, index) => part.startsWith('**') && part.endsWith('**') ? <strong key={index}>{part.slice(2, -2)}</strong> : part)}</>;
}

export function navigateTabs(event: KeyboardEvent<HTMLElement>) {
  if (!['ArrowRight', 'ArrowLeft', 'ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]')];
  const current = tabs.indexOf(event.target as HTMLButtonElement);
  if (current < 0 || !tabs.length) return;
  event.preventDefault();
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? tabs.length - 1 : (current + (['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 : -1) + tabs.length) % tabs.length;
  tabs[next].focus({ preventScroll: true });
  tabs[next].click();
}