import { CharTiming, LyricLine } from '../data/songData';
import { drawCoverImage } from './assets';
import { clamp, easeOutCubic, easeOutExpo, hash11, lerp, smoothstep, springOut } from './easings';

export const FONT_IMPACT = `'Dela Gothic One', 'Zen Kaku Gothic New', 'Noto Sans SC', sans-serif`;
export const FONT_KAKU = `'Zen Kaku Gothic New', 'Noto Sans SC', sans-serif`;
export const FONT_MINCHO = `'Shippori Mincho', 'Noto Sans SC', serif`;
export const FONT_ZH = `'Noto Sans SC', 'Zen Kaku Gothic New', sans-serif`;
export const FONT_DISPLAY = `'Unbounded', 'Dela Gothic One', sans-serif`;
export const FONT_MONO = `'JetBrains Mono', monospace`;

export function splitLinePhrases(line: LyricLine): { a: CharTiming[]; b: CharTiming[]; aText: string; bText: string } {
  const idx = line.chars.findIndex((c) => c.c === '\u3000');
  if (idx === -1) {
    return { a: line.chars, b: [], aText: line.text, bText: '' };
  }
  const a = line.chars.slice(0, idx);
  const b = line.chars.slice(idx + 1).map((ch) => (ch.c === '\u3000' ? { ...ch, c: ' ' } : ch));
  return {
    a,
    b,
    aText: a.map((c) => c.c).join(''),
    bText: b.map((c) => c.c).join(''),
  };
}

// Solid offset graphic shadow + optional print-registration RGB split (NEVER blurry shadowBlur!)
export function fillCrispGlyph(
  ctx: CanvasRenderingContext2D,
  glyph: string,
  x: number,
  y: number,
  fill: string,
  opts?: {
    offsetColor?: string;
    ox?: number;
    oy?: number;
    strokeColor?: string;
    strokeW?: number;
    rgbSplit?: number;
  }
) {
  if (opts?.rgbSplit && opts.rgbSplit > 0.5) {
    const sp = opts.rgbSplit;
    ctx.save();
    ctx.globalAlpha *= 0.65;
    ctx.fillStyle = '#00E5FF';
    ctx.fillText(glyph, x - sp, y);
    ctx.fillStyle = '#FF1F7A';
    ctx.fillText(glyph, x + sp, y);
    ctx.restore();
  }
  if (opts?.offsetColor && (opts.ox || opts.oy)) {
    ctx.fillStyle = opts.offsetColor;
    ctx.fillText(glyph, x + (opts.ox ?? 0), y + (opts.oy ?? 0));
  }
  if (opts?.strokeColor && opts.strokeW && opts.strokeW > 0) {
    ctx.strokeStyle = opts.strokeColor;
    ctx.lineWidth = opts.strokeW;
    ctx.lineJoin = 'round';
    ctx.strokeText(glyph, x, y);
  }
  ctx.fillStyle = fill;
  ctx.fillText(glyph, x, y);
}

// Pure vector 4-point star
export function drawSparkStar(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, -r);
  ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
  ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
  ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
  ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Pure vector arcade retry arrow
export function drawRetryVectorIcon(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.24);
  ctx.lineCap = 'square';
  ctx.beginPath();
  ctx.arc(0, 0, r, -Math.PI * 0.72, Math.PI * 0.82);
  ctx.stroke();
  ctx.fillStyle = color;
  const ax = Math.cos(-Math.PI * 0.72) * r;
  const ay = Math.sin(-Math.PI * 0.72) * r;
  ctx.beginPath();
  ctx.moveTo(ax + r * 0.55, ay - r * 0.2);
  ctx.lineTo(ax - r * 0.25, ay - r * 0.42);
  ctx.lineTo(ax - r * 0.12, ay + r * 0.36);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// Pure vector registration crosshair mark (signature Tokyo editorial graphic motif)
