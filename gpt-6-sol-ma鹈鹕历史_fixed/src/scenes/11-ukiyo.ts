import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, gradient, line, mountain, paper, polygon, rect, road, smallHuman } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  gradient(ctx, '#a5bcc0', '#f2d5b5');
  ctx.save(); ctx.globalAlpha = 0.17; paper(ctx, '#d2d2b5', 1111, 190); ctx.restore();
  rect(ctx, LEFT, 0, RIGHT - LEFT, 475, '#a9c4cb');
  for (let i = 0; i < 28; i++) {
    const y = 183 + i * 9;
    line(ctx, [LEFT, y, RIGHT, y], '#618fa7', 1, i % 4 === 0 ? 0.14 : 0.065);
  }
  ellipse(ctx, 1053, 283, 109, 109, '#e9b98a');
  mountain(ctx, 40, [LEFT, 570, -248, 495, -64, 527, 111, 418, 195, 447, 351, 313, 456, 477, 628, 382, 781, 514, 1029, 424, RIGHT, 570], '#5a8190', 680, '#234c69');
  polygon(ctx, [344, 348, 353, 310, 456, 477, 429, 463, 377, 410], '#e6dac8');
  mountain(ctx, 0, [LEFT, 671, -300, 590, -172, 615, -80, 563, 79, 621, 217, 545, 334, 589, 520, 541, 700, 603, 889, 549, 1020, 631, RIGHT, 590], '#496b72', 752, '#2d5365');
  for (let i = 0; i < 20; i++) {
    const x = LEFT + i * 93;
    polygon(ctx, [x - 27, 626, x, 530 + (i % 3) * 18, x + 28, 626], '#264b4b', '#203f4a', 2);
    rect(ctx, x - 3, 611, 6, 66, '#254243');
  }
  // Distinct print outlines and repeating rain cuts, not an image of any one Hiroshige print.
  for (let i = 0; i < 110; i++) {
    const x = LEFT + ((i * 139 + global * 20) % (RIGHT - LEFT));
    const y = 131 + ((i * 59) % 540);
    line(ctx, [x, y, x - 18, y + 61], '#d6e8db', 1.1, 0.26);
  }
  smallHuman(ctx, 1048 + Math.sin(t * 1.4) * 3, 711, '#384e5d', 0.76, -1);
  polygon(ctx, [1006, 585, 1046, 539, 1087, 583], '#9e6261', '#27495e', 3);
  line(ctx, [1045, 578, 1053, 699], '#435264', 3);
  road(ctx, global, 'wood');
  drawRider(ctx, global, { mode: 'woodcut' });
  rect(ctx, LEFT, 895, RIGHT - LEFT, 8, '#264b58');
}