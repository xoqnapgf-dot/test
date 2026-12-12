import { FloatingText, Particle, Projectile, VfxEffect } from '../../types/game';
import { rr } from './tokens';

export interface Px {
  (gx: number, gy: number): { x: number; y: number };
}

export function drawProjectile(ctx: CanvasRenderingContext2D, toPx: Px, cell: number, p: Projectile) {
  if (p.trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < p.trail.length; i++) {
      const a = toPx(p.trail[i - 1].x, p.trail[i - 1].y);
      const b = toPx(p.trail[i].x, p.trail[i].y);
      const f = i / p.trail.length;
      if (p.kind === 'izanagi_spear') {
        ctx.strokeStyle = `rgba(110, 236, 228, ${(f * 0.65).toFixed(3)})`;
        ctx.lineWidth = 5.2 * f;
      } else {
        ctx.strokeStyle = `rgba(255, 178, 96, ${(f * 0.42).toFixed(3)})`;
        ctx.lineWidth = 3.2 * f;
      }
      ctx.beginPath();
      ctx.moveTo(a.x, a.y);
      ctx.lineTo(b.x, b.y);
      ctx.stroke();
    }
    ctx.restore();
  }

  const pos = toPx(p.x, p.y);
  ctx.save();
  ctx.translate(pos.x, pos.y);
  ctx.rotate(p.rotation);

  if (p.kind === 'izanagi_spear') {
    const len = cell * 0.56;
    // 外层青碧水晕
    ctx.save();
    ctx.shadowColor = 'rgba(95, 224, 216, 0.85)';
    ctx.shadowBlur = 10;
    const g = ctx.createLinearGradient(-len * 0.65, 0, len * 0.65, 0);
    g.addColorStop(0, 'rgba(63, 174, 168, 0)');
    g.addColorStop(0.45, '#47ccc4');
    g.addColorStop(0.82, '#c8fffc');
    g.addColorStop(1, '#ffffff');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(len * 0.65, 0);
    ctx.lineTo(len * 0.02, -len * 0.16);
    ctx.lineTo(-len * 0.65, 0);
    ctx.lineTo(len * 0.02, len * 0.16);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    // 缠绕水环
    ctx.strokeStyle = 'rgba(224, 255, 252, 0.75)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(-len * 0.08, 0, len * 0.08, len * 0.2, 0, 0, Math.PI * 2);
    ctx.stroke();
  } else {
    // 饱满立体旋转胡萝卜
    const len = cell * 0.38;
    const cg = ctx.createLinearGradient(-len * 0.4, -len * 0.2, len * 0.55, len * 0.2);
    cg.addColorStop(0, '#ffc46e');
    cg.addColorStop(0.5, '#f07d24');
    cg.addColorStop(1, '#c94c14');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(len * 0.6, 0);
    ctx.quadraticCurveTo(len * 0.08, -len * 0.27, -len * 0.34, -len * 0.2);
    ctx.quadraticCurveTo(-len * 0.48, 0, -len * 0.34, len * 0.2);
    ctx.quadraticCurveTo(len * 0.08, len * 0.27, len * 0.6, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(62, 22, 6, 0.65)';
    ctx.lineWidth = 0.9;
    ctx.stroke();
    // 萝卜纹理与高光
    ctx.strokeStyle = 'rgba(255, 232, 194, 0.65)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(len * 0.26, -len * 0.07);
    ctx.lineTo(-len * 0.14, -len * 0.11);
    ctx.stroke();
    // 翠绿三叶缨
    for (const [ang, col] of [
      [-0.55, '#47b34a'],
      [0, '#72e06b'],
      [0.55, '#47b34a'],
    ] as const) {
      ctx.save();
      ctx.translate(-len * 0.38, 0);
      ctx.rotate(ang);
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.ellipse(-len * 0.2, 0, len * 0.22, len * 0.085, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
}

/** 绘制黑铁雕刻+双金箍如意金箍棒（可供实战与预览画布共用） */
export function drawJinguBang(ctx: CanvasRenderingContext2D, x: number, bottomY: number, width: number, height: number, alpha: number) {
  ctx.save();
  ctx.globalAlpha = alpha;
  // 外层金红气晕
  const halo = ctx.createLinearGradient(x - width * 1.35, 0, x + width * 1.35, 0);
  halo.addColorStop(0, 'rgba(216, 82, 48, 0)');
  halo.addColorStop(0.32, 'rgba(245, 178, 62, 0.42)');
  halo.addColorStop(0.5, 'rgba(255, 245, 205, 0.65)');
  halo.addColorStop(0.68, 'rgba(245, 178, 62, 0.42)');
  halo.addColorStop(1, 'rgba(216, 82, 48, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(x - width * 1.35, bottomY - height, width * 2.7, height);

  // 玄铁棍身
  const iron = ctx.createLinearGradient(x - width / 2, 0, x + width / 2, 0);
  iron.addColorStop(0, '#2c1e16');
  iron.addColorStop(0.3, '#6b3526');
  iron.addColorStop(0.52, '#c8603a');
  iron.addColorStop(0.75, '#4c261b');
  iron.addColorStop(1, '#1e140f');
  ctx.fillStyle = iron;
  ctx.fillRect(x - width / 2, bottomY - height, width, height);

  // 鎏金端箍与装饰环
  const gold = ctx.createLinearGradient(x - width * 0.62, 0, x + width * 0.62, 0);
  gold.addColorStop(0, '#966016');
  gold.addColorStop(0.35, '#ffd470');
  gold.addColorStop(0.55, '#fff6d4');
  gold.addColorStop(0.8, '#d9962b');
  gold.addColorStop(1, '#7a4b10');
  ctx.fillStyle = gold;
  const capH = Math.max(8, width * 0.78);
  rr(ctx, x - width * 0.6, bottomY - capH, width * 1.2, capH, 2);
  ctx.fill();
  ctx.fillRect(x - width * 0.56, bottomY - capH - width * 0.42, width * 1.12, Math.max(3, width * 0.2));
  ctx.fillRect(x - width * 0.54, bottomY - height * 0.42, width * 1.08, Math.max(3, width * 0.22));
  // 炽白竖向高光
  ctx.fillStyle = 'rgba(255, 250, 232, 0.78)';
  ctx.fillRect(x - width * 0.08, bottomY - height, Math.max(1.5, width * 0.14), height);
  ctx.restore();
}

export function drawVfx(ctx: CanvasRenderingContext2D, toPx: Px, cell: number, v: VfxEffect, time: number) {
  const t = Math.max(0, Math.min(1, v.elapsed / v.duration));
  const pos = toPx(v.x, v.y);
  const A = 1 - t;
  ctx.save();

  switch (v.kind) {
    case 'wukong_charge':
    case 'izanagi_charge': {
      const isWk = v.kind === 'wukong_charge';
      const col = isWk ? '255, 212, 122' : '142, 244, 236';
      const s = cell * v.radius * (1.42 - t * 0.78);
      ctx.translate(pos.x, pos.y);
      ctx.rotate((isWk ? 1 : -1) * t * Math.PI * 0.55);
      ctx.strokeStyle = `rgba(${col}, ${(A * 0.95).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      rr(ctx, -s / 2, -s / 2, s, s, s * 0.2);
      ctx.stroke();
      ctx.rotate(Math.PI / 4);
      ctx.strokeStyle = `rgba(${col}, ${(A * 0.5).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      rr(ctx, -s * 0.36, -s * 0.36, s * 0.72, s * 0.72, s * 0.14);
      ctx.stroke();
      break;
    }

    case 'wukong_slash': {
      const tp = toPx(v.tx ?? v.x, v.ty ?? v.y);
      const k = Math.min(1, t * 2.6);
      const ex = pos.x + (tp.x - pos.x) * k;
      const ey = pos.y + (tp.y - pos.y) * k;
      // 玄铁金箍伸棒残影
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(200, 75, 54, ${(A * 0.65).toFixed(3)})`;
      ctx.lineWidth = (1 - t * 0.45) * cell * 0.16;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 224, 134, ${A.toFixed(3)})`;
      ctx.lineWidth = (1 - t * 0.5) * cell * 0.08;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      // 双层月牙挥击弧
      ctx.translate(tp.x, tp.y);
      ctx.rotate(v.angle ?? 0);
      ctx.strokeStyle = `rgba(216, 82, 48, ${(A * 0.8).toFixed(3)})`;
      ctx.lineWidth = A * cell * 0.18;
      ctx.beginPath();
      ctx.arc(-cell * 0.14, 0, v.radius * cell * (0.48 + t * 0.34), -1.12, 1.12);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 240, 178, ${A.toFixed(3)})`;
      ctx.lineWidth = A * cell * 0.09;
      ctx.beginPath();
      ctx.arc(-cell * 0.1, 0, v.radius * cell * (0.5 + t * 0.36), -0.95, 0.95);
      ctx.stroke();
      break;
    }

    case 'wukong_slam_pillar': {
      const a = 1 - Math.pow(t, 1.75);
      const dropEase = Math.min(1, t / 0.14);
      const r = v.radius * cell * (0.28 + (1 - Math.pow(1 - t, 2.6)) * 0.92);
      const sw = cell * 0.4 * (1 - t * 0.25);
      const sh = cell * 3.8;
      const bottomY = pos.y + cell * 0.08 - (1 - dropEase) * cell * 2.2;

      // 落地核心炽光
      const fg = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r * 0.85);
      fg.addColorStop(0, `rgba(255, 249, 218, ${(a * 0.92).toFixed(3)})`);
      fg.addColorStop(0.45, `rgba(242, 166, 52, ${(a * 0.44).toFixed(3)})`);
      fg.addColorStop(1, 'rgba(200, 75, 54, 0)');
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.85, 0, Math.PI * 2);
      ctx.fill();

      // 双层金色震荡气环
      ctx.strokeStyle = `rgba(255, 224, 130, ${a.toFixed(3)})`;
      ctx.lineWidth = A * 6.5;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + cell * 0.1, r, r * 0.62, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(216, 86, 52, ${(a * 0.72).toFixed(3)})`;
      ctx.lineWidth = A * 3;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + cell * 0.1, r * 0.68, r * 0.42, 0, 0, Math.PI * 2);
      ctx.stroke();

      // 玄铁双金箍巨棒
      drawJinguBang(ctx, pos.x, bottomY, sw, sh, a);
      break;
    }

    case 'wukong_crack': {
      const a = A * 0.78;
      const r = v.radius * cell;
      ctx.translate(pos.x, pos.y + cell * 0.1);
      // 暗色裂坑
      const cg = ctx.createRadialGradient(0, 0, 0, 0, 0, r * 0.85);
      cg.addColorStop(0, `rgba(18, 12, 8, ${(a * 0.65).toFixed(3)})`);
      cg.addColorStop(1, 'rgba(18, 12, 8, 0)');
      ctx.fillStyle = cg;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.85, r * 0.56, 0, 0, Math.PI * 2);
      ctx.fill();
      // 炽金余烬裂纹
      for (let i = 0; i < 8; i++) {
        const an = (i / 8) * Math.PI * 2 + 0.25;
        const m = r * (0.42 + (i % 2) * 0.16);
        const e = r * (0.78 + (i % 3) * 0.11);
        ctx.strokeStyle = `rgba(245, 174, 58, ${a.toFixed(3)})`;
        ctx.lineWidth = 2.4 * (1 - t * 0.45);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(an + 0.16) * m, Math.sin(an + 0.16) * m * 0.68);
        ctx.lineTo(Math.cos(an - 0.08) * e, Math.sin(an - 0.08) * e * 0.68);
        ctx.stroke();
        ctx.strokeStyle = `rgba(255, 242, 198, ${(a * 0.65).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.stroke();
      }
      break;
    }

    case 'wukong_hair_burst': {
      const r = v.radius * cell * (0.25 + (1 - Math.pow(1 - t, 2.4)) * 0.95);
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r);
      g.addColorStop(0, `rgba(255, 246, 206, ${(A * 0.85).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(245, 184, 66, ${(A * 0.36).toFixed(3)})`);
      g.addColorStop(1, 'rgba(232, 164, 52, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 224, 130, ${(A * 0.95).toFixed(3)})`;
      ctx.lineWidth = 2.8 * (1 - t * 0.55);
      ctx.stroke();
      break;
    }

    case 'wukong_hair_arc': {
      const tp = toPx(v.tx ?? v.x, v.ty ?? v.y);
      const mx = (pos.x + tp.x) / 2;
      const my = (pos.y + tp.y) / 2 - cell * 0.72;
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(245, 178, 56, ${(A * 0.72).toFixed(3)})`;
      ctx.lineWidth = 4 * A;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.quadraticCurveTo(mx, my, tp.x, tp.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(255, 248, 214, ${A.toFixed(3)})`;
      ctx.lineWidth = 1.6 * A;
      ctx.stroke();
      // 沿弧线飞行的金光节点
      const u = Math.min(1, t * 1.4);
      const qx = (1 - u) * (1 - u) * pos.x + 2 * (1 - u) * u * mx + u * u * tp.x;
      const qy = (1 - u) * (1 - u) * pos.y + 2 * (1 - u) * u * my + u * u * tp.y;
      ctx.fillStyle = '#fff9de';
      ctx.beginPath();
      ctx.arc(qx, qy, 4 * A, 0, Math.PI * 2);
      ctx.fill();
      break;
    }

    case 'throne_fist': {
      const r = v.radius * cell * (0.28 + (1 - Math.pow(1 - t, 2.5)) * 0.78);
      ctx.translate(pos.x, pos.y);
      ctx.rotate(v.angle ?? 0);
      // 方形重装冲击波
      ctx.strokeStyle = `rgba(242, 193, 133, ${A.toFixed(3)})`;
      ctx.lineWidth = A * 5;
      rr(ctx, -r * 0.72, -r * 0.72, r * 1.44, r * 1.44, r * 0.22);
      ctx.stroke();
      // 铁拳轮廓虚影
      const fx = -r * 0.35 + t * r * 0.42;
      ctx.fillStyle = `rgba(255, 224, 176, ${(A * 0.55).toFixed(3)})`;
      rr(ctx, fx - r * 0.28, -r * 0.32, r * 0.5, r * 0.64, r * 0.14);
      ctx.fill();
      // 十字气刃
      ctx.strokeStyle = `rgba(255, 244, 218, ${A.toFixed(3)})`;
      ctx.lineWidth = A * 6.5;
      ctx.beginPath();
      ctx.arc(-r * 0.18, 0, r * 0.68, -0.92, 0.92);
      ctx.stroke();
      break;
    }

    case 'throne_beam': {
      const tp = toPx(v.tx ?? v.x, v.ty ?? v.y);
      const a = 1 - Math.pow(t, 1.55);
      const w = cell * 0.38 * (1 - t * 0.62);
      const dx = tp.x - pos.x;
      const dy = tp.y - pos.y;
      const dist = Math.hypot(dx, dy) || 1;
      const ang = Math.atan2(dy, dx);

      ctx.lineCap = 'round';
      for (const [col, lw] of [
        [`rgba(218, 48, 42, ${(a * 0.45).toFixed(3)})`, w * 2.5],
        [`rgba(232, 74, 58, ${(a * 0.82).toFixed(3)})`, w * 1.5],
        [`rgba(255, 178, 120, ${(a * 0.95).toFixed(3)})`, w * 0.85],
        [`rgba(255, 252, 244, ${a.toFixed(3)})`, w * 0.38],
      ] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = lw;
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.lineTo(tp.x, tp.y);
        ctx.stroke();
      }
      // 缠绕光束的炽能波形丝
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(ang);
      ctx.strokeStyle = `rgba(255, 224, 170, ${(a * 0.8).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      const segs = 16;
      for (let i = 0; i <= segs; i++) {
        const f = i / segs;
        const amp = Math.sin(f * Math.PI) * w * 0.85;
        const sy = Math.sin(f * Math.PI * 5 - t * 18) * amp;
        if (i === 0) ctx.moveTo(0, 0);
        else ctx.lineTo(f * dist, sy);
      }
      ctx.stroke();
      // 炮口椭圆反冲环
      ctx.strokeStyle = `rgba(255, 204, 168, ${(a * 0.9).toFixed(3)})`;
      ctx.lineWidth = 2.2 * a;
      ctx.beginPath();
      ctx.ellipse(cell * 0.14 * t, 0, w * 0.36, w * (1.1 + t * 0.9), 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      break;
    }

    case 'throne_blast': {
      const r = v.radius * cell * (0.28 + (1 - Math.pow(1 - t, 2.4)) * 0.84);
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r);
      g.addColorStop(0, `rgba(255, 248, 232, ${(A * 0.95).toFixed(3)})`);
      g.addColorStop(0.38, `rgba(242, 96, 66, ${(A * 0.72).toFixed(3)})`);
      g.addColorStop(0.75, `rgba(170, 36, 32, ${(A * 0.25).toFixed(3)})`);
      g.addColorStop(1, 'rgba(170, 36, 32, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(255, 196, 152, ${(A * 0.85).toFixed(3)})`;
      ctx.lineWidth = 2.2 * A;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.92, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'throne_shift': {
      const ringT = Math.min(1, t * 1.45);
      const r = cell * (0.48 + ringT * 0.26);
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(t * Math.PI * 0.65);
      ctx.strokeStyle = v.color;
      ctx.globalAlpha = Math.max(0, (1 - ringT) * 0.85);
      ctx.lineWidth = 1.6;
      ctx.setLineDash([4, 3]);
      rr(ctx, -r, -r, r * 2, r * 2, r * 0.2);
      ctx.stroke();
      ctx.restore();
      if (v.label) {
        const la = t < 0.65 ? 1 : (1 - t) / 0.35;
        const ly = pos.y + cell * 0.56 + t * 5;
        ctx.globalAlpha = la * 0.92;
        ctx.font = '700 10px "HengtianSans", sans-serif';
        const lw = ctx.measureText(v.label).width + 10;
        rr(ctx, pos.x - lw / 2, ly - 7, lw, 14, 3);
        ctx.fillStyle = 'rgba(12, 16, 22, 0.86)';
        ctx.fill();
        ctx.strokeStyle = v.color;
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = v.color;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(v.label, pos.x, ly + 0.5);
      }
      break;
    }

    case 'izanagi_splash': {
      const r = v.radius * cell * (0.22 + t * 0.85);
      ctx.strokeStyle = `rgba(148, 248, 240, ${A.toFixed(3)})`;
      ctx.lineWidth = 2.4 * (1 - t * 0.5);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = `rgba(232, 255, 252, ${(A * 0.7).toFixed(3)})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'yutu_carrot_hit': {
      const r = v.radius * cell * (0.25 + t * 0.8);
      ctx.strokeStyle = `rgba(255, 164, 78, ${A.toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.stroke();
      // 4 片飞溅橙星
      ctx.fillStyle = `rgba(114, 224, 107, ${A.toFixed(3)})`;
      for (let i = 0; i < 4; i++) {
        const an = (i * Math.PI) / 2 + 0.4;
        ctx.beginPath();
        ctx.arc(pos.x + Math.cos(an) * r, pos.y + Math.sin(an) * r, 2.2 * A, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'izanagi_tide_ring': {
      // 与判定严格一致：切比雪夫 1 格 → 3×3 圆角方形碧海潮池
      const a = 1 - Math.pow(t, 1.45);
      const half = (v.radius + 0.35) * cell * (0.42 + 0.58 * (1 - Math.pow(1 - t, 3)));
      const g = ctx.createRadialGradient(pos.x, pos.y, half * 0.08, pos.x, pos.y, half * 1.28);
      g.addColorStop(0, `rgba(226, 255, 252, ${(a * 0.46).toFixed(3)})`);
      g.addColorStop(0.55, `rgba(56, 196, 188, ${(a * 0.36).toFixed(3)})`);
      g.addColorStop(0.88, `rgba(170, 248, 244, ${(a * 0.44).toFixed(3)})`);
      g.addColorStop(1, 'rgba(56, 196, 188, 0)');
      ctx.fillStyle = g;
      rr(ctx, pos.x - half, pos.y - half, half * 2, half * 2, half * 0.28);
      ctx.fill();
      ctx.strokeStyle = `rgba(226, 255, 252, ${(a * 0.94).toFixed(3)})`;
      ctx.lineWidth = 2.6 * (1 - t * 0.45);
      ctx.stroke();

      // 旋涡三道白沫浪臂 + 勾玉光珠
      ctx.save();
      ctx.translate(pos.x, pos.y);
      ctx.rotate(t * Math.PI * 2.4);
      for (let k = 0; k < 3; k++) {
        ctx.rotate((Math.PI * 2) / 3);
        ctx.strokeStyle = `rgba(235, 255, 254, ${(a * 0.8).toFixed(3)})`;
        ctx.lineWidth = 2.5 * (1 - t * 0.45);
        ctx.beginPath();
        ctx.arc(0, 0, half * 0.62, 0, Math.PI * 0.85);
        ctx.stroke();
        ctx.fillStyle = `rgba(168, 255, 244, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(half * 0.62, 0, 3.6 * (1 - t * 0.3), 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 中心升起半透明「天沼矛」虚影
      if (t < 0.72) {
        const sa = Math.sin((t / 0.72) * Math.PI) * 0.82;
        const sh = cell * 1.9;
        const sy = pos.y - cell * 0.1 - t * cell * 0.28;
        ctx.strokeStyle = `rgba(218, 255, 252, ${sa.toFixed(3)})`;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pos.x, sy + cell * 0.35);
        ctx.lineTo(pos.x, sy - sh);
        ctx.stroke();
        ctx.fillStyle = `rgba(240, 255, 255, ${sa.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(pos.x, sy - sh - cell * 0.36);
        ctx.lineTo(pos.x + 6, sy - sh);
        ctx.lineTo(pos.x - 6, sy - sh);
        ctx.closePath();
        ctx.fill();
      }
      break;
    }

    case 'izanagi_heal_link': {
      // 从伊邪那岐流向最低血友军的翠玉净化水带
      const tp = toPx(v.tx ?? v.x, v.ty ?? v.y);
      const mx = (pos.x + tp.x) / 2;
      const my = (pos.y + tp.y) / 2 - cell * 0.55;
      const a = Math.sin(t * Math.PI);
      ctx.lineCap = 'round';
      ctx.strokeStyle = `rgba(92, 236, 186, ${(a * 0.55).toFixed(3)})`;
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.moveTo(pos.x, pos.y);
      ctx.quadraticCurveTo(mx, my, tp.x, tp.y);
      ctx.stroke();
      ctx.strokeStyle = `rgba(232, 255, 246, ${(a * 0.92).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.stroke();
      // 3 颗流动翠玉露珠
      for (let i = 0; i < 3; i++) {
        const u = Math.max(0, Math.min(1, t * 1.45 - i * 0.22));
        if (u <= 0 || u >= 1) continue;
        const qx = (1 - u) * (1 - u) * pos.x + 2 * (1 - u) * u * mx + u * u * tp.x;
        const qy = (1 - u) * (1 - u) * pos.y + 2 * (1 - u) * u * my + u * u * tp.y;
        ctx.fillStyle = '#eafff8';
        ctx.beginPath();
        ctx.arc(qx, qy, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'izanagi_purify': {
      const r = v.radius * cell;
      ctx.strokeStyle = `rgba(130, 245, 204, ${(A * 0.95).toFixed(3)})`;
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(pos.x, pos.y + cell * 0.28 - t * cell * 0.92, r * 0.72, r * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
      const g = ctx.createRadialGradient(pos.x, pos.y + cell * 0.16, 0, pos.x, pos.y + cell * 0.16, r);
      g.addColorStop(0, `rgba(195, 255, 236, ${(A * 0.45).toFixed(3)})`);
      g.addColorStop(1, 'rgba(80, 220, 180, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y + cell * 0.16, r, 0, Math.PI * 2);
      ctx.fill();
      // 微型净化十字星辉
      const sy = pos.y - cell * 0.1 - t * cell * 0.55;
      ctx.strokeStyle = `rgba(235, 255, 248, ${A.toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(pos.x - 5, sy);
      ctx.lineTo(pos.x + 5, sy);
      ctx.moveTo(pos.x, sy - 5);
      ctx.lineTo(pos.x, sy + 5);
      ctx.stroke();
      break;
    }

    case 'yutu_trail': {
      const s = v.radius * cell * (0.94 - t * 0.24);
      ctx.globalAlpha = A * 0.44;
      ctx.fillStyle = v.color;
      rr(ctx, pos.x - s / 2, pos.y - s / 2, s, s, s * 0.14);
      ctx.fill();
      ctx.strokeStyle = '#fff3e8';
      ctx.lineWidth = 1.1;
      ctx.stroke();
      break;
    }

    case 'yutu_rage_burst': {
      const r = v.radius * cell * (0.25 + (1 - Math.pow(1 - t, 2.2)) * 0.98);
      const g = ctx.createRadialGradient(pos.x, pos.y, 0, pos.x, pos.y, r);
      g.addColorStop(0, `rgba(255, 245, 208, ${(A * 0.92).toFixed(3)})`);
      g.addColorStop(0.5, `rgba(255, 102, 58, ${(A * 0.58).toFixed(3)})`);
      g.addColorStop(1, 'rgba(229, 57, 53, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
      ctx.fill();
      // 缝线爆裂虚环
      ctx.setLineDash([6, 4]);
      ctx.strokeStyle = `rgba(255, 212, 130, ${A.toFixed(3)})`;
      ctx.lineWidth = 2.8 * (1 - t * 0.45);
      ctx.beginPath();
      ctx.arc(pos.x, pos.y, r * 0.88, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'yutu_rage_fist': {
      const r = v.radius * cell * (0.32 + (1 - Math.pow(1 - t, 2.4)) * 0.84);
      ctx.translate(pos.x, pos.y);
      ctx.rotate(v.angle ?? 0);
      ctx.fillStyle = `rgba(255, 184, 76, ${(A * 0.88).toFixed(3)})`;
      ctx.beginPath();
      for (let i = 0; i < 16; i++) {
        const rad = i % 2 === 0 ? r * 0.78 : r * 0.28;
        const an = (i * Math.PI) / 8;
        if (i === 0) ctx.moveTo(Math.cos(an) * rad, Math.sin(an) * rad);
        else ctx.lineTo(Math.cos(an) * rad, Math.sin(an) * rad);
      }
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = `rgba(255, 248, 224, ${(A * 0.9).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.28, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = `rgba(244, 67, 54, ${A.toFixed(3)})`;
      ctx.lineWidth = 3.8 * (1 - t * 0.48);
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.9, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }

    case 'yutu_backflip_smoke': {
      const r = v.radius * cell;
      for (let i = 0; i < 6; i++) {
        const an = (i / 6) * Math.PI * 2 + time * 0.6;
        const d = r * (0.18 + t * 0.56);
        ctx.fillStyle = i % 2 === 0 ? `rgba(255, 240, 245, ${(A * 0.78).toFixed(3)})` : `rgba(255, 204, 218, ${(A * 0.62).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(pos.x + Math.cos(an) * d, pos.y + Math.sin(an) * d * 0.68, r * 0.3 * (1 - t * 0.38), 0, Math.PI * 2);
        ctx.fill();
      }
      break;
    }

    case 'death_shards': {
      const s = cell * 0.88 * (1 + t * 0.34);
      ctx.strokeStyle = v.color;
      ctx.globalAlpha = A * 0.85;
      ctx.lineWidth = 2;
      rr(ctx, pos.x - s / 2, pos.y - s / 2, s, s, s * 0.12);
      ctx.stroke();
      break;
    }

    case 'merge_star': {
      const a = 1 - Math.pow(t, 1.4);
      const is3 = v.star === 3;
      const bw = cell * (is3 ? 1.25 : 0.88) * (1 - t * 0.45);
      const g = ctx.createLinearGradient(pos.x - bw / 2, 0, pos.x + bw / 2, 0);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.5, is3 ? `rgba(255,224,128,${a * 0.76})` : `rgba(220,236,255,${a * 0.62})`);
      g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g;
      ctx.fillRect(pos.x - bw / 2, pos.y - cell * 3.8, bw, cell * 4.2);
      const s = v.radius * cell * (0.48 + t * 0.88);
      ctx.strokeStyle = is3 ? `rgba(255,220,115,${a})` : `rgba(232,242,252,${a})`;
      ctx.lineWidth = (is3 ? 3.8 : 2.6) * (1 - t * 0.48);
      rr(ctx, pos.x - s / 2, pos.y - s / 2, s, s, s * 0.15);
      ctx.stroke();
      break;
    }
  }

  ctx.restore();
}

export function drawParticle(ctx: CanvasRenderingContext2D, toPx: Px, p: Particle) {
  const t = p.life / p.maxLife;
  const pos = toPx(p.x, p.y);
  ctx.save();
  ctx.globalAlpha = Math.max(0, (1 - t) * p.alpha);
  ctx.fillStyle = p.color;
  ctx.strokeStyle = p.color;
  if (p.shape === 'spark') {
    const len = p.size * 2.4;
    ctx.translate(pos.x, pos.y);
    ctx.rotate(Math.atan2(p.vy, p.vx));
    ctx.lineWidth = Math.max(1.2, p.size * 0.62);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-len * 0.6, 0);
    ctx.lineTo(len * 0.6, 0);
    ctx.stroke();
  } else if (p.shape === 'hair') {
    ctx.translate(pos.x, pos.y);
    ctx.rotate(p.rotation ?? 0);
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, 0, p.size * 1.65, 0, Math.PI * 0.88);
    ctx.stroke();
  } else if (p.shape === 'shard') {
    ctx.translate(pos.x, pos.y);
    ctx.rotate(p.rotation ?? 0);
    ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.68);
  } else if (p.shape === 'drop') {
    ctx.translate(pos.x, pos.y);
    ctx.rotate(Math.atan2(p.vy, p.vx) + Math.PI / 2);
    const r = p.size * (1 - t * 0.3);
    ctx.beginPath();
    ctx.moveTo(0, -r * 1.3);
    ctx.quadraticCurveTo(r, 0, 0, r);
    ctx.quadraticCurveTo(-r, 0, 0, -r * 1.3);
    ctx.fill();
  } else {
    const r = p.shape === 'smoke' ? p.size * (0.75 + t * 0.92) : p.size * (1 - t * 0.35);
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFloatingText(ctx: CanvasRenderingContext2D, toPx: Px, cell: number, f: FloatingText) {
  const t = f.elapsed / f.duration;
  const alpha = t < 0.68 ? 1 : Math.max(0, 1 - (t - 0.68) / 0.32);
  const pop = t < 0.12 ? 0.72 + (t / 0.12) * 0.44 : 1.16 - Math.min(0.16, (t - 0.12) * 0.55);
  const pos = toPx(f.x, f.y);
  const size = Math.max(12, cell * 0.22) * f.scale * pop;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = `${f.kind === 'skill' ? 800 : 700} ${size.toFixed(1)}px "HengtianSans", sans-serif`;
  if (f.kind === 'status') {
    const w = ctx.measureText(f.text).width + 18;
    const h = size + 8;
    const cut = 5;
    ctx.beginPath();
    ctx.moveTo(pos.x - w / 2 + cut, pos.y - h / 2);
    ctx.lineTo(pos.x + w / 2, pos.y - h / 2);
    ctx.lineTo(pos.x + w / 2, pos.y + h / 2 - cut);
    ctx.lineTo(pos.x + w / 2 - cut, pos.y + h / 2);
    ctx.lineTo(pos.x - w / 2, pos.y + h / 2);
    ctx.lineTo(pos.x - w / 2, pos.y - h / 2 + cut);
    ctx.closePath();
    ctx.fillStyle = 'rgba(8, 12, 19, 0.88)';
    ctx.fill();
    ctx.strokeStyle = f.color;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  } else {
    ctx.fillStyle = 'rgba(4, 7, 12, 0.94)';
    ctx.fillText(f.text, pos.x + 1.4, pos.y + 1.4);
  }
  ctx.fillStyle = f.color;
  ctx.fillText(f.text, pos.x, pos.y);
  ctx.restore();
}
