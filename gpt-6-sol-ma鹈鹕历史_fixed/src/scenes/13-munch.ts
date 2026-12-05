import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, polygon, rect, road, wash } from '../kit/draw';
import { smooth } from '../beat/timeline';

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#3e384f');
  for (let i = 0; i < 22; i++) {
    const y = 34 + i * 26;
    const color = i % 4 === 0 ? '#e59767' : i % 3 === 0 ? '#c85d56' : i % 2 ? '#b34d52' : '#df805d';
    ctx.beginPath(); ctx.moveTo(LEFT, y);
    ctx.bezierCurveTo(50, y + 42, 408, y - 34 + Math.sin(t + i) * 4, 745, y + 19);
    ctx.bezierCurveTo(1070, y + 56, 1215, y - 25, RIGHT, y + 12);
    ctx.strokeStyle = color; ctx.lineWidth = 17 + (i % 3) * 2; ctx.stroke();
  }
  polygon(ctx, [LEFT, 540, -270, 614, 15, 578, 222, 628, 570, 574, 932, 622, RIGHT, 569, RIGHT, 777, LEFT, 765], '#2d4e5b');
  for (let i = 0; i < 14; i++) {
    const y = 586 + i * 10;
    line(ctx, [LEFT, y, 25, y + 20, 694, y - 9, RIGHT, y + 16], i % 2 ? '#356477' : '#405868', 4, 0.49);
  }
  // A diagonal causeway is a location and composition cue, not a trace of the original painting.
  polygon(ctx, [LEFT, 923, RIGHT, 619, RIGHT, 744, LEFT, 998], '#674650', '#392d45', 4);
  line(ctx, [LEFT, 736, RIGHT, 405], '#5e3a43', 20);
  line(ctx, [LEFT, 737, RIGHT, 407], '#c89a71', 5);
  for (let i = 0; i < 11; i++) {
    const x = LEFT + i * 178;
    const y = 737 - ((x - LEFT) / (RIGHT - LEFT)) * 330;
    line(ctx, [x, y, x, y + 163], '#493442', 8);
  }
  wash(ctx, 1190, 637, 192, 113, '#dc9a67', 0.15);
  ctx.save(); ctx.translate(1080, 685);
  ellipse(ctx, 0, -119, 28, 43, '#d9a386', '#4e3445', 5);
  ellipse(ctx, -10, -129, 3.5, 6, '#402c42'); ellipse(ctx, 10, -129, 3.5, 6, '#402c42');
  ellipse(ctx, 0, -99, 6, 10, '#502d3c');
  polygon(ctx, [-24, -72, 27, -74, 51, 55, -46, 55], '#332d45');
  const hands = smooth((t - 2.05) / 0.48);
  line(ctx, [-21, -54, -38 + hands * 9, -23 - hands * 80, -29, -109], '#d4a184', 9);
  line(ctx, [21, -54, 36 - hands * 8, -20 - hands * 80, 29, -109], '#d4a184', 9);
  ctx.restore();
  road(ctx, global, 'wood');
  drawRider(ctx, global, { mode: 'expression' });
}