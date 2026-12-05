import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, grain, line, paper, polygon, range, road, wash } from '../kit/draw';
import { smooth } from '../beat/timeline';

function cattle(ctx: Ctx, x: number, y: number, s: number, glance: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  polygon(ctx, [-78, -95, -66, -145, 33, -149, 74, -116, 53, -85], '#884e35');
  for (const dx of [-51, -25, 39, 59]) line(ctx, [dx, -90, dx - 8, -2], '#8b5038', 11);
  line(ctx, [-74, -136, -99, -164], '#8b5038', 7);
  ctx.translate(glance * 5, -glance * 3);
  polygon(ctx, [48, -141, 76, -171, 106, -161, 100, -130, 72, -116], '#864933');
  line(ctx, [77, -163, 57, -191, 50, -183], '#d1a077', 5);
  line(ctx, [91, -163, 106, -191, 113, -180], '#d1a077', 5);
  ellipse(ctx, 98, -148, 2.2, 2.2, '#e3b38a');
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  paper(ctx, '#ab7352', 101, 1000);
  wash(ctx, -90, 265, 460, 340, '#f1c390', 0.18);
  wash(ctx, 1040, 705, 410, 220, '#613c31', 0.16);
  for (let i = 0; i < 27; i++) {
    const y = 70 + i * 31 + range(i * 73, -15, 15);
    line(ctx, [LEFT, y, -20, y - 16, 460, y + 10, RIGHT, y - 11], '#633f30', i % 4 === 0 ? 4 : 1.5, 0.14);
  }
  for (let i = 0; i < 46; i++) {
    const x = range(i * 17 + 3, LEFT, RIGHT);
    const y = range(i * 41 + 7, 110, 870);
    line(ctx, [x, y, x + range(i * 19, 3, 35), y - range(i * 29, 1, 9)], '#ebba85', 1, 0.17);
  }
  cattle(ctx, -186, 724, 1.18, smooth((t - 2.15) / 0.55));
  cattle(ctx, 900, 766, 0.87, smooth((t - 2.4) / 0.55));
  cattle(ctx, 1220, 685, 0.56, smooth((t - 2.6) / 0.55));
  for (const [x, y, s] of [[225, 510, 0.76], [1290, 500, 0.62], [-270, 420, 0.57]]) {
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ellipse(ctx, 0, -81, 15, 16, '#76442f');
    line(ctx, [0, -64, 0, -12, -17, 48], '#78432f', 11);
    line(ctx, [0, -12, 27, 50], '#78432f', 10);
    line(ctx, [-3, -56, -25, -28, -37, -43], '#78432f', 9);
    line(ctx, [5, -57, 28, -34, 37, -47], '#78432f', 9);
    ctx.restore();
  }
  grain(ctx, 400, 'rgba(64,36,25,.16)', 330);
  road(ctx, global, 'earth');
  drawRider(ctx, global, { mode: 'rock' });
  // Ochre flecks stick to the drawn pelican instead of forming a flat digital fill.
  for (let i = 0; i < 28; i++) {
    const x = 380 + range(i * 127, 0, 195);
    const y = 390 + range(i * 61, 0, 250);
    ellipse(ctx, x, y, 1 + range(i * 41, 0, 2), 1.2, '#e3b18a');
  }
}