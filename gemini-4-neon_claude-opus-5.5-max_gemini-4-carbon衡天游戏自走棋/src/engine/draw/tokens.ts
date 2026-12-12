import { CHARACTER_MAP } from '../../data/characters';
import { HeadCrop, StarLevel } from '../../types/game';
import { assets } from '../assets';

export interface TokenArgs {
  cx: number; // 屏幕中心 x
  cy: number; // 屏幕中心 y（棋子底座位置）
  size: number; // 方形边长（px）
  lift: number; // 抬升高度 px（跳跃/悬停）
  scaleX: number;
  scaleY: number;
  tilt: number;
  alpha: number;
  charId: string;
  team: 'player' | 'enemy';
  star: StarLevel;
  isClone: boolean;
  hp: number;
  trailHp: number;
  maxHp: number;
  mana: number;
  maxMana: number;
  rage: boolean;
  rageRatio: number;
  throneMode: 'punch' | 'cannon';
  throneCharge: number;
  switchFlash: number;
  hitFlash: number;
  healFlash: number;
  manaFlash: number;
  selected: boolean;
  hovered: boolean;
  time: number;
  showBars: boolean;
}

export function rr(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const k = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + k, y);
  ctx.arcTo(x + w, y, x + w, y + h, k);
  ctx.arcTo(x + w, y + h, x, y + h, k);
  ctx.arcTo(x, y + h, x, y, k);
  ctx.arcTo(x, y, x + w, y, k);
  ctx.closePath();
}

/** 按脸部中心裁切方形头像 */
export function drawHead(ctx: CanvasRenderingContext2D, img: HTMLImageElement, crop: HeadCrop, x: number, y: number, s: number) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  const sw = Math.min(iw, ih, crop.size * iw);
  const sx = Math.max(0, Math.min(iw - sw, crop.cx * iw - sw / 2));
  const sy = Math.max(0, Math.min(ih - sw, crop.cy * ih - sw / 2));
  ctx.drawImage(img, sx, sy, sw, sw, x, y, s, s);
}

function starShape(ctx: CanvasRenderingContext2D, x: number, y: number, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 - Math.PI / 2;
    const rad = i % 2 === 0 ? r : r * 0.42;
    const px = x + Math.cos(a) * rad;
    const py = y + Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
}

export function drawTokenShadow(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, liftRatio: number, team: 'player' | 'enemy', alpha: number) {
  const shrink = Math.max(0.5, 1 - liftRatio * 0.5);
  const s = size * shrink;
  ctx.save();
  ctx.globalAlpha = alpha;
  // 阵营地面光
  const g = ctx.createRadialGradient(cx, cy + size * 0.06, s * 0.2, cx, cy + size * 0.06, s * 0.85);
  const col = team === 'player' ? '70, 214, 168' : '236, 92, 86';
  g.addColorStop(0, `rgba(${col}, 0.26)`);
  g.addColorStop(1, `rgba(${col}, 0)`);
  ctx.fillStyle = g;
  ctx.fillRect(cx - s, cy - s * 0.7, s * 2, s * 1.6);
  // 方形接触阴影
  ctx.fillStyle = `rgba(3, 6, 10, ${(0.5 * shrink).toFixed(3)})`;
  rr(ctx, cx - s / 2 + 2, cy - s / 2 + size * 0.1, s, s, size * 0.12);
  ctx.fill();
  ctx.restore();
}

