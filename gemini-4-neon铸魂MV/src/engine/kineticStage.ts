import { getLineStoryboard, type EntryDir } from '../data/choreography';
import { LYRIC_LINES, type LyricLine } from '../data/songData';
import type { SampledMusicState, WordRenderState } from './midiSampler';

export const PALETTE = {
  obsidian: '#05070b',
  marxAmber: '#e6a54b',
  marxGold: '#ffda94',
  marxCrimson: '#c83c2f',
  marxPaper: '#f2e6d0',
  marxMuted: '#9e8f7a',
  dmitriBlue: '#2169ab',
  dmitriCyan: '#7ad3f7',
  dmitriIce: '#eef8ff',
  dmitriMuted: '#7ea5c4',
  choirGold: '#ebd092',
  choirWhite: '#f7fbff',
};

export const FONT_SERIF = '"Cormorant Garamond", "Noto Serif SC", Georgia, serif';
export const FONT_ZH = '"Noto Serif SC", "Cormorant Garamond", serif';
export const FONT_MONO = '"IBM Plex Mono", "Noto Serif SC", monospace';

export function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(e0: number, e1: number, x: number): number {
  if (e1 <= e0) return x >= e1 ? 1 : 0;
  const t = clamp01((x - e0) / (e1 - e0));
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutQuart(x: number): number {
  const t = clamp01(x);
  return 1 - Math.pow(1 - t, 4);
}

export function easeOutExpo(x: number): number {
  const t = clamp01(x);
  return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t);
}

export function easeOutBack(x: number, overshoot = 1.45): number {
  const t = clamp01(x) - 1;
  return 1 + (overshoot + 1) * t * t * t + overshoot * t * t;
}

function drawFittedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  fontStr: (sz: number) => string,
  opts: {
    align?: CanvasTextAlign;
    baseline?: CanvasTextBaseline;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    alpha?: number;
    tracking?: number; // extra px per char
    shadow?: boolean;
    u: number;
  }
): { width: number; size: number } {
  const alpha = opts.alpha ?? 1;
  if (alpha <= 0.004 || !text) return { width: 0, size: baseSize };
  const tracking = opts.tracking ?? 0;
  let sz = baseSize;
  ctx.font = fontStr(sz);

  const measure = (s: string, tr: number) => {
    if (Math.abs(tr) < 0.05) return ctx.measureText(s).width;
    const chars = Array.from(s);
    let w = 0;
    for (let i = 0; i < chars.length; i++) {
      w += ctx.measureText(chars[i]).width;
      if (i < chars.length - 1) w += tr;
    }
    return w;
  };

  let tw = measure(text, tracking);
  let effTrack = tracking;
  if (tw > maxWidth && tw > 0) {
    const ratio = (maxWidth / tw) * 0.985;
    sz = Math.max(12 * opts.u, sz * ratio);
    effTrack = tracking * ratio;
    ctx.font = fontStr(sz);
    tw = measure(text, effTrack);
  }

  ctx.save();
  ctx.textBaseline = opts.baseline ?? 'alphabetic';
  const align = opts.align ?? 'center';
  const startX = align === 'center' ? x - tw * 0.5 : align === 'right' ? x - tw : x;

  const paintPass = (ox: number, oy: number, mode: 'fill' | 'stroke', color: string, a: number) => {
    ctx.globalAlpha = clamp01(a);
    if (mode === 'fill') ctx.fillStyle = color;
    else {
      ctx.strokeStyle = color;
      ctx.lineWidth = opts.strokeWidth ?? 1.2 * opts.u;
      ctx.lineJoin = 'round';
    }
    if (Math.abs(effTrack) < 0.05) {
      ctx.textAlign = 'left';
      if (mode === 'fill') ctx.fillText(text, startX + ox, y + oy);
      else ctx.strokeText(text, startX + ox, y + oy);
    } else {
      ctx.textAlign = 'left';
      let cx = startX + ox;
      const chars = Array.from(text);
      for (let i = 0; i < chars.length; i++) {
        if (mode === 'fill') ctx.fillText(chars[i], cx, y + oy);
        else ctx.strokeText(chars[i], cx, y + oy);
        cx += ctx.measureText(chars[i]).width + effTrack;
      }
    }
  };

  if (opts.shadow !== false && opts.fill) {
    paintPass(1.4 * opts.u, 2.4 * opts.u, 'fill', 'rgba(3, 5, 9, 0.86)', alpha * 0.88);
  }
  if (opts.fill) paintPass(0, 0, 'fill', opts.fill, alpha);
  if (opts.stroke) paintPass(0, 0, 'stroke', opts.stroke, alpha);
  ctx.restore();
  return { width: tw, size: sz };
}

/**
 * Masked slot rise reveal — slides text smoothly UP out of an invisible baseline slot.
 * Crisp editorial Apple/Opus-5.5 reveal with ZERO mid-character horizontal slicing!
 */
function drawMaskedLine(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  fontStr: (sz: number) => string,
  reveal: number, // 0..1
  opts: {
    align?: CanvasTextAlign;
    fill?: string;
    stroke?: string;
    strokeWidth?: number;
    alpha?: number;
    tracking?: number;
    fromTop?: boolean;
    u: number;
  }
): { width: number; size: number } {
  const r = clamp01(reveal);
  const a = (opts.alpha ?? 1) * smoothstep(0, 0.45, r);
  if (a <= 0.004) return { width: 0, size: baseSize };
  const eased = easeOutQuart(r);
  const shift = (1 - eased) * baseSize * 0.72 * (opts.fromTop ? -1 : 1);

  const spanW = Math.max(ctx.canvas.width * 2, 4096);
  ctx.save();
  ctx.beginPath();
  ctx.rect(-spanW * 0.5, y - baseSize * 1.25, spanW, baseSize * 1.62);
  ctx.clip();
  const res = drawFittedText(ctx, text, x, y + shift, maxWidth, baseSize, fontStr, {
    ...opts,
    alpha: a,
    baseline: 'alphabetic',
  });
  ctx.restore();
  return res;
}

/**
 * Poetic clause-by-clause Chinese translation renderer.
 * NEVER slices a Chinese glyph in half mid-stroke! Splits natural clauses (， / —— / 。)
 * and glides each whole clause smoothly up out of a baseline mask with soft opacity.
 */
export function drawPoeticZh(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  baseSize: number,
  align: 'left' | 'center' | 'right',
  color: string,
  alpha: number,
  lineAge: number,
  lineSpan: number,
  u: number,
  weight: '400' | '700' = '400'
): void {
  if (alpha <= 0.005 || !text) return;

  // Split into natural poetic clauses preserving punctuation attached to its clause
  const rawParts = text.split(/(?<=[，。！？——：；])/).filter((p) => p.length > 0);
  const clauses = rawParts.length >= 2 && rawParts.length <= 4 ? rawParts : [text];

  ctx.save();
  let sz = baseSize;
  const setF = (s: number) => {
    ctx.font = `${weight} ${s.toFixed(1)}px ${FONT_ZH}`;
  };
  setF(sz);
  const fullW = ctx.measureText(text).width;
  if (fullW > maxWidth && fullW > 0) {
    sz = Math.max(12.5 * u, sz * (maxWidth / fullW) * 0.985);
    setF(sz);
  }
  const widths = clauses.map((c) => ctx.measureText(c).width);
  const totalW = widths.reduce((a, b) => a + b, 0);
  let penX = align === 'center' ? x - totalW * 0.5 : align === 'right' ? x - totalW : x;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Soft dark clip slot for crisp upward glide without clipping any glyph horizontally
  ctx.beginPath();
  ctx.rect(penX - 16 * u, y - sz * 1.15, totalW + 32 * u, sz * 1.5);
  ctx.clip();

  for (let i = 0; i < clauses.length; i++) {
    const startDelay = i === 0 ? -0.08 : Math.min(lineSpan * 0.36, (i / clauses.length) * lineSpan * 0.42);
    const prog = clamp01((lineAge - startDelay) / 0.30);
    const rise = (1 - easeOutQuart(prog)) * sz * 0.46;
    const ca = alpha * smoothstep(0, 0.72, prog);
    if (ca > 0.004) {
      ctx.globalAlpha = clamp01(ca * 0.85);
      ctx.fillStyle = 'rgba(3, 5, 9, 0.9)';
      ctx.fillText(clauses[i], penX + 0.9 * u, y + rise + 1.8 * u);
      ctx.globalAlpha = clamp01(ca);
      ctx.fillStyle = color;
      ctx.fillText(clauses[i], penX, y + rise);
    }
    penX += widths[i];
  }
  ctx.restore();
}

/** Crisp word-by-word kinetic clause line (per-word rise + spring pop + razor active bar) */
function drawFlowWords(
  ctx: CanvasRenderingContext2D,
  words: WordRenderState[],
  x: number,
  y: number,
  maxWidth: number,
  baseFontSize: number,
  opts: {
    align: 'left' | 'center' | 'right';
    weight?: '400' | '700';
    italic?: boolean;
    uppercase?: boolean;
    upcomingColor: string;
    activeColor: string;
    pastColor: string;
    accentColor: string;
    alpha: number;
    maxLines?: 1 | 2 | 3;
    revealMode?: 'dim' | 'pop'; // dim = all readable, active shines; pop = words appear on beat
    underline?: boolean;
    u: number;
  }
): { totalHeight: number; fontSize: number } {
  const {
    align,
    weight = '700',
    italic = false,
    uppercase = false,
    upcomingColor,
    activeColor,
    pastColor,
    accentColor,
    alpha,
    maxLines = 2,
    revealMode = 'dim',
    underline = false,
    u,
  } = opts;
  if (alpha <= 0.005 || words.length === 0) return { totalHeight: 0, fontSize: baseFontSize };

  const labels = words.map((w) => (uppercase ? w.text.toUpperCase() : w.text));
  const prefix = italic ? `italic ${weight}` : weight;
  let sz = baseFontSize;
  const setF = (s: number) => {
    ctx.font = `${prefix} ${s.toFixed(1)}px ${FONT_SERIF}`;
  };
  setF(sz);

  const sp = () => ctx.measureText(' ').width * (uppercase ? 1.15 : 1.04);
  const measureIdx = (idxs: number[]) => {
    const gap = sp();
    let total = 0;
    for (let i = 0; i < idxs.length; i++) {
      total += ctx.measureText(labels[idxs[i]]).width;
      if (i < idxs.length - 1) total += gap;
    }
    return total;
  };

  const allIdx = words.map((_, i) => i);
  let rows: number[][] = [allIdx];
  if (measureIdx(allIdx) > maxWidth && maxLines >= 2 && words.length >= 3) {
    // Balanced 2-line split favoring punctuation breaks
    let best = Math.ceil(words.length / 2);
    let bestScore = Infinity;
    for (let s = 1; s < words.length; s++) {
      const w0 = measureIdx(allIdx.slice(0, s));
      const w1 = measureIdx(allIdx.slice(s));
      const punct = /[,;:.!?—]$/.test(words[s - 1].text) ? -maxWidth * 0.28 : 0;
      const sc = Math.abs(w0 - w1) + Math.max(0, Math.max(w0, w1) - maxWidth) * 3 + punct;
      if (sc < bestScore) {
        bestScore = sc;
        best = s;
      }
    }
    rows = [allIdx.slice(0, best), allIdx.slice(best)];
  }

  let widest = Math.max(...rows.map(measureIdx));
  if (widest > maxWidth && widest > 0) {
    sz = Math.max(13 * u, sz * (maxWidth / widest) * 0.985);
    setF(sz);
  }

  const lineH = sz * 1.24;
  const gap = sp();
  ctx.save();
  ctx.textBaseline = 'alphabetic';
  ctx.textAlign = 'left';

  for (let r = 0; r < rows.length; r++) {
    const idxs = rows[r];
    const rw = measureIdx(idxs);
    const ry = y + r * lineH;
    let cx = align === 'center' ? x - rw * 0.5 : align === 'right' ? x - rw : x;

    for (let k = 0; k < idxs.length; k++) {
      const i = idxs[k];
      const ws = words[i];
      const lbl = labels[i];
      const ww = ctx.measureText(lbl).width;

      const arrived = clamp01((ws.sinceStart + 0.08) / 0.20);
      if (revealMode === 'pop' && arrived <= 0.01) {
        cx += ww + gap;
        continue;
      }

      const popLift = revealMode === 'pop' ? (1 - easeOutQuart(arrived)) * 12 * u : 0;
      const beatLift = ws.isActive ? -Math.sin(ws.progress * Math.PI) * 3.0 * u : 0;
      const wordScale = ws.isActive ? 1 + Math.sin(ws.progress * Math.PI) * 0.045 : 1;
      const wordAlpha =
        revealMode === 'pop'
          ? alpha * smoothstep(0, 0.65, arrived) * (ws.isActive ? 1 : ws.isPast ? 0.93 : 0.85)
          : alpha * (ws.isActive ? 1 : ws.isPast ? 0.95 : 0.60);

      ctx.save();
      ctx.translate(cx + ww * 0.5, ry + popLift + beatLift);
      if (wordScale !== 1) ctx.scale(wordScale, wordScale);

      // Clean dark ink drop (zero neon halo!)
      ctx.globalAlpha = clamp01(wordAlpha * 0.9);
      ctx.fillStyle = 'rgba(3, 5, 9, 0.88)';
      ctx.fillText(lbl, -ww * 0.5 + 1.1 * u, 2.2 * u);

      ctx.globalAlpha = clamp01(wordAlpha);
      ctx.fillStyle = ws.isActive ? activeColor : ws.isPast ? pastColor : upcomingColor;
      ctx.fillText(lbl, -ww * 0.5, 0);

      if (underline && ws.isActive) {
        const uw = ww * Math.max(0.18, easeOutCubic(ws.progress));
        ctx.fillStyle = accentColor;
        ctx.globalAlpha = clamp01(alpha * 0.9);
        ctx.fillRect(-ww * 0.5, 5.5 * u, uw, Math.max(1.3, 1.9 * u));
      }
      ctx.restore();

      cx += ww + gap;
    }
  }

  ctx.restore();
  return { totalHeight: rows.length * lineH, fontSize: sz };
}