export function drawRegistrationMark(ctx: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.moveTo(x - size, y);
  ctx.lineTo(x + size, y);
  ctx.moveTo(x, y - size);
  ctx.lineTo(x, y + size);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, size * 0.48, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

// Crisp Pop-Art Halftone Dot Grid pulsing cleanly with bass/kick
export function drawHalftoneBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
  spacing: number,
  kickPulse: number,
  alpha = 0.14
) {
  ctx.save();
  ctx.fillStyle = color;
  ctx.globalAlpha = alpha;
  const cols = Math.ceil(w / spacing);
  const rows = Math.ceil(h / spacing);
  for (let r = 0; r < rows; r++) {
    const grad = 1 - r / Math.max(1, rows);
    const rad = Math.max(1.2, spacing * 0.24 * (0.4 + grad * 0.85) * (1 + kickPulse * 0.25));
    for (let c = 0; c < cols; c++) {
      const px = x + c * spacing + (r % 2 === 1 ? spacing * 0.5 : 0);
      const py = y + r * spacing;
      ctx.beginPath();
      ctx.arc(px, py, rad, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

// Scrolling Diagonal Kinetic Graphic Ribbon / Caution Tape
export function drawKineticTape(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  yCenter: number,
  angleRad: number,
  t: number,
  speedPx: number,
  bgColor: string,
  textColor: string,
  label: string,
  bandH: number
) {
  ctx.save();
  ctx.translate(w * 0.5, yCenter);
  ctx.rotate(angleRad);
  const span = Math.hypot(w, h) * 1.3;
  ctx.fillStyle = bgColor;
  ctx.fillRect(-span * 0.5, -bandH * 0.5, span, bandH);

  const fs = Math.round(bandH * 0.58);
  ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
  ctx.fillStyle = textColor;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  const unit = label + '   //   ';
  const uw = Math.max(120, ctx.measureText(unit).width);
  const offset = ((t * speedPx) % uw + uw) % uw;
  for (let x = -span * 0.5 - uw + offset; x < span * 0.5 + uw; x += uw) {
    ctx.fillText(unit, x, 1);
  }
  ctx.restore();
}

// =========================================================================
// AUTHENTIC VERTICAL JAPANESE TYPOGRAPHY (縦書き / TATEGAKI)
// Properly rotates ー by 90° and cascades top-to-bottom with spring entry!
// =========================================================================
export function drawVerticalPhrase(
  ctx: CanvasRenderingContext2D,
  chars: CharTiming[],
  t: number,
  x: number,
  topY: number,
  fontSize: number,
  fontStr: string,
  opts: {
    fill: string;
    activeFill?: string;
    offsetColor?: string;
    offsetDist?: number;
    strokeColor?: string;
    strokeW?: number;
    ghostColor?: string;
    lineSpacing?: number;
    maxHeight?: number;
    rgbSplit?: number;
    revealAllImmediately?: boolean;
  }
) {
  if (!chars.length) return;
  const stepRaw = fontSize * (opts.lineSpacing ?? 1.08);
  const totalH = chars.length * stepRaw;
  const fit = opts.maxHeight && totalH > opts.maxHeight ? opts.maxHeight / totalH : 1;
  const step = stepRaw * fit;
  const off = (opts.offsetDist ?? fontSize * 0.06) * fit;
  const phraseStart = chars[0].s;

  ctx.save();
  ctx.font = fontStr;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (ch.c === ' ' || ch.c === '\u3000') continue;
    const cy = topY + (i + 0.5) * step;
    const age = opts.revealAllImmediately ? Math.max(0.08, t - phraseStart + 0.08) : t - ch.s;
    const isActive = t >= ch.s && t <= ch.e + 0.14;
    const activeAmt = isActive
      ? clamp(1 - Math.abs(t - (ch.s + ch.e) * 0.5) / Math.max(0.11, (ch.e - ch.s) * 0.7))
      : 0;

    if (age < -0.05 && t >= phraseStart - 0.16 && opts.ghostColor) {
      ctx.save();
      ctx.globalAlpha *= 0.22;
      ctx.translate(x, cy);
      if (fit !== 1) ctx.scale(fit, fit);
      if (ch.c === 'ー' || ch.c === '―' || ch.c === '—') ctx.rotate(Math.PI * 0.5);
      ctx.strokeStyle = opts.ghostColor;
      ctx.lineWidth = Math.max(1.2, fontSize * 0.025);
      ctx.strokeText(ch.c, 0, 0);
      ctx.restore();
      continue;
    }

    const sp = springOut(age + 0.05, 24, 0.54);
    const alpha = smoothstep(-0.08, 0.05, age);
    if (alpha <= 0.01) continue;

    ctx.save();
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    ctx.translate(x + (1 - sp) * -28 * fit, cy + (1 - sp) * -18 * fit);
    const sc = fit * (lerp(0.75, 1, clamp(sp, 0, 1.25)) + activeAmt * 0.12);
    ctx.scale(sc, sc);

    // Rotate Japanese prolonged sound mark ー 90° for authentic vertical tategaki!
    if (ch.c === 'ー' || ch.c === '―' || ch.c === '—') {
      ctx.rotate(Math.PI * 0.5);
    }

    const col = activeAmt > 0.35 && opts.activeFill ? opts.activeFill : opts.fill;
    fillCrispGlyph(ctx, ch.c, 0, 0, col, {
      offsetColor: opts.offsetColor,
      ox: off,
      oy: off,
      strokeColor: opts.strokeColor,
      strokeW: opts.strokeW,
      rgbSplit: opts.rgbSplit,
    });
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// KINETIC HORIZONTAL PHRASE WITH FULL PHYSICAL SPRING & MOTION MODES
// =========================================================================
export function drawKineticPhrase(
  ctx: CanvasRenderingContext2D,
  chars: CharTiming[],
  t: number,
  anchorX: number,
  baseY: number,
  fontSize: number,
  fontStr: string,
  opts: {
    tracking?: number;
    fill: string;
    activeFill?: string;
    offsetColor?: string;
    offsetDist?: number;
    strokeColor?: string;
    strokeW?: number;
    ghostColor?: string;
    align?: 'center' | 'left' | 'right';
    maxWidth?: number;
    rgbSplit?: number;
    skewX?: number;
    charTransform?: (
      idx: number,
      total: number,
      charAge: number,
      activeAmt: number
    ) => { dx?: number; dy?: number; rot?: number; scale?: number; scaleX?: number; scaleY?: number; alpha?: number };
  }
) {
  if (!chars.length) return;
  ctx.save();
  ctx.font = fontStr;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';

  const tracking = opts.tracking ?? fontSize * 0.04;
  let totalW = 0;
  for (let i = 0; i < chars.length; i++) {
    totalW += ctx.measureText(chars[i].c).width;
    if (i < chars.length - 1) totalW += tracking;
  }

  let fitScale = 1;
  if (opts.maxWidth && totalW > opts.maxWidth) {
    fitScale = opts.maxWidth / totalW;
    totalW = opts.maxWidth;
  }

  let curX =
    opts.align === 'left'
      ? anchorX
      : opts.align === 'right'
        ? anchorX - totalW
        : anchorX - totalW * 0.5;

  const off = opts.offsetDist ?? Math.max(2, fontSize * 0.055);
  const phraseStart = chars[0].s;

  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const cw = ctx.measureText(ch.c).width * fitScale;
    const x = curX + cw * 0.5;
    curX += cw + tracking * fitScale;
    if (ch.c === ' ' || ch.c === '\u3000') continue;

    const charAge = t - ch.s;
    const isActive = t >= ch.s && t <= ch.e + 0.14;
    const activeAmt = isActive
      ? clamp(1 - Math.abs(t - (ch.s + ch.e) * 0.5) / Math.max(0.11, (ch.e - ch.s) * 0.7))
      : 0;

    if (charAge < -0.05 && t >= phraseStart - 0.16 && opts.ghostColor) {
      const ghostIn = smoothstep(phraseStart - 0.16, phraseStart + 0.12, t);
      ctx.save();
      ctx.globalAlpha *= 0.2 * ghostIn;
      ctx.translate(x, baseY);
      if (opts.skewX) ctx.transform(1, 0, opts.skewX, 1, 0, 0);
      if (fitScale !== 1) ctx.scale(fitScale, fitScale);
      ctx.strokeStyle = opts.ghostColor;
      ctx.lineWidth = Math.max(1.2, fontSize * 0.024);
      ctx.lineJoin = 'round';
      ctx.strokeText(ch.c, 0, 0);
      ctx.restore();
      continue;
    }

    let dx = 0;
    let dy = 0;
    let rot = 0;
    let sx = fitScale;
    let sy = fitScale;
    let alpha = 1;

    if (opts.charTransform) {
      const tr = opts.charTransform(i, chars.length, charAge, activeAmt);
      dx = tr.dx ?? 0;
      dy = tr.dy ?? 0;
      rot = tr.rot ?? 0;
      const sc = tr.scale ?? 1;
      sx *= sc * (tr.scaleX ?? 1);
      sy *= sc * (tr.scaleY ?? 1);
      alpha = tr.alpha ?? 1;
    } else {
      const sp = springOut(charAge + 0.05, 24, 0.55);
      alpha = smoothstep(-0.08, 0.04, charAge);
      dy = (1 - sp) * fontSize * 0.34;
      const sc = lerp(0.76, 1, clamp(sp, 0, 1.25)) + activeAmt * 0.1;
      sx *= sc;
      sy *= sc;
    }

    if (alpha <= 0.01) continue;

    ctx.save();
    ctx.globalAlpha *= clamp(alpha, 0, 1);
    ctx.translate(x + dx, baseY + dy);
    if (opts.skewX) ctx.transform(1, 0, opts.skewX, 1, 0, 0);
    if (rot !== 0) ctx.rotate(rot);
    if (sx !== 1 || sy !== 1) ctx.scale(sx, sy);

    const col = activeAmt > 0.35 && opts.activeFill ? opts.activeFill : opts.fill;
    fillCrispGlyph(ctx, ch.c, 0, 0, col, {
      offsetColor: opts.offsetColor,
      ox: off,
      oy: off,
      strokeColor: opts.strokeColor,
      strokeW: opts.strokeW,
      rgbSplit: opts.rgbSplit,
    });
    ctx.restore();
  }
  ctx.restore();
}

// =========================================================================
// ARTWORK-CLIPPED COLOSSAL TYPOGRAPHY (LIVING IMAGE INSIDE LETTERS!)
// =========================================================================
const maskedCanvasCache = new Map<string, HTMLCanvasElement>();

function getMaskedTextBitmap(text: string, fontStr: string, img: HTMLImageElement | null, tintOverlay?: string): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  const key = `${text}|${fontStr}|${img?.src ?? 'none'}|${tintOverlay ?? ''}`;
  const cached = maskedCanvasCache.get(key);
  if (cached) return cached;

  const probe = document.createElement('canvas').getContext('2d');
  if (!probe) return null;
  probe.font = fontStr;
  const fsMatch = fontStr.match(/(\d+)px/);
  const fs = fsMatch ? parseInt(fsMatch[1], 10) : 72;
  const tw = Math.ceil(probe.measureText(text).width) + Math.ceil(fs * 0.36);
  const th = Math.ceil(fs * 1.44);

  const c = document.createElement('canvas');
  c.width = Math.max(2, tw);
  c.height = Math.max(2, th);
  const x = c.getContext('2d');
  if (!x) return null;

  x.font = fontStr;
  x.textAlign = 'center';
  x.textBaseline = 'middle';
  x.fillStyle = '#FFFFFF';
  x.fillText(text, tw * 0.5, th * 0.5);

  if (img && img.complete && img.naturalWidth > 0) {
    x.globalCompositeOperation = 'source-in';
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = tw / th;
    let dw = tw;
    let dh = th;
    let dx = 0;
    let dy = 0;
    if (cr > ir) {
      dh = tw / ir;
      dy = (th - dh) * 0.5;
    } else {
      dw = th * ir;
      dx = (tw - dw) * 0.5;
    }
    x.drawImage(img, dx, dy, dw, dh);
    if (tintOverlay) {
      x.globalCompositeOperation = 'source-atop';
      x.fillStyle = tintOverlay;
      x.fillRect(0, 0, tw, th);
    }
  }

  if (maskedCanvasCache.size > 32) maskedCanvasCache.clear();
  maskedCanvasCache.set(key, c);
  return c;
}

export function drawImageMaskedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  cx: number,
  cy: number,
  fontSize: number,
  fontStr: string,
  img: HTMLImageElement | null,
  reveal01: number,
  opts: {
    angle?: number;
    strokeColor: string;
    offsetColor: string;
    tintOverlay?: string;
    maxWidth?: number;
    beatScale?: number;
  }
) {
  const bmp = getMaskedTextBitmap(text, fontStr, img, opts.tintOverlay);
  const rev = easeOutCubic(clamp(reveal01));

  ctx.save();
  ctx.translate(cx, cy);
  if (opts.angle) ctx.rotate(opts.angle);

  ctx.font = fontStr;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const rawW = ctx.measureText(text).width;
  const fit = opts.maxWidth && rawW > opts.maxWidth ? opts.maxWidth / rawW : 1;
  const sc = fit * (opts.beatScale ?? 1) * (1 + (1 - rev) * 0.08);
  ctx.scale(sc, sc);

  const off = Math.max(4, fontSize * 0.065);
  ctx.fillStyle = opts.offsetColor;
  ctx.fillText(text, off, off);

  ctx.strokeStyle = opts.strokeColor;
  ctx.lineWidth = Math.max(3, fontSize * 0.065);
  ctx.lineJoin = 'round';
  ctx.strokeText(text, 0, 0);

  if (bmp) {
    const fw = bmp.width;
    const fh = bmp.height;
    ctx.save();
    ctx.beginPath();
    ctx.rect(-fw * 0.5, -fh * 0.5, fw * Math.max(0.01, rev), fh);
    ctx.clip();
    ctx.drawImage(bmp, -fw * 0.5, -fh * 0.5);
    ctx.restore();
  } else {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(text, 0, 0);
  }
  ctx.restore();
}

// =========================================================================
// MASKED GEOMETRIC ART PANELS (ARTWORK AS ARCHITECTURAL GRAPHIC FRAMING!)
// =========================================================================

// 1. Diagonal Split Clipped Art Panel with crisp editorial border
export function drawDiagonalArtPane(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  w: number,
  h: number,
  side: 'right' | 'left',
  splitTopRatio: number,
  splitBotRatio: number,
  borderColor: string,
  zoom = 1.06,
  panX = 0,
  scrim?: string
) {
  ctx.save();
  ctx.beginPath();
  if (side === 'right') {
    ctx.moveTo(w * splitTopRatio, 0);
    ctx.lineTo(w, 0);
    ctx.lineTo(w, h);
    ctx.lineTo(w * splitBotRatio, h);
  } else {
    ctx.moveTo(0, 0);
    ctx.lineTo(w * splitTopRatio, 0);
    ctx.lineTo(w * splitBotRatio, h);
    ctx.lineTo(0, h);
  }
  ctx.closePath();
  ctx.clip();

  drawCoverImage(ctx, img, w, h, zoom, panX, 0, 1);
  if (scrim) {
    ctx.fillStyle = scrim;
    ctx.fillRect(0, 0, w, h);
  }
  ctx.restore();

  // Crisp diagonal glass border line
  ctx.save();
  ctx.strokeStyle = borderColor;
  ctx.lineWidth = Math.max(3, w * 0.0032);
  ctx.beginPath();
  ctx.moveTo(w * splitTopRatio, 0);
  ctx.lineTo(w * splitBotRatio, h);
  ctx.stroke();
  ctx.restore();
}

// 2. Manga 3-Strip Vertical Slash Triptych (panning independently on beat!)
export function drawMangaTriptych(
  ctx: CanvasRenderingContext2D,
  images: Array<HTMLImageElement | null>,
  w: number,
  h: number,
  t: number,
  kick: number,
  accent: string
) {
  const slant = w * 0.075;
  const gap = Math.max(10, w * 0.014);
  const panelW = (w * 0.78 - gap * 2) / 3;
  const startX = w * 0.11;
  const topY = h * 0.10;
  const botY = h * 0.86;

  for (let i = 0; i < 3; i++) {
    const px = startX + i * (panelW + gap);
    const yShift = (i === 1 ? -1 : 1) * (14 + kick * 18) * (h / 1080);
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(px + slant, topY + yShift);
    ctx.lineTo(px + panelW + slant, topY + yShift);
    ctx.lineTo(px + panelW, botY + yShift);
    ctx.lineTo(px, botY + yShift);
    ctx.closePath();
    ctx.save();
    ctx.clip();

    const img = images[i % images.length];
    drawCoverImage(ctx, img, w, h, 1.14 + kick * 0.04, Math.sin(t * 0.9 + i * 2) * 0.08, (i - 1) * 0.04, 0.88);
    ctx.fillStyle = 'rgba(6, 10, 24, 0.36)';
    ctx.fillRect(0, 0, w, h);
    ctx.restore();

    ctx.strokeStyle = i === 1 ? accent : 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = i === 1 ? 3.5 : 2;
    ctx.stroke();
    ctx.restore();
  }
}

// 3. Crisp Floating Retro OS / Arcade Preview Window (frames cute pixel art cleanly!)
export function drawRetroArcadeWindow(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  title: string,
  accent: string,
  zoom = 1.06
) {
  const barH = Math.max(26, boxH * 0.11);
  ctx.save();
  // Hard graphic ink drop shadow (Japanese pop-zine style)
  ctx.fillStyle = '#0B1024';
  ctx.fillRect(x + 10, y + 10, boxW, boxH);

  // Window body
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(x, y, boxW, boxH);

  // Top title bar
  ctx.fillStyle = accent;
  ctx.fillRect(x, y, boxW, barH);

  // 3 geometric window dots
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i === 0 ? '#FFFFFF' : i === 1 ? '#D9FF00' : '#0B1024';
    ctx.fillRect(x + 10 + i * 14, y + barH * 0.32, 8, 8);
  }

  ctx.font = `800 ${Math.round(barH * 0.48)}px ${FONT_MONO}`;
  ctx.fillStyle = '#FFFFFF';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'right';
  ctx.fillText(title, x + boxW - 12, y + barH * 0.52);

  // Inner clipped artwork
  ctx.save();
  ctx.beginPath();
  ctx.rect(x + 3, y + barH, boxW - 6, boxH - barH - 3);
  ctx.clip();
  if (img && img.complete && img.naturalWidth > 0) {
    const ir = img.naturalWidth / img.naturalHeight;
    const cr = boxW / Math.max(1, boxH - barH);
    let dw = boxW * zoom;
    let dh = (boxW / ir) * zoom;
    if (cr < ir) {
      dh = (boxH - barH) * zoom;
      dw = dh * ir;
    }
    ctx.drawImage(img, x + (boxW - dw) * 0.5, y + barH + (boxH - barH - dh) * 0.5, dw, dh);
  }
  ctx.restore();

  // Outer crisp ink frame
  ctx.strokeStyle = '#0B1024';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, boxW, boxH);
  ctx.restore();
}

