import { useEffect, useMemo, useRef, useState } from "react";
import { grainSteps } from "../data/content";
import { VerdictBadge } from "./ui";

/** 把 0–100 的滑块位置映射到粒径（对数尺度：2 mm → 0.1 nm） */
function posToSize(pos: number) {
  const lo = Math.log10(2e-3); // 2 mm
  const hi = Math.log10(1e-10); // 0.1 nm
  return Math.pow(10, lo + (hi - lo) * (pos / 100));
}
function fmt(m: number) {
  if (m >= 1e-3) return `${(m * 1e3).toFixed(2)} mm`;
  if (m >= 1e-6) return `${(m * 1e6).toFixed(m * 1e6 < 10 ? 1 : 0)} µm`;
  return `${(m * 1e9).toFixed(m * 1e9 < 10 ? 1 : 0)} nm`;
}

/** 人形剪影的采样点（归一化坐标，0–1） */
function useFigurePoints(n: number) {
  return useMemo(() => {
    const pts: { x: number; y: number; s: number }[] = [];
    const inside = (x: number, y: number) => {
      // 头
      if (Math.hypot((x - 0.5) / 0.09, (y - 0.12) / 0.1) < 1) return true;
      // 颈
      if (Math.abs(x - 0.5) < 0.035 && y > 0.2 && y < 0.26) return true;
      // 躯干（梯形）
      if (y >= 0.26 && y <= 0.58) {
        const hw = 0.16 - (y - 0.26) * 0.12;
        if (Math.abs(x - 0.5) < hw) return true;
      }
      // 手臂
      if (y >= 0.27 && y <= 0.6) {
        const t = (y - 0.27) / 0.33;
        const ax = 0.5 - 0.2 - t * 0.03;
        const bx = 0.5 + 0.2 + t * 0.03;
        if (Math.abs(x - ax) < 0.035 || Math.abs(x - bx) < 0.035) return true;
      }
      // 腿
      if (y > 0.58 && y <= 0.98) {
        const t = (y - 0.58) / 0.4;
        if (Math.abs(x - (0.5 - 0.07 - t * 0.02)) < 0.055 || Math.abs(x - (0.5 + 0.07 + t * 0.02)) < 0.055) return true;
      }
      return false;
    };
    let guard = 0;
    while (pts.length < n && guard < n * 40) {
      guard++;
      const x = Math.random(), y = Math.random();
      if (inside(x, y)) pts.push({ x, y, s: Math.random() });
    }
    return pts;
  }, [n]);
}

