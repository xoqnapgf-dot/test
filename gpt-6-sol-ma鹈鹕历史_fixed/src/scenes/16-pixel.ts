import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, rect, road, star } from '../kit/draw';
import { clamp, smooth } from '../beat/timeline';

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#7186b2');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 575, '#7188af');
  rect(ctx, LEFT, 490, RIGHT - LEFT, 270, '#4c628c');
  for (let i = 0; i < 13; i++) {
    const x = LEFT + i * 161 - (global * 11) % 161;
    rect(ctx, x, 436, 70, 27, '#94a7bd');
    rect(ctx, x + 13, 422, 42, 19, '#94a7bd');
    rect(ctx, x - 42, 617, 108, 116, '#455881');
    rect(ctx, x - 25, 599, 76, 26, '#526b85');
  }
  for (let x = LEFT; x < RIGHT; x += 50) {
    const h = 24 + (Math.floor(x / 50) % 3) * 15;
    rect(ctx, x, 594 - h, 37, h, '#5c7196');
  }
  rect(ctx, LEFT, 740, RIGHT - LEFT, 260, '#2e2e53');
  for (let x = LEFT; x < RIGHT; x += 63) {
    rect(ctx, x, 737, 57, 19, '#c9856b');
    rect(ctx, x + 7, 775, 48, 7, '#49405d');
    rect(ctx, x + 16, 837, 16, 15, '#454665');
  }
  const gap = 1180 - t * 247;
  road(ctx, global, 'pixel');
  rect(ctx, gap - 84, 689, 169, 299, '#242844');
  rect(ctx, gap - 94, 695, 10, 27, '#efa874');
  rect(ctx, gap + 84, 695, 10, 27, '#efa874');
  const jump = t >= 2 && t <= 3.75 ? Math.sin(Math.PI * clamp((t - 2) / 1.75)) * 131 : 0;
  drawRider(ctx, global, { mode: 'pixel', jump });
  if (t < 3.6) {
    const cy = 504 - 12 * Math.sin(t * 4);
    ellipse(ctx, 706, cy, 19, 25, '#f7d479', '#775471', 5);
    line(ctx, [706, cy - 13, 706, cy + 13], '#ffeda1', 4);
  } else {
    for (let i = 0; i < 7; i++) star(ctx, 685 + i * 9, 511 + Math.sin(i * 2) * 31, 2, '#f8d87a');
  }
  if (t >= 3.7) {
    ctx.save(); ctx.globalAlpha = smooth((t - 3.7) / 0.13) * (1 - smooth((t - 5) / 0.38));
    ctx.fillStyle = '#fbf1a7'; ctx.font = 'bold 72px monospace';
    ctx.shadowColor = '#e0799a'; ctx.shadowBlur = 1;
    ctx.fillText('1UP', 592, 280 - Math.sin((t - 3.7) * 5) * 13);
    ctx.restore();
  }
  ctx.fillStyle = '#fbf1bc'; ctx.font = 'bold 23px monospace';
  ctx.fillText('SCORE  001280', 825, 104);
  ctx.fillText('LIFE  03', 825, 136);
}