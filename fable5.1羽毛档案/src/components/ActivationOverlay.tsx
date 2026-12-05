import { useEffect, useState } from "react";
import { luxStore, useLux } from "../store/lux";
import { cn } from "../utils/cn";

export default function ActivationOverlay() {
  const s = useLux();
  const [, force] = useState(0);
  const visible = s.phase !== "nominal";

  useEffect(() => {
    if (!visible) return;
    let raf = 0;
    const tick = () => {
      force((n) => n + 1);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  if (!visible) return null;
  const t = luxStore.activeTime;
  const remaining = s.phase === "active" ? s.remaining / 1000 : 0;
  const late = t > 2.4;

  return (
    <div className="fixed inset-0 z-[70] pointer-events-none flex flex-col items-center justify-center text-center px-6" style={{ mixBlendMode: "difference", color: "#fff" }} aria-live="assertive">
      <div className={cn("shake", s.phase === "restoring" && "opacity-70")}>
        <div className="ov-in eyebrow !text-white/80 !text-[11px]">USA-DOD-X-7419 · {s.phase === "active" ? "CONTAINMENT FAILURE" : "POWER RESTORING"}</div>
        <div className="ov-in doc-title text-[clamp(2rem,7vw,5.5rem)] leading-none mt-4" style={{ animationDelay: ".15s" }}>
          {s.phase === "active" ? "收容失效" : "备用电源接入"}
        </div>
        <div className="ov-in mt-5 mono text-[12px] md:text-[13px] tracking-[.28em]" style={{ animationDelay: ".4s" }}>
          {s.phase === "active" ? "环境照度低于 10 LX — 黑暗正在被消耗" : "照明系统重新加压 — 项目返回惰性状态"}
        </div>

        <div className="mt-10 grid grid-cols-3 gap-6 md:gap-12 mono text-[11px] tracking-[.18em] max-w-xl mx-auto">
          <div>
            <div className="opacity-60">光压</div>
            <div className="num text-[15px] mt-1">{s.phase === "active" ? "OVERRANGE" : "0.00"}</div>
          </div>
          <div>
            <div className="opacity-60">温度 Δ</div>
            <div className="num text-[15px] mt-1">0.00 °C</div>
          </div>
          <div>
            <div className="opacity-60">阴影计数</div>
            <div className="num text-[15px] mt-1">{s.phase === "active" ? "0" : "—"}</div>
          </div>
        </div>

        <div className="mt-10 mono text-[11px] tracking-[.22em]">
          {s.phase === "active" ? (
            <>
              备用电源切换延迟 <span className="num text-[16px] ml-2">{remaining.toFixed(1)}</span> s
            </>
          ) : (
            <>照度回升 · {Math.round(s.lux).toLocaleString("en-US")} lx</>
          )}
        </div>

        <div className={cn("serif text-[15px] md:text-[18px] tracking-[.1em] mt-12 max-w-2xl mx-auto transition-opacity duration-1000", late && s.phase === "active" ? "opacity-90" : "opacity-0")}>
          “这种白光里没有秘密，没有躲藏的地方。”
        </div>
      </div>
    </div>
  );
}
