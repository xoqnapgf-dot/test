import type { BrushState } from "./types";
import { TAU, deg } from "./geometry";

/**
 * 在 logo 坐标系中绘制毛笔。笔尖位于 (s.x, s.y)，抬笔时在屏幕上向上移动。
 */
export function drawBrush(
  ctx: CanvasRenderingContext2D,
  s: BrushState,
  time: number,
  zoom: number,
) {
  const sc = 0.95 / Math.pow(zoom, 0.5);
  const lift = s.lift;
  const resting = s.resting;
  const axis = resting
    ? deg(-16)
    : deg(-62) +
      (s.painting ? Math.sin(time * 23) * 0.022 : 0) +
      Math.sin(time * 1.7) * 0.012;
  const liftPx = lift * 80 * sc;
  const tipX = s.x - (resting ? 0 : liftPx * 0.18);
  const tipY = s.y - (resting ? 0 : liftPx);

  // 纸面投影
  if (!resting) {
    const shx = s.x + (10 + lift * 46) * sc;
    const shy = s.y + (6 + lift * 30) * sc;
    ctx.save();
    ctx.translate(shx, shy);
    ctx.rotate(axis);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 120 * sc);
    const al = 0.2 * (1 - lift * 0.6);
    g.addColorStop(0, `rgba(30,20,10,${al})`);
    g.addColorStop(1, "rgba(30,20,10,0)");
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.ellipse(70 * sc, 0, (120 + lift * 40) * sc, (9 + lift * 9) * sc, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(tipX, tipY);
  ctx.rotate(axis);
  ctx.scale(sc, sc);

  // 笔毫
  const tipDark = s.mode === "erase" && s.painting ? "#5a544d" : "#0b0a09";
  const hg = ctx.createLinearGradient(0, 0, 54, 0);
  hg.addColorStop(0, tipDark);
  hg.addColorStop(0.55, "#1c1816");
  hg.addColorStop(1, "#3a332d");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(16, -5.5, 54, -9);
  ctx.lineTo(54, 9);
  ctx.quadraticCurveTo(16, 5.5, 0, 0);
  ctx.closePath();
  ctx.fill();
  // 毫上的高光
  ctx.strokeStyle = "rgba(255,255,255,0.12)";
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8, -1.6);
  ctx.quadraticCurveTo(28, -4.5, 52, -6);
  ctx.stroke();

  // 笔斗（牙白）
  ctx.fillStyle = "#e7dfcd";
  ctx.fillRect(54, -9.5, 13, 19);
  ctx.fillStyle = "rgba(120,100,70,0.35)";
  ctx.fillRect(54, -9.5, 2, 19);
  ctx.fillRect(65, -9.5, 2, 19);

  // 竹管
  const bg = ctx.createLinearGradient(0, -7.5, 0, 7.5);
  bg.addColorStop(0, "#e6c994");
  bg.addColorStop(0.35, "#c8a062");
  bg.addColorStop(1, "#6f4f28");
  ctx.fillStyle = bg;
  roundRect(ctx, 67, -7.5, 282, 15, 4);
  ctx.fill();
  // 竹节
  for (const nx of [132, 212, 292]) {
    ctx.fillStyle = "rgba(70,45,20,0.45)";
    ctx.fillRect(nx - 2.5, -8.2, 5, 16.4);
    ctx.fillStyle = "rgba(255,240,210,0.35)";
    ctx.fillRect(nx + 2.5, -8, 1.2, 16);
  }
  // 竹管高光
  ctx.fillStyle = "rgba(255,245,220,0.22)";
  roundRect(ctx, 72, -5.5, 272, 2.2, 1);
  ctx.fill();
  // 笔顶
  ctx.fillStyle = "#3f2c18";
  roundRect(ctx, 347, -7.8, 8, 15.6, 3);
  ctx.fill();
  // 笔穗（红绳）
  ctx.strokeStyle = "#b8321c";
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(354, 0);
  ctx.quadraticCurveTo(366, -2, 370, 8);
  ctx.quadraticCurveTo(360, 14, 356, 4);
  ctx.stroke();

  ctx.restore();
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/** 砚台：端石质感 + 墨池反光 */
export function drawInkStone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  time: number,
) {
  ctx.save();
  // 底部投影
  const sh = ctx.createRadialGradient(x, y + 14, 10, x, y + 14, 120);
  sh.addColorStop(0, "rgba(0,0,0,0.45)");
  sh.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = sh;
  ctx.beginPath();
  ctx.ellipse(x, y + 16, 118, 62, 0, 0, TAU);
  ctx.fill();
  // 石身
  const body = ctx.createLinearGradient(x - 90, y - 50, x + 90, y + 50);
  body.addColorStop(0, "#4a4648");
  body.addColorStop(0.5, "#2d2a2d");
  body.addColorStop(1, "#1a1819");
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(x, y, 96, 54, 0, 0, TAU);
  ctx.fill();
  // 边沿高光
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(x, y - 2, 94, 52, 0, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();
  // 墨池
  ctx.fillStyle = "#070606";
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 70, 36, 0, 0, TAU);
  ctx.fill();
  // 墨面反光（缓慢晃动）
  const gx = x - 18 + Math.sin(time * 0.7) * 4;
  const gy = y - 8 + Math.cos(time * 0.9) * 2;
  const gl = ctx.createRadialGradient(gx, gy, 0, gx, gy, 46);
  gl.addColorStop(0, "rgba(120,130,150,0.35)");
  gl.addColorStop(0.5, "rgba(80,90,110,0.12)");
  gl.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = gl;
  ctx.beginPath();
  ctx.ellipse(x, y + 2, 70, 36, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

/** 印章石（盖印时下落/抬起的那一块） */
export function drawSealStone(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  size: number,
  scale: number,
  alpha: number,
  shadow: number,
) {
  const s = size * 1.06 * scale;
  ctx.save();
  ctx.globalAlpha = alpha * shadow;
  ctx.fillStyle = "rgba(20,12,6,0.35)";
  ctx.beginPath();
  ctx.ellipse(x + 8 * scale, y + 10 * scale, s * 0.62, s * 0.52, 0, 0, TAU);
  ctx.fill();
  ctx.globalAlpha = alpha;
  const g = ctx.createLinearGradient(x - s / 2, y - s / 2, x + s / 2, y + s / 2);
  g.addColorStop(0, "#efe6d4");
  g.addColorStop(0.5, "#cdbfa5");
  g.addColorStop(1, "#8f7f66");
  ctx.fillStyle = g;
  roundRect(ctx, x - s / 2, y - s / 2, s, s, s * 0.08);
  ctx.fill();
  ctx.strokeStyle = "rgba(60,40,20,0.35)";
  ctx.lineWidth = 1.2;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.22)";
  roundRect(ctx, x - s * 0.38, y - s * 0.38, s * 0.76, s * 0.76, s * 0.06);
  ctx.fill();
  // 石纹
  ctx.strokeStyle = "rgba(120,90,60,0.25)";
  ctx.lineWidth = 0.8;
  ctx.beginPath();
  ctx.moveTo(x - s * 0.3, y - s * 0.1);
  ctx.quadraticCurveTo(x, y - s * 0.3, x + s * 0.3, y + s * 0.05);
  ctx.moveTo(x - s * 0.25, y + s * 0.25);
  ctx.quadraticCurveTo(x + s * 0.05, y + s * 0.1, x + s * 0.3, y + s * 0.3);
  ctx.stroke();
  ctx.restore();
}
