import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Icon } from "./Icon";

/**
 * Overlay dossier viewer.
 *
 * Rendered through a portal on purpose: the page transition wrapper applies a
 * transform, which would otherwise become the containing block for fixed
 * elements and make the dialog appear far outside the viewport.
 */
export function DetailModal({
  open,
  onClose,
  eyebrow,
  title,
  subtitle,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  eyebrow?: string;
  title: string;
  subtitle?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const titleId = useId();
  const closeRef = useRef<HTMLButtonElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const [copied, setCopied] = useState(false);

  const copyLink = async () => {
    const url = window.location.href;
    const fallback = () => {
      try {
        const area = document.createElement("textarea");
        area.value = url;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        const ok = document.execCommand("copy");
        document.body.removeChild(area);
        return ok;
      } catch {
        return false;
      }
    };
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
        setCopied(true);
      } else {
        setCopied(fallback());
      }
    } catch {
      setCopied(fallback());
    }
    window.setTimeout(() => setCopied(false), 1600);
  };

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    const focusTimer = window.setTimeout(() => closeRef.current?.focus(), 80);

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
      if (event.key === "Tab") {
        const root = document.getElementById(titleId);
        if (!root) return;
        const focusables = root.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener("keydown", onKey);
    return () => {
      window.clearTimeout(focusTimer);
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      restoreRef.current?.focus?.();
    };
  }, [onClose, open, titleId]);

  if (!open || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[95] flex items-end justify-center p-0 sm:items-center sm:p-5" role="presentation">
      <button
        type="button"
        className="absolute inset-0 cursor-default bg-ink-950/88 backdrop-blur-md"
        onClick={onClose}
        aria-label="关闭详情"
        tabIndex={-1}
      />
      <div
        id={titleId}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${titleId}-title`}
        className="fade-up relative flex max-h-[92vh] w-full max-w-[860px] flex-col overflow-hidden border border-gold/25 bg-ink-900 shadow-[0_40px_140px_-20px_rgba(0,0,0,0.98)] sm:max-h-[88vh]"
      >
        <div className="pointer-events-none absolute -left-px -top-px h-5 w-5 border-l border-t border-gold/60" />
        <div className="pointer-events-none absolute -bottom-px -right-px h-5 w-5 border-b border-r border-gold/60" />
        <div className="relative z-10 flex items-start justify-between gap-4 border-b border-line bg-ink-900/95 px-5 py-4 sm:px-7">
          <div className="min-w-0">
            {eyebrow && <p className="micro-label !text-gold/75">{eyebrow}</p>}
            <h2 id={`${titleId}-title`} className="mt-1 truncate display-title text-[22px] text-parchment sm:text-[26px]">
              {title}
            </h2>
            {subtitle && <div className="mt-2 flex flex-wrap items-center gap-2">{subtitle}</div>}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <button
              type="button"
              onClick={copyLink}
              className="hidden h-9 items-center justify-center gap-1.5 border border-line px-2.5 text-[9.5px] text-muted transition-colors hover:border-gold/45 hover:text-parchment sm:flex"
              aria-label="复制当前条目链接"
              title="复制当前条目链接"
            >
              <Icon name={copied ? "check" : "copy"} size={13} />
              {copied ? "已复制" : "复制链接"}
            </button>
            <button
              ref={closeRef}
              type="button"
              onClick={onClose}
              className="flex h-9 w-9 items-center justify-center border border-line text-muted transition-colors hover:border-gold/45 hover:text-parchment"
              aria-label="关闭详情"
            >
              <Icon name="close" size={16} />
            </button>
          </div>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5 sm:px-7 sm:py-6">{children}</div>
        {footer && <div className="border-t border-line bg-ink-950/55 px-5 py-3 sm:px-7">{footer}</div>}
      </div>
    </div>,
    document.body
  );
}
