import { useEffect, useRef } from "react";

type Moth = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  hr: number; // home radius (fraction of R)
  ha: number; // home angle
  s: number; // size
  k: 0 | 1 | 2; // 0 amber, 1 pale, 2 red
  ph: number; // phase for wander
};

const RINGS = [0.3, 0.46, 0.62, 0.78, 0.94];
const COLORS: [number, number, number][] = [
  [217, 180, 74],
  [233, 227, 215],
  [193, 58, 44],
];
const GRAY: [number, number, number] = [205, 200, 190];

function smoothstep(a: number, b: number, x: number) {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

function mix(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

/**
 * Moth spots drift freely, then periodically gather into a rotating ring pattern
 * that resolves into a slit-pupil eye — the ritual from the text, in miniature.
 * Reports coherence (0..1) so the hero image can lose its colour at the same time.
 */
export default function MothCanvas({ onCoherence }: { onCoherence?: (c: number) => void }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let R = 0;
    let cx = 0;
    let cy = 0;
    let moths: Moth[] = [];
    let raf = 0;
    let visible = true;
    let last = performance.now();
    let t = 0;
    let rot = 0;
    let frame = 0;
    const pointer = { x: -9999, y: -9999, tx: -9999, ty: -9999 };

    const weights = RINGS.map((r) => r);
    const wsum = weights.reduce((a, b) => a + b, 0);
    const pickRing = () => {
      let u = Math.random() * wsum;
      for (let i = 0; i < weights.length; i++) {
        u -= weights[i];
        if (u <= 0) return RINGS[i];
      }
      return RINGS[RINGS.length - 1];
    };

    const build = (reseed: boolean) => {
      const rect = canvas.getBoundingClientRect();
      const nw = Math.max(1, rect.width);
      const nh = Math.max(1, rect.height);
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = nw;
      h = nh;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const mobile = w < 768;
      cx = mobile ? w * 0.5 : w * 0.66;
      cy = mobile ? h * 0.34 : h * 0.47;
      R = Math.min(w, h) * (mobile ? 0.38 : 0.36);
      if (!reseed && moths.length) return;
      const N = mobile ? 170 : 380;
      moths = [];
      for (let i = 0; i < N; i++) {
        const u = Math.random();
        const k: 0 | 1 | 2 = u < 0.68 ? 0 : u < 0.9 ? 1 : 2;
        moths.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 20,
          vy: (Math.random() - 0.5) * 20,
          hr: pickRing() + (Math.random() - 0.5) * 0.05,
          ha: Math.random() * Math.PI * 2,
          s: (mobile ? 0.9 : 1.1) + Math.random() * (mobile ? 1.6 : 2.1),
          k,
          ph: Math.random() * Math.PI * 2,
        });
      }
    };

    const coherenceAt = (time: number) => {
      const cycle = 19;
      const raw = (Math.sin((Math.PI * 2 * time) / cycle - Math.PI / 2) + 1) / 2;
      return smoothstep(0.28, 0.96, raw);
    };

    const drawEye = (c: number) => {
      if (c <= 0.02) return;
      const px = pointer.x < -999 ? 0 : (pointer.x - cx) / Math.max(1, w);
      const py = pointer.y < -999 ? 0 : (pointer.y - cy) / Math.max(1, h);
      const ox = Math.max(-1, Math.min(1, px * 2)) * R * 0.1;
      const oy = Math.max(-1, Math.min(1, py * 2)) * R * 0.07;
      const halfW = R * 0.82;
      const halfH = R * 0.46 * c;

      ctx.save();
      ctx.globalAlpha = c;
      // almond (eyelids)
      ctx.beginPath();
      ctx.moveTo(cx - halfW, cy);
      ctx.quadraticCurveTo(cx, cy - halfH * 2.1, cx + halfW, cy);
      ctx.quadraticCurveTo(cx, cy + halfH * 2.1, cx - halfW, cy);
      ctx.closePath();
      ctx.save();
      ctx.clip();
      // iris
      const g = ctx.createRadialGradient(cx + ox, cy + oy, R * 0.02, cx + ox, cy + oy, R * 0.6);
      g.addColorStop(0, "rgba(241, 214, 126, 0.28)");
      g.addColorStop(0.45, "rgba(217, 180, 74, 0.12)");
      g.addColorStop(1, "rgba(10, 9, 8, 0)");
      ctx.fillStyle = g;
      ctx.fillRect(cx - R, cy - R, R * 2, R * 2);
      // pupil slit
      const prx = R * 0.045 + R * 0.06 * (1 - c);
      const pry = R * 0.42 * c;
      ctx.beginPath();
      ctx.ellipse(cx + ox, cy + oy, prx, pry, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(5, 4, 3, 0.95)";
      ctx.fill();
      ctx.restore();
      // lid line
      ctx.strokeStyle = "rgba(233, 227, 215, 0.14)";
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    };

    const drawMoths = (c: number) => {
      const gray = smoothstep(0.55, 1, c);
      // moths over the text column are drawn dimmer so the title stays legible
      const dimX = w >= 768 ? w * 0.54 : -1;
      for (let k = 0; k < 3; k++) {
        const col = COLORS[k];
        const r = Math.round(mix(col[0], GRAY[0], gray));
        const gg = Math.round(mix(col[1], GRAY[1], gray));
        const b = Math.round(mix(col[2], GRAY[2], gray));
        for (let pass = 0; pass < 2; pass++) {
          const dim = pass === 1;
          const alphaMul = dim ? 0.38 : 1;
          // glow pass (amber only)
          if (k === 0) {
            ctx.beginPath();
            for (const m of moths) {
              if (m.k !== 0 || (m.x < dimX) !== dim) continue;
              ctx.moveTo(m.x + m.s * 3, m.y);
              ctx.arc(m.x, m.y, m.s * 3, 0, Math.PI * 2);
            }
            ctx.fillStyle = `rgba(${r},${gg},${b},${0.07 * alphaMul})`;
            ctx.fill();
          }
          ctx.beginPath();
          for (const m of moths) {
            if (m.k !== k || (m.x < dimX) !== dim) continue;
            ctx.moveTo(m.x + m.s, m.y);
            ctx.arc(m.x, m.y, m.s, 0, Math.PI * 2);
          }
          ctx.fillStyle = `rgba(${r},${gg},${b},${(k === 1 ? 0.72 : 0.86) * alphaMul})`;
          ctx.fill();
        }
      }
    };

    const step = (dt: number) => {
      t += dt;
      const c = coherenceAt(t);
      rot += dt * (0.05 + 0.22 * c);
      // pointer easing
      if (pointer.tx > -999) {
        if (pointer.x < -999) {
          pointer.x = pointer.tx;
          pointer.y = pointer.ty;
        }
        pointer.x += (pointer.tx - pointer.x) * 0.08;
        pointer.y += (pointer.ty - pointer.y) * 0.08;
      }
      const attract = 7 * c * c + 0.3 * c;
      const damp = Math.exp(-dt * (2.2 + 5 * c));
      const noise = 90 * (1 - 0.8 * c);
      const maxV = 220;
      for (const m of moths) {
        const ang = m.ha + rot;
        const tr = m.hr * R;
        const tx = cx + Math.cos(ang) * tr;
        const ty = cy + Math.sin(ang) * tr;
        m.vx += (tx - m.x) * attract * dt;
        m.vy += (ty - m.y) * attract * dt;
        m.vx += (Math.random() - 0.5) * noise * dt + Math.cos(t * 1.1 + m.ph) * 9 * dt;
        m.vy += (Math.random() - 0.5) * noise * dt + Math.sin(t * 0.9 + m.ph) * 9 * dt;
        if (pointer.x > -999) {
          const dx = m.x - pointer.x;
          const dy = m.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          const rad = 110;
          if (d2 < rad * rad && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const f = (1 - d / rad) * 900;
            m.vx += (dx / d) * f * dt;
            m.vy += (dy / d) * f * dt;
          }
        }
        m.vx *= damp;
        m.vy *= damp;
        const sp = Math.hypot(m.vx, m.vy);
        if (sp > maxV) {
          m.vx = (m.vx / sp) * maxV;
          m.vy = (m.vy / sp) * maxV;
        }
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (c < 0.1) {
          if (m.x < -12) m.x = w + 12;
          else if (m.x > w + 12) m.x = -12;
          if (m.y < -12) m.y = h + 12;
          else if (m.y > h + 12) m.y = -12;
        }
      }
      ctx.clearRect(0, 0, w, h);
      drawEye(c);
      drawMoths(c);
      if (onCoherence && frame % 6 === 0) onCoherence(c);
      frame++;
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      if (!visible || document.hidden) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      step(dt);
    };

    build(true);

    if (reduce) {
      // static frame: gathered state
      t = 19 * 0.5;
      const c = coherenceAt(t);
      for (const m of moths) {
        const ang = m.ha + 0.4;
        m.x = cx + Math.cos(ang) * m.hr * R;
        m.y = cy + Math.sin(ang) * m.hr * R;
      }
      ctx.clearRect(0, 0, w, h);
      drawEye(c);
      drawMoths(c);
      onCoherence?.(c);
    } else {
      raf = requestAnimationFrame(loop);
    }

    const io = new IntersectionObserver(
      (entries) => {
        visible = entries.some((e) => e.isIntersecting);
      },
      { threshold: 0 },
    );
    io.observe(canvas);

    let lastW = w;
    let lastH = h;
    const ro = new ResizeObserver(() => {
      const rect = canvas.getBoundingClientRect();
      const big = Math.abs(rect.width - lastW) > 80 || Math.abs(rect.height - lastH) > 160;
      lastW = rect.width;
      lastH = rect.height;
      build(big);
      if (reduce) {
        const c = coherenceAt(t);
        for (const m of moths) {
          const ang = m.ha + 0.4;
          m.x = cx + Math.cos(ang) * m.hr * R;
          m.y = cy + Math.sin(ang) * m.hr * R;
        }
        ctx.clearRect(0, 0, w, h);
        drawEye(c);
        drawMoths(c);
      }
    });
    ro.observe(canvas);

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.tx = e.clientX - rect.left;
      pointer.ty = e.clientY - rect.top;
    };
    const onLeave = () => {
      pointer.tx = -9999;
      pointer.ty = -9999;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerleave", onLeave);
    document.addEventListener("pointerleave", onLeave);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [onCoherence]);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
