import { useEffect, useRef } from 'react';
import { clock } from './clock';
import { bar, beatPulse } from './timeline';
import { HITS } from './Background';

type Kind = 'rain' | 'bokeh' | 'petal' | 'ember' | 'mote';
interface P { kind: Kind; x: number; y: number; vx: number; vy: number; life: number; age: number; size: number; rot: number; vr: number; hue: string; alpha: number }

/* 每个章节的粒子“天气” */
function weather(t: number): Partial<Record<Kind, number>> {
  if (t < bar(19)) return { rain: 0.9, bokeh: 0.5 };
  if (t < bar(23)) return { petal: 0.7, ember: 0.9 };
  if (t < bar(29)) return { mote: 0.5 };
  if (t < bar(33)) return { bokeh: 0.5, ember: 0.4, mote: 0.4 };
  if (t < bar(36)) return { mote: 0.5, bokeh: 0.2 };
  return { bokeh: 0.5, petal: 0.4, ember: 0.5 };
}
function weatherZone(t: number) {
  return t < bar(19) ? 0 : t < bar(23) ? 1 : t < bar(29) ? 2 : t < bar(33) ? 3 : t < bar(36) ? 4 : 5;
}

const BLUE = ['#77BBDD', '#9fd0ea', '#c7e6f5', '#b8a9e6'];
const RED = ['#b8304f', '#8c1d3b', '#c94c6a', '#6b2a6b'];
const GOLD = ['#f1c260', '#ffd98a', '#d4a017'];

