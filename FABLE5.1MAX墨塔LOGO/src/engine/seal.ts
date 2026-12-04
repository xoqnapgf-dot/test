import { mulberry32 } from "./rng";
import { TAU } from "./geometry";

export const SEAL_FONT =
  '"STKaiti","KaiTi","Kaiti SC","STSong","Songti SC","SimSun","Noto Serif CJK SC","Noto Serif SC","Source Han Serif SC",serif';

/**
 * 朱文印「墨塔之印」：右上→右下→左上→左下 读序。
 * 带磨损边缘与印泥不匀的质感。
 */
export function makeSeal(size = 320): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d")!;
  const rng = mulberry32(777);
  const m = size * 0.04;
  const r = size * 0.06;

  // 印面：圆角方
  const red = "#b8321c";
  ctx.fillStyle = red;
  ctx.beginPath();
  ctx.moveTo(m + r, m);
  ctx.lineTo(size - m - r, m);
  ctx.quadraticCurveTo(size - m, m, size - m, m + r);
  ctx.lineTo(size - m, size - m - r);
  ctx.quadraticCurveTo(size - m, size - m, size - m - r, size - m);
  ctx.lineTo(m + r, size - m);
  ctx.quadraticCurveTo(m, size - m, m, size - m - r);
  ctx.lineTo(m, m + r);
  ctx.quadraticCurveTo(m, m, m + r, m);
  ctx.closePath();
  ctx.fill();

  // 印泥不匀：中心略浓、边缘略淡
  const g = ctx.createRadialGradient(
    size * 0.5,
    size * 0.5,
    size * 0.1,
    size * 0.5,
    size * 0.5,
    size * 0.7,
  );
  g.addColorStop(0, "rgba(255,120,90,0)");
  g.addColorStop(1, "rgba(120,20,10,0.22)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);

  // 文字（白文留空）
  ctx.globalCompositeOperation = "destination-out";
  const inner = size * 0.08;
  // 细边框留白线
  ctx.lineWidth = size * 0.012;
  ctx.strokeStyle = "#000";
  ctx.strokeRect(inner, inner, size - inner * 2, size - inner * 2);

  const chars: [string, number, number][] = [
    ["墨", 0.735, 0.27],
    ["塔", 0.735, 0.73],
    ["之", 0.265, 0.27],
    ["印", 0.265, 0.73],
  ];
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = `bold ${Math.round(size * 0.36)}px ${SEAL_FONT}`;
  for (const [ch, fx, fy] of chars) {
    ctx.fillText(ch, size * fx, size * fy + size * 0.015);
  }

  // 磨损：边缘与随机小孔
  for (let i = 0; i < 260; i++) {
    const edge = rng() < 0.7;
    let x: number, y: number;
    if (edge) {
      const side = Math.floor(rng() * 4);
      const t = rng() * size;
      const depth = m + rng() * size * 0.05;
      if (side === 0) {
        x = t;
        y = depth;
      } else if (side === 1) {
        x = t;
        y = size - depth;
      } else if (side === 2) {
        x = depth;
        y = t;
      } else {
        x = size - depth;
        y = t;
      }
    } else {
      x = rng() * size;
      y = rng() * size;
    }
    ctx.globalAlpha = edge ? 0.5 + rng() * 0.5 : 0.15 + rng() * 0.35;
    ctx.beginPath();
    ctx.arc(x, y, 0.6 + rng() * (edge ? 4.5 : 2.2), 0, TAU);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  return c;
}
