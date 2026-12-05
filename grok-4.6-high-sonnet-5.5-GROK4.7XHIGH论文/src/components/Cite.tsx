import {
  Fragment,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { refMap } from "../content/refs";

export function jumpToRef(key: string) {
  const el = document.getElementById(`ref-${key}`);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "center" });
  el.classList.remove("ref-flash");
  void el.offsetWidth;
  el.classList.add("ref-flash");
}

function CiteItem({ k, label }: { k: string; label: string }) {
  const r = refMap[k];
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const pop = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);

  const clearT = () => {
    if (timer.current !== undefined) window.clearTimeout(timer.current);
  };
  const canHover = () => window.matchMedia("(hover: hover)").matches;
  const openLater = () => {
    clearT();
    timer.current = window.setTimeout(() => setOpen(true), 140);
  };
  const closeLater = () => {
    clearT();
    timer.current = window.setTimeout(() => setOpen(false), 240);
  };

  useLayoutEffect(() => {
    if (!open || !btn.current || !pop.current) return;
    const b = btn.current.getBoundingClientRect();
    const w = pop.current.offsetWidth;
    const h = pop.current.offsetHeight;
    const left = Math.min(
      Math.max(12, b.left + b.width / 2 - w / 2),
      window.innerWidth - w - 12,
    );
    let top = b.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(12, b.top - h - 8);
    setPos({ top, left });
  }, [open]);

  useEffect(() => {
    if (!open) {
      setPos(null);
      return;
    }
    const onDown = (e: MouseEvent | TouchEvent) => {
      const t = e.target as Node;
      if (btn.current?.contains(t) || pop.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onScroll = () => setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown, { passive: true });
    document.addEventListener("keydown", onKey);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", onScroll);
    };
  }, [open]);

  useEffect(() => () => clearT(), []);

  if (!r) return <span>{label}</span>;

  return (
    <>
      <button
        ref={btn}
        type="button"
        className="cite-btn"
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => {
          clearT();
          setOpen((o) => !o);
        }}
        onMouseEnter={() => canHover() && openLater()}
        onMouseLeave={() => canHover() && closeLater()}
      >
        {label}
      </button>
      {open &&
        createPortal(
          <div
            ref={pop}
            role="dialog"
            aria-label={`参考文献：${r.short} ${r.year}`}
            className="pop ref-font"
            style={{
              top: pos?.top ?? 0,
              left: pos?.left ?? 0,
              width: "min(380px, calc(100vw - 24px))",
              visibility: pos ? "visible" : "hidden",
            }}
            onMouseEnter={() => canHover() && clearT()}
            onMouseLeave={() => canHover() && closeLater()}
          >
            <div className="sans mb-1.5 text-[10px] tracking-[0.24em] text-[var(--vermillion)]">
              参考文献 · REFERENCE
            </div>
            <div className="text-[13px] leading-[1.65] text-[var(--ink-soft)]">
              {r.full}
            </div>
            <button
              type="button"
              className="sans mt-2 border-0 bg-transparent p-0 text-[11px] tracking-[0.16em] text-[var(--vermillion)] underline-offset-4 hover:underline"
              onClick={() => {
                setOpen(false);
                jumpToRef(k);
              }}
            >
              在文末定位 →
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}

export function Cite({
  keys,
  yearOnly,
}: {
  keys: string[];
  yearOnly: boolean;
}) {
  return (
    <span className="cite">
      （
      {keys.map((k, i) => {
        const r = refMap[k];
        const label = r ? (yearOnly ? r.year : `${r.short}, ${r.year}`) : k;
        return (
          <Fragment key={k}>
            {i > 0 && "；"}
            <CiteItem k={k} label={label} />
          </Fragment>
        );
      })}
      ）
    </span>
  );
}
