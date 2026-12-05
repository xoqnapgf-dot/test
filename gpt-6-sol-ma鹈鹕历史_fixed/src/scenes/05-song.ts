import { drawRider } from '../rig/pelican';
import { smooth } from '../beat/timeline';
import { Ctx, LEFT, RIGHT, dryStroke, ellipse, inkGround, line, mountain, range, road, wash } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  const approach = smooth((t - 1.35) / 2.2);
  const retreat = 1 - smooth((t - 4.25) / 1.25);
  const zoom = 1 + 0.54 * approach * retreat;
  ctx.save();
  ctx.translate(500, 640); ctx.scale(zoom, zoom); ctx.translate(-500, -640);
  inkGround(ctx, 505);
  wash(ctx, 430, 611, 1080, 85, '#75837b', 0.23);
  mountain(ctx, -50, [LEFT, 544, -220, 425, -86, 499, 34, 281, 118, 338, 257, 80, 360, 237, 479, 78, 602, 294, 745, 250, 848, 437, 1120, 365, RIGHT, 527], '#6a746e', 696);
  mountain(ctx, 230, [LEFT, 704, -50, 595, 90, 626, 249, 432, 319, 550, 535, 371, 689, 554, 815, 491, 998, 605, RIGHT, 656], '#424b46', 724);
  for (let i = 0; i < 480; i++) {
    const x = range(i * 11 + 17, LEFT, RIGHT);
    const y = range(i * 13 + 39, 211, 619);
    if (y > 620 - Math.abs(x - 510) * 0.25 || y < 75 + Math.abs(x - 480) * 0.23) continue;
    line(ctx, [x, y, x + range(i * 31, -4, 5), y + range(i * 41, 5, 21)], '#222e2c', 1.8 + range(i * 7, 0, 1.8), 0.17);
  }
  dryStroke(ctx, [-345, 741, -215, 700, -90, 725, 20, 699], '#3b4742', 3.3, 525);
  for (let i = 0; i < 11; i++) {
    const x = -210 + i * 142;
    line(ctx, [x, 699, x - 9, 636, x - 31, 627], '#28342c', 3, 0.65);
    ellipse(ctx, x - 30, 626, 26, 15, '#3c4840');
  }
  wash(ctx, 405, 607, 820, 84, '#eee9dc', 0.88);
  road(ctx, global, 'ink');
  drawRider(ctx, global, { mode: 'ink', scale: 0.23 + 0.77 * smooth((t - 1.6) / 2.7) });
  ctx.restore();
}