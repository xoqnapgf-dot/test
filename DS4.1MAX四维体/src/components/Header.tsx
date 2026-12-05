import {
  CircleHelp,
  Download,
  Maximize2,
  Minimize2,
  Pause,
  Play,
} from "lucide-react";
import { useLang, type Lang } from "../lib/i18n";
import { cn } from "../utils/cn";
import { IconButton } from "./ui";

const BrandMark = () => (
  <svg
    width="31"
    height="31"
    viewBox="0 0 32 32"
    fill="none"
    aria-hidden="true"
    className="brand-mark"
  >
    <path
      d="M16 2.8 28.4 9.6v12.8L16 29.2 3.6 22.4V9.6L16 2.8Z"
      stroke="currentColor"
      strokeWidth="0.75"
      opacity=".52"
    />
    <path
      d="M16 9.1 22.8 12.8v7.4L16 23.9l-6.8-3.7v-7.4L16 9.1Z"
      stroke="currentColor"
      strokeWidth="0.9"
    />
    <path
      d="m16 2.8 6.8 6.3M28.4 9.6l-5.6 3.2M28.4 22.4l-5.6-2.2M16 29.2v-5.3M3.6 22.4l6.8-3.7M3.6 9.6l5.6 3.2"
      stroke="currentColor"
      strokeWidth="0.65"
      opacity=".35"
    />
    <circle cx="16" cy="16.4" r="1.55" fill="currentColor" />
    <circle cx="16" cy="2.8" r="1.1" fill="#f2bf89" />
  </svg>
);

function LangSwitch({
  lang,
  onChange,
  label,
}: {
  lang: Lang;
  onChange: (lang: Lang) => void;
  label: string;
}) {
  return (
    <div className="lang-switch" role="group" aria-label={label}>
      {(
        [
          ["zh", "中"],
          ["en", "EN"],
        ] as [Lang, string][]
      ).map(([value, text]) => (
        <button
          key={value}
          type="button"
          onClick={() => onChange(value)}
          aria-pressed={lang === value}
          lang={value === "zh" ? "zh-CN" : "en"}
          className={cn("lang-option", lang === value && "is-active")}
        >
          {text}
        </button>
      ))}
    </div>
  );
}

export default function Header({
  objectName,
  onOpenGuide,
  onExport,
  onFullscreen,
  isFullscreen,
  isLive,
  onToggleLive,
  onChangeLang,
}: {
  objectName: string;
  onOpenGuide: () => void;
  onExport: () => void;
  onFullscreen: () => void;
  isFullscreen: boolean;
  isLive: boolean;
  onToggleLive: () => void;
  onChangeLang: (lang: Lang) => void;
}) {
  const { t, lang } = useLang();
  return (
    <header className="app-header">
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex items-center gap-2.5">
          <span className="text-[var(--amber)]">
            <BrandMark />
          </span>
          <div className="hidden leading-none sm:block">
            <div className="flex items-baseline gap-2">
              <span className="text-[13px] font-semibold tracking-[0.195em] text-[var(--ink)]">
                PARALLAX
              </span>
              <span className="font-mono text-[7px] tracking-[0.2em] text-[var(--faint)]">
                / 04
              </span>
            </div>
            <div className="mt-1.5 font-mono text-[7.5px] uppercase tracking-[0.185em] text-[var(--faint)]">
              {t("brand.subtitle")}
            </div>
          </div>
          <div className="leading-none sm:hidden">
            <div className="text-[12px] font-semibold tracking-[0.18em] text-[var(--ink)]">
              PARALLAX
            </div>
            <div className="mt-1 font-mono text-[7px] tracking-[0.14em] text-[var(--faint)]">
              {t("brand.subtitleMobile")}
            </div>
          </div>
        </div>

        <div className="header-divider hidden md:block" />

        <div className="hidden items-center gap-2.5 md:flex">
          <span
            className={`live-dot ${isLive ? "is-live" : ""}`}
            aria-hidden="true"
          />
          <span className="font-mono text-[8.5px] uppercase tracking-[0.16em] text-[var(--muted)]">
            {isLive ? t("header.live") : t("header.held")}
          </span>
          <span className="slash">/</span>
          <span className="max-w-[176px] truncate font-mono text-[8.5px] uppercase tracking-[0.13em] text-[var(--faint)]">
            {objectName}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-1.5 sm:gap-2">
        <div className="mr-1 hidden items-center gap-2 rounded-full border border-[var(--line-soft)] bg-[rgba(255,255,255,0.018)] px-2.5 py-[5px] lg:flex">
          <span className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--faint)]">
            SO(4)
          </span>
          <span className="h-[3px] w-[3px] rounded-full bg-[var(--faint)]" />
          <span className="font-mono text-[7.5px] uppercase tracking-[0.14em] text-[var(--faint)]">
            {t("header.planes")}
          </span>
        </div>

        <LangSwitch lang={lang} onChange={onChangeLang} label={t("header.langAria")} />

        <button
          type="button"
          onClick={onToggleLive}
          className="header-action header-action-drift"
          aria-pressed={isLive}
          aria-label={isLive ? t("header.pauseAria") : t("header.resumeAria")}
        >
          {isLive ? <Pause size={11} /> : <Play size={11} />}
          <span>{isLive ? t("header.pause") : t("header.resume")}</span>
        </button>

        <button
          type="button"
          onClick={onOpenGuide}
          className="header-action"
          aria-label={t("header.notesAria")}
        >
          <CircleHelp size={12} />
          <span className="hidden sm:inline">{t("header.notes")}</span>
        </button>

        <span className="header-divider hidden sm:block" />

        <button
          type="button"
          onClick={onExport}
          className="header-action header-action-accent"
          aria-label={t("header.captureAria")}
        >
          <Download size={12} />
          <span className="hidden sm:inline">{t("header.capture")}</span>
          <span className="hidden font-mono text-[8px] text-[var(--faint)] lg:inline">
            PNG
          </span>
        </button>

        <IconButton
          label={isFullscreen ? t("header.fullscreenExit") : t("header.fullscreenEnter")}
          onClick={onFullscreen}
          className="header-fullscreen"
        >
          {isFullscreen ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
        </IconButton>
      </div>
    </header>
  );
}
