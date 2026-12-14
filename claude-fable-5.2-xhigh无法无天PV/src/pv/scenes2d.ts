/**
 * Canvas 2D 图层 — 排版、砸字、传单、构造图、落款文字。
 * 每帧重画，然后整张当作贴图交给着色器做后期。
 */
import type { Frame } from "./director";
import {
  LOCKUP,
  MARK,
  STATS,
  WU,
  fillGlyph,
  fillMark,
  strokePath,
  type Glyph,
  type Stroke,
} from "./glyphs";
import { ADV, BAR, BEAT, clamp01, easeInCubic, easeInOutCubic, easeOutExpo, hash } from "./timeline";

export const INK = "#0b0a09";
export const BONE = "#ece5d5";
export const RED = "#e51a10";

type Ctx = CanvasRenderingContext2D;

const SONG = '"Noto Serif SC", "Songti SC", "STSong", "SimSun", serif';
const STEN = '"Big Shoulders Stencil Display", "Arial Narrow", "Impact", sans-serif';
const MONO = '"JetBrains Mono", ui-monospace, "SFMono-Regular", Menlo, Consolas, monospace';
const HAND = '"Liu Jian Mao Cao", "Kaiti SC", "STKaiti", "KaiTi", cursive';
const song = (px: number, wt = 900) => `${wt} ${px}px ${SONG}`;
const sten = (px: number) => `900 ${px}px ${STEN}, ${SONG}`;
const mono = (px: number, wt = 400) => `${wt} ${px}px ${MONO}, ${SONG}`;
const hand = (px: number) => `400 ${px}px ${HAND}`;

// ---- every string that gets painted, so the web-font subsets can be preloaded
const T = {
  docNo: "文件编号 000-∞",
  title: "关于禁止一切的规定",
  titleEn: "REGULATIONS ON THE PROHIBITION OF EVERYTHING",
  clauses: ["第一条　不得喧哗。", "第二条　不得奔跑。", "第三条　不得提问。", "第四条　不得做梦。", "第五条　不得不得。"],
  clausesEn: ["ART.1  NO NOISE.", "ART.2  NO RUNNING.", "ART.3  NO QUESTIONS.", "ART.4  NO DREAMING.", "ART.5  NO “NO”."],
  flood: ["不得", "禁止", "不准", "不许"],
  sign: "签发：＿＿＿＿＿＿　　日期：＿＿年＿＿月＿＿日",
  stamp: "准",
  gloss: ["没有", "律法 · 规矩", "也没有", "头顶那片天"],
  ord: ["第一字", "第二字", "第三字", "第四字"],
  wall: "墙在说话。",
  figSpray: "距离场喷漆",
  figWave: "等距线冲击波",
  figTunnel: "回声隧道",
  figFlag: "布料位移",
  figSlice: "一刀两断",
  bands: [
    "禁止禁止 /// IL EST INTERDIT D'INTERDIRE /// ",
    "NO GODS /// NO MASTERS /// 没有神明 /// 没有主人 /// ",
    "王侯将相 宁有种乎 /// ",
    "",
    "BE REALISTIC /// DEMAND THE IMPOSSIBLE /// 现实一点 /// 去要求不可能 /// ",
    "我命由我不由天 /// ",
    "不服从 /// DISOBEY /// ",
  ],
  markTitle: "标志",
  markSub: "MARK — 圈无",
  markLines: ["一个圆，是天。", "四笔，是无。", "笔画捅穿了圆。"],
  markLinesEn: ["A RING FOR HEAVEN.", "FOUR STROKES FOR NOTHING.", "THE STROKES GO THROUGH."],
  typeTitle: "无法体",
  typeNote: "每一笔都是手写坐标的多边形。没有字体文件。",
  typeNoteEn: "EVERY STROKE IS A HAND-PLOTTED POLYGON. NO FONT FILE.",
  chips: ["墨", "血", "骨"],
  units: "字笔顶点条曲线规则",
  tag: "头上没有天，只有天空。",
  tagEn: "NO HEAVEN ABOVE. ONLY SKY.",
  credit: "张图片标题字形个手写多边形距离场实时合成",
};

export const CANVAS_TEXT = JSON.stringify(T) + "无法天";

export const FONT_SPECS: [string, string][] = [
  ['900 32px "Noto Serif SC"', CANVAS_TEXT],
  ['700 32px "Noto Serif SC"', CANVAS_TEXT],
  ['900 32px "Big Shoulders Stencil Display"', "NO LAW HEAVEN 0123"],
  ['400 16px "JetBrains Mono"', "FIG.01 abc"],
  ['700 16px "JetBrains Mono"', "FIG.01 abc"],
  ['400 32px "Liu Jian Mao Cao"', T.wall],
];

// ---------------------------------------------------------------- helpers
const U = (f: Frame) => Math.max(9 * f.dpr, Math.min(f.w, f.h * 1.6) / 100);

function spacing(ctx: Ctx, v: string) {
  (ctx as unknown as { letterSpacing: string }).letterSpacing = v;
}

function text(
  ctx: Ctx,
  str: string,
  x: number,
  y: number,
  font: string,
  color: string,
  align: CanvasTextAlign = "left",
  ls = "0px",
  alpha = 1,
) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = "alphabetic";
  spacing(ctx, ls);
  const ga = ctx.globalAlpha;
  ctx.globalAlpha = ga * alpha;
  ctx.fillText(str, x, y);
  ctx.globalAlpha = ga;
  spacing(ctx, "0px");
}

function measure(ctx: Ctx, str: string, font: string, ls = "0px") {
  ctx.font = font;
  spacing(ctx, ls);
  const w = ctx.measureText(str).width;
  spacing(ctx, "0px");
  return w;
}

