import type { SVGProps } from "react";

export type IconName =
  | "search"
  | "menu"
  | "close"
  | "down"
  | "up"
  | "right"
  | "print"
  | "plus"
  | "minus"
  | "check"
  | "alert"
  | "sun"
  | "lock"
  | "file"
  | "chevron"
  | "download"
  | "reset"
  | "clock"
  | "eye"
  | "shield"
  | "target"
  | "grid"
  | "volume";

const paths: Record<IconName, React.ReactNode> = {
  search: (
    <>
      <circle cx="11" cy="11" r="6.25" />
      <path d="m15.7 15.7 3.6 3.6" />
    </>
  ),
  menu: (
    <>
      <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h11" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  down: <path d="M12 3.5v16M5.5 13l6.5 6.5L18.5 13" />,
  up: <path d="M12 20.5v-16M5.5 11 12 4.5 18.5 11" />,
  right: <path d="M4 12h16M13 5l7 7-7 7" />,
  print: (
    <>
      <path d="M7 8V3.5h10V8" />
      <rect x="3.5" y="8" width="17" height="9.5" rx="1" />
      <path d="M7 14h10v6.5H7z" />
      <path d="M17.5 11.5h1" />
    </>
  ),
  plus: <path d="M12 4.5v15M4.5 12h15" />,
  minus: <path d="M4.5 12h15" />,
  check: <path d="m4.5 12.5 5 5 10-11" />,
  alert: (
    <>
      <path d="M12 3.2 22 21H2z" />
      <path d="M12 9v5.5M12 17.5v.5" />
    </>
  ),
  sun: (
    <>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 1.8v2.6M12 19.6v2.6M1.8 12h2.6M19.6 12h2.6M4.8 4.8l1.9 1.9M17.3 17.3l1.9 1.9M19.2 4.8l-1.9 1.9M6.7 17.3l-1.9 1.9" />
    </>
  ),
  lock: (
    <>
      <rect x="4.5" y="10" width="15" height="10.5" rx="1" />
      <path d="M8 10V7.5a4 4 0 0 1 8 0V10M12 14v3" />
    </>
  ),
  file: (
    <>
      <path d="M5 2.5h9l5 5v14H5z" />
      <path d="M14 2.5v5h5M8.5 12h7M8.5 15.5h7M8.5 19h4" />
    </>
  ),
  chevron: <path d="m5.5 9 6.5 6.5L18.5 9" />,
  download: <path d="M12 3v12M7 10.5l5 5 5-5M4 20.5h16" />,
  reset: (
    <>
      <path d="M3.6 10.2A9 9 0 1 1 5.4 17" />
      <path d="M3.5 3.8v6.4h6.4" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.7" />
      <path d="M12 7v5.4l3.4 2" />
    </>
  ),
  eye: (
    <>
      <path d="M1.8 12S5.5 4.8 12 4.8 22.2 12 22.2 12 18.5 19.2 12 19.2 1.8 12 1.8 12Z" />
      <circle cx="12" cy="12" r="3.1" />
    </>
  ),
  shield: (
    <>
      <path d="M12 2.5 20 6v6c0 5-3.4 8.2-8 9.5-4.6-1.3-8-4.5-8-9.5V6z" />
      <path d="m8.5 12 2.4 2.4 4.6-5" />
    </>
  ),
  target: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="3.6" />
      <path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" />
    </>
  ),
  grid: (
    <>
      <rect x="3.5" y="3.5" width="7" height="7" />
      <rect x="13.5" y="3.5" width="7" height="7" />
      <rect x="3.5" y="13.5" width="7" height="7" />
      <rect x="13.5" y="13.5" width="7" height="7" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9h4l5-4v14l-5-4H4z" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.5 8.5 0 0 1 0 12" />
    </>
  ),
};

export function Icon({
  name,
  size = 16,
  ...rest
}: { name: IconName; size?: number } & SVGProps<SVGSVGElement>) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.4}
      strokeLinecap="square"
      strokeLinejoin="miter"
      aria-hidden="true"
      focusable="false"
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}

export function BrandGlyph() {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1">
        <path d="M24 5.5v37M5.5 24h37" opacity=".28" />
        <circle cx="24" cy="24" r="14.5" opacity=".55" />
        <path d="M24 15.5c6.3 3.4 6.3 13.6 0 17-6.3-3.4-6.3-13.6 0-17Z" />
        <path d="M24 18v12" opacity=".7" />
      </g>
      <g fill="currentColor">
        <circle cx="24" cy="24" r="1.35" />
        <circle cx="24" cy="9.5" r="1" />
      </g>
      <path d="M24 2v5M24 41v5M2 24h5M41 24h5" stroke="currentColor" strokeWidth="1" />
    </svg>
  );
}
