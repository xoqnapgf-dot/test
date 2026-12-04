import { useEffect, useMemo, useRef } from "react";

/** 实时生成的胶片颗粒（低分辨率噪声放大，约 24fps 以模拟胶片） */
export function FilmGrain({ opacity = 0.14, fps = 24 }: { opacity?: number; fps?: number }) {
  const ref = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cv = ref.current;
    if (!cv) return;
    const ctx = cv.getContext("2d", { alpha: true });
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    const resize = () => {
      w = cv.width = Math.ceil(window.innerWidth / 3);
      h = cv.height = Math.ceil(window.innerHeight / 3);
    };
    resize();
    window.addEventListener("resize", resize);

    let raf = 0;
    let last = 0;
    const draw = (t: number) => {
      raf = requestAnimationFrame(draw);
      if (t - last < 1000 / fps) return;
      last = t;
      const img = ctx.createImageData(w, h);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        d[i] = d[i + 1] = d[i + 2] = v;
        d[i + 3] = 26 + ((Math.random() * 46) | 0);
      }
      ctx.putImageData(img, 0, 0);
    };
    if (!reduce) raf = requestAnimationFrame(draw);
    else {
      const img = ctx.createImageData(w, h);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = (Math.random() * 255) | 0;
        img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
        img.data[i + 3] = 22;
      }
      ctx.putImageData(img, 0, 0);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
  }, [fps]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[70] h-full w-full mix-blend-overlay"
      style={{ opacity, imageRendering: "pixelated" }}
    />
  );
}

/** CRT / 监控录像质感 */
export function CRTOverlay({ intensity = 1 }: { intensity?: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[60]" style={{ opacity: intensity }}>
      <div className="scanlines absolute inset-0 opacity-[0.55]" />
      <div className="vignette absolute inset-0" />
      <div
        className="absolute inset-x-0 h-[22vh] opacity-[0.045]"
        style={{
          background: "linear-gradient(to bottom, transparent, #fff, transparent)",
          animation: "scanDrift 7s linear infinite",
        }}
      />
      <div
        className="absolute inset-0 opacity-[0.16]"
        style={{
          background:
            "radial-gradient(circle at 50% 50%, rgba(120,160,255,0.06), transparent 55%), radial-gradient(circle at 20% 80%, rgba(255,120,80,0.05), transparent 50%)",
        }}
      />
    </div>
  );
}

/** 悬浮尘埃 */
export function DustField({ count = 28, className = "" }: { count?: number; className?: string }) {
  const motes = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => ({
        i,
        left: Math.random() * 100,
        top: 40 + Math.random() * 70,
        size: 1 + Math.random() * 2.6,
        dur: 12 + Math.random() * 20,
        delay: -Math.random() * 30,
        dx: `${(Math.random() - 0.5) * 90}px`,
      })),
    [count],
  );
  return (
    <div aria-hidden className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}>
      {motes.map((m) => (
        <span
          key={m.i}
          className="absolute rounded-full bg-amber-100"
          style={{
            left: `${m.left}%`,
            top: `${m.top}%`,
            width: m.size,
            height: m.size,
            opacity: 0,
            filter: "blur(0.4px)",
            ["--dx" as string]: m.dx,
            animation: `dust ${m.dur}s linear ${m.delay}s infinite`,
          }}
        />
      ))}
    </div>
  );
}

/** 顶部滚动进度 / 档案读取条 */
export function ProgressRail({ p }: { p: number }) {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[80] h-[3px] bg-black/60">
      <div
        className="h-full bg-gradient-to-r from-blood via-blood-bright to-amber-term transition-[width] duration-150"
        style={{ width: `${p * 100}%`, boxShadow: "0 0 12px rgba(214,58,34,0.7)" }}
      />
    </div>
  );
}
