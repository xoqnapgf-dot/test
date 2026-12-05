import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, polygon, rect, road, star } from '../kit/draw';

function swirl(ctx: Ctx, x: number, y: number, r: number, time: number) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(time * 0.075);
  for (let ring = 0; ring < 12; ring++) {
    const radius = 23 + ring * 10;
    const arcStart = (ring * 1.8) % 6.28;
    for (let segment = 0; segment < 11; segment++) {
      const a = arcStart + segment * 0.54;
      const rr = radius * r;
      line(ctx, [Math.cos(a) * rr, Math.sin(a) * rr * 0.65, Math.cos(a + 0.38) * rr, Math.sin(a + 0.38) * rr * 0.65],
        (segment + ring) % 4 === 0 ? '#edcd78' : ring % 3 === 0 ? '#6386a5' : '#34648c', 3.5 + (ring % 3) * 1.3, 0.6);
    }
  }
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#142d4b');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 638, '#173b66');
  for (let i = 0; i < 103; i++) {
    const x = LEFT + ((i * 167) % (RIGHT - LEFT));
    const y = 39 + ((i * 71) % 512);
    const tilt = Math.sin(x * 0.008 + t * 0.4) * 18;
    line(ctx, [x, y, x + 12 + tilt, y - 7], i % 4 ? '#376792' : '#9db6b1', 2.2 + (i % 4), 0.37);
  }
  swirl(ctx, -94, 253, 1.5, t);
  swirl(ctx, 490, 204, 1.85, t + 7);
  swirl(ctx, 1030, 313, 1.17, t + 4);
  for (const [x, y, r] of [[-152, 269, 13], [270, 98, 14], [593, 315, 17], [1111, 146, 19], [1230, 418, 10]]) {
    ctx.save(); ctx.shadowColor = '#d8b55b'; ctx.shadowBlur = 24;
    ellipse(ctx, x, y, r * 2.2, r * 2.2, 'rgba(234,207,117,.25)');
    star(ctx, x, y, r, '#f5dc8b', 14); ctx.restore();
  }
  polygon(ctx, [LEFT, 675, -303, 592, -207, 634, -12, 546, 121, 597, 278, 572, 479, 638, 696, 558, 876, 602, 1038, 533, 1214, 641, RIGHT, 585, RIGHT, 745], '#273d62');
  for (let i = 0; i < 20; i++) {
    const x = LEFT + i * 103;
    polygon(ctx, [x, 700, x + 40, 650 - (i % 3) * 12, x + 93, 699], '#274564', '#1e3150', 2);
    rect(ctx, x + 28, 690, 9, 14, '#f5d087');
    if (i % 5 === 0) polygon(ctx, [x + 40, 655, x + 45, 608, x + 49, 657], '#243a5a');
  }
  ctx.beginPath(); ctx.moveTo(-278, 716); ctx.bezierCurveTo(-226, 405, -183, 346, -139, 216);
  ctx.bezierCurveTo(-79, 397, -68, 537, -35, 728); ctx.closePath();
  ctx.fillStyle = '#112b35'; ctx.fill();
  for (let i = 0; i < 21; i++) {
    const y = 300 + i * 16;
    line(ctx, [-203 + i % 3 * 7, y, -153 + Math.sin(i) * 38, y + 15], i % 2 ? '#315465' : '#475d67', 3, 0.45);
  }
  road(ctx, global, 'wood');
  drawRider(ctx, global, { mode: 'oil' });
}