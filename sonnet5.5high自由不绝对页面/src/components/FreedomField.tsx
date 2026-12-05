import { useEffect, useRef } from "react";
import { cage, clamp, smooth } from "../lib/store";

interface P {
  x: number;
  y: number;
  a: number; // 朝向
  s: number; // 基础速度
  r: number; // 半径
  ph: number; // 相位
  hot: boolean; // 点缀色
  boost: number;
}

/** 稳定哈希 → [0,1) */
function hash(i: number, j: number, d: number) {
  let h = (i * 374761393 + j * 668265263 + d * 2147483647) | 0;
  h = (h ^ (h >>> 13)) * 1274126177;
  h = h ^ (h >>> 16);
  return ((h >>> 0) % 10000) / 10000;
}

export default function FreedomField() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const root = document.documentElement;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let S = 150;
    let raf = 0;
    let last = performance.now();
    let sc = cage.c;
    let sb = cage.broken;
    let prevSb = sb;
    let frame = 0;
    let parts: P[] = [];
    const ptr = { x: -9999, y: -9999 };

    const rand = (a: number, b: number) => a + Math.random() * (b - a);

    const makeParts = () => {
      const n = Math.round(clamp((w * h) / 9500, 56, 170));
      parts = Array.from({ length: n }, () => ({
        x: rand(0, w),
        y: rand(0, h),
        a: rand(0, Math.PI * 2),
        s: rand(0.35, 1.5),
        r: rand(0.8, 2.1),
        ph: rand(0, 6.28),
        hot: Math.random() < 0.12,
        boost: 0,
      }));
    };

    const resize = () => {
      const nw = window.innerWidth;
      const nh = window.innerHeight;
      // 移动端地址栏伸缩只改高度，忽略以免重置画面
      if (w && nw === w && Math.abs(nh - h) < 160) return;
      w = nw;
      h = nh;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(w * dpr);
      cv.height = Math.round(h * dpr);
      cv.style.width = w + "px";
      cv.style.height = h + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = clamp(Math.min(w, h) / 4.2, 96, 168);
      const want = Math.round(clamp((w * h) / 9500, 56, 170));
      if (!parts.length || Math.abs(parts.length - want) > 12) makeParts();
    };
    resize();

    const onMove = (e: PointerEvent) => {
      ptr.x = e.clientX;
      ptr.y = e.clientY;
    };
    const onLeave = () => {
      ptr.x = ptr.y = -9999;
    };

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(2.5, ((now - last) / 1000) * 60);
      last = now;
      frame++;

      sc += (cage.c - sc) * Math.min(1, 0.07 * dt);
      sb += (cage.broken - sb) * Math.min(1, 0.07 * dt);
      const eff = sc * (1 - sb); // 有效围困
      const free = 1 - eff;
      if (frame % 3 === 0) root.style.setProperty("--free", free.toFixed(3));

      // 樊笼初裂：全体迸发
      if (prevSb < 0.42 && sb >= 0.42) {
        for (const p of parts) {
          p.boost = 1;
          p.a = rand(0, Math.PI * 2);
        }
      }
      prevSb = sb;

      const dark = root.getAttribute("data-theme") === "dark";
      ctx.clearRect(0, 0, w, h);

      /* 网格（构念） */
      const lineA = (dark ? 0.2 : 0.17) * sc * (1 - 0.3 * sb) * (1 - smooth(0.86, 1, sb));
      if (lineA > 0.006) {
        const cols = Math.ceil(w / S) + 1;
        const rows = Math.ceil(h / S) + 1;
        const col = dark ? "134,171,204" : "43,68,104";
        const solid = new Path2D();
        const dashed = new Path2D();
        for (let i = 0; i <= cols; i++) {
          for (let j = 0; j <= rows; j++) {
            const hv = hash(i, j, 0);
            if (hv >= sb) {
              const target = hv < sb + 0.14 ? dashed : solid;
              target.moveTo(i * S, j * S);
              target.lineTo(i * S, (j + 1) * S);
            }
            const hh = hash(i, j, 1);
            if (hh >= sb) {
              const target = hh < sb + 0.14 ? dashed : solid;
              target.moveTo(i * S, j * S);
              target.lineTo((i + 1) * S, j * S);
            }
          }
        }
        ctx.lineWidth = 1;
        ctx.strokeStyle = `rgba(${col},${lineA})`;
        ctx.setLineDash([]);
        ctx.stroke(solid);
        ctx.setLineDash([5, 7]);
        ctx.stroke(dashed);
        ctx.setLineDash([]);
        if (sc > 0.55 && sb < 0.5) {
          ctx.fillStyle = `rgba(${col},${lineA * 1.9})`;
          for (let i = 0; i <= cols; i++) {
            for (let j = 0; j <= rows; j++) {
              if (hash(i, j, 2) >= sb) ctx.fillRect(i * S - 2, j * S - 2, 4, 4);
            }
          }
        }
      }

      /* 粒子 */
      const speedK = reduce ? 0.12 : 1;
      const trail = reduce ? 0 : 0.6 + free * 4.5;
      ctx.lineCap = "round";
      if (dark) ctx.globalCompositeOperation = "lighter";
      const t = now * 0.001;

      for (const p of parts) {
        p.a += (Math.sin(t * 0.6 + p.ph) * 0.018 + (Math.random() - 0.5) * 0.07 * free) * dt;
        const boost = p.boost > 0.01 ? p.boost : 0;
        p.boost *= 0.975;
        const sp = p.s * (0.32 + 0.95 * free) * (1 + boost * 2) * speedK;
        const vx = Math.cos(p.a) * sp;
        const vy = Math.sin(p.a) * sp;
        let nx = p.x + vx * dt;
        let ny = p.y + vy * dt;

        // 指针扰动
        if (eff < 0.75) {
          const dx = nx - ptr.x;
          const dy = ny - ptr.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 16900 && d2 > 1) {
            const d = Math.sqrt(d2);
            const f = (1 - d / 130) * 2.6 * free;
            nx += (dx / d) * f * dt;
            ny += (dy / d) * f * dt;
          }
        }

        // 构念之墙：越界时以 eff 概率被弹回
        if (sc > 0.03) {
          const ox = Math.floor(p.x / S);
          const oy = Math.floor(p.y / S);
          const mx = Math.floor(nx / S);
          const my = Math.floor(ny / S);
          const pr = Math.min(1, eff * 1.25);
          if (mx !== ox && Math.abs(nx - p.x) < S) {
            const k = Math.max(mx, ox);
            if (hash(k, oy, 0) >= sb && Math.random() < pr) {
              p.a = Math.PI - p.a;
              nx = p.x;
            }
          }
          if (my !== oy && Math.abs(ny - p.y) < S) {
            const k = Math.max(my, oy);
            if (hash(ox, k, 1) >= sb && Math.random() < pr) {
              p.a = -p.a;
              ny = p.y;
            }
          }
        }

        if (nx < -10) nx += w + 20;
        else if (nx > w + 10) nx -= w + 20;
        if (ny < -10) ny += h + 20;
        else if (ny > h + 10) ny -= h + 20;

        const px = p.x;
        const py = p.y;
        p.x = nx;
        p.y = ny;
        if (Math.abs(nx - px) > 50 || Math.abs(ny - py) > 50) continue; // 刚穿越边缘

        const tl = trail * (1 + boost * 0.6);
        const tx = nx - vx * tl;
        const ty = ny - vy * tl;
        if (dark) {
          const rgb = p.hot ? "255,214,170" : "255,140,76";
          ctx.strokeStyle = `rgba(${rgb},${0.06 + free * 0.04})`;
          ctx.lineWidth = p.r * 4.2;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(nx, ny);
          ctx.stroke();
          ctx.strokeStyle = `rgba(${rgb},${0.34 + 0.2 * free})`;
          ctx.lineWidth = p.r;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        } else {
          ctx.strokeStyle = p.hot ? `rgba(181,48,27,${0.55 + 0.2 * free})` : `rgba(28,24,20,${0.32 + 0.22 * free})`;
          ctx.lineWidth = p.r * 0.95;
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(nx, ny);
          ctx.stroke();
        }
      }
      ctx.globalCompositeOperation = "source-over";
    };

    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerleave", onLeave);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="fixed left-0 top-0 z-0 pointer-events-none" />;
}
