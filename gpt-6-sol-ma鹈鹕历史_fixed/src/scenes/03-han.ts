import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, dryStroke, ellipse, grain, inkGround, line, rect, road } from '../kit/draw';

function horse(ctx: Ctx, x: number, y: number, s: number, turn: number) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  dryStroke(ctx, [-75, -95, -60, -137, 19, -140, 43, -114, 74, -126, 93, -112], '#c7bda9', 4, x);
  dryStroke(ctx, [-48, -95, -54, 0, -35, 0], '#c7bda9', 4, x + 7);
  dryStroke(ctx, [21, -93, 29, -8, 47, -8], '#c7bda9', 4, x + 11);
  dryStroke(ctx, [59, -129, 65 + turn * 12, -177, 96 + turn * 9, -162, 112, -144], '#d5c9ae', 4, x + 21);
  line(ctx, [-76, -123, -108, -162], '#b4a992', 2);
  ellipse(ctx, 98 + turn * 8, -154, 2, 2, '#eae2cc');
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  inkGround(ctx, 303, 1);
  rect(ctx, LEFT, 112, RIGHT - LEFT, 12, '#554d40');
  rect(ctx, LEFT, 838, RIGHT - LEFT, 12, '#554d40');
  for (let i = 0; i < 38; i++) {
    const x = LEFT + i * 50;
    line(ctx, [x, 134, x + 25, 161, x + 50, 134], '#b6aa92', 2, 0.35);
    line(ctx, [x, 813, x + 25, 788, x + 50, 813], '#a99e87', 2, 0.36);
  }
  for (const [x, y, scale] of [[-292, 714, 0.78], [15, 724, 0.66], [885, 713, 0.73], [1195, 710, 0.55]]) {
    horse(ctx, x, y, scale, t > 2.3 && x === 885 ? Math.min(1, (t - 2.3) * 2.3) : 0);
  }
  for (const x of [-155, 198, 1110]) {
    line(ctx, [x, 464, x, 313], '#c7bca2', 3);
    ellipse(ctx, x, 315, 30, 9, '#bdb19a');
    line(ctx, [x - 25, 480, x, 460, x + 25, 480], '#c7bca2', 2);
  }
  dryStroke(ctx, [LEFT, 572, 30, 575, 360, 568, 800, 575, RIGHT, 571], '#98907c', 3, 321, 0.34);
  grain(ctx, 383, 'rgba(221,209,182,.15)', 570);
  road(ctx, global, 'ink');
  drawRider(ctx, global, { mode: 'rubbing' });
}