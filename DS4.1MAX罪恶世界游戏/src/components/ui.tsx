import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import {
  BookOpen,
  Camera,
  ChevronLeft,
  ChevronRight,
  Info,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  ShieldAlert,
  X,
} from "lucide-react";
import { INTRO_GUIDE } from "../data/caseData";
import { cn } from "../utils/cn";

export function Modal({
  open,
  onClose,
  children,
  className,
  closeTone = "paper",
  labelledBy,
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  className?: string;
  closeTone?: "paper" | "inverse";
  labelledBy?: string;
}) {
  const sheetRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const previous = document.activeElement as HTMLElement | null;
    const { overflow } = document.body.style;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => sheetRef.current?.focus(), 20);
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      previous?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={labelledBy}
        tabIndex={-1}
        className={cn("modal-sheet", className)}
      >
        <button
          type="button"
          className={cn("modal-close", closeTone === "inverse" && "inverse")}
          onClick={onClose}
          aria-label="关闭"
        >
          <X size={15} />
        </button>
        {children}
      </div>
    </div>,
    document.body,
  );
}

export function Stamp({
  children,
  sub,
  className,
}: {
  children: ReactNode;
  sub?: string;
  className?: string;
}) {
  return (
    <span className={cn("stamp-ink", className)}>
      {children}
      {sub ? <small>{sub}</small> : null}
    </span>
  );
}

export function ProgressRing({ value, label }: { value: number; label?: string }) {
  const clipped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      className="progress-ring"
      style={{ "--value": clipped } as CSSProperties}
      role="img"
      aria-label={label ?? `进度 ${clipped}%`}
    >
      <span>{clipped}</span>
    </div>
  );
}

const iconProps = {
  viewBox: "0 0 48 48",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.25,
  strokeLinecap: "round" as const,
  strokeLinejoin: "round" as const,
};

