import React, { useEffect, useRef } from 'react';
import { prefersReducedMotion } from './ui';

interface Props {
  theme: 'dark' | 'light';
}

/** Slow astrolabe line-work behind the hero. Pauses off-screen, honours reduced-motion, sharp on HiDPI. */
export const ProceduralAstrolabeCanvas: React.FC<Props> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const parent = canvas?.parentElement;
    if (!canvas || !parent) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let visible = true;
    let w = 0;
    let h = 0;
    const reduced = prefersReducedMotion();
    const isDark = theme === 'dark';

    const gold = isDark ? 'rgba(217,167,74,' : 'rgba(140,90,22,';
    const blue = isDark ? 'rgba(94,149,194,' : 'rgba(31,75,117,';
    const seal = isDark ? 'rgba(224,88,72,' : 'rgba(178,44,34,';

    const nodes = Array.from({ length: 34 }, (_, i) => ({
      a: (i / 34) * Math.PI * 2,
      r: 0.2 + (i % 6) * 0.1,
      s: (i % 2 ? 1 : -1) * (0.0006 + (i % 4) * 0.00025),
      size: 1.2 + (i % 3) * 0.8,
    }));

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = parent.clientWidth;
      h = parent.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h);
      const cx = w * 0.62;
      const cy = h * 0.5;
      const R = Math.min(w, h) * 0.5;
      ctx.save();
      ctx.translate(cx, cy);

      [0.4, 0.62, 0.84, 1.06, 1.28].forEach((m, idx) => {
        ctx.beginPath();
        ctx.setLineDash(idx % 2 ? [3, 9] : []);
        ctx.strokeStyle = `${idx === 2 ? seal : gold}${idx === 2 ? 0.2 : 0.17})`;
        ctx.lineWidth = idx % 3 === 0 ? 1.2 : 0.8;
        ctx.arc(0, 0, R * m, 0, Math.PI * 2);
        ctx.stroke();
        if (idx === 1 || idx === 3) {
          ctx.setLineDash([]);
          const n = idx === 1 ? 48 : 96;
          for (let k = 0; k < n; k++) {
            const a = (k / n) * Math.PI * 2 + (idx === 1 ? t * 0.00012 : -t * 0.00008);
            const long = k % 4 === 0;
            const r0 = R * m - (long ? 7 : 3);
            const r1 = R * m + (long ? 7 : 3);
            ctx.beginPath();
            ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
            ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
            ctx.strokeStyle = `${gold}0.2)`;
            ctx.lineWidth = long ? 1 : 0.6;
            ctx.stroke();
          }
        }
      });

      ctx.setLineDash([]);
      ctx.save();
      ctx.rotate(t * 0.00009);
      ctx.strokeStyle = `${blue}0.16)`;
      ctx.lineWidth = 1;
      for (let p = 0; p < 2; p++) {
        ctx.beginPath();
        for (let v = 0; v < 6; v++) {
          const a = (v / 6) * Math.PI * 2 + p * (Math.PI / 6);
          const x = Math.cos(a) * R * 0.84;
          const y = Math.sin(a) * R * 0.84;
          if (v === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.restore();

      nodes.forEach((n, i) => {
        const ang = n.a + (reduced ? 0 : n.s * t);
        const r = R * n.r * 2.0;
        ctx.beginPath();
        ctx.arc(Math.cos(ang) * r, Math.sin(ang) * r, n.size, 0, Math.PI * 2);
        ctx.fillStyle = `${i % 5 === 0 ? seal : gold}${i % 5 === 0 ? 0.5 : 0.42})`;
        ctx.fill();
      });
      ctx.restore();
    };

    const loop = (t: number) => {
      if (visible) draw(t);
      raf = requestAnimationFrame(loop);
    };

    resize();
    if (reduced) draw(0);
    else raf = requestAnimationFrame(loop);

    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => { resize(); if (reduced) draw(0); }) : null;
    ro?.observe(parent);
    const io = typeof IntersectionObserver !== 'undefined' ? new IntersectionObserver(([e]) => { visible = e.isIntersecting; }) : null;
    io?.observe(parent);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      io?.disconnect();
    };
  }, [theme]);

  return <canvas ref={canvasRef} className="pointer-events-none absolute inset-0" aria-hidden="true" />;
};