/** Find first atomic word matching regex to lock hero impact directly to the spoken syllable */
function findWordTime(words: WordRenderState[], re: RegExp, fallback: number): number {
  const found = words.find((w) => re.test(w.text));
  return found ? found.start : fallback;
}

/** Smooth continuous direction offset for entry & exit momentum */
function entryOffset(dir: EntryDir, enter: number, exit: number, u: number): { dx: number; dy: number; sc: number } {
  const eIn = 1 - easeOutExpo(enter);
  const eOut = exit * exit;
  const dist = 34 * u;
  switch (dir) {
    case 'left':
      return { dx: -eIn * dist + eOut * dist * 0.8, dy: 0, sc: 1 };
    case 'right':
      return { dx: eIn * dist - eOut * dist * 0.8, dy: 0, sc: 1 };
    case 'up':
      return { dx: 0, dy: eIn * dist * 0.85 - eOut * dist * 0.7, sc: 1 };
    case 'down':
      return { dx: 0, dy: -eIn * dist * 0.95 + eOut * dist * 0.6, sc: 1 };
    case 'zoom':
      return { dx: 0, dy: 0, sc: lerp(1.09, 1, easeOutQuart(enter)) * lerp(1, 0.96, eOut) };
    case 'split':
      return { dx: 0, dy: eIn * 10 * u, sc: lerp(1.04, 1, easeOutQuart(enter)) };
    default:
      return { dx: 0, dy: eIn * 14 * u - eOut * 10 * u, sc: 1 };
  }
}

/** Soft sculpted cinema scrim localized right behind hero typography (never an ugly box!) */
function drawSoftSpotlightScrim(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  strength: number
): void {
  if (strength <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(1, ry / Math.max(1, rx));
  const g = ctx.createRadialGradient(0, 0, rx * 0.1, 0, 0, rx);
  g.addColorStop(0, `rgba(3, 5, 10, ${clamp01(strength).toFixed(3)})`);
  g.addColorStop(0.58, `rgba(3, 5, 10, ${(clamp01(strength) * 0.45).toFixed(3)})`);
  g.addColorStop(1, 'rgba(3, 5, 10, 0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, rx, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * DEPTH SANDWICH LAYER: Giant translucent structural echo word behind procedural geometry.
 * Creates real 2.5D film parallax between background oil painting and foreground typography.
 */
export function drawDepthWatermark(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ms: SampledMusicState,
  u: number
): void {
  const ln = ms.activeLine;
  if (!ln || ms.activeLineAlpha <= 0.02 || ms.act.id === 'bridge') return;
  const sb = getLineStoryboard(ln.id);
  if (sb.layout === 'pillar-forest' || sb.layout === 'triptych-slam' || sb.layout === 'monument-whisper') return;

  const isMarx = ln.speaker === 'marx';
  const isDmitri = ln.speaker === 'dmitri';
  const isChoir = ln.speaker === 'choir';
  const a = ms.activeLineAlpha * (isChoir ? 0.055 : 0.068);
  const drift = (ms.activeLineAge / Math.max(1, ms.activeLineSpan) - 0.5) * 38 * u;

  ctx.save();
  ctx.translate(w * 0.5 + (isMarx ? -drift : drift), h * (isChoir ? 0.36 : 0.52));
  const sz = Math.round(210 * u);
  drawFittedText(
    ctx,
    sb.hero,
    0,
    0,
    w * 1.08,
    sz,
    (s) => `${isDmitri ? 'italic ' : ''}700 ${s.toFixed(0)}px ${FONT_SERIF}`,
    {
      align: 'center',
      baseline: 'middle',
      stroke: isMarx ? PALETTE.marxAmber : isDmitri ? PALETTE.dmitriCyan : PALETTE.choirGold,
      strokeWidth: 1.15 * u,
      alpha: a,
      shadow: false,
      u,
    }
  );
  ctx.restore();
}

/**
 * 11.9-SECOND INSTRUMENTAL PRELUDE (20.1s -> 31.865s)
 * Locked directly to the REAL timpani rolls (20.35–21.54s, 26.45–26.96s, 31.20s)
 * and kicks (21.70s, 27.14s) so the silence before Verse 1 swells with thriller tension!
 */
export function drawIntroPrelude(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  showZh: boolean,
  u: number
): void {
  if (t < 20.4 || t >= 31.865) return;

  // Card 1: Kick 21.70s -> 26.3s: "§ I · MATERIE"
  if (t >= 21.55 && t < 26.45) {
    const enter = clamp01((t - 21.55) / 0.35);
    const exit = clamp01((t - 25.8) / 0.65);
    const a = easeOutCubic(enter) * (1 - exit);
    const sc = lerp(1.12, 1.0, easeOutExpo(enter));
    ctx.save();
    ctx.translate(w * 0.5, h * 0.34);
    ctx.scale(sc, sc);
    drawFittedText(ctx, 'AXIOMATA · LONDON · § I', 0, -42 * u, w * 0.6, 11.5 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
      fill: PALETTE.dmitriCyan,
      alpha: a * 0.78,
      tracking: 3.5 * u,
      u,
    });
    drawMaskedLine(ctx, 'DAS BLAUE BUCH', 0, 8 * u, w * 0.76, 54 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
      fill: PALETTE.dmitriIce,
      alpha: a * 0.94,
      tracking: lerp(12 * u, 5 * u, easeOutQuart(enter)),
      u,
    });
    if (showZh) {
      drawPoeticZh(ctx, '无名寄件 · 门前蓝皮书', 0, 42 * u, w * 0.6, 17 * u, 'center', '#bcdaf0', a * 0.82, t - 21.7, 2.5, u);
    }
    ctx.restore();
  }

  // Card 2: Kick 27.14s -> 31.2s: "MARX ↔ DMITRI" tension lock
  if (t >= 26.95 && t < 31.78) {
    const enter = clamp01((t - 26.95) / 0.32);
    const whip = smoothstep(31.18, 31.78, t);
    const a = easeOutCubic(enter) * (1 - whip);
    const splitGap = lerp(90 * u, 28 * u, easeOutExpo(enter)) - whip * 28 * u;

    ctx.save();
    const cy = h * 0.35;
    drawFittedText(ctx, 'MARX · DE', w * 0.5 - splitGap - 18 * u, cy, w * 0.38, 30 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
      align: 'right',
      baseline: 'middle',
      fill: PALETTE.marxAmber,
      alpha: a * 0.95,
      tracking: 3 * u,
      u,
    });
    drawFittedText(ctx, 'DMITRI · RU', w * 0.5 + splitGap + 18 * u, cy, w * 0.38, 30 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, {
      align: 'left',
      baseline: 'middle',
      fill: PALETTE.dmitriCyan,
      alpha: a * 0.95,
      tracking: 3 * u,
      u,
    });

    // Vertical forged blade descending between the two names on the 31.20s timpani hit
    const bladeH = (44 + ms.timpani * 80 + whip * 220) * u;
    ctx.strokeStyle = PALETTE.choirWhite;
    ctx.globalAlpha = a * 0.85;
    ctx.lineWidth = (1.3 + whip * 2) * u;
    ctx.beginPath();
    ctx.moveTo(w * 0.5, cy - bladeH * 0.5);
    ctx.lineTo(w * 0.5, cy + bladeH * 0.5);
    ctx.stroke();

    if (showZh) {
      drawPoeticZh(ctx, '第一幕 · 门前蓝书', w * 0.5, cy + 56 * u, w * 0.5, 16 * u, 'center', PALETTE.marxPaper, a * 0.8, t - 27.15, 2.0, u);
    }
    ctx.restore();
  }
}

/** Faint drifting ghost echo of outgoing line for true continuous MG velocity handoff */
function drawOutgoingGhost(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  prev: LyricLine,
  exit: number,
  alpha: number,
  u: number
): void {
  if (alpha <= 0.015) return;
  const sb = getLineStoryboard(prev.id);
  const dx = sb.entry === 'left' ? exit * 65 * u : sb.entry === 'right' ? -exit * 65 * u : 0;
  const dy = -exit * 36 * u;
  const col =
    prev.speaker === 'marx'
      ? PALETTE.marxAmber
      : prev.speaker === 'dmitri'
        ? PALETTE.dmitriCyan
        : PALETTE.dmitriIce;
  ctx.save();
  drawFittedText(
    ctx,
    prev.text,
    w * 0.5 + dx,
    h * 0.5 + dy,
    w * 0.82,
    24 * u,
    (s) => `italic 400 ${s}px ${FONT_SERIF}`,
    {
      align: 'center',
      fill: col,
      alpha: alpha * 0.26,
      shadow: false,
      u,
    }
  );
  ctx.restore();
}

/** Faint German thesis palimpsest across the European sky during Chorus */
function drawGermanPalimpsest(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  alpha: number,
  secondLine: boolean,
  u: number
): void {
  if (alpha <= 0.01) return;
  const text = secondLine ? LYRIC_LINES[1].text : LYRIC_LINES[0].text;
  const cy = h * 0.21;
  const driftX = Math.sin(t * 0.35) * 18 * u;
  ctx.save();
  drawFittedText(ctx, text, w * 0.5 + driftX, cy, w * 0.88, 52 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, {
    align: 'center',
    baseline: 'middle',
    fill: PALETTE.dmitriIce,
    alpha: alpha * 0.16,
    tracking: 2.5 * u,
    shadow: false,
    u,
  });
  ctx.restore();
}

/**
 * MASTER FULL-STAGE KINETIC TYPOGRAPHY DIRECTOR
 * Dispatches each of the 70 lines into its bespoke full-canvas composition.
 */
