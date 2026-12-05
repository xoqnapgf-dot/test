import { useEffect, useRef, useState } from "react";

/** 收容单元照度监控台：伪实时读数 + 三路电源状态 + 24h 走势 */
export default function LuxConsole({ compact = false }: { compact?: boolean }) {
  const [lux, setLux] = useState(84120);
  const [tick, setTick] = useState(0);
  const histRef = useRef<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (histRef.current.length === 0) {
      let v = 84000;
      for (let i = 0; i < 120; i++) {
        v += (Math.random() - 0.5) * 900;
        v = Math.max(81500, Math.min(96000, v));
        histRef.current.push(v);
      }
    }
    const id = setInterval(() => {
      setLux((prev) => {
        const next = Math.max(
          81500,
          Math.min(96000, prev + (Math.random() - 0.5) * 760)
        );
        histRef.current.push(next);
        if (histRef.current.length > 120) histRef.current.shift();
        return next;
      });
      setTick((t) => t + 1);
    }, 900);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = cv.clientWidth;
    const h = cv.clientHeight;
    if (w === 0) return;
    cv.width = w * dpr;
    cv.height = h * dpr;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    const styles = getComputedStyle(document.documentElement);
    const accent = styles.getPropertyValue("--accent").trim() || "#e6b94f";
    const border = styles.getPropertyValue("--border2").trim() || "#31353d";

    // 阈值参考线（80,000 lux）
    const min = 78000;
    const max = 98000;
    const yOf = (v: number) => h - ((v - min) / (max - min)) * (h - 10) - 5;
    ctx.strokeStyle = border;
    ctx.setLineDash([3, 4]);
    ctx.beginPath();
    ctx.moveTo(0, yOf(80000));
    ctx.lineTo(w, yOf(80000));
    ctx.stroke();
    ctx.setLineDash([]);

    const data = histRef.current;
    ctx.beginPath();
    data.forEach((v, i) => {
      const x = (i / (data.length - 1)) * w;
      const y = yOf(v);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    // 填充
    ctx.lineTo(w, h);
    ctx.lineTo(0, h);
    ctx.closePath();
    const grad = ctx.createLinearGradient(0, 0, 0, h);
    grad.addColorStop(0, "rgba(230,185,79,0.22)");
    grad.addColorStop(1, "rgba(230,185,79,0)");
    ctx.fillStyle = grad;
    ctx.fill();
  }, [tick]);

  const rails = [
    { id: "A", name: "市电主回路", load: 61 + Math.round(Math.sin(tick / 5) * 3) },
    { id: "B", name: "柴油机组", load: 0, standby: true },
    { id: "C", name: "飞轮 UPS", load: 100, charge: true },
  ];

  return (
    <div className="lamp-flicker overflow-hidden rounded-[4px] border border-[var(--border2)] bg-[var(--panel)]">
      <div className="flex items-center gap-3 border-b border-[var(--border)] px-4 py-2.5">
        <span className="inline-block h-2 w-2 rounded-full bg-[var(--ok)] pulse-dot" />
        <span className="microlabel text-[var(--muted)]!">
          ST-11 保管单元 · 照度监测（演示数据）
        </span>
        <span className="mono ml-auto text-[9.5px] tracking-[0.18em] text-[var(--subtle)]">
          LIVE · 900ms
        </span>
      </div>
      <div className={`grid gap-px bg-[var(--border)] ${compact ? "grid-cols-2" : "grid-cols-2 lg:grid-cols-4"}`}>
        <div className="bg-[var(--panel)] px-4 py-4">
          <div className="microlabel mb-1">中心照度</div>
          <div className="mono text-[26px] leading-none text-[var(--accent)]">
            {Math.round(lux).toLocaleString()}
            <span className="ml-1 text-[11px] text-[var(--subtle)]">lx</span>
          </div>
          <div className="mono mt-2 text-[9.5px] tracking-[0.15em] text-[var(--ok)]">
            ▲ 阈值 80,000 以上 · 正常
          </div>
        </div>
        <div className="bg-[var(--panel)] px-4 py-4">
          <div className="microlabel mb-1">物品状态</div>
          <div className="text-[15px] font-semibold text-[var(--text)]">
            未观测到活动 <span className="mono text-[10px] text-[var(--subtle)]">INACTIVE</span>
          </div>
          <div className="mono mt-2 text-[9.5px] tracking-[0.15em] text-[var(--subtle)]">
            自 1963-02-23 起 {Math.floor((Date.now() - Date.UTC(1963, 1, 23)) / 86400000).toLocaleString()} 天无激活
          </div>
        </div>
        {rails.map((r) => (
          <div
            key={r.id}
            className={`bg-[var(--panel)] px-4 py-4 ${compact ? "hidden" : "hidden lg:block"}`}
          >
            <div className="microlabel mb-1">电源 {r.id} · {r.name}</div>
            <div className="mono text-[15px] text-[var(--text)]">
              {r.standby ? "待机" : r.charge ? "满充" : `${r.load}%`}
            </div>
            <div className="mt-2 h-1 w-full rounded bg-[var(--border)]">
              <div
                className="h-1 rounded bg-[var(--ok)] transition-all duration-700"
                style={{ width: `${r.standby ? 100 : r.load}%`, opacity: r.standby ? 0.35 : 1 }}
              />
            </div>
          </div>
        )).slice(0, compact ? 0 : 2)}
      </div>
      {!compact && (
        <div className="border-t border-[var(--border)] px-4 pb-3 pt-2">
          <div className="flex items-baseline justify-between">
            <span className="microlabel">近 2 分钟走势</span>
            <span className="mono text-[9px] tracking-[0.15em] text-[var(--subtle)]">
              - - - 最低阈值 80,000 lx
            </span>
          </div>
          <canvas ref={canvasRef} className="mt-1 h-[72px] w-full" />
        </div>
      )}
    </div>
  );
}
