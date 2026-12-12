import React, { useEffect, useRef, useState } from "react";
import { MathTex } from "./MathTex";

type SpiralMode = "omega" | "omega2" | "omegaSq" | "omegaOmega" | "epsilon0" | "omega1";

interface TickPoint {
  x: number;
  y: number;
  tex: string;
  tier: number; // 0 = base atom, 1 = limit, 2 = limit of limits, 3 = meta
  radius: number;
}

const MODES: Array<{
  id: SpiralMode;
  tex: string;
  caption: string;
  detail: string;
}> = [
  {
    id: "omega",
    tex: "\\omega",
    caption: "单重收敛极限",
    detail: "自然数 $0, 1, 2, 3, \\dots$ 按指数衰减弧长旋向北极极限点 $\\omega$。",
  },
  {
    id: "omega2",
    tex: "\\omega \\cdot 2",
    caption: "双段串联极限",
    detail: "第一列 $\\omega$ 聚于 $\\omega$（右侧节点），第二列 $\\omega+n$ 继而旋向顶部 $\\omega \\cdot 2$。",
  },
  {
    id: "omegaSq",
    tex: "\\omega^2",
    caption: "经典双层螺旋",
    detail: "每一根长主刻度 $\\omega \\cdot k$ 内部都压缩了完整一列 $\\omega \\cdot k + n$（极限的极限）。",
  },
  {
    id: "omegaOmega",
    tex: "\\omega^\\omega",
    caption: "分形幂次轨道",
    detail: "同心收束环分别刻画 $\\omega, \\omega^2, \\omega^3, \\omega^4, \\dots$，向中心坍缩为乘法主序数 $\\omega^\\omega$。",
  },
  {
    id: "epsilon0",
    tex: "\\varepsilon_0",
    caption: "指数幂塔地平线",
    detail: "嵌套环逐层跃升为 $\\omega, \\omega^\\omega, \\omega^{\\omega^\\omega}, \\omega \\uparrow\\uparrow 4, \\dots$，中心即不动点 $\\omega^{\\varepsilon_0} = \\varepsilon_0$。",
  },
  {
    id: "omega1",
    tex: "\\omega_1",
    caption: "不可数视界（示意）",
    detail: "任何可数螺旋序列 $\\alpha_0 < \\alpha_1 < \\cdots$ 均被锁死在虚线视界内，无法触及外环 $\\omega_1$。",
  },
];

