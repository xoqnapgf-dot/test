import { useEffect, useRef } from 'react';
import { CONCEPTS, ORDER, PARENTS, ERAS } from './data';

// 发现谱系的 2.5D 星图：按时代分层的螺旋塔，连线即结合关系
export default function StarMap({ found, prefix, hueShift, onPick }: { found: Set<string>; prefix: string; hueShift: number; onPick: (id: string) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const cv = ref.current!; const g = cv.getContext('2d')!;
    let raf = 0, rot = 0, vel = 0.12, tilt = 0.35, dragging = false, lx = 0, ly = 0, W = 0, H = 0, zoom = 1;
    const dpr = Math.min(2, devicePixelRatio || 1);
    const nodes = ORDER.map((id, i) => {
      const c = CONCEPTS[id]; const a = i * 2.399963, r = 90 + (i % 7) * 22 + c.era * 18;
      return { id, x: Math.cos(a) * r, y: -(i / ORDER.length) * 900 + 450, z: Math.sin(a) * r, era: c.era };
    });
    const byId = Object.fromEntries(nodes.map(n => [n.id, n]));
    const resize = () => { const r = cv.getBoundingClientRect(); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; };
    resize(); window.addEventListener('resize', resize);
    let proj: { id: string; x: number; y: number; r: number }[] = [];
    const P = (n: { x: number; y: number; z: number }) => {
      const c = Math.cos(rot), s = Math.sin(rot);
      const x = n.x * c - n.z * s, z0 = n.x * s + n.z * c;
      const y = n.y * Math.cos(tilt) - z0 * Math.sin(tilt), z = n.y * Math.sin(tilt) + z0 * Math.cos(tilt);
      const k = 900 / (900 + z) * Math.min(W, H) / 1050 * zoom;
      return { x: W / 2 + x * k, y: H / 2 + y * k, k, z };
    };
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!dragging) rot += vel * 0.016, vel += (0.12 - vel) * 0.02;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      // 塔轴
      g.globalCompositeOperation = 'lighter';
      for (let e = 0; e < 6; e++) {
        g.beginPath();
        const ys = nodes.filter(n => n.era === e).map(n => n.y); if (!ys.length) continue;
        const y = (Math.min(...ys) + Math.max(...ys)) / 2, R = 140 + e * 18 + 60;
        for (let a = 0; a <= 64; a++) { const p = P({ x: Math.cos(a / 64 * 6.283) * R, y, z: Math.sin(a / 64 * 6.283) * R }); a ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
        g.strokeStyle = `hsla(${ERAS[e].hue + hueShift},60%,70%,0.12)`; g.lineWidth = 1; g.stroke();
      }
      for (const n of nodes) {
        if (!found.has(n.id) || !PARENTS[n.id]) continue;
        const c = P(n);
        for (const pid of PARENTS[n.id]) {
          const p = P(byId[pid]);
          g.strokeStyle = `hsla(${CONCEPTS[n.id].hue + hueShift},90%,70%,0.32)`; g.lineWidth = 1;
          g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(c.x, c.y); g.stroke();
        }
      }
      proj = [];
      const sorted = nodes.map(n => ({ n, p: P(n) })).sort((a, b) => b.p.z - a.p.z);
      for (const { n, p } of sorted) {
        const f = found.has(n.id), hue = CONCEPTS[n.id].hue + hueShift, r = (f ? 5 : 2.5) * p.k * 1.4;
        const gr = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 4);
        gr.addColorStop(0, `hsla(${hue},100%,${f ? 85 : 50}%,${f ? 0.95 : 0.3})`); gr.addColorStop(0.3, `hsla(${hue},100%,60%,${f ? 0.3 : 0.05})`); gr.addColorStop(1, 'hsla(0,0%,0%,0)');
        g.fillStyle = gr; g.beginPath(); g.arc(p.x, p.y, r * 4, 0, 6.29); g.fill();
        if (f) {
          g.globalCompositeOperation = 'source-over';
          g.font = `${Math.max(10, 12 * p.k)}px Shen, serif`; g.textAlign = 'left'; g.fillStyle = `rgba(240,235,225,${0.4 + 0.6 * Math.min(1, p.k)})`;
          g.fillText(prefix + n.id, p.x + r * 1.6, p.y + 4);
          g.globalCompositeOperation = 'lighter';
          proj.push({ id: n.id, x: p.x, y: p.y, r: Math.max(14, r * 3) });
        }
      }
      g.globalCompositeOperation = 'source-over';
    };
    draw();
    let downX = 0, downY = 0;
    const down = (e: PointerEvent) => { dragging = true; lx = downX = e.clientX; ly = downY = e.clientY; cv.setPointerCapture(e.pointerId); };
    const move = (e: PointerEvent) => { if (!dragging) return; const dx = e.clientX - lx; vel = dx * 0.5; rot += dx * 0.006; tilt = Math.max(-0.2, Math.min(1.2, tilt + (e.clientY - ly) * 0.004)); lx = e.clientX; ly = e.clientY; };
    const up = (e: PointerEvent) => {
      dragging = false;
      if (Math.hypot(e.clientX - downX, e.clientY - downY) < 5) {
        const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        const hit = proj.find(p => Math.hypot(p.x - x, p.y - y) < p.r); if (hit) onPick(hit.id);
      }
    };
    const wheel = (e: WheelEvent) => { e.preventDefault(); zoom = Math.max(0.5, Math.min(2.5, zoom * Math.exp(-e.deltaY * 0.001))); };
    cv.addEventListener('pointerdown', down); cv.addEventListener('pointermove', move); cv.addEventListener('pointerup', up); cv.addEventListener('wheel', wheel, { passive: false });
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', resize); cv.removeEventListener('wheel', wheel); };
  }, [found, prefix, hueShift, onPick]);
  return <canvas ref={ref} className="absolute inset-0 w-full h-full touch-none cursor-grab" />;
}
