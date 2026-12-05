import { useEffect, useState } from "react";
import { SECTIONS, VOLUMES } from "@/sections";
import { cn } from "@/utils/cn";
import SunDial, { sunColor } from "./SunDial";

export default function Nav({ active, progress }: { active: string; progress: number }) {
  const [open, setOpen] = useState(false);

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
      {/* desktop sidebar */}
      <aside className="sticky top-24 hidden w-[210px] shrink-0 self-start lg:block">
        <div className="mb-7 pr-2">
          <SunDial progress={progress} />
        </div>
        <p className="mb-4 font-mono text-[12px] tracking-[0.4em] text-ink-faint">目 次</p>
        <nav aria-label="目录">
          <ul className="space-y-1">
            {SECTIONS.map((s) => {
              const isActive = active === s.id;
              return (
                <li key={s.id}>
                  <a
                    href={`#${s.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      go(s.id);
                    }}
                    aria-current={isActive ? "true" : undefined}
                    className={cn(
                      "group flex items-baseline gap-3 rounded-sm px-2 py-[7px] text-[14px] leading-snug transition-colors duration-300",
                      isActive ? "text-ink" : "text-ink-dim hover:text-ink",
                    )}
                  >
                    <span
                      className={cn(
                        "font-brush text-[17px] transition-colors duration-300",
                        isActive ? "text-blood" : "text-ink-faint group-hover:text-ink-dim",
                      )}
                    >
                      {s.num}
                    </span>
                    <span className="relative">
                      {s.label}
                      <span
                        className={cn(
                          "absolute -left-2 top-1/2 h-px -translate-y-1/2 bg-blood transition-all duration-300",
                          isActive ? "w-1" : "w-0",
                        )}
                      />
                    </span>
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="hairline mt-8 border-t pt-6">
          {VOLUMES.map((v) => (
            <p key={v.v} className="mb-4 text-[12px] leading-relaxed text-ink-faint">
              <span className="text-ink-dim">{v.v}</span>
              <br />
              {v.e}
            </p>
          ))}
        </div>
      </aside>

      {/* mobile floating button */}
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="打开目录"
        className="fixed bottom-5 right-5 z-[80] flex items-center gap-2 rounded-full border border-line bg-panel/90 px-4 py-2.5 font-brush text-[17px] text-ink shadow-lg shadow-black/50 backdrop-blur-md transition-colors hover:border-blood/60 hover:text-blood lg:hidden"
      >
        <span
          className="inline-block h-2.5 w-2.5 rounded-full transition-colors duration-500"
          style={{
            backgroundColor: sunColor(progress),
            boxShadow: `0 0 ${Math.round(10 * (1 - progress))}px ${sunColor(progress)}`,
          }}
          aria-hidden
        />
        目录
      </button>

      {/* mobile drawer */}
      <div
        className={cn(
          "fixed inset-0 z-[90] flex flex-col bg-bg/97 backdrop-blur-md transition-all duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
        role="dialog"
        aria-modal="true"
        aria-label="目录"
      >
        <div className="flex items-center justify-between px-6 pt-6">
          <p className="font-mono text-[12px] tracking-[0.4em] text-ink-faint">目 次 · 无光明昼</p>
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="关闭目录"
            className="rounded-sm border border-line px-3 py-1.5 text-[13px] text-ink-dim transition-colors hover:border-blood/60 hover:text-blood"
          >
            关闭
          </button>
        </div>
        <nav className="flex-1 overflow-y-auto px-6 py-8" aria-label="目录">
          <ul className="space-y-2">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => go(s.id)}
                  className={cn(
                    "flex w-full items-baseline gap-4 border-b border-line py-4 text-left transition-colors",
                    active === s.id ? "text-ink" : "text-ink-dim",
                  )}
                >
                  <span className={cn("font-brush text-2xl", active === s.id ? "text-blood" : "text-ink-faint")}>
                    {s.num}
                  </span>
                  <span className="text-[19px]">{s.label}</span>
                </button>
              </li>
            ))}
          </ul>
        </nav>
        <div className="px-6 pb-8">
          <div className="mb-4 max-w-[260px]">
            <SunDial progress={progress} />
          </div>
          <p className="text-[12px] leading-relaxed text-ink-faint">
            卷三 · 日暮穷途 —— 他们不再会看见太阳，也不会记得曾有光照耀过
          </p>
        </div>
      </div>
    </>
  );
}