// 4. 3D-Projected Rotating Wireframe Prism (Chorus 2 Cyber-Blueprint signature!)
export function drawWireframePrism3D(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  t: number,
  colorA: string,
  colorB: string
) {
  const verts: [number, number, number][] = [
    [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
    [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1],
  ];
  const edges: [number, number][] = [
    [0, 1], [1, 2], [2, 3], [3, 0],
    [4, 5], [5, 6], [6, 7], [7, 4],
    [0, 4], [1, 5], [2, 6], [3, 7],
  ];

  const rx = t * 0.72;
  const ry = t * 1.05;
  const cxR = Math.cos(rx), sxR = Math.sin(rx);
  const cyR = Math.cos(ry), syR = Math.sin(ry);

  const proj = verts.map(([x, y, z]) => {
    const x1 = x * cyR - z * syR;
    const z1 = x * syR + z * cyR;
    const y2 = y * cxR - z1 * sxR;
    const z2 = y * sxR + z1 * cxR;
    const persp = 3.2 / (3.2 - z2 * 0.65);
    return [cx + x1 * radius * persp, cy + y2 * radius * persp] as const;
  });

  ctx.save();
  ctx.lineWidth = 2;
  for (let i = 0; i < edges.length; i++) {
    const [a, b] = edges[i];
    ctx.strokeStyle = i < 4 ? colorA : i < 8 ? colorB : 'rgba(255,255,255,0.45)';
    ctx.beginPath();
    ctx.moveTo(proj[a][0], proj[a][1]);
    ctx.lineTo(proj[b][0], proj[b][1]);
    ctx.stroke();
  }
  ctx.restore();
}

// =========================================================================
// EDITORIAL INTEGRATED CHINESE SUB-TYPOGRAPHY (NO MORE SAME-OLD PILL!)
// =========================================================================
export type ChinesePlacement = 'left-editorial' | 'right-editorial' | 'cinema-letterbox' | 'center-clean';

export function drawEditorialChinese(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  text: string,
  alpha: number,
  dark: boolean,
  accent: string,
  placement: ChinesePlacement,
  anchor?: { x?: number; y?: number }
) {
  if (!text || alpha <= 0.01) return;
  const isPortrait = h > w;
  const fs = Math.round(clamp(Math.min(w, h) * (isPortrait ? 0.031 : 0.023), 14, 24));

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${fs}px ${FONT_ZH}`;
  ctx.textBaseline = 'middle';

  if (placement === 'cinema-letterbox') {
    // Sleek theatrical film subtitle nestled calmly inside bottom Cinemascope zone!
    const y = anchor?.y ?? h * 0.84;
    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(245, 242, 236, 0.92)';
    ctx.fillText(text, w * 0.5, y, w * 0.86);
    ctx.restore();
    return;
  }

  if (placement === 'left-editorial' && !isPortrait) {
    const x = anchor?.x ?? w * 0.075;
    const y = anchor?.y ?? h * 0.72;
    const tw = Math.min(w * 0.44, ctx.measureText(text).width);
    // Subtle editorial vertical rule + clean open text (minimal frosted strip only if needed)
    ctx.fillStyle = dark ? 'rgba(6, 10, 22, 0.62)' : 'rgba(248, 250, 255, 0.82)';
    ctx.fillRect(x - 10, y - fs * 0.82, tw + 28, fs * 1.64);
    ctx.fillStyle = accent;
    ctx.fillRect(x - 10, y - fs * 0.82, 4, fs * 1.64);
    ctx.textAlign = 'left';
    ctx.fillStyle = dark ? '#F2F6FF' : '#0B1024';
    ctx.fillText(text, x + 4, y + 1, w * 0.44);
    ctx.restore();
    return;
  }

  if (placement === 'right-editorial' && !isPortrait) {
    const x = anchor?.x ?? w * 0.925;
    const y = anchor?.y ?? h * 0.72;
    const tw = Math.min(w * 0.44, ctx.measureText(text).width);
    ctx.fillStyle = dark ? 'rgba(6, 10, 22, 0.65)' : 'rgba(248, 250, 255, 0.84)';
    ctx.fillRect(x - tw - 18, y - fs * 0.82, tw + 28, fs * 1.64);
    ctx.fillStyle = accent;
    ctx.fillRect(x + 6, y - fs * 0.82, 4, fs * 1.64);
    ctx.textAlign = 'right';
    ctx.fillStyle = dark ? '#F2F6FF' : '#0B1024';
    ctx.fillText(text, x - 4, y + 1, w * 0.44);
    ctx.restore();
    return;
  }

  // Center-clean refined editorial line (hair-thin side ticks, crisp transparent plate)
  const y = anchor?.y ?? (isPortrait ? h * 0.73 : h * 0.74);
  const tw = Math.min(w * 0.84, ctx.measureText(text).width);
  const padX = fs * 0.8;
  const bh = fs * 1.62;
  ctx.fillStyle = dark ? 'rgba(6, 10, 22, 0.72)' : 'rgba(255, 255, 255, 0.88)';
  ctx.fillRect(w * 0.5 - tw * 0.5 - padX, y - bh * 0.5, tw + padX * 2, bh);

  // Razor-thin top accent line instead of bulky parallelogram
  ctx.fillStyle = accent;
  ctx.fillRect(w * 0.5 - tw * 0.5 - padX, y - bh * 0.5, tw + padX * 2, 2.5);

  ctx.textAlign = 'center';
  ctx.fillStyle = dark ? '#F4F8FF' : '#0B1024';
  ctx.fillText(text, w * 0.5, y + 1, w * 0.82);
  ctx.restore();
}

// =========================================================================
// DETERMINISTIC GEOMETRIC PARTICLE BURST & FLOATING LIGHT MOTES
// =========================================================================
export function drawRadialBurst(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  age: number,
  seedId: number,
  scale: number,
  colA: string,
  colB: string,
  count = 26
) {
  if (age < 0 || age > 1.05) return;
  ctx.save();
  for (let i = 0; i < count; i++) {
    const s1 = hash11(i * 4.3 + seedId * 19.1);
    const s2 = hash11(i * 8.7 + seedId * 7.3);
    const ang = (i / count) * Math.PI * 2 + s1 * 0.45;
    const life = 0.55 + s2 * 0.45;
    const p = age / life;
    if (p > 1) continue;
    const dist = easeOutExpo(p) * (160 + s1 * 280) * scale;
    const x = cx + Math.cos(ang) * dist;
    const y = cy + Math.sin(ang) * dist;
    const sz = (3.5 + s2 * 6.5) * scale * (1 - p * 0.65);
    ctx.globalAlpha = (1 - p) * 0.92;
    ctx.fillStyle = i % 3 === 0 ? colB : colA;
    if (i % 4 === 0) {
      // Crisp tiny rotated shard
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(ang);
      ctx.fillRect(-sz * 1.4, -sz * 0.35, sz * 2.8, sz * 0.7);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.moveTo(x, y - sz * 1.3);
      ctx.lineTo(x + sz, y);
      ctx.lineTo(x, y + sz * 1.3);
      ctx.lineTo(x - sz, y);
      ctx.closePath();
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawSpeedLines(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  vx: number,
  vy: number,
  count: number,
  colorA: string,
  colorB: string,
  intensity: number
) {
  if (intensity <= 0.02) return;
  ctx.save();
  const maxR = Math.hypot(w, h) * 0.95;
  for (let i = 0; i < count; i++) {
    const seed = hash11(i * 19.37 + 3.1);
    const angle = (i / count) * Math.PI * 2 + Math.sin(seed * 20) * 0.08;
    const speed = 1.5 + seed * 2.3;
    const phase = (t * speed + seed * 7.3) % 1;
    const r0 = lerp(maxR * 0.18, maxR * 0.96, phase * phase);
    const len = lerp(w * 0.04, w * 0.24, phase) * intensity;
    const r1 = r0 + len;
    ctx.strokeStyle = i % 3 === 0 ? colorB : colorA;
    ctx.globalAlpha = clamp((1 - phase) * 0.62 * intensity, 0, 0.78);
    ctx.lineWidth = (1 + (i % 3) * 0.9) * (w / 1280);
    ctx.beginPath();
    ctx.moveTo(vx + Math.cos(angle) * r0, vy + Math.sin(angle) * r0);
    ctx.lineTo(vx + Math.cos(angle) * r1, vy + Math.sin(angle) * r1);
    ctx.stroke();
  }
  ctx.restore();
}

// Helper for pure background image with clean luminosity grade
export function drawGradedBackdrop(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  w: number,
  h: number,
  zoom: number,
  panX: number,
  panY: number,
  gradeColor: string,
  baseColor = '#060A16'
) {
  ctx.fillStyle = baseColor;
  ctx.fillRect(0, 0, w, h);
  drawCoverImage(ctx, img, w, h, zoom, panX, panY, 1);
  ctx.fillStyle = gradeColor;
  ctx.fillRect(0, 0, w, h);
}