function cropMarks(ctx: Ctx, w: number, h: number, color: string, alpha = 0.5) {
  if (alpha <= 0) return;
  const m = Math.min(w, h) * 0.035;
  const l = m * 0.6;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = alpha;
  ctx.lineWidth = Math.max(1, h / 900);
  ctx.beginPath();
  const pts: [number, number, number, number][] = [
    [m, m, 1, 1],
    [w - m, m, -1, 1],
    [m, h - m, 1, -1],
    [w - m, h - m, -1, -1],
  ];
  for (const [x, y, sx, sy] of pts) {
    ctx.moveTo(x, y + sy * l);
    ctx.lineTo(x, y);
    ctx.lineTo(x + sx * l, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** small technical caption, bottom-left: [FIG.03] 中文 ENGLISH */
function fig(ctx: Ctx, f: Frame, no: string, zh: string, en: string, color: string, onColor: string) {
  const u = U(f);
  const x = Math.min(f.w, f.h) * 0.055;
  const y = f.h * 0.9;
  const label = `FIG.${no}`;
  const fs = u * 1.05;
  const tw = measure(ctx, label, mono(fs, 700));
  const zx = x + tw + fs * 1.9;
  const zw = measure(ctx, zh, song(fs * 1.25, 700));
  const ew = measure(ctx, en, mono(fs * 0.9), "0.14em");
  const showEn = zx + zw + fs + ew + fs < f.w;
  // a plate under the whole caption so it survives any background
  ctx.fillStyle = onColor;
  ctx.fillRect(x, y - fs * 1.25, (showEn ? zx + zw + fs + ew : zx + zw) - x + fs * 0.7, fs * 1.8);
  ctx.fillStyle = color;
  ctx.fillRect(x, y - fs * 1.25, tw + fs * 1.1, fs * 1.8);
  text(ctx, label, x + fs * 0.55, y, mono(fs, 700), onColor);
  text(ctx, zh, zx, y, song(fs * 1.25, 700), color);
  if (showEn) text(ctx, en, zx + zw + fs, y, mono(fs * 0.9), color, "left", "0.14em", 0.75);
}

/** draw `fn` twice, each half clipped to one side of a line and shoved along it */
function sliced(ctx: Ctx, cx: number, cy: number, ang: number, shift: number, fn: () => void) {
  const L = 1e4;
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.beginPath();
    ctx.translate(cx, cy);
    ctx.rotate(ang);
    ctx.rect(-L, side < 0 ? -L : 0, 2 * L, L);
    ctx.rotate(-ang);
    ctx.translate(-cx, -cy);
    ctx.clip();
    ctx.translate(Math.cos(ang) * shift * side, Math.sin(ang) * shift * side);
    fn();
    ctx.restore();
  }
}

/** wireframe of strokes with vertex handles (the “这是手搓的” look) */
function wire(
  ctx: Ctx,
  strokes: Stroke[],
  x0: number,
  y0: number,
  k: number,
  o: { line?: string; node: string; r: number; lw: number; label?: number; labelColor?: string },
) {
  ctx.save();
  if (o.line) {
    ctx.strokeStyle = o.line;
    ctx.lineWidth = o.lw;
    ctx.lineJoin = "miter";
    ctx.beginPath();
    for (const st of strokes) {
      st.pts.forEach((p, i) => {
        if (i === 0) ctx.moveTo(x0 + p[0] * k, y0 + p[1] * k);
        else ctx.lineTo(x0 + p[0] * k, y0 + p[1] * k);
      });
      ctx.closePath();
    }
    ctx.stroke();
  }
  ctx.fillStyle = o.node;
  for (const st of strokes) {
    for (const p of st.pts) ctx.fillRect(x0 + p[0] * k - o.r, y0 + p[1] * k - o.r, o.r * 2, o.r * 2);
  }
  if (o.label) {
    for (const st of strokes) {
      for (const p of st.pts) {
        text(ctx, `${p[0]},${p[1]}`, x0 + p[0] * k + o.r * 2, y0 + p[1] * k - o.r * 1.6, mono(o.label), o.labelColor || BONE, "left", "0px", 0.5);
      }
    }
  }
  ctx.restore();
}

function gridLines(ctx: Ctx, w: number, h: number, k: number) {
  const step = h / 16;
  const xmax = w * k;
  ctx.save();
  ctx.strokeStyle = BONE;
  ctx.globalAlpha = 0.07;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = (w / 2) % step; x < xmax; x += step) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = (h / 2) % step; y < h; y += step) {
    ctx.moveTo(0, y);
    ctx.lineTo(xmax, y);
  }
  ctx.stroke();
  ctx.restore();
}