export function drawToken(ctx: CanvasRenderingContext2D, a: TokenArgs) {
  const def = CHARACTER_MAP[a.charId];
  if (!def) return;
  const S = a.size;
  const r = S * 0.12;
  const slab = S * 0.075;

  ctx.save();
  ctx.globalAlpha = a.alpha;
  ctx.translate(a.cx, a.cy - a.lift);
  ctx.rotate(a.tilt);
  ctx.scale(a.scaleX, a.scaleY);
  const x = -S / 2;
  const y = -S / 2;

  // 外发光：选中 / 悬停 / 狂暴 / 满蓝蓄势
  const manaReady = !a.isClone && !a.rage && a.maxMana > 0 && a.mana >= a.maxMana;
  const glow = a.rage
    ? `rgba(255, 96, 52, ${0.68 + Math.sin(a.time * 12) * 0.22})`
    : a.manaFlash > 0.05 || manaReady
      ? `rgba(126, 212, 255, ${Math.max(a.manaFlash * 0.95, 0.56 + Math.sin(a.time * 9) * 0.28)})`
      : a.selected
        ? 'rgba(238, 246, 255, 0.92)'
        : a.hovered
          ? 'rgba(214, 228, 242, 0.58)'
          : null;
  if (glow) {
    ctx.save();
    ctx.shadowColor = glow;
    ctx.shadowBlur = a.selected || a.rage || manaReady ? 17 : 10;
    rr(ctx, x - 1.8, y - 1.8, S + 3.6, S + 3.6, r + 1.8);
    ctx.strokeStyle = glow;
    ctx.lineWidth = manaReady || a.rage ? 2.0 : 1.6;
    if (manaReady) {
      ctx.setLineDash([6, 4]);
      ctx.lineDashOffset = -a.time * 28;
    }
    ctx.stroke();
    ctx.restore();
  }

  // 底部厚度（实体棋子侧面）
  rr(ctx, x, y + slab, S, S, r);
  ctx.fillStyle = a.rage ? '#5a1d14' : a.star === 3 && !a.isClone ? '#5d5444' : '#4a5462';
  ctx.fill();

  // 淡银斜面边框（1 费），3★ 香槟银，狂暴熔铜
  const fg = ctx.createLinearGradient(x, y, x + S, y + S);
  if (a.rage) {
    fg.addColorStop(0, '#ffd9b0');
    fg.addColorStop(0.45, '#e8673f');
    fg.addColorStop(1, '#8a241c');
  } else if (a.star === 3 && !a.isClone) {
    fg.addColorStop(0, '#fff6df');
    fg.addColorStop(0.3, '#d6dee8');
    fg.addColorStop(0.62, '#e3cf9c');
    fg.addColorStop(1, '#857a63');
  } else if (a.star === 2 && !a.isClone) {
    fg.addColorStop(0, '#f6f9fd');
    fg.addColorStop(0.4, '#c9d3df');
    fg.addColorStop(0.7, '#e6edf4');
    fg.addColorStop(1, '#7f8c9c');
  } else {
    fg.addColorStop(0, '#e6edf4');
    fg.addColorStop(0.42, '#b8c3d0');
    fg.addColorStop(0.72, '#d9e1ea');
    fg.addColorStop(1, '#768292');
  }
  rr(ctx, x, y, S, S, r);
  ctx.fillStyle = fg;
  ctx.fill();
  ctx.strokeStyle = 'rgba(10, 14, 20, 0.75)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // 头像窗口
  const pad = Math.max(2.2, S * 0.055);
  const ix = x + pad;
  const iy = y + pad;
  const is = S - pad * 2;
  const ir = Math.max(2, r - pad * 0.6);
  ctx.save();
  rr(ctx, ix, iy, is, is, ir);
  ctx.clip();
  const useAlt = (a.isClone || a.rage) && def.theme.altPortrait;
  const img = assets.get(useAlt ? def.theme.altPortrait : def.theme.portrait);
  const crop = (useAlt ? def.theme.altHead : def.theme.head) ?? { cx: 0.5, cy: 0.3, size: 0.5 };
  if (img) drawHead(ctx, img, crop, ix, iy, is);
  else {
    ctx.fillStyle = '#1d2632';
    ctx.fillRect(ix, iy, is, is);
  }
  // 顶部与底部压暗，保证角标与血条可读
  const tg = ctx.createLinearGradient(0, iy, 0, iy + is * 0.3);
  tg.addColorStop(0, 'rgba(6, 10, 16, 0.5)');
  tg.addColorStop(1, 'rgba(6, 10, 16, 0)');
  ctx.fillStyle = tg;
  ctx.fillRect(ix, iy, is, is * 0.3);
  if (a.showBars) {
    const bg = ctx.createLinearGradient(0, iy + is * 0.6, 0, iy + is);
    bg.addColorStop(0, 'rgba(6, 10, 16, 0)');
    bg.addColorStop(1, 'rgba(6, 10, 16, 0.85)');
    ctx.fillStyle = bg;
    ctx.fillRect(ix, iy + is * 0.6, is, is * 0.4);
  }
  if (a.hitFlash > 0.02) {
    ctx.fillStyle = `rgba(255, 244, 232, ${(a.hitFlash * 0.55).toFixed(3)})`;
    ctx.fillRect(ix, iy, is, is);
  } else if (a.healFlash > 0.02) {
    ctx.fillStyle = `rgba(126, 242, 200, ${(a.healFlash * 0.32).toFixed(3)})`;
    ctx.fillRect(ix, iy, is, is);
  }
  if (a.star === 3 && !a.isClone) {
    const sw = ((a.time * 0.5) % 2.6) - 0.8;
    if (sw > -0.3 && sw < 1.3) {
      const sx = ix + is * sw;
      const sg = ctx.createLinearGradient(sx - 14, iy, sx + 14, iy + is);
      sg.addColorStop(0, 'rgba(255,245,210,0)');
      sg.addColorStop(0.5, 'rgba(255,245,210,0.22)');
      sg.addColorStop(1, 'rgba(255,245,210,0)');
      ctx.fillStyle = sg;
      ctx.fillRect(ix, iy, is, is);
    }
  }
  ctx.restore();

  // 角色专属内描边
  rr(ctx, ix, iy, is, is, ir);
  ctx.strokeStyle = a.rage ? '#ff8a50' : def.theme.innerBorder;
  ctx.globalAlpha = a.alpha * 0.85;
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.globalAlpha = a.alpha;

  // 阵营角标（右上三角）
  const tri = S * 0.2;
  ctx.beginPath();
  ctx.moveTo(x + S - pad - tri, y + pad);
  ctx.lineTo(x + S - pad - ir * 0.3, y + pad);
  ctx.lineTo(x + S - pad, y + pad + ir * 0.3);
  ctx.lineTo(x + S - pad, y + pad + tri);
  ctx.closePath();
  ctx.fillStyle = a.team === 'player' ? '#3fcf9a' : '#e2574f';
  ctx.fill();

  // 星级：左上小四芒星
  if (!a.isClone) {
    const sr = Math.max(2.4, S * 0.055);
    const col = a.star === 3 ? '#ffd970' : a.star === 2 ? '#eef4fb' : '#d9ae84';
    for (let i = 0; i < a.star; i++) {
      const sx = ix + sr * 1.5 + i * sr * 2.3;
      const sy = iy + sr * 1.5;
      starShape(ctx, sx, sy, sr * 1.05);
      ctx.fillStyle = 'rgba(6, 10, 16, 0.7)';
      ctx.fill();
      starShape(ctx, sx, sy, sr * 0.85);
      ctx.fillStyle = col;
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#ffd278';
    ctx.font = `700 ${Math.max(7, S * 0.18).toFixed(1)}px "HengtianSerif", serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('分', ix + 2, iy + 1);
  }

  // 角色纹饰
  if (a.charId === 'throne' && !a.isClone) {
    ctx.fillStyle = '#e9c08a';
    for (const [rx, ry] of [[x + pad * 0.5, y + S - pad * 0.5], [x + S - pad * 0.5, y + S - pad * 0.5]]) {
      ctx.beginPath();
      ctx.arc(rx, ry, Math.max(1, S * 0.022), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (a.charId === 'wukong' && a.star === 3 && !a.isClone) {
    ctx.fillStyle = '#ffe082';
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.arc(x + S - pad - S * 0.05, y + pad + tri + S * 0.06 + i * S * 0.075, Math.max(1.1, S * 0.024), 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (a.charId === 'yutu' && a.rage) {
    // 狂暴缝线内虚框
    ctx.save();
    ctx.setLineDash([3, 3]);
    rr(ctx, ix + 1.5, iy + 1.5, is - 3, is - 3, Math.max(1.5, ir - 1));
    ctx.strokeStyle = 'rgba(255, 198, 128, 0.72)';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  } else if (a.charId === 'izanagi') {
    // 左下微小碧玉勾玉光点
    ctx.fillStyle = 'rgba(155, 242, 234, 0.85)';
    ctx.beginPath();
    ctx.arc(x + pad * 0.55, y + S - pad * 0.55, Math.max(1.1, S * 0.022), 0, Math.PI * 2);
    ctx.fill();
  }

  // 内嵌状态条
  if (a.showBars) {
    const bw = is - 4;
    const bx = ix + 2;
    const hpH = Math.max(3.2, S * 0.085);
    const resH = a.isClone ? 0 : a.charId === 'throne' ? Math.max(4.2, S * 0.1) : Math.max(2.2, S * 0.05);
    const gap = resH ? 1 : 0;
    const by = iy + is - 2 - hpH - gap - resH;
    ctx.fillStyle = 'rgba(4, 7, 11, 0.85)';
    ctx.fillRect(bx - 1, by - 1, bw + 2, hpH + gap + resH + 2);
    const tr = Math.max(0, Math.min(1, a.trailHp / a.maxHp));
    const hr = Math.max(0, Math.min(1, a.hp / a.maxHp));
    if (tr > hr) {
      ctx.fillStyle = 'rgba(255, 240, 225, 0.9)';
      ctx.fillRect(bx, by, bw * tr, hpH);
    }
    const hg = ctx.createLinearGradient(0, by, 0, by + hpH);
    if (a.team === 'player') {
      hg.addColorStop(0, '#6ff0a8');
      hg.addColorStop(1, '#23a061');
    } else {
      hg.addColorStop(0, '#ff7a72');
      hg.addColorStop(1, '#b8302e');
    }
    ctx.fillStyle = hg;
    ctx.fillRect(bx, by, bw * hr, hpH);
    if (a.maxHp > 300) {
      ctx.fillStyle = 'rgba(4, 7, 11, 0.6)';
      const n = Math.min(14, Math.floor(a.maxHp / 300));
      for (let t = 1; t <= n; t++) {
        const tx = bx + bw * ((t * 300) / a.maxHp);
        if (tx < bx + bw - 1) ctx.fillRect(tx, by, 1, hpH);
      }
    }
    const ry = by + hpH + gap;
    if (a.charId === 'throne' && !a.isClone) {
      const half = (bw - 1) / 2;
      const punch = a.throneMode === 'punch';
      ctx.fillStyle = punch ? '#c7823a' : 'rgba(70, 58, 48, 0.8)';
      ctx.fillRect(bx, ry, half, resH);
      ctx.fillStyle = !punch ? '#c23a36' : 'rgba(70, 50, 52, 0.8)';
      ctx.fillRect(bx + half + 1, ry, half, resH);
      ctx.fillStyle = punch ? '#ffe2b0' : '#ffc1b6';
      ctx.fillRect(punch ? bx : bx + half + 1, ry + resH - 1.2, half * a.throneCharge, 1.2);
      if (resH >= 6) {
        ctx.font = `700 ${Math.min(8.5, resH * 0.92).toFixed(1)}px "HengtianSans", sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillStyle = punch ? '#fff8ec' : 'rgba(220,210,200,0.55)';
        ctx.fillText('拳', bx + half / 2, ry + resH / 2);
        ctx.fillStyle = !punch ? '#fff2ee' : 'rgba(220,200,200,0.55)';
        ctx.fillText('炮', bx + half * 1.5 + 1, ry + resH / 2);
      }
    } else if (a.rage) {
      ctx.fillStyle = 'rgba(40, 14, 12, 0.9)';
      ctx.fillRect(bx, ry, bw, resH);
      const g2 = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g2.addColorStop(0, '#e53935');
      g2.addColorStop(1, '#ffb300');
      ctx.fillStyle = g2;
      ctx.fillRect(bx, ry, bw * a.rageRatio, resH);
    } else if (a.maxMana > 0 && !a.isClone) {
      ctx.fillStyle = 'rgba(14, 24, 38, 0.9)';
      ctx.fillRect(bx, ry, bw, resH);
      const g3 = ctx.createLinearGradient(bx, 0, bx + bw, 0);
      g3.addColorStop(0, def.theme.manaFill[0]);
      g3.addColorStop(1, def.theme.manaFill[1]);
      ctx.fillStyle = g3;
      ctx.fillRect(bx, ry, bw * Math.max(0, Math.min(1, a.mana / a.maxMana)), resH);
    }
  }

  if (a.switchFlash > 0.05 && a.charId === 'throne') {
    rr(ctx, x - 2, y - 2, S + 4, S + 4, r + 2);
    ctx.strokeStyle = a.throneMode === 'cannon' ? `rgba(255,130,115,${a.switchFlash * 0.7})` : `rgba(242,193,133,${a.switchFlash * 0.7})`;
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.restore();
}

/** 悬停 / 选中时在棋子上方显示名牌 */
export function drawNameTag(ctx: CanvasRenderingContext2D, cx: number, topY: number, text: string, team: 'player' | 'enemy') {
  ctx.save();
  ctx.font = '700 12px "HengtianSerif", "HengtianSans", serif';
  const w = ctx.measureText(text).width + 16;
  const h = 19;
  const x = cx - w / 2;
  const y = topY - h - 6;
  rr(ctx, x, y, w, h, 4);
  ctx.fillStyle = 'rgba(9, 13, 20, 0.9)';
  ctx.fill();
  ctx.strokeStyle = team === 'player' ? 'rgba(90, 220, 170, 0.7)' : 'rgba(240, 110, 100, 0.7)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = '#eef3f8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, cx, y + h / 2 + 0.5);
  ctx.restore();
}
