import type {
  ChartData,
  ChartNote,
  FlickDir,
  GuideRibbon,
  SlideNote,
  SlidePoint,
} from '../data/chartsData';
import type { BgKey, Faction } from '../data/songMeta';
import { SONG_META } from '../data/songMeta';
import type { GameSettings, HitFxStyleId, NoteSkinId } from '../state/settings';
import { formatKeyCode } from '../state/settings';
import type { JudgeType } from './types';

export interface LaneFlash {
  alpha: number;
  color: string;
}

export interface HitEffect {
  lane: number; // center 0..12
  width: number;
  born: number;
  dur: number;
  color: string;
  kind: 'tap' | 'trace' | 'crit' | 'flick' | 'critFlick' | 'tick' | 'miss';
  dir?: FlickDir;
  faction: Faction;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  shape: 'spark' | 'diamond' | 'star' | 'dot';
  rot: number;
  vrot: number;
}

export interface AmbientMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  r: number;
  phase: number;
  side: 'left' | 'right';
}

export interface SlashEffect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  color: string;
  born: number;
  dur: number;
}

export interface ErrorTick {
  ms: number; // -135..+135
  born: number;
  judge: JudgeType;
}

export interface VirtualFinger {
  id: string;
  lane: number;
  alpha: number;
  holding: boolean;
  critical: boolean;
  faction: Faction;
}

export interface JudgeBanner {
  judge: JudgeType;
  fastLate: 'FAST' | 'LATE' | null;
  critical: boolean;
  ms: number;
  born: number;
}

export interface NoteRuntime {
  judged: boolean;
  missed: boolean;
  headJudged: boolean;
  holding: boolean;
  everHeld: boolean;
  missedHoldTime: number;
  ticksJudged: boolean[];
  tailJudged: boolean;
  broken: boolean;
}

export interface LayoutMetrics {
  w: number;
  h: number;
  cx: number;
  yTop: number;
  yJudge: number;
  yBottom: number;
  halfTop: number;
  halfJudge: number;
  halfBottom: number;
  isPortrait: boolean;
  isCompact: boolean;
}

export interface RenderState {
  now: number;
  songTime: number;
  chart: ChartData;
  runtime: Map<number, NoteRuntime>;
  settings: GameSettings;
  autoPlay: boolean;
  faction: Faction;
  bgKey: BgKey;
  bgImages: Partial<Record<BgKey, HTMLImageElement>>;
  bgOpacities: Record<BgKey, number>;
  drumPulse: number;
  combo: number;
  maxCombo: number;
  apAlive: boolean;
  fcAlive: boolean;
  banner: JudgeBanner | null;
  recentErrors: ErrorTick[];
  activeKeys: boolean[];
  activeLanes: { lane: number; color: string; id: string }[];
  mouseLane: number;
  mouseDown: boolean;
  mouseActive: boolean;
  mouseTrail: { lane: number; t: number }[];
  laneFlashes: LaneFlash[];
  hitEffects: HitEffect[];
  particles: Particle[];
  slashes: SlashEffect[];
  ambientMotes: AmbientMote[];
  virtualFingers: VirtualFinger[];
  balanceTilt: number;
  barEnergyNow: { p: number; b: number; c: number; s: number; d: number };
  inMultiFingerSpan: { active: boolean; maxF: number };
}

export function computeLayout(
  w: number,
  h: number,
  isMobileChart: boolean,
  laneWidthScale = 1.0,
  judgeLineOffsetPct = 0
): LayoutMetrics {
  const isPortrait = h > w * 1.05;
  const isCompact = w < 720;
  const cx = w * 0.5;

  const yTop = isPortrait ? h * 0.275 : h * 0.172;
  const baseJudge = isPortrait ? 0.82 : 0.85;
  const yJudge = h * Math.max(0.74, Math.min(0.90, baseJudge + judgeLineOffsetPct * 0.01));
  const yBottom = h * 1.03;

  let baseHalf: number;
  if (isPortrait) {
    baseHalf = w * 0.486;
  } else if (isMobileChart && w < 1050) {
    baseHalf = Math.min(w * 0.46, h * 0.68);
  } else {
    baseHalf = Math.min(w * 0.39, h * 0.60);
  }
  const halfJudge = Math.min(w * 0.495, baseHalf * Math.max(0.82, Math.min(1.18, laneWidthScale)));
  const halfTop = halfJudge * (isPortrait ? 0.145 : 0.162);

  const ratioBottom = (yBottom - yTop) / Math.max(1, yJudge - yTop);
  const halfBottom = halfTop + (halfJudge - halfTop) * ratioBottom;

  return { w, h, cx, yTop, yJudge, yBottom, halfTop, halfJudge, halfBottom, isPortrait, isCompact };
}

export function getApproachSec(noteSpeed: number): number {
  return 5.45 / Math.max(4.5, Math.min(13.0, noteSpeed));
}

const PERSP_K = 5.3;

export function projectDepth(dt: number, approachSec: number): number {
  const p = 1 - dt / approachSec;
  if (p <= -0.05) return -0.05;
  const denom = 1 + (1 - p) * PERSP_K;
  if (denom <= 0.18) return 1.8;
  return p / denom;
}

export function laneToScreen(layout: LayoutMetrics, lane: number, proj: number): { x: number; y: number; scale: number } {
  const y = layout.yTop + (layout.yJudge - layout.yTop) * proj;
  const half = layout.halfTop + (layout.halfJudge - layout.halfTop) * proj;
  const u = (lane - 6) / 6;
  const x = layout.cx + u * half;
  const scale = Math.max(0.12, half / layout.halfJudge);
  return { x, y, scale };
}

export function screenXToLane(layout: LayoutMetrics, clientX: number, rectLeft: number): number {
  const x = clientX - rectLeft;
  const u = (x - layout.cx) / Math.max(1, layout.halfJudge);
  return Math.max(0, Math.min(12, (u + 1) * 6));
}

export function interpSlide(points: SlidePoint[], t: number): { lane: number; width: number } {
  if (t <= points[0].time) return { lane: points[0].lane, width: points[0].width };
  const last = points[points.length - 1];
  if (t >= last.time) return { lane: last.lane, width: last.width };
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i];
    const b = points[i + 1];
    if (t >= a.time && t <= b.time) {
      let u = (t - a.time) / Math.max(1e-5, b.time - a.time);
      if (a.ease === 'in') u = u * u;
      else if (a.ease === 'out') u = 1 - (1 - u) * (1 - u);
      else if (a.ease === 'inOut') u = u * u * (3 - 2 * u);
      return {
        lane: a.lane + (b.lane - a.lane) * u,
        width: a.width + (b.width - a.width) * u,
      };
    }
  }
  return { lane: last.lane, width: last.width };
}

interface SkinPalette {
  tapFill: string;
  tapTop: string;
  tapEdge: string;
  traceLine: string;
  traceGem: string;
  critFill: string;
  critTop: string;
  critEdge: string;
  flickFill: string;
  flickTop: string;
  flickEdge: string;
  flickArrow: string;
  slideFill: string;
  slideTop: string;
  slideEdge: string;
  slideRibbonRGB: string;
  slideRibbonEdge: string;
  critRibbonRGB: string;
  critRibbonEdge: string;
  tickFill: string;
  critTickFill: string;
  prismFacet: boolean;
}

export function getPalette(skin: NoteSkinId): SkinPalette {
  if (skin === 'sekai') {
    return {
      tapFill: '#1EB2F5', tapTop: '#E4F9FF', tapEdge: '#064A72',
      traceLine: '#9DF4D8', traceGem: '#4BF2BC',
      critFill: '#F6C72E', critTop: '#FFFCE0', critEdge: '#6E4B00',
      flickFill: '#FF4587', flickTop: '#FFE0EC', flickEdge: '#6B072B', flickArrow: '#FF70A3',
      slideFill: '#20D68E', slideTop: '#DCFFF0', slideEdge: '#065736',
      slideRibbonRGB: '40, 232, 160', slideRibbonEdge: 'rgba(186, 255, 228, 0.90)',
      critRibbonRGB: '255, 217, 74', critRibbonEdge: 'rgba(255, 248, 196, 0.94)',
      tickFill: '#B2FFE0', critTickFill: '#FFF3B0', prismFacet: false,
    };
  }
  if (skin === 'aurora') {
    // Arcaea-inspired crystalline refracted glass
    return {
      tapFill: '#66A6FF', tapTop: '#F0F7FF', tapEdge: '#1A3468',
      traceLine: '#C6F2FF', traceGem: '#8EEBFF',
      critFill: '#F7D884', critTop: '#FFFEF0', critEdge: '#6B5118',
      flickFill: '#F062A2', flickTop: '#FFE8F4', flickEdge: '#5E153A', flickArrow: '#FF99C8',
      slideFill: '#4CE0CA', slideTop: '#E6FFFA', slideEdge: '#104F4A',
      slideRibbonRGB: '96, 226, 210', slideRibbonEdge: 'rgba(214, 255, 250, 0.92)',
      critRibbonRGB: '247, 216, 132', critRibbonEdge: 'rgba(255, 250, 218, 0.95)',
      tickFill: '#D4FFF8', critTickFill: '#FFF7CE', prismFacet: true,
    };
  }
  if (skin === 'ivory') {
    // DEEMO-inspired antique piano ivory & gilded bronze
    return {
      tapFill: '#EFE6D5', tapTop: '#FFFDF8', tapEdge: '#4F4536',
      traceLine: '#E8D8B8', traceGem: '#F7E7C4',
      critFill: '#D9A74A', critTop: '#FFF5DA', critEdge: '#543A0E',
      flickFill: '#C94B43', flickTop: '#FFE0DC', flickEdge: '#4E1512', flickArrow: '#F27D72',
      slideFill: '#469E8E', slideTop: '#DEF7F2', slideEdge: '#163D36',
      slideRibbonRGB: '78, 168, 152', slideRibbonEdge: 'rgba(218, 248, 240, 0.85)',
      critRibbonRGB: '217, 167, 74', critRibbonEdge: 'rgba(255, 240, 196, 0.90)',
      tickFill: '#DAF6F0', critTickFill: '#FFF0C2', prismFacet: false,
    };
  }
  // 'soulforger' bespoke Victorian jewel tone
  return {
    tapFill: '#3EA8E8', tapTop: '#E8F8FF', tapEdge: '#0C314E',
    traceLine: '#A6ECFF', traceGem: '#D6F7FF',
    critFill: '#E9BE56', critTop: '#FFF9DF', critEdge: '#5A3D08',
    flickFill: '#DF4F56', flickTop: '#FFE2E0', flickEdge: '#5C1216', flickArrow: '#FF8A80',
    slideFill: '#2EC4A6', slideTop: '#DCFFF6', slideEdge: '#0B493D',
    slideRibbonRGB: '54, 206, 178', slideRibbonEdge: 'rgba(196, 255, 242, 0.88)',
    critRibbonRGB: '233, 190, 86', critRibbonEdge: 'rgba(255, 245, 198, 0.92)',
    tickFill: '#B8FFEE', critTickFill: '#FFF0B2', prismFacet: true,
  };
}

