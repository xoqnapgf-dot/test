import React, { useEffect, useMemo, useRef } from 'react';
import {
  BAR_LINES,
  type ChartSection,
  buildChart,
  interpolateHoldAt,
} from '../data/chartData';

interface ChartMiniPreviewProps {
  section: ChartSection;
  mirror: boolean;
}

// WebSekai / PJSK Score-Viewer style 2D 12-Lane Chart Sheet for the selected section!
export const ChartMiniPreview: React.FC<ChartMiniPreviewProps> = ({ section, mirror }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const chart = useMemo(() => buildChart(mirror), [mirror]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(280, Math.floor(rect.width));
      const h = Math.max(220, Math.floor(rect.height));
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      ctx.fillStyle = '#0F182C';
      ctx.fillRect(0, 0, w, h);

      // Split section duration into 4 vertical score columns on desktop/tablet, 2 on narrow mobile
      const cols = w < 520 ? 2 : 4;
      const padX = 14;
      const padY = 16;
      const gapX = w < 520 ? 18 : 20;
      const colW = (w - padX * 2 - gapX * (cols - 1)) / cols;
      const colH = h - padY * 2;

      const tStart = section.start;
      const tEnd = Math.max(tStart + 4, section.end);
      const sliceDur = (tEnd - tStart) / cols;

      for (let ci = 0; ci < cols; ci++) {
        const cLeft = padX + ci * (colW + gapX);
        const s0 = tStart + ci * sliceDur;
        const s1 = s0 + sliceDur;
        const timeToY = (t: number) => padY + colH - ((t - s0) / sliceDur) * colH;
        const laneX = (l: number) => cLeft + (l / 12) * colW;

        // Column background & subtle 2-lane 6-finger zebra bands
        ctx.fillStyle = '#15223C';
        ctx.beginPath();
        ctx.roundRect(cLeft, padY, colW, colH, 8);
        ctx.fill();

        ctx.save();
        ctx.beginPath();
        ctx.roundRect(cLeft, padY, colW, colH, 8);
        ctx.clip();

        for (let p = 0; p < 6; p++) {
          if (p % 2 === 1) {
            ctx.fillStyle = 'rgba(255,255,255,0.028)';
            ctx.fillRect(laneX(p * 2), padY, (2 / 12) * colW, colH);
          }
        }

        // Lane lines (center gold seam at lane 6)
        for (let l = 1; l < 12; l++) {
          ctx.strokeStyle = l === 6
            ? 'rgba(253, 230, 138, 0.30)'
            : (l % 2 === 0 ? 'rgba(186, 230, 253, 0.14)' : 'rgba(186, 230, 253, 0.05)');
          ctx.lineWidth = l === 6 ? 1.2 : 0.7;
          ctx.beginPath();
          ctx.moveTo(laneX(l), padY);
          ctx.lineTo(laneX(l), padY + colH);
          ctx.stroke();
        }

        // Measure Bar Lines + Bar Number tag
        for (let bi = 0; bi < BAR_LINES.length; bi++) {
          const bt = BAR_LINES[bi];
          if (bt < s0 - 0.05 || bt > s1 + 0.05) continue;
          const by = timeToY(bt);
          ctx.strokeStyle = bi % 4 === 0 ? 'rgba(253, 230, 138, 0.42)' : 'rgba(226, 232, 240, 0.18)';
          ctx.lineWidth = bi % 4 === 0 ? 1.2 : 0.7;
          ctx.beginPath();
          ctx.moveTo(cLeft, by);
          ctx.lineTo(cLeft + colW, by);
          ctx.stroke();

          ctx.font = '600 9px "JetBrains Mono", monospace';
          ctx.fillStyle = 'rgba(253, 230, 138, 0.65)';
          ctx.textAlign = 'left';
          ctx.textBaseline = 'bottom';
          ctx.fillText(`#${bi}`, cLeft + 3, by - 1.5);
        }

        // Guide Ribbons
        for (const g of chart.guides) {
          if (g.endTime < s0 || g.startTime > s1) continue;
          const vs = Math.max(g.startTime, s0);
          const ve = Math.min(g.endTime, s1);
          const steps = 10;
          ctx.beginPath();
          for (let k = 0; k <= steps; k++) {
            const tt = vs + ((ve - vs) * k) / steps;
            const pos = interpolateHoldAt(g.points as never, tt);
            const x = laneX(pos.lane);
            const y = timeToY(tt);
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          for (let k = steps; k >= 0; k--) {
            const tt = vs + ((ve - vs) * k) / steps;
            const pos = interpolateHoldAt(g.points as never, tt);
            ctx.lineTo(laneX(pos.lane + pos.width), timeToY(tt));
          }
          ctx.closePath();
          ctx.fillStyle = g.color === 'gold' ? 'rgba(253,224,71,0.16)' : 'rgba(125,211,252,0.16)';
          ctx.fill();
        }

        // Hold / Slide Ribbons
        for (const hld of chart.holds) {
          if (hld.endTime < s0 || hld.startTime > s1) continue;
          const vs = Math.max(hld.startTime, s0);
          const ve = Math.min(hld.endTime, s1);
          const steps = Math.max(6, Math.ceil((ve - vs) * 14));
          ctx.beginPath();
          for (let k = 0; k <= steps; k++) {
            const tt = vs + ((ve - vs) * k) / steps;
            const pos = interpolateHoldAt(hld.points, tt);
            const x = laneX(pos.lane + 0.08);
            const y = timeToY(tt);
            if (k === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          for (let k = steps; k >= 0; k--) {
            const tt = vs + ((ve - vs) * k) / steps;
            const pos = interpolateHoldAt(hld.points, tt);
            ctx.lineTo(laneX(pos.lane + pos.width - 0.08), timeToY(tt));
          }
          ctx.closePath();
          ctx.fillStyle = hld.traceRibbon
            ? 'rgba(167, 139, 250, 0.42)'
            : (hld.crit ? 'rgba(250, 204, 21, 0.48)' : 'rgba(45, 212, 191, 0.46)');
          ctx.fill();
          ctx.strokeStyle = hld.crit ? '#FEF08A' : '#99F6E4';
          ctx.lineWidth = 1;
          ctx.stroke();

          // Hold ticks
          for (const tk of hld.ticks) {
            if (tk.time < s0 || tk.time > s1) continue;
            const tx = laneX(tk.lane + tk.width * 0.5);
            const ty = timeToY(tk.time);
            ctx.fillStyle = hld.crit ? '#FEF08A' : '#CCFBF1';
            ctx.beginPath();
            ctx.moveTo(tx, ty - 2.5); ctx.lineTo(tx + 2.5, ty); ctx.lineTo(tx, ty + 2.5); ctx.lineTo(tx - 2.5, ty);
            ctx.closePath();
            ctx.fill();
          }

          // Hold head & tail caps
          if (hld.startTime >= s0 && hld.startTime <= s1 && hld.headType !== 'none') {
            const p0 = hld.points[0];
            ctx.fillStyle = hld.crit || hld.headType === 'crit' ? '#FBBF24' : '#2DD4BF';
            ctx.fillRect(laneX(p0.lane + 0.06), timeToY(hld.startTime) - 2.2, ((p0.width - 0.12) / 12) * colW, 4.4);
          }
          if (hld.endTime >= s0 && hld.endTime <= s1 && hld.tailType !== 'none') {
            const pe = hld.points[hld.points.length - 1];
            const ey = timeToY(hld.endTime);
            ctx.fillStyle = hld.tailType === 'cflick' ? '#FACC15' : (hld.tailType === 'flick' ? '#FB7185' : '#A78BFA');
            ctx.fillRect(laneX(pe.lane + 0.08), ey - 1.8, ((pe.width - 0.16) / 12) * colW, 3.6);
          }
        }

        // Simultaneous connector lines
        for (const sl of chart.simLines) {
          if (sl.time < s0 || sl.time > s1) continue;
          const y = timeToY(sl.time);
          ctx.strokeStyle = sl.count >= 5 ? '#FDE047' : 'rgba(255,255,255,0.65)';
          ctx.lineWidth = sl.count >= 5 ? 1.8 : 1.0;
          ctx.beginPath();
          ctx.moveTo(laneX(sl.leftX), y);
          ctx.lineTo(laneX(sl.rightX), y);
          ctx.stroke();
        }

        // Single Notes
        for (const n of chart.singles) {
          if (n.time < s0 || n.time > s1) continue;
          const x = laneX(n.lane + 0.06);
          const nw = Math.max(3, ((n.width - 0.12) / 12) * colW);
          const y = timeToY(n.time);

          if (n.kind === 'trace' || n.kind === 'ctrace') {
            ctx.fillStyle = n.kind === 'ctrace' ? '#FDE047' : '#C4B5FD';
            ctx.fillRect(x, y - 1.2, nw, 2.4);
            const cx = x + nw * 0.5;
            ctx.beginPath();
            ctx.moveTo(cx, y - 3.5); ctx.lineTo(cx + 3, y); ctx.lineTo(cx, y + 3.5); ctx.lineTo(cx - 3, y);
            ctx.closePath();
            ctx.fill();
            continue;
          }

          const isFull = n.width >= 11;
          const nh = isFull ? 6.2 : 4.6;
          ctx.fillStyle =
            n.kind === 'crit' ? '#FBBF24' :
            n.kind === 'cflick' ? '#FACC15' :
            n.kind === 'flick' ? '#FB7185' : '#38BDF8';
          ctx.beginPath();
          ctx.roundRect(x, y - nh * 0.5, nw, nh, 1.8);
          ctx.fill();
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = isFull ? 1.3 : 0.7;
          ctx.stroke();

          // Tiny directional flick chevron
          if (n.kind === 'flick' || n.kind === 'cflick') {
            const cx = x + nw * 0.5;
            const dx = n.dir === 'left' ? -3 : (n.dir === 'right' ? 3 : 0);
            ctx.strokeStyle = n.kind === 'cflick' ? '#FEF08A' : '#FFE4E6';
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(cx - 3.5, y - 2.5);
            ctx.lineTo(cx + dx, y - 7);
            ctx.lineTo(cx + 3.5, y - 2.5);
            ctx.stroke();
          }
        }

        ctx.restore();

        // Outer border of column + timestamp range footer
        ctx.strokeStyle = 'rgba(148, 163, 184, 0.25)';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.roundRect(cLeft, padY, colW, colH, 8);
        ctx.stroke();

        ctx.font = '600 9.5px "JetBrains Mono", monospace';
        ctx.fillStyle = 'rgba(148, 163, 184, 0.8)';
        ctx.textAlign = 'right';
        ctx.textBaseline = 'top';
        const m = Math.floor(s0 / 60);
        const s = Math.floor(s0 % 60);
        ctx.fillText(`${m}:${String(s).padStart(2, '0')}↑`, cLeft + colW - 2, padY + colH + 3);
      }
    };

    draw();
    const ro = new ResizeObserver(draw);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, [chart, section]);

  return (
    <div className="rounded-2xl bg-[#0F182C] border border-slate-800 p-3 shadow-inner space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-xs">
        <div className="flex items-center gap-2 text-white">
          <span className="px-2 py-0.5 rounded bg-sky-500/25 border border-sky-400/30 font-mono text-sky-200 font-bold">
            12-LANE SHEET
          </span>
          <span className="font-bold">
            {section.num} · {section.name}（{section.labelZh}）平面谱面分解
          </span>
        </div>
        <div className="flex items-center gap-3 font-mono text-slate-300">
          <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-xs bg-[#38BDF8] inline-block" />Tap</span>
          <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-xs bg-[#FBBF24] inline-block" />Crit</span>
          <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-xs bg-[#FB7185] inline-block" />Flick</span>
          <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-xs bg-[#2DD4BF] inline-block" />Slide</span>
          <span className="inline-flex items-center gap-1"><i className="w-2.5 h-2.5 rounded-xs bg-[#C4B5FD] inline-block" />Trace</span>
        </div>
      </div>
      <canvas ref={canvasRef} className="block w-full h-[250px] sm:h-[280px] rounded-xl" />
    </div>
  );
};
