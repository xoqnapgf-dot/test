import type { CSSProperties } from 'react';

export function DuckDrawing({ className = '' }: { className?: string }) {
  return <svg className={className} viewBox="0 0 180 135" fill="none" aria-hidden="true">
    <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round">
      <path d="M61 53c-8 4-12 12-10 21 2 8 10 12 17 13-8 10-5 23 7 29 18 9 49 4 59-10 5-7 7-15 5-21 7-1 14-7 17-13-10 4-17 4-24 1-5-9-15-14-26-14-8 0-13 2-18 5" />
      <path d="M53 65c-8-1-15 2-17 6 6 4 12 5 18 3M76 91c10-9 29-9 37-3-3 12-17 19-31 14M83 94c8-4 16-5 23-3M85 119l-3 7-10 1m29-5 2 5 10-1" />
      <path d="M57 51c4-8 9-14 14-19 5-5 17-6 24-2l13 24c-16 7-36 5-51-3Z" />
      <path d="M62 43c12 6 26 8 40 5M39 50c13-7 63-2 82 7 5 3-1 6-10 7-26 2-57-2-74-8-5-2-4-4 2-6Z" />
      <path d="M73 34l-5 8m12-12-5 15m12-15-4 17m11-14-3 15M48 52c19 5 43 8 64 7M89 87c8-4 17-3 23 0M91 104c7 1 14-2 19-6" opacity=".5" />
      <circle cx="62" cy="65" r="1.6" fill="currentColor" stroke="none" />
      <path d="M47 129c22-3 47-3 75 0M58 132h47M29 115l9-2m102 7 10 2" opacity=".35" />
    </g>
  </svg>;
}

export function Rain() {
  return <div className="rain-layer" aria-hidden="true">{Array.from({ length: 24 }, (_, i) => <i key={i} style={{ '--x': `${(i * 43 + 7) % 100}%`, '--delay': `${-(i * 0.47)}s`, '--duration': `${1.7 + (i % 5) * 0.35}s`, '--length': `${24 + (i % 4) * 12}px` } as CSSProperties} />)}</div>;
}

export function ArchiveSeal() {
  return <div className="archive-seal" aria-hidden="true"><span>第</span><span>一</span><span>卷</span></div>;
}
