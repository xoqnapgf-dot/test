import { useEffect, useState } from "react";
import { META } from "../data/archive";
import { DOCK } from "../gl/FeatherScene";
import { luxStore, useLux } from "../store/lux";
import { cn } from "../utils/cn";

export default function TopBar() {
  const s = useLux();
  const [docked, setDocked] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const f = () => {
      setDocked(window.scrollY > window.innerHeight * 0.6);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? window.scrollY / max : 0);
    };
    f();
    window.addEventListener("scroll", f, { passive: true });
    return () => window.removeEventListener("scroll", f);
  }, []);

  const power = s.phase === "active" ? 0 : s.phase === "restoring" ? 1 : 3;

  return (
    <header className="fixed top-0 inset-x-0 z-50 h-[76px] pointer-events-none">
      <div className="absolute inset-0" style={{ background: "linear-gradient(180deg, rgba(7,8,10,.92), rgba(7,8,10,.6) 70%, transparent)" }} />
      <div className="relative h-full px-4 md:px-7 flex items-center justify-between gap-4 pointer-events-auto">
        <div className="flex items-center gap-4 md:gap-6 min-w-0">
          <div className="min-w-0">
            <div className="eyebrow !text-[9.5px]">档案编号 · FILE</div>
            <div className="mono text-[13px] md:text-[14px] tracking-[.14em] text-white truncate">{META.id}</div>
          </div>
          <div className="hidden sm:block">
            <div className="eyebrow !text-[9.5px]">密级</div>
            <div className="mono text-[12px] tracking-[.14em] text-seal">TOP SECRET</div>
          </div>
          <div className="hidden lg:block">
            <div className="eyebrow !text-[9.5px]">归档</div>
            <div className="text-[12px] text-ink-dim">{META.agency.replace(/（.*）/, "")} · 第九收容科</div>
          </div>
        </div>

        <div className="flex items-center gap-4 md:gap-6">
          <div className="hidden md:block text-right">
            <div className="eyebrow !text-[9.5px]">备用电源</div>
            <div className="flex gap-1.5 justify-end mt-1.5">
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("led", i < power ? "led--ok" : s.phase === "restoring" && i === power ? "led--warn" : "bg-white/10")} />
              ))}
            </div>
          </div>
          <div className="hidden sm:block text-right">
            <div className="eyebrow !text-[9.5px]">收容失效</div>
            <div className={cn("mono num text-[14px]", s.breaches ? "text-seal" : "text-ink-dim")}>{String(s.breaches).padStart(2, "0")}</div>
          </div>

          {/* spacer for the docked live-feed frame (drawn absolutely below) */}
          <div style={{ width: DOCK.w + 10 }} />

          <button
            type="button"
            onClick={() => luxStore.setAudio(!s.audio)}
            className="group flex items-center gap-2 border hairline px-2.5 py-1.5 hover:border-white/40 transition-colors"
            aria-pressed={s.audio}
            aria-label={s.audio ? "关闭声音" : "开启声音"}
            title={s.audio ? "关闭声音" : "开启声音"}
          >
            <span className="flex items-end gap-[2px] h-3">
              {[3, 7, 5, 9, 4].map((h, i) => (
                <span
                  key={i}
                  className="w-[2px] bg-white/80 origin-bottom"
                  style={{ height: h, animation: s.audio ? `eq ${0.6 + i * 0.13}s ease-in-out infinite alternate` : "none", opacity: s.audio ? 1 : 0.3 }}
                />
              ))}
            </span>
            <span className="mono text-[10px] tracking-[.2em] text-ink-dim group-hover:text-white">{s.audio ? "AUDIO" : "MUTED"}</span>
          </button>
        </div>
      </div>
      {/* docked live-feed frame; the WebGL layer draws the feather inside it */}
      <div
        className={cn("absolute transition-opacity duration-500 pointer-events-none", docked ? "opacity-100" : "opacity-0")}
        style={{ width: DOCK.w, height: DOCK.h, top: DOCK.top, right: DOCK.right }}
      >
        <div className="absolute -inset-[3px] border border-white/25 corner" />
        <span className={cn("absolute -top-[3px] -right-[3px] led translate-x-1/2 -translate-y-1/2", s.phase === "nominal" ? "led--ok" : "led--bad")} style={{ width: 5, height: 5 }} />
      </div>
      <div className="absolute left-0 bottom-0 h-px bg-white/40" style={{ width: `${progress * 100}%` }} />
      <style>{`@keyframes eq { from { transform: scaleY(.3);} to { transform: scaleY(1);} }`}</style>
    </header>
  );
}
