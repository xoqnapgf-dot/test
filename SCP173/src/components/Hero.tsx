import { useEffect, useState } from "react";
import { Sculpture } from "./Sculpture";
import { DustField } from "./Overlays";
import { useScrollProgress, range } from "../hooks/useScroll";

export function SCPLogo({ className = "", spin = true }: { className?: string; spin?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" className={className} aria-label="SCP 基金会" role="img">
      <defs>
        <linearGradient id="scplg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#efe9da" />
          <stop offset="100%" stopColor="#9a9285" />
        </linearGradient>
      </defs>
      <g
        style={spin ? { transformOrigin: "100px 100px", animation: "spinSlow 68s linear infinite" } : undefined}
      >
        <circle cx="100" cy="100" r="92" fill="none" stroke="url(#scplg)" strokeWidth="3" opacity="0.6" />
        <circle cx="100" cy="100" r="82" fill="none" stroke="url(#scplg)" strokeWidth="1" opacity="0.35" />
        {[0, 120, 240].map((a) => (
          <path
            key={a}
            d="M86 22 H114 V56 H132 L100 96 L68 56 H86 Z"
            fill="url(#scplg)"
            transform={`rotate(${a} 100 100)`}
            opacity="0.92"
          />
        ))}
      </g>
    </svg>
  );
}

function ChamberBackdrop() {
  return (
    <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id="wallG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#23211c" />
          <stop offset="55%" stopColor="#141310" />
          <stop offset="100%" stopColor="#0a0a09" />
        </linearGradient>
        <radialGradient id="lampG" cx="0.5" cy="0" r="1">
          <stop offset="0%" stopColor="#ffdca8" stopOpacity="0.5" />
          <stop offset="40%" stopColor="#ffbf6d" stopOpacity="0.12" />
          <stop offset="100%" stopColor="#ffbf6d" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="floorG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1b1915" />
          <stop offset="100%" stopColor="#0b0b0a" />
        </linearGradient>
        <filter id="wallTex" x="0" y="0" width="100%" height="100%">
          <feTurbulence type="fractalNoise" baseFrequency="0.6" numOctaves="4" seed="3" />
          <feColorMatrix type="matrix" values="0 0 0 0 0.45 0 0 0 0 0.43 0 0 0 0 0.39 0 0 0 0.3 0" />
        </filter>
        <filter id="blurBig"><feGaussianBlur stdDeviation="40" /></filter>
      </defs>

      <rect width="1600" height="900" fill="url(#wallG)" />
      <rect width="1600" height="900" filter="url(#wallTex)" opacity="0.5" style={{ mixBlendMode: "overlay" }} />

      {/* 墙面拼缝 */}
      <g stroke="#000" strokeOpacity="0.45" strokeWidth="2">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={160 + i * 320} y1="0" x2={160 + i * 320} y2="640" />
        ))}
        <line x1="0" y1="210" x2="1600" y2="210" />
        <line x1="0" y1="430" x2="1600" y2="430" />
      </g>
      <g stroke="#fff" strokeOpacity="0.045" strokeWidth="1">
        {[0, 1, 2, 3, 4].map((i) => (
          <line key={i} x1={162 + i * 320} y1="0" x2={162 + i * 320} y2="640" />
        ))}
      </g>

      {/* 地面 */}
      <path d="M0 640 H1600 V900 H0 Z" fill="url(#floorG)" />
      <path d="M0 640 H1600" stroke="#000" strokeWidth="4" opacity="0.6" />
      {/* 地面反光 */}
      <ellipse cx="800" cy="720" rx="520" ry="90" fill="#ffcf92" opacity="0.05" filter="url(#blurBig)" />

      {/* 危险区域黄线 */}
      <g opacity="0.5">
        <path d="M250 700 H1350" stroke="#c9a227" strokeWidth="10" strokeDasharray="42 26" opacity="0.6" />
        <path d="M250 700 H1350" stroke="#000" strokeWidth="2" opacity="0.5" />
      </g>

      {/* 排水口 */}
      <g transform="translate(1180 790)" opacity="0.55">
        <ellipse rx="52" ry="16" fill="#000" opacity="0.7" />
        <ellipse rx="44" ry="12" fill="none" stroke="#3a372f" strokeWidth="2" />
        {[-24, -8, 8, 24].map((x) => (
          <line key={x} x1={x} y1="-9" x2={x} y2="9" stroke="#2a2823" strokeWidth="3" />
        ))}
      </g>

      {/* 顶灯光锥 */}
      <ellipse cx="800" cy="40" rx="620" ry="520" fill="url(#lampG)" />
      {/* 灯具 */}
      <g transform="translate(800 0)">
        <rect x="-150" y="-6" width="300" height="26" fill="#1a1915" stroke="#000" strokeWidth="2" />
        <rect x="-138" y="14" width="276" height="10" fill="#ffe2b0" opacity="0.85" />
        <g stroke="#0e0d0b" strokeWidth="3">
          {Array.from({ length: 9 }, (_, i) => (
            <line key={i} x1={-130 + i * 32} y1="12" x2={-130 + i * 32} y2="26" />
          ))}
        </g>
      </g>

      {/* 监控摄像头 */}
      <g transform="translate(120 90)" opacity="0.8">
        <rect x="-10" y="-14" width="26" height="8" fill="#26241f" />
        <rect x="14" y="-22" width="60" height="26" rx="5" fill="#1e1d19" stroke="#000" strokeWidth="2" />
        <circle cx="76" cy="-9" r="7" fill="#0b0b0a" stroke="#3a372f" />
        <circle cx="76" cy="-9" r="2.4" fill="#d63a22">
          <animate attributeName="opacity" values="1;0.15;1" dur="2.2s" repeatCount="indefinite" />
        </circle>
      </g>

      {/* 收容门 */}
      <g transform="translate(1380 250)" opacity="0.9">
        <rect width="170" height="390" fill="#14130f" stroke="#000" strokeWidth="4" />
        <rect x="8" y="8" width="154" height="374" fill="none" stroke="#3a372f" strokeWidth="2" />
        <rect x="20" y="40" width="130" height="80" fill="#0a0a09" stroke="#2b2925" strokeWidth="2" />
        <circle cx="150" cy="200" r="7" fill="#2b2925" />
        <rect x="30" y="300" width="110" height="18" fill="#8d1f14" opacity="0.5" />
      </g>
    </svg>
  );
}

