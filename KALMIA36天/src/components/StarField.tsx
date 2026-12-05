import { useEffect, useRef } from "react";

interface P {
  x: number; y: number; r: number; vy: number; vx: number;
  tw: number; ts: number; // twinkle phase / speed
}

function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

/**
 * 环境星尘：粒子缓缓上浮（登天之感），滚动时加速涌动；
 * 颜色随所处境界渐变。light 模式下改为金色浮尘。
 */
export default function StarField({ accent, light }: { accent: string; light: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const target = useRef({ rgb: hexRgb(accent), light });
  target.current = { rgb: hexRgb(accent), light };

  useEffect(() => {
    const cv = canvasRef.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    let W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    let raf = 0;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const N = Math.min(150, Math.floor(window.innerWidth / 9));
    const ps: P[] = [];
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = W * dpr; cv.height = H * dpr;
      cv.style.width = W + "px"; cv.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    for (let i = 0; i < N; i++) {
      ps.push({
        x: Math.random() * W, y: Math.random() * H,
        r: Math.random() * 1.6 + 0.4,
        vy: Math.random() * 0.25 + 0.06, vx: (Math.random() - 0.5) * 0.08,
        tw: Math.random() * Math.PI * 2, ts: Math.random() * 0.02 + 0.005,
      });
    }

    let cur: [number, number, number] = [...target.current.rgb];
    let curLight = target.current.light ? 1 : 0;
    let lastY = window.scrollY;
    let boost = 0;
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      boost = Math.min(6, boost + Math.abs(dy) * 0.02);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", resize);

    let t = 0;
    const draw = () => {
      t++;
      const tg = target.current.rgb;
      cur[0] += (tg[0] - cur[0]) * 0.03;
      cur[1] += (tg[1] - cur[1]) * 0.03;
      cur[2] += (tg[2] - cur[2]) * 0.03;
      curLight += ((target.current.light ? 1 : 0) - curLight) * 0.03;
      boost *= 0.94;
      ctx.clearRect(0, 0, W, H);
      const [r, g, b] = cur.map(Math.round);
      for (const p of ps) {
        if (!reduced) {
          p.y -= p.vy * (1 + boost);
          p.x += p.vx;
          p.tw += p.ts;
        }
        if (p.y < -4) { p.y = H + 4; p.x = Math.random() * W; }
        if (p.x < -4) p.x = W + 4;
        if (p.x > W + 4) p.x = -4;
        const a = (0.25 + 0.55 * (0.5 + 0.5 * Math.sin(p.tw)));
        // 暗境：亮尘加白芯；亮境：金色浮尘（正片叠底感）
        const alpha = a * (curLight > 0.5 ? 0.5 : 0.85);
        ctx.beginPath();
        ctx.fillStyle = `rgba(${r},${g},${b},${alpha})`;
        ctx.arc(p.x, p.y, p.r * (1 + boost * 0.08), 0, Math.PI * 2);
        ctx.fill();
        if (curLight < 0.5 && p.r > 1.2) {
          ctx.beginPath();
          ctx.fillStyle = `rgba(255,250,235,${alpha * 0.5})`;
          ctx.arc(p.x, p.y, p.r * 0.45, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none fixed inset-0 z-[3]"
      aria-hidden
    />
  );
}