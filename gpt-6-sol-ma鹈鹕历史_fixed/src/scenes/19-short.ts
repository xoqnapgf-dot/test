import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, rect, road } from '../kit/draw';
import { clamp } from '../beat/timeline';

function heart(ctx: Ctx, x: number, y: number) {
  ctx.beginPath(); ctx.moveTo(x, y + 19);
  ctx.bezierCurveTo(x - 50, y - 10, x - 23, y - 37, x, y - 17);
  ctx.bezierCurveTo(x + 23, y - 37, x + 50, y - 10, x, y + 19);
  ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#0c0d10');
  const x0 = 219; const w = 562;
  ctx.save(); ctx.beginPath(); ctx.rect(x0, 0, w, 1000); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, 1000);
  g.addColorStop(0, '#758b98'); g.addColorStop(0.52, '#d1a9a0'); g.addColorStop(1, '#8a826a');
  rect(ctx, x0, 0, w, 1000, g as unknown as string);
  ellipse(ctx, 505, 343, 166, 166, 'rgba(254,229,187,.5)');
  for (let i = 0; i < 9; i++) {
    const x = x0 + i * 77 - ((global * 28) % 77);
    rect(ctx, x, 514 - (i % 3) * 41, 54, 210, '#6d7c7c');
    rect(ctx, x + 14, 492 - (i % 3) * 41, 32, 37, '#778a89');
  }
  road(ctx, global, 'screen');
  drawRider(ctx, global, { mode: 'short', x: 485, scale: 0.87 });
  rect(ctx, x0, 0, w, 105, 'rgba(13,21,26,.19)');
  ctx.textAlign = 'center'; ctx.fillStyle = '#ffffff';
  ctx.font = '600 24px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('关注   ·   推荐', 500, 67);
  heart(ctx, 737, 535);
  ctx.beginPath(); ctx.roundRect(715, 590, 40, 31, 11); ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
  line(ctx, [731, 619, 723, 631], '#ffffff', 3);
  line(ctx, [730, 677, 740, 667, 751, 678, 741, 687], '#ffffff', 3);
  for (let i = 0; i < 3; i++) {
    const rise = (t * 35 + i * 68) % 190;
    ctx.globalAlpha = 0.7 * (1 - rise / 220);
    ctx.font = '17px "Noto Sans SC Variable", sans-serif';
    ctx.fillText(['这次真的有车', '求画师教程', '它骑得比我稳'][i], 336 + (i % 2) * 114, 424 - rise);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left'; ctx.font = '20px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('鹈鹕本人  ·  未回应', 246, 870);
  ctx.font = '17px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('#鹈鹕骑行艺术通史', 246, 904);
  rect(ctx, 237, 955, 525, 5, 'rgba(255,255,255,.42)');
  rect(ctx, 237, 955, 525 * clamp(t / 6), 5, '#ffffff');
  ctx.restore();
  line(ctx, [x0, 0, x0, 1000], '#404146', 2);
  line(ctx, [x0 + w, 0, x0 + w, 1000], '#404146', 2);
  ctx.fillStyle = '#54565c'; ctx.font = '21px monospace';
  ctx.fillText('09:16', 975, 927);
}