export function EvidenceGlyph({ visual }: { visual?: string }) {
  const stroke = "currentColor";
  switch (visual) {
    case "bottles":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M17 12h7v5l3 5v16a2 2 0 0 1-2 2h-9a2 2 0 0 1-2-2V22l3-5z" />
          <path d="M16 25h9M20.5 12V8h3v4" />
          <path d="M31 23h5v11a2 2 0 0 1-2 2h-3a2 2 0 0 1-2-2V26" />
        </svg>
      );
    case "eraser":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M10 33L27 15a3 3 0 0 1 4 0l4 4a3 3 0 0 1 0 4L22 36H14z" />
          <path d="M10 33l4 3M20 22l8 8M28 14l-5 5M33 27l-4 4" />
          <path d="M35 10c2-2 5 0 4 2-.7 1.4-2.6 1.3-3.2-.2" />
        </svg>
      );
    case "camera":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M13 16h17l4 5v12H13a2 2 0 0 1-2-2V18a2 2 0 0 1 2-2z" />
          <path d="M30 21l7-3v15l-7-3M17 16l-2-6h9l3 6M18 27h8" />
        </svg>
      );
    case "slot":
      return (
        <svg {...iconProps} stroke={stroke}>
          <rect x="10" y="8" width="28" height="31" rx="2" />
          <path d="M15 13h18M15 18h18M15 23h18M15 28h6M24 30h9M17 35h14" />
          <path d="M28 28a5 5 0 1 0 5 5" />
        </svg>
      );
    case "coins":
      return (
        <svg {...iconProps} stroke={stroke}>
          <circle cx="19" cy="24" r="10" />
          <path d="M19 14v20M15 19c0-2 2-3 4-3s4 1 4 3-2 2.5-4 3-4 1-4 3 2 3 4 3 4-1 4-3" />
          <path d="M31 30c3 0 6 2 6 6" />
          <circle cx="35" cy="17" r="5" />
        </svg>
      );
    case "needle":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M12 33L34 11M31 8l9 9M15 30l3 3M18 27l3 3" />
          <path d="M25 13v-3h6v4h3v5h-5" />
          <path d="M13 40h22" />
        </svg>
      );
    case "truck":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M6 14h22v17H6zM28 21h8l6 6v4h-5M6 31h5" />
          <circle cx="14" cy="34" r="4" />
          <circle cx="35" cy="34" r="4" />
          <path d="M18 34h13M10 10v4" />
        </svg>
      );
    case "ducks":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M13 28c0-6 5-10 11-10 5 0 8 3 8 7 0 5-4 8-10 8h-7c-1 0-2-1-2-2z" />
          <path d="M31 26l8-3-7 7M20 18c-3 0-4-2-3-4s5-1 4 2M17 24c-4-2-7 1-5 4" />
          <path d="M19 15c1-2 5-2 6 1M17 11c2-2 7-1 9 2M10 16c0-3 4-4 5-1M38 13c2 1 3 3 1 5" />
        </svg>
      );
    case "hat":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M13 28h23l6 9H7zM17 28c0-10 3-17 8-17s8 7 8 17" />
          <path d="M13 32h24M18 20h12M15 35l-2 4M33 35l2 4" />
        </svg>
      );
    case "packet":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M14 10h21l-2 28H16zM14 10l5 6-5 8M35 10l-5 7 4 6" />
          <path d="M19 25h11M20 30h9M25 18v4" />
        </svg>
      );
    case "flowers":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M20 26h10l-2 14H22zM25 26V13" />
          <circle cx="25" cy="10" r="4" />
          <path d="M10 17c4-5 9-3 10 2M39 19c-4-5-9-2-9 3M11 27c4 0 6-2 7-4M38 28c-4 0-6-3-6-5" />
          <path d="M16 36h18" />
        </svg>
      );
    case "syringe":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M15 30L31 14M28 11l9 9M33 16l4-4M12 33l3 3M18 27l5 5M21 24l-4 4M15 30l-3 7 4-1" />
          <rect x="23" y="16" width="10" height="5" transform="rotate(-45 23 16)" />
        </svg>
      );
    case "microscope":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M18 10h8v13h-8zM19 15h6M22 23c-5 0-9 4-9 9 0 4 3 7 7 7h13" />
          <path d="M14 39h25M27 27l8-8M30 16l7 7M11 30h9" />
        </svg>
      );
    case "glasses":
      return (
        <svg {...iconProps} stroke={stroke}>
          <circle cx="15" cy="24" r="7" />
          <circle cx="34" cy="24" r="7" />
          <path d="M22 23h5M8 20l-3-6M41 20l3-6M10 33l-4 5M39 33l4 5" />
        </svg>
      );
    case "video":
      return (
        <svg {...iconProps} stroke={stroke}>
          <rect x="7" y="13" width="34" height="23" rx="2" />
          <path d="M18 13l3-5M30 13l-3-5M21 21l8 4-8 5zM11 31h26" />
        </svg>
      );
    case "garage":
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M8 39V16l16-8 16 8v23M3 39h42M14 39V24h20v15M19 20h10M9 26h3M36 26h3" />
          <path d="M16 30h4M28 30h4M22 39v-5h4v5" />
        </svg>
      );
    case "paper":
    case "file":
    default:
      return (
        <svg {...iconProps} stroke={stroke}>
          <path d="M12 7h17l7 7v27H12zM29 7v8h7M17 22h13M17 27h13M17 32h8" />
          <path d="M16 12c0 2 2 2 3 0" />
        </svg>
      );
  }
}

