import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement> & { size?: number };

const base = (size: number): SVGProps<SVGSVGElement> => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.35,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
});

export const ArrowUpRight = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M7 17 17 7" />
    <path d="M8 7h9v9" />
  </svg>
);

export const ArrowRight = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M4 12h15" />
    <path d="m13 6 6 6-6 6" />
  </svg>
);

export const ArrowLeft = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M20 12H5" />
    <path d="m11 18-6-6 6-6" />
  </svg>
);

export const Search = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="11" cy="11" r="6.5" />
    <path d="m16 16 4.5 4.5" />
  </svg>
);

export const Close = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M6 6l12 12M18 6 6 18" />
  </svg>
);

export const Menu = ({ size = 20, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M3 7h18M3 12h18M3 17h18" />
  </svg>
);

export const ChevronDown = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const ChevronRight = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="m9 6 6 6-6 6" />
  </svg>
);

export const Plus = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const Minus = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M5 12h14" />
  </svg>
);

export const Copy = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <rect x="8" y="8" width="11" height="11" rx="1" />
    <path d="M16 8V5H5v11h3" />
  </svg>
);

export const Check = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="m5 12 4.5 4.5L19 7" />
  </svg>
);

export const Compass = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="m15.4 8.6-2.1 4.7-4.7 2.1 2.1-4.7z" />
  </svg>
);

export const Layers = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="m12 3 9 5-9 5-9-5 9-5Z" />
    <path d="m3 12 9 5 9-5" />
    <path d="m3 16 9 5 9-5" />
  </svg>
);

export const Book = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M4 4.5h6a2.5 2.5 0 0 1 2.5 2.5v13A2 2 0 0 0 10.5 18H4z" />
    <path d="M20 4.5h-6a2.5 2.5 0 0 0-2.5 2.5v13A2 2 0 0 1 13.5 18H20z" />
  </svg>
);

export const Route = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="5" cy="18" r="2" />
    <circle cx="19" cy="6" r="2" />
    <path d="M7 18h6.5a3.5 3.5 0 0 0 0-7H10a3 3 0 0 1 0-6h7" />
  </svg>
);

export const Rotate = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M20 7v5h-5" />
    <path d="M19 12a7 7 0 1 1-2.1-5" />
  </svg>
);

export const CopyCheck = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M4 12l4 4L16 8" />
    <path d="M13 5h6v6" />
  </svg>
);

export const QuoteMark = ({ size = 38, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden {...props}>
    <path
      d="M19 11C11 15 7 21 7 30v7h14V23h-8c0-5 2-8 8-11l-2-1Zm22 0c-8 4-12 10-12 19v7h14V23h-8c0-5 2-8 8-11l-2-1Z"
      stroke="currentColor"
      strokeWidth="1"
      strokeLinejoin="round"
    />
  </svg>
);

export const StarMark = ({ size = 22, ...props }: IconProps) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden {...props}>
    <circle cx="16" cy="16" r="5.5" stroke="currentColor" strokeWidth="1" />
    <path d="M16 1v6M16 25v6M1 16h6M25 16h6" stroke="currentColor" strokeWidth="1" />
    <path d="m5.5 5.5 4.2 4.2M22.3 22.3l4.2 4.2M26.5 5.5l-4.2 4.2M9.7 22.3l-4.2 4.2" stroke="currentColor" strokeWidth="0.7" />
  </svg>
);

export const Globe = ({ size = 18, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M3.5 12h17M12 3.5c2.7 3.1 4 5.7 4 8.5s-1.3 5.4-4 8.5c-2.7-3.1-4-5.7-4-8.5s1.3-5.4 4-8.5Z" />
  </svg>
);

export const Info = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="12" cy="12" r="8.5" />
    <path d="M12 11v5.5M12 7.5v.4" />
  </svg>
);

export const Phone = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <rect x="7" y="2.5" width="10" height="19" rx="2" />
    <path d="M10.5 18.5h3" />
  </svg>
);

export const Code = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" />
  </svg>
);

export const Download = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M12 3v12M7 10l5 5 5-5M4 20h16" />
  </svg>
);

export const Sliders = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <path d="M4 7h10M18 7h2M4 17h2M10 17h10" />
    <circle cx="16" cy="7" r="2" />
    <circle cx="8" cy="17" r="2" />
  </svg>
);

export const Share = ({ size = 16, ...props }: IconProps) => (
  <svg {...base(size)} {...props}>
    <circle cx="18" cy="5.5" r="2.5" />
    <circle cx="6" cy="12" r="2.5" />
    <circle cx="18" cy="18.5" r="2.5" />
    <path d="m8.2 10.8 7.6-4M8.2 13.2l7.6 4" />
  </svg>
);