// ================================================================ 01 条文
function drawLaw(ctx: Ctx, f: Frame) {
  const { w, h, lt } = f;
  const u = U(f);
  ctx.fillStyle = BONE;
  ctx.fillRect(0, 0, w, h);

  const z = 1 + 0.05 * (lt / 6.4) + 0.2 * easeInCubic(clamp01((lt - 4.4) / 2.0));
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.scale(z, z);
  ctx.translate(-w / 2, -h / 2);
  ctx.globalAlpha = clamp01(lt / 0.4);

  const pageW = Math.min(w * 0.84, h * 1.25);
  const L = (w - pageW) / 2;
  const R = L + pageW;

  // 「不得」淹上来
  const fk = clamp01((lt - 4.4) / 2.0);
  if (fk > 0) {
    const fs = Math.max(u * 1.4, h * 0.026);
    const cw = fs * 2.45;
    const ch = fs * 1.42;
    const cols = Math.ceil(w / cw) + 1;
    const rows = Math.ceil(h / ch) + 1;
    const lim = fk * fk * 1.2 + 0.015;
    ctx.font = song(fs, 900);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.fillStyle = INK;
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const hs = hash(r * 57.3 + c * 13.7);
        if (hs > lim) continue;
        ctx.fillText(T.flood[(r * 3 + c * 5 + Math.floor(hs * 40)) % 4], c * cw + (r % 2) * cw * 0.5 - cw * 0.5, r * ch + fs * 0.3);
      }
    }
  }

  // header
  const hs = Math.min(u * 1.05, pageW / 34);
  text(ctx, T.docNo, L, h * 0.105, mono(hs), INK, "left", "0.1em", 0.6);
  text(ctx, "PAGE 1 / ∞", R, h * 0.105, mono(hs), INK, "right", "0.1em", 0.6);

  // red-letter title
  const ts = Math.min(pageW * 0.082, h * 0.095);
  const ty = h * 0.235;
  text(ctx, T.title, w / 2 + ts * 0.07, ty, song(ts, 900), RED, "center", "0.14em");
  const es = Math.min(u * 1.05, pageW / (T.titleEn.length * 0.84));
  text(ctx, T.titleEn, w / 2, ty + ts * 0.6, mono(es, 700), RED, "center", "0.22em");
  const ry = ty + ts * 0.98;
  ctx.fillStyle = RED;
  ctx.fillRect(L, ry, pageW, Math.max(2, u * 0.42));
  ctx.fillRect(L, ry + u * 0.8, pageW, Math.max(1, u * 0.1));

  // clauses, typed
  const cs = Math.min(h * 0.056, pageW * 0.062);
  const y0 = ry + u * 0.8 + cs * 1.85;
  T.clauses.forEach((c, i) => {
    const st = 0.6 + i * 0.8;
    if (lt < st) return;
    const k = clamp01((lt - st) / 0.5);
    const n = Math.ceil(k * c.length);
    const y = y0 + i * cs * 1.7;
    const str = c.slice(0, Math.max(1, n));
    text(ctx, str, L, y, song(cs, 900), INK);
    const typing = k < 1 || (lt < st + 0.8 && Math.floor(lt * 5) % 2 === 0);
    if (typing) {
      const mw = measure(ctx, str, song(cs, 900));
      ctx.fillStyle = INK;
      ctx.fillRect(L + mw + cs * 0.1, y - cs * 0.86, cs * 0.5, cs);
    }
    if (k >= 1) text(ctx, T.clausesEn[i], R, y - cs * 0.12, mono(Math.min(u * 1.0, cs * 0.36)), INK, "right", "0.1em", 0.55);
  });

  text(ctx, T.sign, L, h * 0.915, song(Math.min(u * 1.2, pageW / 30), 700), INK, "left", "0px", 0.7);

  // 盖章：准
  if (lt >= 5.6) {
    const k = easeOutExpo(clamp01((lt - 5.6) / 0.14));
    const r = cs * 2.1;
    const sc = 1 + 1.8 * (1 - k);
    ctx.save();
    ctx.translate(R - r * 1.25, y0 + cs * 1.7 * 3.1);
    ctx.rotate(-0.22);
    ctx.scale(sc, sc);
    ctx.globalCompositeOperation = "multiply";
    ctx.globalAlpha = 0.92;
    ctx.strokeStyle = RED;
    ctx.lineWidth = r * 0.1;
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = r * 0.03;
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.84, 0, Math.PI * 2);
    ctx.stroke();
    text(ctx, T.stamp, 0, r * 0.28, song(r * 1.05, 900), RED, "center");
    text(ctx, "APPROVED", 0, r * 0.62, mono(r * 0.17, 700), RED, "center", "0.2em");
    ctx.restore();
  }
  ctx.restore();
}

// ================================================================ 02 破
const SLAM_PAL: [string, string, string][] = [
  [INK, BONE, RED],
  [RED, INK, BONE],
  [INK, RED, BONE],
  [BONE, INK, RED],
];

