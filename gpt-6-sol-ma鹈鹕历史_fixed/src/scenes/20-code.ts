import { drawRider } from '../rig/pelican';
import { Ctx, LEFT, RIGHT, ellipse, line, rect, road, star } from '../kit/draw';
import { clamp, smooth } from '../beat/timeline';

const SOURCE = [
  '<svg viewBox="0 0 1000 1000">',
  '  <defs>',
  '    <path id="road" d="M 0 713 H 1000" />',
  '  </defs>',
  '  <g class="pelican" stroke="currentColor">',
  '    <circle class="rear" r="57" />',
  '    <circle class="front" r="57" />',
  '    <path d="M 374 655 L 451 558" />',
  '    <path d="M 415 490 C 390 440',
  '      430 366 488 388" />',
  '    <path class="bill" d="M 497 408',
  '      Q 573 396 650 415" />',
  '    <path class="pouch" d="..." />',
  '  </g>',
  '</svg>',
];

export function renderAt(ctx: Ctx, t: number, global: number) {
  rect(ctx, LEFT, 0, RIGHT - LEFT, 1000, '#111a20');
  rect(ctx, LEFT, 0, RIGHT - LEFT, 88, '#1b272c');
  for (let i = 0; i < 3; i++) ellipse(ctx, -333 + i * 22, 44, 5, 5, ['#d57c70', '#d7aa72', '#77b8a4'][i]);
  ctx.fillStyle = '#839fa0'; ctx.font = '18px monospace';
  ctx.fillText('pelican.svg     /     frame 20 of 20', -219, 51);
  rect(ctx, -400, 89, 806, 812, '#142027');
  rect(ctx, 406, 89, 994, 812, '#17272c');
  line(ctx, [406, 88, 406, 900], '#395259', 2);
  const typed = Math.floor(clamp(t / 5.3) * SOURCE.join('').length);
  let remaining = typed;
  ctx.textBaseline = 'alphabetic';
  for (let i = 0; i < SOURCE.length; i++) {
    const str = SOURCE[i];
    const visible = str.slice(0, Math.max(0, Math.min(str.length, remaining)));
    remaining -= str.length;
    const y = 199 + i * 40;
    ctx.fillStyle = '#516a6d'; ctx.font = '17px monospace';
    ctx.fillText(String(i + 1).padStart(2, '0'), -312, y);
    ctx.fillStyle = visible.includes('class=') ? '#cba8aa' : visible.includes('path') ? '#b8d5bf' : visible.includes('<') ? '#94bdc8' : '#c5cdbf';
    ctx.font = '19px monospace'; ctx.fillText(visible, -256, y);
  }
  const cursorY = 199 + Math.min(SOURCE.length - 1, Math.floor(clamp(t / 5.3) * SOURCE.length)) * 40;
  if (Math.floor(global * 2) % 2 === 0) rect(ctx, -250 + Math.min(480, (t * 37) % 460), cursorY - 22, 2, 25, '#a4d5bb');
  rect(ctx, 453, 136, 877, 714, '#e6e8d9');
  for (let i = 0; i < 15; i++) {
    const x = 474 + i * 58;
    line(ctx, [x, 148, x, 830], '#809995', 1, 0.09);
  }
  for (let i = 0; i < 12; i++) {
    const y = 155 + i * 59;
    line(ctx, [465, y, 1319, y], '#809995', 1, 0.09);
  }
  ctx.save(); ctx.beginPath(); ctx.rect(456, 139, 870, 704); ctx.clip();
  road(ctx, global, 'ink');
  const progress = 0.26 + smooth((t - 1.05) / 3.4) * 0.74;
  drawRider(ctx, global, { mode: 'code', x: 878, y: 714, scale: 1.2, opacity: progress });
  ctx.save(); ctx.globalAlpha = smooth((t - 2.3) / 2.3);
  // Secondary engraved feather work appears after the skeleton has been typed.
  for (let i = 0; i < 20; i++) {
    const yy = 465 + i * 7;
    line(ctx, [770 + i * 3, yy, 801 + i * 4, yy + 8], '#85aa9c', 1.2, 0.62);
  }
  for (let i = 0; i < 7; i++) star(ctx, 504 + i * 105, 293 + Math.sin(i * 3) * 16, 2, '#a2bcb2');
  ctx.restore(); ctx.restore();
  ctx.fillStyle = '#a9bfbb'; ctx.font = '19px monospace';
  ctx.fillText('PREVIEW  /  1000 x 1000', 458, 121);
  ctx.fillStyle = '#7f9b9a'; ctx.fillText('SVG PATHS  ·  LIVE', 1076, 879);
  line(ctx, [LEFT, 929, RIGHT, 929], '#395158', 1);
}