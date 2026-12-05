import React, { useEffect, useRef } from 'react';

interface TokenBeamCanvasProps {
  reducedMotion: boolean;
}

interface StreamDef {
  color: string;
  rgb: string;
  weight: number;
  yStartRatio: number;
  yEndRatio: number;
  speed: number;
}

// Proportional to actual top 6 model families in the 12.41B token ledger
const STREAMS: StreamDef[] = [
  { color: '#38BDF8', rgb: '56,189,248', weight: 0.46, yStartRatio: 0.20, yEndRatio: 0.43, speed: 0.0024 }, // DeepSeek V4.1 Flash (46.4%)
  { color: '#E8C56E', rgb: '232,197,110', weight: 0.28, yStartRatio: 0.34, yEndRatio: 0.48, speed: 0.0019 }, // GLM-5.3-Flash (28.5%)
  { color: '#2EE59D', rgb: '46,229,157', weight: 0.11, yStartRatio: 0.50, yEndRatio: 0.53, speed: 0.0028 }, // Hy4 Flash (10.6%)
  { color: '#34D399', rgb: '52,211,153', weight: 0.06, yStartRatio: 0.64, yEndRatio: 0.57, speed: 0.0021 }, // Hy3 + variants (5.2%)
  { color: '#10B981', rgb: '16,185,129', weight: 0.05, yStartRatio: 0.76, yEndRatio: 0.61, speed: 0.0017 }, // Hy4 (3.6%)
  { color: '#A855F7', rgb: '168,85,247', weight: 0.04, yStartRatio: 0.86, yEndRatio: 0.66, speed: 0.0026 }, // Qwen/Kimi/Claude/MiMo
];

interface Particle {
  streamIdx: number;
  t: number;
  offset: number;
  size: number;
  speedMul: number;
  alpha: number;
}

export const TokenBeamCanvas: React.FC<TokenBeamCanvasProps> = ({ reducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;
    let dpr = 1;

    // Seed deterministic particles across the 6 streams
    const particles: Particle[] = [];
    let seed = 20261201;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };

    STREAMS.forEach((s, sIdx) => {
      const count = Math.max(8, Math.round(s.weight * 82));
      for (let i = 0; i < count; i++) {
        particles.push({
          streamIdx: sIdx,
          t: rand(),
          offset: (rand() - 0.5) * 26,
          size: 1.1 + rand() * 2.1,
          speedMul: 0.72 + rand() * 0.68,
          alpha: 0.35 + rand() * 0.6,
        });
      }
    });

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(320, rect.width);
      height = Math.max(320, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerRef.current = {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
        active: true,
      };
    };
    const onPointerLeave = () => {
      pointerRef.current.active = false;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(canvas);

    const bezierPoint = (t: number, s: StreamDef, offset: number, timeSec: number) => {
      const x0 = -40;
      const y0 = height * s.yStartRatio + offset * 1.4;
      const x1 = width * 0.34;
      const y1 = height * (s.yStartRatio * 0.75 + s.yEndRatio * 0.25) + Math.sin(timeSec * 0.6 + s.yStartRatio * 8) * 14 + offset;
      const x2 = width * 0.68;
      const y2 = height * (s.yEndRatio + 0.05 * Math.cos(timeSec * 0.45 + s.yEndRatio * 6)) + offset * 0.55;
      const x3 = width * 1.04;
      const y3 = height * s.yEndRatio + offset * 0.2;

      const u = 1 - t;
      const tt = t * t;
      const uu = u * u;
      const uuu = uu * u;
      const ttt = tt * t;

      let x = uuu * x0 + 3 * uu * t * x1 + 3 * u * tt * x2 + ttt * x3;
      let y = uuu * y0 + 3 * uu * t * y1 + 3 * u * tt * y2 + ttt * y3;

      if (pointerRef.current.active && !reducedMotion) {
        const dx = x - pointerRef.current.x;
        const dy = y - pointerRef.current.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 28000 && distSq > 1) {
          const force = (1 - Math.sqrt(distSq) / 167) * 18;
          y += (dy / Math.sqrt(distSq)) * force;
        }
      }
      return { x, y };
    };

    const drawFrame = (nowMs: number) => {
      const timeSec = reducedMotion ? 2.4 : nowMs * 0.001;
      ctx.clearRect(0, 0, width, height);

      // Subtle architectural coordinate hairlines
      ctx.save();
      ctx.strokeStyle = 'rgba(232, 197, 110, 0.045)';
      ctx.lineWidth = 1;
      const gridStep = width < 640 ? 64 : 96;
      for (let gx = gridStep; gx < width; gx += gridStep) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = gridStep; gy < height; gy += gridStep) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }
      ctx.restore();

      // Base glowing optical guide rails
      STREAMS.forEach((s) => {
        ctx.save();
        const grad = ctx.createLinearGradient(0, 0, width, 0);
        grad.addColorStop(0, `rgba(${s.rgb}, 0.02)`);
        grad.addColorStop(0.45, `rgba(${s.rgb}, 0.14)`);
        grad.addColorStop(0.82, `rgba(${s.rgb}, 0.24)`);
        grad.addColorStop(1, `rgba(${s.rgb}, 0.03)`);
        ctx.strokeStyle = grad;
        ctx.lineWidth = Math.max(0.8, s.weight * 3.4);
        ctx.beginPath();
        const steps = 36;
        for (let i = 0; i <= steps; i++) {
          const pt = bezierPoint(i / steps, s, 0, timeSec);
          if (i === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.stroke();
        ctx.restore();
      });

      // Flowing token packets
      particles.forEach((p) => {
        const s = STREAMS[p.streamIdx];
        if (!reducedMotion) {
          p.t += s.speed * p.speedMul;
          if (p.t > 1) p.t -= 1;
        }
        const pt = bezierPoint(p.t, s, p.offset, timeSec);
        const tailT = Math.max(0, p.t - 0.028);
        const tail = bezierPoint(tailT, s, p.offset, timeSec);

        // Edge fade
        const edgeFade = Math.sin(Math.min(1, Math.max(0, p.t)) * Math.PI);
        const a = p.alpha * edgeFade * 0.72;
        if (a <= 0.02) return;

        // Luminous tail streak
        const tailGrad = ctx.createLinearGradient(tail.x, tail.y, pt.x, pt.y);
        tailGrad.addColorStop(0, `rgba(${s.rgb}, 0)`);
        tailGrad.addColorStop(1, `rgba(${s.rgb}, ${a.toFixed(3)})`);
        ctx.strokeStyle = tailGrad;
        ctx.lineWidth = p.size * 0.9;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.moveTo(tail.x, tail.y);
        ctx.lineTo(pt.x, pt.y);
        ctx.stroke();

        // Core photon dot
        ctx.fillStyle = `rgba(${s.rgb}, ${Math.min(1, a * 1.35).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, p.size * 0.75, 0, Math.PI * 2);
        ctx.fill();
      });
    };

    if (reducedMotion) {
      drawFrame(0);
    } else {
      const loop = (now: number) => {
        if (isVisible) {
          drawFrame(now);
        }
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerleave', onPointerLeave);
      observer.disconnect();
    };
  }, [reducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-90"
    />
  );
};
