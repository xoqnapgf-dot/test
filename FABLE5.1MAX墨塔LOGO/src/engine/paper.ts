import { mulberry32 } from "./rng";
import { TAU } from "./geometry";

/** 生成宣纸：米白底色 + 细颗粒 + 纤维 + 低频斑驳 + 轻微暗角 */
export function makePaper(size: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const rng = mulberry32(2024);

  ctx.fillStyle = "#f3eee3";
  ctx.fillRect(0, 0, size, size);

  // 细颗粒
  const img = ctx.getImageData(0, 0, size, size);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rng() - 0.5) * 14;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n * 0.95));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n * 0.85));
  }
  ctx.putImageData(img, 0, 0);

  // 低频斑驳
  for (let i = 0; i < 70; i++) {
    const x = rng() * size,
      y = rng() * size,
      r = size * (0.06 + rng() * 0.18);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    const warm = rng() > 0.5;
    g.addColorStop(0, warm ? "rgba(214,196,164,0.10)" : "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // 纤维
  ctx.lineCap = "round";
  for (let i = 0; i < 900; i++) {
    const x = rng() * size,
      y = rng() * size;
    const len = 10 + rng() * 70;
    const a = rng() * TAU;
    const curl = (rng() - 0.5) * 1.2;
    ctx.strokeStyle =
      rng() > 0.4 ? `rgba(255,255,255,${0.18 + rng() * 0.3})` : `rgba(170,150,120,${0.06 + rng() * 0.1})`;
    ctx.lineWidth = 0.6 + rng() * 1.2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(
      x + (Math.cos(a + curl) * len) / 2,
      y + (Math.sin(a + curl) * len) / 2,
      x + Math.cos(a) * len,
      y + Math.sin(a) * len,
    );
    ctx.stroke();
  }

  // 暗角
  const v = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.35,
    size / 2,
    size / 2,
    size * 0.78,
  );
  v.addColorStop(0, "rgba(90,70,40,0)");
  v.addColorStop(1, "rgba(90,70,40,0.13)");
  ctx.fillStyle = v;
  ctx.fillRect(0, 0, size, size);

  return c;
}
