import { useEffect, useState } from "react";
import { sections } from "@/content/sections";
import { useScrollProgress } from "@/hooks/useActive";
import { cn } from "@/utils/cn";

function jump(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  history.replaceState(null, "", `#${id}`);
}

/** 顶部一线朱丝：读了多少 */
export function ProgressHair() {
  const p = useScrollProgress();
  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[60] h-[2px] bg-transparent" aria-hidden>
      <div className="h-full bg-zhu" style={{ width: `${p * 100}%`, transition: "width 80ms linear" }} />
    </div>
  );
}

/** 桌面：左侧一束简 */
export function SlipRail({ active }: { active: string }) {
  return (
    <nav
      aria-label="目录"
      className="rail fixed top-1/2 z-50 hidden -translate-y-1/2 xl:block"
      style={{ left: "max(10px, calc(50% - var(--sheet-max) / 2 + 10px))" }}
    >
      <div className="relative flex flex-col items-center gap-[5px] py-3">
        {/* 编绳 */}
        <span aria-hidden className="absolute left-1/2 top-0 h-full w-px -translate-x-1/2 bg-[#6d5232]/70" />
        {sections.map((s) => {
          const isActive = s.id === active;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => jump(s.id)}
              aria-current={isActive ? "true" : undefined}
              title={`${s.num} ${s.title}`}
              className={cn(
                "slip slip-grain rail-slip display relative flex min-h-[3.1rem] w-[1.9rem] items-center justify-center px-0 py-[0.45rem] text-[0.82rem] leading-none transition-transform duration-300",
                isActive ? "translate-x-[7px] text-ink" : "text-ink-3 hover:translate-x-[3px] hover:text-ink"
              )}
            >
              <span className={cn("rail-dot absolute -left-[6px] top-1/2 h-[6px] w-[6px] -translate-y-1/2 rounded-full bg-zhu", !isActive && "opacity-0")} aria-hidden />
              {s.short}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

/** 手机与平板：右下角一枚「目」，展开为目录 */
export function MobileIndex({ active }: { active: string }) {
  const [open, setOpen] = useState(false);
  const current = sections.find((s) => s.id === active) ?? sections[0];

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="fixed bottom-4 right-4 z-50 flex items-center gap-2 border border-ink/40 bg-paper/95 px-3 py-2 shadow-[0_6px_20px_rgba(0,0,0,0.35)] backdrop-blur xl:hidden"
        style={{ paddingBottom: "calc(0.5rem + env(safe-area-inset-bottom, 0px))" }}
      >
        <span className="display grid h-7 w-7 place-items-center bg-ink text-paper text-[0.95rem]">目</span>
        <span className="display text-[0.9rem] tracking-[0.12em] text-ink-2">
          {current.num}
          <span className="mx-1 text-ink/40">·</span>
          {current.title}
        </span>
      </button>

      {open && (
        <div role="dialog" aria-modal="true" aria-label="目录" className="fixed inset-0 z-[70] flex flex-col bg-paper paper-sheet xl:hidden">
          <div className="flex items-center justify-between border-b border-ink/25 px-5 py-4">
            <span className="display text-[1.1rem] tracking-[0.3em]">目 录</span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="display border border-ink/40 px-3 py-1 text-[0.9rem] tracking-[0.2em]"
            >
              合上
            </button>
          </div>
          <ul className="flex-1 overflow-y-auto px-5 py-3">
            {sections.map((s) => {
              const isActive = s.id === active;
              return (
                <li key={s.id} className="border-b border-ink/15">
                  <button
                    type="button"
                    onClick={() => {
                      setOpen(false);
                      setTimeout(() => jump(s.id), 30);
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "flex w-full items-baseline gap-4 py-3 text-left",
                      isActive ? "text-ink" : "text-ink-2"
                    )}
                  >
                    <span className={cn("display w-14 shrink-0 text-[0.8rem] tracking-[0.25em]", isActive ? "text-zhu" : "text-ink-3")}>
                      {s.num}
                    </span>
                    <span className="display text-[1.2rem]">{s.title}</span>
                    {isActive && <span className="ml-auto text-[0.8rem] tracking-[0.2em] text-zhu">读到这里</span>}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
