import { useEffect, useRef } from "react";

type Dust = {
  x: number;
  y: number;
  z: number;
  r: number;
  vx: number;
  vy: number;
  hue: "gold" | "jade" | "white";
  alpha: number;
  phase: number;
};

export function AmbientBackdrop() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let dust: Dust[] = [];
    let raf = 0;
    let last = 0;
    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    let scrollY = 0;

    const build = () => {
      const rect = {
        width: window.innerWidth,
        height: window.innerHeight,
      };
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = reduced ? 30 : width < 700 ? 34 : width < 1200 ? 54 : 76;
      dust = Array.from({ length: count }, (_, i) => {
        const depth = 0.25 + Math.random() * 0.85;
        return {
          x: Math.random() * width,
          y: Math.random() * height,
          z: depth,
          r: (0.4 + Math.random() * 1.7) * depth,
          vx: (Math.random() - 0.5) * 0.075 * depth,
          vy: (-0.03 - Math.random() * 0.075) * depth,
          hue: i % 9 === 0 ? "jade" : i % 7 === 0 ? "white" : "gold",
          alpha: 0.1 + Math.random() * 0.44 * depth,
          phase: Math.random() * Math.PI * 2,
        };
      });
    };

    const draw = (time: number) => {
      if (!reduced && time - last < 32) {
        raf = requestAnimationFrame(draw);
        return;
      }
      last = time;
      pointer.x += (pointer.tx - pointer.x) * 0.035;
      pointer.y += (pointer.ty - pointer.y) * 0.035;
      ctx.clearRect(0, 0, width, height);

      // a very quiet vertical aurora
      const g = ctx.createLinearGradient(0, 0, width, height);
      g.addColorStop(0, "rgba(37,77,66,0.045)");
      g.addColorStop(0.48, "rgba(9,22,18,0)");
      g.addColorStop(1, "rgba(89,71,38,0.038)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, height);

      for (const p of dust) {
        if (!reduced) {
          p.x += p.vx;
          p.y += p.vy;
          p.phase += 0.005;
        }
        if (p.y < -20) {
          p.y = height + 20;
          p.x = Math.random() * width;
        }
        if (p.x < -20) p.x = width + 20;
        if (p.x > width + 20) p.x = -20;

        const sx = p.x + pointer.x * (10 + p.z * 26);
        const sy = p.y + pointer.y * (8 + p.z * 18) - (scrollY * 0.015 * p.z) % (height + 40);
        const twinkle = 0.72 + Math.sin(p.phase * 2) * 0.28;
        const color =
          p.hue === "jade"
            ? "153, 205, 189"
            : p.hue === "white"
              ? "225, 231, 218"
              : "213, 184, 130";
        const alpha = Math.max(0, p.alpha * twinkle);
        if (p.r > 1.3) {
          const halo = ctx.createRadialGradient(sx, sy, 0, sx, sy, p.r * 5.4);
          halo.addColorStop(0, `rgba(${color}, ${alpha * 0.36})`);
          halo.addColorStop(1, `rgba(${color}, 0)`);
          ctx.fillStyle = halo;
          ctx.beginPath();
          ctx.arc(sx, sy, p.r * 5.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${color}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, p.r, 0, Math.PI * 2);
        ctx.fill();
      }

      raf = requestAnimationFrame(draw);
    };

    const onPointer = (event: PointerEvent) => {
      pointer.tx = (event.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.ty = (event.clientY / Math.max(height, 1) - 0.5) * 2;
    };
    const onScroll = () => {
      scrollY = window.scrollY;
    };

    build();
    raf = requestAnimationFrame(draw);
    window.addEventListener("resize", build);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", build);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 0,
        pointerEvents: "none",
        background:
          "radial-gradient(ellipse at 70% 0%, #0a1713 0%, #040807 46%, #030605 100%)",
      }}
    >
      <canvas ref={canvasRef} style={{ display: "block", width: "100%", height: "100%" }} />
    </div>
  );
}

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    let raf = 0;
    const update = () => {
      const bar = barRef.current;
      if (!bar) return;
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = total > 0 ? Math.min(1, Math.max(0, window.scrollY / total)) : 0;
      bar.style.width = `${ratio * 100}%`;
    };
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return <div ref={barRef} className="scroll-progress" aria-hidden="true" />;
}