function getFactionColors(faction: Faction): { left: string; right: string; rim: string } {
  switch (faction) {
    case 'marx':
      return { left: '#E46342', right: '#ECAF56', rim: '#EB7C50' };
    case 'dmitri':
      return { left: '#4AB6F2', right: '#A8EAFF', rim: '#70CDFA' };
    case 'chorus':
      return { left: '#E46342', right: '#4AB6F2', rim: '#E8C570' };
    case 'bridge':
      return { left: '#DA5E42', right: '#60BCEE', rim: '#D4B472' };
    default:
      return { left: '#8CA6BC', right: '#D6BE8A', rim: '#B8C2B8' };
  }
}

function getFeverTier(combo: number): number {
  if (combo >= 500) return 4;
  if (combo >= 300) return 3;
  if (combo >= 150) return 2;
  if (combo >= 50) return 1;
  return 0;
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, scaleBoost = 1.0) {
  const iw = img.naturalWidth;
  const ih = img.naturalHeight;
  if (!iw || !ih) return;
  const scale = Math.max(w / iw, h / ih) * scaleBoost;
  const dw = iw * scale;
  const dh = ih * scale;
  ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.48, dw, dh);
}

/** Main 60/120fps theatrical 3D perspective stage renderer (strictly FIXED judgment line!) */
export function renderGameStage(ctx: CanvasRenderingContext2D, layout: LayoutMetrics, st: RenderState): void {
  const { w, h, cx, yTop, yJudge, yBottom, halfTop, halfJudge, halfBottom, isPortrait } = layout;
  const { settings, chart, songTime, now, faction, drumPulse, combo } = st;
  const pal = getPalette(settings.noteSkin);
  const fc = getFactionColors(faction);
  const approachSec = getApproachSec(settings.noteSpeed);
  const fever = getFeverTier(combo);
  const isClean = settings.hitFxStyle === 'clean';

  // 1. DEEP VELVET STAGE BASE
  ctx.fillStyle = '#09080A';
  ctx.fillRect(0, 0, w, h);

  // 2. CROSS-FADING 5-ACT PAINTED BACKDROPS (gentle breathing pulse — lane stays rock-steady!)
  const bgKeys: BgKey[] = ['intro', 'marx', 'dmitri', 'chorus', 'bridge'];
  const pulseZoom = 1.02 + drumPulse * (isClean ? 0.004 : 0.018) + st.barEnergyNow.c * 0.008;
  for (const k of bgKeys) {
    const op = st.bgOpacities[k];
    if (op <= 0.005) continue;
    const img = st.bgImages[k];
    if (img && img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.globalAlpha = op * settings.bgBrightness;
      drawCoverImage(ctx, img, w, h, pulseZoom);
      ctx.restore();
    }
  }

  // Soft painterly vignette (warmer than cold black sci-fi)
  const vig = ctx.createRadialGradient(cx, h * 0.42, Math.min(w, h) * 0.15, cx, h * 0.5, Math.max(w, h) * 0.82);
  vig.addColorStop(0, 'rgba(12, 10, 12, 0.12)');
  vig.addColorStop(0.62, 'rgba(9, 8, 12, 0.52)');
  vig.addColorStop(1, 'rgba(5, 5, 8, 0.88)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // 3. VOLUMETRIC THEATER SPOTLIGHTS & FEVER AURORA CANOPY (CHUNITHM / PJSK / Arcaea flair!)
  if (settings.showSpotlights && !isClean) {
    drawVolumetricSpotlights(ctx, layout, st, fc, fever);
  }

  // Subtle side faction glow pulsing with real MIDI drum impulses
  const auraAlpha = 0.08 + drumPulse * 0.16 + fever * 0.025 + st.barEnergyNow.c * 0.06;
  const sideGrad = ctx.createLinearGradient(0, 0, w, 0);
  sideGrad.addColorStop(0, hexAlpha(fc.left, auraAlpha));
  sideGrad.addColorStop(0.32, 'rgba(0,0,0,0)');
  sideGrad.addColorStop(0.68, 'rgba(0,0,0,0)');
  sideGrad.addColorStop(1, hexAlpha(fc.right, auraAlpha));
  ctx.fillStyle = sideGrad;
  ctx.fillRect(0, 0, w, h);

  // 4. FLOATING AMBIENT EMBERS & PETERSBURG SNOW / STARDUST
  if (!isClean && settings.particleDensity > 0.25) {
    ctx.save();
    const limit = Math.min(st.ambientMotes.length, Math.round(st.ambientMotes.length * Math.min(1.2, settings.particleDensity)));
    for (let i = 0; i < limit; i++) {
      const m = st.ambientMotes[i];
      const mx = m.x * w + Math.sin(now * 0.85 + m.phase) * 16;
      const my = m.y * h;
      const pulse = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(now * 2.2 + m.phase));
      const isWarm = faction === 'marx' ? true : faction === 'dmitri' ? false : m.side === 'left';
      const r = m.r * (1 + drumPulse * 0.4 + fever * 0.09);
      ctx.fillStyle =
        fever >= 3 && i % 5 === 0
          ? `rgba(255, 232, 152, ${0.42 * pulse})`
          : isWarm
          ? `rgba(242, 134, 78, ${0.30 * pulse})`
          : `rgba(146, 222, 255, ${0.28 * pulse})`;
      ctx.beginPath();
      ctx.arc(mx, my, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 5. SKYLINE ANTIQUE BRASS ASTROLABE & PHILOSOPHY BALANCE SCALE
  if (settings.showStageBalance) {
    drawBrassSkylineScale(ctx, layout, st, fc, fever);
  }

  // 6. HARMONIC HORIZON SPECTRUM (graceful tapered organ pipes)
  drawHorizonSpectrum(ctx, layout, st, fc);

  // 7. 3D PERSPECTIVE VELVET-OBSIDIAN LANE
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, yTop);
  ctx.lineTo(cx + halfTop, yTop);
  ctx.lineTo(cx + halfBottom, yBottom);
  ctx.lineTo(cx - halfBottom, yBottom);
  ctx.closePath();

  const op = settings.laneOpacity;
  const laneGrad = ctx.createLinearGradient(0, yTop, 0, yBottom);
  laneGrad.addColorStop(0, `rgba(11, 10, 14, ${op * 0.82})`);
  laneGrad.addColorStop(0.32, `rgba(10, 11, 16, ${op * 0.92})`);
  laneGrad.addColorStop(0.86, `rgba(8, 9, 14, ${Math.min(0.97, op * 1.02)})`);
  laneGrad.addColorStop(1, `rgba(6, 6, 10, ${Math.min(0.99, op * 1.06)})`);
  ctx.fillStyle = laneGrad;
  ctx.fill();
  ctx.clip();

  // Subtle warm-left / cool-right stained-glass reflection inside the dark lane floor
  const floorTint = ctx.createLinearGradient(cx - halfJudge, yJudge, cx + halfJudge, yJudge);
  floorTint.addColorStop(0, hexAlpha(fc.left, 0.055 + fever * 0.014));
  floorTint.addColorStop(0.5, 'rgba(232, 198, 120, 0.015)');
  floorTint.addColorStop(1, hexAlpha(fc.right, 0.055 + fever * 0.014));
  ctx.fillStyle = floorTint;
  ctx.fillRect(cx - halfBottom, yTop, halfBottom * 2, yBottom - yTop);

  // Alternating slot velvet sheen
  const isPc = chart.platform === 'pc';
  for (let slot = 0; slot < 6; slot++) {
    if (slot % 2 === 1) {
      const l0 = slot * 2;
      const t0 = laneToScreen(layout, l0, 0);
      const t1 = laneToScreen(layout, l0 + 2, 0);
      const b1 = laneToScreen(layout, l0 + 2, 1.18);
      const b0 = laneToScreen(layout, l0, 1.18);
      ctx.fillStyle = isPc ? 'rgba(255,248,234,0.025)' : 'rgba(255,248,234,0.014)';
      ctx.beginPath();
      ctx.moveTo(t0.x, t0.y);
      ctx.lineTo(t1.x, t1.y);
      ctx.lineTo(b1.x, b1.y);
      ctx.lineTo(b0.x, b0.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  // CHUNITHM / PJSK Luminous Vertical Key Beams with Crisp Specular Center Edge!
  for (let u = 0; u < 12; u++) {
    const fl = st.laneFlashes[u];
    const slot = Math.floor(u / 2);
    const keyHeld = isPc && st.activeKeys[slot];
    const alpha = Math.max(fl.alpha, keyHeld ? 0.30 : 0);
    if (alpha <= 0.01) continue;
    const t0 = laneToScreen(layout, u, 0.04);
    const t1 = laneToScreen(layout, u + 1, 0.04);
    const b1 = laneToScreen(layout, u + 1, 1.0);
    const b0 = laneToScreen(layout, u, 1.0);
    const bg = ctx.createLinearGradient(0, yJudge, 0, yTop);
    const col = fl.alpha > 0.08 ? fl.color : slot < 3 ? fc.left : fc.right;
    bg.addColorStop(0, hexAlpha(col, alpha * 0.62));
    bg.addColorStop(0.22, hexAlpha(col, alpha * 0.34));
    bg.addColorStop(0.62, hexAlpha(col, alpha * 0.09));
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.beginPath();
    ctx.moveTo(t0.x, t0.y);
    ctx.lineTo(t1.x, t1.y);
    ctx.lineTo(b1.x, b1.y);
    ctx.lineTo(b0.x, b0.y);
    ctx.closePath();
    ctx.fill();
  }

  // Fine gilded lane dividers (center axis golden split line)
  for (let u = 1; u < 12; u++) {
    const isMajor = u % 2 === 0;
    const isCenter = u === 6;
    if (!isMajor && isPc) continue;
    const t = laneToScreen(layout, u, 0);
    const b = laneToScreen(layout, u, 1.18);
    ctx.strokeStyle = isCenter
      ? `rgba(229, 195, 118, ${0.34 + fever * 0.05})`
      : isMajor
      ? isPc ? 'rgba(235, 224, 202, 0.21)' : 'rgba(218, 228, 238, 0.15)'
      : 'rgba(200, 212, 226, 0.045)';
    ctx.lineWidth = isCenter ? 1.6 : 1;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  // Exact 88 BPM measure bars & gentle half-bar beat ticks
  const firstBar = Math.max(0, Math.floor((songTime - SONG_META.t0 - 0.2) / SONG_META.barSec));
  const lastBar = Math.min(SONG_META.totalBars, Math.ceil((songTime + approachSec - SONG_META.t0) / SONG_META.barSec));
  for (let b = firstBar; b <= lastBar; b++) {
    const barT = SONG_META.t0 + b * SONG_META.barSec;
    const dt = barT - songTime;
    if (dt >= -0.05 && dt <= approachSec) {
      const pr = projectDepth(dt, approachSec);
      const l = laneToScreen(layout, 0, pr);
      const r = laneToScreen(layout, 12, pr);
      ctx.strokeStyle = `rgba(229, 195, 118, ${0.15 + pr * 0.24})`;
      ctx.lineWidth = 1 + pr * 0.9;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }
    const hdt = barT + SONG_META.barSec * 0.5 - songTime;
    if (hdt >= 0 && hdt <= approachSec) {
      const pr = projectDepth(hdt, approachSec);
      const l = laneToScreen(layout, 0, pr);
      const r = laneToScreen(layout, 12, pr);
      ctx.strokeStyle = `rgba(255, 248, 235, ${0.028 + pr * 0.05})`;
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      ctx.lineTo(r.x, r.y);
      ctx.stroke();
    }
  }

  // 8. PJSK DECORATIVE TRANSLUCENT GUIDE RIBBONS (pure storytelling silk behind gameplay notes!)
  if (settings.showGuideRibbons && chart.guides) {
    for (let i = 0; i < chart.guides.length; i++) {
      const g = chart.guides[i];
      if (g.time > songTime + approachSec) break;
      if (g.endTime < songTime - 0.1) continue;
      drawGuideRibbon(ctx, layout, g, songTime, approachSec, settings.mirrorMode);
    }
  }

  // Horizon atmospheric vanishing veil
  const hFade = ctx.createLinearGradient(0, yTop, 0, yTop + (yJudge - yTop) * 0.13);
  hFade.addColorStop(0, 'rgba(9, 8, 12, 0.94)');
  hFade.addColorStop(1, 'rgba(9, 8, 12, 0)');
  ctx.fillStyle = hFade;
  ctx.fillRect(0, yTop, w, (yJudge - yTop) * 0.15);

  // 9. FIXED JEWEL-ENGRAVED JUDGMENT LINE (NEVER MOVES, ROCK-SOLID READABILITY!)
  const jH = Math.max(9, (halfJudge / 370) * 13);
  const jPlate = ctx.createLinearGradient(0, yJudge - jH, 0, yJudge + jH);
  jPlate.addColorStop(0, 'rgba(255, 248, 228, 0)');
  jPlate.addColorStop(0.5, `rgba(255, 244, 214, ${0.14 + drumPulse * 0.08 + fever * 0.025})`);
  jPlate.addColorStop(1, 'rgba(255, 248, 228, 0)');
  ctx.fillStyle = jPlate;
  ctx.fillRect(cx - halfJudge, yJudge - jH, halfJudge * 2, jH * 2);

  const jGrad = ctx.createLinearGradient(cx - halfJudge, yJudge, cx + halfJudge, yJudge);
  jGrad.addColorStop(0, hexAlpha(fc.left, 0.92));
  jGrad.addColorStop(0.24, 'rgba(242, 218, 162, 0.96)');
  jGrad.addColorStop(0.5, '#FFFDF5');
  jGrad.addColorStop(0.76, 'rgba(186, 234, 255, 0.96)');
  jGrad.addColorStop(1, hexAlpha(fc.right, 0.92));
  ctx.fillStyle = jGrad;
  ctx.fillRect(cx - halfJudge, yJudge - 2.6, halfJudge * 2, 5.2);
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.fillRect(cx - halfJudge, yJudge - 0.9, halfJudge * 2, 1.8);

  // Subtle brass diamond receptor ticks along judge line
  for (let slot = 0; slot < 6; slot++) {
    const pt = laneToScreen(layout, slot * 2 + 1, 1.0);
    const pressed = isPc && st.activeKeys[slot];
    ctx.fillStyle = pressed ? '#FFFFFF' : 'rgba(245, 228, 186, 0.55)';
    const dr = pressed ? 4.8 : 3.0;
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y - dr);
    ctx.lineTo(pt.x + dr * 1.4, pt.y);
    ctx.lineTo(pt.x, pt.y + dr);
    ctx.lineTo(pt.x - dr * 1.4, pt.y);
    ctx.closePath();
    ctx.fill();
  }

  // Tactile Ivory/Brass Piano Key Caps beneath judge line (PC mode)
  if (settings.showKeyHints && isPc) {
    const labelY = yJudge + Math.min(46, Math.max(26, (h - yJudge) * 0.44));
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const fontSize = Math.max(12, Math.min(18, Math.round(halfJudge / 19)));
    ctx.font = `700 ${fontSize}px "JetBrains Mono", monospace`;
    for (let slot = 0; slot < 6; slot++) {
      const pt = laneToScreen(layout, slot * 2 + 1, 1.0);
      const pressed = st.activeKeys[slot];
      const lbl = formatKeyCode(settings.pcKeys[slot]);
      const bw = Math.max(28, (halfJudge / 6) * 0.68);
      const bh = Math.max(24, fontSize + 12);
      const yOff = pressed ? 2 : 0;

      ctx.fillStyle = pressed
        ? slot < 3 ? 'rgba(228, 99, 66, 0.55)' : 'rgba(74, 182, 242, 0.55)'
        : 'rgba(20, 17, 15, 0.78)';
      ctx.strokeStyle = pressed
        ? '#FFF9E4'
        : slot < 3 ? 'rgba(228, 99, 66, 0.48)' : 'rgba(74, 182, 242, 0.48)';
      ctx.lineWidth = pressed ? 1.8 : 1.1;
      roundRectPath(ctx, pt.x - bw * 0.5, labelY - bh * 0.5 + yOff, bw, bh, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = pressed ? '#FFFFFF' : 'rgba(242, 234, 218, 0.85)';
      ctx.fillText(lbl, pt.x, labelY + 0.5 + yOff);
    }
  } else if (!isPc && st.inMultiFingerSpan.active) {
    const pulse = 0.5 + 0.5 * Math.sin(now * 8);
    ctx.fillStyle = `rgba(236, 198, 102, ${0.07 + pulse * 0.08})`;
    ctx.fillRect(cx - halfBottom, yJudge + 4, halfBottom * 2, h - yJudge);
  }

  // Gather visible notes (with optional MIRROR horizontal flip!)
  const mirror = settings.mirrorMode;
  const visibleSlides: SlideNote[] = [];
  const visibleOnsets: ChartNote[] = [];
  for (let i = 0; i < chart.notes.length; i++) {
    const n = chart.notes[i];
    const rt = st.runtime.get(n.id);
    if (n.type === 'slide') {
      if (n.time <= songTime + approachSec && n.endTime >= songTime - 0.18 && !rt?.tailJudged) {
        visibleSlides.push(n);
      }
      if (!rt?.headJudged && n.time <= songTime + approachSec && n.time >= songTime - 0.16) {
        visibleOnsets.push(n);
      }
    } else {
      if (!rt?.judged && n.time <= songTime + approachSec && n.time >= songTime - 0.18) {
        visibleOnsets.push(n);
      }
    }
  }

  // 10. DRAW SMOOTH CURVED SHIMMERING SLIDE RIBBONS
  for (const sl of visibleSlides) {
    drawSlideRibbon(ctx, layout, sl, st.runtime.get(sl.id), songTime, approachSec, pal, now, mirror);
  }

  // 11. DRAW SIM-LINES (connecting simultaneous notes)
  if (settings.showSimLines && visibleOnsets.length > 1) {
    for (let i = 0; i < visibleOnsets.length; i++) {
      const a = visibleOnsets[i];
      if (a.time < songTime - 0.05) continue;
      const al = mirror ? 12 - a.lane - a.width : a.lane;
      let j = i + 1;
      let minC = al + a.width * 0.5;
      let maxC = minC;
      let anyCrit = a.critical;
      let count = 1;
      while (j < visibleOnsets.length && Math.abs(visibleOnsets[j].time - a.time) <= 0.01) {
        const b = visibleOnsets[j];
        const bl = mirror ? 12 - b.lane - b.width : b.lane;
        const c = bl + b.width * 0.5;
        if (c < minC) minC = c;
        if (c > maxC) maxC = c;
        if (b.critical) anyCrit = true;
        count++;
        j++;
      }
      if (count >= 2 && maxC > minC + 0.1) {
        const pr = projectDepth(a.time - songTime, approachSec);
        if (pr > 0.02 && pr < 1.08) {
          const pL = laneToScreen(layout, minC, pr);
          const pR = laneToScreen(layout, maxC, pr);
          ctx.strokeStyle = anyCrit
            ? `rgba(255, 242, 184, ${0.62 + pr * 0.34})`
            : `rgba(244, 250, 255, ${0.48 + pr * 0.38})`;
          ctx.lineWidth = Math.max(1.3, (1.6 + pr * 2.6) * (count >= 3 ? 1.4 : 1));
          ctx.beginPath();
          ctx.moveTo(pL.x, pL.y);
          ctx.lineTo(pR.x, pR.y);
          ctx.stroke();
        }
      }
      i = j - 1;
    }
  }

  // 12. DRAW SLIDE CAPS, TICKS & ACTIVE JUDGE ANCHOR
  for (const sl of visibleSlides) {
    drawSlideCaps(ctx, layout, sl, st.runtime.get(sl.id), songTime, approachSec, pal, settings.noteScale, now, mirror, settings.noteSkin);
  }

  // 13. DRAW TAP, TRACE & FLICK NOTES (back-to-front)
  const singleNotes = visibleOnsets.filter((n) => n.type !== 'slide');
  singleNotes.sort((a, b) => b.time - a.time);
  for (const n of singleNotes) {
    const pr = projectDepth(n.time - songTime, approachSec);
    if (pr < -0.02 || pr > 1.18) continue;
    const lane = mirror ? 12 - n.lane - n.width : n.lane;
    if (n.type === 'tap') {
      drawNoteBar(ctx, layout, lane, n.width, pr, n.critical ? 'crit' : 'tap', pal, settings.noteScale, n.faction, settings.noteSkin);
    } else if (n.type === 'trace') {
      drawTraceNote(ctx, layout, lane, n.width, pr, n.critical, pal, settings.noteScale, now);
    } else if (n.type === 'flick') {
      const dir: FlickDir = mirror ? (n.dir === 'left' ? 'right' : n.dir === 'right' ? 'left' : 'up') : n.dir;
      drawNoteBar(ctx, layout, lane, n.width, pr, n.critical ? 'critFlick' : 'flick', pal, settings.noteScale, n.faction, settings.noteSkin);
      drawFlickArrow(ctx, layout, lane, n.width, pr, dir, n.critical, pal, now);
    }
  }

  ctx.restore(); // end lane clip

  // 14. ORNATE GILDED LANE SIDE RAILS WITH FEVER JEWELS & AP RAINBOW GOLD FLOW!
  drawSideRails(ctx, layout, fc, drumPulse, st.apAlive, st.fcAlive, fever, now);

  // 15. RICH MULTI-STYLE HIT EFFECTS, SLASHES & PARTICLES (unclipped bloom!)
  drawHitEffects(ctx, layout, st.hitEffects, settings.hitFxStyle, now);
  drawSlashes(ctx, st.slashes, now);
  drawParticles(ctx, st.particles);

  // 16. HYBRID BRASS COMPASS CURSOR (PC)
  if (isPc && settings.mouseHybridEnabled && st.mouseActive) {
    drawBrassCompassCursor(ctx, layout, st, fc, now);
  }

  // 17. TOUCH POINTER RINGS & AUTO VIRTUAL FINGERS
  for (const ap of st.activeLanes) {
    const pt = laneToScreen(layout, ap.lane, 1.0);
    ctx.save();
    ctx.strokeStyle = ap.color;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, 26, 13, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  if (st.autoPlay && st.virtualFingers.length > 0) {
    drawVirtualFingers(ctx, layout, st.virtualFingers, isPc, now);
  }

  // 18. COMBO, JUDGMENT TEXT & REAL-TIME TIMING ERROR BAR
  drawComboAndJudge(ctx, layout, st, isPortrait, fever, now);
}

function drawVolumetricSpotlights(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  st: RenderState,
  fc: { left: string; right: string; rim: string },
  fever: number
) {
  const { w, h, cx, yTop } = layout;
  const { now, drumPulse, faction } = st;
  const energy = 0.045 + drumPulse * 0.075 + fever * 0.018 + st.barEnergyNow.c * 0.04;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  // Left sweeping warm gaslight beam
  const la = 0.34 + Math.sin(now * 0.55) * 0.14;
  drawBeam(ctx, w * 0.06, -30, la, h * 1.15, w * 0.19, hexAlpha(fc.left, energy * (faction === 'dmitri' ? 0.55 : 1.1)));
  // Right sweeping cold moonlight beam
  const ra = -0.34 + Math.cos(now * 0.48) * 0.14;
  drawBeam(ctx, w * 0.94, -30, ra, h * 1.15, w * 0.19, hexAlpha(fc.right, energy * (faction === 'marx' ? 0.55 : 1.1)));

  // High combo / Chorus central golden cathedral shafts!
  if (fever >= 2 || faction === 'chorus') {
    const cenAlpha = energy * (faction === 'chorus' ? 0.95 : 0.65);
    const ag = ctx.createRadialGradient(cx, yTop, 10, cx, yTop, Math.max(w, h) * 0.44);
    ag.addColorStop(0, `rgba(255, 232, 158, ${cenAlpha * 1.15})`);
    ag.addColorStop(0.45, `rgba(148, 214, 255, ${cenAlpha * 0.35})`);
    ag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = ag;
    ctx.fillRect(0, 0, w, h * 0.65);
  }
  ctx.restore();
}

function drawBeam(
  ctx: CanvasRenderingContext2D,
  ox: number,
  oy: number,
  angle: number,
  len: number,
  spread: number,
  color: string
) {
  ctx.save();
  ctx.translate(ox, oy);
  ctx.rotate(angle);
  const g = ctx.createLinearGradient(0, 0, 0, len);
  g.addColorStop(0, color);
  g.addColorStop(0.7, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(14, 0);
  ctx.lineTo(spread, len);
  ctx.lineTo(-spread, len);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawBrassSkylineScale(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  st: RenderState,
  fc: { left: string; right: string; rim: string },
  fever: number
) {
  const { cx, yTop, halfJudge, isPortrait } = layout;
  const r = Math.min(isPortrait ? 38 : 60, halfJudge * 0.21);
  const sy = yTop - r * 0.16;
  const tilt = st.balanceTilt * 0.19 + Math.sin(st.now * 1.4) * 0.015;

  ctx.save();
  ctx.translate(cx, sy);

  // Outer astrolabe arcs
  ctx.strokeStyle = `rgba(229, 195, 118, ${0.18 + fever * 0.06})`;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.38, Math.PI * 1.05, Math.PI * 1.95);
  ctx.stroke();

  ctx.save();
  ctx.rotate(st.now * (0.09 + fever * 0.04));
  ctx.strokeStyle = `rgba(168, 232, 255, ${0.13 + fever * 0.045})`;
  ctx.setLineDash([4, 6]);
  ctx.beginPath();
  ctx.arc(0, 0, r * 1.14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Dual eclipse halo
  const hPulse = 0.30 + st.drumPulse * 0.38 + fever * 0.06;
  ctx.lineWidth = 2;
  ctx.strokeStyle = hexAlpha('#E46342', hPulse * (st.faction === 'dmitri' ? 0.45 : 1));
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, Math.PI * 0.55, Math.PI * 1.45);
  ctx.stroke();
  ctx.strokeStyle = hexAlpha('#4AB6F2', hPulse * (st.faction === 'marx' ? 0.45 : 1));
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.72, -Math.PI * 0.45, Math.PI * 0.45);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(229, 195, 118, 0.58)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.64);
  ctx.lineTo(0, r * 0.24);
  ctx.stroke();

  const beamW = r * 0.96;
  const lx = -Math.cos(tilt) * beamW;
  const ly = -r * 0.42 - Math.sin(tilt) * beamW;
  const rx = Math.cos(tilt) * beamW;
  const ry = -r * 0.42 + Math.sin(tilt) * beamW;

  ctx.strokeStyle = fc.rim;
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(lx, ly);
  ctx.lineTo(rx, ry);
  ctx.stroke();

  ctx.fillStyle = '#F5DA8D';
  ctx.beginPath();
  ctx.moveTo(0, -r * 0.42 - 4.5);
  ctx.lineTo(4.5, -r * 0.42);
  ctx.lineTo(0, -r * 0.42 + 4.5);
  ctx.lineTo(-4.5, -r * 0.42);
  ctx.closePath();
  ctx.fill();

  const drop = r * 0.44;
  const panR = r * 0.23;
  ctx.strokeStyle = 'rgba(238, 178, 92, 0.58)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(lx, ly); ctx.lineTo(lx - panR, ly + drop);
  ctx.moveTo(lx, ly); ctx.lineTo(lx + panR, ly + drop);
  ctx.stroke();
  ctx.fillStyle = st.faction === 'marx' || st.faction === 'chorus' ? 'rgba(228, 99, 66, 0.8)' : 'rgba(229, 195, 118, 0.45)';
  ctx.beginPath(); ctx.arc(lx, ly + drop, panR, 0, Math.PI); ctx.fill();

  ctx.strokeStyle = 'rgba(168, 232, 255, 0.58)';
  ctx.beginPath();
  ctx.moveTo(rx, ry); ctx.lineTo(rx - panR, ry + drop);
  ctx.moveTo(rx, ry); ctx.lineTo(rx + panR, ry + drop);
  ctx.stroke();
  ctx.fillStyle = st.faction === 'dmitri' || st.faction === 'chorus' ? 'rgba(74, 182, 242, 0.82)' : 'rgba(168, 232, 255, 0.42)';
  ctx.beginPath(); ctx.arc(rx, ry + drop, panR, 0, Math.PI); ctx.fill();

  ctx.restore();
}

function drawHorizonSpectrum(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  st: RenderState,
  fc: { left: string; right: string }
) {
  if (layout.isPortrait) return;
  const { cx, yTop, halfTop } = layout;
  const e = st.barEnergyNow;
  const bars = 14;
  const baseVals = [e.d, e.b, e.s, e.p, e.c, e.d, e.p, e.s, e.c, e.b, e.p, e.s, e.c, e.p];
  ctx.save();
  for (let i = 0; i < bars; i++) {
    const wave = 0.5 + 0.5 * Math.sin(st.now * (4.2 + i * 0.35) + i * 0.8);
    const amp = (baseVals[i] * 0.72 + st.drumPulse * 0.4) * wave * (1 - i / (bars + 3));
    const bh = 3 + amp * 34;
    const ox = halfTop + 14 + i * 7;
    ctx.fillStyle = hexAlpha(fc.left, 0.24 + amp * 0.52);
    roundRectPath(ctx, cx - ox - 2.5, yTop - bh * 0.5, 2.5, bh, 1.2);
    ctx.fill();
    ctx.fillStyle = hexAlpha(fc.right, 0.24 + amp * 0.52);
    roundRectPath(ctx, cx + ox, yTop - bh * 0.5, 2.5, bh, 1.2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSideRails(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  fc: { left: string; right: string; rim: string },
  drumPulse: number,
  apAlive: boolean,
  fcAlive: boolean,
  fever: number,
  now: number
) {
  const { cx, yTop, yBottom, halfTop, halfBottom } = layout;
  const railW = 3.4 + drumPulse * 1.5 + fever * 0.35;
  const shimmerStop = 0.15 + ((now * 0.35) % 0.7);
  ctx.save();

  const lg = ctx.createLinearGradient(0, yTop, 0, yBottom);
  lg.addColorStop(0, 'rgba(229,195,118,0.18)');
  lg.addColorStop(Math.max(0.05, shimmerStop - 0.1), hexAlpha(fc.left, 0.75));
  lg.addColorStop(shimmerStop, apAlive ? '#FFF4C2' : fcAlive ? '#B8ECFF' : '#FFD8B8');
  lg.addColorStop(Math.min(0.95, shimmerStop + 0.12), apAlive ? '#F5CE6B' : fcAlive ? '#76D4FF' : fc.left);
  lg.addColorStop(1, 'rgba(20,18,16,0.35)');
  ctx.strokeStyle = lg;
  ctx.lineWidth = railW;
  ctx.beginPath();
  ctx.moveTo(cx - halfTop, yTop);
  ctx.lineTo(cx - halfBottom, yBottom);
  ctx.stroke();

  const rg = ctx.createLinearGradient(0, yTop, 0, yBottom);
  rg.addColorStop(0, 'rgba(168,232,255,0.18)');
  rg.addColorStop(Math.max(0.05, shimmerStop - 0.1), hexAlpha(fc.right, 0.75));
  rg.addColorStop(shimmerStop, apAlive ? '#FFF4C2' : fcAlive ? '#C4F0FF' : '#D4F2FF');
  rg.addColorStop(Math.min(0.95, shimmerStop + 0.12), apAlive ? '#F5CE6B' : fcAlive ? '#76D4FF' : fc.right);
  rg.addColorStop(1, 'rgba(20,18,16,0.35)');
  ctx.strokeStyle = rg;
  ctx.lineWidth = railW;
  ctx.beginPath();
  ctx.moveTo(cx + halfTop, yTop);
  ctx.lineTo(cx + halfBottom, yBottom);
  ctx.stroke();

  // Outer carved brass double-rail hairline
  ctx.strokeStyle = `rgba(229, 195, 118, ${0.26 + fever * 0.08})`;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(cx - halfTop - 5, yTop);
  ctx.lineTo(cx - halfBottom - 11, yBottom);
  ctx.moveTo(cx + halfTop + 5, yTop);
  ctx.lineTo(cx + halfBottom + 11, yBottom);
  ctx.stroke();

  // 4 FEVER combo diamond jewels embedded along both outer side rails!
  for (let tier = 1; tier <= 4; tier++) {
    const pr = 0.25 + tier * 0.17;
    const pL = laneToScreen(layout, 0, pr);
    const pR = laneToScreen(layout, 12, pr);
    const lit = fever >= tier;
    const ox = 5 + pr * 6;
    const jr = 2.6 + pr * 2.8;
    ctx.fillStyle = lit ? (apAlive ? '#FFE794' : '#8BE2FF') : 'rgba(229,195,118,0.18)';
    for (const x of [pL.x - ox, pR.x + ox]) {
      ctx.beginPath();
      ctx.moveTo(x, pL.y - jr * 1.4);
      ctx.lineTo(x + jr, pL.y);
      ctx.lineTo(x, pL.y + jr * 1.4);
      ctx.lineTo(x - jr, pL.y);
      ctx.closePath();
      ctx.fill();
    }
  }

  ctx.restore();
}

function drawGuideRibbon(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  g: GuideRibbon,
  songTime: number,
  approachSec: number,
  mirror: boolean
) {
  const tMin = Math.max(g.time, songTime);
  const tMax = Math.min(g.endTime, songTime + approachSec);
  if (tMax <= tMin) return;

  const segs = 16;
  const L: { x: number; y: number }[] = [];
  const R: { x: number; y: number }[] = [];
  for (let i = 0; i <= segs; i++) {
    const t = tMin + (tMax - tMin) * (i / segs);
    const pos = interpSlide(g.points, t);
    const lane = mirror ? 12 - pos.lane - pos.width : pos.lane;
    const pr = projectDepth(t - songTime, approachSec);
    L.push(laneToScreen(layout, lane, pr));
    R.push(laneToScreen(layout, lane + pos.width, pr));
  }

  const rgb =
    g.color === 'marx' ? '232, 102, 68' :
    g.color === 'dmitri' ? '82, 190, 248' :
    g.color === 'white' ? '245, 240, 228' :
    '238, 198, 102';

  const grad = ctx.createLinearGradient(0, L[0].y, 0, L[L.length - 1].y);
  if (g.fade === 'in') {
    grad.addColorStop(0, `rgba(${rgb}, 0.02)`);
    grad.addColorStop(1, `rgba(${rgb}, 0.18)`);
  } else if (g.fade === 'both') {
    grad.addColorStop(0, `rgba(${rgb}, 0.02)`);
    grad.addColorStop(0.5, `rgba(${rgb}, 0.17)`);
    grad.addColorStop(1, `rgba(${rgb}, 0.02)`);
  } else {
    grad.addColorStop(0, `rgba(${rgb}, 0.19)`);
    grad.addColorStop(1, `rgba(${rgb}, 0.01)`);
  }

  ctx.save();
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(L[0].x, L[0].y);
  for (let i = 1; i < L.length; i++) ctx.lineTo(L[i].x, L[i].y);
  for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i].x, R[i].y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawSlideRibbon(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  sl: SlideNote,
  rt: NoteRuntime | undefined,
  songTime: number,
  approachSec: number,
  pal: SkinPalette,
  now: number,
  mirror: boolean
) {
  const activeHold = Boolean(rt?.holding);
  const broken = Boolean(rt?.broken && !activeHold);
  const tMin = activeHold ? Math.max(sl.time, songTime) : Math.max(sl.time, songTime - 0.14);
  const tMax = Math.min(sl.endTime, songTime + approachSec);
  if (tMax <= tMin) return;

  const isCrit = sl.critical;
  const segCount = Math.max(12, Math.min(52, Math.ceil((tMax - tMin) / 0.026)));
  const leftPts: { x: number; y: number }[] = [];
  const rightPts: { x: number; y: number }[] = [];

  for (let i = 0; i <= segCount; i++) {
    const t = tMin + (tMax - tMin) * (i / segCount);
    const pos = interpSlide(sl.points, t);
    const lane = mirror ? 12 - pos.lane - pos.width : pos.lane;
    const pr = projectDepth(t - songTime, approachSec);
    const pad = 0.07;
    leftPts.push(laneToScreen(layout, lane + pad, pr));
    rightPts.push(laneToScreen(layout, lane + pos.width - pad, pr));
  }

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
  for (let i = rightPts.length - 1; i >= 0; i--) ctx.lineTo(rightPts[i].x, rightPts[i].y);
  ctx.closePath();

  const pulse = activeHold ? 0.15 + 0.09 * Math.sin(now * 22) : 0;
  if (broken) {
    ctx.fillStyle = 'rgba(130, 134, 144, 0.20)';
  } else {
    const rgb = isCrit ? pal.critRibbonRGB : sl.hybrid ? '78, 218, 206' : pal.slideRibbonRGB;
    const rg = ctx.createLinearGradient(0, leftPts[0].y, 0, leftPts[leftPts.length - 1].y);
    rg.addColorStop(0, `rgba(${rgb}, ${0.56 + pulse})`);
    rg.addColorStop(0.5, `rgba(${rgb}, ${0.38 + pulse * 0.6})`);
    rg.addColorStop(1, `rgba(${rgb}, ${0.28 + pulse * 0.4})`);
    ctx.fillStyle = rg;
  }
  ctx.fill();

  // Inner crystalline glossy center stripe for liquid-glass PJSK feel!
  if (!broken) {
    ctx.strokeStyle = isCrit ? `rgba(255, 250, 215, ${0.30 + pulse})` : `rgba(220, 255, 248, ${0.26 + pulse})`;
    ctx.lineWidth = sl.hybrid ? 1.8 : 2.6;
    if (sl.hybrid) ctx.setLineDash([6, 6]);
    ctx.beginPath();
    for (let i = 0; i < leftPts.length; i++) {
      const mx = (leftPts[i].x + rightPts[i].x) * 0.5;
      const my = (leftPts[i].y + rightPts[i].y) * 0.5;
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  }

  // Crisp glowing side edges
  ctx.strokeStyle = broken ? 'rgba(160, 165, 175, 0.35)' : isCrit ? pal.critRibbonEdge : pal.slideRibbonEdge;
  ctx.lineWidth = activeHold ? 2.8 : 1.9;
  ctx.beginPath();
  ctx.moveTo(leftPts[0].x, leftPts[0].y);
  for (let i = 1; i < leftPts.length; i++) ctx.lineTo(leftPts[i].x, leftPts[i].y);
  ctx.moveTo(rightPts[0].x, rightPts[0].y);
  for (let i = 1; i < rightPts.length; i++) ctx.lineTo(rightPts[i].x, rightPts[i].y);
  ctx.stroke();
  ctx.restore();
}

function drawSlideCaps(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  sl: SlideNote,
  rt: NoteRuntime | undefined,
  songTime: number,
  approachSec: number,
  pal: SkinPalette,
  noteScale: number,
  now: number,
  mirror: boolean,
  skin: NoteSkinId
) {
  const isCrit = sl.critical;

  // Relay diamond ticks
  for (let i = 0; i < sl.ticks.length; i++) {
    if (rt?.ticksJudged[i]) continue;
    const tk = sl.ticks[i];
    const dt = tk.time - songTime;
    if (dt < -0.04 || dt > approachSec) continue;
    const pr = projectDepth(dt, approachSec);
    const tl = mirror ? 12 - tk.lane - tk.width : tk.lane;
    const p = laneToScreen(layout, tl + tk.width * 0.5, pr);
    const r = Math.max(3.5, 9 * p.scale * noteScale);
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = isCrit ? pal.critTickFill : pal.tickFill;
    ctx.strokeStyle = isCrit ? '#6E4E0A' : '#08473A';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(0, -r * 0.74);
    ctx.lineTo(r * 1.18, 0);
    ctx.lineTo(0, r * 0.74);
    ctx.lineTo(-r * 1.18, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head cap or active glowing judgment anchor
  if (!rt?.headJudged) {
    const dt = sl.time - songTime;
    if (dt >= -0.15 && dt <= approachSec) {
      const pr = projectDepth(dt, approachSec);
      const l = mirror ? 12 - sl.lane - sl.width : sl.lane;
      drawNoteBar(ctx, layout, l, sl.width, pr, isCrit ? 'crit' : 'slide', pal, noteScale, sl.faction, skin);
    }
  } else if (rt.holding && songTime <= sl.endTime) {
    const pos = interpSlide(sl.points, songTime);
    const l = mirror ? 12 - pos.lane - pos.width : pos.lane;
    drawNoteBar(ctx, layout, l, pos.width, 1.0, isCrit ? 'crit' : 'slide', pal, noteScale * 1.06, sl.faction, skin);
    const c = laneToScreen(layout, l + pos.width * 0.5, 1.0);
    const halfW = (pos.width / 12) * layout.halfJudge * 1.15;
    const pulse = 0.7 + 0.3 * Math.sin(now * 26);
    ctx.save();
    ctx.strokeStyle = isCrit ? `rgba(255, 236, 146, ${0.9 * pulse})` : `rgba(138, 255, 228, ${0.86 * pulse})`;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(c.x, c.y, Math.max(20, halfW), 11 + pulse * 5, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Tail cap
  const endPt = sl.points[sl.points.length - 1];
  const edt = endPt.time - songTime;
  if (edt >= -0.12 && edt <= approachSec) {
    const pr = projectDepth(edt, approachSec);
    const el = mirror ? 12 - endPt.lane - endPt.width : endPt.lane;
    if (sl.endFlick) {
      const dir: FlickDir = mirror ? (sl.endFlick === 'left' ? 'right' : sl.endFlick === 'right' ? 'left' : 'up') : sl.endFlick;
      drawNoteBar(ctx, layout, el, endPt.width, pr, isCrit ? 'critFlick' : 'flick', pal, noteScale, sl.faction, skin);
      drawFlickArrow(ctx, layout, el, endPt.width, pr, dir, isCrit, pal, now);
    } else {
      drawNoteBar(ctx, layout, el, endPt.width, pr, isCrit ? 'crit' : 'slide', pal, noteScale * 0.92, sl.faction, skin);
    }
  }
}

/** PJSK-signature TRACE note: slender crystalline hollow bar + radiant floating center diamond bead! */
function drawTraceNote(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  lane: number,
  width: number,
  proj: number,
  critical: boolean,
  pal: SkinPalette,
  noteScale: number,
  now: number
) {
  const pad = 0.06;
  const pL = laneToScreen(layout, lane + pad, proj);
  const pR = laneToScreen(layout, lane + width - pad, proj);
  const bw = Math.max(8, pR.x - pL.x);
  const bh = Math.max(2.6, (6.5 * pL.scale + 1.4) * noteScale);
  const cx = (pL.x + pR.x) * 0.5;
  const y = pL.y;

  const lineCol = critical ? '#FFE999' : pal.traceLine;
  const gemCol = critical ? '#FFD95E' : pal.traceGem;

  ctx.save();
  // Dark crisp backing border
  ctx.fillStyle = critical ? '#4F3708' : '#082E3A';
  roundRectPath(ctx, pL.x - 1, y - bh * 0.5 - 1, bw + 2, bh + 2, bh);
  ctx.fill();

  // Translucent luminous thin bar
  ctx.fillStyle = lineCol;
  roundRectPath(ctx, pL.x, y - bh * 0.5, bw, bh, bh);
  ctx.fill();

  // Center jewel bead (instantly distinguishable from regular TAP!)
  const gr = Math.max(4, (11.5 * pL.scale + 1.8) * noteScale * (0.94 + 0.06 * Math.sin(now * 16)));
  ctx.fillStyle = critical ? '#5A3E05' : '#083340';
  ctx.beginPath();
  ctx.moveTo(cx, y - gr * 0.85 - 1.5);
  ctx.lineTo(cx + gr * 1.15 + 1.5, y);
  ctx.lineTo(cx, y + gr * 0.85 + 1.5);
  ctx.lineTo(cx - gr * 1.15 - 1.5, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = gemCol;
  ctx.beginPath();
  ctx.moveTo(cx, y - gr * 0.82);
  ctx.lineTo(cx + gr * 1.1, y);
  ctx.lineTo(cx, y + gr * 0.82);
  ctx.lineTo(cx - gr * 1.1, y);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(cx, y - gr * 0.42);
  ctx.lineTo(cx + gr * 0.52, y);
  ctx.lineTo(cx, y + gr * 0.42);
  ctx.lineTo(cx - gr * 0.52, y);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawNoteBar(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  lane: number,
  width: number,
  proj: number,
  kind: 'tap' | 'crit' | 'flick' | 'critFlick' | 'slide',
  pal: SkinPalette,
  noteScale: number,
  faction: Faction,
  skin: NoteSkinId
) {
  const pad = 0.045;
  const pL = laneToScreen(layout, lane + pad, proj);
  const pR = laneToScreen(layout, lane + width - pad, proj);
  const bw = Math.max(6, pR.x - pL.x);
  const bh = Math.max(4, (15.5 * pL.scale + 2.5) * noteScale);
  const y = pL.y - bh * 0.5;
  const r = Math.min(bh * 0.44, 6.5 * pL.scale + 1.2);

  let fill = pal.tapFill;
  let top = pal.tapTop;
  let edge = pal.tapEdge;
  if (kind === 'crit' || kind === 'critFlick') {
    fill = pal.critFill; top = pal.critTop; edge = pal.critEdge;
  } else if (kind === 'flick') {
    fill = pal.flickFill; top = pal.flickTop; edge = pal.flickEdge;
  } else if (kind === 'slide') {
    fill = pal.slideFill; top = pal.slideTop; edge = pal.slideEdge;
  }

  ctx.save();
  // Drop thickness bevel
  ctx.fillStyle = edge;
  roundRectPath(ctx, pL.x - 1.2, y - 0.6, bw + 2.4, bh + Math.max(1.8, 3.6 * pL.scale), r + 1);
  ctx.fill();

  // Jewel body gradient
  const g = ctx.createLinearGradient(0, y, 0, y + bh);
  g.addColorStop(0, top);
  g.addColorStop(0.28, fill);
  g.addColorStop(0.84, fill);
  g.addColorStop(1, edge);
  ctx.fillStyle = g;
  roundRectPath(ctx, pL.x, y, bw, bh, r);
  ctx.fill();

  // Arcaea-like diagonal crystal facet sheen on aurora & soulforger skins
  if (pal.prismFacet && bw > 22 && pL.scale > 0.3) {
    ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
    const mx = (pL.x + pR.x) * 0.5;
    ctx.beginPath();
    ctx.moveTo(mx - bw * 0.22, y + 1);
    ctx.lineTo(mx + bw * 0.08, y + 1);
    ctx.lineTo(mx - bw * 0.04, y + bh - 1);
    ctx.lineTo(mx - bw * 0.30, y + bh - 1);
    ctx.closePath();
    ctx.fill();
  }

  // Top specular razor highlight
  ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
  const inset = Math.min(7, bw * 0.11);
  ctx.fillRect(pL.x + inset, y + Math.max(1, bh * 0.13), Math.max(2, bw - inset * 2), Math.max(1.3, bh * 0.22));

  // Decorative side clasps
  if (pL.scale > 0.32 && bw > 22) {
    const capCol =
      kind === 'crit' || kind === 'critFlick'
        ? '#FFFBE6'
        : skin === 'ivory'
        ? '#B89452'
        : skin === 'soulforger' && kind === 'tap' && faction === 'marx'
        ? '#F9C48A'
        : 'rgba(255,255,255,0.72)';
    ctx.fillStyle = capCol;
    const cw = Math.max(2.4, 3.8 * pL.scale);
    ctx.fillRect(pL.x + 2.6, y + bh * 0.22, cw, bh * 0.56);
    ctx.fillRect(pR.x - 2.6 - cw, y + bh * 0.22, cw, bh * 0.56);
  }
  ctx.restore();
}

function drawFlickArrow(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  lane: number,
  width: number,
  proj: number,
  dir: FlickDir,
  critical: boolean,
  pal: SkinPalette,
  now: number
) {
  const c = laneToScreen(layout, lane + width * 0.5, proj);
  const s = c.scale;
  if (s < 0.15) return;

  const bob = Math.sin(now * 14) * 3.8 * s;
  const aw = Math.max(11, Math.min(36, (16 + width * 2.3) * s));
  const ah = Math.max(8, 18 * s);
  const ay = c.y - (17 * s + 5) - bob;
  const tilt = dir === 'left' ? -0.46 : dir === 'right' ? 0.46 : 0;

  ctx.save();
  ctx.translate(c.x, ay);
  ctx.rotate(tilt);

  ctx.fillStyle = critical ? '#5A3E05' : '#580D18';
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.92 - 2.2);
  ctx.lineTo(aw * 0.7 + 2.2, ah * 0.35 + 2.2);
  ctx.lineTo(0, ah * 0.02 + 2.2);
  ctx.lineTo(-aw * 0.7 - 2.2, ah * 0.35 + 2.2);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = critical ? '#FFE88A' : pal.flickArrow;
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.88);
  ctx.lineTo(aw * 0.66, ah * 0.32);
  ctx.lineTo(0, -ah * 0.05);
  ctx.lineTo(-aw * 0.66, ah * 0.32);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.56);
  ctx.lineTo(aw * 0.35, ah * 0.12);
  ctx.lineTo(0, -ah * 0.12);
  ctx.lineTo(-aw * 0.35, ah * 0.12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawHitEffects(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  effects: HitEffect[],
  style: HitFxStyleId,
  now: number
) {
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  for (const fx of effects) {
    const u = (now - fx.born) / fx.dur;
    if (u < 0 || u > 1) continue;
    const ease = 1 - Math.pow(1 - u, 3);
    const alpha = 1 - u;
    const pt = laneToScreen(layout, fx.lane, 1.0);
    const baseR = Math.max(24, (fx.width / 12) * layout.halfJudge * 0.92);
    const isCrit = fx.kind === 'crit' || fx.kind === 'critFlick';
    const isFlick = fx.kind === 'flick' || fx.kind === 'critFlick';

    // Faction-responsive tint in 'ember' mode
    const col =
      style === 'ember' && !isCrit
        ? fx.faction === 'marx' ? '#FF8759' : fx.faction === 'dmitri' ? '#66D0FF' : fx.color
        : fx.color;

    if (fx.kind === 'tick' || fx.kind === 'trace') {
      const r = baseR * (0.42 + ease * 0.65);
      ctx.strokeStyle = hexAlpha(col, alpha * 0.85);
      ctx.lineWidth = fx.kind === 'trace' ? 2.4 : 1.8;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, r, r * 0.38, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (fx.kind === 'trace') {
        const dr = 14 * (1 - u * 0.5);
        ctx.fillStyle = hexAlpha('#FFFFFF', alpha * 0.8);
        ctx.beginPath();
        ctx.moveTo(pt.x, pt.y - dr);
        ctx.lineTo(pt.x + dr, pt.y);
        ctx.lineTo(pt.x, pt.y + dr * 0.6);
        ctx.lineTo(pt.x - dr, pt.y);
        ctx.closePath();
        ctx.fill();
      }
      continue;
    }

    // Primary perspective shockwave ring
    const rx = baseR * (0.62 + ease * (isCrit ? 1.55 : style === 'clean' ? 0.72 : 1.08));
    const ry = rx * 0.36;
    ctx.strokeStyle = hexAlpha(col, alpha * 0.92);
    ctx.lineWidth = (isCrit ? 4.4 : 2.8) * (1 - u * 0.55);
    ctx.beginPath();
    ctx.ellipse(pt.x, pt.y, rx, ry, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Inner bright flare core
    const dr = (isCrit ? 36 : 22) * (1 - u * 0.35);
    ctx.fillStyle = hexAlpha('#FFFFFF', alpha * 0.82);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y - dr * 0.88);
    ctx.lineTo(pt.x + dr * 1.18, pt.y);
    ctx.lineTo(pt.x, pt.y + dr * 0.52);
    ctx.lineTo(pt.x - dr * 1.18, pt.y);
    ctx.closePath();
    ctx.fill();

    if (style === 'clean') continue;

    // Secondary delayed concentric ripple ('festival' & 'ember')
    if ((style === 'festival' || style === 'ember') && u > 0.08) {
      const u2 = (u - 0.08) / 0.92;
      const rx2 = baseR * (0.5 + u2 * (isCrit ? 1.9 : 1.35));
      ctx.strokeStyle = hexAlpha('#FFF9E2', (1 - u2) * (isCrit ? 0.62 : 0.36));
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(pt.x, pt.y, rx2, rx2 * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Eight-pointed golden starburst lens flare on 'festival'
    if (style === 'festival') {
      const rayL = (isCrit ? 76 : 42) * (0.35 + ease * 0.75);
      ctx.strokeStyle = hexAlpha(isCrit ? '#FFF0B2' : col, alpha * 0.75);
      ctx.lineWidth = isCrit ? 2.4 : 1.5;
      ctx.beginPath();
      ctx.moveTo(pt.x - rayL * 1.25, pt.y);
      ctx.lineTo(pt.x + rayL * 1.25, pt.y);
      ctx.moveTo(pt.x, pt.y - rayL * 0.9);
      ctx.lineTo(pt.x, pt.y + rayL * 0.32);
      if (isCrit) {
        const d = rayL * 0.56;
        ctx.moveTo(pt.x - d, pt.y - d * 0.75);
        ctx.lineTo(pt.x + d, pt.y + d * 0.45);
        ctx.moveTo(pt.x + d, pt.y - d * 0.75);
        ctx.lineTo(pt.x - d, pt.y + d * 0.45);
      }
      ctx.stroke();
    }

    // Geometric rotating astrolabe/axiom circle on 'axiom' style (and on Critical in 'festival')
    if (style === 'axiom' || (isCrit && style === 'festival')) {
      const ar = (isCrit ? 54 : 36) * (0.45 + ease * 0.75);
      ctx.save();
      ctx.translate(pt.x, pt.y);
      ctx.scale(1, 0.46);
      ctx.rotate(ease * Math.PI * 0.45);
      ctx.strokeStyle = hexAlpha(isCrit ? '#FFE79A' : col, alpha * 0.78);
      ctx.lineWidth = isCrit ? 2.2 : 1.6;
      // Inscribed rotating square/hexagon prism
      const sides = isCrit ? 6 : 4;
      ctx.beginPath();
      for (let s = 0; s <= sides; s++) {
        const a = (s / sides) * Math.PI * 2;
        const x = Math.cos(a) * ar;
        const y = Math.sin(a) * ar;
        if (s === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }

    // Rising vertical light pillar (CHUNITHM / PJSK Critical feel!)
    const colH = (isCrit ? 145 : 78) + ease * (isCrit ? 120 : 52);
    const cg = ctx.createLinearGradient(0, pt.y, 0, pt.y - colH);
    cg.addColorStop(0, hexAlpha(isCrit ? '#FFE89A' : col, alpha * (isCrit ? 0.68 : 0.32)));
    cg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = cg;
    ctx.fillRect(pt.x - baseR * 0.48, pt.y - colH, baseR * 0.96, colH);

    // Flick directional wind blade arc
    if (isFlick) {
      const dx = fx.dir === 'left' ? -58 : fx.dir === 'right' ? 58 : 0;
      const dy = -82;
      ctx.strokeStyle = hexAlpha(isCrit ? '#FFE88A' : col, alpha * 0.95);
      ctx.lineWidth = 3.4 * (1 - u * 0.55);
      ctx.beginPath();
      ctx.moveTo(pt.x + dx * ease * 0.25 - 24, pt.y + dy * ease + 12);
      ctx.lineTo(pt.x + dx * ease, pt.y + dy * ease - 20);
      ctx.lineTo(pt.x + dx * ease * 0.25 + 24, pt.y + dy * ease + 12);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function drawSlashes(ctx: CanvasRenderingContext2D, slashes: SlashEffect[], now: number) {
  if (slashes.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const sl of slashes) {
    const u = (now - sl.born) / sl.dur;
    if (u < 0 || u > 1) continue;
    const alpha = 1 - u;
    ctx.strokeStyle = hexAlpha(sl.color, alpha * 0.95);
    ctx.lineWidth = 5.5 * (1 - u);
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(sl.x0, sl.y0);
    ctx.lineTo(sl.x1, sl.y1);
    ctx.stroke();
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`;
    ctx.lineWidth = 2.0 * (1 - u);
    ctx.beginPath();
    ctx.moveTo(sl.x0, sl.y0);
    ctx.lineTo(sl.x1, sl.y1);
    ctx.stroke();
  }
  ctx.restore();
}

function drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]) {
  if (particles.length === 0) return;
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const p of particles) {
    const a = p.alpha * (1 - p.life / p.maxLife);
    if (a <= 0.02) continue;
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = hexAlpha(p.color, a);
    const s = p.size;
    if (p.shape === 'diamond') {
      ctx.beginPath();
      ctx.moveTo(0, -s); ctx.lineTo(s * 0.68, 0); ctx.lineTo(0, s); ctx.lineTo(-s * 0.68, 0);
      ctx.closePath(); ctx.fill();
    } else if (p.shape === 'star') {
      ctx.beginPath();
      ctx.moveTo(0, -s * 1.5); ctx.lineTo(s * 0.35, -s * 0.35);
      ctx.lineTo(s * 1.5, 0); ctx.lineTo(s * 0.35, s * 0.35);
      ctx.lineTo(0, s * 1.5); ctx.lineTo(-s * 0.35, s * 0.35);
      ctx.lineTo(-s * 1.5, 0); ctx.lineTo(-s * 0.35, -s * 0.35);
      ctx.closePath(); ctx.fill();
    } else if (p.shape === 'dot') {
      ctx.beginPath();
      ctx.arc(0, 0, s * 0.65, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.fillRect(-s * 0.38, -s * 1.55, s * 0.76, s * 3.1);
    }
    ctx.restore();
  }
  ctx.restore();
}

function drawBrassCompassCursor(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  st: RenderState,
  fc: { rim: string },
  now: number
) {
  if (st.mouseTrail.length >= 2) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    for (let i = 1; i < st.mouseTrail.length; i++) {
      const a = st.mouseTrail[i - 1];
      const b = st.mouseTrail[i];
      const age = now - b.t;
      if (age > 0.18) continue;
      const al = (1 - age / 0.18) * (st.mouseDown ? 0.78 : 0.4);
      const pa = laneToScreen(layout, a.lane, 1.0);
      const pb = laneToScreen(layout, b.lane, 1.0);
      ctx.strokeStyle = st.mouseDown ? `rgba(158, 234, 255, ${al})` : `rgba(235, 198, 118, ${al})`;
      ctx.lineWidth = (st.mouseDown ? 6 : 2.8) * (1 - age / 0.18);
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    }
    ctx.restore();
  }
  const pt = laneToScreen(layout, st.mouseLane, 1.0);
  ctx.save();
  ctx.translate(pt.x, pt.y);
  ctx.strokeStyle = st.mouseDown ? '#9EEAFF' : fc.rim;
  ctx.lineWidth = st.mouseDown ? 2.4 : 1.6;
  ctx.beginPath(); ctx.arc(0, 0, st.mouseDown ? 18 : 13, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = st.mouseDown ? '#FFFFFF' : '#F4D788';
  ctx.beginPath();
  ctx.moveTo(0, -19); ctx.lineTo(5.2, 0); ctx.lineTo(0, 14); ctx.lineTo(-5.2, 0);
  ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawVirtualFingers(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  fingers: VirtualFinger[],
  isPc: boolean,
  now: number
) {
  ctx.save();
  for (const f of fingers) {
    if (f.alpha <= 0.04) continue;
    const pt = laneToScreen(layout, f.lane, 1.0);
    const isLeft = f.id.startsWith('L');
    const col = f.critical ? '#F7D472' : isLeft ? '#F08860' : '#68CEFF';
    const r = (f.holding ? 24 : 20) + (f.holding ? Math.sin(now * 22) * 1.8 : 0);

    ctx.globalAlpha = f.alpha;
    ctx.fillStyle = hexAlpha(col, f.holding ? 0.36 : 0.24);
    ctx.strokeStyle = col;
    ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(pt.x, pt.y + (isPc ? -2 : 4), r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(pt.x, pt.y + (isPc ? -2 : 4), 4.4, 0, Math.PI * 2); ctx.fill();

    if (!isPc) {
      ctx.font = '700 12px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const ty = pt.y + 36;
      ctx.fillStyle = 'rgba(12, 10, 10, 0.88)';
      roundRectPath(ctx, pt.x - 15, ty - 10, 30, 20, 10);
      ctx.fill();
      ctx.strokeStyle = hexAlpha(col, 0.82);
      ctx.lineWidth = 1.2;
      ctx.stroke();
      ctx.fillStyle = col;
      ctx.fillText(f.id, pt.x, ty + 0.5);
    }
  }
  ctx.restore();
}

function drawComboAndJudge(
  ctx: CanvasRenderingContext2D,
  layout: LayoutMetrics,
  st: RenderState,
  isPortrait: boolean,
  fever: number,
  now: number
) {
  const { cx, yTop, yJudge, halfJudge } = layout;
  const span = yJudge - yTop;

  // COMBO COUNTER
  if (st.combo >= 3) {
    const cy = yTop + span * (isPortrait ? 0.32 : 0.35);
    const numSize = Math.round(Math.max(42, Math.min(76, halfJudge * (isPortrait ? 0.27 : 0.175))));
    const bump = st.banner ? Math.max(0, 1 - (now - st.banner.born) / 0.11) : 0;
    const sc = 1 + bump * 0.095;

    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Subtle glowing filigree wings flanking high combos (>= 50!)
    if (fever >= 1) {
      const wingW = Math.min(90, 32 + fever * 14);
      const wingAlpha = 0.22 + fever * 0.09;
      ctx.strokeStyle = st.apAlive ? `rgba(250, 224, 138, ${wingAlpha})` : `rgba(140, 220, 255, ${wingAlpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-numSize * 0.72, -numSize * 0.56);
      ctx.lineTo(-numSize * 0.72 - wingW, -numSize * 0.56);
      ctx.moveTo(numSize * 0.72, -numSize * 0.56);
      ctx.lineTo(numSize * 0.72 + wingW, -numSize * 0.56);
      ctx.stroke();
    }

    ctx.font = `700 ${Math.max(12, Math.round(numSize * 0.19))}px "Cinzel", serif`;
    ctx.fillStyle = st.apAlive
      ? 'rgba(252, 226, 138, 0.80)'
      : st.fcAlive
      ? 'rgba(158, 230, 255, 0.78)'
      : 'rgba(232, 224, 208, 0.60)';
    ctx.fillText('C O M B O', 0, -numSize * 0.56);

    ctx.font = `800 ${numSize}px "JetBrains Mono", monospace`;
    ctx.lineWidth = 5.5;
    ctx.strokeStyle = 'rgba(8, 7, 9, 0.58)';
    ctx.strokeText(String(st.combo), 0, 0);

    const cg = ctx.createLinearGradient(0, -numSize * 0.48, 0, numSize * 0.48);
    if (st.apAlive) {
      cg.addColorStop(0, 'rgba(255, 253, 236, 0.94)');
      cg.addColorStop(0.52, 'rgba(248, 212, 114, 0.90)');
      cg.addColorStop(1, 'rgba(164, 232, 255, 0.88)');
    } else if (st.fcAlive) {
      cg.addColorStop(0, 'rgba(242, 252, 255, 0.90)');
      cg.addColorStop(1, 'rgba(116, 208, 252, 0.85)');
    } else {
      cg.addColorStop(0, 'rgba(246, 240, 228, 0.82)');
      cg.addColorStop(1, 'rgba(202, 192, 176, 0.72)');
    }
    ctx.fillStyle = cg;
    ctx.fillText(String(st.combo), 0, 0);
    ctx.restore();
  }

  // JUDGMENT TEXT
  const jy = yTop + span * (isPortrait ? 0.67 : 0.70);
  if (st.banner) {
    const age = now - st.banner.born;
    if (age < 0.52) {
      const pop = age < 0.055 ? 0.8 + (age / 0.055) * 0.27 : age < 0.14 ? 1.07 - ((age - 0.055) / 0.085) * 0.07 : 1;
      const alpha = age > 0.36 ? Math.max(0, 1 - (age - 0.36) / 0.16) : 1;
      const jSize = Math.round(Math.max(20, Math.min(31, halfJudge * (isPortrait ? 0.12 : 0.074))));

      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(cx, jy);
      ctx.scale(pop, pop);
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      if (st.settings.showFastLate && st.banner.fastLate && !st.autoPlay) {
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.fillStyle = st.banner.fastLate === 'FAST' ? '#7AD4FF' : '#FF8A75';
        ctx.fillText(`${st.banner.fastLate} ${st.banner.ms > 0 ? `+${st.banner.ms}` : st.banner.ms}ms`, 0, -jSize * 0.94);
      }

      ctx.font = `900 ${jSize}px "Cinzel", serif`;
      ctx.lineWidth = 4.8;
      ctx.strokeStyle = 'rgba(7, 6, 8, 0.84)';
      ctx.strokeText(st.banner.judge, 0, 0);

      if (st.banner.judge === 'PERFECT') {
        const g = ctx.createLinearGradient(-74, -10, 74, 10);
        if (st.banner.critical) {
          g.addColorStop(0, '#FFF8D2'); g.addColorStop(0.5, '#FAD466'); g.addColorStop(1, '#FFF8D2');
        } else {
          g.addColorStop(0, '#FFEAB0'); g.addColorStop(0.5, '#FFFFFF'); g.addColorStop(1, '#ACEAFF');
        }
        ctx.fillStyle = g;
      } else if (st.banner.judge === 'GREAT') ctx.fillStyle = '#FF93B8';
      else if (st.banner.judge === 'GOOD') ctx.fillStyle = '#6CE6C0';
      else if (st.banner.judge === 'BAD') ctx.fillStyle = '#A4B0FF';
      else ctx.fillStyle = '#B0B4BC';

      ctx.fillText(st.banner.judge, 0, 0);
      ctx.restore();
    }
  }

  // LIVE TIMING ERROR BAR (osu! / Arcaea / IIDX style ultra-crisp micro-gauge!)
  if (st.settings.showErrorBar && !st.autoPlay && st.recentErrors.length > 0) {
    const barW = Math.min(180, halfJudge * 0.56);
    const by = jy + 26;
    ctx.save();
    // Base translucent scale (-135..+135ms)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(cx - barW * 0.5, by - 1, barW, 2);
    // GREAT zone
    const gw = barW * (85 / 135);
    ctx.fillStyle = 'rgba(255, 147, 184, 0.25)';
    ctx.fillRect(cx - gw * 0.5, by - 1.5, gw, 3);
    // PERFECT zone
    const pw = barW * (45 / 135);
    ctx.fillStyle = 'rgba(248, 212, 114, 0.50)';
    ctx.fillRect(cx - pw * 0.5, by - 2, pw, 4);
    // Center 0ms hairline
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(cx - 0.8, by - 5.5, 1.6, 11);

    for (const tk of st.recentErrors) {
      const age = now - tk.born;
      if (age > 2.4) continue;
      const al = Math.max(0, 1 - age / 2.4) * 0.92;
      const u = Math.max(-1, Math.min(1, tk.ms / 135));
      const tx = cx + u * (barW * 0.5);
      ctx.fillStyle =
        tk.judge === 'PERFECT' ? `rgba(255, 232, 142, ${al})` :
        tk.ms < 0 ? `rgba(110, 212, 255, ${al})` :
        `rgba(255, 134, 112, ${al})`;
      ctx.fillRect(tx - 1, by - 4.5, 2, 9);
    }
    ctx.restore();
  }
}

/**
 * LIVE MINI 3D STAGE PREVIEW used inside Settings Studio so players actually SEE
 * note speed, skin, thickness, width, judge-line height, hit FX style & bg brightness live!
 */
export function renderMiniPreview(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  settings: GameSettings,
  tSec: number,
  bgImg?: HTMLImageElement
): void {
  const layout = computeLayout(w, h, false, settings.laneWidthScale, settings.judgeLineOffset * 0.5);
  const pal = getPalette(settings.noteSkin);
  const approachSec = getApproachSec(settings.noteSpeed);
  const fc = { left: '#E46342', right: '#4AB6F2', rim: '#E8C570' };

  ctx.fillStyle = '#0A090C';
  ctx.fillRect(0, 0, w, h);

  if (bgImg && bgImg.complete && bgImg.naturalWidth > 0) {
    ctx.save();
    ctx.globalAlpha = settings.bgBrightness;
    drawCoverImage(ctx, bgImg, w, h, 1.03);
    ctx.restore();
  }

  const vig = ctx.createRadialGradient(layout.cx, h * 0.45, 18, layout.cx, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(10,9,12,0.12)');
  vig.addColorStop(1, 'rgba(6,5,8,0.88)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  // Perspective lane
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(layout.cx - layout.halfTop, layout.yTop);
  ctx.lineTo(layout.cx + layout.halfTop, layout.yTop);
  ctx.lineTo(layout.cx + layout.halfBottom, layout.yBottom);
  ctx.lineTo(layout.cx - layout.halfBottom, layout.yBottom);
  ctx.closePath();
  ctx.fillStyle = `rgba(10, 10, 15, ${settings.laneOpacity})`;
  ctx.fill();
  ctx.clip();

  for (let u = 2; u <= 10; u += 2) {
    const t = laneToScreen(layout, u, 0);
    const b = laneToScreen(layout, u, 1.2);
    ctx.strokeStyle = u === 6 ? 'rgba(229,195,118,0.38)' : 'rgba(240,232,216,0.16)';
    ctx.lineWidth = u === 6 ? 1.4 : 0.9;
    ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  // Judge bar
  const jg = ctx.createLinearGradient(layout.cx - layout.halfJudge, 0, layout.cx + layout.halfJudge, 0);
  jg.addColorStop(0, '#E46342'); jg.addColorStop(0.5, '#FFFDF5'); jg.addColorStop(1, '#4AB6F2');
  ctx.fillStyle = jg;
  ctx.fillRect(layout.cx - layout.halfJudge, layout.yJudge - 2.2, layout.halfJudge * 2, 4.4);

  // Looping 2.727s (1 bar @ 88 BPM!) demo sequence showcasing TAP, CRIT, TRACE, FLICK & curved SLIDE!
  const loop = 2.7272;
  const lt = tSec % loop;
  const demoNotes: { t: number; lane: number; w: number; kind: 'tap' | 'crit' | 'flick' | 'trace'; dir?: FlickDir }[] = [
    { t: 0.0, lane: 0, w: 2, kind: 'crit' },
    { t: 0.0, lane: 10, w: 2, kind: 'crit' },
    { t: 0.34, lane: 4, w: 2, kind: 'tap' },
    { t: 0.68, lane: 2, w: 2, kind: 'tap' },
    { t: 0.68, lane: 8, w: 2, kind: 'tap' },
    { t: 1.02, lane: 6, w: 2, kind: 'trace' },
    { t: 1.36, lane: 4, w: 4, kind: 'flick', dir: 'up' },
    { t: 1.70, lane: 2, w: 2, kind: 'trace' },
    { t: 2.04, lane: 8, w: 2, kind: 'tap' },
    { t: 2.38, lane: 2, w: 2, kind: 'flick', dir: 'left' },
    { t: 2.38, lane: 8, w: 2, kind: 'flick', dir: 'right' },
  ];

  // Demo curved slide
  const slideStart = 1.65;
  const slideEnd = 2.28;
  for (const wrap of [-loop, 0, loop]) {
    const ss = slideStart + wrap;
    const se = slideEnd + wrap;
    if (ss <= lt + approachSec && se >= lt) {
      const dummy: SlideNote = {
        id: 1, type: 'slide', time: ss, endTime: se, lane: 0, width: 2, critical: false,
        endFlick: null, faction: 'chorus', ticks: [{ time: (ss + se) * 0.5, lane: 2, width: 2 }],
        points: [
          { time: ss, lane: 0, width: 2, ease: 'inOut' },
          { time: (ss + se) * 0.5, lane: 2, width: 2, ease: 'inOut' },
          { time: se, lane: 0, width: 2, ease: 'inOut' },
        ],
      };
      drawSlideRibbon(ctx, layout, dummy, { judged: false, missed: false, headJudged: lt >= ss, holding: lt >= ss && lt <= se, everHeld: true, missedHoldTime: 0, ticksJudged: [lt >= (ss + se) * 0.5], tailJudged: false, broken: false }, lt, approachSec, pal, tSec, settings.mirrorMode);
      drawSlideCaps(ctx, layout, dummy, { judged: false, missed: false, headJudged: lt >= ss, holding: lt >= ss && lt <= se, everHeld: true, missedHoldTime: 0, ticksJudged: [lt >= (ss + se) * 0.5], tailJudged: false, broken: false }, lt, approachSec, pal, settings.noteScale, tSec, settings.mirrorMode, settings.noteSkin);
    }
  }

  // Sim-lines & single demo notes + simulated hit bursts!
  const fakeFx: HitEffect[] = [];
  for (const wrap of [-loop, 0, loop]) {
    if (settings.showSimLines) {
      for (const pairT of [0.0, 0.68, 2.38]) {
        const dt = pairT + wrap - lt;
        if (dt > 0 && dt < approachSec) {
          const pr = projectDepth(dt, approachSec);
          const l1 = pairT === 0 ? 1 : 3;
          const l2 = pairT === 0 ? 11 : 9;
          const pL = laneToScreen(layout, l1, pr);
          const pR = laneToScreen(layout, l2, pr);
          ctx.strokeStyle = pairT === 0 ? 'rgba(255,242,184,0.85)' : 'rgba(244,250,255,0.68)';
          ctx.lineWidth = 1.4 + pr * 2;
          ctx.beginPath(); ctx.moveTo(pL.x, pL.y); ctx.lineTo(pR.x, pR.y); ctx.stroke();
        }
      }
    }
    for (const dn of demoNotes) {
      const nt = dn.t + wrap;
      const dt = nt - lt;
      const lane = settings.mirrorMode ? 12 - dn.lane - dn.w : dn.lane;
      if (dt >= 0 && dt <= approachSec) {
        const pr = projectDepth(dt, approachSec);
        if (dn.kind === 'trace') {
          drawTraceNote(ctx, layout, lane, dn.w, pr, false, pal, settings.noteScale, tSec);
        } else if (dn.kind === 'flick') {
          drawNoteBar(ctx, layout, lane, dn.w, pr, 'flick', pal, settings.noteScale, 'chorus', settings.noteSkin);
          drawFlickArrow(ctx, layout, lane, dn.w, pr, dn.dir ?? 'up', false, pal, tSec);
        } else {
          drawNoteBar(ctx, layout, lane, dn.w, pr, dn.kind, pal, settings.noteScale, 'chorus', settings.noteSkin);
        }
      } else if (dt < 0 && dt > -0.34) {
        fakeFx.push({
          lane: lane + dn.w * 0.5,
          width: dn.w,
          born: tSec + dt,
          dur: dn.kind === 'crit' ? 0.34 : 0.25,
          color: dn.kind === 'crit' ? '#F7D472' : dn.kind === 'flick' ? '#FF7582' : dn.kind === 'trace' ? '#A6ECFF' : '#7FD6FF',
          kind: dn.kind,
          dir: dn.dir,
          faction: lane < 6 ? 'marx' : 'dmitri',
        });
      }
    }
  }
  ctx.restore();

  drawSideRails(ctx, layout, fc, 0.25, true, true, 2, tSec);
  drawHitEffects(ctx, layout, fakeFx, settings.hitFxStyle, tSec);
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h - rr);
  ctx.quadraticCurveTo(x + w, y + h, x + w - rr, y + h);
  ctx.lineTo(x + rr, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - rr);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.closePath();
}

function hexAlpha(hex: string, a: number): string {
  const clamped = Math.max(0, Math.min(1, a));
  if (hex.startsWith('rgba') || hex.startsWith('rgb')) return hex;
  const h = hex.replace('#', '');
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${clamped.toFixed(3)})`;
}
