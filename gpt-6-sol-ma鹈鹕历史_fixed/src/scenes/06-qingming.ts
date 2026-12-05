import { drawRider } from '../rig/pelican';
import { clamp } from '../beat/timeline';
import { Ctx, LEFT, RIGHT, dryStroke, ellipse, inkGround, line, polygon, rect, road, smallHuman, wash } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  inkGround(ctx, 606);
  wash(ctx, 650, 325, 920, 90, '#749596', 0.13);
  for (let i = 0; i < 16; i++) {
    const x = LEFT + i * 115;
    line(ctx, [x, 661, x + 53, 641, x + 106, 661], '#849894', 2, 0.42);
  }
  // The river is beneath an arched timber bridge, not a modern stone viaduct.
  rect(ctx, LEFT, 753, RIGHT - LEFT, 230, '#a3ad98');
  for (let i = 0; i < 12; i++) {
    const y = 771 + i * 18;
    dryStroke(ctx, [LEFT, y, -60, y + 6, 540, y - 2, RIGHT, y + 9], '#5a7771', 1.8, i + 608, 0.36);
  }
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-210, 744); ctx.quadraticCurveTo(515, 330, 1210, 744);
  ctx.lineTo(1190, 800); ctx.quadraticCurveTo(510, 404, -180, 804); ctx.closePath();
  ctx.fillStyle = '#66554a'; ctx.fill(); ctx.strokeStyle = '#3b4039'; ctx.lineWidth = 4; ctx.stroke();
  for (let i = 0; i < 33; i++) {
    const x = -166 + i * 43;
    const f = (x + 210) / 1420;
    const y = 744 - 354 * 4 * f * (1 - f);
    line(ctx, [x, y + 9, x, y - 44, x + 34, y - 39], '#394541', 3);
    line(ctx, [x - 8, y + 7, x + 24, y + 43], '#766150', 2, 0.6);
  }
  ctx.restore();
  for (const [x, f, dir] of [[-90, 0.74, 1], [68, 0.6, -1], [286, 0.68, 1], [834, 0.72, -1], [1019, 0.63, -1]]) {
    const y = 706 - 52 * Math.sin(((x + 210) / 1420) * Math.PI);
    smallHuman(ctx, x, y, '#464942', f, dir);
  }
  // Tiny shops and canvas awnings make this feel like an unfolding market scroll.
  for (let i = 0; i < 7; i++) {
    const x = -283 + i * 248;
    rect(ctx, x, 333 + (i % 2) * 10, 115, 118, '#b7a991');
    polygon(ctx, [x - 17, 334, x + 45, 282, x + 132, 336], '#676f5c', '#3b4b44', 2);
    for (let j = 0; j < 3; j++) line(ctx, [x + 13 + j * 31, 350, x + 13 + j * 31, 432], '#665d4b', 2);
  }
  ellipse(ctx, 1133, 652, 9, 9, '#443b31');
  line(ctx, [1132, 653, 1125, 678], '#443b31', 2);
  const hump = 61 * Math.sin(Math.PI * clamp((t - 1.4) / 3.1));
  road(ctx, global, 'ink', 713 - hump);
  drawRider(ctx, global, { mode: 'ink', y: 713 - hump });
}