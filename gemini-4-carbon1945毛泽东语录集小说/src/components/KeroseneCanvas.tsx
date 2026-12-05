import React, { useEffect, useRef } from "react";

/**
 * Procedural kerosene-lamp warm flicker & floating cave-dust motes.
 * Pauses automatically when scrolled out of viewport or under prefers-reduced-motion.
 */
export const KeroseneCanvas: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    let isVisible = true;
    let width = 0;
    let height = 0;

    interface Mote {
      x: number;
      y: number;
      r: number;
      vx: number;
      vy: number;
      alpha: number;
      phase: number;
      warm: boolean;
    }

    const motes: Mote[] = [];
    const MOTE_COUNT = 38;

    const initSize = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, Math.floor(rect.width));
      height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (motes.length === 0) {
        for (let i = 0; i < MOTE_COUNT; i++) {
          const warm = i < 28;
          motes.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: warm ? 0.8 + Math.random() * 1.8 : 0.7 + Math.random() * 1.2,
            vx: (Math.random() - 0.45) * 0.18,
            vy: -0.12 - Math.random() * 0.25,
            alpha: 0.14 + Math.random() * 0.36,
            phase: Math.random() * Math.PI * 2,
            warm,
          });
        }
      }
    };

    initSize();

    const observer =
      typeof IntersectionObserver !== "undefined"
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer) observer.observe(canvas);

    const onResize = () => initSize();
    window.addEventListener("resize", onResize, { passive: true });

    let t = 0;
    const render = () => {
      rafId = window.requestAnimationFrame(render);
      if (!isVisible) return;

      t += 0.016;
      ctx.clearRect(0, 0, width, height);

      // Gentle kerosene flame breathing glow around lamp position (~30% x, 42% y)
      const flicker =
        0.5 +
        0.25 * Math.sin(t * 2.1) +
        0.15 * Math.sin(t * 5.3 + 1.2) +
        0.1 * Math.cos(t * 8.7);
      const lampX = width * 0.3;
      const lampY = height * 0.42;
      const radius = Math.max(width, height) * 0.42;

      const grad = ctx.createRadialGradient(lampX, lampY, 6, lampX, lampY, radius);
      grad.addColorStop(0, `rgba(255, 192, 98, ${0.11 + flicker * 0.06})`);
      grad.addColorStop(0.45, `rgba(218, 134, 52, ${0.04 + flicker * 0.025})`);
      grad.addColorStop(1, "rgba(0, 0, 0, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Floating warm dust motes & cool moonlight flecks
      for (const m of motes) {
        m.x += m.vx + Math.sin(t * 0.7 + m.phase) * 0.08;
        m.y += m.vy;
        if (m.y < -8) {
          m.y = height + 8;
          m.x = Math.random() * width;
        }
        if (m.x < -8) m.x = width + 8;
        if (m.x > width + 8) m.x = -8;

        const twinkle = 0.55 + 0.45 * Math.sin(t * 1.6 + m.phase);
        const a = m.alpha * twinkle;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fillStyle = m.warm
          ? `rgba(255, 214, 146, ${a})`
          : `rgba(205, 224, 245, ${a * 0.75})`;
        ctx.fill();
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
      if (observer) observer.disconnect();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};