function drawSlam(ctx: Ctx, f: Frame) {
  const { w, h, lt, asp } = f;
  const u = U(f);
  const g = Math.min(3, Math.floor(lt / BAR));
  const bt = lt - g * BAR;
  const [bg, fg, ac] = SLAM_PAL[g];
  const glyph = LOCKUP[g];
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  const landscape = asp > 1.15;
  const size = landscape ? Math.min(h * 0.86, w * 0.6) : Math.min(w * 0.92, h * 0.62);
  const side = g % 2 === 0 ? 1 : -1; // which edge the English word hugs
  const cx = landscape ? w / 2 - side * Math.min(w * 0.08, Math.max(0, (w - size) * 0.25)) : w / 2;
  const cy = landscape ? h / 2 - size * 0.03 : h * 0.46;
  const x0 = cx - size / 2;
  const y0 = cy - size / 2;
  const k = size / 1000;
  const n = glyph.strokes.length;
  const iv = 0.8 / n;
  const hit = bt >= 0.8;
  const ht = bt - 0.8;

  const strokes = () => {
    for (let i = 0; i < n; i++) {
      const ts = i * iv;
      if (bt < ts) break;
      const st = glyph.strokes[i];
      const e = easeOutExpo(clamp01((bt - ts) / 0.14));
      const sc = 1 + (1 - e) * 1.1;
      let dx = 0;
      let dy = 0;
      let rot = 0;
      if (g === 3 && hit && (st.id === "h1a" || st.id === "h1b")) {
        // 天被掀了顶
        const dir = st.id === "h1a" ? -1 : 1;
        const far = st.id === "h1b" ? 2.4 : 1;
        dx = dir * ht * 300 * far;
        dy = -ht * 620 * far + ht * ht * 900;
        rot = dir * ht * 1.5 * far;
      }
      ctx.save();
      ctx.translate(x0 + (st.c[0] + dx) * k, y0 + (st.c[1] + dy) * k);
      ctx.rotate(rot);
      ctx.scale(k * sc, k * sc);
      ctx.translate(-st.c[0], -st.c[1]);
      ctx.beginPath();
      strokePath(ctx, st);
      ctx.fill();
      ctx.restore();
    }
  };

  ctx.fillStyle = fg;
  if (hit && (g === 0 || g === 2)) {
    sliced(ctx, cx, cy, g === 0 ? -0.6 : 0.5, size * (0.03 + 0.06 * Math.exp(-ht * 8)), strokes);
  } else {
    strokes();
  }

  // 法：一道杠划掉
  if (g === 1 && hit) {
    const sk = easeOutExpo(clamp01(ht / 0.12));
    const Ls = size * 1.5;
    ctx.save();
    ctx.translate(cx, cy + size * 0.05);
    ctx.rotate(-0.42);
    ctx.fillStyle = ac;
    ctx.fillRect(-Ls / 2, -size * 0.045, Ls * sk, size * 0.09);
    ctx.restore();
  }

  // the English word slams in on the cut
  if (hit) {
    const e = easeOutExpo(clamp01(ht / 0.2));
    const word = glyph.en;
    if (landscape) {
      const fs = Math.min(h * 0.3, (h * 0.8) / (word.length * 0.52));
      const x = side > 0 ? w - h * 0.07 : h * 0.07 + fs * 0.72;
      ctx.save();
      ctx.translate(x + side * (1 - e) * fs, h * 0.9);
      ctx.rotate(-Math.PI / 2);
      text(ctx, word, 0, 0, sten(fs), ac);
      ctx.restore();
    } else {
      const fs = Math.min(h * 0.17, (w * 0.9) / (word.length * 0.52));
      text(ctx, word, w / 2, h * 0.9 + (1 - e) * h * 0.12, sten(fs), ac, "center");
    }
  }

  // index block
  const m = Math.min(w, h) * 0.06;
  const left = !landscape || side > 0;
  const ix = left ? m : w - m;
  const al: CanvasTextAlign = left ? "left" : "right";
  const top = h * 0.07 + u * 3.4;
  const ns = Math.min(h * 0.1, u * 5.2);
  text(ctx, `0${g + 1}`, ix, top + ns * 0.42, sten(ns), fg, al);
  const nw = measure(ctx, `0${g + 1}`, sten(ns));
  text(ctx, "/04", ix + (left ? nw + u * 0.5 : -nw - u * 0.5), top + ns * 0.42, mono(u * 1.1), fg, al, "0.1em", 0.7);
  text(ctx, `${T.ord[g]} · ${glyph.pinyin}`, ix, top + ns * 0.42 + u * 2.3, mono(u * 1.15, 700), fg, al, "0.12em");
  text(ctx, T.gloss[g], ix, top + ns * 0.42 + u * 4.5, song(u * 1.6, 900), fg, al, "0.1em");
  cropMarks(ctx, w, h, fg, 0.45);
}

// ================================================================ 03 喷
function drawSpray(ctx: Ctx, f: Frame) {
  const { w, h, lt } = f;
  fig(ctx, f, "03", T.figSpray, "SDF SPRAY · FBM · DRIP MARCH", BONE, INK);
  const k = clamp01((lt - 4.5) / 0.8);
  if (k > 0) {
    const fs = Math.min(h * 0.12, w * 0.09);
    const full = measure(ctx, T.wall, hand(fs));
    ctx.save();
    ctx.translate(w - Math.min(w, h) * 0.07 - full, h * 0.8);
    ctx.rotate(-0.06);
    text(ctx, T.wall.slice(0, Math.ceil(k * T.wall.length)), 0, 0, hand(fs), BONE);
    ctx.restore();
  }
  cropMarks(ctx, w, h, BONE, 0.3);
}

// ================================================================ 04 传单
const BANDS = [
  { h: 0.11, sp: 0.9, dir: 1 },
  { h: 0.13, sp: 1.4, dir: -1 },
  { h: 0.1, sp: 0.7, dir: 1 },
  { h: 0.26, sp: 1.1, dir: -1 },
  { h: 0.1, sp: 1.6, dir: 1 },
  { h: 0.14, sp: 0.8, dir: -1 },
  { h: 0.16, sp: 1.2, dir: 1 },
];
const BAND_COL: [string, string][] = [
  [INK, BONE],
  [RED, INK],
  [INK, RED],
  [BONE, INK],
];

