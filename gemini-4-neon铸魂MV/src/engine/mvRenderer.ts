import { getLineStoryboard } from '../data/choreography';
import {
  LYRIC_LINES,
  SONG_DURATION,
  SONG_SUBTITLE_DE,
  SONG_TITLE_EN,
  SONG_TITLE_ZH,
} from '../data/songData';
import type { SceneKey } from '../data/sceneImages';
import {
  clamp01,
  drawDepthWatermark,
  easeOutCubic,
  easeOutExpo,
  FONT_MONO,
  FONT_SERIF,
  FONT_ZH,
  lerp,
  PALETTE as C,
  renderKineticStage,
  smoothstep,
} from './kineticStage';
import {
  formatTimecode,
  sampleMusicState,
  type SampledMusicState,
} from './midiSampler';

export type SubtitleMode = 'bilingual' | 'original' | 'clean';
export type AspectMode = '16:9' | '2.39:1';
export type OverlayDensity = 'full' | 'minimal';

export interface RenderOptions {
  subtitleMode: SubtitleMode;
  aspectMode: AspectMode;
  overlayDensity: OverlayDensity;
  filmGrain: boolean;
  showMidiHud: boolean;
  /** Ambient time while paused on opening live poster frame */
  ambientTime?: number;
  /** Suppress in-canvas Overture title while HTML opening title card is displayed */
  suppressIntroTitle?: boolean;
}

export type SceneImageMap = Partial<Record<SceneKey, HTMLImageElement | ImageBitmap>>;

function hash(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

// Offscreen cached 35mm mezzotint film grain tile (allocated once)
let grainTile: HTMLCanvasElement | null = null;
function getGrainTile(): HTMLCanvasElement | null {
  if (typeof document === 'undefined') return null;
  if (grainTile) return grainTile;
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 256;
  const g = c.getContext('2d');
  if (!g) return null;
  const img = g.createImageData(256, 256);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const idx = i >>> 2;
    const x = idx & 255;
    const y = idx >>> 8;
    const n1 = hash(idx * 1.13 + 7.3);
    const n2 = hash(y * 19.7 + (x >> 1) * 0.37);
    const v = Math.floor((n1 * 0.8 + n2 * 0.2) * 255);
    d[i] = v;
    d[i + 1] = v;
    d[i + 2] = v;
    d[i + 3] = 24;
  }
  g.putImageData(img, 0, 0);
  grainTile = c;
  return c;
}

interface PlateTransform {
  scale?: number;
  panX?: number;
  panY?: number;
  rot?: number;
  alpha?: number;
  tint?: string;
}

function drawPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap | undefined,
  w: number,
  h: number,
  xf: PlateTransform = {}
): void {
  if (!img) return;
  const iw = 'naturalWidth' in img ? img.naturalWidth : img.width;
  const ih = 'naturalHeight' in img ? img.naturalHeight : img.height;
  if (!iw || !ih) return;
  const alpha = xf.alpha ?? 1;
  if (alpha <= 0.002) return;

  const scale = xf.scale ?? 1.08;
  const panX = xf.panX ?? 0;
  const panY = xf.panY ?? 0;
  const rot = xf.rot ?? 0;
  const cover = Math.max(w / iw, h / ih) * scale;
  const dw = iw * cover;
  const dh = ih * cover;

  ctx.save();
  ctx.globalAlpha = clamp01(alpha);
  ctx.translate(w * 0.5 + panX * w, h * 0.5 + panY * h);
  if (rot !== 0) ctx.rotate(rot);
  ctx.drawImage(img, -dw * 0.5, -dh * 0.5, dw, dh);
  ctx.restore();

  if (xf.tint) {
    ctx.save();
    ctx.globalAlpha = clamp01(alpha);
    ctx.fillStyle = xf.tint;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

/** Diagonal steel blade-clipped transition matching scene_10 angle */
function drawDiagonalWipePlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap | undefined,
  w: number,
  h: number,
  progress: number,
  xf: PlateTransform,
  glowCol = 'rgba(200, 236, 255, 0.85)'
): void {
  const p = clamp01(progress);
  if (p <= 0.001) return;
  if (p >= 0.999) {
    drawPlate(ctx, img, w, h, xf);
    return;
  }
  const skew = w * 0.30;
  const xBot = lerp(-skew, w + skew * 0.15, easeOutExpo(p));
  const xTop = xBot + skew;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-w * 0.1, 0);
  ctx.lineTo(xTop, 0);
  ctx.lineTo(xBot, h);
  ctx.lineTo(-w * 0.1, h);
  ctx.closePath();
  ctx.clip();
  drawPlate(ctx, img, w, h, xf);
  ctx.restore();

  const ea = Math.sin(p * Math.PI);
  ctx.save();
  ctx.strokeStyle = glowCol;
  ctx.globalAlpha = ea * 0.9;
  ctx.lineWidth = Math.max(1.6, h * 0.003);
  ctx.beginPath();
  ctx.moveTo(xTop, 0);
  ctx.lineTo(xBot, h);
  ctx.stroke();
  ctx.restore();
}

