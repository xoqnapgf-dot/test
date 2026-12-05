import { useEffect, useRef } from "react";

export default function Dust({
  enabled,
  light,
}: {
  enabled: boolean;
  light: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context || !enabled) return;
    const parent = canvas.parentElement!;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let clock = 0;
    let previous = 0;
    const particles = Array.from(
      { length: innerWidth < 700 ? 30 : 68 },
      (_, i) => ({
        x: ((i * 137.51) % 100) / 100,
        y: ((i * 43.71) % 100) / 100,
        size: 0.35 + ((i * 13.1) % 12) / 12,
        phase: i * 1.37,
      }),
    );
    const resize = () => {
      width = parent.clientWidth;
      height = parent.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
    };
    const draw = (timestamp: number) => {
      frame = requestAnimationFrame(draw);
      if (!visible || document.hidden || timestamp - previous < 32) return;
      clock += Math.min(timestamp - previous || 32, 64) / 1000;
      previous = timestamp;
      context.clearRect(0, 0, width, height);
      for (const p of particles) {
        const alpha = 0.12 + (Math.sin(clock * 0.6 + p.phase) + 1) * 0.19;
        context.fillStyle = light
          ? `rgba(112,78,38,${alpha * 0.65})`
          : `rgba(223,194,141,${alpha})`;
        context.beginPath();
        context.arc(
          p.x * width + Math.sin(clock * 0.11 + p.phase) * 17,
          p.y * height + Math.cos(clock * 0.09 + p.phase) * 12,
          p.size,
          0,
          Math.PI * 2,
        );
        context.fill();
      }
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
    });
    observer.observe(parent);
    const resizer = new ResizeObserver(resize);
    resizer.observe(parent);
    resize();
    frame = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      context.clearRect(0, 0, width, height);
    };
  }, [enabled, light]);

  return <canvas ref={ref} className="hero-dust" aria-hidden="true" />;
}
