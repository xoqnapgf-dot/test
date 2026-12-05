import { useEffect, useRef } from 'react';
import type { Theme } from '../hooks';

/* Ambient layer. Dark: constellation + shooting stars. Light: constellation of ink dots +
   paper-crane gliders (echoing the daylight cover). Cursor lights nearby links. */
export function Ambient({ theme }: { theme: Theme }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const themeRef = useRef(theme);
  themeRef.current = theme;

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, dpr = 1, raf = 0, running = true;
    const mouse = { x: -9999, y: -9999 };
    type Pt = { x: number; y: number; vx: number; vy: number; r: number; tw: number };
    let pts: Pt[] = [];
    type Star = { x: number; y: number; vx: number; vy: number; life: number; max: number; len: number };
    type Bird = { p: number; speed: number; y0: number; amp: number; scale: number; ph: number };
    const stars: Star[] = [];
    const birds: Bird[] = [];
    let nextStar = 3000 + Math.random() * 4000;
    let nextBird = 4000 + Math.random() * 5000;
    let prevT = 0;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      canvas.style.width = w + 'px';
      canvas.style.height = h + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.min(w < 768 ? 42 : 88, Math.floor((w * h) / 22000));
      pts = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.16, vy: (Math.random() - 0.5) * 0.16,
        r: Math.random() * 1.5 + 0.5, tw: Math.random() * Math.PI * 2,
      }));
    };

    const colors = () =>
      themeRef.current === 'dark'
        ? { dot: '212,175,90', link: '212,175,90', blue: '127,168,204', a: 0.5 }
        : { dot: '27,42,74', link: '27,42,74', blue: '150,112,15', a: 0.4 };

    const drawBird = (b: Bird, t: number) => {
      const x = -50 + b.p * (w + 100);
      const y = b.y0 - Math.sin(b.p * Math.PI) * b.amp + Math.sin(t / 700 + b.ph) * 5;
      const flap = Math.sin(t / 210 + b.ph) * 7;
      const s = b.scale;
      const fade = Math.sin(b.p * Math.PI);
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(-0.22 + Math.sin(t / 900 + b.ph) * 0.06);
      ctx.scale(s, s);
      ctx.globalAlpha = 0.5 * fade;
      ctx.fillStyle = 'rgba(27,42,74,0.9)';
      ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(11, -3); ctx.lineTo(4, 3); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(27,42,74,0.62)';
      ctx.beginPath(); ctx.moveTo(-3, 0); ctx.lineTo(-9, -10 + flap); ctx.lineTo(6, -2); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(179,56,44,0.7)';
      ctx.beginPath(); ctx.moveTo(10, -3); ctx.lineTo(15, -1); ctx.lineTo(8, 0); ctx.closePath(); ctx.fill();
      ctx.restore();
    };

    const step = (t: number) => {
      if (!running) return;
      const dt = Math.min(64, t - prevT || 16);
      prevT = t;
      ctx.clearRect(0, 0, w, h);
      const c = colors();
      const dark = themeRef.current === 'dark';
      const R = w < 768 ? 110 : 150;
      for (const p of pts) {
        if (!reduced) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -20) p.x = w + 20; if (p.x > w + 20) p.x = -20;
          if (p.y < -20) p.y = h + 20; if (p.y > h + 20) p.y = -20;
        }
      }
      for (let i = 0; i < pts.length; i++) {
        for (let j = i + 1; j < pts.length; j++) {
          const a = pts[i], b = pts[j];
          const dx = a.x - b.x, dy = a.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < R * R) {
            const d = Math.sqrt(d2);
            let al = (1 - d / R) * 0.16 * c.a;
            const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
            const md = Math.hypot(mx - mouse.x, my - mouse.y);
            if (md < 180) al += (1 - md / 180) * 0.22;
            ctx.strokeStyle = `rgba(${c.link},${al.toFixed(3)})`;
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
      }
      for (const p of pts) {
        const tw = reduced ? 0.7 : 0.5 + 0.5 * Math.sin(t / 1400 + p.tw);
        const md = Math.hypot(p.x - mouse.x, p.y - mouse.y);
        const boost = md < 180 ? (1 - md / 180) * 0.6 : 0;
        ctx.fillStyle = `rgba(${p.r > 1.4 ? c.blue : c.dot},${(0.22 + tw * 0.4 + boost) * c.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r + boost * 1.2, 0, Math.PI * 2); ctx.fill();
      }

      if (!reduced) {
        nextStar -= dt; nextBird -= dt;
        if (dark && nextStar <= 0) {
          nextStar = 5500 + Math.random() * 9000;
          const fromLeft = Math.random() > 0.5;
          stars.push({
            x: fromLeft ? Math.random() * w * 0.5 : w * 0.5 + Math.random() * w * 0.5,
            y: Math.random() * h * 0.45,
            vx: (fromLeft ? 1 : -1) * (7 + Math.random() * 5), vy: 3.6 + Math.random() * 3,
            life: 0, max: 900 + Math.random() * 500, len: 90 + Math.random() * 90,
          });
        }
        if (!dark && nextBird <= 0) {
          nextBird = 9000 + Math.random() * 9000;
          birds.push({ p: 0, speed: 1 / (15000 + Math.random() * 6000), y0: h * (0.55 + Math.random() * 0.35), amp: h * (0.18 + Math.random() * 0.2), scale: 1.2 + Math.random() * 0.7, ph: Math.random() * 6 });
        }
        for (let i = stars.length - 1; i >= 0; i--) {
          const s = stars[i];
          s.life += dt; s.x += s.vx * (dt / 16); s.y += s.vy * (dt / 16);
          const k = s.life / s.max;
          if (k >= 1) { stars.splice(i, 1); continue; }
          const a = Math.sin(k * Math.PI);
          const m = Math.hypot(s.vx, s.vy);
          const tx = s.x - (s.vx / m) * s.len, ty = s.y - (s.vy / m) * s.len;
          const g = ctx.createLinearGradient(s.x, s.y, tx, ty);
          g.addColorStop(0, `rgba(255,236,180,${0.85 * a})`);
          g.addColorStop(1, 'rgba(212,175,90,0)');
          ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(s.x, s.y); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.fillStyle = `rgba(255,244,210,${a})`;
          ctx.beginPath(); ctx.arc(s.x, s.y, 1.6, 0, Math.PI * 2); ctx.fill();
        }
        for (let i = birds.length - 1; i >= 0; i--) {
          const b = birds[i];
          b.p += b.speed * dt;
          if (b.p >= 1) { birds.splice(i, 1); continue; }
          drawBird(b, t);
        }
      }
      if (!reduced) raf = requestAnimationFrame(step);
    };

    const onMove = (e: PointerEvent) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const onLeave = () => { mouse.x = -9999; mouse.y = -9999; };
    const onVis = () => {
      running = !document.hidden;
      if (running && !reduced) { cancelAnimationFrame(raf); prevT = performance.now(); raf = requestAnimationFrame(step); }
    };
    resize();
    if (reduced) step(0); else raf = requestAnimationFrame(step);
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerleave', onLeave);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      running = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="ambient-canvas pointer-events-none fixed inset-0 z-0 opacity-70 transition-opacity duration-700"
    />
  );
}
