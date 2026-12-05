import { useEffect, useRef } from "react";

// An endless zoom through nested boxes: every box contains the next, and the
// outermost is always only the inside of another. Pure Canvas 2D, theme aware.
export default function NestedBoxes({
  animated,
  light,
}: {
  animated: boolean;
  light: boolean;
}) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const parent = canvas.parentElement!;
    let width = 0;
    let height = 0;
    let frame = 0;
    let visible = true;
    let zoom = 0;
    let previous = 0;
    const layers = 11;
    const ratioStep = 0.78;
    const resize = () => {
      width = parent.clientWidth;
      height = parent.clientHeight;
      const ratio = Math.min(devicePixelRatio || 1, 2);
      canvas.width = width * ratio;
      canvas.height = height * ratio;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw(previous, true);
    };
    const draw = (timestamp: number, force = false) => {
      if (!force) frame = requestAnimationFrame(draw);
      if (!force && (!visible || document.hidden)) return;
      const delta = Math.min(timestamp - previous || 16, 50);
      previous = timestamp;
      if (animated && !force) zoom = (zoom + delta * 0.000055) % 1;
      context.clearRect(0, 0, width, height);
      const cx = width / 2;
      const cy = height / 2;
      const base = Math.min(width, height) * 0.92;
      const scale = Math.pow(1 / ratioStep, zoom);
      for (let i = layers; i >= 0; i--) {
        const size = base * Math.pow(ratioStep, i) * scale;
        if (size > base * 1.4) continue;
        const depth = i - zoom;
        const fade = Math.min(1, Math.max(0, 1 - Math.abs(depth - 4) / 7));
        const edge = Math.min(1, (base * 1.4 - size) / (base * 0.4));
        const alpha = fade * edge * (light ? 0.55 : 0.75);
        const tilt = (depth * 0.085 + zoom * 0.25) * 0.5;
        context.save();
        context.translate(cx, cy);
        context.rotate(Math.sin(tilt) * 0.09);
        context.strokeStyle = light
          ? `rgba(118, 84, 46, ${alpha})`
          : `rgba(214, 186, 138, ${alpha})`;
        context.lineWidth = i === 0 ? 1.4 : 0.8;
        const h = size / 2;
        // Front face
        context.strokeRect(-h, -h, size, size);
        // Receding face suggesting a cube
        const o = size * 0.16;
        context.beginPath();
        context.moveTo(-h, -h);
        context.lineTo(-h + o, -h - o);
        context.lineTo(h + o, -h - o);
        context.lineTo(h, -h);
        context.moveTo(h + o, -h - o);
        context.lineTo(h + o, h - o);
        context.lineTo(h, h);
        context.stroke();
        // Corner marks
        context.fillStyle = context.strokeStyle;
        for (const [x, y] of [
          [-h, -h],
          [h, -h],
          [h, h],
          [-h, h],
        ]) {
          context.beginPath();
          context.arc(x, y, 1.4, 0, Math.PI * 2);
          context.fill();
        }
        context.restore();
      }
      // Centre light
      const glow = context.createRadialGradient(cx, cy, 0, cx, cy, base * 0.12);
      glow.addColorStop(
        0,
        light ? "rgba(255,240,215,0.9)" : "rgba(255,236,200,0.85)",
      );
      glow.addColorStop(1, "rgba(255,236,200,0)");
      context.fillStyle = glow;
      context.fillRect(
        cx - base * 0.12,
        cy - base * 0.12,
        base * 0.24,
        base * 0.24,
      );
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
    };
  }, [animated, light]);

  return <canvas ref={ref} className="nested-boxes" aria-hidden="true" />;
}
