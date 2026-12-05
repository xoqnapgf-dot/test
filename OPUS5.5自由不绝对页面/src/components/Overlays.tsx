import { useEffect, useRef } from "react";
import type { ReactNode } from "react";
import { CHAPTERS } from "../lib/chapters";
import { NOTE_MAP, NOTE_INDEX } from "../lib/notes";

function Sheet({ open, onClose, children, label }: { open: boolean; onClose: () => void; children: ReactNode; label: string }) {
  const panelRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const t = window.setTimeout(() => panelRef.current?.focus(), 30);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      clearTimeout(t);
    };
  }, [open, onClose]);

  return (
    <div
      className={`fixed inset-0 z-[70] transition-[visibility] ${open ? "visible" : "invisible delay-500"}`}
      aria-hidden={!open}
    >
      <div
        className={`absolute inset-0 bg-black/45 backdrop-blur-[3px] transition-opacity duration-500 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={onClose}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        className={`absolute inset-x-0 bottom-0 max-h-[86svh] overflow-y-auto rounded-t-[28px] border border-line bg-[var(--surface-solid)] px-5 pb-[max(24px,env(safe-area-inset-bottom))] pt-3 shadow-2xl outline-none transition-transform duration-500 ease-[cubic-bezier(.2,.8,.2,1)] sm:inset-x-auto sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:w-[min(560px,92vw)] sm:rounded-[24px] sm:px-8 sm:pb-8 sm:pt-6 ${
          open
            ? "translate-y-0 sm:-translate-x-1/2 sm:-translate-y-1/2 sm:opacity-100"
            : "translate-y-full sm:-translate-x-1/2 sm:-translate-y-[45%] sm:opacity-0"
        }`}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-[var(--line-strong)] sm:hidden" />
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-line text-mute transition hover:text-accent"
          aria-label="关闭"
        >
          <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
            <path d="M6 6l12 12M18 6L6 18" />
          </svg>
        </button>
        {children}
      </div>
    </div>
  );
}

export function TocSheet({ open, onClose, active }: { open: boolean; onClose: () => void; active: string }) {
  return (
    <Sheet open={open} onClose={onClose} label="目录">
      <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-mute">Contents · 目录</p>
      <h3 className="mt-1 font-brush text-3xl text-ink">自由不绝对，即绝对不自由</h3>
      <ol className="mt-6 space-y-1.5">
        {CHAPTERS.map((c) => {
          const on = c.id === active;
          return (
            <li key={c.id}>
              <a
                href={`#${c.id}`}
                onClick={onClose}
                className={`group flex items-center gap-4 rounded-2xl border px-4 py-3 transition ${
                  on ? "border-[var(--accent)] bg-[var(--accent-soft)]" : "border-transparent hover:border-line hover:bg-[var(--accent-soft)]"
                }`}
              >
                <span className={`w-9 shrink-0 text-center font-brush text-[28px] leading-none ${on ? "text-accent" : "text-mute group-hover:text-accent"}`}>
                  {c.num}
                </span>
                <span className="min-w-0">
                  <span className="block font-serif text-[15px] font-bold text-ink">{c.title}</span>
                  <span className="block truncate font-latin text-[13px] italic text-mute">{c.en}</span>
                </span>
              </a>
            </li>
          );
        })}
        <li>
          <a href="#notes" onClick={onClose} className="flex items-center gap-4 rounded-2xl px-4 py-3 text-mute transition hover:bg-[var(--accent-soft)] hover:text-accent">
            <span className="w-9 text-center font-mono text-xs">注</span>
            <span className="font-serif text-sm">编注（非原文）</span>
          </a>
        </li>
      </ol>
    </Sheet>
  );
}

export function NoteSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const lastRef = useRef<string | null>(null);
  if (id) lastRef.current = id;
  const n = lastRef.current ? NOTE_MAP[lastRef.current] : null;
  return (
    <Sheet open={!!id} onClose={onClose} label="编注">
      {n && (
        <div className="pr-8">
          <p className="font-mono text-[10px] uppercase tracking-[0.3em] text-accent">
            编注 {NOTE_INDEX[n.id]} · 非原文
          </p>
          <h3 className="mt-2 font-serif text-2xl font-bold text-ink">{n.term}</h3>
          <p className="font-latin text-lg italic text-mute">{n.en}</p>
          <div className="hairline my-4" />
          <div className="space-y-3 font-serif text-[15px] leading-[1.95] text-ink2 scaled">
            {n.body.map((b, i) => (
              <p key={i}>{b}</p>
            ))}
          </div>
          <p className="mt-5 text-xs leading-relaxed text-mute">此注释由本页编者为阅读便利而加，仅作背景参考，不代表原作者观点。</p>
        </div>
      )}
    </Sheet>
  );
}

export function SideRail({ active, visible }: { active: string; visible: boolean }) {
  return (
    <nav
      aria-label="章节导航"
      className={`fixed left-5 top-1/2 z-40 hidden -translate-y-1/2 transition-all duration-700 2xl:block ${
        visible ? "opacity-100" : "pointer-events-none -translate-x-4 opacity-0"
      }`}
    >
      <ol className="relative space-y-4 border-l border-line pl-5">
        {CHAPTERS.map((c) => {
          const on = c.id === active;
          return (
            <li key={c.id} className="relative">
              <span
                className={`absolute -left-[25px] top-1/2 h-2 w-2 -translate-y-1/2 rounded-full transition-all duration-500 ${
                  on ? "scale-150 bg-accent" : "bg-[var(--line-strong)]"
                }`}
                style={on ? { boxShadow: "var(--glow)" } : undefined}
              />
              <a href={`#${c.id}`} className={`group flex items-baseline gap-2 transition ${on ? "text-accent" : "text-mute hover:text-ink"}`}>
                <span className="font-brush text-lg leading-none">{c.num}</span>
                <span className={`font-serif text-xs tracking-widest transition-all ${on ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}>
                  {c.title}
                </span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
