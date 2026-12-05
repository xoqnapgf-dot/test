import { useEffect, useState } from "react";
import { audioEngine } from "../audio/engine";
import { luxStore } from "../store/lux";
import { cn } from "../utils/cn";

const LINES = [
  "DARPA // SPECIAL PHYSICAL PHENOMENA DIV. — CONTAINMENT SECTION 09",
  "> 验证终端权限 ............ LEVEL 5 / 9-CS  ✓",
  "> 核对 MK-IV 偏光护目镜序列号 ... 0417-B  ✓",
  "> 收容单元照度 ............ 80,000 lx  ✓",
  "> 备用电源 A / B / C ....... 在线  ✓",
  "> 调取档案 USA-DOD-X-7419 ... 解密中",
  "",
  "警告：本档案仅限阅后即焚。阅读期间，请勿以任何方式降低收容单元照度。",
];

export default function BootScreen({ onDone }: { onDone: () => void }) {
  const [shown, setShown] = useState(0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    let i = 0;
    const id = window.setInterval(() => {
      i++;
      setShown(i);
      if (i >= LINES.length) {
        clearInterval(id);
        setTimeout(() => setReady(true), 350);
      }
    }, 260);
    return () => clearInterval(id);
  }, []);

  const enter = (withAudio: boolean) => {
    if (leaving) return;
    luxStore.setAudio(withAudio);
    audioEngine.start();
    luxStore.boot();
    setLeaving(true);
    setTimeout(onDone, 900);
  };

  useEffect(() => {
    if (!ready) return;
    const k = (e: KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") enter(true);
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  return (
    <div
      className={cn("fixed inset-0 z-[100] bg-void scanlines flex items-center justify-center transition-opacity duration-700", leaving && "opacity-0 pointer-events-none")}
      role="dialog"
      aria-label="权限验证"
    >
      <div className="w-[min(92vw,760px)]">
        <div className="flex items-center justify-between mb-8">
          <span className="eyebrow">Terminal 09-CS · Nellis AFB · Sublevel</span>
          <span className="stamp text-[10px]">Top Secret</span>
        </div>
        <div className="mono text-[12px] md:text-[13px] leading-[1.9] text-ink-dim min-h-[14em]">
          {LINES.slice(0, shown).map((l, i) => (
            <div key={i} className={cn(i === LINES.length - 1 && "text-amber mt-2", l.startsWith("DARPA") && "text-white")}>
              {l || "\u00a0"}
            </div>
          ))}
          {!ready && <span className="caret" />}
        </div>
        <div className={cn("mt-10 flex flex-wrap items-center gap-4 transition-all duration-700", ready ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2 pointer-events-none")}>
          <button
            type="button"
            onClick={() => enter(true)}
            className="group relative px-7 py-3 border border-white/70 text-white mono text-[12px] tracking-[.3em] hover:bg-white hover:text-black transition-colors"
          >
            进入档案 · 开启声音
          </button>
          <button type="button" onClick={() => enter(false)} className="px-5 py-3 mono text-[11px] tracking-[.25em] text-ink-dim hover:text-white transition-colors">
            静音进入
          </button>
          <span className="mono text-[10px] tracking-[.2em] text-ink-faint ml-auto hidden sm:inline">ENTER ↵</span>
        </div>
      </div>
    </div>
  );
}
