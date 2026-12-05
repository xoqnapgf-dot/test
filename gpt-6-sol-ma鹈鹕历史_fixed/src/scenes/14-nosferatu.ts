import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, grain, line, polygon, rect, road, vignette } from '../kit/draw';
import { smooth } from '../beat/timeline';

export function renderAt(ctx: Ctx, t: number, global: number) {
  const flicker = 0.05 * Math.sin(Math.floor(global * 16) * 7.23);
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, flicker > 0 ? '#bbb5a6' : '#aaa598');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 135, '#373b38');
  rect(ctx, LEFT, 175, 150, 825, '#686b62');
  rect(ctx, 1190, 175, 250, 825, '#6c6d62');
  polygon(ctx, [-170, 734, 284, 570, 478, 572, 208, 799], '#77786d');
  for (let i = 0; i < 10; i++) {
    const x = -250 + i * 142;
    const y = 791 - i * 34;
    polygon(ctx, [x, y, x + 189, y - 45, x + 189, y - 12, x, y + 40], i % 2 ? '#5d615d' : '#646861');
    line(ctx, [x, y, x + 189, y - 45], '#262c2a', 4, 0.52);
  }
  rect(ctx, 813, 226, 11, 515, '#373e3c');
  rect(ctx, 820, 224, 276, 16, '#363c3b');
  polygon(ctx, [LEFT, 620, 120, 475, 422, 673, 311, 940, LEFT, 937], 'rgba(18,22,20,.31)');
  for (let i = 0; i < 20; i++) {
    const x = LEFT + i * 101;
    line(ctx, [x, 0, x + 3, 1000], '#e4ddc7', 0.8, i % 5 === 0 ? 0.1 : 0.025);
  }
  grain(ctx, 1409 + Math.floor(global * 14), 'rgba(30,31,29,.26)', 500);
  road(ctx, global, 'stone');
  ctx.save();
  // A cycling shadow is projected on the stairwell wall, never a photographed bird.
  ctx.transform(1, -0.08 - 0.05 * smooth(t / 5), -0.11, 0.98, 40, 38);
  drawRider(ctx, global, { mode: 'shadow', scale: 1.13 });
  ctx.restore();
  if (t > 5.5) {
    ctx.save(); ctx.globalAlpha = smooth((t - 5.5) / 0.48) * 0.65;
    ctx.shadowColor = '#67ffae'; ctx.shadowBlur = 25;
    line(ctx, [386, 365, 478, 328, 568, 373, 640, 424], '#6bffab', 3);
    ctx.restore();
  }
  ellipse(ctx, 217, 862, 38, 12, 'rgba(23,27,25,.42)');
  vignette(ctx, 0.49);
}