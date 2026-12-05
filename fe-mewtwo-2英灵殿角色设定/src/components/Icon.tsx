import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Bookmark,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Compass,
  Crown,
  Download,
  Eclipse,
  Eye,
  Flame,
  Gem,
  GitBranch,
  Globe2,
  Hourglass,
  Layers3,
  Menu,
  Mountain,
  Orbit,
  Play,
  RotateCcw,
  Scale,
  ScanLine,
  Search,
  Settings2,
  Shield,
  Sparkles,
  Sun,
  Sunrise,
  Sword,
  Target,
  UserRound,
  Volume2,
  VolumeX,
  Waves,
  Wind,
  X,
  Zap,
} from "lucide-react";

const icons = {
  arrowDown: ArrowDown,
  arrowLeft: ArrowLeft,
  arrowRight: ArrowRight,
  arrowUpRight: ArrowUpRight,
  book: BookOpen,
  bookmark: Bookmark,
  check: Check,
  chevronDown: ChevronDown,
  chevronLeft: ChevronLeft,
  chevronRight: ChevronRight,
  compass: Compass,
  crown: Crown,
  download: Download,
  eclipse: Eclipse,
  eye: Eye,
  flame: Flame,
  gem: Gem,
  gitbranch: GitBranch,
  globe: Globe2,
  hourglass: Hourglass,
  layers: Layers3,
  menu: Menu,
  mountain: Mountain,
  orbit: Orbit,
  play: Play,
  reset: RotateCcw,
  scale: Scale,
  scan: ScanLine,
  search: Search,
  settings: Settings2,
  shield: Shield,
  sparkles: Sparkles,
  sun: Sun,
  sunrise: Sunrise,
  sword: Sword,
  target: Target,
  user: UserRound,
  volume: Volume2,
  mute: VolumeX,
  waves: Waves,
  wind: Wind,
  x: X,
  zap: Zap,
};

export function Icon({
  name,
  size = 18,
  className = "",
  strokeWidth = 1.6,
}: {
  name: string;
  size?: number;
  className?: string;
  strokeWidth?: number;
}) {
  const Component = icons[name as keyof typeof icons] || Sparkles;
  return (
    <Component
      size={size}
      strokeWidth={strokeWidth}
      className={className}
      aria-hidden="true"
    />
  );
}

export function Sigil({
  size = 36,
  className = "",
}: {
  size?: number;
  className?: string;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M24 2 43 24 24 46 5 24 24 2Z"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <path
        d="M24 8 37 24 24 40 11 24 24 8Z"
        stroke="currentColor"
        strokeWidth=".7"
      />
      <path
        d="M24 2v44M5 24h38M13 13l22 22M35 13 13 35"
        stroke="currentColor"
        strokeWidth=".6"
      />
      <circle
        cx="24"
        cy="24"
        r="8"
        fill="#111215"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path d="M24 16v16M16 24h16" stroke="currentColor" />
      <circle cx="24" cy="24" r="2" fill="currentColor" />
    </svg>
  );
}

export function Ornament({ className = "" }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 160 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M0 12h62m36 0h62M68 12l12-10 12 10-12 10-12-10Z"
        stroke="currentColor"
        strokeWidth=".8"
      />
      <circle cx="80" cy="12" r="3" fill="currentColor" />
      <path
        d="M24 12l4-3 4 3-4 3-4-3Zm96 0 4-3 4 3-4 3-4-3Z"
        fill="currentColor"
      />
    </svg>
  );
}
