import { useEffect, useRef, useState } from "react";

/** 照度→激活行为换算 */
function statusOf(lux: number) {
  if (lux >= 1000)
    return { key: "dormant", label: "无活动", en: "INACTIVE", tone: "ok" as const };
  if (lux >= 100)
    return { key: "stable", label: "无活动", en: "STABLE", tone: "ok" as const };
  if (lux >= 10)
    return { key: "alert", label: "临界 · 羽枝张开 3–7°", en: "PRE-ACTIVE", tone: "warn" as const };
  if (lux >= 0.1)
    return { key: "active", label: "激活 · 逆向燃烧", en: "ACTIVE", tone: "danger" as const };
  return { key: "full", label: "全域反应", en: "CASCADE", tone: "danger" as const };
}

/** 作用半径：10 lx → 15 m，完全黑暗 → 200 m（对数内插） */
function radiusOf(lux: number) {
  if (lux >= 10) return 0;
  const t = Math.min(1, Math.max(0, (1 - Math.log10(Math.max(lux, 0.001))) / 4));
  return 15 + t * 185;
}

function fmtLux(lux: number) {
  if (lux >= 1000) return Math.round(lux).toLocaleString();
  if (lux >= 10) return lux.toFixed(0);
  if (lux >= 1) return lux.toFixed(1);
  return lux.toFixed(2);
}

const PRESETS = [
  { p: 0.012, label: "保管单元", hint: "≈ 82,000 lx" },
  { p: 0.043, label: "正午日光", hint: "≈ 50,000 lx" },
  { p: 0.329, label: "办公室", hint: "≈ 500 lx" },
  { p: 0.571, label: "黄昏阈值", hint: "10 lx" },
  { p: 0.857, label: "满月夜", hint: "0.1 lx" },
  { p: 1.0, label: "密闭容器", hint: "0.01 lx ⚠" },
];

