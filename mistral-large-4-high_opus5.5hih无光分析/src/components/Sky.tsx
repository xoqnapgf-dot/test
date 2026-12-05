import { useEffect, useRef } from "react";

/**
 * Hero canvas: drifting "血灵" motes over the grey-day sky.
 * Pauses when off-screen / tab hidden; static single frame under reduced motion.
 */
export default function Sky() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let running = false;
    let w = 0;
    let h = 0;
    let dpr = 1;
    let motes: { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number; red: boolean }[] = [];
    let t = 0;

    const resize = () => {
      const rect = canvas.parentElement!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.min(150, Math.max(50, Math.floor((w * h) / 16000)));
      motes = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        r: 0.5 + Math.random() * 1.6,
        vy: 5 + Math.random() * 13, // px per second, drifting up
        sway: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
        a: 0.12 + Math.random() * 0.38,
        red: Math.random() < 0.09,
      }));
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const scroll = Math.min(window.scrollY, h);
      for (const m of motes) {
        const y = (m.y - t * m.vy + h) % h;
        const x = (m.x + Math.sin(t * 0.35 + m.phase) * m.sway + w) % w;
        const tw = 0.75 + 0.25 * Math.sin(t * 1.4 + m.phase * 3);
        ctx.beginPath();
        ctx.arc(x, y + scroll * 0.06, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.red
          ? `rgba(181, 68, 47, ${m.a * tw})`
          : `rgba(226, 220, 205, ${m.a * tw})`;
        ctx.fill();
      }
      // a few large soft bokeh motes
      for (let i = 0; i < 5; i++) {
        const bx = (Math.sin(t * 0.05 + i * 2.1) * 0.5 + 0.5) * w;
        const by = ((i * 0.23 + t * 0.008) % 1) * h;
        const g = ctx.createRadialGradient(bx, by, 0, bx, by, 60 + i * 14);
        g.addColorStop(0, "rgba(210, 203, 188, 0.05)");
        g.addColorStop(1, "rgba(210, 203, 188, 0)");
        ctx.fillStyle = g;
        ctx.fillRect(bx - 120, by - 120, 240, 240);
      }
    };

    const loop = () => {
      t += 1 / 60;
      draw();
      if (running) raf = requestAnimationFrame(loop);
    };

    resize();
    draw();
    if (!reduced) {
      const io = new IntersectionObserver(
        (entries) => {
          const visible = entries[0]?.isIntersecting ?? false;
          if (visible && !running && !document.hidden) {
            running = true;
            raf = requestAnimationFrame(loop);
          } else if (!visible && running) {
            running = false;
            cancelAnimationFrame(raf);
          }
        },
        { threshold: 0.02 },
      );
      io.observe(canvas);
      document.addEventListener("visibilitychange", () => {
        if (document.hidden && running) {
          running = false;
          cancelAnimationFrame(raf);
        } else if (!document.hidden && !running) {
          const r = canvas.getBoundingClientRect();
          if (r.bottom > 0 && r.top < window.innerHeight) {
            running = true;
            raf = requestAnimationFrame(loop);
          }
        }
      });
      window.addEventListener("resize", () => {
        resize();
        if (!running) draw();
      });
      return () => {
        running = false;
        cancelAnimationFrame(raf);
        io.disconnect();
        window.removeEventListener("resize", resize);
      };
    }
    window.addEventListener("resize", resize);
    return () => window.removeEventListener("resize", resize);
  }, []);

  return <canvas ref={ref} className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden />;
}
