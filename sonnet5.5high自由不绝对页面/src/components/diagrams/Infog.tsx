import type { ReactNode } from "react";

interface Props {
  tag: string;
  title: string;
  lead?: string;
  src?: string; // 原文逐字引用
  children: ReactNode;
}

export default function Infog({ tag, title, lead, src, children }: Props) {
  return (
    <aside className="infog rv" aria-label={title}>
      <span className="infog-tag">图解 · {tag}</span>
      <h3 className="infog-title">{title}</h3>
      {lead && <p className="infog-lead">{lead}</p>}
      {children}
      {src && <p className="infog-src">{src}</p>}
    </aside>
  );
}

export const CheckIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M4.5 12.8 9.6 18 19.5 6.5" />
  </svg>
);
export const CrossIcon = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true">
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);
export const ArrowDown = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 4v15M6 13l6 6 6-6" />
  </svg>
);
export const ArrowUp = ({ size = 18 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 20V5M6 11l6-6 6 6" />
  </svg>
);
export const LockIcon = ({ size = 16 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="5" y="11" width="14" height="9.5" rx="2" />
    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
  </svg>
);