export default function GrainLadder() {
  const [pos, setPos] = useState(0);
  const size = posToSize(pos);
  const step = useMemo(() => {
    let best = grainSteps[0];
    for (const s of grainSteps) if (Math.abs(s.pos - pos) < Math.abs(best.pos - pos)) best = s;
    return best;
  }, [pos]);
  const alive = pos < 46;
  const pts = useFigurePoints(2600);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const posRef = useRef(pos);
  posRef.current = pos;

  useEffect(() => {
    const c = canvasRef.current;
    if (!c) return;
    const ctx = c.getContext("2d")!;
    let raf = 0;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = c.clientWidth * dpr;
      c.height = c.clientHeight * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);
    const t0 = performance.now();
    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const p = posRef.current / 100;
      const w = c.clientWidth, h = c.clientHeight;
      ctx.clearRect(0, 0, w, h);
      const t = reduce ? 0 : (now - t0) / 1000;
      // 颗粒越细：点越小、越多（用透明度模拟）、颜色越白、越向下沉
      const r = 3.2 - p * 2.7; // 3.2 → 0.5
      const whiten = Math.min(1, Math.max(0, (p - 0.2) / 0.6));
      const settle = Math.max(0, p - 0.46) * 1.6; // 过了细胞尺度开始坍落
      const scatter = p * p * 10;
      const fh = h * 0.92, fw = fh * 0.42;
      const ox = (w - fw) / 2, oy = h * 0.04;
      for (let i = 0; i < pts.length; i++) {
        const q = pts[i];
        const jitter = Math.sin(t * 1.3 + i) * scatter * 0.3 + Math.cos(t * 0.7 + i * 1.7) * scatter * 0.2;
        const fall = settle * (1 - q.y) * fh * 0.9 * (0.6 + q.s * 0.4);
        const x = ox + q.x * fw + jitter;
        const y = Math.min(oy + fh, oy + q.y * fh + fall + jitter * 0.5);
        // 基色：赭 → 灰白
        const cr = Math.round(217 + (233 - 217) * whiten);
        const cg = Math.round(120 + (220 - 120) * whiten);
        const cb = Math.round(63 + (197 - 63) * whiten);
        const a = 0.35 + q.s * 0.5;
        ctx.fillStyle = `rgba(${cr},${cg},${cb},${a})`;
        ctx.beginPath();
        ctx.arc(x, y, r * (0.6 + q.s * 0.7), 0, Math.PI * 2);
        ctx.fill();
      }
      // 地面线
      ctx.strokeStyle = "rgba(233,220,197,0.18)";
      ctx.beginPath();
      ctx.moveTo(w * 0.1, oy + fh + 2);
      ctx.lineTo(w * 0.9, oy + fh + 2);
      ctx.stroke();
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [pts]);

  return (
    <div className="card overflow-hidden rounded-2xl">
      <div className="grid gap-0 md:grid-cols-[320px_1fr]">
        <div className="relative border-b border-sand/10 md:border-b-0 md:border-r">
          <div className="absolute left-4 top-4 z-10 text-[11px] tracking-[0.3em] text-fog">人形的粉末</div>
          <div className="absolute right-4 top-4 z-10">
            <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs tracking-widest ${alive ? "border-verdigris/50 text-verdigris" : "border-rose/50 text-rose"}`}>
              <i className={`h-1.5 w-1.5 rounded-full ${alive ? "bg-verdigris dot-pulse" : "bg-rose"}`} />
              {alive ? "意识可能仍在" : "意识已终止"}
            </span>
          </div>
          <canvas ref={canvasRef} className="h-[380px] w-full md:h-full md:min-h-[460px]" aria-label="随粒径变细而坍落、变白的人形粉末动画" />
        </div>

        <div className="p-6 md:p-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <div className="text-xs tracking-[0.3em] text-fog">当前粒径</div>
              <div className="ember-text mt-1 text-4xl font-semibold tabular-nums md:text-5xl">{fmt(size)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs tracking-[0.3em] text-fog">最近的台阶</div>
              <div className="mt-1 text-lg text-sand">{step.name}</div>
            </div>
          </div>

          <div className="mt-6">
            <input
              type="range"
              min={0}
              max={100}
              step={0.5}
              value={pos}
              onChange={(e) => setPos(Number(e.target.value))}
              className="ladder"
              aria-label="粒径滑块：从 2 毫米到 0.1 纳米"
            />
            <div className="relative mt-3 h-10">
              {grainSteps.map((s) => (
                <button
                  key={s.size}
                  onClick={() => setPos(s.pos)}
                  className={`absolute -translate-x-1/2 whitespace-nowrap text-[11px] tracking-wider transition-colors ${step.size === s.size ? "text-gold" : "text-fog hover:text-sand"}`}
                  style={{ left: `${s.pos}%` }}
                >
                  <span className="block h-2 w-px bg-current opacity-60 mx-auto mb-1" />
                  {s.size}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 space-y-4 text-[15px] leading-8 text-ash">
            <p>
              <span className="mr-2 text-xs tracking-[0.3em] text-fog">尺度</span>
              {step.what}
            </p>
            <p>
              <span className="mr-2 text-xs tracking-[0.3em] text-fog">身体</span>
              {step.body}
            </p>
            <p className={alive ? "text-sand" : "text-rose/90"}>
              <span className="mr-2 text-xs tracking-[0.3em] text-fog">意识</span>
              {step.mind}
            </p>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 text-xs text-fog">
            <VerdictBadge v="mine" />
            <span>沉降与扩散数字为本人按 Stokes 定律估算（静止空气、ρ=1500 kg/m³），仅供建立直觉。</span>
          </div>
        </div>
      </div>
    </div>
  );
}
