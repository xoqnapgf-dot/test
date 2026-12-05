// 每个版块的时代风格标题卡（中文名 + 英文名 + 年代）。1080p 下中文 ≥ 52px。
import type { Ctx } from './canvas';
import { makeCanvas, ctx2d, memo } from './canvas';
import { F, font } from './fonts';
import { META } from '../beat/timeline';
import { seg, smooth, easeOutBack, noise1, clamp } from './math';

export type TitleVariant =
  | 'rock' | 'egypt' | 'rubbing' | 'ink' | 'maya' | 'mughal' | 'wayang' | 'ukiyo' | 'oil' | 'munch'
  | 'silent' | 'scope' | 'pixel' | 'chat' | 'vapor' | 'vertical' | 'code';

export const titleAlpha = (u: number) => smooth(seg(u, 0.2, 0.6)) * (1 - smooth(seg(u, 3.7, 4.25)));
export const titleIn = (u: number) => seg(u, 0.2, 0.75);

function spaced(g: Ctx, s: string, x: number, y: number, sp: number) {
  let cx = x;
  for (const ch of s) {
    g.fillText(ch, cx, y);
    cx += g.measureText(ch).width + sp;
  }
  return cx - x - sp;
}
function spacedW(g: Ctx, s: string, sp: number) {
  let w = 0;
  for (const ch of s) w += g.measureText(ch).width + sp;
  return w - sp;
}

function pixelText(text: string, px: number, color: string) {
  return memo(`pxt-${text}-${px}-${color}`, () => {
    const c = makeCanvas(text.length * px + 4, px + 6);
    const g = ctx2d(c);
    g.font = font(px, F.sans, 700);
    g.textBaseline = 'top';
    g.fillStyle = color;
    g.fillText(text, 1, 1);
    const img = g.getImageData(0, 0, c.width, c.height);
    for (let i = 3; i < img.data.length; i += 4) img.data[i] = img.data[i] > 110 ? 255 : 0;
    g.putImageData(img, 0, 0);
    return c;
  });
}