export function GuideModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} labelledBy="guide-title">
      <div className="modal-header">
        <div className="modal-eyebrow">审阅须知 · READER'S NOTE</div>
        <h2 className="modal-title" id="guide-title">
          怎样翻阅这本卷宗
        </h2>
        <p className="modal-subtitle">
          不需要按顺序做对任何事。你只需把看到的、没看到的、和不敢看的，分开放在桌上。
        </p>
      </div>
      <div className="modal-body">
        <div className="guide-list">
          {INTRO_GUIDE.map((item, index) => (
            <div className="guide-item" key={item.title}>
              <span className="n">{String(index + 1).padStart(2, "0")}</span>
              <div>
                <h4>{item.title}</h4>
                <p>{item.text}</p>
              </div>
            </div>
          ))}
        </div>
        <div
          className="secret-box"
          style={{ marginTop: 19, background: "rgba(168,59,42,.05)" }}
        >
          <div className="secret-locked">
            <ShieldAlert size={15} />
            <span>
              阅读前请知悉：本故事涉及未成年人死亡、校园霸凌与投毒，全部情节为虚构。你的进度会自动保存在本机。
            </span>
          </div>
        </div>
      </div>
      <div className="modal-footer">
        <span className="mono">AUTO-SAVE · LOCAL ONLY · CASE 001</span>
        <button className="btn btn-primary btn-sm" onClick={onClose}>
          开始审阅
          <ChevronRight size={13} />
        </button>
      </div>
    </Modal>
  );
}

export function ImageLightbox({
  open,
  onClose,
  src,
  title,
  subtitle,
}: {
  open: boolean;
  onClose: () => void;
  src?: string;
  title: string;
  subtitle?: string;
}) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      className="lightbox"
      closeTone="inverse"
    >
      {src ? <img src={src} alt={title} /> : null}
      <div className="lightbox-bar">
        <span>
          <Camera size={12} style={{ display: "inline", marginRight: 6 }} />
          {title}
        </span>
        <span>{subtitle ?? "现场影像资料 · 内部审阅"}</span>
      </div>
    </Modal>
  );
}

const CAPTIONS = [
  { at: 0, text: "2015-12-11　16:41　实验楼四楼走廊。镜头在晃。" },
  { at: 5, text: "贺子航把草帽举高，在手指上转。草帽的边沿散了几处。" },
  { at: 12, text: "“还给我。那是我爸的。”" },
  { at: 19, text: "马骁捏着嗓子学鸭叫。刘一鸣抱着书包，孙浩举着手机。" },
  { at: 25, text: "手腕一松。草帽被扔出窗外，落在雨棚边，一半悬空。" },
  { at: 32, text: "陈小满爬上窗台。他回头看了四个人一眼——没有哭。" },
  { at: 38, text: "雨水洇湿了他的校服裤子。他弯腰，捡起草帽，抱在胸口。" },
  { at: 43, text: "“鸭子会飞！鸭子会飞！”　画面里只剩下笑声和雨声。" },
  { at: 47, text: "四十七秒结束。视频没有拍到坠落的那一秒。" },
];

