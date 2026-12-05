import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, paper, polygon, rect, road, smallHuman, star } from '../kit/draw';

function lotus(ctx: Ctx, x: number, y: number, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line(ctx, [0, 0, 0, -105], '#55776d', 5);
  polygon(ctx, [0, -106, -20, -139, -4, -124, 0, -157, 7, -123, 24, -140], '#5d8d86', '#263e3d', 2);
  ctx.restore();
}

export function renderAt(ctx: Ctx, t: number, global: number) {
  paper(ctx, '#d9c89c', 202, 560);
  rect(ctx, LEFT, 64, RIGHT - LEFT, 20, '#36605c');
  rect(ctx, LEFT, 82, RIGHT - LEFT, 8, '#b58d50');
  rect(ctx, LEFT, 855, RIGHT - LEFT, 18, '#315451');
  for (let x = LEFT + 20; x < RIGHT; x += 82) {
    polygon(ctx, [x, 89, x + 39, 108, x + 76, 89], '#aa754b');
    star(ctx, x + 39, 71, 4, '#d8b85f');
  }
  for (let x = LEFT; x < RIGHT; x += 72) {
    line(ctx, [x, 555, x + 34, 536, x + 64, 556], '#8e7359', 2, 0.28);
    line(ctx, [x + 15, 793, x + 38, 763], '#916b4d', 1, 0.25);
  }
  // An unpainted corner exposes red snap-line layout behind the finished register.
  ctx.save(); ctx.globalAlpha = 0.29;
  for (let x = 490; x <= 1290; x += 45) line(ctx, [x, 163, x, 632], '#9c543b', 1.3);
  for (let y = 164; y <= 640; y += 45) line(ctx, [487, y, 1302, y], '#9c543b', 1.3);
  ctx.restore();
  for (let x = LEFT + 19; x < RIGHT; x += 258) {
    lotus(ctx, x, 702, 0.82);
    lotus(ctx, x + 30, 696, 0.58);
  }
  // Cartouche is explicitly decorative; the Chinese phrase is not passed off as an ancient translation.
  ctx.save(); ctx.strokeStyle = '#315451'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.roundRect(795, 174, 290, 126, 55); ctx.stroke();
  ctx.beginPath(); ctx.roundRect(807, 187, 267, 100, 43); ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = '#294744'; ctx.font = '600 31px "Noto Serif SC Variable", serif';
  ctx.textAlign = 'center'; ctx.fillText('鹈鹕测试', 939, 254); ctx.restore();
  for (let i = 0; i < 12; i++) {
    const x = 177 + i * 79;
    rect(ctx, x, 345, 40, 3, '#ad7955');
    ellipse(ctx, x + 19, 362, 10, 9, i % 2 ? '#46746c' : '#b25b3d');
    line(ctx, [x + 18, 371, x + 18, 387, x + 31, 390], '#3c5a55', 3);
  }
  smallHuman(ctx, 1160, 707, '#a76642', 0.66, -1);
  line(ctx, [1157, 620, 1128, 572, 1097, 566], '#704b37', 3);
  polygon(ctx, [1084, 559, 1104, 559, 1094, 583], '#664737');
  road(ctx, global, 'gold');
  drawRider(ctx, global, { mode: 'egypt', freezeAt: t > 2.2 && t < 3.45 ? global - (t - 2.2) : undefined });
}