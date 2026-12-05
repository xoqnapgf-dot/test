import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, dryStroke, ellipse, line, paper, rect, vignette } from '../kit/draw';
import { clamp, smooth } from '../beat/timeline';

export function renderIntro(ctx: Ctx, t: number) {
  paper(ctx, '#e8e0ce', 42, 900);
  for (let i = 0; i < 12; i++) {
    line(ctx, [LEFT + 74, 82 + i * 78, RIGHT - 68, 82 + i * 78], '#8b8171', 1, 0.095);
  }
  rect(ctx, LEFT + 69, 69, RIGHT - LEFT - 138, 2, '#817366');
  rect(ctx, LEFT + 69, 925, RIGHT - LEFT - 138, 2, '#817366');
  line(ctx, [605, 160, 605, 816], '#9e9180', 1, 0.54);
  ctx.fillStyle = '#7d6b60'; ctx.textAlign = 'left';
  ctx.font = '500 18px Georgia, serif'; ctx.fillText('A MOST SERIOUS STUDY   /   VOL. I', -268, 159);
  ctx.font = '600 106px "Noto Serif SC Variable", serif';
  ctx.fillStyle = '#302d28';
  ctx.fillText('鹈鹕测试', -269, 304);
  ctx.font = '400 41px Georgia, serif';
  ctx.fillText('THE PELICAN TEST', -259, 367);
  rect(ctx, -260, 401, 164, 3, '#9c785e');

  ctx.save(); ctx.globalAlpha = smooth((t - 0.7) / 0.55);
  ctx.fillStyle = '#37312a'; ctx.font = '500 29px "Noto Serif SC Variable", serif';
  ctx.fillText('人类自古以来就痴迷于画鹈鹕骑自行车。', -260, 545);
  ctx.restore();
  ctx.save(); ctx.globalAlpha = smooth((t - 3.62) / 0.35);
  ctx.fillStyle = '#6a4a3c'; ctx.font = '600 31px "Noto Serif SC Variable", serif';
  ctx.fillText('早在自行车被发明之前。', -260, 605);
  ctx.fillStyle = '#605750'; ctx.font = '18px "Noto Serif SC Variable", serif';
  ctx.fillText('《鹈鹕骑行艺术通史》，卷一（虚构书名）', -258, 674);
  ctx.restore();

  ctx.save();
  ctx.strokeStyle = '#83796b'; ctx.lineWidth = 2;
  ctx.strokeRect(661, 146, 607, 611);
  ctx.strokeStyle = '#b2a592'; ctx.lineWidth = 1;
  ctx.strokeRect(673, 158, 583, 587);
  for (let i = 0; i < 23; i++) {
    const y = 175 + i * 25;
    dryStroke(ctx, [687, y, 776, y - 4, 1040, y + 3, 1246, y - 2], '#766c5e', i % 6 === 0 ? 1.7 : 0.7, i * 7 + 30, 0.12);
  }
  const move = smooth((t - 4.15) / 0.85);
  const x = 966 - 466 * move;
  drawRider(ctx, t, { mode: 'ink', x, y: 663, scale: 0.7 + move * 0.3 });
  ctx.restore();
  ctx.fillStyle = '#625a4f'; ctx.font = '19px "Noto Serif SC Variable", serif';
  ctx.fillText('图一  鹈鹕骑行图（摹本）', 663, 796);
  ctx.fillStyle = '#776c61'; ctx.font = '17px Georgia, serif';
  ctx.fillText('20 STUDIES   /   120 BPM   /   02:17', -258, 859);
  if (t > 4.32) {
    ctx.save(); ctx.globalAlpha = clamp((t - 4.32) / 0.68) * 0.45;
    ellipse(ctx, 932 - move * 300, 642, 18, 4, '#8b7766');
    ctx.restore();
  }
  vignette(ctx, 0.15);
}