export function VideoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(true);
  const ended = time >= 47;

  useEffect(() => {
    if (!open) return;
    setTime(0);
    setPlaying(true);
  }, [open]);

  useEffect(() => {
    if (!open || !playing || ended) return;
    const id = window.setInterval(() => {
      setTime((prev) => Math.min(47, prev + 0.2));
    }, 200);
    return () => window.clearInterval(id);
  }, [open, playing, ended]);

  const caption =
    [...CAPTIONS].reverse().find((item) => time >= item.at) ?? CAPTIONS[0];
  const mm = String(Math.floor(time / 60)).padStart(2, "0");
  const ss = String(Math.floor(time % 60)).padStart(2, "0");

  const toggle = () => {
    if (ended) {
      setTime(0);
      setPlaying(true);
      return;
    }
    setPlaying((value) => !value);
  };

  return (
    <Modal open={open} onClose={onClose} className="bare wide" closeTone="inverse">
      <div className="video-frame">
        <div className="video-topbar">
          <span>证物影像 / 07-VIDEO-1211</span>
          <span>手机竖拍转置 · 无声音修复 · 重建</span>
        </div>
        <div
          className="video-stage"
          onClick={toggle}
          role="button"
          tabIndex={0}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              toggle();
            }
          }}
          aria-label={playing ? "暂停影像重建" : "播放影像重建"}
        >
          <div className="video-hallway" />
          <div className="video-floor" />
          <div className="video-window" />
          <span className="video-timestamp">
            2015-12-11　16:41:{String(12 + Math.floor(time * 0.8)).padStart(2, "0")}
          </span>
          <div className="video-figure f1" />
          <div className="video-figure f2" />
          <div className="video-figure f3" />
          <div className="video-figure f4" />
          <div className="video-figure f5" />
          <div className="video-hat" />
          <div className="video-grain" />
          <div className="video-caption" aria-live="polite">
            {caption.text}
          </div>
          {!playing ? (
            <div
              style={{
                position: "absolute",
                inset: 0,
                display: "grid",
                placeItems: "center",
                zIndex: 5,
                background: "rgba(8,12,9,.34)",
              }}
            >
              <span
                style={{
                  width: 54,
                  height: 54,
                  borderRadius: "50%",
                  border: "1px solid rgba(238,229,212,.6)",
                  display: "grid",
                  placeItems: "center",
                  color: "rgba(238,229,212,.9)",
                }}
              >
                <Play size={20} />
              </span>
            </div>
          ) : null}
        </div>
        <div className="video-controls">
          <button type="button" onClick={toggle} aria-label={playing ? "暂停" : "播放"}>
            {playing ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            type="button"
            onClick={() => {
              setTime(0);
              setPlaying(true);
            }}
            aria-label="重新播放"
          >
            <RotateCcw size={12} />
          </button>
          <div
            className="video-progress"
            role="progressbar"
            aria-valuenow={Math.round(time)}
            aria-valuemin={0}
            aria-valuemax={47}
          >
            <i style={{ width: `${(time / 47) * 100}%` }} />
          </div>
          <span className="video-time">
             {mm}:{ss} / 00:47
          </span>
        </div>
        <div className="video-footnote">
          <Info size={11} />
          <span>
            这是网页内重建的叙事影像，不是原始视频文件。原始影像因涉及未成年人死亡，未在卷宗中公开。镜头未拍到坠落的那一秒。
          </span>
        </div>
      </div>
    </Modal>
  );
}

export function SheetHeader({
  eyebrow,
  title,
  subtitle,
  id,
  children,
}: {
  eyebrow: string;
  title: string;
  subtitle?: string;
  id?: string;
  children?: ReactNode;
}) {
  return (
    <div className="modal-header">
      <div className="modal-eyebrow">{eyebrow}</div>
      <h2 className="modal-title" id={id}>
        {title}
      </h2>
      {subtitle ? <p className="modal-subtitle">{subtitle}</p> : null}
      {children}
    </div>
  );
}

export function ChapterNavControl({
  disabled,
  onPrev,
  onNext,
  label,
}: {
  disabled?: boolean;
  onPrev?: () => void;
  onNext?: () => void;
  label?: ReactNode;
}) {
  return (
    <div className="readonly" style={{ display: "flex", gap: 6 }}>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={onPrev}
        disabled={disabled}
        aria-label="上一段"
      >
        <ChevronLeft size={13} />
      </button>
      <span className="mono" style={{ alignSelf: "center", fontSize: 7 }}>
        {label}
      </span>
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        onClick={onNext}
        disabled={disabled}
        aria-label="下一段"
      >
        <ChevronRight size={13} />
      </button>
    </div>
  );
}

export const EmptyHint = ({
  text,
  title,
}: {
  text: string;
  title?: string;
}) => (
  <div className="empty-state">
    <BookOpen />
    {title ? (
      <div className="serif" style={{ color: "#3f493c", marginBottom: 4 }}>
        {title}
      </div>
    ) : null}
    {text}
  </div>
);

export const FieldLabel = ({
  children,
}: {
  children: ReactNode;
}) => (
  <label>
    <ScrollText size={10} /> {children}
  </label>
);