export default function Hero() {
  const { ref, p } = useScrollProgress<HTMLDivElement>();
  const [clock, setClock] = useState("04:12:07");

  useEffect(() => {
    const t0 = Date.now();
    const id = setInterval(() => {
      const s = Math.floor((Date.now() - t0) / 1000) + 7 + 12 * 60 + 4 * 3600;
      const hh = String(Math.floor(s / 3600) % 24).padStart(2, "0");
      const mm = String(Math.floor(s / 60) % 60).padStart(2, "0");
      const ss = String(s % 60).padStart(2, "0");
      setClock(`${hh}:${mm}:${ss}`);
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const zoom = 1 + range(p, 0, 1) * 0.28;
  const fade = 1 - range(p, 0.45, 0.95);

  return (
    <section ref={ref} className="relative h-[170vh]">
      <div className="sticky top-0 h-screen overflow-hidden bg-black">
        {/* 场景 */}
        <div
          className="absolute inset-0"
          style={{ transform: `scale(${zoom})`, transformOrigin: "50% 60%", willChange: "transform" }}
        >
          <div className="absolute inset-0">
            <ChamberBackdrop />
          </div>
          <div
            className="anim-flicker pointer-events-none absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse at 50% 0%, rgba(255,214,160,0.20), rgba(255,180,110,0.05) 42%, transparent 66%)",
              mixBlendMode: "screen",
            }}
          />

          <DustField count={34} />

          {/* SCP-173 */}
          <div
            className="anim-breathe absolute bottom-[10%] left-1/2 h-[62vh] w-[42vh] -translate-x-1/2"
            style={{ filter: "drop-shadow(0 40px 60px rgba(0,0,0,0.85))" }}
          >
            <Sculpture uid="hero" className="h-full w-full" blood={0.5} menace={0.35} />
          </div>

          {/* 灯光叠色 */}
          <div
            className="anim-flicker pointer-events-none absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at 50% -10%, rgba(255,206,148,0.16), transparent 58%)",
              mixBlendMode: "screen",
            }}
          />
        </div>

        {/* HUD */}
        <div className="pointer-events-none absolute inset-0 z-20 p-5 font-mono text-[10px] uppercase tracking-[0.25em] text-ash-300 sm:p-8 sm:text-[11px]">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-blood-bright">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-blood-bright" /> rec
              </div>
              <div>cam 04 · 收容单元 231</div>
            </div>
            <div className="text-right">
              <div className="tabular-nums text-ash-100">{clock}</div>
              <div>1993-06-<span className="text-blood-bright">██</span></div>
            </div>
          </div>
          <div className="absolute bottom-5 left-5 right-5 flex items-end justify-between sm:bottom-8 sm:left-8 sm:right-8">
            <div>euclid · 危险 · 不得眨眼</div>
            <div className="hidden sm:block">iso 1600 · f/1.4 · 25mm</div>
          </div>
          {/* 取景框角标 */}
          {[
            "left-4 top-4 border-l-2 border-t-2",
            "right-4 top-4 border-r-2 border-t-2",
            "left-4 bottom-4 border-b-2 border-l-2",
            "right-4 bottom-4 border-b-2 border-r-2",
          ].map((c) => (
            <span key={c} className={`absolute h-7 w-7 border-ash-200/30 ${c}`} />
          ))}
        </div>

        {/* 标题 */}
        <div
          className="absolute inset-0 z-30 flex flex-col items-center justify-center px-6 text-center"
          style={{ opacity: fade, transform: `translateY(${p * -60}px)` }}
        >
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0"
            style={{
              zIndex: -1,
              background:
                "radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0.72), rgba(0,0,0,0.35) 45%, transparent 72%)",
            }}
          />
          <SCPLogo className="mb-6 h-16 w-16 opacity-80 sm:h-20 sm:w-20" />
          <div className="font-mono text-[10px] uppercase tracking-[0.55em] text-ash-400 sm:text-xs">
            the scp foundation · 项目档案
          </div>
          <h1 className="anim-glitch mt-3 font-sans text-[16vw] font-black leading-[0.82] tracking-tighter text-ash-50 text-shadow-hard sm:text-[11rem]">
            SCP-173
          </h1>
          <div className="mt-2 font-stamp text-2xl tracking-[0.3em] text-blood-bright glow-blood sm:text-4xl">
            雕 塑
          </div>
          <p className="mt-6 max-w-xl font-mono text-[11px] leading-relaxed text-ash-300 sm:text-sm">
            「当直接视线接触被打断时，SCP-173 将以极高速度移动。<br className="hidden sm:block" />
            工作人员在收容室内必须保持不间断的视觉接触。」
          </p>
          <div className="mt-10 flex flex-col items-center gap-2 font-mono text-[10px] uppercase tracking-[0.4em] text-ash-400">
            <span>向下滚动 · 进入事故 173-B</span>
            <span className="block h-10 w-px animate-pulse bg-gradient-to-b from-ash-400 to-transparent" />
          </div>
        </div>
      </div>
    </section>
  );
}
