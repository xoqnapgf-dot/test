import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, grain, line, polygon, rect, road } from '../kit/draw';

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#809e9a');
  for (let i = 0; i < 22; i++) {
    const x = LEFT + i * 90;
    line(ctx, [x, 0, x - 460, 1000], '#c8d6be', 2, 0.09);
  }
  const shake = t > 2.48 && t < 2.78 ? Math.sin(t * 105) * 13 : 0;
  ctx.save(); ctx.translate(shake, 0);
  rect(ctx, -286, 87, 1542, 797, '#235362');
  rect(ctx, -278, 94, 1526, 781, '#ecf0e3');
  const header = ctx.createLinearGradient(0, 105, 0, 177);
  header.addColorStop(0, '#c6efed'); header.addColorStop(1, '#5ea0a6');
  rect(ctx, -269, 105, 1508, 77, header as unknown as string);
  rect(ctx, -269, 186, 1508, 43, '#f8faf0');
  ctx.fillStyle = '#214a57'; ctx.font = 'bold 25px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('DODO  ·  正在聊天', -241, 152);
  for (let i = 0; i < 3; i++) {
    rect(ctx, 1085 + i * 44, 125, 29, 28, i === 2 ? '#cf867c' : '#a5d3d0');
    line(ctx, [1093 + i * 44, 140, 1107 + i * 44, 140], '#30636d', 2);
  }
  rect(ctx, 34, 256, 1015, 554, '#adbeb5');
  rect(ctx, 43, 265, 999, 536, '#e2e8db');
  ctx.save(); ctx.beginPath(); ctx.rect(50, 272, 985, 520); ctx.clip();
  rect(ctx, 50, 272, 985, 520, '#c4dbd9');
  for (let i = 0; i < 19; i++) {
    const x = 50 + i * 55;
    rect(ctx, x, 581 - (i % 3) * 23, 44, 142, '#a7c3ae');
  }
  const gifTime = Math.floor(global * 8) / 8;
  road(ctx, gifTime, 'screen');
  drawRider(ctx, gifTime, { mode: 'chat', x: 510, scale: 0.82 });
  grain(ctx, 1717 + Math.floor(t * 8), 'rgba(48,75,90,.12)', 250);
  ctx.restore();
  rect(ctx, -242, 257, 242, 552, '#f0f4eb');
  ellipse(ctx, -123, 361, 47, 47, '#80b8a8', '#5b8a87', 4);
  polygon(ctx, [-158, 387, -143, 318, -106, 319, -88, 384], '#faf5dd', '#54797c', 2);
  ctx.fillStyle = '#2e6067'; ctx.font = '22px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('骑行的朋友', -216, 450);
  ctx.font = '17px "Noto Sans SC Variable", sans-serif';
  ctx.fillText('在线', -215, 480);
  ctx.fillStyle = '#648284';
  ctx.fillText(t >= 2 ? '对方正在输入...' : '新消息：已发送一张动图', 70, 846);
  if (t > 2.48) {
    ellipse(ctx, 996, 846, 6, 6, '#69a7a5');
    ellipse(ctx, 1016, 846, 6, 6, '#69a7a5');
  }
  ctx.restore();
}