export function renderKineticStage(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  opts: {
    showZh: boolean;
    letterboxH: number;
    prismImage?: HTMLImageElement | ImageBitmap;
  }
): void {
  const u = h / 720;
  const { showZh, letterboxH, prismImage } = opts;
  const safeTop = letterboxH + 24 * u;
  const safeBot = h - letterboxH - 22 * u;

  // ── 11.9s Intro Timpani Prelude (20.4 -> 31.865s) ──
  drawIntroPrelude(ctx, w, h, t, ms, showZh, u);

  // ── BRIDGE DUEL (156.28 -> 177.28s): Full dynamic razor split-screen courtroom ──
  if (ms.act.id === 'bridge') {
    renderBridgeDuel(ctx, w, h, t, ms, showZh, safeTop, safeBot, u);
    return;
  }

  // Smooth ghost departure of previous line
  if (ms.prevLine && ms.prevLineAlpha > 0.015) {
    drawOutgoingGhost(ctx, w, h, ms.prevLine, ms.prevLineExit, ms.prevLineAlpha, u);
  }

  const ln = ms.activeLine;
  if (!ln || ms.activeLineAlpha <= 0.004) return;

  const sb = getLineStoryboard(ln.id);
  const a = ms.activeLineAlpha;
  const enter = ms.activeLineEnter;
  const exit = ms.activeLineExit;
  const words = ms.activeWords;
  const age = ms.activeLineAge;
  const span = ms.activeLineSpan;
  const mv = entryOffset(sb.entry, enter, exit, u);

  switch (sb.layout) {
    // =========================================================================
    // 1. MONUMENT WHISPER — Intro DE (Lines 0 & 1, honoring 1.79s & 1.50s silences!)
    // =========================================================================
    case 'monument-whisper': {
      const isLine0 = ln.id === 0;
      // Split exactly where the old man pauses in the voice recording!
      const p2Start = isLine0 ? 12.02 : 18.42;
      const p1Reveal = clamp01((t - ln.start + 0.14) / 0.72);
      const p2Reveal = clamp01((t - p2Start) / 0.65);

      const part1 = isLine0 ? 'Ein neues Gespenst' : 'Das Gespenst';
      const part2 = isLine0 ? 'geht um in Europa.' : 'des Individualismus.';
      const zh1 = isLine0 ? '一个新的幽灵' : '个人主义的幽灵。';
      const zh2 = isLine0 ? '，在欧洲游荡。' : '';

      const cy = h * 0.50;
      drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.48, h * 0.28, a * 0.56);

      ctx.save();
      ctx.translate(0, (1 - easeOutQuart(p1Reveal)) * 10 * u - exit * 18 * u);

      // Ghost numeral 1848 behind the prophecy
      drawFittedText(ctx, isLine0 ? 'I' : 'II', w * 0.5, cy - 86 * u, w * 0.2, 13 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        fill: isLine0 ? PALETTE.marxAmber : PALETTE.dmitriCyan,
        alpha: a * 0.68,
        tracking: 6 * u,
        u,
      });

      // Part 1 gently lifts when Part 2 arrives after the breath!
      const lift = easeOutQuart(p2Reveal) * 28 * u;
      const tr1 = lerp(9 * u, 2.2 * u, easeOutQuart(p1Reveal));
      drawMaskedLine(
        ctx,
        part1,
        w * 0.5,
        cy - lift,
        w * 0.84,
        (isLine0 ? 58 : 50) * u,
        (s) => `italic 400 ${s}px ${FONT_SERIF}`,
        p1Reveal,
        {
          fill: isLine0 ? '#f4eee4' : '#e6f3fc',
          alpha: a * lerp(1, 0.74, p2Reveal),
          tracking: tr1,
          u,
        }
      );

      // Part 2 emerges dramatically out of the pause
      if (p2Reveal > 0.005) {
        const tr2 = lerp(14 * u, 3.0 * u, easeOutQuart(p2Reveal));
        drawMaskedLine(
          ctx,
          part2,
          w * 0.5,
          cy + 36 * u,
          w * 0.86,
          (isLine0 ? 52 : 66) * u,
          (s) => `${isLine0 ? 'italic 700' : '700'} ${s}px ${FONT_SERIF}`,
          p2Reveal,
          {
            fill: isLine0 ? PALETTE.marxGold : PALETTE.dmitriCyan,
            alpha: a,
            tracking: tr2,
            u,
          }
        );

        // Expanding thin copperplate line between lines
        const rw = easeOutExpo(p2Reveal) * w * 0.22;
        const rg = ctx.createLinearGradient(w * 0.5 - rw, 0, w * 0.5 + rw, 0);
        rg.addColorStop(0, 'rgba(122,211,247,0)');
        rg.addColorStop(0.5, isLine0 ? PALETTE.marxAmber : PALETTE.dmitriCyan);
        rg.addColorStop(1, 'rgba(122,211,247,0)');
        ctx.strokeStyle = rg;
        ctx.globalAlpha = a * 0.72;
        ctx.lineWidth = 1.0 * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - rw, cy + 56 * u);
        ctx.lineTo(w * 0.5 + rw, cy + 56 * u);
        ctx.stroke();
      }

      if (showZh) {
        const fullZh = isLine0 ? (p2Reveal > 0.08 ? zh1 + zh2 : zh1) : zh1;
        drawPoeticZh(
          ctx,
          fullZh,
          w * 0.5,
          cy + (p2Reveal > 0.05 ? 92 : 48) * u,
          w * 0.72,
          21 * u,
          'center',
          isLine0 ? '#ded5c8' : '#c9e4f7',
          a * 0.92,
          isLine0 ? age : t - p2Start + 0.35,
          span,
          u
        );
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 2. BROADSIDE HERO — Marx Editorial Manifesto (Lines 2, 5)
    // =========================================================================
    case 'broadside-hero': {
      const rightSide = ln.id === 5;
      const anchorX = rightSide ? w * 0.90 : w * 0.10;
      const align = rightSide ? 'right' : 'left';
      const cy = rightSide ? h * 0.44 : h * 0.54;
      const punch = 1 + ms.kickRecoil * 0.03;

      drawSoftSpotlightScrim(ctx, rightSide ? w * 0.66 : w * 0.34, cy, w * 0.44, h * 0.30, a * 0.62);

      ctx.save();
      ctx.translate(mv.dx, mv.dy);

      // Slammed vertical iron press bar
      const barX = rightSide ? anchorX + 18 * u : anchorX - 18 * u;
      const barH = easeOutExpo(enter) * 195 * u;
      ctx.fillStyle = PALETTE.marxAmber;
      ctx.globalAlpha = a * 0.92;
      ctx.fillRect(barX, cy - 92 * u, 3.6 * u, barH);

      // Micro lead-in index
      drawFittedText(
        ctx,
        rightSide ? 'VERSE I · 04 · MARX · DE' : 'VERSE I · 01 · MARX · DE',
        anchorX,
        cy - 76 * u,
        w * 0.5,
        11 * u,
        (s) => `600 ${s}px ${FONT_MONO}`,
        { align, fill: PALETTE.marxAmber, alpha: a * 0.85, tracking: 2.5 * u, u }
      );

      // Colossal hero anchor word slamming in
      ctx.save();
      ctx.translate(anchorX, cy - 12 * u);
      ctx.scale(punch, punch);
      drawMaskedLine(ctx, sb.hero, 0, 0, w * 0.68, 92 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
        align,
        fill: PALETTE.marxPaper,
        alpha: a * 0.98,
        tracking: 4 * u,
        u,
      });
      ctx.restore();

      // Thin horizontal broadside rule
      const ruleW = easeOutExpo(enter) * w * 0.42;
      ctx.fillStyle = 'rgba(230, 165, 75, 0.5)';
      ctx.globalAlpha = a;
      ctx.fillRect(rightSide ? anchorX - ruleW : anchorX, cy + 8 * u, ruleW, 1.1 * u);

      // Full crisp German lyric words flowing on exact beat
      const flow = drawFlowWords(ctx, words, anchorX, cy + 44 * u, w * 0.68, 30 * u, {
        align,
        weight: '400',
        italic: true,
        upcomingColor: PALETTE.marxMuted,
        activeColor: PALETTE.marxGold,
        pastColor: PALETTE.marxPaper,
        accentColor: PALETTE.marxAmber,
        alpha: a,
        underline: true,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, anchorX, cy + 48 * u + flow.totalHeight, w * 0.66, 19.5 * u, align, '#e5d4ba', a * 0.93, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 3. CALLOUT BOOK — Line 3 ("ein blaues Buch am Tor") anchored to painted book!
    // =========================================================================
    case 'callout-book': {
      // Exact painted book top-corner in scene_02_blue_book.jpg
      const bx = w * 0.445;
      const by = h * 0.485;
      const wireP = easeOutExpo(clamp01(age / 0.55));
      const tx = w * 0.54;
      const ty = h * 0.30;

      drawSoftSpotlightScrim(ctx, w * 0.71, h * 0.36, w * 0.34, h * 0.24, a * 0.64);

      ctx.save();
      // Glowing cyan blueprint wire frame tracing the real frosted blue book
      ctx.strokeStyle = PALETTE.dmitriCyan;
      ctx.globalAlpha = a * 0.72 * wireP;
      ctx.lineWidth = 1.25 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.27, h * 0.56);
      ctx.lineTo(bx, by);
      ctx.lineTo(w * 0.64, h * 0.625);
      ctx.lineTo(w * 0.45, h * 0.745);
      ctx.closePath();
      ctx.stroke();

      // Leader wire shooting from book spine right into the typography docket
      const elbowX = lerp(bx, tx - 14 * u, wireP);
      const elbowY = lerp(by, ty - 2 * u, wireP);
      ctx.setLineDash([5 * u, 4 * u]);
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(elbowX, elbowY);
      if (wireP > 0.6) {
        const hLen = ((wireP - 0.6) / 0.4) * w * 0.36;
        ctx.lineTo(elbowX + hLen, elbowY);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // Target anchor dot on book corner
      ctx.fillStyle = PALETTE.dmitriIce;
      ctx.globalAlpha = a * 0.95;
      ctx.beginPath();
      ctx.arc(bx, by, 3.2 * u, 0, Math.PI * 2);
      ctx.fill();

      drawFittedText(ctx, 'EXHIBIT 01 · ANONYM · KEIN ABSENDER', tx, ty - 14 * u, w * 0.4, 11 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        align: 'left',
        fill: PALETTE.dmitriCyan,
        alpha: a * 0.85,
        tracking: 2 * u,
        u,
      });

      drawMaskedLine(ctx, 'EIN BLAUES BUCH', tx, ty + 48 * u, w * 0.42, 54 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
        align: 'left',
        fill: PALETTE.dmitriIce,
        alpha: a,
        tracking: 2.5 * u,
        u,
      });

      const flow = drawFlowWords(ctx, words, tx, ty + 86 * u, w * 0.41, 25 * u, {
        align: 'left',
        weight: '400',
        italic: true,
        upcomingColor: '#8aa4b8',
        activeColor: PALETTE.marxGold,
        pastColor: PALETTE.marxPaper,
        accentColor: PALETTE.dmitriCyan,
        alpha: a,
        underline: true,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, tx, ty + 90 * u + flow.totalHeight, w * 0.42, 18 * u, 'left', '#d2e7f7', a * 0.94, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 4. FRACTURE PRISM — Line 4 ("kalt wie Petersburger Eis") optical ice refraction!
    // =========================================================================
    case 'fracture-prism': {
      const eisT = findWordTime(words, /Petersburger|Eis/i, ln.start + 1.5);
      const prismP = smoothstep(ln.start + 0.35, eisT + 0.15, t) * (1 - exit);
      const bandY = h * 0.49;
      const bandH = h * (0.27 * easeOutExpo(prismP));

      drawSoftSpotlightScrim(ctx, w * 0.5, bandY, w * 0.52, h * 0.25, a * 0.58);

      // Base warm amber typography across center
      drawFittedText(ctx, 'PETERSBURGER EIS', w * 0.5, bandY + 12 * u, w * 0.86, 86 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
        align: 'center',
        baseline: 'middle',
        fill: PALETTE.marxPaper,
        alpha: a * 0.32,
        tracking: 8 * u,
        u,
      });

      // Horizontal frozen Neva prism band clipping & optically refracting the text by +14px!
      if (bandH > 2 && prismImage) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, bandY - bandH * 0.5, w, bandH);
        ctx.clip();
        const iw = 'naturalWidth' in prismImage ? prismImage.naturalWidth : prismImage.width;
        const ih = 'naturalHeight' in prismImage ? prismImage.naturalHeight : prismImage.height;
        const cov = Math.max(w / iw, h / ih) * 1.1;
        ctx.globalAlpha = 0.86 * prismP;
        ctx.drawImage(prismImage, (w - iw * cov) * 0.5, (h - ih * cov) * 0.5, iw * cov, ih * cov);
        ctx.fillStyle = 'rgba(8, 28, 52, 0.42)';
        ctx.fillRect(0, bandY - bandH * 0.5, w, bandH);

        // Refracted luminous cyan shift inside the glass!
        const shift = (12 + Math.sin(t * 7) * 2) * u;
        drawFittedText(ctx, 'PETERSBURGER EIS', w * 0.5 + shift, bandY + 6 * u, w * 0.86, 88 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriIce,
          alpha: a * 0.94,
          tracking: 8 * u,
          u,
        });
        ctx.restore();

        // Crisp glacial glass bevel borders
        ctx.save();
        ctx.strokeStyle = PALETTE.dmitriCyan;
        ctx.globalAlpha = prismP * 0.82;
        ctx.lineWidth = 1.4 * u;
        ctx.beginPath();
        ctx.moveTo(0, bandY - bandH * 0.5); ctx.lineTo(w, bandY - bandH * 0.5);
        ctx.moveTo(0, bandY + bandH * 0.5); ctx.lineTo(w, bandY + bandH * 0.5);
        ctx.stroke();
        ctx.restore();
      }

      // Full spoken German words below prism
      const flowY = bandY + Math.max(bandH * 0.5, 48 * u) + 46 * u;
      drawFlowWords(ctx, words, w * 0.5, flowY, w * 0.82, 29 * u, {
        align: 'center',
        upcomingColor: '#8ba4b8',
        activeColor: PALETTE.dmitriIce,
        pastColor: PALETTE.marxPaper,
        accentColor: PALETTE.dmitriCyan,
        alpha: a,
        underline: true,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, flowY + 42 * u, w * 0.78, 19.5 * u, 'center', '#d0e8f9', a * 0.94, age, span, u);
      }
      break;
    }

    // =========================================================================
    // 5. STONE DROP — Line 6 ("Doch Seite eins: Materie zuerst, das ist mein Stein")
    // =========================================================================
    case 'stone-drop': {
      const matT = findWordTime(words, /Materie/i, ln.start + 0.58);
      const zuT = findWordTime(words, /zuerst/i, ln.start + 1.05);
      const steinT = findWordTime(words, /Stein/i, ln.start + 2.05);

      const mP = clamp01((t - matT + 0.04) / 0.28);
      const zP = clamp01((t - zuT + 0.04) / 0.28);
      const sP = clamp01((t - steinT + 0.04) / 0.26);

      drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.48, w * 0.48, h * 0.34, a * 0.68);

      ctx.save();
      drawFittedText(ctx, 'DOCH SEITE EINS :', w * 0.5, h * 0.28, w * 0.5, 16 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        fill: PALETTE.marxAmber,
        alpha: a * smoothstep(0, 0.2, enter) * 0.9,
        tracking: 5 * u,
        u,
      });

      // Heavy block 1: MATERIE slams down with physical back-overshoot!
      if (mP > 0.01) {
        const dropY = lerp(-90 * u, 0, easeOutBack(mP, 0.9));
        drawFittedText(ctx, 'MATERIE', w * 0.5, h * 0.43 + dropY, w * 0.84, 112 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.marxPaper,
          alpha: a * smoothstep(0, 0.25, mP),
          tracking: 10 * u,
          u,
        });
      }

      // Heavy block 2: ZUERST inverted amber-gold iron slab!
      if (zP > 0.01) {
        const dropY = lerp(-60 * u, 0, easeOutBack(zP, 1.0));
        const slabW = 460 * u * easeOutExpo(zP);
        const slabH = 74 * u;
        const sy = h * 0.57 + dropY;
        ctx.fillStyle = PALETTE.marxAmber;
        ctx.globalAlpha = a * 0.92;
        ctx.fillRect(w * 0.5 - slabW * 0.5, sy - slabH * 0.5, slabW, slabH);

        drawFittedText(ctx, 'ZUERST.', w * 0.5, sy + 4 * u, slabW * 0.9, 64 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: '#080604',
          alpha: a * smoothstep(0.1, 0.5, zP),
          tracking: 14 * u,
          shadow: false,
          u,
        });
      }

      // Line coda: "das ist mein STEIN"
      const codaA = a * smoothstep(0, 0.4, clamp01((t - zuT - 0.3) / 0.35));
      drawFittedText(
        ctx,
        'das ist mein Stein.',
        w * 0.5,
        h * 0.70,
        w * 0.65,
        (30 + easeOutBack(sP) * 5) * u,
        (s) => `italic 700 ${s}px ${FONT_SERIF}`,
        {
          fill: sP > 0.1 ? PALETTE.marxGold : PALETTE.marxPaper,
          alpha: codaA,
          u,
        }
      );

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.79, w * 0.76, 20 * u, 'center', '#ebd9be', a * 0.95, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 6. BLADE CLEAVE — Line 7 ("er nimmt mein eigenes Messer") PHYSICALLY SLICES "MESSER"!
    // =========================================================================
    case 'blade-cleave': {
      const messerT = findWordTime(words, /Messer/i, 46.18);
      const cleave = easeOutExpo(clamp01((t - messerT) / 0.42));
      const flash = clamp01(1 - Math.abs(t - (messerT + 0.06)) / 0.22);

      // Exact painted steel diagonal blade line in scene_10_contract_blade.jpg
      const bxTop = w * 0.695;
      const bxBot = w * 0.345;
      const cy = h * 0.48;
      const sep = cleave * 11 * u;

      drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.5, h * 0.26, a * 0.62);

      // Lead-in phrase upper-left
      drawFittedText(ctx, 'er nimmt mein eigenes', w * 0.46, cy - 64 * u, w * 0.6, 26 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, {
        align: 'right',
        fill: PALETTE.marxPaper,
        alpha: a * 0.88,
        u,
      });

      // LEFT-UPPER CLEAVED HALF OF "MESSER" (warm amber-gold)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(bxTop, 0);
      ctx.lineTo(bxBot, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.clip();
      drawFittedText(ctx, 'MESSER', w * 0.51 - sep, cy - sep * 0.48, w * 0.82, 134 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
        align: 'center',
        baseline: 'middle',
        fill: PALETTE.marxGold,
        alpha: a,
        tracking: 12 * u,
        u,
      });
      ctx.restore();

      // RIGHT-LOWER CLEAVED HALF OF "MESSER" (cold ice-cyan)
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(bxTop, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(w, h);
      ctx.lineTo(bxBot, h);
      ctx.closePath();
      ctx.clip();
      drawFittedText(ctx, 'MESSER', w * 0.51 + sep, cy + sep * 0.48, w * 0.82, 134 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
        align: 'center',
        baseline: 'middle',
        fill: PALETTE.dmitriIce,
        alpha: a,
        tracking: 12 * u,
        u,
      });
      ctx.restore();

      // Persistent fine steel cut-line + blinding razor glint right on impact
      if (cleave > 0.02 || flash > 0.01) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const lineA = Math.max(flash * 0.96, cleave * a * 0.58);
        ctx.strokeStyle = `rgba(232, 248, 255, ${lineA.toFixed(3)})`;
        ctx.lineWidth = (1.5 + flash * 5.0) * u;
        ctx.beginPath();
        ctx.moveTo(bxTop, 0);
        ctx.lineTo(bxBot, h);
        ctx.stroke();
        ctx.restore();
      }

      // Concluding clause bottom-right
      const endP = clamp01((t - 46.65) / 0.35);
      if (endP > 0.01) {
        drawMaskedLine(ctx, 'und stößt es in mich rein.', w * 0.54, cy + 92 * u, w * 0.65, 32 * u, (s) => `700 ${s}px ${FONT_SERIF}`, endP, {
          align: 'left',
          fill: PALETTE.marxCrimson,
          alpha: a,
          u,
        });
      }

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', '#eedec8', a * 0.95, age, span, u);
      }
      break;
    }

    // =========================================================================
    // 7. NEGATION CONTRAST — Binary conceptual clashes (Lines 8, 21, 23, 27)
    // =========================================================================
    case 'negation-contrast': {
      const isMarx = ln.speaker === 'marx';
      const isGlitch = ln.id === 27; // "это не бой, а сбой."
      const isNotGod = ln.id === 23; // "история не бог"
      const isClassPeople = ln.id === 21; // "Класс не страдает, страдают люди"
      const cy = h * 0.46;

      drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.52, h * 0.34, a * 0.66);

      ctx.save();
      ctx.translate(mv.dx, mv.dy);

      const midT = ln.start + span * 0.46;
      const strikeP = easeOutExpo(clamp01((t - ln.start - 0.35) / 0.4));
      const secondP = easeOutExpo(clamp01((t - midT) / 0.32));

      if (isGlitch) {
        // Line 27: "это не бой, а СБОЙ." — crisp optical chromatic logic glitch on "сбой"!
        const sboiT = findWordTime(words, /сбой/i, 105.2);
        const sinceSboi = t - sboiT;
        const glitchActive = sinceSboi >= -0.02 && sinceSboi < 0.38;
        const jitterX = glitchActive ? Math.sin(t * 210) * 14 * u * (1 - sinceSboi / 0.38) : 0;

        drawFlowWords(ctx, words.slice(0, 4), w * 0.5, cy - 68 * u, w * 0.78, 26 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: PALETTE.dmitriMuted,
          activeColor: PALETTE.dmitriIce,
          pastColor: '#b9ddf4',
          accentColor: PALETTE.dmitriCyan,
          alpha: a * 0.9,
          u,
        });

        // "НЕ БОЙ" left dimmed struck
        const nb = drawFittedText(ctx, 'НЕ БОЙ', w * 0.34, cy + 16 * u, w * 0.34, 68 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          stroke: 'rgba(122, 211, 247, 0.55)',
          strokeWidth: 1.3 * u,
          alpha: a * 0.75,
          u,
        });
        ctx.strokeStyle = PALETTE.marxCrimson;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = 2.6 * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.34 - nb.width * 0.55, cy + 20 * u);
        ctx.lineTo(w * 0.34 - nb.width * 0.55 + nb.width * 1.1 * strikeP, cy + 12 * u);
        ctx.stroke();

        // Arrow
        drawFittedText(ctx, '→', w * 0.50, cy + 14 * u, 60 * u, 32 * u, (s) => `400 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.dmitriCyan,
          alpha: a * secondP * 0.8,
          baseline: 'middle',
          u,
        });

        // "А СБОЙ." with real RGB split + clean snap-back to monospace logic error!
        if (glitchActive) {
          drawFittedText(ctx, 'А СБОЙ.', w * 0.67 + jitterX, cy + 14 * u, w * 0.38, 74 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
            align: 'center',
            baseline: 'middle',
            fill: '#ff4f45',
            alpha: a * 0.65,
            shadow: false,
            u,
          });
          drawFittedText(ctx, 'А СБОЙ.', w * 0.67 - jitterX, cy + 18 * u, w * 0.38, 74 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
            align: 'center',
            baseline: 'middle',
            fill: PALETTE.dmitriCyan,
            alpha: a * 0.75,
            shadow: false,
            u,
          });
        }
        drawFittedText(ctx, 'А СБОЙ.', w * 0.67, cy + 16 * u, w * 0.38, 74 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriIce,
          alpha: a * Math.max(0.25, smoothstep(sboiT - 0.3, sboiT + 0.08, t)),
          u,
        });
      } else if (isNotGod) {
        // Line 23: "ИСТОРИЯ ≠ БОГ"
        drawFittedText(ctx, 'ИСТОРИЯ', w * 0.32, cy - 6 * u, w * 0.42, 76 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriIce,
          alpha: a,
          u,
        });
        drawFittedText(ctx, '≠', w * 0.585, cy - 8 * u, 90 * u, 88 * u, (s) => `400 ${s}px ${FONT_MONO}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriCyan,
          alpha: a * strikeP,
          u,
        });
        drawFittedText(ctx, 'БОГ', w * 0.75, cy - 6 * u, w * 0.28, 78 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          stroke: 'rgba(232, 196, 122, 0.72)',
          strokeWidth: 1.5 * u,
          alpha: a * lerp(0.85, 0.45, secondP),
          u,
        });
        drawFlowWords(ctx, words, w * 0.5, cy + 78 * u, w * 0.78, 28 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: PALETTE.dmitriMuted,
          activeColor: PALETTE.dmitriIce,
          pastColor: '#cfe8fa',
          accentColor: PALETTE.dmitriCyan,
          alpha: a,
          u,
        });
      } else if (isClassPeople) {
        // Line 21: Hollow struck "КЛАСС" above blazing solid "ЛЮДИ"
        const topW = drawFittedText(ctx, 'КЛАСС', w * 0.5, cy - 52 * u, w * 0.65, 84 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          stroke: 'rgba(155, 192, 220, 0.6)',
          strokeWidth: 1.35 * u,
          alpha: a * 0.7,
          tracking: 16 * u,
          u,
        });
        ctx.strokeStyle = PALETTE.dmitriCyan;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = 2.0 * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - topW.width * 0.56, cy - 52 * u);
        ctx.lineTo(w * 0.5 - topW.width * 0.56 + topW.width * 1.12 * strikeP, cy - 52 * u);
        ctx.stroke();

        drawMaskedLine(ctx, 'ЛЮДИ.', w * 0.5, cy + 68 * u, w * 0.75, 118 * u, (s) => `700 ${s}px ${FONT_SERIF}`, secondP, {
          align: 'center',
          fill: PALETTE.dmitriIce,
          alpha: a,
          tracking: 14 * u,
          u,
        });

        drawFlowWords(ctx, words, w * 0.5, cy + 114 * u, w * 0.80, 25 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: PALETTE.dmitriMuted,
          activeColor: PALETTE.dmitriCyan,
          pastColor: '#d0e8f8',
          accentColor: PALETTE.dmitriCyan,
          alpha: a * 0.9,
          u,
        });
      } else {
        // Line 8: Marx — "DIE KLASSE denkt nicht" / "DER STAAT hat kein Gesicht"
        drawFittedText(ctx, 'DIE KLASSE', w * 0.28, cy - 28 * u, w * 0.42, 64 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          stroke: PALETTE.marxAmber,
          strokeWidth: 1.35 * u,
          alpha: a * 0.82,
          u,
        });
        drawFittedText(ctx, 'denkt nicht.', w * 0.28, cy + 16 * u, w * 0.4, 28 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          fill: PALETTE.marxPaper,
          alpha: a * strikeP,
          u,
        });
        // Vertical rule
        ctx.fillStyle = 'rgba(230, 165, 75, 0.35)';
        ctx.globalAlpha = a;
        ctx.fillRect(w * 0.5, cy - 78 * u, 1.2 * u, 118 * u * enter);

        drawFittedText(ctx, 'DER STAAT', w * 0.72, cy - 28 * u, w * 0.42, 64 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          stroke: PALETTE.marxCrimson,
          strokeWidth: 1.35 * u,
          alpha: a * Math.max(0.2, secondP),
          u,
        });
        drawFittedText(ctx, 'hat kein Gesicht.', w * 0.72, cy + 16 * u, w * 0.4, 28 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          fill: PALETTE.marxGold,
          alpha: a * secondP,
          u,
        });
      }

      if (showZh) {
        drawPoeticZh(
          ctx,
          ln.zh,
          w * 0.5,
          safeBot - 18 * u,
          w * 0.78,
          20 * u,
          'center',
          isMarx ? '#e9d8be' : '#cbe6f9',
          a * 0.94,
          age,
          span,
          u
        );
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 8. PILLAR FOREST — Concrete Poetry aligned to the 7 real painted tree trunks!
    // =========================================================================
    case 'pillar-forest': {
      const isRu = ln.id === 22;
      const trunks = [0.102, 0.295, 0.426, 0.648, 0.698, 0.756, 0.862];
      const labels = isRu
        ? ['Лес', 'не', 'дышит,', 'дышат', 'деревья,', 'по', 'одному.']
        : ['ein', 'Wald', 'ist', 'nichts', 'als', 'Bäume', '— wer?'];

      drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.78, w * 0.48, h * 0.16, a * 0.62);

      ctx.save();
      for (let i = 0; i < trunks.length; i++) {
        const ws = words[Math.min(i, words.length - 1)];
        const wake = easeOutQuart(clamp01((t - (ln.start + i * (span / trunks.length) * 0.78)) / 0.34));
        const tx = trunks[i] * w;
        const ty = h * (0.33 + (i % 3) * 0.105);

        // Delicate vertical moonlight thread
        ctx.strokeStyle = isRu ? PALETTE.dmitriCyan : PALETTE.marxAmber;
        ctx.globalAlpha = a * wake * 0.52;
        ctx.lineWidth = 1.0 * u;
        ctx.beginPath();
        ctx.moveTo(tx, ty + 14 * u);
        ctx.lineTo(tx, h * 0.74);
        ctx.stroke();

        // Crisp solitary numeral x1..x7
        drawFittedText(ctx, `0${i + 1}`, tx, ty - 28 * u, 40 * u, 10.5 * u, (s) => `400 ${s}px ${FONT_MONO}`, {
          fill: isRu ? PALETTE.dmitriCyan : PALETTE.marxAmber,
          alpha: a * wake * 0.72,
          u,
        });

        // Solitary word hovering beside its tree trunk
        const isLit = ws?.isActive || i === trunks.length - 1;
        drawFittedText(
          ctx,
          labels[i],
          tx,
          ty + (1 - wake) * 14 * u,
          w * 0.16,
          (i === 5 || i === 6 ? 34 : 29) * u,
          (s) => `${isLit ? '700' : '400'} ${s}px ${FONT_SERIF}`,
          {
            fill: isLit ? (isRu ? PALETTE.dmitriIce : PALETTE.marxGold) : '#c5d9e8',
            alpha: a * Math.max(0.18, wake),
            u,
          }
        );
      }

      // Unified readable full phrase near bottom horizon
      drawFlowWords(ctx, words, w * 0.5, safeBot - (showZh ? 56 : 22) * u, w * 0.84, 24 * u, {
        align: 'center',
        italic: true,
        weight: '400',
        upcomingColor: '#7e9cb2',
        activeColor: '#ffffff',
        pastColor: '#dcecf7',
        accentColor: isRu ? PALETTE.dmitriCyan : PALETTE.marxAmber,
        alpha: a * 0.9,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', isRu ? '#cce7fa' : '#e8d7bd', a * 0.95, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 9. TRIPTYCH SLAM — Line 10 (PROUDHON / BAKUNIN / DÜHRING full-screen 3-column slash!)
    // =========================================================================
    case 'triptych-slam': {
      const cols = [
        { name: 'PROUDHON', year: 'I', appear: 53.72, strike: 54.18, x: w * 0.19 },
        { name: 'BAKUNIN', year: 'II', appear: 54.52, strike: 54.90, x: w * 0.50 },
        { name: 'DÜHRING', year: 'III', appear: 55.02, strike: 55.34, x: w * 0.81 },
      ];
      const cy = h * 0.46;
      drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.56, h * 0.30, a * 0.68);

      ctx.save();
      drawFittedText(ctx, 'ICH HAB ZERLEGT', w * 0.5, cy - 88 * u, w * 0.5, 13 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        fill: PALETTE.marxAmber,
        alpha: a * 0.85,
        tracking: 5 * u,
        u,
      });

      // Vertical column hairlines
      ctx.strokeStyle = 'rgba(230, 165, 75, 0.22)';
      ctx.globalAlpha = a;
      ctx.lineWidth = 1.0 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.345, cy - 58 * u); ctx.lineTo(w * 0.345, cy + 58 * u);
      ctx.moveTo(w * 0.655, cy - 58 * u); ctx.lineTo(w * 0.655, cy + 58 * u);
      ctx.stroke();

      for (const col of cols) {
        const pIn = easeOutBack(clamp01((t - col.appear) / 0.22), 1.1);
        const pStrike = easeOutExpo(clamp01((t - col.strike) / 0.19));
        if (t < col.appear - 0.05) continue;
        const vis = clamp01((t - col.appear + 0.05) / 0.14);

        ctx.save();
        ctx.translate(col.x, cy);
        const sc = lerp(1.24, 1.0, pIn);
        ctx.scale(sc, sc);
        drawFittedText(ctx, col.year, 0, -38 * u, w * 0.25, 11 * u, (s) => `400 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.marxMuted,
          alpha: a * vis * 0.72,
          u,
        });
        const m = drawFittedText(ctx, col.name, 0, 4 * u, w * 0.27, 50 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.marxPaper,
          alpha: a * vis * lerp(1, 0.44, pStrike),
          tracking: 2.5 * u,
          u,
        });
        if (pStrike > 0.01) {
          ctx.strokeStyle = PALETTE.marxCrimson;
          ctx.globalAlpha = a * 0.96;
          ctx.lineWidth = 4.2 * u;
          ctx.beginPath();
          ctx.moveTo(-m.width * 0.56, 12 * u);
          ctx.lineTo(-m.width * 0.56 + m.width * 1.12 * pStrike, -10 * u);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Concluding stamp: "SATZ UM SATZ."
      const satzP = easeOutQuart(clamp01((t - 55.38) / 0.3));
      if (satzP > 0.01) {
        drawMaskedLine(ctx, 'SATZ UM SATZ.', w * 0.5, cy + 102 * u, w * 0.6, 36 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, satzP, {
          fill: PALETTE.marxGold,
          alpha: a,
          tracking: 6 * u,
          u,
        });
      }

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', '#ead8be', a * 0.95, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 10. SQUEEZE CORNER — Line 11 ("und für mich ist kein Platz." + 2.41s vacuum!)
    // =========================================================================
    case 'squeeze-corner': {
      const encroach = smoothstep(56.4, 60.8, t);
      const wallX = lerp(w * 0.92, w * 0.44, encroach);
      const keinT = 58.8;
      const keinHold = smoothstep(keinT, 59.4, t);

      // Visible advancing Prussian-blue calculation wall
      ctx.save();
      const wg = ctx.createLinearGradient(wallX, 0, w, 0);
      wg.addColorStop(0, `rgba(18, 72, 126, ${(0.42 * encroach * a).toFixed(3)})`);
      wg.addColorStop(1, `rgba(8, 30, 56, ${(0.82 * encroach * a).toFixed(3)})`);
      ctx.fillStyle = wg;
      ctx.fillRect(wallX, 0, w - wallX, h);

      ctx.strokeStyle = PALETTE.dmitriCyan;
      ctx.globalAlpha = encroach * a * 0.30;
      ctx.lineWidth = 0.85 * u;
      const step = 38 * u;
      ctx.beginPath();
      for (let gx = wallX; gx < w; gx += step) {
        ctx.moveTo(gx, 0); ctx.lineTo(gx, h);
      }
      for (let gy = letterboxH; gy < h - letterboxH; gy += step) {
        ctx.moveTo(wallX, gy); ctx.lineTo(w, gy);
      }
      ctx.stroke();

      // Razor pushing vertical edge
      ctx.globalAlpha = encroach * a * 0.9;
      ctx.lineWidth = 2.0 * u;
      ctx.beginPath();
      ctx.moveTo(wallX, 0); ctx.lineTo(wallX, h);
      ctx.stroke();

      // Calculating numerals ticking calmly inside Dmitri's encroaching wall
      if (encroach > 0.25) {
        drawFittedText(
          ctx,
          `∑(xᵢ) = ${(t * 14.37).toFixed(2)}`,
          lerp(wallX + 24 * u, w * 0.72, 0.5),
          h * 0.48,
          Math.max(80 * u, w - wallX - 40 * u),
          14 * u,
          (s) => `400 ${s}px ${FONT_MONO}`,
          { fill: PALETTE.dmitriCyan, alpha: encroach * a * 0.65, u }
        );
      }
      ctx.restore();

      // Marx's text physically constrained inside [0.06w .. wallX - 24u]
      const availW = Math.max(w * 0.28, wallX - w * 0.08 - 24 * u);
      const lx = w * 0.07;
      const cy = h * 0.48;
      drawSoftSpotlightScrim(ctx, lx + availW * 0.45, cy, availW * 0.72, h * 0.26, a * 0.6);

      drawFlowWords(ctx, words, lx, cy - 28 * u, availW, 30 * u, {
        align: 'left',
        upcomingColor: PALETTE.marxMuted,
        activeColor: PALETTE.marxGold,
        pastColor: PALETTE.marxPaper,
        accentColor: PALETTE.marxAmber,
        alpha: a * lerp(1, 0.42, keinHold),
        underline: true,
        u,
      });

      // Dramatic vacuum punch lingering through 59.66 -> 62.07s!
      if (keinHold > 0.02) {
        drawMaskedLine(ctx, 'KEIN PLATZ.', lx, cy + 72 * u, availW, 66 * u, (s) => `700 ${s}px ${FONT_SERIF}`, keinHold, {
          align: 'left',
          fill: PALETTE.marxCrimson,
          alpha: a,
          tracking: 3 * u,
          u,
        });
      }

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, lx, cy + 114 * u, availW, 18.5 * u, 'left', '#e8d7be', a * 0.94, age, span, u);
      }
      break;
    }

    // =========================================================================
    // 11. CHORUS MONUMENT — 4 completely distinct full-stage anthem compositions!
    // =========================================================================
    case 'chorus-monument': {
      const code = sb.counter ?? '0';
      const isPassB = code.endsWith('b');
      const kind = code[0]; // '0', '1', '2', '3'
      const gold = isPassB ? PALETTE.choirGold : PALETTE.dmitriCyan;
      const pulse = 1 + ms.kickRecoil * 0.032;

      ctx.save();
      ctx.translate(mv.dx, mv.dy);

      if (kind === '0') {
        // "A new ghost walks through Europe, cold and blue,"
        drawGermanPalimpsest(ctx, w, h, t, a * (isPassB ? 0.65 : 1.0), false, u);
        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.54, w * 0.52, h * 0.25, a * 0.58);

        const coldT = findWordTime(words, /cold/i, ln.start + 1.8);
        const coldP = easeOutQuart(clamp01((t - coldT) / 0.36));

        ctx.save();
        ctx.translate(w * 0.5, h * 0.49);
        ctx.scale(pulse, pulse);
        drawMaskedLine(ctx, 'A NEW GHOST', 0, 0, w * 0.86, (isPassB ? 98 : 88) * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
          fill: PALETTE.choirWhite,
          alpha: a,
          tracking: lerp(18 * u, 7 * u, easeOutQuart(enter)),
          u,
        });
        ctx.restore();

        drawFlowWords(ctx, words.slice(3, 6), w * 0.5, h * 0.575, w * 0.7, 30 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: '#98b7ce',
          activeColor: '#ffffff',
          pastColor: '#dff0fc',
          accentColor: gold,
          alpha: a * 0.92,
          u,
        });

        if (coldP > 0.01) {
          drawMaskedLine(ctx, 'COLD AND BLUE.', w * 0.5, h * 0.665, w * 0.6, 38 * u, (s) => `700 ${s}px ${FONT_SERIF}`, coldP, {
            fill: PALETTE.dmitriCyan,
            alpha: a,
            tracking: 12 * u,
            u,
          });
        }

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.75, w * 0.72, 20.5 * u, 'center', isPassB ? '#f2e4c7' : '#d2eafc', a * 0.94, age, span, u);
        }
      } else if (kind === '1') {
        // "no army, no anthem, only proof." — 3-BEAT VERTICAL MONOLITH STACK!
        const armyT = findWordTime(words, /army/i, ln.start + 0.18);
        const anthT = findWordTime(words, /anthem/i, ln.start + 0.85);
        const proofT = findWordTime(words, /proof/i, ln.start + 1.65);

        const p1 = easeOutExpo(clamp01((t - armyT + 0.14) / 0.25));
        const p2 = easeOutExpo(clamp01((t - anthT + 0.12) / 0.25));
        const p3 = easeOutBack(clamp01((t - proofT + 0.14) / 0.30), 1.0);

        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.50, w * 0.46, h * 0.34, a * 0.65);

        // NO ARMY (struck smoothly once anthem arrives)
        const s1 = smoothstep(anthT, anthT + 0.2, t);
        const m1 = drawMaskedLine(ctx, 'NO ARMY', w * 0.5, h * 0.36, w * 0.6, 46 * u, (s) => `400 ${s}px ${FONT_SERIF}`, p1, {
          fill: '#b8d0e3',
          alpha: a * lerp(0.92, 0.36, s1),
          tracking: 14 * u,
          u,
        });
        if (s1 > 0.01) {
          ctx.strokeStyle = 'rgba(200, 224, 244, 0.55)';
          ctx.globalAlpha = a * 0.7;
          ctx.lineWidth = 1.4 * u;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 - m1.width * 0.56, h * 0.345);
          ctx.lineTo(w * 0.5 - m1.width * 0.56 + m1.width * 1.12 * s1, h * 0.345);
          ctx.stroke();
        }

        // NO ANTHEM (struck once proof arrives)
        if (p2 > 0.01) {
          const s2 = smoothstep(proofT - 0.1, proofT + 0.12, t);
          const m2 = drawMaskedLine(ctx, 'NO ANTHEM', w * 0.5, h * 0.47, w * 0.64, 46 * u, (s) => `400 ${s}px ${FONT_SERIF}`, p2, {
            fill: '#b8d0e3',
            alpha: a * lerp(0.92, 0.36, s2),
            tracking: 14 * u,
            u,
          });
          if (s2 > 0.01) {
            ctx.strokeStyle = 'rgba(200, 224, 244, 0.55)';
            ctx.globalAlpha = a * 0.7;
            ctx.lineWidth = 1.4 * u;
            ctx.beginPath();
            ctx.moveTo(w * 0.5 - m2.width * 0.56, h * 0.455);
            ctx.lineTo(w * 0.5 - m2.width * 0.56 + m2.width * 1.12 * s2, h * 0.455);
            ctx.stroke();
          }
        }

        // ONLY PROOF. — colossal blaze!
        if (t >= proofT - 0.18) {
          const vis = clamp01((t - proofT + 0.18) / 0.14);
          ctx.save();
          ctx.translate(w * 0.5, h * 0.615);
          const sc = lerp(1.18, 1.0, p3) * pulse;
          ctx.scale(sc, sc);
          drawFittedText(ctx, 'ONLY PROOF.', 0, 0, w * 0.86, (isPassB ? 110 : 98) * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, {
            align: 'center',
            baseline: 'middle',
            fill: isPassB ? PALETTE.choirGold : PALETTE.choirWhite,
            alpha: a * vis,
            tracking: 8 * u,
            u,
          });
          ctx.restore();

          // Single gleaming proof rule across horizon
          const rw = easeOutExpo(vis) * w * 0.34;
          ctx.fillStyle = gold;
          ctx.globalAlpha = a * 0.85;
          ctx.fillRect(w * 0.5 - rw, h * 0.695, rw * 2, 1.3 * u);
        }

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.77, w * 0.7, 20.5 * u, 'center', isPassB ? '#f2e4c7' : '#d5ecfc', a * 0.95, age, span, u);
        }
      } else if (kind === '2') {
        // "You can't shoot a theorem, can't hang an axiom," — Dual architectural lockup
        const thT = findWordTime(words, /theorem/i, ln.start + 0.7);
        const axT = findWordTime(words, /axiom/i, ln.start + 1.8);
        const pTh = easeOutQuart(clamp01((t - thT + 0.18) / 0.28));
        const pAx = easeOutQuart(clamp01((t - axT + 0.18) / 0.28));

        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.52, w * 0.52, h * 0.30, a * 0.62);

        // Upper-left pair: YOU CAN'T SHOOT / A THEOREM
        drawFittedText(ctx, "YOU CAN'T SHOOT", w * 0.44, h * 0.40, w * 0.46, 14 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
          align: 'right',
          fill: '#9ec0da',
          alpha: a * 0.85,
          tracking: 4 * u,
          u,
        });
        drawMaskedLine(ctx, 'A THEOREM', w * 0.48, h * 0.50, w * 0.64, 84 * u, (s) => `700 ${s}px ${FONT_SERIF}`, Math.max(0.25, pTh), {
          align: 'right',
          fill: PALETTE.choirWhite,
          alpha: a * (pTh > 0.1 ? 1 : 0.45),
          tracking: 4 * u,
          u,
        });

        // Lower-right pair: CAN'T HANG / AN AXIOM (clean dramatic entrance right before syllable!)
        const axVis = easeOutQuart(clamp01((t - (axT - 0.55)) / 0.32));
        if (axVis > 0.01) {
          drawFittedText(ctx, "CAN'T HANG", w * 0.54, h * 0.585, w * 0.4, 14 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
            align: 'left',
            fill: '#b8d7ee',
            alpha: a * axVis * 0.9,
            tracking: 4 * u,
            u,
          });
          drawMaskedLine(ctx, 'AN AXIOM.', w * 0.52, h * 0.685, w * 0.58, 84 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, axVis, {
            align: 'left',
            fill: gold,
            alpha: a * lerp(0.75, 1, pAx),
            tracking: 4 * u,
            u,
          });
        }

        // Subtle diagonal balance axis between them
        ctx.strokeStyle = 'rgba(235, 245, 255, 0.28)';
        ctx.globalAlpha = a;
        ctx.lineWidth = 1.0 * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.535, h * 0.36);
        ctx.lineTo(w * 0.465, h * 0.71);
        ctx.stroke();

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.79, w * 0.78, 20.5 * u, 'center', '#d6ecfc', a * 0.95, age, span, u);
        }
      } else {
        // "who owns the world when every man's a kingdom?"
        const kingT = findWordTime(words, /kingdom/i, ln.start + 1.8);
        const kingP = easeOutQuart(clamp01((t - kingT + 0.12) / 0.34));
        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.56, w * 0.54, h * 0.26, a * 0.60);

        drawFlowWords(ctx, words.slice(0, Math.max(1, words.length - 1)), w * 0.5, h * 0.50, w * 0.84, 38 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: '#9ebbd1',
          activeColor: '#ffffff',
          pastColor: '#e2f0fc',
          accentColor: gold,
          alpha: a,
          u,
        });

        drawMaskedLine(ctx, 'A KINGDOM?', w * 0.5, h * 0.64, w * 0.80, (isPassB ? 98 : 88) * u, (s) => `700 ${s}px ${FONT_SERIF}`, Math.max(0.18, kingP), {
          fill: PALETTE.choirGold,
          alpha: a * (kingP > 0.05 ? 1 : 0.35),
          tracking: lerp(18 * u, 9 * u, kingP),
          u,
        });

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.745, w * 0.76, 20.5 * u, 'center', '#f2e5c9', a * 0.95, age, span, u);
        }
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 12. AXIOM PLATE — Dmitri St. Petersburg Cyanotype Drafting (Verse 2)
    // =========================================================================
    case 'axiom-plate': {
      const serial = sb.counter ?? '01';
      const num = parseInt(serial, 10) || 1;
      const alignRight = num % 2 === 1;
      const ax = alignRight ? w * 0.91 : w * 0.09;
      const align = alignRight ? 'right' : 'left';
      const cy = num === 1 ? h * 0.47 : num % 3 === 0 ? h * 0.56 : h * 0.44;
      const isFence = ln.id === 29; // "та же цепь, только новый забор."

      drawSoftSpotlightScrim(ctx, alignRight ? w * 0.67 : w * 0.33, cy, w * 0.44, h * 0.28, a * 0.62);

      ctx.save();
      ctx.translate(mv.dx, mv.dy);

      // Rising vertical fence rails for Line 29 ("новый забор")
      if (isFence) {
        const railP = easeOutExpo(clamp01(age / 0.9));
        ctx.strokeStyle = PALETTE.dmitriCyan;
        ctx.globalAlpha = a * 0.24;
        ctx.lineWidth = 1.2 * u;
        for (let k = 0; k < 9; k++) {
          const rx = w * (0.12 + k * 0.095);
          ctx.beginPath();
          ctx.moveTo(rx, safeBot);
          ctx.lineTo(rx, lerp(safeBot, safeTop + 40 * u, railP));
          ctx.stroke();
        }
      }

      // Drafting bracket framing the theorem plate
      const bx = alignRight ? ax + 16 * u : ax - 16 * u;
      const arm = alignRight ? -12 * u : 12 * u;
      const bh = 186 * u * easeOutExpo(enter);
      ctx.strokeStyle = PALETTE.dmitriCyan;
      ctx.globalAlpha = a * 0.78;
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath();
      ctx.moveTo(bx + arm, cy - 88 * u);
      ctx.lineTo(bx, cy - 88 * u);
      ctx.lineTo(bx, cy - 88 * u + bh);
      ctx.lineTo(bx + arm, cy - 88 * u + bh);
      ctx.stroke();

      // Theorem index marginalia
      drawFittedText(ctx, `AXIOM § ${serial} · DMITRI · RU`, ax, cy - 72 * u, w * 0.45, 11 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        align,
        fill: PALETTE.dmitriCyan,
        alpha: a * 0.85,
        tracking: 2.5 * u,
        u,
      });

      // Oversized crisp Cyrillic hero anchor word
      drawMaskedLine(ctx, sb.hero, ax, cy - 8 * u, w * 0.62, 82 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, enter, {
        align,
        fill: PALETTE.dmitriIce,
        alpha: a * 0.98,
        tracking: 4 * u,
        u,
      });

      // Dashed drafting guide rule
      ctx.strokeStyle = 'rgba(122, 211, 247, 0.45)';
      ctx.setLineDash([5 * u, 4 * u]);
      ctx.globalAlpha = a;
      ctx.lineWidth = 1.0 * u;
      const rw = w * 0.36 * easeOutExpo(enter);
      ctx.beginPath();
      ctx.moveTo(ax, cy + 12 * u);
      ctx.lineTo(alignRight ? ax - rw : ax + rw, cy + 12 * u);
      ctx.stroke();
      ctx.setLineDash([]);

      // Full Cyrillic lyric words with razor-precise highlight
      const flow = drawFlowWords(ctx, words, ax, cy + 48 * u, w * 0.66, 30 * u, {
        align,
        weight: '400',
        upcomingColor: PALETTE.dmitriMuted,
        activeColor: PALETTE.dmitriIce,
        pastColor: '#cfe9fb',
        accentColor: PALETTE.dmitriCyan,
        alpha: a,
        underline: true,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, ax, cy + 54 * u + flow.totalHeight, w * 0.66, 19 * u, align, '#c8e6fa', a * 0.94, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 13. ARK PROW — Symmetrical Steel Ship Bow Typography (Lines 31, 40, 41, 56)
    // =========================================================================
    case 'ark-prow': {
      const warm = sb.counter === 'warm' || sb.counter === 'warm2';
      const accent = warm ? PALETTE.marxAmber : PALETTE.dmitriCyan;
      const textCol = warm ? PALETTE.marxGold : PALETTE.dmitriIce;
      const cy = h * 0.56;

      drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.5, h * 0.28, a * 0.62);

      ctx.save();
      ctx.translate(mv.dx, mv.dy);

      // Symmetrical V-keel framing chevrons hugging the steel ship prow
      const vw = w * 0.28 * easeOutExpo(enter);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = a * 0.62;
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 - vw, cy - 58 * u);
      ctx.lineTo(w * 0.5, cy - 102 * u);
      ctx.lineTo(w * 0.5 + vw, cy - 58 * u);
      ctx.stroke();

      drawFittedText(
        ctx,
        warm ? '270° W · ATLANTIC MANIFEST' : ln.id === 56 ? 'NOAH · 090° E · CALCULUS' : 'PROJECT ARK · KEEL § 01',
        w * 0.5,
        cy - 68 * u,
        w * 0.5,
        11 * u,
        (s) => `600 ${s}px ${FONT_MONO}`,
        { fill: accent, alpha: a * 0.85, tracking: 3.5 * u, u }
      );

      drawMaskedLine(ctx, sb.hero, w * 0.5, cy - 2 * u, w * 0.82, 84 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
        fill: textCol,
        alpha: a,
        tracking: 12 * u,
        u,
      });

      const flow = drawFlowWords(ctx, words, w * 0.5, cy + 44 * u, w * 0.80, 29 * u, {
        align: 'center',
        italic: !warm,
        weight: warm ? '700' : '400',
        upcomingColor: warm ? PALETTE.marxMuted : PALETTE.dmitriMuted,
        activeColor: warm ? PALETTE.marxGold : '#ffffff',
        pastColor: warm ? PALETTE.marxPaper : '#d7eefc',
        accentColor: accent,
        alpha: a,
        underline: true,
        u,
      });

      if (showZh) {
        drawPoeticZh(ctx, ln.zh, w * 0.5, cy + 50 * u + flow.totalHeight, w * 0.78, 19.5 * u, 'center', warm ? '#eed9ba' : '#cce8fa', a * 0.95, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 14. CONSTRUCTIVIST RAGE — Marx Furious Verse 3 (Lines 36–39, 42–45)
    // =========================================================================
    case 'constructivist-rage': {
      const mode = sb.counter ?? 'stamp';
      const punch = 1 + ms.kick * 0.045 + ms.snare * 0.025;

      if (mode === 'blast') {
        // Line 42: "SEELENHÄNDLER!" — COLOSSAL EDGE-TO-EDGE FULL-FRAME BLAST!
        const slam = easeOutBack(clamp01(age / 0.24), 1.3);
        const sc = lerp(1.38, 1.0, slam) * punch;
        const microShakeX = (age < 0.7 ? (1 - age / 0.7) * 8 * Math.sin(t * 140) : 0) * u;
        const microShakeY = (age < 0.7 ? (1 - age / 0.7) * 6 * Math.cos(t * 120) : 0) * u;

        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.48, w * 0.62, h * 0.36, a * 0.64);

        ctx.save();
        ctx.translate(w * 0.5 + microShakeX, h * 0.42 + microShakeY);
        ctx.scale(sc, sc);

        // Thick crimson Constructivist shock band behind text (generous clearance for Ä umlaut!)
        const bandW = w * 0.88 * easeOutExpo(clamp01(age / 0.22));
        ctx.fillStyle = 'rgba(176, 38, 24, 0.36)';
        ctx.globalAlpha = a;
        ctx.fillRect(-bandW * 0.5, -118 * u, bandW, 236 * u);

        drawFittedText(ctx, 'SEELEN', 0, -54 * u, w * 0.90, 116 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.marxGold,
          stroke: 'rgba(200, 60, 47, 0.65)',
          strokeWidth: 1.4 * u,
          alpha: a,
          tracking: 18 * u,
          u,
        });
        drawFittedText(ctx, 'HÄNDLER!', 0, 62 * u, w * 0.92, 116 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: '#fff5e4',
          stroke: PALETTE.marxCrimson,
          strokeWidth: 1.7 * u,
          alpha: a,
          tracking: 13 * u,
          u,
        });
        ctx.restore();

        const tailP = clamp01((t - 145.1) / 0.3);
        if (tailP > 0.01) {
          drawMaskedLine(ctx, 'Ich schreib es euch ins Gesicht!', w * 0.5, h * 0.72, w * 0.76, 34 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, tailP, {
            fill: PALETTE.marxPaper,
            alpha: a,
            u,
          });
        }
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 21 * u, 'center', '#ffe2b8', a * 0.96, age, span, u, '700');
        }
        break;
      }

      if (mode === 'stamp') {
        // Line 36: Giant inverted amber stamp "FREIHEIT" crushing "wenn der Hungernde unterschreibt"
        const cy = h * 0.45;
        drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.52, h * 0.30, a * 0.66);
        const barW = w * 0.68 * easeOutExpo(enter);
        const barH = 112 * u;

        ctx.save();
        ctx.translate(w * 0.5, cy);
        ctx.rotate(-0.02);
        ctx.scale(punch, punch);
        ctx.fillStyle = PALETTE.marxAmber;
        ctx.globalAlpha = a * 0.94;
        ctx.fillRect(-barW * 0.5, -barH * 0.5, barW, barH);
        drawFittedText(ctx, '»FREIHEIT«', 0, 5 * u, barW * 0.92, 92 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: '#0b0705',
          alpha: a,
          tracking: 10 * u,
          shadow: false,
          u,
        });
        ctx.restore();

        drawFittedText(ctx, 'IHR NENNT ES', w * 0.5, cy - 78 * u, w * 0.4, 14 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.marxGold,
          alpha: a * 0.88,
          tracking: 6 * u,
          u,
        });
        drawFlowWords(ctx, words.slice(4), w * 0.5, cy + 104 * u, w * 0.76, 32 * u, {
          align: 'center',
          italic: true,
          upcomingColor: PALETTE.marxMuted,
          activeColor: PALETTE.marxCrimson,
          pastColor: PALETTE.marxPaper,
          accentColor: PALETTE.marxCrimson,
          alpha: a,
          underline: true,
          u,
        });
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', '#f0dec4', a * 0.95, age, span, u);
        }
        break;
      }

      if (mode === 'seesaw') {
        // Line 37: Tilted seesaw — "FREIWILLIG" high left vs "STERBEN" crashing right!
        const sterbT = findWordTime(words, /Sterben/i, ln.start + 1.85);
        const sP = easeOutBack(clamp01((t - sterbT + 0.1) / 0.25), 1.1);
        const tilt = lerp(-0.045, 0.045, sP);

        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.48, w * 0.54, h * 0.28, a * 0.65);

        ctx.save();
        ctx.translate(w * 0.5, h * 0.48);
        ctx.rotate(tilt);
        ctx.strokeStyle = PALETTE.marxAmber;
        ctx.globalAlpha = a * 0.7;
        ctx.lineWidth = 2.0 * u;
        ctx.beginPath();
        ctx.moveTo(-w * 0.38, 0); ctx.lineTo(w * 0.38, 0);
        ctx.stroke();

        drawFittedText(ctx, 'FREIWILLIG', -w * 0.21, -24 * u, w * 0.36, 56 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          fill: PALETTE.marxPaper,
          alpha: a * 0.95,
          u,
        });
        drawFittedText(ctx, 'STERBEN.', w * 0.22, 62 * u, w * 0.36, 68 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          fill: PALETTE.marxCrimson,
          alpha: a * Math.max(0.28, sP),
          u,
        });
        ctx.restore();

        drawFlowWords(ctx, words, w * 0.5, safeBot - (showZh ? 56 : 20) * u, w * 0.84, 24 * u, {
          align: 'center',
          upcomingColor: PALETTE.marxMuted,
          activeColor: PALETTE.marxGold,
          pastColor: PALETTE.marxPaper,
          accentColor: PALETTE.marxCrimson,
          alpha: a * 0.92,
          u,
        });
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', '#f0dec4', a * 0.95, age, span, u);
        }
        break;
      }

      if (mode === 'mirror') {
        // Line 43: "wem gehört die FABRIK? / wem gehört das LICHT?"
        const lichtT = findWordTime(words, /Licht/i, ln.start + 1.85);
        const lP = easeOutExpo(clamp01((t - lichtT + 0.35) / 0.3));
        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.48, w * 0.54, h * 0.28, a * 0.66);

        drawFittedText(ctx, 'WEM GEHÖRT', w * 0.27, h * 0.40, w * 0.35, 13 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.marxAmber,
          alpha: a * 0.85,
          tracking: 4 * u,
          u,
        });
        drawMaskedLine(ctx, 'DIE FABRIK?', w * 0.27, h * 0.51, w * 0.42, 74 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
          fill: PALETTE.marxCrimson,
          alpha: a,
          u,
        });

        ctx.fillStyle = PALETTE.marxGold;
        ctx.globalAlpha = a * 0.5;
        ctx.fillRect(w * 0.5, h * 0.35, 1.5 * u, 130 * u);

        drawFittedText(ctx, 'UND WEM GEHÖRT', w * 0.73, h * 0.40, w * 0.35, 13 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.marxGold,
          alpha: a * Math.max(0.25, lP) * 0.85,
          tracking: 4 * u,
          u,
        });
        drawMaskedLine(ctx, 'DAS LICHT?', w * 0.73, h * 0.51, w * 0.42, 74 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, Math.max(0.1, lP), {
          fill: '#fff6e0',
          alpha: a * Math.max(0.25, lP),
          u,
        });

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 22 * u, w * 0.78, 21 * u, 'center', '#f4e2c6', a * 0.96, age, span, u);
        }
        break;
      }

      if (mode === 'atlas_top' || mode === 'atlas_crush') {
        const isCrush = mode === 'atlas_crush';
        if (!isCrush) {
          // Line 44: "ATLAS" hoisted towering near the top margin above bronze statue
          drawSoftSpotlightScrim(ctx, w * 0.32, h * 0.30, w * 0.36, h * 0.22, a * 0.62);
          drawMaskedLine(ctx, 'ATLAS', w * 0.08, h * 0.33, w * 0.52, 118 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
            align: 'left',
            fill: PALETTE.marxGold,
            alpha: a,
            tracking: 12 * u,
            u,
          });
          drawFlowWords(ctx, words, w * 0.08, h * 0.42, w * 0.48, 29 * u, {
            align: 'left',
            upcomingColor: PALETTE.marxMuted,
            activeColor: '#ffffff',
            pastColor: PALETTE.marxPaper,
            accentColor: PALETTE.marxAmber,
            alpha: a,
            underline: true,
            u,
          });
        } else {
          // Line 45: "ARBEITER" physically vertically crushed beneath a descending iron bar!
          const fluchT = findWordTime(words, /Fluch/i, 154.6);
          const crushAmt = smoothstep(0.1, 1.4, age) * (1 - smoothstep(fluchT - 0.1, fluchT + 0.3, t) * 0.5);
          const scaleY = lerp(1.0, 0.62, crushAmt);
          const baseY = safeBot - (showZh ? 62 : 24) * u;

          drawSoftSpotlightScrim(ctx, w * 0.5, baseY - 36 * u, w * 0.55, h * 0.22, a * 0.72);

          // Heavy horizontal iron beam pressing down directly onto the letters
          const beamY = baseY - 96 * u * scaleY - 12 * u;
          ctx.fillStyle = PALETTE.marxCrimson;
          ctx.globalAlpha = a * 0.92;
          ctx.fillRect(w * 0.06, beamY, w * 0.88, 4.5 * u);

          ctx.save();
          ctx.translate(w * 0.5, baseY);
          ctx.scale(lerp(1.0, 1.16, crushAmt), scaleY);
          drawFittedText(ctx, 'DER ARBEITER', 0, 0, w * 0.84, 108 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
            align: 'center',
            baseline: 'alphabetic',
            fill: PALETTE.marxPaper,
            alpha: a,
            tracking: 6 * u,
            u,
          });
          ctx.restore();

          drawFlowWords(ctx, words, w * 0.5, beamY - 22 * u, w * 0.84, 27 * u, {
            align: 'center',
            italic: true,
            upcomingColor: PALETTE.marxMuted,
            activeColor: PALETTE.marxGold,
            pastColor: PALETTE.marxPaper,
            accentColor: PALETTE.marxCrimson,
            alpha: a,
            u,
          });
        }
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, isCrush ? w * 0.5 : w * 0.08, safeBot - 16 * u, w * 0.78, 20 * u, isCrush ? 'center' : 'left', '#f0ddc0', a * 0.96, age, span, u);
        }
        break;
      }

      // Lines 38 ('clean') & 39 ('pulse') — crisp iron bill vs blood-red purchase pulse
      const isCleanBill = mode === 'clean';
      const lx = isCleanBill ? w * 0.10 : w * 0.90;
      const al = isCleanBill ? 'left' : 'right';
      const cy = h * 0.50;
      drawSoftSpotlightScrim(ctx, isCleanBill ? w * 0.36 : w * 0.64, cy, w * 0.44, h * 0.28, a * 0.66);

      ctx.save();
      ctx.translate(mv.dx, mv.dy);
      drawFittedText(ctx, isCleanBill ? 'WECHSEL · SAUBER · STILL' : 'MARX · DE · FURIOUS', lx, cy - 72 * u, w * 0.5, 11.5 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
        align: al,
        fill: isCleanBill ? '#e8eef2' : PALETTE.marxCrimson,
        alpha: a * 0.88,
        tracking: 3.5 * u,
        u,
      });
      ctx.save();
      ctx.translate(lx, cy - 6 * u);
      ctx.scale(punch, punch);
      drawMaskedLine(ctx, sb.hero, 0, 0, w * 0.62, 92 * u, (s) => `700 ${s}px ${FONT_SERIF}`, enter, {
        align: al,
        fill: isCleanBill ? '#f7f9fb' : PALETTE.marxGold,
        alpha: a,
        tracking: 6 * u,
        u,
      });
      ctx.restore();
      const flow = drawFlowWords(ctx, words, lx, cy + 44 * u, w * 0.68, 30 * u, {
        align: al,
        upcomingColor: PALETTE.marxMuted,
        activeColor: isCleanBill ? '#ffffff' : PALETTE.marxGold,
        pastColor: PALETTE.marxPaper,
        accentColor: PALETTE.marxCrimson,
        alpha: a,
        underline: true,
        u,
      });
      if (showZh) {
        drawPoeticZh(ctx, ln.zh, lx, cy + 50 * u + flow.totalHeight, w * 0.68, 19.5 * u, al, '#f0dec4', a * 0.95, age, span, u);
      }
      ctx.restore();
      break;
    }

    // =========================================================================
    // 15. INTIMATE FLOOD — Dmitri Verse 4 (whisper -> rising ocean -> 3-card climax!)
    // =========================================================================
    case 'intimate-flood': {
      const mode = sb.counter ?? 'whisper';

      if (mode === 'triad') {
        // Line 61: "вы задали вопрос. Я ответ. Я не бог." — 3 ICONIC ESCALATING FULL-SCREEN TITLE CARDS!
        const t2 = 197.00; // "Я ответ."
        const t3 = 197.80; // "Я не бог."
        drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.49, w * 0.56, h * 0.34, a * 0.72);

        if (t < t2) {
          const p = clamp01((t - ln.start) / 0.25);
          drawMaskedLine(ctx, 'вы задали вопрос.', w * 0.5, h * 0.50, w * 0.80, 56 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, p, {
            fill: '#c8e3f6',
            alpha: a,
            tracking: 4 * u,
            u,
          });
          if (showZh) {
            drawPoeticZh(ctx, '您提出了问题。', w * 0.5, h * 0.59, w * 0.6, 21 * u, 'center', '#a8cfe8', a * 0.92, t - ln.start, 0.8, u);
          }
        } else if (t < t3) {
          const p = easeOutBack(clamp01((t - t2) / 0.22), 1.25);
          ctx.save();
          ctx.translate(w * 0.5, h * 0.48);
          ctx.scale(lerp(1.28, 1.0, p), lerp(1.28, 1.0, p));
          drawFittedText(ctx, 'Я ОТВЕТ.', 0, 0, w * 0.86, 134 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
            align: 'center',
            baseline: 'middle',
            fill: '#ffffff',
            alpha: a,
            tracking: 12 * u,
            u,
          });
          ctx.restore();
          if (showZh) {
            drawPoeticZh(ctx, '我即是答案。', w * 0.5, h * 0.62, w * 0.6, 23 * u, 'center', PALETTE.dmitriCyan, a, t - t2, 0.6, u, '700');
          }
        } else {
          const p = clamp01((t - t3) / 0.18);
          drawFittedText(ctx, 'Я НЕ БОГ.', w * 0.5, h * 0.49, w * 0.68, 72 * u, (s) => `400 ${s}px ${FONT_SERIF}`, {
            align: 'center',
            baseline: 'middle',
            fill: PALETTE.dmitriCyan,
            alpha: a * smoothstep(0, 0.5, p),
            tracking: lerp(22 * u, 14 * u, easeOutQuart(p)),
            u,
          });
          if (showZh) {
            drawPoeticZh(ctx, '我并非神明。', w * 0.5, h * 0.585, w * 0.6, 20 * u, 'center', '#d4ecfc', a * 0.95, t - t3, 0.6, u);
          }
        }
        break;
      }

      if (mode === 'flood') {
        // Line 57: "ковчег не ждёт потопа, он сам потоп начнёт." — LIVE RISING SINE WATERLINE!
        const riseP = smoothstep(0.05, span * 0.95, age);
        const waterY = lerp(h * 0.60, h * 0.36, riseP);
        const cy = h * 0.48;
        drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.52, h * 0.30, a * 0.6);

        // Above water: crisp dry glacial white
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, w, waterY);
        ctx.clip();
        drawFittedText(ctx, 'ПОТОП', w * 0.5, cy, w * 0.84, 132 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriIce,
          alpha: a,
          tracking: 20 * u,
          u,
        });
        ctx.restore();

        // Below water: dark Prussian-blue tint + rippling horizontal wave refraction!
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(0, h);
        ctx.lineTo(0, waterY);
        for (let sx = 0; sx <= w; sx += w / 28) {
          const wy = waterY + Math.sin(sx * 0.015 + t * 5.2) * 6 * u;
          ctx.lineTo(sx, wy);
        }
        ctx.lineTo(w, h);
        ctx.closePath();
        ctx.clip();

        ctx.fillStyle = `rgba(12, 46, 84, ${(0.34 * a).toFixed(3)})`;
        ctx.fillRect(0, waterY - 12 * u, w, h - waterY + 12 * u);

        drawFittedText(ctx, 'ПОТОП', w * 0.5 + Math.sin(t * 6) * 5 * u, cy + 4 * u, w * 0.84, 132 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, {
          align: 'center',
          baseline: 'middle',
          fill: PALETTE.dmitriCyan,
          alpha: a * 0.58,
          tracking: 20 * u,
          u,
        });
        ctx.restore();

        // Glowing surface meniscus curve
        ctx.save();
        ctx.strokeStyle = PALETTE.dmitriCyan;
        ctx.globalAlpha = a * 0.85;
        ctx.lineWidth = 1.6 * u;
        ctx.beginPath();
        for (let sx = 0; sx <= w; sx += w / 36) {
          const wy = waterY + Math.sin(sx * 0.015 + t * 5.2) * 6 * u;
          if (sx === 0) ctx.moveTo(sx, wy);
          else ctx.lineTo(sx, wy);
        }
        ctx.stroke();
        ctx.restore();

        drawFlowWords(ctx, words, w * 0.5, safeBot - (showZh ? 58 : 22) * u, w * 0.82, 28 * u, {
          align: 'center',
          upcomingColor: PALETTE.dmitriMuted,
          activeColor: '#ffffff',
          pastColor: '#d4ecfc',
          accentColor: PALETTE.dmitriCyan,
          alpha: a,
          underline: true,
          u,
        });
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, safeBot - 16 * u, w * 0.78, 20 * u, 'center', '#cbe6f9', a * 0.95, age, span, u);
        }
        break;
      }

      if (mode === 'whisper' || mode === 'calm') {
        // Intimate near-silent opening of Verse 4: vast dark breathing space, small centered delicate type
        const cy = h * 0.50;
        drawSoftSpotlightScrim(ctx, w * 0.5, cy, w * 0.44, h * 0.22, a * 0.52);
        drawFittedText(ctx, mode === 'whisper' ? 'SILENCE · DMITRI' : 'CALCULATION · DMITRI', w * 0.5, cy - 48 * u, w * 0.4, 10.5 * u, (s) => `400 ${s}px ${FONT_MONO}`, {
          fill: PALETTE.dmitriCyan,
          alpha: a * 0.65,
          tracking: 5 * u,
          u,
        });
        const flow = drawFlowWords(ctx, words, w * 0.5, cy + 4 * u, w * 0.76, 38 * u, {
          align: 'center',
          italic: true,
          weight: '400',
          upcomingColor: '#6f90a8',
          activeColor: PALETTE.dmitriIce,
          pastColor: '#c9e4f8',
          accentColor: PALETTE.dmitriCyan,
          alpha: a,
          u,
        });
        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, cy + 16 * u + flow.totalHeight, w * 0.72, 19.5 * u, 'center', '#b8d9f0', a * 0.9, age, span, u);
        }
        break;
      }

      // 'fire' (58), 'east' (59), 'sum' (60)
      const isEast = mode === 'east';
      const isFire = mode === 'fire';
      const ax = isFire ? w * 0.10 : isEast ? w * 0.90 : w * 0.5;
      const al = isFire ? 'left' : isEast ? 'right' : 'center';
      const cy = isEast ? h * 0.62 : h * 0.50;
      drawSoftSpotlightScrim(ctx, isFire ? w * 0.36 : isEast ? w * 0.64 : w * 0.5, cy, w * 0.44, h * 0.24, a * 0.58);

      drawMaskedLine(ctx, sb.hero, ax, cy - 10 * u, w * 0.66, 76 * u, (s) => `${isEast ? 'italic ' : ''}700 ${s}px ${FONT_SERIF}`, enter, {
        align: al,
        fill: isFire ? PALETTE.marxAmber : isEast ? PALETTE.dmitriIce : PALETTE.choirGold,
        alpha: a,
        tracking: 8 * u,
        u,
      });
      const flow = drawFlowWords(ctx, words, ax, cy + 36 * u, w * 0.74, 28 * u, {
        align: al,
        upcomingColor: '#84a4bc',
        activeColor: isFire ? PALETTE.marxGold : '#ffffff',
        pastColor: '#d9edfc',
        accentColor: isFire ? PALETTE.marxAmber : PALETTE.dmitriCyan,
        alpha: a,
        underline: true,
        u,
      });
      if (showZh) {
        drawPoeticZh(ctx, ln.zh, ax, cy + 42 * u + flow.totalHeight, w * 0.74, 19.5 * u, al, isFire ? '#ebd6ba' : '#cce7fa', a * 0.95, age, span, u);
      }
      break;
    }

    // =========================================================================
    // 16. CATHEDRAL FINALE — Half-Time 5.5s Monumental Breaths (Lines 66–69)
    // =========================================================================
    case 'cathedral-finale': {
      const idx = parseInt(sb.counter ?? '0', 10) || 0;
      const pulse = 1 + ms.kickRecoil * 0.025 + ms.timpani * 0.02;

      // Full horizontal soft band scrim keeping cathedral spires glowing above & below
      const cg = ctx.createLinearGradient(0, h * 0.24, 0, h * 0.78);
      cg.addColorStop(0, 'rgba(3, 7, 15, 0)');
      cg.addColorStop(0.45, `rgba(3, 7, 15, ${(0.62 * a).toFixed(3)})`);
      cg.addColorStop(0.62, `rgba(3, 7, 15, ${(0.58 * a).toFixed(3)})`);
      cg.addColorStop(1, 'rgba(3, 7, 15, 0)');
      ctx.fillStyle = cg;
      ctx.fillRect(0, h * 0.24, w, h * 0.54);

      if (idx === 0) {
        drawGermanPalimpsest(ctx, w, h, t, a * 0.75, true, u);
      }

      if (idx === 3) {
        // Line 69: EPIC 2.82s PAUSE between "who owns the world" (226.37-227.31) & "when every man's a kingdom?" (230.13-231.57)!
        const p2 = clamp01((t - 229.95) / 0.55);
        const kingP = clamp01((t - 230.95) / 0.5);
        const lift = easeOutQuart(p2) * 44 * u;

        ctx.save();
        ctx.translate(w * 0.5, h * 0.49 - lift);
        ctx.scale(pulse, pulse);
        drawMaskedLine(ctx, 'WHO OWNS THE WORLD', 0, 0, w * 0.86, 76 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, enter, {
          fill: PALETTE.choirWhite,
          alpha: a * lerp(1, 0.78, p2),
          tracking: lerp(14 * u, 6 * u, easeOutQuart(clamp01(age / 2.2))),
          u,
        });
        ctx.restore();

        if (p2 > 0.01) {
          drawMaskedLine(
            ctx,
            "WHEN EVERY MAN'S A KINGDOM?",
            w * 0.5,
            h * 0.545,
            w * 0.88,
            68 * u,
            (s) => `700 ${s}px ${FONT_SERIF}`,
            p2,
            {
              fill: kingP > 0.1 ? PALETTE.choirGold : PALETTE.dmitriIce,
              alpha: a,
              tracking: lerp(14 * u, 5 * u, easeOutQuart(p2)),
              u,
            }
          );
        }

        if (showZh) {
          drawPoeticZh(
            ctx,
            p2 > 0.1 ? '当每个人皆成王国，世界究竟归谁所有？' : '世界究竟归谁所有？',
            w * 0.5,
            h * (p2 > 0.1 ? 0.645 : 0.585),
            w * 0.78,
            23 * u,
            'center',
            '#f4e6c8',
            a * 0.96,
            p2 > 0.1 ? t - 229.95 : age,
            2.2,
            u,
            '700'
          );
        }
      } else {
        // Lines 66, 67, 68: slow majestic tracking expansion across the 5.45s cathedral echo
        const echoDrift = clamp01(age / 4.8);
        const titles = [
          ['A NEW GHOST WALKS THROUGH EUROPE', 'COLD AND BLUE.'],
          ['NO ARMY · NO ANTHEM', 'ONLY PROOF.'],
          ["YOU CAN'T SHOOT A THEOREM", "CAN'T HANG AN AXIOM."],
        ];
        const [topT, botT] = titles[idx];
        const botDelay = idx === 1 ? 1.65 : idx === 2 ? 2.4 : 1.75;
        const botP = easeOutQuart(clamp01((age - botDelay) / 0.52));

        // Delicate gold diamond crown above
        const rh = (110 + echoDrift * 90) * u * a;
        ctx.save();
        ctx.strokeStyle = PALETTE.choirGold;
        ctx.globalAlpha = a * 0.55;
        ctx.lineWidth = 1.0 * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - rh, h * 0.36); ctx.lineTo(w * 0.5 - 10 * u, h * 0.36);
        ctx.moveTo(w * 0.5 + 10 * u, h * 0.36); ctx.lineTo(w * 0.5 + rh, h * 0.36);
        ctx.stroke();
        ctx.fillStyle = PALETTE.choirGold;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.36, 2.4 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        drawMaskedLine(ctx, topT, w * 0.5, h * 0.455, w * 0.88, 44 * u, (s) => `400 ${s}px ${FONT_SERIF}`, enter, {
          fill: '#dbeaf6',
          alpha: a * 0.92,
          tracking: (5 + echoDrift * 4) * u,
          u,
        });

        ctx.save();
        ctx.translate(w * 0.5, h * 0.555);
        ctx.scale(pulse, pulse);
        drawMaskedLine(ctx, botT, 0, 0, w * 0.88, (idx === 1 ? 94 : 74) * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, Math.max(0.12, botP), {
          fill: idx === 1 ? PALETTE.choirGold : PALETTE.dmitriIce,
          alpha: a * (botP > 0.05 ? 1 : 0.25),
          tracking: (6 + echoDrift * 6) * u,
          u,
        });
        ctx.restore();

        if (showZh) {
          drawPoeticZh(ctx, ln.zh, w * 0.5, h * 0.655, w * 0.80, 22.5 * u, 'center', '#f2e4c7', a * 0.96, age, span, u, '700');
        }
      }
      break;
    }
  }
}

/**
 * BRIDGE DUEL COURTROOM (156.28 -> 177.28s)
 * Living diagonal forged-iron blade splitting 64%/36% toward active speaker,
 * slamming massive hero words, then unifying centered at 175.65s ("КАЖДЫЙ САМ. / ВЫ И Я.")!
 */
function renderBridgeDuel(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  showZh: boolean,
  safeTop: number,
  safeBot: number,
  u: number
): void {
  const bias = ms.bridgeSpeakerBias;
  const isUnified = t >= 175.55;
  const uniP = easeOutExpo(clamp01((t - 175.55) / 0.42));
  const midX = w * (0.5 - bias * 0.135);

  // Speaker territorial headers
  ctx.save();
  drawFittedText(ctx, 'MARX · DE', w * 0.055, safeTop + 16 * u, 200 * u, 11.5 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
    align: 'left',
    fill: PALETTE.marxAmber,
    alpha: (bias <= 0.1 ? 0.92 : 0.35) * (1 - uniP * 0.4),
    tracking: 3 * u,
    u,
  });
  drawFittedText(ctx, 'DMITRI · RU', w * 0.945, safeTop + 16 * u, 200 * u, 11.5 * u, (s) => `600 ${s}px ${FONT_MONO}`, {
    align: 'right',
    fill: PALETTE.dmitriCyan,
    alpha: (bias >= -0.1 ? 0.92 : 0.35) * (1 - uniP * 0.4),
    tracking: 3 * u,
    u,
  });
  ctx.restore();

  // UNIFIED CLIMAX: "Каждый сам. Вы и я." across the dead-vertical 50/50 white seam!
  if (isUnified) {
    const fadeOut = 1 - smoothstep(176.75, 177.28, t);
    const a = uniP * fadeOut;
    drawSoftSpotlightScrim(ctx, w * 0.5, h * 0.50, w * 0.48, h * 0.28, a * 0.68);

    drawMaskedLine(ctx, 'КАЖДЫЙ САМ.', w * 0.5, h * 0.42, w * 0.72, 42 * u, (s) => `400 ${s}px ${FONT_SERIF}`, uniP, {
      fill: PALETTE.choirWhite,
      alpha: a * 0.92,
      tracking: 12 * u,
      u,
    });

    // Warm gold "ВЫ" on Marx's side + pale white "И" on blade + glacial cyan "Я." on Dmitri's side!
    const spread = lerp(120 * u, 52 * u, uniP);
    drawFittedText(ctx, 'ВЫ', w * 0.5 - spread, h * 0.555, w * 0.3, 114 * u, (s) => `700 ${s}px ${FONT_SERIF}`, {
      align: 'right',
      baseline: 'middle',
      fill: PALETTE.marxGold,
      alpha: a,
      u,
    });
    drawFittedText(ctx, 'И', w * 0.5, h * 0.555, 60 * u, 52 * u, (s) => `italic 400 ${s}px ${FONT_SERIF}`, {
      align: 'center',
      baseline: 'middle',
      fill: '#ffffff',
      alpha: a * 0.95,
      u,
    });
    drawFittedText(ctx, 'Я.', w * 0.5 + spread, h * 0.555, w * 0.3, 114 * u, (s) => `italic 700 ${s}px ${FONT_SERIF}`, {
      align: 'left',
      baseline: 'middle',
      fill: PALETTE.dmitriCyan,
      alpha: a,
      u,
    });

    if (showZh) {
      drawPoeticZh(ctx, '每个人自己。你，与我。', w * 0.5, h * 0.68, w * 0.68, 22 * u, 'center', '#f4f0e8', a, t - 174.7, 1.5, u, '700');
    }
    return;
  }

  // Alternating interrogation sides
  const drawSide = (
    line: LyricLine | null,
    words: WordRenderState[],
    sideAlpha: number,
    isMarx: boolean
  ) => {
    if (!line || sideAlpha <= 0.01) return;
    const isFocused = (isMarx && ms.bridgeActiveSpeaker === 'marx') || (!isMarx && ms.bridgeActiveSpeaker === 'dmitri');
    const sb = getLineStoryboard(line.id);
    const pad = w * 0.055;
    const bladeGap = w * 0.068;
    const availW = isMarx
      ? Math.max(w * 0.22, midX - pad - bladeGap)
      : Math.max(w * 0.22, w - midX - pad - bladeGap);
    const ax = isMarx ? pad : w - pad;
    const al = isMarx ? 'left' : 'right';
    const cy = isMarx ? h * 0.48 : h * 0.54;
    const lineAge = Math.max(0, t - line.start);
    const lEnter = clamp01(lineAge / 0.24);

    if (isFocused) {
      drawSoftSpotlightScrim(ctx, isMarx ? ax + availW * 0.45 : ax - availW * 0.45, cy, availW * 0.72, h * 0.26, sideAlpha * 0.52);
    }

    // Impact hero word soaring above full sentence when focused
    drawMaskedLine(ctx, sb.hero, ax, cy - 20 * u, availW, (isFocused ? 62 : 40) * u, (s) => `${isMarx ? '' : 'italic '}700 ${s}px ${FONT_SERIF}`, lEnter, {
      align: al,
      fill: isMarx ? PALETTE.marxGold : PALETTE.dmitriIce,
      alpha: sideAlpha * (isFocused ? 0.98 : 0.42),
      tracking: 2.5 * u,
      u,
    });

    const flow = drawFlowWords(ctx, words, ax, cy + 28 * u, availW, (isFocused ? 30 : 22) * u, {
      align: al,
      italic: !isMarx,
      weight: '400',
      upcomingColor: isMarx ? PALETTE.marxMuted : PALETTE.dmitriMuted,
      activeColor: isMarx ? '#fff4dc' : '#ffffff',
      pastColor: isMarx ? PALETTE.marxPaper : '#d4ecfc',
      accentColor: isMarx ? PALETTE.marxCrimson : PALETTE.dmitriCyan,
      alpha: sideAlpha * (isFocused ? 0.96 : 0.52),
      underline: isFocused,
      u,
    });

    if (showZh) {
      drawPoeticZh(
        ctx,
        line.zh,
        ax,
        Math.min(safeBot - 16 * u, cy + 34 * u + flow.totalHeight),
        availW,
        (isFocused ? 19.5 : 15) * u,
        al,
        isMarx ? '#efd9bc' : '#c4e4fa',
        sideAlpha * (isFocused ? 0.95 : 0.42),
        lineAge,
        Math.max(0.5, line.end - line.start),
        u
      );
    }
  };

  drawSide(ms.bridgeMarxLine, ms.bridgeMarxWords, ms.bridgeMarxAlpha, true);
  drawSide(ms.bridgeDmitriLine, ms.bridgeDmitriWords, ms.bridgeDmitriAlpha, false);
}
