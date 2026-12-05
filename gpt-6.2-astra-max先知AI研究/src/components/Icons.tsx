import type { CSSProperties } from 'react'

const paths: Record<string, React.ReactNode> = {
  download: <><path d="M12 3v12m-5-5 5 5 5-5"/><path d="M4 15v5h16v-5"/></>,
  book: <><path d="M3 4.5c3.6-1 6.5 0 9 2 2.5-2 5.4-3 9-2v14c-3.6-1-6.5 0-9 2-2.5-2-5.4-3-9-2z"/><path d="M12 6.5v14"/></>,
  file: <><path d="M5 3h9l5 5v13H5zM14 3v6h5"/><path d="M8.5 13h7m-7 3.5H14"/></>,
  down: <path d="M12 4v15m-6-6 6 6 6-6"/>,
  up: <path d="M12 20V5m-6 6 6-6 6 6"/>,
  right: <path d="M4 12h15m-6-6 6 6-6 6"/>,
  external: <path d="M6 18 18 6M7 6h11v11"/>,
  calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v5m10-5v5M3 11h18"/></>,
  layers: <><path d="m12 3 10 5-10 5L2 8zM2 12l10 5 10-5M2 16l10 5 10-5"/></>,
  list: <><path d="M8 6h13M8 12h13M8 18h13"/><path d="M3 6h1m-1 6h1m-1 6h1"/></>,
  chevron: <path d="m6 9 6 6 6-6"/>,
  close: <path d="m6 6 12 12M18 6 6 18"/>,
  menu: <path d="M3 6h18M3 12h18M3 18h18"/>,
  adjust: <><path d="M3 7h7m4 0h7M3 17h12m4 0h2"/><circle cx="12" cy="7" r="2"/><circle cx="17" cy="17" r="2"/></>,
  table: <><rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 10h18M9 10v10"/></>,
  print: <><path d="M7 8V3h10v5M7 17H3V8h18v9h-4"/><path d="M7 14h10v7H7zM17 11h1"/></>,
  search: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></>,
  check: <path d="m4 12 5 5L20 6"/>,
  copy: <><rect x="8" y="8" width="12" height="13" rx="2"/><path d="M16 8V3H3v13h5"/></>,
  reset: <><path d="M3 9a9 9 0 1 1 1 9M3 3v6h6"/></>,
  info: <><circle cx="12" cy="12" r="9"/><path d="M12 11v6m0-10v.5"/></>,
  archive: <><rect x="3" y="4" width="18" height="5" rx="1"/><path d="M5 9v12h14V9m-10 4h6"/></>,
}
export function Icon({ name, size = 18, className = '', style }: { name: string; size?: number; className?: string; style?: CSSProperties }) {
  return <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" className={className} style={style}>{paths[name]}</svg>
}
export function Mark() {
  return <svg className="brand-mark" width="37" height="39" viewBox="0 0 39 41" fill="none" aria-hidden="true"><path d="M3 11 20 2l16 9-17 9z" fill="#346749"/><path d="m3 17 6-3.1 10.1 5.5L30 13.7l6 3.3-17 9.1z" fill="#346749"/><path d="m3 23 6-3.1 10.1 5.5L30 19.7l6 3.3-17 9.1z" fill="#346749"/><path d="m3 29 6-3.1 10.1 5.5L30 25.7l6 3.3-17 9.1z" fill="#346749"/></svg>
}