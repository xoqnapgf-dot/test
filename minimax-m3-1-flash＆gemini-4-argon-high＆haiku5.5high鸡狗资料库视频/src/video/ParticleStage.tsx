import { useEffect, useRef } from 'react';
import { clock } from './clock';
import { lookAt } from './director';

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  hue: number; // 0 = MyGO cyan, 1 = Mujica crimson, 2 = gold
};

export function ParticleStage() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let w = (canvas.width = window.innerWidth);
    let h = (canvas.height = window.innerHeight);
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const N = 48;
    const pts: Particle[] = Array.from({ length: N }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      vx: ((i % 5) - 2) * 0.00018,
      vy: -0.00025 - (i % 4) * 0.00012,
      r: 1.2 + (i % 4) * 0.85,
      phase: i * 0.7,
      hue: i % 3,
    }));

    const pointer = { x: w * 0.5, y: h * 0.5, active: false };
    const onMove = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    let raf = 0;
    const t0 = performance.now();
    const render = () => {
      raf = requestAnimationFrame(render);
      const sec = clock.playing ? clock.time : (performance.now() - t0) / 1000;
      const look = lookAt(clock.time);
      const mood = look.mood;

      ctx.clearRect(0, 0, w, h);

      // 1. 底部五线谱微光弦线
      const staffY = h * 0.86;
      ctx.save();
      ctx.lineWidth = 1;
      for (let s = 0; s < 5; s++) {
        const yBase = staffY + (s - 2) * 7;
        ctx.strokeStyle =
          mood < 0.5
            ? `rgba(119, 187, 221, ${0.045 + s * 0.008})`
            : `rgba(187, 153, 85, ${0.045 + s * 0.008})`;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 28) {
          const wave = Math.sin(x * 0.006 + sec * 1.4 + s * 0.55) * (4 + look.intensity * 6);
          if (x === 0) ctx.moveTo(x, yBase + wave);
          else ctx.lineTo(x, yBase + wave);
        }
        ctx.stroke();
      }
      ctx.restore();

      // 2. Ave Mujica 哥特金色星盘齿轮（当 mood > 0.45 时浮现）
      if (mood > 0.4) {
        const alpha = Math.min(1, (mood - 0.4) * 1.6) * 0.16;
        const cx = w * 0.5;
        const cy = h * 0.5;
        const rad = Math.min(w, h) * 0.41;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(sec * 0.06);
        ctx.strokeStyle = `rgba(187, 153, 85, ${alpha})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, rad, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([4, 10]);
        ctx.beginPath();
        ctx.arc(0, 0, rad * 0.92, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // 3. 漂浮星尘与花瓣粒子 + 邻近连线
      for (let i = 0; i < N; i++) {
        const p = pts[i];
        p.x = (p.x + p.vx + 1) % 1;
        p.y = (p.y + p.vy + 1) % 1;
        const px = p.x * w + Math.sin(sec * 0.8 + p.phase) * 14;
        const py = p.y * h + Math.cos(sec * 0.65 + p.phase) * 10;

        const color =
          p.hue === 0
            ? '119, 187, 221'
            : p.hue === 1
              ? mood > 0.45
                ? '170, 68, 119'
                : '255, 136, 153'
              : '201, 162, 39';
        const a = 0.22 + 0.25 * Math.sin(sec * 1.7 + p.phase);

        ctx.fillStyle = `rgba(${color}, ${a})`;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.fill();

        if (pointer.active) {
          const dx = px - pointer.x;
          const dy = py - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 130) {
            ctx.strokeStyle = `rgba(${color}, ${(1 - dist / 130) * 0.22})`;
            ctx.lineWidth = 0.8;
            ctx.beginPath();
            ctx.moveTo(px, py);
            ctx.lineTo(pointer.x, pointer.y);
            ctx.stroke();
          }
        }
      }
    };
    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 z-10" aria-hidden="true" />;
}
