import { drawRider } from '../rig/pelican';
import { smooth } from '../beat/timeline';
import { Ctx, LEFT, dryStroke, ellipse, inkGround, line, rect, road, wash } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  inkGround(ctx, 909);
  wash(ctx, -170, 645, 325, 127, '#323835', 0.16);
  wash(ctx, 1130, 760, 290, 71, '#646b5c', 0.09);
  dryStroke(ctx, [-320, 926, -264, 820, -199, 710, -161, 511, -147, 312], '#262c28', 21, 916, 0.83);
  dryStroke(ctx, [-160, 512, -36, 478, 124, 492, 271, 462], '#292b25', 11, 918, 0.76);
  dryStroke(ctx, [-166, 562, -306, 494, LEFT, 457], '#3b4038', 8, 922, 0.66);
  for (let i = 0; i < 11; i++) {
    const x = -173 + i * 29;
    const y = 483 - Math.sin(i * 0.9) * 13;
    ellipse(ctx, x, y, 15 + (i % 3) * 3, 6, '#4e5449');
  }
  for (let i = 0; i < 7; i++) {
    dryStroke(ctx, [1021 + i * 25, 904, 1029 + i * 27, 821 - i * 7, 1008 + i * 28, 783 - i * 9], '#404640', i % 2 ? 3 : 6, 945 + i, 0.48);
  }
  road(ctx, global, 'ink');
  drawRider(ctx, global, { mode: 'ink', eyeRoll: smooth((t - 2) / 0.8) });
  rect(ctx, 1058, 254, 76, 75, '#ad5445');
  rect(ctx, 1069, 265, 54, 53, '#b9604f');
  ctx.fillStyle = '#efdfc4'; ctx.font = '23px "Noto Serif SC Variable", serif';
  ctx.fillText('山', 1073, 296);
  line(ctx, [1172, 756, 1168, 738], '#555c4f', 2, 0.4);
}