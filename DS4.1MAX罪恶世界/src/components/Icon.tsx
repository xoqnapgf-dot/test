import type { SVGProps } from "react";

export type IconName =
  | "book"
  | "menu"
  | "search"
  | "bookmark"
  | "bookmarkFill"
  | "moon"
  | "sun"
  | "contrast"
  | "volume"
  | "volumeOff"
  | "type"
  | "settings"
  | "close"
  | "left"
  | "right"
  | "down"
  | "up"
  | "note"
  | "folder"
  | "check"
  | "lock"
  | "copy"
  | "home"
  | "focus"
  | "pin"
  | "clock"
  | "camera"
  | "quote"
  | "trash"
  | "plus"
  | "arrowUpRight"
  | "archive"
  | "eye"
  | "expand";

const paths: Record<IconName, React.ReactNode> = {
  book: (
    <>
      <path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19a1 1 0 0 1 1 1v17.5a.5.5 0 0 1-.8.4L12 17l-7.2 3.9A.5.5 0 0 1 4 20.5Z" />
      <path d="M4.5 4.5A2.5 2.5 0 0 1 7 2h12" />
      <path d="M8 6h7M8 10h5" />
    </>
  ),
  menu: (
    <>
      <path d="M3.5 6.5h17M3.5 12h17M3.5 17.5h17" />
    </>
  ),
  search: (
    <>
      <circle cx="10.8" cy="10.8" r="6.6" />
      <path d="m16 16 4.3 4.3" />
    </>
  ),
  bookmark: <path d="M6 3.8h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.8a1 1 0 0 1 1-1Z" />,
  bookmarkFill: <path d="M6 3.8h12a1 1 0 0 1 1 1V21l-7-4.5L5 21V4.8a1 1 0 0 1 1-1Z" fill="currentColor" />,
  moon: <path d="M20 14.4A8.6 8.6 0 0 1 9.6 4 8.5 8.5 0 1 0 20 14.4Z" />,
  sun: (
    <>
      <circle cx="12" cy="12" r="4.1" />
      <path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.2 5.2l1.6 1.6M17.2 17.2l1.6 1.6M18.8 5.2l-1.6 1.6M6.8 17.2l-1.6 1.6" />
    </>
  ),
  contrast: (
    <>
      <circle cx="12" cy="12" r="8.6" />
      <path d="M12 3.4v17.2A8.6 8.6 0 0 0 12 3.4Z" fill="currentColor" stroke="none" />
    </>
  ),
  volume: (
    <>
      <path d="M4 9.5h3.5L12.5 5v14L7.5 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z" />
      <path d="M16 8.5a5 5 0 0 1 0 7M18.8 6a8.6 8.6 0 0 1 0 12" />
    </>
  ),
  volumeOff: (
    <>
      <path d="M4 9.5h3.5L12.5 5v14L7.5 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1Z" />
      <path d="m16.5 9.5 5 5M21.5 9.5l-5 5" />
    </>
  ),
  type: (
    <>
      <path d="M4 6.2V4.5h16v1.7M12 4.5v15M8.5 19.5h7" />
    </>
  ),
  settings: (
    <>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-2.87 2.87-.06-.06a1.7 1.7 0 0 0-1.88-.34 1.7 1.7 0 0 0-1.04 1.56V21h-4v-.1A1.7 1.7 0 0 0 8.9 19.4a1.7 1.7 0 0 0-1.88.34l-.06.06-2.87-2.87.06-.06A1.7 1.7 0 0 0 4.5 15a1.7 1.7 0 0 0-1.56-1.04H2.8v-4h.14A1.7 1.7 0 0 0 4.5 8.9a1.7 1.7 0 0 0-.34-1.88l-.06-.06 2.87-2.87.06.06A1.7 1.7 0 0 0 8.9 4.5 1.7 1.7 0 0 0 10 2.94V2.8h4v.14A1.7 1.7 0 0 0 15.1 4.5a1.7 1.7 0 0 0 1.88-.34l.06-.06 2.87 2.87-.06.06A1.7 1.7 0 0 0 19.4 8.9a1.7 1.7 0 0 0 1.56 1.04h.14v4h-.14A1.7 1.7 0 0 0 19.4 15Z" />
    </>
  ),
  close: <path d="m5 5 14 14M19 5 5 19" />,
  left: <path d="M19 12H4.5M11 4.8 3.8 12l7.2 7.2" />,
  right: <path d="M5 12h14.5M13 4.8 20.2 12 13 19.2" />,
  down: <path d="m5 8.5 7 7 7-7" />,
  up: <path d="m5 15.5 7-7 7 7" />,
  note: (
    <>
      <path d="M5 3.5h11l4 4v13H5a1 1 0 0 1-1-1v-15a1 1 0 0 1 1-1Z" />
      <path d="M15.5 3.5v4.2h4.2M8 11h7M8 15h5" />
    </>
  ),
  folder: (
    <>
      <path d="M3.5 6.2a1 1 0 0 1 1-1h5l2 2h8.5a1 1 0 0 1 1 1v10.4a1 1 0 0 1-1 1h-15a1 1 0 0 1-1-1Z" />
      <path d="M3.5 9.5h17" />
    </>
  ),
  check: <path d="m4.5 12.5 5 5L20 6" />,
  lock: (
    <>
      <rect x="4.6" y="10.2" width="14.8" height="10.4" rx="1.4" />
      <path d="M8 10.2V7.5a4 4 0 0 1 8 0v2.7M12 14.3v2.4" />
    </>
  ),
  copy: (
    <>
      <rect x="8.5" y="8.5" width="11.5" height="12" rx="1.5" />
      <path d="M15.5 8.5v-4a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3.5" />
    </>
  ),
  home: (
    <>
      <path d="M3.5 11 12 3.5 20.5 11" />
      <path d="M5.5 9.4V20h13V9.4M10 20v-5.5h4V20" />
    </>
  ),
  focus: (
    <>
      <path d="M8.5 3.5h-4a1 1 0 0 0-1 1v4M15.5 3.5h4a1 1 0 0 1 1 1v4M8.5 20.5h-4a1 1 0 0 1-1-1v-4M15.5 20.5h4a1 1 0 0 0 1-1v-4" />
      <circle cx="12" cy="12" r="2.2" />
    </>
  ),
  pin: (
    <>
      <path d="M12 21v-6.5" />
      <path d="M8.5 3.5h7l-1 5 3 4H6.5l3-4Z" />
    </>
  ),
  clock: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.2V12l3.2 2" />
    </>
  ),
  camera: (
    <>
      <path d="M3.5 8h3l1.4-2h8.2L17.5 8h3a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-17a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1Z" />
      <circle cx="12" cy="13" r="3.4" />
    </>
  ),
  quote: <path d="M9.5 6.2C6.2 7.5 4.5 10 4.5 13.1c0 2.6 1.4 4.2 3.5 4.2 1.8 0 3.1-1.3 3.1-3.1 0-1.7-1.2-2.9-2.9-2.9-.3 0-.6 0-.8.1.3-1.5 1.4-2.7 3-3.5Zm9 0C15.2 7.5 13.5 10 13.5 13.1c0 2.6 1.4 4.2 3.5 4.2 1.8 0 3.1-1.3 3.1-3.1 0-1.7-1.2-2.9-2.9-2.9-.3 0-.6 0-.8.1.3-1.5 1.4-2.7 3-3.5Z" fill="currentColor" stroke="none" />,
  trash: (
    <>
      <path d="M4.5 7h15M9.5 3.8h5M6.8 7l1 13h8.4l1-13M10 10.5v6M14 10.5v6" />
    </>
  ),
  plus: <path d="M12 5v14M5 12h14" />,
  arrowUpRight: <path d="M6 18 18 6M8.5 6H18v9.5" />,
  archive: (
    <>
      <rect x="3.5" y="4" width="17" height="4.5" rx="1" />
      <path d="M5 8.5h14V19a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1ZM9.5 12.5h5" />
    </>
  ),
  eye: (
    <>
      <path d="M2.8 12S6 6.5 12 6.5 21.2 12 21.2 12 18 17.5 12 17.5 2.8 12 2.8 12Z" />
      <circle cx="12" cy="12" r="2.8" />
    </>
  ),
  expand: <path d="M8.5 3.5h-5v5M15.5 3.5h5v5M8.5 20.5h-5v-5M15.5 20.5h5v-5" />,
};

interface Props extends SVGProps<SVGSVGElement> {
  name: IconName;
  size?: number;
  filled?: boolean;
}

export function Icon({ name, size = 18, filled = false, className, ...rest }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.55}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={className}
      {...rest}
    >
      {paths[name]}
    </svg>
  );
}