export function drawTitle(g: Ctx, i: number, u: number, v: TitleVariant, x = 70, y = 64, extra: { seal?: string } = {}) {
  const a = titleAlpha(u);
  if (a <= 0.001) return;
  const m = META[i];
  const k = titleIn(u);
  const no = String(i + 1).padStart(2, '0');
  g.save();
  g.globalAlpha = a;
  g.textBaseline = 'alphabetic';
  g.textAlign = 'left';
  switch (v) {
    case 'rock': {
      g.fillStyle = 'rgba(40,14,6,0.55)';
      g.beginPath();
      g.roundRect(x - 20, y + 8, 640, 150, 14);
      g.fill();
      g.font = font(60, F.serif, 900);
      for (let p = 0; p < 3; p++) {
        g.fillStyle = `rgba(122,34,18,${0.35})`;
        spaced(g, m.zh, x + noise1(p * 3) * 2.5, y + 70 + noise1(p * 5 + 1) * 2.5, 6);
      }
      g.fillStyle = '#f0c48a';
      spaced(g, m.zh, x, y + 70, 6);
      g.fillStyle = 'rgba(246,236,214,0.92)';
      g.font = font(25, F.latin, 600, 'italic');
      g.fillText(m.en, x + 2, y + 108);
      g.font = font(24, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 2, y + 142);
      break;
    }
    case 'egypt': {
      const w = 600;
      const h = 170;
      g.fillStyle = '#e8c87a';
      g.fillRect(x, y, w, h);
      const cols = ['#2f5e8c', '#b8402a', '#3d7a52', '#e8c87a'];
      for (let j = 0; j < w / 20; j++) {
        g.fillStyle = cols[j % 4] === '#e8c87a' ? '#1d1a14' : cols[j % 4];
        g.fillRect(x + j * 20, y, 18, 14);
        g.fillRect(x + j * 20, y + h - 14, 18, 14);
      }
      g.strokeStyle = '#1d1a14';
      g.lineWidth = 3;
      g.strokeRect(x, y, w, h);
      g.fillStyle = '#1d1a14';
      g.font = font(56, F.serif, 900);
      spaced(g, m.zh, x + 28, y + 82, 8);
      g.fillStyle = '#7a2414';
      g.font = font(24, F.cinzel, 700);
      g.fillText(m.en.toUpperCase(), x + 30, y + 118);
      g.font = font(22, F.serif, 700);
      g.fillText(`第${no}卷 · ${m.era} · ${m.eraEn}`, x + 30, y + 146);
      break;
    }
    case 'rubbing': {
      const w = 560;
      const h = 176;
      g.fillStyle = '#121212';
      g.fillRect(x, y, w, h);
      g.strokeStyle = 'rgba(236,232,222,0.9)';
      g.lineWidth = 2.5;
      g.strokeRect(x + 8, y + 8, w - 16, h - 16);
      g.lineWidth = 1.2;
      g.strokeRect(x + 15, y + 15, w - 30, h - 30);
      g.fillStyle = '#eee9de';
      g.font = font(58, F.serif, 900);
      spaced(g, m.zh, x + 36, y + 84, 10);
      g.font = font(23, F.latin, 600, 'italic');
      g.fillText(m.en, x + 38, y + 120);
      g.font = font(21, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 38, y + 150);
      break;
    }
    case 'ink': {
      // 竖排毛笔题字 + 朱文印
      g.fillStyle = '#16120e';
      g.font = font(64, F.brush, 400);
      const chars = [...m.zh.replace(/\s·\s/g, '')];
      chars.forEach((ch, j) => g.fillText(ch, x, y + 64 + j * 70));
      const sy = y + 64 + chars.length * 70 - 20;
      const sc = 0.6 + 0.4 * easeOutBack(seg(u, 0.55, 0.9));
      g.save();
      g.translate(x + 30, sy + 40);
      g.scale(sc, sc);
      g.fillStyle = '#b3261e';
      g.globalAlpha = a * 0.92;
      g.fillRect(-30, -30, 60, 60);
      g.fillStyle = '#f3e7d2';
      g.font = font(24, F.serif, 900);
      const s = extra.seal ?? '鹈鹕';
      g.fillText(s[0] ?? '', -24, -3);
      g.fillText(s[1] ?? '', 0, -3);
      g.fillText(s[2] ?? '', -24, 23);
      g.fillText(s[3] ?? '', 0, 23);
      g.restore();
      g.fillStyle = '#2a221a';
      g.font = font(24, F.latin, 600, 'italic');
      g.fillText(m.en, x + 92, y + 52);
      g.font = font(22, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 92, y + 84);
      break;
    }
    case 'maya': {
      const w = 580;
      const h = 170;
      g.fillStyle = '#efe2c4';
      g.beginPath();
      g.roundRect(x, y, w, h, 26);
      g.fill();
      g.strokeStyle = '#a8321f';
      g.lineWidth = 7;
      g.stroke();
      g.strokeStyle = '#1b1610';
      g.lineWidth = 2.5;
      g.beginPath();
      g.roundRect(x + 12, y + 12, w - 24, h - 24, 18);
      g.stroke();
      g.fillStyle = '#1b1610';
      g.font = font(56, F.serif, 900);
      spaced(g, m.zh, x + 34, y + 80, 8);
      g.fillStyle = '#2b6b8a';
      g.font = font(23, F.cinzel, 700);
      g.fillText(m.en, x + 36, y + 116);
      g.fillStyle = '#7d2a18';
      g.font = font(22, F.serif, 700);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 36, y + 146);
      break;
    }
    case 'mughal': {
      const w = 560;
      const h = 168;
      const gr = g.createLinearGradient(x, y, x, y + h);
      gr.addColorStop(0, '#1f3b7a');
      gr.addColorStop(1, '#15295a');
      g.fillStyle = gr;
      g.beginPath();
      g.roundRect(x, y, w, h, 84);
      g.fill();
      g.strokeStyle = '#d9b45a';
      g.lineWidth = 5;
      g.stroke();
      g.lineWidth = 1.5;
      g.beginPath();
      g.roundRect(x + 10, y + 10, w - 20, h - 20, 74);
      g.stroke();
      g.fillStyle = '#f6e7b8';
      g.font = font(54, F.serif, 900);
      const tw = spacedW(g, m.zh, 8);
      spaced(g, m.zh, x + (w - tw) / 2, y + 78, 8);
      g.textAlign = 'center';
      g.fillStyle = '#e3c26e';
      g.font = font(23, F.cinzel, 700);
      g.fillText(m.en, x + w / 2, y + 114);
      g.font = font(21, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + w / 2, y + 143);
      break;
    }
    case 'wayang': {
      g.fillStyle = 'rgba(30,12,4,0.55)';
      g.beginPath();
      g.roundRect(x - 10, y, 580, 170, 10);
      g.fill();
      g.fillStyle = '#ffd98a';
      g.shadowColor = 'rgba(255,170,60,0.8)';
      g.shadowBlur = 18;
      g.font = font(58, F.serif, 900);
      spaced(g, m.zh, x + 20, y + 76, 8);
      g.shadowBlur = 0;
      g.font = font(24, F.latin, 700, 'italic');
      g.fillText(m.en, x + 22, y + 114);
      g.font = font(22, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 22, y + 146);
      break;
    }
    case 'ukiyo': {
      // 竖长题签（短册）+ 方形副签
      const w = 100;
      const h = 420;
      g.fillStyle = '#c8402e';
      g.fillRect(x, y, w, h);
      g.strokeStyle = '#1a1410';
      g.lineWidth = 3;
      g.strokeRect(x, y, w, h);
      g.fillStyle = '#f2e6c8';
      g.fillRect(x + 12, y + 12, w - 24, h - 24);
      g.fillStyle = '#1a1410';
      g.font = font(58, F.serif, 900);
      const chars = [...m.zh.replace(/\s·\s/g, '')];
      const step = Math.min(66, (h - 50) / chars.length);
      chars.forEach((ch, j) => g.fillText(ch, x + 21, y + 74 + j * step));
      const bx = x - 330;
      g.fillStyle = '#f2e6c8';
      g.fillRect(bx, y, 310, 120);
      g.strokeStyle = '#1a1410';
      g.strokeRect(bx, y, 310, 120);
      g.fillStyle = '#2b4f7e';
      g.fillRect(bx, y, 310, 12);
      g.fillStyle = '#1a1410';
      g.font = font(23, F.latin, 700, 'italic');
      g.fillText(m.en.split(' · ')[0], bx + 16, y + 50);
      g.fillText(m.en.split(' · ')[1] ?? '', bx + 16, y + 76);
      g.font = font(21, F.serif, 700);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, bx + 16, y + 106);
      break;
    }
    case 'oil': {
      g.lineJoin = 'round';
      g.font = font(62, F.serif, 900);
      g.strokeStyle = '#132a5c';
      g.lineWidth = 10;
      let cx = x;
      for (const ch of m.zh) {
        g.strokeText(ch, cx, y + 70);
        cx += g.measureText(ch).width + 8;
      }
      g.fillStyle = '#f2c94c';
      spaced(g, m.zh, x, y + 70, 8);
      g.fillStyle = '#e9e2c0';
      g.font = font(26, F.latin, 700, 'italic');
      g.strokeStyle = '#132a5c';
      g.lineWidth = 6;
      g.strokeText(m.en, x + 2, y + 110);
      g.fillText(m.en, x + 2, y + 110);
      g.font = font(23, F.serif, 700);
      const s = `${no} · ${m.era} · ${m.eraEn}`;
      g.strokeText(s, x + 2, y + 144);
      g.fillText(s, x + 2, y + 144);
      break;
    }
    case 'munch': {
      g.font = font(62, F.serif, 900);
      let cx = x;
      [...m.zh].forEach((ch, j) => {
        const wob = Math.sin(u * 5 + j * 1.3) * 5;
        g.fillStyle = '#2a1a3a';
        g.fillText(ch, cx + 3, y + 70 + wob + 3);
        g.fillStyle = '#f08a2a';
        g.fillText(ch, cx, y + 70 + wob);
        cx += g.measureText(ch).width + 10;
      });
      g.fillStyle = '#f7e2b8';
      g.font = font(26, F.latin, 700, 'italic');
      g.fillText(m.en, x + 2, y + 112);
      g.font = font(23, F.serif, 700);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 2, y + 146);
      break;
    }
    case 'silent': {
      const w = 600;
      const h = 190;
      g.fillStyle = '#0b0b0b';
      g.fillRect(x, y, w, h);
      g.strokeStyle = '#e8e4da';
      g.lineWidth = 3;
      g.strokeRect(x + 10, y + 10, w - 20, h - 20);
      g.lineWidth = 1.2;
      g.strokeRect(x + 18, y + 18, w - 36, h - 36);
      // 新艺术风格角饰
      for (const [cx, cy, sx, sy] of [[x + 18, y + 18, 1, 1], [x + w - 18, y + 18, -1, 1], [x + 18, y + h - 18, 1, -1], [x + w - 18, y + h - 18, -1, -1]]) {
        g.beginPath();
        g.moveTo(cx, cy + sy * 34);
        g.bezierCurveTo(cx + sx * 4, cy + sy * 10, cx + sx * 10, cy + sy * 4, cx + sx * 34, cy);
        g.moveTo(cx + sx * 8, cy + sy * 22);
        g.quadraticCurveTo(cx + sx * 14, cy + sy * 14, cx + sx * 22, cy + sy * 8);
        g.stroke();
      }
      g.textAlign = 'center';
      g.fillStyle = '#efebe2';
      g.font = font(58, F.serif, 900);
      g.fillText(m.zh, x + w / 2, y + 84);
      g.font = font(30, F.frak, 400);
      g.fillText('Nosferatu · eine Symphonie des Grauens', x + w / 2, y + 124);
      g.font = font(22, F.serif, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + w / 2, y + 160);
      break;
    }
    case 'scope': {
      g.fillStyle = '#9dffb0';
      g.shadowColor = 'rgba(60,255,120,0.9)';
      g.shadowBlur = 14;
      g.font = font(54, F.serif, 900);
      spaced(g, m.zh, x, y + 56, 8);
      g.font = font(34, F.vt, 400);
      g.fillText(m.en.toUpperCase(), x + 2, y + 94);
      g.fillText(`CH-${no}  ${m.eraEn}  ·  ${m.era}`, x + 2, y + 126);
      break;
    }
    case 'pixel': {
      const w = 600;
      const h = 176;
      g.fillStyle = '#000';
      g.fillRect(x, y, w, h);
      g.fillStyle = '#fcfcfc';
      g.fillRect(x + 6, y + 6, w - 12, 6);
      g.fillRect(x + 6, y + h - 12, w - 12, 6);
      g.fillRect(x + 6, y + 6, 6, h - 12);
      g.fillRect(x + w - 12, y + 6, 6, h - 12);
      const pt = pixelText(m.zh, 14, '#fcfcfc');
      g.imageSmoothingEnabled = false;
      g.drawImage(pt, x + 30, y + 24, pt.width * 4, pt.height * 4);
      g.imageSmoothingEnabled = true;
      g.fillStyle = '#f8b800';
      g.font = font(20, F.pixel, 400);
      g.fillText('8-BIT PLATFORMER', x + 32, y + 120);
      g.fillStyle = '#fcfcfc';
      g.font = font(16, F.pixel, 400);
      g.fillText(`WORLD ${no}  1980s`, x + 32, y + 152);
      g.font = font(22, F.serif, 700);
      g.fillText(m.era, x + 400, y + 152);
      break;
    }
    case 'chat': {
      const w = 470;
      const h = 176;
      const ky = y + (1 - easeOutBack(k)) * 60;
      g.fillStyle = '#f4f7fc';
      g.strokeStyle = '#5b7fb8';
      g.lineWidth = 2;
      g.fillRect(x, ky, w, h);
      g.strokeRect(x, ky, w, h);
      const gr = g.createLinearGradient(0, ky, 0, ky + 34);
      gr.addColorStop(0, '#6f9ee8');
      gr.addColorStop(1, '#2f62c0');
      g.fillStyle = gr;
      g.fillRect(x, ky, w, 34);
      g.fillStyle = '#fff';
      g.font = font(18, F.sans, 700);
      g.fillText('系统消息 · 鹈信 2005', x + 12, ky + 24);
      g.fillStyle = '#123';
      g.font = font(52, F.sans, 900);
      spaced(g, m.zh, x + 20, ky + 98, 4);
      g.fillStyle = '#2f62c0';
      g.font = font(22, F.sans, 700);
      g.fillText(`${m.en} · ${m.eraEn}`, x + 22, ky + 132);
      g.fillStyle = '#556';
      g.font = font(20, F.sans, 500);
      g.fillText(`第 ${no} 号版块 · ${m.era}`, x + 22, ky + 160);
      break;
    }
    case 'vapor': {
      g.font = font(64, F.serif, 900);
      const gr = g.createLinearGradient(0, y + 20, 0, y + 80);
      gr.addColorStop(0, '#ffffff');
      gr.addColorStop(0.5, '#ffb3f0');
      gr.addColorStop(0.52, '#7a3cff');
      gr.addColorStop(1, '#3cf0ff');
      g.fillStyle = '#ff3fa4';
      spaced(g, m.zh, x + 5, y + 79, 12);
      g.fillStyle = gr;
      spaced(g, m.zh, x, y + 74, 12);
      g.fillStyle = '#e8fbff';
      g.font = font(28, F.sans, 700);
      g.fillText('Ｖ Ａ Ｐ Ｏ Ｒ Ｗ Ａ Ｖ Ｅ　ヴェイパーウェイヴ', x + 2, y + 114);
      g.font = font(22, F.sans, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 2, y + 146);
      break;
    }
    case 'vertical': {
      g.fillStyle = 'rgba(0,0,0,0.42)';
      g.beginPath();
      g.roundRect(x, y, 420, 150, 16);
      g.fill();
      g.fillStyle = '#fff';
      g.font = font(52, F.sans, 900);
      g.fillText(m.zh, x + 18, y + 64);
      g.fillStyle = '#ffe14d';
      g.font = font(22, F.sans, 700);
      g.fillText(`#${m.en.replace(/\s/g, '')}`, x + 20, y + 100);
      g.fillStyle = '#eee';
      g.font = font(20, F.sans, 600);
      g.fillText(`${no} · ${m.era} · ${m.eraEn}`, x + 20, y + 132);
      break;
    }
    case 'code': {
      const w = 600;
      const h = 168;
      g.fillStyle = 'rgba(22,24,32,0.94)';
      g.strokeStyle = 'rgba(140,170,255,0.35)';
      g.lineWidth = 1.5;
      g.beginPath();
      g.roundRect(x, y, w, h, 14);
      g.fill();
      g.stroke();
      g.fillStyle = '#7f8aa6';
      g.font = font(20, F.mono, 500);
      g.fillText(`// ${no} / 20`, x + 24, y + 38);
      g.fillStyle = '#e6edf7';
      g.font = font(54, F.sans, 900);
      g.fillText(m.zh, x + 22, y + 98);
      g.fillStyle = '#8fd3ff';
      g.font = font(22, F.mono, 500);
      g.fillText(`${m.en} · ${m.eraEn} · ${m.era}`, x + 24, y + 140);
      break;
    }
  }
  g.restore();
  void clamp;
}