export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext('2d')!;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let W = 0, H = 0, dpr = 1, lastDrawn = NaN;
    const resize = () => {
      dpr = Math.min(window.innerWidth < 760 ? 1.25 : 1.5, window.devicePixelRatio || 1);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = Math.floor(W * dpr); canvas.height = Math.floor(H * dpr);
      canvas.style.width = W + 'px'; canvas.style.height = H + 'px';
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      lastDrawn = NaN;
    };
    resize();
    window.addEventListener('resize', resize);
    const ps: P[] = [];
    let seed = 20251101;
    const random = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
    const rnd = (a: number, b: number) => a + random() * (b - a);
    const pick = <T,>(arr: T[]) => arr[Math.floor(random() * arr.length)];
    const density = reduce ? 0.35 : Math.min(1, (W * H) / (1600 * 900)) * 0.8 + 0.2;

    const spawn = (kind: Kind) => {
      switch (kind) {
        case 'rain': ps.push({ kind, x: rnd(-0.1 * W, 1.1 * W), y: -20, vx: -40, vy: rnd(900, 1400), life: 3, age: 0, size: rnd(10, 26), rot: 0, vr: 0, hue: pick(BLUE), alpha: rnd(0.08, 0.22) }); break;
        case 'bokeh': ps.push({ kind, x: rnd(0, W), y: rnd(H * 0.2, H * 1.05), vx: rnd(-8, 8), vy: rnd(-28, -10), life: rnd(6, 11), age: 0, size: rnd(6, 34), rot: 0, vr: 0, hue: pick(clock.t > bar(29) ? [...BLUE, ...RED, ...GOLD] : BLUE), alpha: rnd(0.08, 0.3) }); break;
        case 'petal': ps.push({ kind, x: rnd(-0.05 * W, 1.05 * W), y: -30, vx: rnd(-30, 20), vy: rnd(60, 130), life: 14, age: 0, size: rnd(6, 13), rot: rnd(0, 6.28), vr: rnd(-2, 2), hue: pick(RED), alpha: rnd(0.5, 0.9) }); break;
        case 'ember': ps.push({ kind, x: rnd(0, W), y: H + 10, vx: rnd(-20, 20), vy: rnd(-90, -40), life: rnd(5, 9), age: 0, size: rnd(1.2, 3), rot: 0, vr: 0, hue: pick(GOLD), alpha: rnd(0.5, 1) }); break;
        case 'mote': ps.push({ kind, x: rnd(0, W), y: rnd(0, H), vx: rnd(-10, 10), vy: rnd(-12, 4), life: rnd(6, 12), age: 0, size: rnd(1, 2.6), rot: 0, vr: 0, hue: '#e9eef7', alpha: rnd(0.2, 0.6) }); break;
      }
    };
    const prefill = (t: number) => {
      ps.length = 0;
      seed = (20251101 + Math.floor(t * 1000)) >>> 0;
      const counts: Record<Kind, number> = { rain: 38, bokeh: 10, petal: 16, ember: 15, mote: 18 };
      const kinds = weather(t);
      (Object.keys(kinds) as Kind[]).forEach((kind) => {
        const count = Math.ceil(counts[kind] * density * (kinds[kind] ?? 0));
        for (let i = 0; i < count; i++) {
          spawn(kind);
          const p = ps[ps.length - 1];
          p.y = rnd(0, H); p.age = rnd(.12, p.life * .6);
        }
      });
    };
    prefill(clock.t);

    let raf = 0, last = performance.now(), prevTime = clock.t, prevZone = weatherZone(clock.t), acc: Partial<Record<Kind, number>> = {};
    const draw = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000); last = now;
      const t = clock.t; const run = clock.playing;
      if (!run && t === lastDrawn) { raf = requestAnimationFrame(draw); return; }
      lastDrawn = t;
      // A seek or a chapter change must not carry rain into the theatre, or vice versa.
      const zone = weatherZone(t);
      if (Math.abs(t - prevTime) > .4 || zone !== prevZone) { prefill(t); acc = {}; }
      prevTime = t; prevZone = zone;
      ctx.clearRect(0, 0, W, H);
      // 生成
      if (run || t === 0) {
        const w = weather(t);
        const rates: Record<Kind, number> = { rain: 70, bokeh: 1.6, petal: 5, ember: 7, mote: 3 };
        (Object.keys(w) as Kind[]).forEach((k) => {
          acc[k] = (acc[k] ?? 0) + rates[k] * (w[k] ?? 0) * density * dt;
          while ((acc[k] ?? 0) >= 1) { spawn(k); acc[k]! -= 1; }
        });
      }
      const pulse = run ? beatPulse(t, 5) : 0;
      // 更新 & 绘制
      for (let i = ps.length - 1; i >= 0; i--) {
        const p = ps[i];
        if (run) { p.age += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt; if (p.kind === 'petal') { p.vx += Math.sin(p.age * 2 + p.size) * 40 * dt; } }
        if (p.age > p.life || p.y > H + 60 || p.y < -80 || p.x < -100 || p.x > W + 100) { ps.splice(i, 1); continue; }
        const lifeF = p.kind === 'rain' ? 1 : Math.sin(Math.PI * Math.min(1, p.age / p.life));
        ctx.globalAlpha = p.alpha * lifeF;
        switch (p.kind) {
          case 'rain': ctx.strokeStyle = p.hue; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x + p.vx * 0.012, p.y + p.size); ctx.stroke(); break;
          case 'bokeh': { const g = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size); g.addColorStop(0, p.hue); g.addColorStop(0.6, p.hue + '88'); g.addColorStop(1, 'transparent'); ctx.fillStyle = g; ctx.globalAlpha *= 0.8 + 0.4 * pulse; ctx.beginPath(); ctx.arc(p.x, p.y, p.size * (1 + 0.08 * pulse), 0, 6.283); ctx.fill(); break; }
          case 'petal': ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.fillStyle = p.hue; ctx.beginPath(); ctx.ellipse(0, 0, p.size, p.size * 0.55 * (0.5 + 0.5 * Math.abs(Math.cos(p.age * 3))), 0, 0, 6.283); ctx.fill(); ctx.restore(); break;
          case 'ember': ctx.fillStyle = p.hue; ctx.shadowColor = p.hue; ctx.shadowBlur = 8; ctx.beginPath(); ctx.arc(p.x + Math.sin(p.age * 3) * 6, p.y, p.size, 0, 6.283); ctx.fill(); ctx.shadowBlur = 0; break;
          case 'mote': ctx.fillStyle = p.hue; ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, 6.283); ctx.fill(); break;
        }
      }
      // 重击冲击波
      ctx.globalAlpha = 1;
      if (run || clock.ended) for (const h of HITS) {
        const a = t - h;
        if (a > 0 && a < 1.2) {
          const r = a * Math.max(W, H) * 0.9; const al = (1 - a / 1.2) * 0.55;
          ctx.strokeStyle = h >= bar(19) && h < bar(36) ? `rgba(255,120,140,${al})` : `rgba(180,220,255,${al})`;
          ctx.lineWidth = 2 + (1 - a) * 6; ctx.beginPath(); ctx.arc(W / 2, H / 2, r, 0, 6.283); ctx.stroke();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); };
  }, []);
  return <canvas ref={ref} className="fx-particles" aria-hidden="true" />;
}