export const OrdinalSpiralCanvas: React.FC<{ theme: "paper" | "ink" }> = ({ theme }) => {
  const [mode, setMode] = useState<SpiralMode>("omegaSq");
  const [hovered, setHovered] = useState<TickPoint | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointsRef = useRef<TickPoint[]>([]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 276;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = size / 2;
    const cy = size / 2;
    const maxR = 112;

    const isInk = theme === "ink";
    const strokeRule = isInk ? "rgba(220,198,154,0.16)" : "rgba(24,41,68,0.12)";
    const brass = isInk ? "rgba(229,203,148,0.68)" : "rgba(154,114,40,0.58)";
    const dialFill = isInk ? "rgba(13,16,22,0.55)" : "rgba(246,242,232,0.58)";
    const inkStrong = isInk ? "#f1eee7" : "#182944";
    const inkMid = isInk ? "rgba(220,198,154,0.8)" : "rgba(24,41,68,0.7)";
    const inkFine = isInk ? "rgba(203,197,185,0.38)" : "rgba(67,62,55,0.36)";
    const labelColor = isInk ? "rgba(229,203,148,0.88)" : "rgba(24,41,68,0.78)";
    const teal = isInk ? "#5eead4" : "#0e7474";
    const rose = isInk ? "#fda4af" : "#9f1239";
    const indigo = isInk ? "#c4b5fd" : "#5b43c2";

    ctx.clearRect(0, 0, size, size);

    // Subtle recessed copperplate astrolabe disc + degree hairline ring
    ctx.save();
    ctx.fillStyle = dialFill;
    ctx.beginPath();
    ctx.arc(cx, cy, 122, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = brass;
    ctx.lineWidth = 0.75;
    ctx.stroke();

    for (let d = 0; d < 72; d++) {
      const a = (d / 72) * Math.PI * 2;
      const major = d % 9 === 0;
      const r1 = major ? 116.5 : 119.2;
      const r2 = 122;
      ctx.strokeStyle = major ? brass : strokeRule;
      ctx.lineWidth = major ? 0.9 : 0.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }

    ctx.strokeStyle = strokeRule;
    ctx.lineWidth = 0.75;
    [34, 62, 90, 113].forEach((r) => {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    });
    ctx.beginPath();
    ctx.moveTo(cx - maxR - 6, cy);
    ctx.lineTo(cx + maxR + 6, cy);
    ctx.moveTo(cx, cy - maxR - 6);
    ctx.lineTo(cx, cy + maxR + 6);
    ctx.stroke();
    ctx.restore();

    const drawEngravedLabel = (text: string, x: number, y: number, color = labelColor) => {
      ctx.save();
      ctx.font = '600 10.5px Georgia, "Times New Roman", serif';
      ctx.fillStyle = color;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(text, x, y);
      ctx.restore();
    };

    const pts: TickPoint[] = [];

    // Draw order-embedding radial spokes starting at 12 o'clock clockwise
    const angleForT = (t: number) => -Math.PI / 2 + t * Math.PI * 2;

    const drawTick = (
      t: number,
      rInner: number,
      rOuter: number,
      color: string,
      width: number,
      tex: string,
      tier: number,
      record: boolean
    ) => {
      const a = angleForT(t);
      const x1 = cx + Math.cos(a) * rInner;
      const y1 = cy + Math.sin(a) * rInner;
      const x2 = cx + Math.cos(a) * rOuter;
      const y2 = cy + Math.sin(a) * rOuter;
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
      if (record) {
        pts.push({
          x: (x1 + x2) / 2,
          y: (y1 + y2) / 2,
          tex,
          tier,
          radius: tier >= 2 ? 12 : 8,
        });
      }
    };

    if (mode === "omega") {
      // Base track
      ctx.strokeStyle = strokeRule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.stroke();

      for (let n = 0; n < 36; n++) {
        const t = 1 - Math.pow(0.76, n);
        const len = Math.max(8, 36 * Math.pow(0.92, n));
        drawTick(t, 88 - len * 0.55, 88 + len * 0.45, n === 0 ? inkStrong : inkMid, n < 8 ? 2 : 1.1, `${n}`, n === 0 ? 1 : 0, n < 18);
      }
      // Limit point ω
      ctx.fillStyle = teal;
      ctx.beginPath();
      ctx.arc(cx, cy - 88, 5, 0, Math.PI * 2);
      ctx.fill();
      pts.push({ x: cx, y: cy - 88, tex: "\\omega", tier: 3, radius: 14 });
    } else if (mode === "omega2") {
      ctx.strokeStyle = strokeRule;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.arc(cx, cy, 88, 0, Math.PI * 2);
      ctx.stroke();

      for (let n = 0; n < 28; n++) {
        const t = 0.5 * (1 - Math.pow(0.74, n));
        const len = Math.max(7, 30 * Math.pow(0.9, n));
        drawTick(t, 88 - len * 0.5, 88 + len * 0.5, inkMid, n < 6 ? 1.8 : 1, `${n}`, 0, n < 10);
      }
      // Midpoint ω
      ctx.fillStyle = teal;
      ctx.beginPath();
      ctx.arc(cx, cy + 88, 4.5, 0, Math.PI * 2);
      ctx.fill();
      pts.push({ x: cx, y: cy + 88, tex: "\\omega", tier: 2, radius: 14 });

      for (let n = 1; n < 28; n++) {
        const t = 0.5 + 0.5 * (1 - Math.pow(0.74, n));
        const len = Math.max(7, 30 * Math.pow(0.9, n));
        drawTick(t, 88 - len * 0.5, 88 + len * 0.5, rose, n < 6 ? 1.7 : 0.95, `\\omega + ${n}`, 0, n < 10);
      }
      ctx.fillStyle = inkStrong;
      ctx.beginPath();
      ctx.arc(cx, cy - 88, 5.2, 0, Math.PI * 2);
      ctx.fill();
      pts.push({ x: cx, y: cy - 88, tex: "\\omega \\cdot 2", tier: 3, radius: 14 });
    } else if (mode === "omegaSq") {
      // Classic iconic ω² radial matchstick spiral
      const outerT = (k: number) => 1 - Math.pow(0.62, k);
      for (let k = 0; k < 16; k++) {
        const t0 = outerT(k);
        const t1 = outerT(k + 1);
        const majorLen = Math.max(12, 46 * Math.pow(0.84, k));
        const majorLabel = k === 0 ? "0" : k === 1 ? "\\omega" : `\\omega \\cdot ${k}`;
        drawTick(
          t0,
          96 - majorLen,
          104,
          k === 0 ? inkStrong : teal,
          k < 4 ? 2.1 : 1.25,
          majorLabel,
          k === 0 ? 1 : 2,
          k < 9
        );
        const subCount = Math.max(4, 18 - k * 2);
        for (let n = 1; n < subCount; n++) {
          const frac = 1 - Math.pow(0.68, n);
          const t = t0 + (t1 - t0) * frac;
          const subLen = majorLen * 0.65 * Math.pow(0.84, n);
          const lbl = k === 0 ? `${n}` : k === 1 ? `\\omega + ${n}` : `\\omega \\cdot ${k} + ${n}`;
          drawTick(t, 96 - subLen, 98, inkFine, n < 4 ? 1.15 : 0.75, lbl, 0, k < 3 && n < 6);
        }
      }
      // Subtle ring + convergence jewel at top
      ctx.fillStyle = inkStrong;
      ctx.beginPath();
      ctx.arc(cx, cy - 102, 4.8, 0, Math.PI * 2);
      ctx.fill();
      pts.push({ x: cx, y: cy - 102, tex: "\\omega^2", tier: 3, radius: 14 });
    } else if (mode === "omegaOmega" || mode === "epsilon0") {
      // Concentric inward logarithmic spiral shells
      const rings = 7;
      for (let rIdx = 0; rIdx < rings; rIdx++) {
        const r = maxR - rIdx * 13.5;
        const alpha = 0.85 - rIdx * 0.08;
        ctx.strokeStyle = isInk
          ? `rgba(216,195,154,${alpha * 0.35})`
          : `rgba(28,45,74,${alpha * 0.25})`;
        ctx.lineWidth = rIdx === 0 ? 1.4 : 1;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();

        const ticks = 22 - rIdx;
        for (let j = 0; j < ticks; j++) {
          const t = 1 - Math.pow(0.75, j);
          const shift = rIdx * 0.11;
          const a = angleForT((t + shift) % 1);
          const tickLen = Math.max(3, 8 - rIdx * 0.75) * Math.pow(0.93, j);
          ctx.strokeStyle = j === 0 ? (mode === "epsilon0" ? rose : teal) : inkMid;
          ctx.lineWidth = j === 0 ? 2 : 0.9;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(a) * (r - tickLen), cy + Math.sin(a) * (r - tickLen));
          ctx.lineTo(cx + Math.cos(a) * (r + tickLen * 0.5), cy + Math.sin(a) * (r + tickLen * 0.5));
          ctx.stroke();
          if (j === 0) {
            const tex =
              mode === "omegaOmega"
                ? rIdx === 0
                  ? "\\omega"
                  : `\\omega^{${rIdx + 1}}`
                : rIdx === 0
                ? "\\omega"
                : rIdx === 1
                ? "\\omega^\\omega"
                : rIdx === 2
                ? "\\omega^{\\omega^\\omega}"
                : `\\omega \\uparrow\\uparrow ${rIdx + 1}`;
            pts.push({
              x: cx + Math.cos(a) * r,
              y: cy + Math.sin(a) * r,
              tex,
              tier: 2,
              radius: 13,
            });
          }
        }
      }
      // Glowing convergent core
      const coreColor = mode === "epsilon0" ? rose : teal;
      ctx.fillStyle = coreColor;
      ctx.beginPath();
      ctx.arc(cx, cy, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = coreColor;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 2]);
      ctx.beginPath();
      ctx.arc(cx, cy, 12, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);
      pts.push({
        x: cx,
        y: cy,
        tex: mode === "epsilon0" ? "\\varepsilon_0 = \\omega^{\\varepsilon_0}" : "\\omega^\\omega",
        tier: 3,
        radius: 16,
      });
    } else {
      // ω₁ uncountable chasm illustration: countable milestones huddled inside an unattainable horizon
      ctx.save();
      ctx.strokeStyle = indigo;
      ctx.lineWidth = 2.4;
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.arc(cx, cy, 108, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Inner spiral representing ANY countable sequence trapped strictly below ω₁
      ctx.save();
      ctx.strokeStyle = teal;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      for (let i = 0; i <= 200; i++) {
        const u = i / 200;
        const r = 6 + 68 * (1 - Math.exp(-3.4 * u));
        const a = -Math.PI / 2 + u * Math.PI * 5.2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();

      const milestones = [
        { u: 0.08, tex: "\\omega" },
        { u: 0.2, tex: "\\varepsilon_0" },
        { u: 0.34, tex: "\\Gamma_0" },
        { u: 0.48, tex: "\\mathrm{BHO}" },
        { u: 0.62, tex: "|\\mathrm{ZFC}|" },
        { u: 0.77, tex: "\\omega_1^{CK}" },
        { u: 0.92, tex: "\\delta^1_2" },
      ];
      milestones.forEach((m, idx) => {
        const r = 6 + 68 * (1 - Math.exp(-3.4 * m.u));
        const a = -Math.PI / 2 + m.u * Math.PI * 5.2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        ctx.fillStyle = idx >= 5 ? rose : teal;
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, Math.PI * 2);
        ctx.fill();
        pts.push({ x, y, tex: m.tex, tier: 2, radius: 13 });
      });

      // Supremum barrier ring for countable cluster
      ctx.strokeStyle = rose;
      ctx.lineWidth = 1;
      ctx.setLineDash([2, 3]);
      ctx.beginPath();
      ctx.arc(cx, cy, 74, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      pts.push({ x: cx, y: cy - 108, tex: "\\omega_1 \\;(\\mathrm{cf}=\\omega_1)", tier: 3, radius: 18 });
      ctx.fillStyle = indigo;
      ctx.beginPath();
      ctx.arc(cx, cy - 108, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Quiet brass engraved pole markers per mode
    if (mode === "omega") {
      drawEngravedLabel("ω", cx, cy - 103, teal);
    } else if (mode === "omega2") {
      drawEngravedLabel("ω·2", cx, cy - 104);
      drawEngravedLabel("ω", cx, cy + 104, teal);
    } else if (mode === "omegaSq") {
      drawEngravedLabel("ω²", cx - 10, cy - 109);
      drawEngravedLabel("ω", cx - 72, cy + 44, teal);
    } else if (mode === "omegaOmega") {
      drawEngravedLabel("ω^ω", cx, cy - 20, teal);
    } else if (mode === "epsilon0") {
      drawEngravedLabel("ε₀", cx, cy - 20, rose);
    } else {
      drawEngravedLabel("ω₁", cx + 14, cy - 97, indigo);
      drawEngravedLabel("sup < ω₁", cx, cy + 63, rose);
    }

    // Highlight hovered node with concentric brass-teal halo
    if (hovered) {
      ctx.strokeStyle = brass;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(hovered.x, hovered.y, 10.5, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = teal;
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.arc(hovered.x, hovered.y, 6.8, 0, Math.PI * 2);
      ctx.stroke();
    }

    pointsRef.current = pts;
  }, [mode, theme, hovered]);

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const scaleX = 276 / rect.width;
    const scaleY = 276 / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;

    let best: TickPoint | null = null;
    let bestDist = Infinity;
    for (const p of pointsRef.current) {
      const d = Math.hypot(mx - p.x, my - p.y);
      if (d <= p.radius && d < bestDist) {
        best = p;
        bestDist = d;
      }
    }
    setHovered(best);
  };

  const activeMeta = MODES.find((m) => m.id === mode)!;

  return (
    <div
      className="rounded-lg p-4 flex flex-col items-center"
      style={{
        backgroundColor: "var(--bg-paper)",
        border: "1px solid var(--rule)",
      }}
    >
      <div className="w-full flex items-center justify-between mb-2">
        <span
          className="text-[11px] font-mono-code tracking-wider uppercase"
          style={{ color: "var(--ink-muted)" }}
        >
          FIG. 01 · 序拓扑收束星图
        </span>
        <span
          className="text-[11px] px-2 py-0.5 rounded font-medium"
          style={{
            backgroundColor: "var(--bg-subtle)",
            color: "var(--ink-secondary)",
          }}
        >
          {activeMeta.caption}
        </span>
      </div>

      <div className="relative flex items-center justify-center my-1">
        <canvas
          ref={canvasRef}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHovered(null)}
          className="w-[244px] h-[244px] sm:w-[264px] sm:h-[264px] cursor-crosshair select-none"
        />
        <div
          className="pointer-events-none absolute bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-1 rounded text-xs whitespace-nowrap transition-opacity"
          style={{
            backgroundColor: "var(--bg-elevated)",
            border: "1px solid var(--rule-strong)",
            color: "var(--ink-primary)",
            opacity: hovered ? 1 : 0.78,
          }}
        >
          {hovered ? (
            <span className="flex items-center gap-1.5">
              <span style={{ color: "var(--ink-muted)" }}>坐标</span>
              <MathTex tex={hovered.tex} />
            </span>
          ) : (
            <span style={{ color: "var(--ink-muted)" }}>悬停刻度查看序数坐标</span>
          )}
        </div>
      </div>

      <div className="w-full grid grid-cols-6 gap-1 mt-2">
        {MODES.map((m) => {
          const active = m.id === mode;
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setMode(m.id);
                setHovered(null);
              }}
              className="py-1.5 px-1 rounded text-xs transition-colors cursor-pointer flex items-center justify-center"
              style={{
                backgroundColor: active ? "var(--accent-primary)" : "var(--bg-subtle)",
                color: active ? "var(--accent-primary-text)" : "var(--ink-secondary)",
                border: `1px solid ${active ? "var(--accent-primary)" : "var(--rule)"}`,
              }}
              title={m.caption}
            >
              <MathTex tex={m.tex} className="text-[11px]" />
            </button>
          );
        })}
      </div>

      <p
        className="w-full text-xs leading-relaxed mt-2.5 text-center"
        style={{ color: "var(--ink-muted)" }}
      >
        {mode === "omega" && (
          <>
            自然数 <MathTex tex="0,1,2,3,\dots" /> 旋向顶部聚点 <MathTex tex="\omega" />。
          </>
        )}
        {mode === "omega2" && (
          <>
            先穷尽 <MathTex tex="\omega" />（底部青点），再以 <MathTex tex="\omega+n" /> 旋向 <MathTex tex="\omega\cdot 2" />。
          </>
        )}
        {mode === "omegaSq" && (
          <>
            每段长刻度 <MathTex tex="\omega\cdot k" /> 内均压入一列完整 <MathTex tex="\omega" />（二阶聚点）。
          </>
        )}
        {mode === "omegaOmega" && (
          <>
            同心环依次刻画 <MathTex tex="\omega, \omega^2, \omega^3, \dots" />，中心收敛至 <MathTex tex="\omega^\omega" />。
          </>
        )}
        {mode === "epsilon0" && (
          <>
            幂塔环 <MathTex tex="\omega, \omega^\omega, \omega^{\omega^\omega}, \dots" /> 坍缩为中心不动点 <MathTex tex="\varepsilon_0" />。
          </>
        )}
        {mode === "omega1" && (
          <>
            任意可数上升列被锁在内圈红虚线内，绝无可能触及外环 <MathTex tex="\omega_1" />。
          </>
        )}
      </p>
    </div>
  );
};
