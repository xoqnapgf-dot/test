import { useEffect, useRef } from 'react';
import { SCENES, sceneAt } from '../engine/timeline';
import { CUES } from '../engine/player';

type Kind = 'drop' | 'ring' | 'shard' | 'ember' | 'ash' | 'spark' | 'mote';
interface P { k: Kind; x: number; y: number; vx: number; vy: number; age: number; life: number; s: number; r: number; vr: number; h: number }

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
function burst(arr: P[], k: Kind, x: number, y: number, n: number, speed: number) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = rnd(0.2, 1) * speed;
    arr.push({ k, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: rnd(0.6, k === 'shard' ? 3.2 : 1.3), s: k === 'shard' ? rnd(6, 22) : rnd(2, k === 'drop' ? 9 : 4), r: Math.random() * 6, vr: rnd(-4, 4), h: Math.random() });
  }
}

export default function Particles({ t }: { t: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const ps = useRef<P[]>([]);
  const last = useRef(t);
  const acc = useRef(0);

  useEffect(() => {
    const cv = ref.current; if (!cv) return;
    const ctx = cv.getContext('2d'); if (!ctx) return;
    const prev = last.current; const dt = t - prev; last.current = t;
    const arr = ps.current;
    if (dt < 0 || dt > 0.6) { arr.length = 0; ctx.clearRect(0, 0, 1920, 1080); return; }
    if (dt === 0) return;
    // ── event bursts
    for (const c of CUES) {
      if (!(c.t > prev && c.t <= t) || c.x === undefined) continue;
      const x = c.x, y = c.y ?? 540;
      if (c.fx === 'shard') burst(arr, 'shard', x, y, 34, 260);
      else if (c.fx === 'spark') { burst(arr, 'spark', x, y, 60, 420); arr.push({ k: 'ring', x, y, vx: 0, vy: 0, age: 0, life: 1.6, s: 0, r: 0, vr: 0, h: 0 }); }
      else if (c.type === 'stamp') burst(arr, 'drop', x, y, 26, 300);
      else if (c.type === 'deep') arr.push({ k: 'ring', x, y, vx: 0, vy: 0, age: 0, life: 2.2, s: 0, r: 0, vr: 0, h: 0 });
    }
    // ── ambient
    const s = SCENES[sceneAt(t)]; const id = s.id; const lt = t - s.start;
    acc.current += dt;
    const rate = id === 'end' ? (t > s.lines[2].start ? 26 : 10) : id === 'omens' ? 14 : id === 'open' ? 5 : id === 'eras' ? 3 : 0;
    const step = rate ? 1 / rate : 1e9;
    while (rate && acc.current > step) {
      acc.current -= step;
      if (id === 'end') arr.push({ k: 'ember', x: rnd(0, 1920), y: 1120, vx: rnd(-20, 20), vy: rnd(-140, -60), age: 0, life: rnd(3, 7), s: rnd(1.5, 4), r: 0, vr: 0, h: Math.random() });
      else if (id === 'omens') arr.push({ k: 'ash', x: rnd(-100, 1920), y: -20, vx: rnd(10, 50), vy: rnd(30, 80), age: 0, life: rnd(8, 14), s: rnd(2, 5), r: Math.random() * 6, vr: rnd(-1, 1), h: Math.random() });
      else if (id === 'open' || id === 'eras') arr.push({ k: 'mote', x: rnd(0, 1920), y: rnd(0, 1080), vx: rnd(-8, 8), vy: rnd(-22, -6), age: 0, life: rnd(4, 9), s: rnd(1.5, 3.5), r: 0, vr: 0, h: Math.random() });
    }
    // tear moments → paper shards
    const moxu = SCENES.find((x) => x.id === 'moxu')!; const tearT = moxu.lines[4].start;
    if (t > tearT && t < tearT + 1.4 && prev <= tearT + 1.4) for (let i = 0; i < Math.round(dt * 40); i++) arr.push({ k: 'shard', x: rnd(700, 1250), y: rnd(150, 230), vx: rnd(60, 260), vy: rnd(-180, -40), age: 0, life: rnd(2, 4), s: rnd(6, 20), r: Math.random() * 6, vr: rnd(-5, 5), h: Math.random() });
    if (id === 'open' && lt > 0.4 && lt < 1.6 && Math.random() < 0.0) burst(arr, 'drop', 960, 540, 1, 1);
    // ── update & draw
    ctx.clearRect(0, 0, 1920, 1080);
    for (let i = arr.length - 1; i >= 0; i--) {
      const p = arr[i]; p.age += dt;
      if (p.age >= p.life) { arr.splice(i, 1); continue; }
      const u = p.age / p.life;
      if (p.k === 'drop') { p.vx *= 0.9; p.vy *= 0.9; }
      if (p.k === 'spark') { p.vx *= 0.94; p.vy = p.vy * 0.94 + 90 * dt; }
      if (p.k === 'shard') { p.vy += 160 * dt; p.vx *= 0.995; p.x += Math.sin(p.age * 3 + p.h * 9) * 40 * dt; p.r += p.vr * dt; }
      if (p.k === 'ember') { p.x += Math.sin(p.age * 1.7 + p.h * 10) * 30 * dt; }
      if (p.k === 'ash') { p.x += Math.sin(p.age * 0.9 + p.h * 7) * 20 * dt; p.r += p.vr * dt; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      ctx.save();
      if (p.k === 'drop') { ctx.globalAlpha = (1 - u) * 0.9; ctx.fillStyle = p.h > 0.75 ? '#e9dfc6' : '#c23b22'; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - u * 0.5), 0, 7); ctx.fill(); }
      else if (p.k === 'ring') { const r = u * 520; ctx.globalAlpha = (1 - u) * 0.55; ctx.strokeStyle = '#d8b46a'; ctx.lineWidth = 2 + (1 - u) * 6; ctx.beginPath(); ctx.ellipse(p.x, p.y, r * 1.3, r * 0.55, 0, 0, 7); ctx.stroke(); }
      else if (p.k === 'shard') { ctx.globalAlpha = Math.min(1, (1 - u) * 2) * 0.85; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.h > 0.5 ? '#e9dfc6' : '#d8b46a'; ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); ctx.fillStyle = 'rgba(194,59,34,.6)'; ctx.fillRect(-p.s / 2, -p.s / 4, 1.5, p.s / 2); }
      else if (p.k === 'ember' || p.k === 'spark' || p.k === 'mote') {
        ctx.globalCompositeOperation = 'lighter';
        const fl = p.k === 'mote' ? 0.4 + 0.3 * Math.sin(p.age * 3 + p.h * 20) : 0.6 + 0.4 * Math.sin(p.age * 9 + p.h * 20);
        ctx.globalAlpha = Math.sin(u * Math.PI) * fl;
        const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.s * 4); g.addColorStop(0, p.k === 'ember' ? '#ffd27a' : '#f3dc9c'); g.addColorStop(0.3, p.k === 'ember' ? 'rgba(255,120,40,.5)' : 'rgba(216,180,106,.4)'); g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 4, 0, 7); ctx.fill();
      }
      else if (p.k === 'ash') { ctx.globalAlpha = Math.sin(u * Math.PI) * 0.5; ctx.translate(p.x, p.y); ctx.rotate(p.r); ctx.fillStyle = p.h > 0.7 ? '#c23b22' : '#8a8173'; ctx.fillRect(-p.s / 2, -p.s / 3, p.s, p.s / 1.5); }
      ctx.restore();
    }
    if (arr.length > 900) arr.splice(0, arr.length - 900);
  }, [t]);

  return <canvas ref={ref} width={1920} height={1080} className="absolute inset-0 pointer-events-none" style={{ width: 1920, height: 1080 }} />;
}
