// 19 竖屏短视频（2020s）：画面突然收窄成 9:16，两侧黑边，虚构 App 界面，点赞与评论往上飘，进度条走完正好过画框
import type { Ctx } from '../kit/canvas';
import { seg, smooth, easeOutBack, easeInOut, TAU, rng, lerp } from './_util';
import { drawPelican } from '../rig/pelican';
import { drawTitle } from '../kit/titlecard';
import { F, font } from '../kit/fonts';
import { type Scene, stdPose, P0, K0, W, H } from './common';

const COMMENTS = [
  '前排！', '好家伙', '第19个时代了还在骑', '鹈鹕：累了', '它的腿怎么够到脚踏的', '求BGM', '已三刷', '艺术史钉子户',
  '哈哈哈哈哈哈', '原来这就是鹈鹕测试', '关注了，等第20集', '这车没有链条吧', '下一个时代见', '建议申遗',
];

function heart(g: Ctx, x: number, y: number, s: number, col: string) {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.fillStyle = col;
  g.beginPath();
  g.moveTo(0, 10);
  g.bezierCurveTo(-26, -8, -14, -30, 0, -16);
  g.bezierCurveTo(14, -30, 26, -8, 0, 10);
  g.fill();
  g.restore();
}

export const vertical: Scene = {
  key: 'vertical',
  render(g, u, t) {
    const speed = 240;
    const cam = speed * u;
    // 竖屏收窄
    const k = easeInOut(seg(u, 0.05, 0.55));
    const CW = (H * 9) / 16;
    const cx = W / 2;
    const half = lerp(W / 2, CW / 2, k);
    const L = cx - half;
    const R = cx + half;
    // 内容（马卡龙扁平插画）
    const sk = g.createLinearGradient(0, 0, 0, H);
    sk.addColorStop(0, '#ffd6c8');
    sk.addColorStop(0.55, '#e8d0ff');
    sk.addColorStop(1, '#c8f0ec');
    g.fillStyle = sk;
    g.fillRect(0, 0, W, H);
    g.fillStyle = '#fff4f0';
    for (let i = -1; i < 6; i++) {
      const x = i * 420 - ((cam * 0.3) % 420);
      g.beginPath();
      g.roundRect(x, 260 + (i % 2) * 60, 180, 56, 28);
      g.fill();
    }
    g.fillStyle = '#c9b8f0';
    for (let i = -1; i < 14; i++) {
      const x = i * 160 - ((cam * 0.5) % 160);
      const h = 120 + ((i * 53) % 5) * 40;
      g.beginPath();
      g.roundRect(x, P0.y - h, 120, h + 10, [16, 16, 0, 0]);
      g.fill();
    }
    g.fillStyle = '#ffb8c8';
    g.fillRect(0, P0.y, W, H - P0.y);
    g.fillStyle = '#ff9ab0';
    for (let i = 0; i < 30; i++) g.fillRect(((i * 120 - cam) % 3600 + 3600) % 3600 - 100, P0.y + 40, 60, 10);
    const p = stdPose(t, speed);
    g.save();
    g.translate(P0.x, P0.y);
    g.scale(K0, K0);
    drawPelican(g, p, {
      body: '#ffffff', wing: '#e6e0ff', neck: '#ffffff', head: '#ffffff', beak: '#ffc94a', pouch: '#ffa07a', tail: '#b8b0e8',
      leg: '#ff8a5a', legFar: '#e0704a', foot: '#ff8a5a', frame: '#5ac8c0', frameFar: '#3a9a94', tire: '#3a2a4a', spoke: '#3a2a4a', spokes: 5, hub: '#ff6a8a',
      saddle: '#3a2a4a', stroke: '#3a2a4a', lw: 4.5, frameW: 8, tireW: 9, spokeW: 2, legW: 7, eye: 'cute',
    });
    // 腮红
    g.fillStyle = 'rgba(255,120,150,0.5)';
    g.beginPath();
    g.ellipse(p.head[0] + 4, p.head[1] + 10, 7, 4, 0, 0, TAU);
    g.fill();
    g.restore();
    // App 界面（只在竖屏内）
    g.save();
    g.beginPath();
    g.rect(L, 0, R - L, H);
    g.clip();
    const ui = smooth(seg(u, 0.4, 0.7));
    g.globalAlpha = ui;
    g.fillStyle = '#fff';
    g.font = font(28, F.sans, 700);
    g.textAlign = 'center';
    g.fillStyle = 'rgba(255,255,255,0.7)';
    g.fillText('关注', cx - 60, 60);
    g.fillStyle = '#fff';
    g.fillText('推荐', cx + 60, 60);
    g.fillRect(cx + 44, 72, 32, 4);
    g.textAlign = 'left';
    // 右侧按钮列
    const bx = R - 70;
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(bx, 430, 34, 0, TAU);
    g.fill();
    g.fillStyle = '#ffd6c8';
    g.beginPath();
    g.arc(bx, 430, 29, 0, TAU);
    g.fill();
    g.fillStyle = '#ff2a5a';
    g.beginPath();
    g.arc(bx, 466, 13, 0, TAU);
    g.fill();
    g.fillStyle = '#fff';
    g.font = font(22, F.sans, 900);
    g.textAlign = 'center';
    g.fillText('+', bx, 474);
    const tap = u > 2.0 ? Math.exp(-(u - 2.0) * 3) : 0;
    const likes = Math.floor(88000 + Math.max(0, u - 0.5) * 21000 + (u > 2.0 ? 120000 : 0));
    heart(g, bx, 556, 1.7 + tap * 0.8, u > 2.0 ? '#ff2a5a' : '#ffffff');
    g.fillStyle = '#fff';
    g.font = font(20, F.sans, 700);
    g.fillText(`${(likes / 10000).toFixed(1)}万`, bx, 600);
    g.beginPath();
    g.ellipse(bx, 666, 26, 22, 0, 0, TAU);
    g.fill();
    g.fillStyle = '#c8b0e0';
    for (let d = -1; d <= 1; d++) {
      g.beginPath();
      g.arc(bx + d * 10, 666, 3, 0, TAU);
      g.fill();
    }
    g.fillStyle = '#fff';
    g.fillText(`${Math.floor(3000 + u * 900)}`, bx, 712);
    g.beginPath();
    g.moveTo(bx - 22, 790);
    g.lineTo(bx + 24, 770);
    g.lineTo(bx - 2, 812);
    g.closePath();
    g.fill();
    g.fillText('分享', bx, 840);
    // 唱片
    g.save();
    g.translate(bx, 900);
    g.rotate(t * 2);
    g.fillStyle = '#222';
    g.beginPath();
    g.arc(0, 0, 30, 0, TAU);
    g.fill();
    g.fillStyle = '#ffb8c8';
    g.beginPath();
    g.arc(0, 0, 12, 0, TAU);
    g.fill();
    g.restore();
    // 左下文案
    g.textAlign = 'left';
    g.fillStyle = '#fff';
    g.shadowColor = 'rgba(0,0,0,0.35)';
    g.shadowBlur = 6;
    g.font = font(28, F.sans, 900);
    g.fillText('@鹈鹕本鹕', L + 24, 880);
    g.font = font(22, F.sans, 600);
    g.fillText('第 19 个时代，依旧在骑 #鹈鹕测试', L + 24, 916);
    const mq = '♪ 原声 - 鹈鹕本鹕 · 千年骑行原声带   ';
    g.save();
    g.beginPath();
    g.rect(L + 24, 928, 330, 40);
    g.clip();
    g.font = font(20, F.sans, 500);
    const mw = g.measureText(mq).width;
    const off = (u * 80) % mw;
    g.fillText(mq + mq, L + 24 - off, 956);
    g.restore();
    g.shadowBlur = 0;
    // 飘字评论
    for (let i = 0; i < COMMENTS.length; i++) {
      const born = 0.6 + i * 0.36;
      const age = u - born;
      if (age < 0 || age > 2.6) continue;
      const y = 820 - age * 170;
      const a = Math.min(1, age * 4) * (1 - seg(age, 2.0, 2.6));
      g.globalAlpha = a * ui;
      g.font = font(22, F.sans, 600);
      const w = g.measureText(COMMENTS[i]).width + 64;
      g.fillStyle = 'rgba(0,0,0,0.32)';
      g.beginPath();
      g.roundRect(L + 20, y - 30, w, 42, 21);
      g.fill();
      g.fillStyle = ['#ffd6e0', '#d0f0ff', '#fff2b0', '#e0d8ff'][i % 4];
      g.beginPath();
      g.arc(L + 42, y - 9, 13, 0, TAU);
      g.fill();
      g.fillStyle = '#fff';
      g.fillText(COMMENTS[i], L + 62, y);
    }
    g.globalAlpha = ui;
    // 双击点赞（强拍）
    if (tap > 0.02) {
      const s = easeOutBack(seg(u, 2.0, 2.25)) * 5;
      g.globalAlpha = Math.min(1, tap * 1.4);
      heart(g, cx + 40, 420 - (u - 2.0) * 60, s, '#ff2a5a');
      const r = rng(9);
      for (let i = 0; i < 10; i++) {
        const age = u - 2.0 - i * 0.08;
        if (age < 0) continue;
        g.globalAlpha = Math.max(0, 1 - age * 0.7);
        heart(g, bx - 10 + Math.sin(age * 4 + i) * 24, 540 - age * 260, 0.8 + r() * 0.6, ['#ff2a5a', '#ff8ab0', '#ffd23a'][i % 3]);
      }
    }
    g.globalAlpha = 1;
    // 进度条：走完时正好过画框
    const prog = Math.min(1, Math.max(0, u / 6));
    g.fillStyle = 'rgba(255,255,255,0.3)';
    g.fillRect(L, H - 8, R - L, 4);
    g.fillStyle = '#fff';
    g.fillRect(L, H - 8, (R - L) * prog, 4);
    g.beginPath();
    g.arc(L + (R - L) * prog, H - 6, 7, 0, TAU);
    g.fill();
    g.restore();
    // 两侧黑边
    g.fillStyle = '#000';
    g.fillRect(0, 0, L, H);
    g.fillRect(R, 0, W - R, H);
    drawTitle(g, 18, u, 'vertical', L + 24, 110);
  },
};
