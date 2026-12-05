import { useEffect, useState } from "react";
import { Menu, Printer, X } from "lucide-react";
import { cn } from "@/utils/cn";

export type NavItem = { id: string; index: string; label: string };

export function Nav({
  items,
  active,
  progress,
  onSummary,
}: {
  items: NavItem[];
  active: string;
  progress: number;
  onSummary: () => void;
}) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <header className={cn("nav-fixed", scrolled && "scrolled")}>
        <div className="shell nav-inner">
          <a href="#top" className="nav-brand" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
            <span className="nav-mark" aria-hidden>
              <svg width="15" height="15" viewBox="0 0 20 20" fill="none">
                <path d="M10 1.6 12 8l6.4 2-6.4 2-2 6.4-2-6.4L1.6 10 8 8l2-6.4Z" stroke="currentColor" strokeWidth="1" />
                <circle cx="10" cy="10" r="2.1" fill="currentColor" opacity=".7" />
              </svg>
            </span>
            <span className="nav-wordmark">
              留美怪谈
              <small>PROJECT DOSSIER · 001</small>
            </span>
          </a>

          <nav className="nav-links" aria-label="主导航">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                className={cn("nav-link", active === item.id && "active")}
                onClick={() => go(item.id)}
              >
                <span className="idx">{item.index}</span>
                {item.label}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2.5">
            <button type="button" className="nav-cta" onClick={onSummary}>
              <Printer size={11} className="mr-2" aria-hidden />
              预算摘要 / 打印
            </button>
            <button
              type="button"
              className="mobile-toggle"
              aria-label={open ? "关闭导航" : "打开导航"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <X size={18} strokeWidth={1.4} /> : <Menu size={18} strokeWidth={1.4} />}
            </button>
          </div>
        </div>
        <div className="nav-progress" style={{ width: `${progress}%` }} />
      </header>

      {open ? (
        <div className="mobile-menu" role="dialog" aria-modal="true" aria-label="移动端导航">
          <div className="mono mb-7 text-[var(--muted)]">PROJECT DOSSIER / 留美怪谈</div>
          {items.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                go(item.id);
              }}
            >
              {item.label}
              <span className="idx">{item.index}</span>
            </a>
          ))}
          <button
            type="button"
            className="btn btn-ghost mt-8 self-start"
            onClick={() => {
              setOpen(false);
              onSummary();
            }}
          >
            <Printer size={12} /> 预算摘要
          </button>
          <div className="mt-auto pt-10 mono text-[var(--muted)]">
            16 EPISODES · 17H 00M · 2 SEASONS
          </div>
        </div>
      ) : null}
    </>
  );
}