function drawBands(ctx: Ctx, f: Frame) {
  const { w, h, lt, t } = f;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  const ang = -0.14;
  const Lw = w * Math.cos(ang) + h * Math.abs(Math.sin(ang)) + 8;
  const Hh = h * Math.cos(ang) + w * Math.abs(Math.sin(ang)) + 8;
  const shift = Math.floor(lt / (BEAT * 2));
  const out = easeInCubic(clamp01((lt - (4 * BAR - 0.6)) / 0.6));
  const intro = 1 - easeOutExpo(clamp01(lt / 0.35));
  ctx.save();
  ctx.translate(w / 2, h / 2);
  ctx.rotate(ang);
  let y = -Hh / 2;
  BANDS.forEach((b, i) => {
    const bh = b.h * Hh;
    const cy = y + bh / 2;
    y += bh;
    const hh = bh * (1 - out);
    if (hh < 1) return;
    const [bgc, fgc] = BAND_COL[(i + shift) % 4];
    const xo = (i % 2 ? 1 : -1) * intro * Lw;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-Lw / 2 + xo, cy - hh / 2, Lw, hh);
    ctx.clip();
    ctx.fillStyle = bgc;
    ctx.fillRect(-Lw / 2 + xo, cy - hh / 2, Lw, hh);
    ctx.fillStyle = fgc;
    const speed = b.sp * h * 0.32;
    const str = T.bands[i];
    if (str) {
      const fs = bh * 0.74;
      ctx.font = sten(fs);
      ctx.textBaseline = "middle";
      ctx.textAlign = "left";
      const tw = Math.max(10, ctx.measureText(str).width);
      let off = (t * speed) % tw;
      if (b.dir > 0) off = tw - off;
      for (let x = -Lw / 2 - off + xo; x < Lw / 2 + xo; x += tw) ctx.fillText(str, x, cy + fs * 0.05);
    } else {
      // the centre band is set in the hand-made face
      const gs = bh * 0.84;
      const unitW = gs * (4 * ADV + 0.75);
      let off = (t * speed) % unitW;
      if (b.dir > 0) off = unitW - off;
      for (let x = -Lw / 2 - off + xo; x < Lw / 2 + xo; x += unitW) {
        for (let k = 0; k < 4; k++) fillGlyph(ctx, LOCKUP[k], x + k * gs * ADV, cy - gs * 0.545, gs);
        const sx = x + 4 * gs * ADV + gs * 0.18;
        ctx.beginPath();
        ctx.moveTo(sx + gs * 0.3, cy - gs * 0.4);
        ctx.lineTo(sx + gs * 0.45, cy - gs * 0.4);
        ctx.lineTo(sx + gs * 0.15, cy + gs * 0.4);
        ctx.lineTo(sx, cy + gs * 0.4);
        ctx.closePath();
        ctx.fill();
      }
    }
    ctx.restore();
  });
  ctx.restore();
}

