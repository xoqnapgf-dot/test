const base = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export const IconList = () => (
  <svg {...base}><path d="M4 6h16M4 12h16M4 18h10" /></svg>
);
export const IconPrev = () => (
  <svg {...base}><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconNext = () => (
  <svg {...base}><path d="M9 5l7 7-7 7" /></svg>
);
export const IconBack = () => (
  <svg {...base} width={16} height={16}><path d="M15 5l-7 7 7 7" /></svg>
);
export const IconSettings = () => (
  <svg {...base}><path d="M4 7h10M18 7h2M4 17h4M12 17h8" /><circle cx="16" cy="7" r="2" /><circle cx="10" cy="17" r="2" /></svg>
);
export const IconBookmark = ({ filled }: { filled?: boolean }) => (
  <svg {...base} fill={filled ? "currentColor" : "none"}><path d="M6 3h12v18l-6-4-6 4z" /></svg>
);