/** Drafting compass circular iris reveal into St. Petersburg ice */
function drawCompassIrisPlate(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | ImageBitmap | undefined,
  w: number,
  h: number,
  progress: number,
  xf: PlateTransform,
  cx: number,
  cy: number
): void {
  const p = clamp01(progress);
  if (p <= 0.001) return;
  if (p >= 0.999) {
    drawPlate(ctx, img, w, h, xf);
    return;
  }
  const u = h / 720;
  const r = easeOutExpo(p) * Math.hypot(w, h) * 0.68;

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();
  drawPlate(ctx, img, w, h, xf);
  ctx.restore();

  const ea = Math.sin(p * Math.PI);
  ctx.save();
  ctx.strokeStyle = C.dmitriCyan;
  ctx.globalAlpha = ea * 0.85;
  ctx.lineWidth = 1.6 * u;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([6 * u, 6 * u]);
  ctx.globalAlpha = ea * 0.45;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14 * u, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

/** Drifting volumetric atmospheric mist */
function drawFogLayers(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  polarity: number,
  intensity: number
): void {
  if (intensity <= 0.01) return;
  const coldW = clamp01((1 + polarity) * 0.5);
  const r = Math.round(lerp(185, 56, coldW));
  const g = Math.round(lerp(128, 148, coldW));
  const b = Math.round(lerp(68, 214, coldW));

  ctx.save();
  for (let i = 0; i < 4; i++) {
    const speed = (i % 2 === 0 ? 1 : -0.72) * (0.018 + i * 0.006);
    const cx = (((t * speed + hash(i * 13 + 1)) % 1.6) + 1.6) % 1.6 - 0.3;
    const cy = 0.60 + i * 0.09 + Math.sin(t * 0.25 + i * 2.1) * 0.04;
    const rx = w * (0.48 + i * 0.08);
    const ry = h * (0.20 + i * 0.04);

    ctx.save();
    ctx.translate(cx * w, cy * h);
    ctx.scale(1, ry / rx);
    const grad = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    const a = intensity * (0.092 - i * 0.012);
    grad.addColorStop(0, `rgba(${r},${g},${b},${a.toFixed(4)})`);
    grad.addColorStop(0.55, `rgba(${r},${g},${b},${(a * 0.35).toFixed(4)})`);
    grad.addColorStop(1, `rgba(${r},${g},${b},0)`);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** Midground rain, embers & crystalline frost */
function drawParticles(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  mode: 'intro' | 'marx' | 'dmitri' | 'choir' | 'duel' | 'outro',
  density: OverlayDensity,
  foregroundPass = false
): void {
  const u = h / 720;
  const mult = (density === 'minimal' ? 0.5 : 1) * (foregroundPass ? 0.28 : 1);
  ctx.save();

  // London rain streaks (background pass only)
  if (!foregroundPass && (mode === 'intro' || (mode === 'marx' && ms.t < 62))) {
    const count = Math.round(42 * mult);
    ctx.strokeStyle = mode === 'intro' ? 'rgba(182, 212, 232, 0.11)' : 'rgba(220, 196, 164, 0.09)';
    ctx.lineWidth = 0.85 * u;
    ctx.beginPath();
    for (let i = 0; i < count; i++) {
      const seed = i * 31.7 + 4.2;
      const spd = 0.78 + hash(seed) * 0.52;
      const y = ((t * spd + hash(seed + 1)) % 1.15) - 0.08;
      const x = ((hash(seed + 2) + y * -0.14 + Math.floor(t * spd + hash(seed + 1)) * 0.37) % 1.2) - 0.1;
      const len = (18 + hash(seed + 3) * 26) * u;
      ctx.moveTo(x * w, y * h);
      ctx.lineTo(x * w - len * 0.18, y * h + len);
    }
    ctx.stroke();
  }

  // Rising warm foundry embers
  if (mode === 'marx' || mode === 'duel' || mode === 'choir' || mode === 'intro') {
    const base = mode === 'marx' && ms.t > 127 ? 74 : mode === 'marx' ? 40 : mode === 'choir' && ms.t > 198 ? 40 : mode === 'duel' ? 34 : 16;
    const count = Math.max(4, Math.round(base * mult));
    const seedShift = foregroundPass ? 777 : 91;
    for (let i = 0; i < count; i++) {
      const s = i * 17.3 + seedShift;
      const spd = (0.05 + hash(s) * 0.12) * (foregroundPass ? 1.45 : 1) * (mode === 'marx' && ms.t > 127 ? 1.5 : 1);
      const life = ((t * spd + hash(s + 1)) % 1 + 1) % 1;
      const y = (1.06 - life * 1.14) * h;
      const maxX = mode === 'duel' ? 0.5 : mode === 'intro' ? 0.45 : 1.0;
      const drift = Math.sin(t * (1.2 + hash(s + 3) * 1.8) + s) * 0.03 * (0.4 + life);
      const x = (hash(s + 2) * maxX + drift) * w;
      const sz = (foregroundPass ? 2.4 + hash(s + 4) * 3.8 : 0.9 + hash(s + 4) * 2.2) * u * (1 - life * 0.4);
      const flick = 0.55 + 0.45 * Math.sin(t * (6 + hash(s + 5) * 9) + s);
      const a = Math.sin(life * Math.PI) * flick * (foregroundPass ? 0.28 : mode === 'intro' ? 0.48 : 0.82);

      if (foregroundPass) {
        // Soft optical bokeh ember passing IN FRONT of letters
        const bg = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.2);
        bg.addColorStop(0, `rgba(255, 206, 122, ${(a * 1.1).toFixed(3)})`);
        bg.addColorStop(1, 'rgba(218, 78, 46, 0)');
        ctx.fillStyle = bg;
        ctx.beginPath();
        ctx.arc(x, y, sz * 2.2, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = hash(s + 6) > 0.42
          ? `rgba(255, 198, 108, ${clamp01(a).toFixed(3)})`
          : `rgba(218, 78, 46, ${clamp01(a * 0.9).toFixed(3)})`;
        ctx.beginPath();
        ctx.ellipse(x, y, sz, sz * (1.2 + ms.kick * 0.45), drift * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Drifting cold glacial frost diamonds
  if (mode === 'dmitri' || mode === 'choir' || mode === 'duel' || mode === 'intro' || mode === 'outro') {
    const base = mode === 'dmitri' ? 52 : mode === 'choir' ? 50 : mode === 'duel' ? 30 : 22;
    const count = Math.max(4, Math.round(base * mult));
    const seedShift = foregroundPass ? 1201 : 503;
    for (let i = 0; i < count; i++) {
      const s = i * 23.9 + seedShift;
      const spdY = (0.015 + hash(s) * 0.04) * (foregroundPass ? 1.5 : 1);
      const spdX = (-0.012 - hash(s + 1) * 0.025) * (foregroundPass ? 1.4 : 1);
      const minX = mode === 'duel' ? 0.48 : mode === 'intro' ? 0.34 : 0.0;
      const px = ((((hash(s + 2) + t * spdX) % 1) + 1) % 1) * (1 - minX) + minX;
      const py = (((hash(s + 3) + t * spdY) % 1) + 1) % 1;
      const x = px * w + Math.sin(t * 0.9 + s) * 14 * u;
      const y = py * h;
      const sz = (foregroundPass ? 2.6 + hash(s + 4) * 3.4 : 1.0 + hash(s + 4) * 2.2) * u;
      const twinkle = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * (2.2 + hash(s + 5) * 4) + s), 2);
      const a = twinkle * (foregroundPass ? 0.25 : 0.44 + ms.pianoEnergy * 0.3 + ms.choirEnergy * 0.22);

      if (foregroundPass) {
        const fg = ctx.createRadialGradient(x, y, 0, x, y, sz * 2.4);
        fg.addColorStop(0, `rgba(186, 234, 255, ${(a * 1.1).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(122, 211, 247, 0)');
        ctx.fillStyle = fg;
        ctx.beginPath();
        ctx.arc(x, y, sz * 2.4, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = hash(s + 6) > 0.3
          ? `rgba(176, 228, 255, ${clamp01(a * 0.85).toFixed(3)})`
          : `rgba(240, 249, 255, ${clamp01(a).toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(x, y - sz * 1.35);
        ctx.lineTo(x + sz * 0.85, y);
        ctx.lineTo(x, y + sz * 1.35);
        ctx.lineTo(x - sz * 0.85, y);
        ctx.closePath();
        ctx.fill();
      }
    }
  }
  ctx.restore();
}

/** 3D-projected rotating Armillary Theorem Sphere driven by live MIDI choir & hi-hats */
function drawArmillarySphere(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  t: number,
  ms: SampledMusicState,
  alpha: number,
  doubled = false
): void {
  if (alpha <= 0.01) return;
  const u = radius / 160;
  ctx.save();
  ctx.translate(cx, cy);
  const R = radius * (1 + ms.kickRecoil * 0.04 + ms.timpani * 0.05);

  const halo = ctx.createRadialGradient(0, 0, R * 0.1, 0, 0, R * 1.45);
  halo.addColorStop(0, `rgba(122, 211, 247, ${(alpha * (0.12 + ms.choirEnergy * 0.14)).toFixed(4)})`);
  halo.addColorStop(0.55, `rgba(33, 105, 171, ${(alpha * 0.05).toFixed(4)})`);
  halo.addColorStop(1, 'rgba(33, 105, 171, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.45, 0, Math.PI * 2);
  ctx.fill();

  const rings = doubled
    ? [
        { rx: t * 0.22, ry: t * 0.34, rz: 0.25, r: R * 1.22, col: C.dmitriCyan, a: 0.38, dash: [5 * u, 6 * u], ticks: 36 },
        { rx: 1.1 + t * 0.18, ry: -t * 0.28, rz: -0.4, r: R * 1.02, col: C.choirWhite, a: 0.56, dash: [], ticks: 24 },
        { rx: -0.5 + t * 0.31, ry: t * 0.22, rz: 0.8, r: R * 0.84, col: C.choirGold, a: 0.48, dash: [], ticks: 12 },
        { rx: 0.8 - t * 0.39, ry: t * 0.48, rz: 0.1, r: R * 0.62, col: C.dmitriCyan, a: 0.42, dash: [3 * u, 4 * u], ticks: 0 },
      ]
    : [
        { rx: 0.9 + t * 0.16, ry: t * 0.26, rz: 0.22, r: R * 1.04, col: C.dmitriCyan, a: 0.48, dash: [], ticks: 24 },
        { rx: -0.5 + t * 0.22, ry: -t * 0.20, rz: -0.48, r: R * 0.82, col: C.choirWhite, a: 0.40, dash: [4 * u, 5 * u], ticks: 12 },
        { rx: 0.35 - t * 0.28, ry: t * 0.36, rz: 0.72, r: R * 0.56, col: C.choirGold, a: 0.36, dash: [], ticks: 0 },
      ];

  const fov = R * 4.4;
  const project = (x: number, y: number, z: number, rx: number, ry: number, rz: number) => {
    const cx0 = Math.cos(rx), sx0 = Math.sin(rx);
    const y1 = y * cx0 - z * sx0, z1 = y * sx0 + z * cx0;
    const cy0 = Math.cos(ry), sy0 = Math.sin(ry);
    const x2 = x * cy0 + z1 * sy0, z2 = -x * sy0 + z1 * cy0;
    const cz0 = Math.cos(rz), sz0 = Math.sin(rz);
    const p = fov / (fov + z2);
    return { x: (x2 * cz0 - y1 * sz0) * p, y: (x2 * sz0 + y1 * cz0) * p };
  };

  // Outer calibrated degree ring driven by hi-hat hits
  ctx.strokeStyle = C.dmitriCyan;
  ctx.globalAlpha = alpha * 0.24;
  ctx.lineWidth = 0.95 * u;
  ctx.beginPath();
  ctx.arc(0, 0, R * 1.28, 0, Math.PI * 2);
  ctx.stroke();

  const stepAngle = (ms.hihatCount * 0.032) % (Math.PI * 2);
  ctx.beginPath();
  for (let i = 0; i < 72; i++) {
    const a = (i / 72) * Math.PI * 2 + stepAngle;
    const len = i % 6 === 0 ? 10 * u : i % 3 === 0 ? 5.5 * u : 2.8 * u;
    ctx.moveTo(Math.cos(a) * R * 1.28, Math.sin(a) * R * 1.28);
    ctx.lineTo(Math.cos(a) * (R * 1.28 + len), Math.sin(a) * (R * 1.28 + len));
  }
  ctx.stroke();

  const segs = 60;
  for (const ring of rings) {
    ctx.setLineDash(ring.dash);
    ctx.strokeStyle = ring.col;
    ctx.lineWidth = (1.05 + ms.choirEnergy * 0.45) * u;
    ctx.globalAlpha = alpha * ring.a;
    ctx.beginPath();
    for (let s = 0; s <= segs; s++) {
      const th = (s / segs) * Math.PI * 2;
      const pt = project(Math.cos(th) * ring.r, Math.sin(th) * ring.r, 0, ring.rx, ring.ry, ring.rz);
      if (s === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    }
    ctx.stroke();
  }

  // Orbiting active MIDI notes
  ctx.setLineDash([]);
  const notes = [...ms.choirNotes.slice(0, 5), ...ms.pianoNotes.slice(0, 3)];
  for (let i = 0; i < notes.length; i++) {
    const n = notes[i];
    const th = n.normPitch * Math.PI * 2 + t * (0.42 + (i % 3) * 0.14);
    const phi = ((i + 0.5) / Math.max(1, notes.length)) * Math.PI;
    const pt = project(
      Math.cos(th) * Math.sin(phi) * R * 0.94,
      Math.sin(th) * Math.sin(phi) * R * 0.94,
      Math.cos(phi) * R * 0.94,
      t * 0.2,
      -t * 0.24,
      0.2
    );
    ctx.fillStyle = i < 5 ? C.dmitriIce : C.choirGold;
    ctx.globalAlpha = alpha * n.decay * 0.85;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (2.0 + n.decay * 3.2) * u, 0, Math.PI * 2);
    ctx.fill();
  }

  // Core equilateral theorem triangle
  ctx.strokeStyle = C.choirWhite;
  ctx.globalAlpha = alpha * (0.34 + ms.snare * 0.34);
  ctx.lineWidth = 1.0 * u;
  ctx.beginPath();
  for (let k = 0; k < 4; k++) {
    const a = -Math.PI / 2 + (k * Math.PI * 2) / 3 + Math.sin(t * 0.32) * 0.14;
    const x = Math.cos(a) * R * 0.33;
    const y = Math.sin(a) * R * 0.33;
    if (k === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.restore();
}

/** Feathered multi-pass volumetric northern-light aurora + vertical choir light shafts */
function drawAuroraRibbons(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  alpha: number,
  warmAccent = 0
): void {
  if (alpha <= 0.01) return;
  const u = h / 720;
  const energy = 0.45 + ms.choirEnergy * 0.65 + ms.kick * 0.22;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  for (let b = 0; b < 2; b++) {
    const baseY = h * (0.22 + b * 0.09);
    const amp = h * (0.04 + ms.choirEnergy * 0.045);
    const nodes = 10;
    for (let i = 0; i < nodes; i++) {
      const f = (i + 0.5) / nodes;
      const edgeFade = Math.sin(f * Math.PI);
      const cx = f * w;
      const cy =
        baseY +
        Math.sin(f * 5.0 + t * (0.48 + b * 0.16) + b * 2.1) * amp +
        Math.cos(f * 9.5 - t * 0.68 + b) * amp * 0.26;
      const rx = w * (0.14 + 0.04 * Math.sin(i * 1.9 + t));
      const ry = h * (0.09 + ms.choirEnergy * 0.06);
      const useGold = warmAccent > 0.15 && i % 3 === 1;
      const a = alpha * edgeFade * energy * (useGold ? 0.04 * warmAccent : 0.05);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
      if (useGold) {
        rg.addColorStop(0, `rgba(242, 192, 114, ${(a * 1.35).toFixed(4)})`);
        rg.addColorStop(0.5, `rgba(218, 152, 72, ${(a * 0.42).toFixed(4)})`);
        rg.addColorStop(1, 'rgba(218, 152, 72, 0)');
      } else {
        rg.addColorStop(0, `rgba(148, 224, 255, ${(a * 1.35).toFixed(4)})`);
        rg.addColorStop(0.45, `rgba(48, 136, 212, ${(a * 0.45).toFixed(4)})`);
        rg.addColorStop(1, 'rgba(33, 105, 171, 0)');
      }
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  for (let i = 0; i < Math.min(5, ms.choirNotes.length); i++) {
    const n = ms.choirNotes[i];
    const sx = lerp(w * 0.14, w * 0.86, n.normPitch);
    const rx = (56 + n.velocity * 64) * u;
    const ry = h * 0.54;
    const sa = alpha * n.decay * 0.068;
    ctx.save();
    ctx.translate(sx, 0);
    ctx.scale(1, ry / Math.max(1, rx));
    const sg = ctx.createRadialGradient(0, 0, 0, 0, 0, rx);
    sg.addColorStop(0, `rgba(176, 232, 255, ${sa.toFixed(4)})`);
    sg.addColorStop(0.5, `rgba(76, 170, 232, ${(sa * 0.36).toFixed(4)})`);
    sg.addColorStop(1, 'rgba(33, 105, 171, 0)');
    ctx.fillStyle = sg;
    ctx.beginPath();
    ctx.arc(0, 0, rx, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawPianoRipples(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  maxR: number,
  ms: SampledMusicState,
  colWarm: string,
  colCold: string,
  alpha: number
): void {
  if (alpha <= 0.01 || ms.pianoNotes.length === 0) return;
  ctx.save();
  for (let i = 0; i < Math.min(7, ms.pianoNotes.length); i++) {
    const n = ms.pianoNotes[i];
    if (n.age > 2.2) continue;
    const p = clamp01(n.age / 2.2);
    const r = maxR * (0.08 + easeOutCubic(p) * (0.45 + n.normPitch * 0.55));
    const a = (1 - p) * (1 - p) * n.velocity * alpha * 1.1;
    ctx.strokeStyle = n.normPitch > 0.52 ? colCold : colWarm;
    ctx.globalAlpha = clamp01(a);
    ctx.lineWidth = Math.max(0.8, (1 - p) * 2.1);
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
}

/** St. Petersburg cyanotype compass & Vernier scale (Verse 2) */
function drawEuclideanBlueprint(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  alpha: number,
  formula: string,
  density: OverlayDensity
): void {
  if (alpha <= 0.01) return;
  const u = h / 720;
  ctx.save();

  if (density === 'full') {
    ctx.strokeStyle = C.dmitriCyan;
    ctx.globalAlpha = alpha * 0.065;
    ctx.lineWidth = 0.75 * u;
    const step = 68 * u;
    const ox = (t * 7 * u) % step;
    ctx.beginPath();
    for (let x = -step + ox; x < w + step; x += step) {
      ctx.moveTo(x, h * 0.06);
      ctx.lineTo(x, h * 0.94);
    }
    for (let y = h * 0.1; y < h * 0.9; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
    }
    ctx.stroke();
  }

  const cx = w * 0.66;
  const cy = h * 0.33;
  const r = (104 + ms.kickRecoil * 7) * u;
  const sweep = easeOutCubic(clamp01(((t - 84.5) % 14) / 2.6)) * Math.PI * 2;
  ctx.strokeStyle = C.dmitriCyan;
  ctx.globalAlpha = alpha * 0.25;
  ctx.lineWidth = 0.95 * u;
  ctx.beginPath();
  ctx.arc(cx - r * 0.44, cy, r, -Math.PI * 0.5, -Math.PI * 0.5 + sweep);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx + r * 0.44, cy, r, Math.PI * 0.5, Math.PI * 0.5 + sweep);
  ctx.stroke();

  ctx.setLineDash([4 * u, 5 * u]);
  ctx.globalAlpha = alpha * 0.18;
  ctx.beginPath();
  ctx.moveTo(cx - r * 1.45, cy); ctx.lineTo(cx + r * 1.45, cy);
  ctx.moveTo(cx, cy - r * 1.1); ctx.lineTo(cx, cy + r * 1.1);
  ctx.stroke();
  ctx.setLineDash([]);

  // Top-right gliding Vernier caliper ticks synced to hi-hat count
  const sy = h * 0.095;
  const shift = (ms.hihatCount * 4.5 + t * 8) * u;
  const sp = 12 * u;
  const off = shift % sp;
  ctx.strokeStyle = C.dmitriCyan;
  ctx.globalAlpha = alpha * 0.24;
  ctx.beginPath();
  ctx.moveTo(w * 0.62, sy); ctx.lineTo(w * 0.94, sy);
  for (let x = w * 0.62 + off; x < w * 0.94; x += sp) {
    const idx = Math.round((x - off) / sp);
    ctx.moveTo(x, sy);
    ctx.lineTo(x, sy + (idx % 5 === 0 ? 9 : 4) * u);
  }
  ctx.stroke();

  ctx.font = `400 ${Math.round(11 * u)}px ${FONT_MONO}`;
  ctx.fillStyle = C.dmitriCyan;
  ctx.globalAlpha = alpha * 0.58;
  ctx.textAlign = 'right';
  ctx.fillText(formula, w * 0.94, sy + 24 * u);
  ctx.restore();
}

function drawIronGear(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  teeth: number,
  angle: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(angle);
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = 'rgba(228, 124, 56, 0.32)';
  ctx.lineWidth = Math.max(1.1, outerR * 0.013);

  const innerR = outerR * 0.88;
  const step = (Math.PI * 2) / teeth;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a0 + step * 0.22) * outerR, Math.sin(a0 + step * 0.22) * outerR);
    ctx.lineTo(Math.cos(a0 + step * 0.5) * outerR, Math.sin(a0 + step * 0.5) * outerR);
    ctx.lineTo(Math.cos(a0 + step * 0.72) * innerR, Math.sin(a0 + step * 0.72) * innerR);
  }
  ctx.closePath();
  ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, outerR * 0.68, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, outerR * 0.24, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

function drawStringStabs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ms: SampledMusicState,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  const u = h / 720;
  ctx.save();
  for (let i = 0; i < ms.stringNotes.length; i++) {
    const n = ms.stringNotes[i];
    if (n.age > 0.34) continue;
    const life = 1 - n.age / 0.34;
    const seed = n.pitch * 13.7 + Math.floor(ms.t * 4);
    const x0 = (0.05 + hash(seed) * 0.65) * w;
    const y0 = (0.1 + (1 - n.normPitch) * 0.76) * h;
    const len = (140 + n.velocity * 320) * u * easeOutCubic(1 - life * 0.55);
    const ang = -0.44 + (hash(seed + 1) - 0.5) * 0.16;

    const grad = ctx.createLinearGradient(x0, y0, x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    grad.addColorStop(0, 'rgba(220, 62, 42, 0)');
    grad.addColorStop(0.45, `rgba(255, 178, 98, ${(life * alpha * n.velocity * 0.85).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(196, 58, 46, 0)');
    ctx.strokeStyle = grad;
    ctx.lineWidth = (1.1 + life * 2.2) * u;
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
    ctx.stroke();
  }
  ctx.restore();
}

function drawArkBlueprintRibs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  alpha: number,
  warm = false
): void {
  if (alpha <= 0.01) return;
  const u = h / 720;
  const cx = w * 0.5;
  ctx.save();
  ctx.strokeStyle = warm ? C.marxAmber : C.dmitriCyan;
  ctx.setLineDash([7 * u, 6 * u]);
  ctx.globalAlpha = alpha * 0.32;
  ctx.lineWidth = 0.95 * u;
  ctx.beginPath();
  ctx.moveTo(cx, h * 0.08);
  ctx.lineTo(cx, h * 0.86);
  ctx.stroke();
  ctx.setLineDash([]);

  for (let k = 1; k <= 5; k++) {
    const hw = k * 58 * u + Math.sin(t * 0.4 + k * 0.4) * 4 * u;
    ctx.globalAlpha = alpha * (0.28 - k * 0.04);
    ctx.beginPath();
    ctx.moveTo(cx - hw, h * (0.19 + k * 0.028));
    ctx.quadraticCurveTo(cx - hw * 0.82, h * 0.62, cx, h * (0.76 - k * 0.015));
    ctx.quadraticCurveTo(cx + hw * 0.82, h * 0.62, cx + hw, h * (0.19 + k * 0.028));
    ctx.stroke();
  }
  ctx.restore();
}

function drawTheoremCrosshairShatter(
  ctx: CanvasRenderingContext2D,
  _w: number,
  h: number,
  t: number,
  trigger: number,
  cx: number,
  cy: number
): void {
  const dt = t - trigger;
  if (dt < 0 || dt > 2.6) return;
  const u = h / 720;
  const hitAt = 0.68;

  ctx.save();
  ctx.translate(cx, cy);
  if (dt < hitAt) {
    const lock = easeOutExpo(dt / hitAt);
    const r = lerp(92 * u, 36 * u, lock);
    ctx.strokeStyle = C.marxCrimson;
    ctx.globalAlpha = lock * 0.85;
    ctx.lineWidth = 1.45 * u;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-r - 18 * u, 0); ctx.lineTo(-r * 0.45, 0);
    ctx.moveTo(r * 0.45, 0); ctx.lineTo(r + 18 * u, 0);
    ctx.moveTo(0, -r - 18 * u); ctx.lineTo(0, -r * 0.45);
    ctx.moveTo(0, r * 0.45); ctx.lineTo(0, r + 18 * u);
    ctx.stroke();
  } else {
    const after = (dt - hitAt) / 1.9;
    const fade = Math.max(0, 1 - after);
    if (after < 0.25) {
      ctx.strokeStyle = C.dmitriIce;
      ctx.globalAlpha = (1 - after / 0.25) * 0.85;
      ctx.lineWidth = 2.2 * u;
      ctx.beginPath(); ctx.arc(0, 0, (24 + after * 320) * u, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.strokeStyle = C.marxAmber;
    ctx.globalAlpha = fade * fade * 0.72;
    ctx.lineWidth = 1.3 * u;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.15;
      const dist = (34 + easeOutCubic(after) * (100 + hash(i * 7) * 75)) * u;
      const px = Math.cos(a) * dist;
      const py = Math.sin(a) * dist;
      const len = (10 + hash(i * 11) * 10) * u;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(px + Math.cos(a + after * 2.6) * len, py + Math.sin(a + after * 2.6) * len);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawKingdomNodes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  trigger: number,
  duration = 2.8,
  expanded = false
): void {
  const dt = t - trigger;
  if (dt < 0 || dt > duration) return;
  const u = h / 720;
  const env = smoothstep(0, 0.35, dt) * (1 - smoothstep(duration - 0.7, duration, dt));
  const coords: Array<[number, number]> = expanded
    ? [
        [0.09, 0.56], [0.15, 0.38], [0.21, 0.66], [0.27, 0.48], [0.33, 0.72], [0.38, 0.32],
        [0.44, 0.62], [0.50, 0.26], [0.56, 0.68], [0.62, 0.36], [0.68, 0.58], [0.74, 0.42],
        [0.80, 0.64], [0.86, 0.48], [0.91, 0.35], [0.18, 0.25], [0.82, 0.26], [0.47, 0.76],
      ]
    : [
        [0.14, 0.56], [0.23, 0.64], [0.31, 0.44], [0.40, 0.62],
        [0.52, 0.38], [0.62, 0.64], [0.71, 0.46], [0.81, 0.58], [0.87, 0.42],
      ];

  ctx.save();
  for (let i = 0; i < coords.length; i++) {
    const p = clamp01((dt - i * 0.065) / 0.42);
    if (p <= 0) continue;
    const x = coords[i][0] * w;
    const y = coords[i][1] * h - (expanded ? dt * 6 * u : 0);
    const r = (8 + easeOutCubic(p) * 11) * u;
    const a = env * p;
    ctx.strokeStyle = i % 2 === 0 ? C.choirGold : C.dmitriCyan;
    ctx.globalAlpha = a * 0.62;
    ctx.lineWidth = 0.95 * u;
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = C.choirWhite;
    ctx.globalAlpha = a * 0.92;
    ctx.beginPath(); ctx.arc(x, y, 2.2 * u, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawMidiSeismograph(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  ms: SampledMusicState,
  barH: number
): void {
  const u = h / 720;
  const tracks = [
    { label: 'PIANO', v: ms.pianoEnergy, col: C.dmitriIce },
    { label: 'BASS', v: ms.bassEnergy, col: C.marxAmber },
    { label: 'CHOIR', v: ms.choirEnergy, col: C.dmitriCyan },
    { label: 'STRINGS', v: ms.stringsEnergy, col: ms.polarity < 0 ? C.marxCrimson : C.dmitriCyan },
    { label: 'DRUMS', v: Math.max(ms.kick, ms.snare * 0.9, ms.timpani), col: C.marxGold },
  ];
  const baseY = h - Math.max(barH * 0.5, 16 * u);
  const startX = w * 0.04;
  const slotW = (w * 0.46) / tracks.length;

  ctx.save();
  ctx.font = `400 ${Math.round(9.5 * u)}px ${FONT_MONO}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  for (let i = 0; i < tracks.length; i++) {
    const tr = tracks[i];
    const x = startX + i * slotW;
    ctx.fillStyle = 'rgba(218, 226, 236, 0.55)';
    ctx.fillText(tr.label, x, baseY);
    const bx = x + 46 * u;
    const mw = Math.max(20 * u, slotW - 58 * u);
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(bx, baseY - 1.1 * u, mw, 2.2 * u);
    ctx.fillStyle = tr.col;
    ctx.fillRect(bx, baseY - 1.4 * u, mw * clamp01(tr.v), 2.8 * u);
  }
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(218, 226, 236, 0.48)';
  ctx.fillText(`${formatTimecode(ms.t, true)} / 04:13.2 · ACT ${ms.act.roman}`, w * 0.96, baseY);
  ctx.restore();
}

/** Discreet chapter engraving watermark entering each act for 3.6s */
function drawActStamp(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  ms: SampledMusicState,
  barH: number
): void {
  if (ms.act.id === 'overture' || ms.act.id === 'outro' || ms.act.id === 'bridge') return;
  const since = t - ms.act.start;
  if (since < 0 || since > 3.8) return;
  const a = smoothstep(0, 0.4, since) * (1 - smoothstep(2.8, 3.8, since));
  const u = h / 720;
  const y = Math.max(barH + 24 * u, h * 0.085);
  const col =
    ms.act.speaker === 'marx' ? C.marxAmber : ms.act.speaker === 'dmitri' ? C.dmitriCyan : C.choirGold;

  ctx.save();
  ctx.globalAlpha = a * 0.82;
  ctx.fillStyle = col;
  ctx.fillRect(w * 0.048, y - 8 * u, 2.0 * u, 26 * u);
  ctx.font = `600 ${Math.round(10.5 * u)}px ${FONT_MONO}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(`ACT ${ms.act.roman} · ${ms.act.en.toUpperCase()}`, w * 0.048 + 10 * u, y - 8 * u);
  ctx.font = `700 ${Math.round(14.5 * u)}px ${FONT_ZH}`;
  ctx.fillStyle = 'rgba(245, 240, 232, 0.9)';
  ctx.fillText(ms.act.label, w * 0.048 + 10 * u, y + 6 * u);
  ctx.restore();
}

/** MASTER DETERMINISTIC CINEMA COMPOSITOR */
export function renderMVFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  images: SceneImageMap,
  options: RenderOptions
): SampledMusicState {
  const t = Math.max(0, Math.min(SONG_DURATION, timeSec));
  const animT = options.ambientTime !== undefined ? options.ambientTime : t;
  const ms = sampleMusicState(t);
  const u = h / 720;
  const isClean = options.subtitleMode === 'clean';
  const showZh = options.subtitleMode === 'bilingual';

  ctx.fillStyle = C.obsidian;
  ctx.fillRect(0, 0, w, h);

  // Determine particle mood for background & foreground depth passes
  const particleMode: 'intro' | 'marx' | 'dmitri' | 'choir' | 'duel' | 'outro' =
    t < 31.865
      ? 'intro'
      : t < 62.067
        ? 'marx'
        : t < 84.59
          ? 'choir'
          : t < 116.71
            ? 'dmitri'
            : t < 127.63
              ? 'choir'
              : t < 156.28
                ? 'marx'
                : t < 177.28
                  ? 'duel'
                  : t < 198.51
                    ? 'dmitri'
                    : t < 231.573
                      ? 'choir'
                      : 'outro';

  // Continuous virtual camera micro-motion & drum recoil
  const isFurious = t >= 127.63 && t < 156.28;
  const sb = ms.activeLine ? getLineStoryboard(ms.activeLine.id) : null;
  const camBiasX = (sb?.camX ?? 0) * easeOutCubic(ms.activeLineEnter) * w * 0.45;
  const camTilt = ((sb?.camTilt ?? 0) * Math.PI) / 180 * easeOutCubic(ms.activeLineEnter) * 0.45;
  const kickZoom = ms.kickRecoil * (isFurious ? 0.024 : t >= 198.5 ? 0.02 : 0.013);
  const shakeMag = isFurious
    ? (ms.kick * 4.4 + ms.snare * 3.4 + ms.stringStab * 2.6) * u
    : ms.timpani * 2.4 * u;
  const shakeX = shakeMag * Math.sin(t * 73.1);
  const shakeY = shakeMag * Math.cos(t * 61.7);

  // =========================================================================
  // LAYER 1: SCULPTED CHIAROSCURO OIL PAINTING PLATES (inside virtual camera)
  // =========================================================================
  ctx.save();
  ctx.translate(w * 0.5 + shakeX + camBiasX, h * 0.5 + shakeY);
  if (Math.abs(camTilt) > 0.0002) ctx.rotate(camTilt);
  ctx.translate(-w * 0.5, -h * 0.5);

  if (t < 31.865) {
    // OVERTURE + INTRO + 11.9s TIMPANI PRELUDE
    const introP = animT / 31.865;
    const bookReveal = smoothstep(20.1, 23.8, t);
    const dropZoom = smoothstep(31.15, 31.865, t) * 0.14;
    drawPlate(ctx, images.scene_01, w, h, {
      scale: 1.05 + introP * 0.09 + dropZoom,
      panX: lerp(0.014, -0.02, introP),
      panY: lerp(0.008, -0.008, introP),
      alpha: 1 - bookReveal * 0.86,
      tint: 'rgba(4, 6, 11, 0.22)',
    });

    if (bookReveal < 0.95) {
      const flk = 0.72 + 0.28 * Math.sin(animT * 5.7) * Math.cos(animT * 3.1) + ms.pianoEnergy * 0.35;
      const lx = w * (0.177 + lerp(0.014, -0.02, introP));
      const ly = h * 0.21;
      const lg = ctx.createRadialGradient(lx, ly, 0, lx, ly, w * 0.28);
      lg.addColorStop(0, `rgba(255, 198, 96, ${((1 - bookReveal) * 0.30 * flk).toFixed(4)})`);
      lg.addColorStop(0.36, `rgba(220, 128, 44, ${((1 - bookReveal) * 0.09 * flk).toFixed(4)})`);
      lg.addColorStop(1, 'rgba(220, 128, 44, 0)');
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
      drawPianoRipples(ctx, lx, ly, h * 0.56, ms, C.marxAmber, C.dmitriCyan, (1 - bookReveal) * 0.52);
    }

    // Blue mist sweeping across wet cobblestones on "Individualismus"
    const blueCreep = smoothstep(10.0, 20.5, t);
    if (blueCreep > 0.01) {
      const bg = ctx.createLinearGradient(w, 0, w * (1 - blueCreep * 1.18), 0);
      bg.addColorStop(0, `rgba(24, 96, 166, ${(blueCreep * 0.36).toFixed(4)})`);
      bg.addColorStop(1, 'rgba(18, 62, 112, 0)');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);
    }

    if (bookReveal > 0.002) {
      drawPlate(ctx, images.scene_02, w, h, {
        scale: lerp(1.13, 1.06, bookReveal) + dropZoom + ms.timpani * 0.02,
        alpha: bookReveal,
        tint: 'rgba(4, 9, 18, 0.34)',
      });
      drawPianoRipples(ctx, w * 0.45, h * 0.62, h * 0.48, ms, C.dmitriCyan, C.dmitriIce, bookReveal * 0.45);
    }

    // Opening timpani roll bloom at 5.45s & 21.70s & 27.14s
    const k21 = t >= 21.65 ? (1 - smoothstep(21.65, 22.3, t)) * 0.22 : 0;
    const k27 = t >= 27.08 ? (1 - smoothstep(27.08, 27.7, t)) * 0.20 : 0;
    if (k21 + k27 > 0.005) {
      ctx.fillStyle = `rgba(148, 222, 255, ${(k21 + k27).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
    drawFogLayers(ctx, w, h, animT, ms.polarity, 0.9);
  } else if (t < 62.067) {
    // VERSE 1 · MARX (DE)
    const bladeWipe = smoothstep(42.4, 43.1, t);
    const studyFade = smoothstep(47.85, 48.65, t);
    const dropFlash = 1 - smoothstep(31.865, 32.35, t);

    if (bladeWipe < 0.999) {
      const p = clamp01((t - 31.865) / 11.2);
      drawPlate(ctx, images.scene_02, w, h, {
        scale: 1.06 + p * 0.08 + kickZoom,
        panX: lerp(0.0, -0.022, p),
        tint: 'rgba(12, 7, 5, 0.34)',
      });
    }
    if (bladeWipe > 0.001 && studyFade < 0.999) {
      const p = clamp01((t - 42.5) / 5.8);
      drawDiagonalWipePlate(ctx, images.scene_10, w, h, bladeWipe, {
        scale: 1.04 + p * 0.06 + kickZoom,
        alpha: 1 - studyFade,
        tint: 'rgba(10, 6, 5, 0.32)',
      });
    }
    if (studyFade > 0.001) {
      const p = clamp01((t - 48.0) / 14.0);
      drawPlate(ctx, images.scene_03, w, h, {
        scale: 1.05 + p * 0.09 + kickZoom,
        panX: lerp(0.018, -0.022, p),
        alpha: studyFade,
        tint: 'rgba(14, 7, 4, 0.36)',
      });
      // Concrete-poetry double exposure of isolated trees during Line 9 ("ein Wald ist nichts als Bäume")
      if (t >= 50.6 && t <= 53.6) {
        const ta = smoothstep(50.6, 51.1, t) * (1 - smoothstep(52.9, 53.6, t));
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        drawPlate(ctx, images.scene_06, w, h, { scale: 1.06, alpha: ta * 0.42 });
        ctx.restore();
      }
      // Study lamp flicker
      const lf = 0.78 + 0.22 * Math.sin(t * 9.2) + ms.bassEnergy * 0.3;
      const lg = ctx.createRadialGradient(w * 0.16, h * 0.72, 0, w * 0.16, h * 0.72, w * 0.25);
      lg.addColorStop(0, `rgba(255, 178, 76, ${(studyFade * 0.24 * lf).toFixed(4)})`);
      lg.addColorStop(1, 'rgba(255, 140, 42, 0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = lg; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
    drawFogLayers(ctx, w, h, t, ms.polarity, 0.52);
    if (dropFlash > 0.01) {
      ctx.fillStyle = `rgba(255, 206, 134, ${(dropFlash * 0.28).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (t < 84.59) {
    // CHORUS 1 ×2 (EN)
    const p = clamp01((t - 62.067) / 22.52);
    const second = t >= 73.72;
    drawPlate(ctx, images.scene_04, w, h, {
      scale: lerp(1.14, 1.04, p) + (second ? 0.04 : 0) + kickZoom,
      panX: lerp(-0.024, 0.024, p),
      panY: lerp(0.012, -0.012, p),
      tint: 'rgba(3, 10, 22, 0.32)',
    });
    drawAuroraRibbons(ctx, w, h, t, ms, second ? 0.96 : 0.76, second ? 0.34 : 0);
    if (options.overlayDensity === 'full' || second) {
      drawArmillarySphere(ctx, w * 0.5, h * 0.44, (second ? 178 : 154) * u, t, ms, smoothstep(62.07, 63.0, t) * 0.78, second);
    }
    drawTheoremCrosshairShatter(ctx, w, h, t, 68.18, w * 0.34, h * 0.48);
    drawTheoremCrosshairShatter(ctx, w, h, t, 79.08, w * 0.34, h * 0.48);
    drawKingdomNodes(ctx, w, h, t, 70.9, 2.75);
    drawKingdomNodes(ctx, w, h, t, 81.78, 2.75);
    drawFogLayers(ctx, w, h, t, 0.65, 0.45);
    const fl = Math.max(1 - smoothstep(62.067, 62.65, t), t >= 73.47 ? (1 - smoothstep(73.47, 74.1, t)) * 0.75 : 0);
    if (fl > 0.01) {
      ctx.fillStyle = `rgba(176, 232, 255, ${(fl * 0.30).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (t < 116.71) {
    // VERSE 2 · DMITRI (RU)
    const iris = smoothstep(84.55, 85.4, t);
    if (iris < 0.999) drawPlate(ctx, images.scene_04, w, h, { scale: 1.05 });

    const treesIn = smoothstep(89.2, 89.8, t) * (1 - smoothstep(92.0, 92.6, t));
    const caliperIn = smoothstep(105.5, 106.2, t) * (1 - smoothstep(112.7, 113.5, t));
    const arkIn = smoothstep(113.1, 114.1, t);
    const pIce = clamp01((t - 84.59) / 21.0);

    drawCompassIrisPlate(ctx, images.scene_05, w, h, iris, {
      scale: 1.05 + pIce * 0.07,
      panX: lerp(-0.016, 0.018, pIce),
      tint: 'rgba(3, 14, 28, 0.34)',
    }, w * 0.5, h * 0.46);

    if (treesIn > 0.002) {
      drawPlate(ctx, images.scene_06, w, h, {
        scale: 1.06,
        alpha: treesIn,
        tint: 'rgba(3, 12, 24, 0.24)',
      });
    }
    if (caliperIn > 0.002) {
      const pc = clamp01((t - 105.5) / 8.0);
      drawPlate(ctx, images.scene_10, w, h, {
        scale: 1.25 + pc * 0.05,
        panX: lerp(-0.10, -0.14, pc),
        alpha: caliperIn,
        tint: 'rgba(4, 18, 36, 0.42)',
      });
    }
    if (arkIn > 0.002) {
      drawPlate(ctx, images.scene_08, w, h, {
        scale: lerp(1.12, 1.05, arkIn) + kickZoom * 0.5,
        alpha: arkIn,
        tint: 'rgba(3, 12, 26, 0.28)',
      });
      drawArkBlueprintRibs(ctx, w, h, t, arkIn * 0.9);
    }

    const formula =
      t < 89.5 ? 'AXIOM I · ∀x ∈ M : x ≠ ∅'
      : t < 95.0 ? 'AXIOM II · Σ(xᵢ) ≠ X'
      : t < 105.7 ? 'AXIOM III · ¬(F → R)'
      : t < 113.0 ? 'DIAGNOSIS ≡ SENTENCE'
      : 'NAVAL SPEC · ARK 01';
    drawEuclideanBlueprint(ctx, w, h, t, ms, iris * (1 - arkIn * 0.7) * (1 - treesIn * 0.8), formula, options.overlayDensity);
    drawFogLayers(ctx, w, h, t, 0.95, 0.4);
  } else if (t < 127.63) {
    // CHORUS 2 (EN · warming into rage)
    const p = clamp01((t - 116.71) / 10.92);
    const heat = smoothstep(123.5, 127.63, t);
    drawPlate(ctx, images.scene_04, w, h, {
      scale: lerp(1.05, 1.16, p) + kickZoom,
      panX: lerp(0.02, -0.02, p),
      tint: `rgba(${Math.round(lerp(4, 48, heat))}, ${Math.round(lerp(11, 10, heat))}, ${Math.round(lerp(24, 6, heat))}, ${(0.32 + heat * 0.14).toFixed(3)})`,
    });
    drawAuroraRibbons(ctx, w, h, t, ms, 0.85, heat * 0.8);
    drawArmillarySphere(ctx, w * 0.5, h * 0.44, 158 * u, t, ms, 0.78, false);
    drawTheoremCrosshairShatter(ctx, w, h, t, 122.72, w * 0.34, h * 0.48);
    drawKingdomNodes(ctx, w, h, t, 125.45, 2.15);
    if (heat > 0.01) {
      const hg = ctx.createLinearGradient(0, h, 0, h * 0.45);
      hg.addColorStop(0, `rgba(196, 52, 34, ${(heat * 0.42).toFixed(3)})`);
      hg.addColorStop(1, 'rgba(196, 52, 34, 0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (t < 156.28) {
    // VERSE 3 · FURIOUS MARX (DE)
    const west = smoothstep(138.2, 138.75, t);
    const atlas = smoothstep(143.95, 144.22, t);

    if (west < 0.999) {
      const p = clamp01((t - 127.63) / 10.8);
      drawPlate(ctx, images.scene_10, w, h, {
        scale: 1.24 + p * 0.09 + kickZoom,
        panX: lerp(0.11, 0.145, p),
        tint: 'rgba(42, 10, 5, 0.42)',
      });
      // Pulsing cracked crimson wax ring on kick
      ctx.save();
      ctx.strokeStyle = C.marxCrimson;
      ctx.globalAlpha = (0.3 + ms.kick * 0.5) * (1 - west);
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath(); ctx.arc(w * 0.42, h * 0.65, 58 * u * (1 + ms.kick * 0.35), 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }
    if (west > 0.001 && atlas < 0.999) {
      const p = clamp01((t - 138.2) / 5.9);
      drawDiagonalWipePlate(ctx, images.scene_08, w, h, west, {
        scale: 1.07 + p * 0.08 + kickZoom,
        alpha: 1 - atlas,
        tint: 'rgba(92, 26, 10, 0.46)',
      }, 'rgba(255, 168, 76, 0.92)');
      drawArkBlueprintRibs(ctx, w, h, t, west * (1 - atlas) * 0.7, true);
    }
    if (atlas > 0.001) {
      const p = clamp01((t - 144.06) / 12.22);
      drawPlate(ctx, images.scene_07, w, h, {
        scale: 1.06 + p * 0.10 + kickZoom,
        panX: lerp(-0.015, 0.016, p),
        panY: lerp(0.02, -0.016, p),
        alpha: atlas,
        tint: `rgba(56, 12, 5, ${(0.28 + ms.kick * 0.12).toFixed(3)})`,
      });
      if (options.overlayDensity === 'full') {
        drawIronGear(ctx, w * 0.12, h * 0.46, 152 * u, 16, t * 0.25 + ms.kick * 0.06, atlas * 0.55);
        drawIronGear(ctx, w * 0.25, h * 0.27, 94 * u, 12, -t * 0.34, atlas * 0.42);
      }
    }
    drawStringStabs(ctx, w, h, ms, 0.92);
    drawFogLayers(ctx, w, h, t, -0.98, 0.58);

    const flash = t >= 144.0 ? 1 - smoothstep(144.0, 144.42, t) : 1 - smoothstep(127.63, 128.05, t);
    if (flash > 0.01) {
      ctx.fillStyle = `rgba(255, 118, 48, ${(flash * 0.34).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (t < 177.28) {
    // BRIDGE DUEL: dynamic oscillating diagonal split-screen (64% / 36% -> 50% / 50% lock!)
    const bp = clamp01((t - 156.28) / 21.0);
    const bias = ms.bridgeSpeakerBias;
    const lockVert = smoothstep(175.45, 176.0, t);
    const centerFrac = 0.5 - bias * 0.135;
    const tilt = w * 0.072 * (1 - lockVert) * (bias < 0 ? 1 : -1);
    const xTop = w * centerFrac + tilt;
    const xBot = w * centerFrac - tilt;

    // LEFT: Marx (Foundry Atlas in molten crimson-amber)
    ctx.save();
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(xTop, 0); ctx.lineTo(xBot, h); ctx.lineTo(0, h); ctx.closePath(); ctx.clip();
    drawPlate(ctx, images.scene_07, w, h, {
      scale: 1.10 + bp * 0.05 + (bias < 0 ? ms.timpani * 0.03 : 0),
      panX: -0.14 + bp * 0.03,
      tint: `rgba(42, 10, 5, ${(bias <= 0 ? 0.34 : 0.62).toFixed(3)})`,
    });
    ctx.restore();

    // RIGHT: Dmitri (Frozen St. Petersburg Neva)
    ctx.save();
    ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(w, 0); ctx.lineTo(w, h); ctx.lineTo(xBot, h); ctx.closePath(); ctx.clip();
    drawPlate(ctx, images.scene_05, w, h, {
      scale: 1.10 + bp * 0.05 + (bias > 0 ? ms.timpani * 0.03 : 0),
      panX: 0.11 - bp * 0.03,
      tint: `rgba(3, 15, 32, ${(bias >= 0 ? 0.30 : 0.62).toFixed(3)})`,
    });
    ctx.restore();

    // Forged steel diagonal dividing blade with silky feathered zero-alpha optical glow
    const mx = (xTop + xBot) * 0.5;
    const my = h * 0.5;
    ctx.save();
    const glowHalf = (54 + ms.timpani * 34 + lockVert * 58) * u;
    const dx = xBot - xTop;
    const dy = h;
    const len = Math.hypot(dx, dy) || 1;
    const nx = dy / len;
    const ny = -dx / len;
    const bgGlow = ctx.createLinearGradient(mx - nx * glowHalf, my - ny * glowHalf, mx + nx * glowHalf, my + ny * glowHalf);
    bgGlow.addColorStop(0, 'rgba(230, 140, 60, 0)');
    bgGlow.addColorStop(0.28, `rgba(230, 140, 60, ${(0.12 + lockVert * 0.06).toFixed(3)})`);
    bgGlow.addColorStop(0.5, `rgba(248, 252, 255, ${(0.34 + lockVert * 0.22).toFixed(3)})`);
    bgGlow.addColorStop(0.72, `rgba(104, 198, 245, ${(0.14 + lockVert * 0.06).toFixed(3)})`);
    bgGlow.addColorStop(1, 'rgba(104, 198, 245, 0)');
    ctx.strokeStyle = bgGlow;
    ctx.lineWidth = glowHalf * 2;
    ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(xBot, h); ctx.stroke();

    ctx.strokeStyle = '#f8fbff';
    ctx.lineWidth = (2.0 + ms.timpani * 1.8) * u;
    ctx.beginPath(); ctx.moveTo(xTop, 0); ctx.lineTo(xBot, h); ctx.stroke();

    if (ms.timpani > 0.08) {
      ctx.strokeStyle = bias < -0.1 ? C.marxAmber : bias > 0.1 ? C.dmitriCyan : C.choirWhite;
      ctx.globalAlpha = clamp01(ms.timpani * 0.65);
      ctx.lineWidth = 1.4 * u;
      ctx.beginPath(); ctx.arc(mx, my, (24 + (1 - ms.timpani) * 165) * u, 0, Math.PI * 2); ctx.stroke();
    }

    if (lockVert < 0.7) {
      ctx.fillStyle = '#06080c';
      ctx.strokeStyle = '#f8fbff';
      ctx.globalAlpha = 1 - lockVert;
      ctx.lineWidth = 1.4 * u;
      const ds = 11 * u;
      ctx.beginPath();
      ctx.moveTo(mx, my - ds); ctx.lineTo(mx + ds, my); ctx.lineTo(mx, my + ds); ctx.lineTo(mx - ds, my);
      ctx.closePath(); ctx.fill(); ctx.stroke();
    }
    ctx.restore();

    if (t >= 175.6) {
      const eq = smoothstep(175.6, 177.2, t);
      ctx.fillStyle = `rgba(225, 245, 255, ${(Math.sin(eq * Math.PI) * 0.34).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else if (t < 198.51) {
    // VERSE 4 · DMITRI (Whisper -> Rising Flood -> Eastward Great Wall -> 3-Card Climax)
    const hushedDark = 1 - smoothstep(177.3, 182.8, t);
    const wallMix = smoothstep(189.8, 191.4, t);
    const pArk = clamp01((t - 177.28) / 14.0);

    if (wallMix < 0.999) {
      drawPlate(ctx, images.scene_08, w, h, {
        scale: lerp(1.04, 1.15, pArk) + kickZoom * 0.4,
        panY: lerp(0.015, -0.02, pArk),
        alpha: 1 - wallMix,
        tint: `rgba(3, 10, 20, ${(0.34 + hushedDark * 0.38).toFixed(3)})`,
      });
      drawArkBlueprintRibs(ctx, w, h, t, (1 - wallMix) * (1 - hushedDark * 0.75) * 0.78);

      if (t >= 187.5 && t <= 190.6) {
        const fa = smoothstep(187.5, 188.3, t) * (1 - smoothstep(189.6, 190.6, t));
        const fg = ctx.createRadialGradient(w * 0.08, h * 0.65, 0, w * 0.08, h * 0.65, w * 0.45);
        fg.addColorStop(0, `rgba(218, 76, 36, ${(fa * 0.45).toFixed(3)})`);
        fg.addColorStop(1, 'rgba(218, 76, 36, 0)');
        ctx.fillStyle = fg; ctx.fillRect(0, 0, w, h);
      }
    }
    if (wallMix > 0.001) {
      const pw = clamp01((t - 189.8) / 8.8);
      drawPlate(ctx, images.scene_09, w, h, {
        scale: lerp(1.09, 1.03, pw),
        panX: lerp(-0.025, 0.022, pw),
        alpha: wallMix,
        tint: 'rgba(4, 11, 22, 0.28)',
      });
      // Luminous maritime rhumb arcs heading east to the Great Wall
      ctx.save();
      ctx.strokeStyle = C.dmitriCyan;
      ctx.setLineDash([7 * u, 6 * u]);
      ctx.lineDashOffset = -t * 42 * u;
      for (let k = 0; k < 3; k++) {
        ctx.globalAlpha = wallMix * (0.48 - k * 0.12);
        ctx.lineWidth = (1.3 - k * 0.25) * u;
        ctx.beginPath();
        ctx.moveTo(w * 0.02, h * (0.56 + k * 0.06));
        ctx.quadraticCurveTo(w * 0.42, h * (0.37 + k * 0.03), w * 0.90, h * (0.37 + k * 0.02));
        ctx.stroke();
      }
      ctx.setLineDash([]);
      ctx.font = `400 ${Math.round(11 * u)}px ${FONT_MONO}`;
      ctx.fillStyle = C.dmitriIce;
      ctx.globalAlpha = wallMix * 0.68;
      ctx.textAlign = 'right';
      ctx.fillText('COURSE 090° E → ВЕЛИКАЯ СТЕНА', w * 0.94, h * 0.13);
      ctx.restore();
    }
    // Gathering white-cyan convergence right before 198.51s explosion
    if (t >= 196.0) {
      const sp = smoothstep(196.0, 198.48, t);
      const g = ctx.createRadialGradient(w * 0.5, h * 0.48, 0, w * 0.5, h * 0.48, w * 0.48 * (1.2 - sp * 0.3));
      g.addColorStop(0, `rgba(182, 232, 255, ${(sp * 0.36).toFixed(3)})`);
      g.addColorStop(1, 'rgba(4, 10, 20, 0)');
      ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.fillStyle = g; ctx.fillRect(0, 0, w, h); ctx.restore();
    }
    drawFogLayers(ctx, w, h, t, 0.82, 0.48);
  } else if (t < 231.573) {
    // FINAL CHORUS (198.51 -> 231.573s)
    const fp = clamp01((t - 198.51) / 33.06);
    const halfTime = t >= 210.03;
    const arkEcho = smoothstep(209.8, 211.0, t) * (1 - smoothstep(215.2, 216.6, t));

    drawPlate(ctx, images.scene_04, w, h, {
      scale: lerp(1.15, 1.03, fp) + kickZoom,
      panX: Math.sin(fp * Math.PI) * -0.022,
      panY: lerp(0.014, -0.012, fp),
      tint: 'rgba(3, 9, 20, 0.30)',
    });
    if (arkEcho > 0.002) {
      drawPlate(ctx, images.scene_08, w, h, { scale: 1.06 + kickZoom * 0.6, alpha: arkEcho * 0.72, tint: 'rgba(3, 12, 24, 0.25)' });
    }
    if (t >= 204.4 && t <= 209.6) {
      const ma = smoothstep(204.4, 205.8, t) * (1 - smoothstep(208.0, 209.6, t));
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      drawPlate(ctx, images.scene_07, w, h, { scale: 1.08, alpha: ma * 0.22 });
      ctx.restore();
    }
    drawAuroraRibbons(ctx, w, h, t, ms, 1.0, halfTime ? 0.60 : 0.36);
    drawArmillarySphere(ctx, w * 0.5, h * 0.46, (halfTime ? 210 : 170) * u, t, ms, 0.82, true);
    drawTheoremCrosshairShatter(ctx, w, h, t, 204.58, w * 0.34, h * 0.48);
    drawTheoremCrosshairShatter(ctx, w, h, t, 220.88, w * 0.5, h * 0.46);
    drawKingdomNodes(ctx, w, h, t, 207.25, 2.8);
    drawKingdomNodes(ctx, w, h, t, 226.35, 5.2, true);
    drawFogLayers(ctx, w, h, t, 0.25, 0.42);

    const boom = Math.max(
      1 - smoothstep(198.51, 199.3, t),
      t >= 209.84 ? (1 - smoothstep(209.84, 210.7, t)) * 0.88 : 0,
      ms.crash * 0.28
    );
    if (boom > 0.01) {
      ctx.fillStyle = `rgba(222, 242, 255, ${(clamp01(boom) * 0.36).toFixed(3)})`;
      ctx.fillRect(0, 0, w, h);
    }
  } else {
    // OUTRO: Ship foghorn fading over dawn ocean & distant Great Wall
    const op = clamp01((t - 231.573) / (SONG_DURATION - 231.573));
    const wallIn = smoothstep(231.573, 234.8, t);
    const lampGhost = smoothstep(243.5, 247.2, t) * (1 - smoothstep(250.5, 252.8, t));

    if (wallIn < 0.999) drawPlate(ctx, images.scene_04, w, h, { scale: 1.03, alpha: 1 - wallIn });
    drawPlate(ctx, images.scene_09, w, h, {
      scale: lerp(1.09, 1.01, op),
      panX: lerp(0.016, -0.012, op),
      alpha: wallIn,
      tint: 'rgba(3, 9, 18, 0.30)',
    });
    if (lampGhost > 0.002) {
      ctx.save(); ctx.globalCompositeOperation = 'screen';
      drawPlate(ctx, images.scene_01, w, h, { scale: 1.04, alpha: lampGhost * 0.24 });
      ctx.restore();
    }

    // Foghorn pressure waves rippling gently across the ocean horizon
    const hx = w * 0.40, hy = h * 0.44;
    ctx.save();
    for (let k = 0; k < 4; k++) {
      const cyc = ((t - 231.6) * 0.20 + k * 0.25) % 1;
      const rx = cyc * w * 0.72;
      ctx.strokeStyle = k % 2 === 0 ? C.choirGold : C.dmitriCyan;
      ctx.globalAlpha = clamp01(Math.sin(cyc * Math.PI) * (1 - op * 0.7) * 0.28);
      ctx.lineWidth = 1.15 * u;
      ctx.beginPath(); ctx.ellipse(hx, hy, rx, rx * 0.25, 0, 0, Math.PI * 2); ctx.stroke();
    }
    ctx.restore();
    drawPianoRipples(ctx, hx, hy, h * 0.48, ms, C.choirGold, C.dmitriCyan, (1 - op) * 0.4);
    drawFogLayers(ctx, w, h, t, 0.55, 0.68 * (1 - op * 0.5));
  }

  // Midground particle pass (behind hero text)
  drawParticles(ctx, w, h, animT, ms, particleMode, options.overlayDensity, false);
  ctx.restore(); // end virtual camera

  // =========================================================================
  // LAYER 2: GIANT DEPTH WATERMARK ECHO TYPOGRAPHY (2.5D parallax sandwich)
  // =========================================================================
  if (!isClean && options.overlayDensity === 'full') {
    drawDepthWatermark(ctx, w, h, ms, u);
  }

  // =========================================================================
  // LAYER 3: CINEMATIC VIGNETTE
  // =========================================================================
  const vig = ctx.createRadialGradient(w * 0.5, h * 0.49, w * 0.22, w * 0.5, h * 0.5, w * 0.72);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.72, 'rgba(3,5,10,0.38)');
  vig.addColorStop(1, 'rgba(2,3,7,0.82)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Breathing letterbox aperture height
  const barH =
    options.aspectMode === '2.39:1'
      ? Math.max(0, (h - w / 2.39) * 0.5)
      : t < 8.6
        ? lerp(h * 0.095, h * 0.036, smoothstep(0.6, 8.2, t))
        : t > 236
          ? lerp(h * 0.036, h * 0.095, smoothstep(236, 250, t))
          : h * 0.036;

  // =========================================================================
  // LAYER 4: HERO FULL-STAGE KINETIC TYPOGRAPHY + OVERTURE / OUTRO TITLES
  // =========================================================================
  // Overture in-frame engraved title card (0.35 -> 8.7s, synchronized to 4.77–5.42s timpani roll!)
  if (t < 8.9 && !options.suppressIntroTitle) {
    const ta = smoothstep(0.35, 1.9, t) * (1 - smoothstep(6.7, 8.6, t));
    if (ta > 0.005) {
      const cy = h * 0.48;
      const rollPulse = 1 + ms.timpani * 0.022;
      ctx.save();
      const tg = ctx.createRadialGradient(w * 0.5, cy, 0, w * 0.5, cy, w * 0.38);
      tg.addColorStop(0, `rgba(3, 5, 10, ${(ta * 0.64).toFixed(3)})`);
      tg.addColorStop(1, 'rgba(3, 5, 10, 0)');
      ctx.fillStyle = tg; ctx.fillRect(0, 0, w, h);

      ctx.font = `400 ${Math.round(11.5 * u)}px ${FONT_MONO}`;
      ctx.fillStyle = C.dmitriCyan;
      ctx.globalAlpha = ta * 0.8;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LONDON · ST. PETERSBURG · DE / RU / EN', w * 0.5, cy - 72 * u);

      ctx.save();
      ctx.translate(w * 0.5, cy - 6 * u);
      ctx.scale(rollPulse, rollPulse);
      const chars = SONG_TITLE_ZH.split('');
      const charSz = Math.round(86 * u);
      const spread = lerp(38 * u, 56 * u, clamp01(t / 8.6));
      ctx.font = `700 ${charSz}px ${FONT_ZH}`;
      const spanW = (chars.length - 1) * (charSz * 0.92 + spread);
      const sx = -spanW * 0.5;
      for (let i = 0; i < chars.length; i++) {
        const cx = sx + i * (charSz * 0.92 + spread);
        ctx.fillStyle = 'rgba(3, 4, 8, 0.88)';
        ctx.globalAlpha = ta * 0.9;
        ctx.fillText(chars[i], cx + 2 * u, 3 * u);
        ctx.fillStyle = '#f6f0e5';
        ctx.globalAlpha = ta;
        ctx.fillText(chars[i], cx, 0);
      }
      ctx.restore();

      const rw = easeOutExpo(clamp01((t - 0.5) / 2.4)) * w * 0.32;
      const rg = ctx.createLinearGradient(w * 0.5 - rw, 0, w * 0.5 + rw, 0);
      rg.addColorStop(0, 'rgba(230, 165, 75, 0)');
      rg.addColorStop(0.26, C.marxAmber);
      rg.addColorStop(0.5, '#f6f9fd');
      rg.addColorStop(0.74, C.dmitriCyan);
      rg.addColorStop(1, 'rgba(122, 211, 247, 0)');
      ctx.strokeStyle = rg;
      ctx.globalAlpha = ta * 0.88;
      ctx.lineWidth = 1.2 * u;
      ctx.beginPath(); ctx.moveTo(w * 0.5 - rw, cy + 48 * u); ctx.lineTo(w * 0.5 + rw, cy + 48 * u); ctx.stroke();

      ctx.font = `400 ${Math.round(18 * u)}px ${FONT_SERIF}`;
      ctx.fillStyle = '#dce6f0';
      ctx.globalAlpha = ta * 0.9;
      ctx.fillText(SONG_TITLE_EN.split('').join(' '), w * 0.5, cy + 76 * u);
      ctx.restore();
    }
  }

  // Main 70-line full-stage kinetic typography engine
  if (!isClean) {
    renderKineticStage(ctx, w, h, t, ms, {
      showZh,
      letterboxH: barH,
      prismImage: images.scene_05,
    });
    drawActStamp(ctx, w, h, t, ms, barH);
  }

  // Outro faint trilingual ghosts + closing colophon (233.5 -> 252.2s)
  if (t >= 233.5) {
    const ghostA = smoothstep(233.5, 235.5, t) * (1 - smoothstep(240.0, 242.5, t));
    if (ghostA > 0.01 && !isClean) {
      ctx.save();
      ctx.font = `italic 400 ${Math.round(28 * u)}px ${FONT_SERIF}`;
      ctx.textAlign = 'center';
      ctx.fillStyle = C.marxAmber; ctx.globalAlpha = ghostA * 0.28;
      ctx.fillText('Gespenst', w * 0.22, h * 0.34 - (t - 233.5) * 3 * u);
      ctx.fillStyle = C.dmitriCyan; ctx.globalAlpha = ghostA * 0.28;
      ctx.fillText('Ковчег', w * 0.78, h * 0.38 - (t - 233.5) * 2.5 * u);
      ctx.fillStyle = C.choirGold; ctx.globalAlpha = ghostA * 0.25;
      ctx.fillText('Proof', w * 0.50, h * 0.27 - (t - 233.5) * 2 * u);
      ctx.restore();
    }

    const ca = smoothstep(235.0, 237.8, t) * (1 - smoothstep(249.6, 252.2, t));
    if (ca > 0.005) {
      const cy = h * 0.49;
      ctx.save();
      const cg = ctx.createRadialGradient(w * 0.5, cy, 0, w * 0.5, cy, w * 0.38);
      cg.addColorStop(0, `rgba(3, 6, 12, ${(ca * 0.58).toFixed(3)})`);
      cg.addColorStop(1, 'rgba(3, 6, 12, 0)');
      ctx.fillStyle = cg; ctx.fillRect(0, 0, w, h);

      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.font = `italic 400 ${Math.round(23 * u)}px ${FONT_SERIF}`;
      ctx.fillStyle = '#cde1f2';
      ctx.globalAlpha = ca * 0.88;
      ctx.fillText(`„${SONG_SUBTITLE_DE}.“`, w * 0.5, cy - 66 * u);

      ctx.font = `700 ${Math.round(62 * u)}px ${FONT_ZH}`;
      ctx.fillStyle = '#f6f1e7';
      ctx.globalAlpha = ca;
      ctx.fillText('铸   魂   者', w * 0.5, cy - 4 * u);

      const rw = 120 * u * ca;
      const rg = ctx.createLinearGradient(w * 0.5 - rw, 0, w * 0.5 + rw, 0);
      rg.addColorStop(0, C.marxAmber); rg.addColorStop(0.5, '#f6f9fd'); rg.addColorStop(1, C.dmitriCyan);
      ctx.strokeStyle = rg; ctx.globalAlpha = ca * 0.65; ctx.lineWidth = 1.0 * u;
      ctx.beginPath(); ctx.moveTo(w * 0.5 - rw, cy + 38 * u); ctx.lineTo(w * 0.5 + rw, cy + 38 * u); ctx.stroke();

      ctx.font = `400 ${Math.round(14 * u)}px ${FONT_MONO}`;
      ctx.fillStyle = C.choirGold;
      ctx.globalAlpha = ca * 0.88;
      ctx.fillText('THE SOULFORGER  ·  Q. E. D.', w * 0.5, cy + 64 * u);
      ctx.restore();
    }
  }

  // =========================================================================
  // LAYER 5: FOREGROUND DEPTH-OF-FIELD BOKEH PARTICLES (IN FRONT OF TEXT!)
  // =========================================================================
  if (options.overlayDensity === 'full') {
    drawParticles(ctx, w, h, animT, ms, particleMode, options.overlayDensity, true);
  }

  // =========================================================================
  // LAYER 6: 35MM MEZZOTINT FILM GRAIN, LETTERBOX APERTURE & FADES
  // =========================================================================
  if (options.filmGrain) {
    const tile = getGrainTile();
    if (tile) {
      const f24 = Math.floor(animT * 24);
      const ox = Math.floor(hash(f24 * 3.1) * 256);
      const oy = Math.floor(hash(f24 * 7.7) * 256);
      const pat = ctx.createPattern(tile, 'repeat');
      if (pat) {
        ctx.save();
        ctx.globalCompositeOperation = 'overlay';
        ctx.globalAlpha = 0.36;
        ctx.translate(-ox, -oy);
        ctx.fillStyle = pat;
        ctx.fillRect(ox, oy, w, h);
        ctx.restore();
      }
    }
  }

  if (barH > 1) {
    ctx.fillStyle = '#030407';
    ctx.fillRect(0, 0, w, barH);
    ctx.fillRect(0, h - barH, w, barH);
    ctx.fillStyle =
      ms.polarity < -0.2
        ? 'rgba(230, 165, 75, 0.18)'
        : ms.polarity > 0.2
          ? 'rgba(122, 211, 247, 0.18)'
          : 'rgba(232, 238, 245, 0.14)';
    ctx.fillRect(0, barH, w, Math.max(1, 0.75 * u));
    ctx.fillRect(0, h - barH, w, Math.max(1, 0.75 * u));
  }

  if (options.showMidiHud) {
    drawMidiSeismograph(ctx, w, h, ms, barH);
  }

  if (t > 0 && t < 0.5) {
    ctx.fillStyle = `rgba(2, 3, 6, ${(1 - smoothstep(0, 0.5, t)).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  } else if (t > 251.4) {
    ctx.fillStyle = `rgba(2, 3, 6, ${smoothstep(251.4, 253.05, t).toFixed(3)})`;
    ctx.fillRect(0, 0, w, h);
  }

  return ms;
}

export function getLyricSnippetAt(t: number): { text: string; zh: string } | null {
  for (let i = 0; i < LYRIC_LINES.length; i++) {
    const ln = LYRIC_LINES[i];
    if (t >= ln.start - 0.2 && t <= ln.end + 0.8) {
      return { text: ln.text, zh: ln.zh };
    }
  }
  return null;
}