export default function DarkSim({ onBlackout }: { onBlackout: () => void }) {
  const [pos, setPos] = useState(0.012); // 0 = 1e5 lx, 1 = 1e-2 lx（默认 ≈ 82,000 lx，对应收容运行区间）
  const lux = Math.pow(10, 5 - 7 * pos);
  const st = statusOf(lux);
  const radius = radiusOf(lux);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const luxRef = useRef(lux);
  const firedRef = useRef(false);
  luxRef.current = lux;

  // 触发全屏断电演示
  useEffect(() => {
    if (lux < 10 && !firedRef.current) {
      firedRef.current = true;
      onBlackout();
      // 演示音：短促警报
      try {
        const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (AC) {
          const ctx = new AC();
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.0001, ctx.currentTime);
          g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
          g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.6);
          g.connect(ctx.destination);
          for (let i = 0; i < 3; i++) {
            const o = ctx.createOscillator();
            o.type = "square";
            o.frequency.setValueAtTime(840, ctx.currentTime + i * 0.5);
            o.frequency.exponentialRampToValueAtTime(420, ctx.currentTime + i * 0.5 + 0.4);
            o.connect(g);
            o.start(ctx.currentTime + i * 0.5);
            o.stop(ctx.currentTime + i * 0.5 + 0.42);
          }
          setTimeout(() => ctx.close().catch(() => undefined), 2400);
        }
      } catch {
        /* 无音频环境则静默 */
      }
      // 4.6 秒后「黎明协议」恢复照度
      setTimeout(() => {
        setPos(0.012);
        firedRef.current = false;
      }, 4700);
    }
  }, [lux, onBlackout]);

  // 画布渲染循环
  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let t = 0;

    const draw = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = cv.clientWidth;
      const h = cv.clientHeight;
      if (w > 0 && (cv.width !== w * dpr || cv.height !== h * dpr)) {
        cv.width = w * dpr;
        cv.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      t += 1;
      const L = luxRef.current;
      const cx = w / 2;
      const cy = h / 2;

      // 环境亮度：照度越高底色越浅
      const amb = Math.min(1, Math.max(0, (Math.log10(Math.max(L, 0.01)) + 2) / 7));
      const base = 8 + amb * 54;
      ctx.fillStyle = `rgb(${base}, ${base + 1}, ${base + 3})`;
      ctx.fillRect(0, 0, w, h);

      // 距离圈（每 50 m）
      const scale = (Math.min(w, h) * 0.46) / 200; // 200m → 近边缘
      ctx.strokeStyle = `rgba(255,255,255,${0.05 + amb * 0.05})`;
      ctx.fillStyle = `rgba(255,255,255,${0.22 + amb * 0.2})`;
      ctx.font = "9px 'IBM Plex Mono', monospace";
      for (let r = 50; r <= 200; r += 50) {
        ctx.beginPath();
        ctx.arc(cx, cy, r * scale, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillText(`${r}m`, cx + r * scale + 3, cy - 2);
      }

      const R = radiusOf(L) * scale;
      const active = R > 0;

      if (active) {
        // 白质光主体：不透明、无方向、有厚重感
        const breathe = 1 + Math.sin(t / 14) * 0.012;
        const rr = R * breathe;
        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, rr);
        grad.addColorStop(0, "rgba(255,255,252,1)");
        grad.addColorStop(0.82, "rgba(255,253,240,0.99)");
        grad.addColorStop(0.97, "rgba(255,249,224,0.92)");
        grad.addColorStop(1, "rgba(255,246,210,0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(cx, cy, rr + 6, 0, Math.PI * 2);
        ctx.fill();

        // 燃烧锋面：锯齿状暗耗边缘
        ctx.strokeStyle = "rgba(255,240,190,0.9)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        const n = 90;
        for (let i = 0; i <= n; i++) {
          const a = (i / n) * Math.PI * 2;
          const jitter =
            Math.sin(a * 9 + t / 6) * 2.4 +
            Math.sin(a * 23 - t / 4) * 1.6 +
            (Math.random() - 0.5) * 2.2;
          const x = cx + Math.cos(a) * (rr + jitter);
          const y = cy + Math.sin(a) * (rr + jitter);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();

        // 被吸入锋面的暗屑
        for (let i = 0; i < 26; i++) {
          const a = ((i * 137.5 + t * 1.7) % 360) * (Math.PI / 180);
          const d = rr + 6 + ((i * 53 + t * 2.1) % 46);
          ctx.fillStyle = `rgba(0,0,0,${0.35 - ((d - rr) / 60) * 0.3})`;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, 1.3, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 项目本体：羽
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.5);
      const fl = 17;
      const glow = active ? 0 : 10 + Math.sin(t / 20) * 3;
      if (!active) {
        ctx.shadowColor = "rgba(255,255,255,0.8)";
        ctx.shadowBlur = glow;
      }
      ctx.strokeStyle = active ? "rgba(120,110,80,0.55)" : "rgba(255,255,255,0.95)";
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(-fl, fl * 0.8);
      ctx.quadraticCurveTo(0, -fl * 0.2, fl * 0.75, -fl);
      ctx.stroke();
      for (let i = 1; i <= 6; i++) {
        const p = i / 7;
        const bx = -fl + (fl * 1.75) * p;
        const by = fl * 0.8 - (fl * 1.8) * p * 0.95;
        ctx.beginPath();
        ctx.moveTo(bx, by);
        ctx.lineTo(bx - 6 * (1 - p * 0.4), by - 5 * (1 - p * 0.3));
        ctx.stroke();
      }
      ctx.restore();

      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  const toneCls =
    st.tone === "danger"
      ? "text-[var(--danger)]"
      : st.tone === "warn"
        ? "text-[var(--accent)]"
        : "text-[var(--ok)]";

  const darkBurn = radius > 0 ? ((radius ** 3) * 4.18879 / 1000).toFixed(1) : "0.0";

  return (
    <div className="overflow-hidden rounded-[4px] border border-[var(--border2)] bg-[var(--panel)]">
      <div className="flex flex-wrap items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
        <span className="microlabel text-[var(--muted)]!">
          交互推演 · 环境照度 → 项目响应（示意）
        </span>
        <span className="mono ml-auto text-[9.5px] tracking-[0.15em] text-[var(--subtle)]">
          培训用模型 · 示意尺度
        </span>
      </div>

      <div className="relative">
        <canvas ref={canvasRef} className="block h-[320px] w-full sm:h-[380px]" />
        <div className="pointer-events-none absolute left-4 top-3 flex flex-col gap-1.5">
          <span className={`mono text-[11px] tracking-[0.2em] ${toneCls}`}>
            ● 状态：{st.label}
          </span>
          <span className="mono text-[10px] tracking-[0.15em] text-[rgba(255,255,255,0.5)]">
            {st.en}
          </span>
        </div>
        <div className="pointer-events-none absolute right-4 top-3 text-right">
          <div className="mono text-[10px] tracking-[0.12em] text-[rgba(255,255,255,0.5)]">
            作用半径
          </div>
          <div className="mono text-[20px] text-[rgba(255,255,255,0.9)]">
            {radius > 0 ? radius.toFixed(0) : "—"}
            <span className="text-[11px]"> m</span>
          </div>
        </div>
        {st.tone === "warn" && (
          <div className="absolute inset-x-0 bottom-0 hazard-strip" />
        )}
        {st.tone === "danger" && (
          <div className="absolute inset-x-0 bottom-0 hazard-strip danger" />
        )}
      </div>

      <div className="border-t border-[var(--border)] px-5 py-5">
        <div className="mb-2 flex items-baseline justify-between">
          <label htmlFor="lux-slider" className="microlabel">
            环境照度（对数标尺）
          </label>
          <span className="mono text-[15px] text-[var(--accent)]">
            {fmtLux(lux)} <span className="text-[10px] text-[var(--subtle)]">lx</span>
          </span>
        </div>
        <input
          id="lux-slider"
          type="range"
          className="lux-slider"
          min={0}
          max={1000}
          value={pos * 1000}
          onChange={(e) => setPos(Number(e.target.value) / 1000)}
          aria-label="环境照度模拟"
        />
        <div className="mt-3 flex flex-wrap gap-2">
          {PRESETS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => setPos(m.p)}
              className={`preset-btn ${Math.abs(pos - m.p) < 0.008 ? "on" : ""}`}
              title={m.hint}
            >
              {m.label}
            </button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-3 gap-px overflow-hidden rounded-[3px] border border-[var(--border)] bg-[var(--border)]">
          <div className="bg-[var(--panel2)] px-3 py-2.5">
            <div className="microlabel text-[8.5px]!">激活阈值</div>
            <div className="mono mt-0.5 text-[12.5px] text-[var(--text)]">10 lx</div>
          </div>
          <div className="bg-[var(--panel2)] px-3 py-2.5">
            <div className="microlabel text-[8.5px]!">暗耗体积（估）</div>
            <div className="mono mt-0.5 text-[12.5px] text-[var(--text)]">
              {darkBurn} <span className="text-[9px] text-[var(--subtle)]">×10³ m³</span>
            </div>
          </div>
          <div className="bg-[var(--panel2)] px-3 py-2.5">
            <div className="microlabel text-[8.5px]!">护目镜要求</div>
            <div className={`mono mt-0.5 text-[12.5px] ${radius > 0 ? "text-[var(--danger)]" : "text-[var(--text)]"}`}>
              {radius > 0 ? "MK-IV 强制" : "常规"}
            </div>
          </div>
        </div>
        <p className="mb-0 mt-4 text-[11.5px] leading-[1.9] text-[var(--subtle)]">
          注：将照度拖至 10 lx 以下即触发保管失效演示（含警报音）。演示结束后「黎明方案」将自动恢复照明。本模型基于 1963-02-23 事件遥测回归拟合，真实激活过程<span className="text-[var(--danger)]">在已有记录中未被任何成像设备完整记录</span>。
        </p>
      </div>
    </div>
  );
}
