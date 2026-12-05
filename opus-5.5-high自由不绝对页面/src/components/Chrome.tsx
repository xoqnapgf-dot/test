import { useEffect, useState } from "react";
import Seal from "./Seal";
import { SECTIONS } from "../content/meta";
import type { Theme } from "../hooks";

interface FontCtl {
  idx: number;
  inc: () => void;
  dec: () => void;
  reset: () => void;
  max: number;
}

function ThemeIcon({ theme }: { theme: Theme }) {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" className="theme-icon" data-t={theme} aria-hidden="true">
      <mask id="moon-mask">
        <rect width="24" height="24" fill="#fff" />
        <circle className="moon-bite" cx="17" cy="7" r="6" fill="#000" />
      </mask>
      <circle className="sun-core" cx="12" cy="12" r="5" fill="currentColor" mask="url(#moon-mask)" />
      <g className="sun-rays" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        {Array.from({ length: 8 }).map((_, i) => {
          const a = (i * Math.PI) / 4;
          return <line key={i} x1={12 + Math.cos(a) * 8} y1={12 + Math.sin(a) * 8} x2={12 + Math.cos(a) * 10} y2={12 + Math.sin(a) * 10} />;
        })}
      </g>
    </svg>
  );
}

function FontControls({ f, compact = false }: { f: FontCtl; compact?: boolean }) {
  return (
    <div className={`font-ctl ${compact ? "is-compact" : ""}`} role="group" aria-label="字号调节">
      <button type="button" className="icon-btn" onClick={f.dec} disabled={f.idx === 0} aria-label="缩小字号" title="缩小字号">
        <span className="fa fa-s">A</span>
        <span className="fa-sign">−</span>
      </button>
      {!compact && (
        <button type="button" className="font-dots" onClick={f.reset} title="恢复默认字号" aria-label={`当前字号 ${f.idx + 1}/${f.max + 1}，点击恢复默认`}>
          {Array.from({ length: f.max + 1 }).map((_, i) => (
            <i key={i} className={i <= f.idx ? "on" : ""} data-def={i === 2 ? "1" : undefined} />
          ))}
        </button>
      )}
      <button type="button" className="icon-btn" onClick={f.inc} disabled={f.idx === f.max} aria-label="放大字号" title="放大字号">
        <span className="fa fa-l">A</span>
        <span className="fa-sign">+</span>
      </button>
    </div>
  );
}

interface TopBarProps {
  theme: Theme;
  onToggleTheme: (o?: { x: number; y: number }) => void;
  font: FontCtl;
  active: number;
  progress: number;
  onMenu: () => void;
}

export function TopBar({ theme, onToggleTheme, font, active, progress, onMenu }: TopBarProps) {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const cur = active >= 0 ? SECTIONS[active] : null;
  return (
    <div className={`topbar no-print ${scrolled ? "is-scrolled" : ""}`}>
      <div className="topbar-inner">
        <a href="#top" className="brand" aria-label="回到卷首">
          <Seal size={30} />
          <span className="brand-text">
            <b>适之选集</b>
            <em>自由不绝对</em>
          </span>
        </a>

        <div className="topbar-center" aria-live="polite">
          {cur ? (
            <span key={cur.id} className="cur-sec">
              <i>{cur.num}</i>
              <span>{cur.label}</span>
            </span>
          ) : (
            <span key="none" className="cur-sec is-muted">
              <span>卷首</span>
            </span>
          )}
        </div>

        <div className="topbar-actions">
          <div className="hidden sm:block">
            <FontControls f={font} />
          </div>
          <div className="sm:hidden">
            <FontControls f={font} compact />
          </div>
          <button
            type="button"
            className="icon-btn theme-btn"
            onClick={(e) => {
              const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
              onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
            }}
            aria-label={theme === "dark" ? "切换为亮色（纸·墨）" : "切换为暗色（夜·火）"}
            title={theme === "dark" ? "纸 · 墨" : "夜 · 火"}
          >
            <ThemeIcon theme={theme} />
          </button>
          <button type="button" className="icon-btn menu-btn" onClick={onMenu} aria-label="打开目录">
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 7h16M4 12h11M4 17h7" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        </div>
      </div>
      <div className="topbar-progress" aria-hidden="true">
        <i style={{ transform: `scaleX(${progress})` }} />
      </div>
    </div>
  );
}

export function TocRail({ active, progress }: { active: number; progress: number }) {
  return (
    <nav className={`toc-rail no-print ${active >= 0 ? "is-on" : ""}`} aria-label="章节导航">
      <div className="toc-rail-line" aria-hidden="true">
        <i style={{ transform: `scaleY(${progress})` }} />
      </div>
      <ol>
        {SECTIONS.map((s, i) => (
          <li key={s.id} className={i === active ? "is-active" : i < active ? "is-past" : ""}>
            <a href={`#${s.id}`}>
              <span className="toc-num">{s.num}</span>
              <span className="toc-label">{s.label}</span>
            </a>
          </li>
        ))}
        <li className={active === SECTIONS.length ? "is-active" : ""}>
          <a href="#afterword">
            <span className="toc-num toc-num-sm">跋</span>
            <span className="toc-label">编者附记</span>
          </a>
        </li>
      </ol>
    </nav>
  );
}

interface SheetProps {
  open: boolean;
  onClose: () => void;
  active: number;
  theme: Theme;
  onToggleTheme: (o?: { x: number; y: number }) => void;
  font: FontCtl;
}

export function TocSheet({ open, onClose, active, theme, onToggleTheme, font }: SheetProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  return (
    <div className={`sheet no-print ${open ? "is-open" : ""}`} aria-hidden={!open}>
      <div className="sheet-backdrop" onClick={onClose} />
      <aside className="sheet-panel" role="dialog" aria-modal="true" aria-label="目录与阅读设置">
        <div className="sheet-head">
          <span className="kicker">Contents</span>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="关闭目录" tabIndex={open ? 0 : -1}>
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            </svg>
          </button>
        </div>
        <ol className="sheet-list">
          {SECTIONS.map((s, i) => (
            <li key={s.id} className={i === active ? "is-active" : ""}>
              <a href={`#${s.id}`} onClick={onClose} tabIndex={open ? 0 : -1}>
                <span className="sheet-num">{s.num}</span>
                <span className="sheet-txt">
                  <b>{s.label}</b>
                  <small>“{s.epigraph}”</small>
                </span>
              </a>
            </li>
          ))}
          <li>
            <a href="#afterword" onClick={onClose} tabIndex={open ? 0 : -1}>
              <span className="sheet-num">跋</span>
              <span className="sheet-txt">
                <b>编者附记</b>
                <small>分节、注释与核查说明</small>
              </span>
            </a>
          </li>
        </ol>
        <div className="sheet-settings">
          <div className="sheet-row">
            <span className="label-sm">字号</span>
            <FontControls f={font} />
          </div>
          <div className="sheet-row">
            <span className="label-sm">主题</span>
            <button
              type="button"
              className="theme-switch"
              tabIndex={open ? 0 : -1}
              onClick={(e) => {
                const r = (e.currentTarget as HTMLElement).getBoundingClientRect();
                onToggleTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
              }}
            >
              <span className={theme === "dark" ? "on" : ""}>夜 · 火</span>
              <span className={theme === "light" ? "on" : ""}>纸 · 墨</span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  );
}
