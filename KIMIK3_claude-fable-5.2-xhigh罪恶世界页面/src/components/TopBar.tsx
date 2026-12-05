import { useEffect, useState } from "react";
import { Menu, X, ArrowUp } from "lucide-react";
import { cn } from "@/utils/cn";
import { outline, sections, shortTitle, splitChapterHeading } from "@/data/doc";

export default function TopBar() {
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState("");
  const [open, setOpen] = useState(false);
  const [past, setPast] = useState(false);
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let raf = 0;
    const measure = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(1, h.scrollTop / max) : 0);
      const coverEl = document.getElementById("cover");
      setPast(h.scrollTop > (coverEl ? coverEl.offsetHeight - 56 : 400));
      setShowTop(h.scrollTop > h.clientHeight * 1.2);
      let cur = "";
      for (const s of sections) {
        const el = document.getElementById(s.id);
        if (el && el.getBoundingClientRect().top <= h.clientHeight * 0.38) cur = s.id;
      }
      setActive(cur);
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      {/* reading progress: a red thread */}
      <div className="fixed top-0 left-0 right-0 h-[2px] z-[70] pointer-events-none">
        <div className="h-full bg-seal origin-left" style={{ transform: `scaleX(${progress})` }} />
      </div>

      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-[65] border-b transition-[background-color,border-color,color] duration-300",
          past ? "topbar-solid border-line text-ink shadow-[0_1px_0_rgba(35,38,43,0.14),0_8px_20px_-14px_rgba(35,38,43,0.45)]" : "bg-transparent border-transparent text-[#f1eee5]"
        )}
      >
        <div className="mx-auto max-w-[1200px] px-4 md:px-10 h-[54px] flex items-center gap-3">
          <a href="#top" className="flex items-center gap-2.5 min-w-0 group" aria-label="回到卷首">
            <span
              className={cn(
                "w-[20px] h-[20px] shrink-0 grid place-items-center font-song font-black text-[12px] leading-none rounded-[2px] transition-colors",
                past ? "bg-ink text-paper group-hover:bg-seal" : "bg-[#f1eee5] text-night"
              )}
            >
              罪
            </span>
            <span className={cn("font-hei text-[12px] md:text-[12.5px] tracking-[0.16em] truncate", past ? "text-ink2" : "text-[#f1eee5]/85")}>
              罪恶世界 · 第一卷 设定与梗概
            </span>
          </a>

          <nav
            className={cn(
              "ml-auto hidden md:flex 3xl:hidden items-center gap-0.5 transition-opacity duration-300",
              past ? "opacity-100" : "opacity-0 pointer-events-none"
            )}
            aria-label="十节速查"
          >
            {sections.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                title={s.full}
                className={cn("topnav-num text-[14.5px]", active === s.id && "active")}
              >
                {s.num}
              </a>
            ))}
          </nav>

          <button
            className={cn(
              "ml-auto md:ml-3 3xl:ml-auto h-9 pl-2.5 pr-3 flex items-center gap-2 rounded-[3px] transition-colors",
              past ? "text-ink2 hover:text-ink hover:bg-ink/[0.06]" : "text-[#f1eee5]/90 hover:bg-white/10"
            )}
            onClick={() => setOpen(true)}
            aria-label="打开目录"
          >
            <Menu size={17} strokeWidth={1.8} />
            <span className="font-hei text-[12px] tracking-[0.3em] translate-x-[0.1em]">目录</span>
          </button>
        </div>
      </header>

      {/* side index for very wide screens: uses the margin on purpose */}
      <nav
        aria-label="侧边索引"
        className={cn(
          "hidden 3xl:flex fixed left-[max(2.25rem,calc(50%-770px))] top-1/2 -translate-y-1/2 z-[64] flex-col mix-blend-difference text-white transition-opacity duration-500",
          past ? "opacity-100" : "opacity-0 pointer-events-none"
        )}
      >
        {sections.map((s) => {
          const on = active === s.id;
          return (
            <a key={s.id} href={`#${s.id}`} className="group flex items-center gap-3.5 h-[34px]">
              <span className={cn("w-[5px] h-[5px] rotate-45 transition-all", on ? "bg-white" : "bg-white/0 group-hover:bg-white/50")} />
              <span className={cn("font-song w-5 text-center transition-all", on ? "font-black text-[18px]" : "text-[14.5px] opacity-55 group-hover:opacity-100")}>
                {s.num}
              </span>
              <span
                className={cn(
                  "font-hei text-[11.5px] tracking-[0.22em] whitespace-nowrap transition-opacity",
                  on ? "opacity-95" : "opacity-0 group-hover:opacity-75"
                )}
              >
                {shortTitle(s.title)}
              </span>
            </a>
          );
        })}
      </nav>

      {/* full outline drawer */}
      <div
        className={cn("fixed inset-0 z-[80] transition-opacity duration-300", open ? "opacity-100" : "opacity-0 pointer-events-none")}
        aria-hidden={!open}
      >
        <div className="absolute inset-0 bg-night/55" onClick={close} />
        <aside
          className={cn(
            "absolute right-0 top-0 bottom-0 w-[min(400px,90vw)] bg-paper border-l border-line shadow-2xl flex flex-col transition-transform duration-[420ms] ease-[cubic-bezier(0.22,0.61,0.36,1)]",
            open ? "translate-x-0" : "translate-x-full"
          )}
        >
          <div className="flex items-center justify-between pl-6 pr-3 h-[56px] border-b border-line shrink-0">
            <span className="font-song font-black text-[16px] tracking-[0.5em] text-ink">目录</span>
            <button className="w-10 h-10 grid place-items-center text-ink2 hover:text-seal transition-colors" onClick={close} aria-label="关闭目录">
              <X size={18} strokeWidth={1.8} />
            </button>
          </div>

          <nav className="overflow-y-auto overscroll-contain grow" aria-label="完整目录">
            {outline.map(({ sec, idx, items }) => (
              <div key={sec.id} className="px-6 py-4 border-b border-line/70">
                <a href={`#${sec.id}`} onClick={close} className="flex items-baseline gap-3.5 group">
                  <span className={cn("font-song font-black text-[21px] w-6 shrink-0", idx === 4 ? "text-seal" : "text-ink")}>{sec.num}</span>
                  <span className="font-song font-semibold text-[15px] text-ink group-hover:text-seal transition-colors leading-snug">
                    {sec.title}
                  </span>
                </a>

                {/* 人物：人名排成一行行小签 */}
                {idx === 3 && (
                  <div className="mt-3 pl-[38px] flex flex-wrap gap-x-1.5 gap-y-1.5">
                    {items
                      .filter((it) => it.level === 3)
                      .map((it) => (
                        <a
                          key={it.id}
                          href={`#${it.id}`}
                          onClick={close}
                          className="font-hei text-[12px] text-ink2 border border-line px-2 py-[3px] rounded-[2px] hover:border-seal hover:text-seal transition-colors"
                        >
                          {shortTitle(it.label)}
                        </a>
                      ))}
                  </div>
                )}

                {/* 分章梗概：序章、四部十七章、幕间、尾声 */}
                {idx === 7 && (
                  <ul className="mt-2.5 pl-[38px]">
                    {items.map((it) => {
                      const h = splitChapterHeading(it.label);
                      return it.level === 2 ? (
                        <li key={it.id} className="mt-2.5 first:mt-0">
                          <a href={`#${it.id}`} onClick={close} className="flex items-baseline gap-2.5 py-[3px] group">
                            <span className="font-hei font-bold text-[12px] tracking-[0.15em] text-seal shrink-0">{h.label}</span>
                            <span className="font-song font-semibold text-[13.5px] text-ink group-hover:text-seal transition-colors">{h.title}</span>
                          </a>
                        </li>
                      ) : (
                        <li key={it.id}>
                          <a href={`#${it.id}`} onClick={close} className="flex items-baseline gap-2.5 py-[3px] pl-3 border-l border-line group">
                            <span className="font-hei text-[11.5px] text-faint shrink-0 w-[4.6em]">{h.label}</span>
                            <span className="font-song text-[13px] text-ink2 group-hover:text-seal transition-colors">{h.title}</span>
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* 其他各节：小节 */}
                {idx !== 3 && idx !== 7 && items.length > 0 && (
                  <ul className="mt-2 pl-[38px]">
                    {items
                      .filter((it) => it.level === 2)
                      .map((it) => (
                        <li key={it.id}>
                          <a
                            href={`#${it.id}`}
                            onClick={close}
                            className="block py-[3px] font-song text-[13px] text-ink2 hover:text-seal transition-colors leading-relaxed"
                          >
                            {it.label}
                          </a>
                        </li>
                      ))}
                  </ul>
                )}
              </div>
            ))}
          </nav>
        </aside>
      </div>

      {/* back to top */}
      <a
        href="#top"
        aria-label="回到卷首"
        className={cn(
          "no-print fixed right-4 md:right-6 bottom-5 md:bottom-6 z-[64] w-10 h-10 grid place-items-center rounded-[3px] bg-ink text-paper shadow-lg transition-all duration-300 hover:bg-seal",
          showTop ? "opacity-100 translate-y-0" : "opacity-0 translate-y-3 pointer-events-none"
        )}
      >
        <ArrowUp size={17} strokeWidth={1.8} />
      </a>
    </>
  );
}
