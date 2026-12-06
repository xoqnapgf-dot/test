import type { ReactElement, SVGProps } from "react";

type IconName =
  | "menu"
  | "close"
  | "copy"
  | "download"
  | "print"
  | "arrow-right"
  | "arrow-up"
  | "chevron-down"
  | "chevron-left"
  | "chevron-right"
  | "check"
  | "external"
  | "reset"
  | "quote"
  | "filter";

const PATHS: Record<IconName, ReactElement> = {
  menu: <path d="M4 7h16M4 12h16M4 17h16" />,
  close: <path d="M6 6l12 12M18 6L6 18" />,
  copy: (
    <>
      <rect x="9" y="9" width="11" height="11" rx="1.5" />
      <path d="M5 15V5a1 1 0 0 1 1-1h9" />
    </>
  ),
  download: <path d="M12 4v11m0 0l-4-4m4 4l4-4M5 19h14" />,
  print: (
    <>
      <path d="M7 8V4h10v4M7 16H5a1 1 0 0 1-1-1v-5a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v5a1 1 0 0 1-1 1h-2" />
      <rect x="7" y="13" width="10" height="7" rx="1" />
    </>
  ),
  "arrow-right": <path d="M5 12h14m-6-6l6 6-6 6" />,
  "arrow-up": <path d="M12 19V5m-6 6l6-6 6 6" />,
  "chevron-down": <path d="M6 9l6 6 6-6" />,
  "chevron-left": <path d="M15 6l-6 6 6 6" />,
  "chevron-right": <path d="M9 6l6 6-6 6" />,
  check: <path d="M5 12l5 5L20 7" />,
  external: <path d="M14 5h5v5M19 5l-8 8M19 14v5H5V5h5" />,
  reset: <path d="M4 10a8 8 0 1 1 2 6M4 10V4m0 6h6" />,
  quote: <path d="M7 7h4v4c0 3-1 5-4 6M14 7h4v4c0 3-1 5-4 6" />,
  filter: <path d="M4 6h16M7 12h10M10 18h4" />,
};

export function Icon({
  name,
  className = "",
  ...rest
}: { name: IconName; className?: string } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {PATHS[name]}
    </svg>
  );
}

export function LogoMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <rect width="40" height="40" rx="5" fill="var(--cinnabar)" />
      <rect x="1.5" y="1.5" width="37" height="37" rx="4" fill="none" stroke="var(--paper)" strokeOpacity="0.35" />
      <g fill="var(--paper)">
        <rect x="9" y="8" width="22" height="3" />
        <rect x="9" y="13.5" width="22" height="3" />
        <rect x="9" y="19" width="22" height="3" />
        <rect x="9" y="24.5" width="22" height="3" />
        <rect x="9" y="30" width="9" height="3" />
        <rect x="22" y="30" width="9" height="3" />
      </g>
    </svg>
  );
}
