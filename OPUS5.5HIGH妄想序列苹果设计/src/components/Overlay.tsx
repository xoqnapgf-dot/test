import { useRef, useState } from "react";
import { Glass, useFrame, type GlassHandle } from "../glass/Glass";
import { SECTIONS } from "../content";

/** 跟随指针的玻璃水滴：靠近其它玻璃时以 SDF 平滑融合 */
export function Cursor() {
  const g = useRef<GlassHandle>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const st = useRef({ x: -100, y: -100, vx: 0, vy: 0, s: 0 });
  const fine = typeof window !== "undefined" && window.matchMedia("(pointer: fine)").matches;
  useFrame((f) => {
    const el = wrap.current;
    if (!el || !fine) return;
    const s = st.current;
    const k = 1 - Math.pow(0.00002, f.dt);
    const nx = s.x + (f.pointer.x - s.x) * k;
    const ny = s.y + (f.pointer.y - s.y) * k;
    s.vx = (nx - s.x) / Math.max(f.dt, 0.001);
    s.vy = (ny - s.y) / Math.max(f.dt, 0.001);
    s.x = nx;
    s.y = ny;
    const target = f.pointer.active ? 1 : 0;
    s.s += (target - s.s) * (1 - Math.pow(0.01, f.dt));
    const sp = Math.min(1, Math.hypot(s.vx, s.vy) / 2500);
    const ang = Math.atan2(s.vy, s.vx);
    el.style.transform = `translate(${s.x - 14}px, ${s.y - 14}px) rotate(${ang}rad) scale(${(1 + sp * 0.5) * s.s}, ${(1 - sp * 0.25) * s.s})`;
    g.current?.set({ opacity: s.s });
  });
  if (!fine) return null;
  return (
    <div ref={wrap} className="no-gl-hide pointer-events-none fixed left-0 top-0 z-50 h-7 w-7" aria-hidden>
      <Glass ref={g} className="h-7 w-7 rounded-full" glass={{ radius: 999, bezel: 14, refraction: 16, frost: 0.6, merge: 30, order: 99, spec: 1.2, tint: [1, 1, 1, 0.04] }} />
    </div>
  );
}

/** 观测者状态小组件（左下） */
export function Hud() {
  const [sec, setSec] = useState(0);
  const ring = useRef<SVGCircleElement>(null);
  const pct = useRef<HTMLSpanElement>(null);
  const secRef = useRef(0);
  useFrame((f) => {
    const a = Math.min(SECTIONS.length - 1, Math.max(0, Math.round(f.scene)));
    if (a !== secRef.current) {
      secRef.current = a;
      setSec(a);
    }
    const p = f.scrollMax > 0 ? f.scroll / f.scrollMax : 0;
    if (ring.current) ring.current.style.strokeDashoffset = String(113 * (1 - p));
    if (pct.current) pct.current.textContent = `${Math.round(p * 100)}`.padStart(2, "0");
  });
  const s = SECTIONS[sec];
  const light = sec === 4;
  return (
    <div className="fixed bottom-5 left-5 z-30 hidden min-[1700px]:block">
      <Glass className="flex items-center gap-3.5 rounded-[26px] py-3 pl-3 pr-5" glass={{ radius: 26, bezel: 18, refraction: 28, frost: 3.2, order: 40, light }}>
        <svg width="44" height="44" viewBox="0 0 44 44" className="-rotate-90">
          <circle cx="22" cy="22" r="18" fill="none" stroke={light ? "rgba(0,0,0,.12)" : "rgba(255,255,255,.14)"} strokeWidth="3" />
          <circle ref={ring} cx="22" cy="22" r="18" fill="none" stroke="url(#hudg)" strokeWidth="3" strokeLinecap="round" strokeDasharray="113" strokeDashoffset="113" />
          <defs>
            <linearGradient id="hudg">
              <stop offset="0" stopColor="#8f9bff" />
              <stop offset="1" stopColor="#ff9ed0" />
            </linearGradient>
          </defs>
        </svg>
        <div className={light ? "text-black" : "text-white"}>
          <div className={`text-[10px] tracking-[0.28em] ${light ? "text-black/45" : "text-white/45"}`}>观测深度 · <span ref={pct} className="t-mono">00</span>%</div>
          <div key={sec} className="t-serif mt-0.5 text-[15px] animate-[fadein_.8s_ease]">{s.hud}</div>
        </div>
      </Glass>
    </div>
  );
}