// ================================================================ 05 字样
function drawSpecMark(ctx: Ctx, f: Frame, q: number) {
  const { w, h, asp } = f;
  const u = U(f);
  const wide = asp > 1.25;
  const M = wide ? Math.min(h * 0.74, w * 0.45) : Math.min(w * 0.78, h * 0.44);
  const cx = wide ? w * 0.67 : w * 0.5;
  const cy = wide ? h * 0.5 : h * 0.62;
  const x0 = cx - M / 2;
  const y0 = cy - M / 2;
  const k = M / 1000;
  const lw = Math.max(1, h / 720);
  const X = (x: number) => x0 + x * k;
  const Y = (y: number) => y0 + y * k;
  const filled = q >= 2.4;

  ctx.save();
  ctx.strokeStyle = BONE;
  ctx.lineWidth = lw;
  ctx.globalAlpha = 0.3;
  ctx.setLineDash([lw * 5, lw * 5]);
  ctx.strokeRect(x0, y0, M, M);
  ctx.beginPath();
  ctx.moveTo(X(500), y0 - M * 0.06);
  ctx.lineTo(X(500), y0 + M * 1.06);
  ctx.moveTo(x0 - M * 0.06, Y(500));
  ctx.lineTo(x0 + M * 1.06, Y(500));
  ctx.stroke();
  ctx.restore();

  if (filled) {
    const pop = 1 + 0.08 * Math.exp(-(q - 2.4) * 9);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(pop, pop);
    ctx.translate(-cx, -cy);
    fillMark(ctx, x0, y0, M, RED, BONE, INK);
    ctx.restore();
  }

  const a1 = easeInOutCubic(clamp01((q - 0.1) / 0.7));
  const a2 = easeInOutCubic(clamp01((q - 0.5) / 0.7));
  ctx.save();
  ctx.strokeStyle = BONE;
  ctx.lineWidth = lw * 1.3;
  ctx.globalAlpha = filled ? 0.3 : 1;
  if (a1 > 0) {
    ctx.beginPath();
    ctx.arc(X(MARK.o1[0]), Y(MARK.o1[1]), MARK.r1 * k, -Math.PI / 2, -Math.PI / 2 + a1 * Math.PI * 2);
    ctx.stroke();
  }
  if (a2 > 0) {
    ctx.beginPath();
    ctx.arc(X(MARK.o2[0]), Y(MARK.o2[1]), MARK.r2 * k, -Math.PI / 2, -Math.PI / 2 + a2 * Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();

  const fsz = Math.max(8 * f.dpr, u * 0.72);
  if (!filled) {
    ctx.fillStyle = RED;
    if (a1 > 0) ctx.fillRect(X(MARK.o1[0]) - lw * 3, Y(MARK.o1[1]) - lw * 3, lw * 6, lw * 6);
    if (a2 > 0) ctx.fillRect(X(MARK.o2[0]) - lw * 3, Y(MARK.o2[1]) - lw * 3, lw * 6, lw * 6);
  }
  if (a1 > 0.5) text(ctx, `O1 ${MARK.o1[0]},${MARK.o1[1]}  R ${MARK.r1}`, x0, y0 - fsz * 2.4, mono(fsz), BONE, "left", "0.08em", 0.6);
  if (a2 > 0.5) text(ctx, `O2 ${MARK.o2[0]},${MARK.o2[1]}  R ${MARK.r2}`, x0, y0 - fsz * 0.9, mono(fsz), RED, "left", "0.08em", 0.9);

  // the four strokes of 无, placed one by one
  const gk = (k * MARK.gs) / 1000;
  const shown = WU.strokes.filter((_, i) => q >= 1.2 + i * 0.3);
  if (shown.length) {
    wire(ctx, shown, X(MARK.gx), Y(MARK.gy), gk, {
      line: filled ? undefined : BONE,
      node: filled ? INK : RED,
      r: lw * 2.2,
      lw: lw * 1.3,
      label: filled ? 0 : fsz,
    });
  }

  // copy
  const tx = wide ? w * 0.075 : w * 0.08;
  const sc = wide ? 1.3 : 0.78;
  let ty = wide ? h * 0.25 : h * 0.13;
  const boxFs = u * 1.05;
  const bw = measure(ctx, "FIG.01", mono(boxFs, 700));
  ctx.fillStyle = RED;
  ctx.fillRect(tx, ty - boxFs * 1.25, bw + boxFs * 1.1, boxFs * 1.8);
  text(ctx, "FIG.01", tx + boxFs * 0.55, ty, mono(boxFs, 700), INK);
  ty += u * 7 * sc;
  text(ctx, T.markTitle, tx, ty, song(u * 6 * sc, 900), BONE, "left", "0.1em");
  text(ctx, T.markSub, tx + u * 14.5 * sc, ty, mono(u * 1.15, 700), RED, "left", "0.16em");
  ty += u * 1.2 * sc;
  T.markLines.forEach((ln, i) => {
    const st = [0.5, 1.3, 2.4][i];
    if (q < st) return;
    const a = clamp01((q - st) / 0.25);
    const yy = ty + (i + 1) * u * 4.1 * sc;
    text(ctx, ln, tx, yy, song(u * 2.3 * sc, 700), BONE, "left", "0.06em", a);
    text(ctx, T.markLinesEn[i], tx, yy + u * 1.5 * sc, mono(u * 0.9), BONE, "left", "0.16em", a * 0.55);
  });
}

function drawSpecType(ctx: Ctx, f: Frame, q: number) {
  const { w, h, asp } = f;
  const u = U(f);
  const lw = Math.max(1, h / 720);
  const cols = asp < 0.9 ? 2 : 4;
  const rows = 4 / cols;
  const s = cols === 4 ? Math.min(w * 0.205, h * 0.4) : Math.min(w * 0.4, h * 0.25);
  const gap = s * 0.07;
  const rowGap = gap + u * 2.6;
  const totW = cols * s + (cols - 1) * gap;
  const totH = rows * s + (rows - 1) * rowGap;
  const X0 = (w - totW) / 2;
  const Y0 = h * 0.52 - totH / 2;
  const fsz = Math.max(8 * f.dpr, u * 0.8);

  LOCKUP.forEach((g: Glyph, i) => {
    if (q < i * 0.2) return;
    const x = X0 + (i % cols) * (s + gap);
    const y = Y0 + Math.floor(i / cols) * (s + rowGap);
    const k = s / 1000;
    const fa = q - (1.6 + i * BEAT);
    const filled = fa >= 0;
    ctx.save();
    ctx.strokeStyle = BONE;
    ctx.lineWidth = lw;
    ctx.globalAlpha = 0.28;
    ctx.setLineDash([lw * 5, lw * 5]);
    ctx.strokeRect(x, y, s, s);
    ctx.beginPath();
    for (const gy of [120, 523, 965]) {
      ctx.moveTo(x - gap * 0.4, y + gy * k);
      ctx.lineTo(x + s + gap * 0.4, y + gy * k);
    }
    ctx.stroke();
    ctx.restore();
    if (filled) {
      const pop = 1 + 0.1 * Math.exp(-fa * 10);
      ctx.save();
      ctx.translate(x + s / 2, y + s / 2);
      ctx.scale(pop, pop);
      ctx.translate(-s / 2, -s / 2);
      ctx.fillStyle = BONE;
      fillGlyph(ctx, g, 0, 0, s);
      ctx.restore();
    }
    wire(ctx, g.strokes, x, y, k, { line: filled ? undefined : BONE, node: RED, r: lw * 2, lw: lw * 1.2 });
    const pts = g.strokes.reduce((a, st) => a + st.pts.length, 0);
    text(ctx, `${g.char} ${g.code}`, x, y + s + fsz * 1.9, mono(fsz, 700), BONE, "left", "0.08em", 0.85);
    text(ctx, `${g.strokes.length} 笔 · ${pts} 点`, x + s, y + s + fsz * 1.9, mono(fsz), BONE, "right", "0.08em", 0.55);
  });

  // header
  const hy = Y0 - u * 3.2;
  const boxFs = u * 1.05;
  const bw = measure(ctx, "FIG.02", mono(boxFs, 700));
  ctx.fillStyle = RED;
  ctx.fillRect(X0, hy - u * 5.6 - boxFs * 1.25, bw + boxFs * 1.1, boxFs * 1.8);
  text(ctx, "FIG.02", X0 + boxFs * 0.55, hy - u * 5.6, mono(boxFs, 700), INK);
  const ts = Math.min(u * 3.8, totW * 0.085);
  text(ctx, T.typeTitle, X0, hy, song(ts, 900), BONE, "left", "0.08em");
  const tw = measure(ctx, T.typeTitle, song(ts, 900), "0.08em");
  text(ctx, "WUFA DISPLAY", X0 + tw + ts * 0.4, hy, sten(ts * 1.06), RED, "left", "0.04em");
  if (cols === 4) {
    text(
      ctx,
      `${STATS.glyphs} 字 · ${STATS.strokes} 笔 · ${STATS.vertices} 顶点 · 0 曲线 · 0 规则`,
      X0 + totW,
      hy,
      mono(u * 1.05),
      BONE,
      "right",
      "0.1em",
      0.75,
    );
  }

  // footer: note + palette chips
  const fy = Y0 + totH + u * 6.6;
  text(ctx, T.typeNote, X0, fy, song(Math.min(u * 1.5, totW / 24), 700), BONE);
  text(ctx, T.typeNoteEn, X0, fy + u * 1.8, mono(Math.min(u * 0.9, totW / 60)), BONE, "left", "0.14em", 0.55);
  if (cols === 4) {
    const cs = u * 2.6;
    const chips: [string, string, string][] = [
      [INK, T.chips[0], "#0B0A09"],
      [RED, T.chips[1], "#E51A10"],
      [BONE, T.chips[2], "#ECE5D5"],
    ];
    chips.forEach(([c, zh, hex], i) => {
      const x = X0 + totW - (3 - i) * u * 10.5;
      ctx.fillStyle = c;
      ctx.fillRect(x, fy - cs * 0.75, cs, cs);
      ctx.strokeStyle = BONE;
      ctx.lineWidth = lw;
      ctx.strokeRect(x, fy - cs * 0.75, cs, cs);
      text(ctx, zh, x + cs + u * 0.6, fy - u * 0.1, song(u * 1.4, 900), BONE);
      text(ctx, hex, x + cs + u * 0.6, fy + u * 1.5, mono(u * 0.82), BONE, "left", "0.06em", 0.6);
    });
  }
}

function drawSpec(ctx: Ctx, f: Frame) {
  const { w, h, lt } = f;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  gridLines(ctx, w, h, easeOutExpo(clamp01(lt / 0.5)));
  if (lt < 2 * BAR) drawSpecMark(ctx, f, lt);
  else drawSpecType(ctx, f, lt - 2 * BAR);
  cropMarks(ctx, w, h, BONE, 0.3);
}

// ================================================================ 06 暴动
function drawRiot(ctx: Ctx, f: Frame) {
  const { w, h, lt } = f;
  const lb = Math.min(7, Math.floor(lt / BAR));
  const q = lt - lb * BAR;

  if (lb < 2) {
    fig(ctx, f, "04", T.figWave, "ISO-CONTOUR SHOCKWAVE", lb === 0 ? INK : BONE, lb === 0 ? RED : INK);
    cropMarks(ctx, w, h, lb === 0 ? INK : BONE, 0.45);
  } else if (lb < 4) {
    // one word per beat
    const bf = lt / BEAT;
    const bi = Math.floor(bf);
    const ph = bf - bi;
    const word = LOCKUP[bi % 4].en;
    const fs = Math.min(h * 0.19, (w * 0.8) / (word.length * 0.52));
    const sc = 1 + 0.5 * (1 - easeOutExpo(clamp01(ph * 2.5)));
    ctx.save();
    ctx.globalAlpha = 1 - clamp01((ph - 0.55) / 0.4);
    ctx.translate(w / 2, h * 0.215);
    ctx.scale(sc, sc);
    ctx.font = sten(fs);
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineWidth = fs * 0.08;
    ctx.strokeStyle = INK;
    ctx.strokeText(word, 0, 0);
    ctx.fillStyle = bi % 2 ? BONE : RED;
    ctx.fillText(word, 0, 0);
    ctx.restore();
    fig(ctx, f, "05", T.figTunnel, "ECHO TUNNEL", BONE, INK);
  } else if (lb < 6) {
    const e = easeOutExpo(clamp01((lt - 4 * BAR) / 0.3));
    const fs = Math.min(h * 0.13, w * 0.11);
    const m = Math.min(w, h) * 0.06;
    text(ctx, "NO LAW.", m - (1 - e) * w * 0.4, h * 0.07 + fs * 1.05, sten(fs), BONE);
    text(ctx, "NO HEAVEN.", w - m + (1 - e) * w * 0.4, h * 0.86, sten(fs), BONE, "right");
    fig(ctx, f, "06", T.figFlag, "CLOTH DISPLACEMENT", BONE, INK);
  } else if (lb === 6) {
    // 风暴：每个八分音符换一个字，特写到出画
    const e8 = Math.floor(q / 0.2);
    const ph = (q - e8 * 0.2) / 0.2;
    const gl = LOCKUP[e8 % 4];
    const size = h * (1.0 + 0.5 * hash(e8 * 1.3 + 2));
    const cx = w * (0.32 + 0.36 * hash(e8 * 5.1 + 1));
    const cy = h * (0.38 + 0.24 * hash(e8 * 7.7 + 3));
    const rot = (hash(e8 * 9.1 + 4) - 0.5) * 0.5;
    const sc = 1 + 0.25 * (1 - easeOutExpo(ph));
    ctx.fillStyle = INK;
    ctx.fillRect(0, 0, w, h);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.scale(sc, sc);
    ctx.fillStyle = e8 % 2 ? RED : BONE;
    fillGlyph(ctx, gl, -size / 2, -size * 0.545, size);
    ctx.restore();
    const fs = Math.min(h * 0.3, (w * 0.9) / (gl.en.length * 0.52));
    ctx.save();
    ctx.font = sten(fs);
    ctx.textAlign = "left";
    ctx.textBaseline = "alphabetic";
    ctx.lineJoin = "round";
    ctx.lineWidth = fs * 0.07;
    ctx.strokeStyle = INK;
    const m = Math.min(w, h) * 0.06;
    ctx.strokeText(gl.en, m, h * 0.9);
    ctx.fillStyle = e8 % 2 ? BONE : RED;
    ctx.fillText(gl.en, m, h * 0.9);
    ctx.restore();
    // which of the four we are on
    const bs = Math.min(w, h) * 0.05;
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i === e8 % 4 ? RED : BONE;
      ctx.globalAlpha = i === e8 % 4 ? 1 : 0.35;
      fillGlyph(ctx, LOCKUP[i], w - m - (4 - i) * bs * 1.05, h * 0.07 + bs * 0.6, bs);
    }
    ctx.globalAlpha = 1;
  } else {
    fig(ctx, f, "07", T.figSlice, "SLICE & SHIFT", INK, BONE);
    cropMarks(ctx, w, h, INK, 0.5);
  }
}

// ================================================================ 07 落款
function drawEnd(ctx: Ctx, f: Frame) {
  const { w, h, lt } = f;
  const E = f.end;
  if (!E) return;
  const u = U(f);
  const X = (x: number) => w / 2 + x * h;
  const Y = (y: number) => h / 2 + y * h;
  const S = E.S * h;
  const xl = X(E.left) + S * 0.03;
  const xr = X(E.right) - S * 0.02;
  const rowW = xr - xl;

  const k1 = easeOutExpo(clamp01((lt - 3 * BAR) / 0.5));
  if (k1 > 0) {
    const y = Y(E.textY);
    const rule = Math.max(1, h / 540);
    if (E.wide) {
      let fs = S * 0.17;
      const w1 = measure(ctx, "WU FA WU TIAN", sten(fs), "0.3em");
      const w2 = measure(ctx, "NO LAW · NO HEAVEN", sten(fs), "0.1em");
      if (w1 + w2 + fs > rowW) fs *= rowW / (w1 + w2 + fs);
      ctx.save();
      ctx.beginPath();
      ctx.rect(xl - 2, y - fs * 1.9, (rowW + 4) * k1, fs * 2.6);
      ctx.clip();
      ctx.fillStyle = BONE;
      ctx.globalAlpha = 0.5;
      ctx.fillRect(xl, y - fs * 1.5, rowW, rule);
      ctx.globalAlpha = 1;
      text(ctx, "WU FA WU TIAN", xl, y, sten(fs), BONE, "left", "0.3em");
      text(ctx, "NO LAW · NO HEAVEN", xr, y, sten(fs), RED, "right", "0.1em");
      ctx.restore();
    } else {
      const fs = Math.min(S * 0.3, rowW / 9);
      ctx.save();
      ctx.globalAlpha = k1;
      text(ctx, "WU FA WU TIAN", w / 2, y, sten(fs), BONE, "center", "0.3em");
      text(ctx, "NO LAW · NO HEAVEN", w / 2, y + fs * 1.35, sten(fs), RED, "center", "0.1em");
      ctx.restore();
    }
  }

  const k2 = clamp01((lt - 4 * BAR) / 0.8);
  if (k2 > 0) {
    const ty = E.wide ? h * 0.79 : Y(E.textY) + S * 1.75;
    const fs = E.wide ? Math.min(S * 0.2, u * 3.3) : Math.min(S * 0.34, w / 18);
    text(ctx, T.tag, w / 2 + fs * 0.15, ty + (1 - k2) * fs * 0.4, song(fs, 700), BONE, "center", "0.3em", k2);
    text(ctx, T.tagEn, w / 2, ty + fs * 1.5, mono(Math.max(8 * f.dpr, fs * 0.42)), BONE, "center", "0.3em", k2 * 0.5);
  }

  const k3 = clamp01((lt - 5 * BAR) / 0.8);
  if (k3 > 0) {
    const fs = Math.max(8 * f.dpr, Math.min(u * 0.95, w / 70));
    const a = `标题字形：${STATS.strokes} 个手写多边形`;
    const b = "0 张图片 · GLSL 距离场 · WEBAUDIO 实时合成";
    if (E.wide) {
      text(ctx, `${a} · ${b}`, w / 2, h * 0.905, mono(fs), BONE, "center", "0.16em", k3 * 0.5);
    } else {
      text(ctx, a, w / 2, h * 0.865, mono(fs), BONE, "center", "0.12em", k3 * 0.42);
      text(ctx, b, w / 2, h * 0.865 + fs * 1.7, mono(fs), BONE, "center", "0.12em", k3 * 0.42);
    }
  }
  cropMarks(ctx, w, h, BONE, 0.3 * k1);
}

// ---- no WebGL? draw the hero glyphs flat so the film still plays ------------
function fallbackHero(ctx: Ctx, f: Frame) {
  const { w, h } = f;
  ctx.fillStyle = INK;
  ctx.fillRect(0, 0, w, h);
  if (f.end && f.P[2] > 0.5 && f.P[3] > 0.5) {
    const M = f.mark.s * h;
    fillMark(ctx, w / 2 + f.mark.x * h - M / 2, h / 2 + f.mark.y * h - M / 2, M, RED, BONE, INK);
  }
  ctx.fillStyle = f.scene.id === "spray" ? RED : BONE;
  f.G.forEach((g, i) => {
    if (g.x > 50 || f.rev[i] <= 0.5) return;
    const s = g.s * h;
    ctx.save();
    ctx.translate(w / 2 + g.x * h, h / 2 + g.y * h);
    ctx.rotate(g.r);
    fillGlyph(ctx, LOCKUP[i], -s / 2, -s / 2, s);
    ctx.restore();
  });
}

export function drawFrame(ctx: Ctx, f: Frame) {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = 1;
  ctx.globalCompositeOperation = "source-over";
  ctx.setLineDash([]);
  ctx.clearRect(0, 0, f.w, f.h);
  if (f.noGL) {
    if (f.sh !== 0) fallbackHero(ctx, f);
    else {
      ctx.fillStyle = INK;
      ctx.fillRect(0, 0, f.w, f.h);
    }
  }
  switch (f.scene.id) {
    case "law":
      drawLaw(ctx, f);
      break;
    case "slam":
      drawSlam(ctx, f);
      break;
    case "spray":
      drawSpray(ctx, f);
      break;
    case "bands":
      drawBands(ctx, f);
      break;
    case "spec":
      drawSpec(ctx, f);
      break;
    case "riot":
      drawRiot(ctx, f);
      break;
    case "end":
      drawEnd(ctx, f);
      break;
  }
}
