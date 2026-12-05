import { useEffect, useRef, useState } from "react";

/**
 * 观测悖论演示：左 — 常规光源；右 — 项目（激活态）。
 * 同一个遮挡物，同一位置。左边产生阴影；右边阴影所在的空间自行坍缩为白光。
 */
export default function ShadowDemo() {
  const ref = useRef<HTMLCanvasElement>(null);
  const [hint, setHint] = useState(true);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const occ = { x: 0.55, y: 0.5, tx: 0.55, ty: 0.5 };
    let raf = 0, running = false, w = 0, h = 0, dpr = 1, t0 = performance.now();

    // noise tile for the "burning" grain
    const tile = document.createElement("canvas");
    tile.width = tile.height = 160;
    const tctx = tile.getContext("2d")!;
    const id = tctx.createImageData(160, 160);
    for (let i = 0; i < id.data.length; i += 4) {
      const v = 200 + Math.random() * 55;
      id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      id.data[i + 3] = 255;
    }
    tctx.putImageData(id, 0, 0);

    const resize = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const shadowPoly = (lx: number, ly: number, ox: number, oy: number, r: number) => {
      const dx = ox - lx, dy = oy - ly, d = Math.hypot(dx, dy);
      if (d <= r) return null;
      const a = Math.atan2(dy, dx), b = Math.asin(r / d);
      const far = 4000;
      const p1 = [ox + Math.cos(a + Math.PI / 2) * r, oy + Math.sin(a + Math.PI / 2) * r];
      const p2 = [ox + Math.cos(a - Math.PI / 2) * r, oy + Math.sin(a - Math.PI / 2) * r];
      const e1 = [lx + Math.cos(a + b) * far, ly + Math.sin(a + b) * far];
      const e2 = [lx + Math.cos(a - b) * far, ly + Math.sin(a - b) * far];
      return [p1, e1, e2, p2];
    };

    const draw = () => {
      const time = (performance.now() - t0) / 1000;
      occ.x += (occ.tx - occ.x) * 0.1;
      occ.y += (occ.ty - occ.y) * 0.1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const vertical = w < 560;
      const pw = vertical ? w : w / 2, ph = vertical ? h / 2 : h;
      const r = Math.min(pw, ph) * 0.085;

      for (let panel = 0; panel < 2; panel++) {
        const px0 = vertical ? 0 : panel * pw, py0 = vertical ? panel * ph : 0;
        ctx.save();
        ctx.beginPath();
        ctx.rect(px0, py0, pw, ph);
        ctx.clip();
        const lx = px0 + pw * 0.16, ly = py0 + ph * 0.5;
        const ox = px0 + occ.x * pw, oy = py0 + occ.y * ph;
        const poly = shadowPoly(lx, ly, ox, oy, r);

        if (panel === 0) {
          // --- conventional lamp
          ctx.fillStyle = "#101216";
          ctx.fillRect(px0, py0, pw, ph);
          const g = ctx.createRadialGradient(lx, ly, 0, lx, ly, pw * 1.1);
          g.addColorStop(0, "rgba(255,244,214,0.95)");
          g.addColorStop(0.12, "rgba(255,236,200,0.45)");
          g.addColorStop(0.5, "rgba(255,230,190,0.08)");
          g.addColorStop(1, "rgba(255,230,190,0)");
          ctx.fillStyle = g;
          ctx.fillRect(px0, py0, pw, ph);
          if (poly) {
            ctx.beginPath();
            poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            ctx.fillStyle = "rgba(6,7,9,0.92)";
            ctx.fill();
          }
          // occluder with shading toward the lamp
          const og = ctx.createRadialGradient(ox - (ox - lx) * 0.25 / 4, oy - (oy - ly) * 0.25 / 4, r * 0.1, ox, oy, r);
          og.addColorStop(0, "#c9c4b8");
          og.addColorStop(1, "#2a2b2e");
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fillStyle = og;
          ctx.fill();
          // lamp
          ctx.beginPath();
          ctx.arc(lx, ly, 5, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.fill();
        } else {
          // --- the project: no light is emitted; the dark itself collapses into white
          ctx.fillStyle = "#f7f7f5";
          ctx.fillRect(px0, py0, pw, ph);
          // faint trace of where the "lit" region would be — nothing, uniform
          if (poly) {
            ctx.save();
            ctx.beginPath();
            poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            ctx.clip();
            // the shadow is being consumed: boiling grain, brighter than the room
            ctx.fillStyle = "#ffffff";
            ctx.fillRect(px0, py0, pw, ph);
            const pat = ctx.createPattern(tile, "repeat")!;
            ctx.save();
            ctx.translate(Math.sin(time * 7) * 40 + time * 60, Math.cos(time * 5) * 40);
            ctx.globalAlpha = 0.22;
            ctx.fillStyle = pat;
            ctx.fillRect(-4000, -4000, 8000, 8000);
            ctx.restore();
            ctx.restore();
            // rim where darkness is burning
            ctx.beginPath();
            poly.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
            ctx.closePath();
            ctx.strokeStyle = `rgba(190,205,255,${0.35 + 0.25 * Math.sin(time * 6)})`;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
          // occluder: visible, but flat — no shading, nothing to hide behind
          ctx.beginPath();
          ctx.arc(ox, oy, r, 0, Math.PI * 2);
          ctx.fillStyle = "#9a9a96";
          ctx.fill();
          ctx.strokeStyle = "#5a5a57";
          ctx.lineWidth = 1;
          ctx.stroke();
          // the feather = singularity, cannot be looked at
          const sg = ctx.createRadialGradient(lx, ly, 0, lx, ly, 26);
          sg.addColorStop(0, "rgba(255,255,255,1)");
          sg.addColorStop(0.45, "rgba(255,255,255,0.9)");
          sg.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = sg;
          ctx.fillRect(lx - 30, ly - 30, 60, 60);
          ctx.beginPath();
          ctx.arc(lx, ly, 4 + Math.sin(time * 11) * 0.6, 0, Math.PI * 2);
          ctx.fillStyle = "#fff";
          ctx.shadowColor = "#fff";
          ctx.shadowBlur = 18;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
        ctx.restore();
      }
      // divider
      ctx.fillStyle = "rgba(255,255,255,.18)";
      if (vertical) ctx.fillRect(0, h / 2 - 0.5, w, 1);
      else ctx.fillRect(w / 2 - 0.5, 0, 1, h);
      raf = requestAnimationFrame(draw);
    };

    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting && !running) {
        running = true;
        t0 = performance.now() - 1;
        raf = requestAnimationFrame(draw);
      } else if (!e.isIntersecting && running) {
        running = false;
        cancelAnimationFrame(raf);
      }
    });
    io.observe(canvas);

    const move = (e: PointerEvent) => {
      const rct = canvas.getBoundingClientRect();
      const vertical = rct.width < 560;
      let x = (e.clientX - rct.left) / rct.width, y = (e.clientY - rct.top) / rct.height;
      if (vertical) y = (y % 0.5) * 2; else x = (x % 0.5) * 2;
      occ.tx = Math.max(0.3, Math.min(0.92, x));
      occ.ty = Math.max(0.12, Math.min(0.88, y));
      setHint(false);
    };
    canvas.addEventListener("pointermove", move);
    canvas.addEventListener("pointerdown", move);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointermove", move);
      canvas.removeEventListener("pointerdown", move);
    };
  }, []);

  return (
    <div className="relative folder corner p-2">
      <canvas ref={ref} className="w-full h-[460px] sm:h-[320px] md:h-[380px] block cursor-crosshair touch-none" aria-label="观测悖论对照演示" />
      <div className="absolute top-4 left-4 mono text-[10px] tracking-[.2em] text-ink-dim pointer-events-none">A · 常规光源</div>
      <div className="absolute mono text-[10px] tracking-[.2em] text-black/60 pointer-events-none sm:top-4 sm:left-[calc(50%+16px)] top-[calc(50%+16px)] left-4">B · 项目（激活态）</div>
      <div className={`absolute bottom-4 left-1/2 -translate-x-1/2 mono text-[10px] tracking-[.2em] px-3 py-1.5 bg-black/70 text-white transition-opacity duration-700 pointer-events-none ${hint ? "opacity-100" : "opacity-0"}`}>
        移动指针 — 移动遮挡物
      </div>
    </div>
  );
}
