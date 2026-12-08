import {
  BAR_LINES,
  type BuiltChart,
  type FingerId,
  type FlickDir,
  type HoldNote,
  type NoteKind,
  type SectionMood,
  type SingleNote,
  interpolateHoldAt,
} from '../data/chartData';
import type { GameSettings, NoteSkinId } from '../types/game';
import type { ParticleSystem } from './particles';

export interface StageGeometry {
  w: number;
  h: number;
  cx: number;
  horizonY: number;
  judgeY: number;
  topHalfW: number;
  botHalfW: number;
  bottomY: number;
  isPortrait: boolean;
}

export interface VirtualFingerVisual {
  id: FingerId;
  laneX: number;     // 0..12
  active: boolean;   // currently touching
  pressAge: number;  // bounce animation
  holding: boolean;
  flickAge: number;
  flickDir: FlickDir;
}

export interface HoldRuntimeState {
  headJudged: boolean;
  headMissed: boolean;
  tailJudged: boolean;
  active: boolean;       // finger currently holding inside corridor
  everHit: boolean;
  ticksJudged: Uint8Array;
}

export interface RenderState {
  chart: BuiltChart;
  time: number;          // audio-synced + offset-adjusted chart time
  approachTime: number;  // seconds from horizon to judge line
  settings: GameSettings;
  mood: SectionMood;
  combo: number;
  comboTier: 'ap' | 'fc' | 'normal';
  singleJudged: Uint8Array;
  holdStates: HoldRuntimeState[];
  laneGlow: Float32Array;       // length 12, 0..1
  laneGlowColor: string[];      // length 12
  laneTouch: Uint8Array;        // length 12, active pointer press
  recentDeltas: number[];       // last 24 hit errors in ms for sync meter
  particles: ParticleSystem;
  virtualFingers?: VirtualFingerVisual[];
  bgImages: {
    day: HTMLImageElement | null;
    bridge: HTMLImageElement | null;
    midnight: HTMLImageElement | null;
  };
  isAuto: boolean;
  bridgeBlend: number; // 0..1 smooth crossfade into twilight hall
}

const PERSP_K = 2.68;
const RAW_FAR = 1 / (1 + PERSP_K);

export function computeGeometry(w: number, h: number): StageGeometry {
  const isPortrait = w < h * 1.05;
  const cx = w * 0.5;
  const horizonY = isPortrait ? h * 0.215 : h * 0.145;
  const judgeY = isPortrait ? h * 0.79 : h * 0.822;
  const botHalfW = isPortrait ? w * 0.488 : Math.min(w * 0.462, h * 0.815);
  const topHalfW = botHalfW * (isPortrait ? 0.23 : 0.195);
  const bottomY = h * 1.04;
  return { w, h, cx, horizonY, judgeY, topHalfW, botHalfW, bottomY, isPortrait };
}

// Project normalized depth z (0 = judge line, 1 = horizon, <0 = slightly past judge line)
export function projectZ(geo: StageGeometry, z: number): { y: number; halfW: number; scale: number } {
  const clampedZ = Math.max(-0.24, Math.min(1.4, z));
  const raw = 1 / (1 + PERSP_K * clampedZ);
  const scale = (raw - RAW_FAR) / (1 - RAW_FAR); // 1 at z=0, 0 at z=1, >1 when z<0
  const y = geo.horizonY + (geo.judgeY - geo.horizonY) * scale;
  const halfW = geo.topHalfW + (geo.botHalfW - geo.topHalfW) * scale;
  return { y, halfW, scale: Math.max(0.06, scale) };
}

export function laneToX(cx: number, halfW: number, lane: number): number {
  return cx + ((lane - 6) / 6) * halfW;
}

export function screenToLane(geo: StageGeometry, clientX: number, clientY: number): number {
  // Gently adapt to y along the lower trapezoid so tapping slightly above or below judge line maps naturally!
  const tY = Math.max(0.42, Math.min(1.12, (clientY - geo.horizonY) / Math.max(1, geo.judgeY - geo.horizonY)));
  const halfW = geo.topHalfW + (geo.botHalfW - geo.topHalfW) * tY;
  const raw = 6 + ((clientX - geo.cx) / Math.max(1, halfW)) * 6;
  return Math.max(-1.6, Math.min(13.6, raw));
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, w: number, h: number, scaleBoost = 1) {
  const iw = img.naturalWidth || img.width;
  const ih = img.naturalHeight || img.height;
  if (!iw || !ih) return;
  const sc = Math.max(w / iw, h / ih) * scaleBoost;
  const dw = iw * sc;
  const dh = ih * sc;
  ctx.drawImage(img, (w - dw) * 0.5, (h - dh) * 0.5, dw, dh);
}

interface SkinColors {
  tap: [string, string, string, string];     // topHi, mid, bot, sideRim
  crit: [string, string, string, string];
  flick: [string, string, string, string];
  cflick: [string, string, string, string];
  trace: [string, string];
  ctrace: [string, string];
  holdFill: [string, string];
  holdCritFill: [string, string];
  holdEdge: string;
  holdCritEdge: string;
  innerBorder: string;
}

const SKINS: Record<NoteSkinId, SkinColors> = {
  prism: {
    tap:    ['#E0F2FE', '#38BDF8', '#0284C7', '#0369A1'],
    crit:   ['#FEFCE8', '#FBBF24', '#D97706', '#92400E'],
    flick:  ['#FFE4E6', '#FB7185', '#E11D48', '#9F1239'],
    cflick: ['#FEF9C3', '#FACC15', '#EA580C', '#9A3412'],
    trace:  ['#A78BFA', '#EDE9FE'],
    ctrace: ['#FBBF24', '#FEF9C3'],
    holdFill:     ['rgba(45, 212, 191, 0.72)', 'rgba(13, 148, 136, 0.58)'],
    holdCritFill: ['rgba(253, 224, 71, 0.78)', 'rgba(217, 119, 6, 0.62)'],
    holdEdge:     '#CCFBF1',
    holdCritEdge: '#FEF9C3',
    innerBorder:  'rgba(255, 255, 255, 0.92)',
  },
  sekai: {
    tap:    ['#E0F7FA', '#22D3EE', '#0891B2', '#155E75'],
    crit:   ['#FFFBEB', '#FCD34D', '#F59E0B', '#B45309'],
    flick:  ['#FCE7F3', '#F472B6', '#DB2777', '#9D174D'],
    cflick: ['#FEFCE8', '#FDE047', '#F59E0B', '#B45309'],
    trace:  ['#34D399', '#D1FAE5'],
    ctrace: ['#FCD34D', '#FFFBEB'],
    holdFill:     ['rgba(52, 211, 153, 0.76)', 'rgba(5, 150, 105, 0.62)'],
    holdCritFill: ['rgba(252, 211, 77, 0.80)', 'rgba(245, 158, 11, 0.65)'],
    holdEdge:     '#ECFDF5',
    holdCritEdge: '#FFFBEB',
    innerBorder:  '#FFFFFF',
  },
  honeycomb: {
    tap:    ['#EFF6FF', '#60A5FA', '#2563EB', '#1E40AF'],
    crit:   ['#FFFBEB', '#FBBF24', '#D97706', '#92400E'],
    flick:  ['#FFF1F2', '#FB7185', '#E11D48', '#9F1239'],
    cflick: ['#FEFCE8', '#FACC15', '#EA580C', '#9A3412'],
    trace:  ['#38BDF8', '#E0F2FE'],
    ctrace: ['#FBBF24', '#FEF9C3'],
    holdFill:     ['rgba(96, 165, 250, 0.70)', 'rgba(37, 99, 235, 0.54)'],
    holdCritFill: ['rgba(253, 224, 71, 0.76)', 'rgba(217, 119, 6, 0.58)'],
    holdEdge:     '#DBEAFE',
    holdCritEdge: '#FEF9C3',
    innerBorder:  '#FFFFFF',
  },
  goldleaf: {
    tap:    ['#F8FAFC', '#60A5FA', '#1D4ED8', '#1E3A8A'],
    crit:   ['#FFFDF5', '#F3D27A', '#B8860B', '#713F12'],
    flick:  ['#FFF1F2', '#F43F5E', '#9F1239', '#4C0519'],
    cflick: ['#FFFDF5', '#FDE047', '#CA8A04', '#713F12'],
    trace:  ['#E2E8F0', '#FDE68A'],
    ctrace: ['#FDE68A', '#FFFFFF'],
    holdFill:     ['rgba(56, 189, 248, 0.65)', 'rgba(30, 64, 175, 0.56)'],
    holdCritFill: ['rgba(243, 210, 122, 0.78)', 'rgba(184, 134, 11, 0.64)'],
    holdEdge:     '#FDE68A',
    holdCritEdge: '#FFFFFF',
    innerBorder:  '#FEF3C7',
  },
  crystal: {
    tap:    ['#FFFFFF', '#7DD3FC', '#0EA5E9', '#0369A1'],
    crit:   ['#FFFFFF', '#FDE68A', '#F59E0B', '#B45309'],
    flick:  ['#FFFFFF', '#FDA4AF', '#F43F5E', '#BE123C'],
    cflick: ['#FFFFFF', '#FEF08A', '#F97316', '#C2410C'],
    trace:  ['#C4B5FD', '#FFFFFF'],
    ctrace: ['#FDE68A', '#FFFFFF'],
    holdFill:     ['rgba(125, 211, 252, 0.54)', 'rgba(45, 212, 191, 0.45)'],
    holdCritFill: ['rgba(254, 240, 138, 0.64)', 'rgba(251, 191, 36, 0.50)'],
    holdEdge:     'rgba(255,255,255,0.9)',
    holdCritEdge: '#FFFFFF',
    innerBorder:  'rgba(255,255,255,0.95)',
  },
};

function drawFlickArrow(
  ctx: CanvasRenderingContext2D,
  cx: number,
  y: number,
  noteW: number,
  scale: number,
  dir: FlickDir,
  isCrit: boolean,
  time: number,
) {
  const bob = Math.sin(time * 13) * 2.5 * scale;
  const aw = Math.max(12, Math.min(noteW * 0.48, 42 * scale));
  const ah = Math.max(10, 22 * scale);
  const tilt = dir === 'left' ? -0.44 : (dir === 'right' ? 0.44 : 0);

  ctx.save();
  ctx.translate(cx, y - ah * 0.55 - 4 * scale + bob);
  ctx.rotate(tilt);

  // Subtle shadow prism halo
  ctx.fillStyle = isCrit ? 'rgba(254, 240, 138, 0.42)' : 'rgba(251, 113, 133, 0.42)';
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.82);
  ctx.lineTo(aw * 0.72, ah * 0.34);
  ctx.lineTo(0, ah * 0.08);
  ctx.lineTo(-aw * 0.72, ah * 0.34);
  ctx.closePath();
  ctx.fill();

  // Sharp 3D faceted chevron body
  const g = ctx.createLinearGradient(0, -ah * 0.75, 0, ah * 0.3);
  if (isCrit) {
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, '#FDE047');
    g.addColorStop(1, '#EA580C');
  } else {
    g.addColorStop(0, '#FFFFFF');
    g.addColorStop(0.45, '#FDA4AF');
    g.addColorStop(1, '#E11D48');
  }
  ctx.fillStyle = g;
  ctx.strokeStyle = '#FFFFFF';
  ctx.lineWidth = Math.max(1, 1.5 * scale);
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.68);
  ctx.lineTo(aw * 0.56, ah * 0.28);
  ctx.lineTo(0, -ah * 0.04);
  ctx.lineTo(-aw * 0.56, ah * 0.28);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lower echo chevron
  ctx.globalAlpha = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, -ah * 0.16);
  ctx.lineTo(aw * 0.42, ah * 0.52);
  ctx.lineTo(0, ah * 0.30);
  ctx.lineTo(-aw * 0.42, ah * 0.52);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

function drawSingleBlock(
  ctx: CanvasRenderingContext2D,
  geo: StageGeometry,
  z: number,
  lane: number,
  width: number,
  kind: NoteKind,
  dir: FlickDir,
  finger: FingerId | null,
  simCount: number,
  skin: SkinColors,
  skinId: NoteSkinId,
  settings: GameSettings,
  time: number,
) {
  const { y, halfW, scale } = projectZ(geo, z);
  const pad = 0.06; // delicate separation between adjacent blocks
  const x0 = laneToX(geo.cx, halfW, lane + pad);
  const x1 = laneToX(geo.cx, halfW, lane + width - pad);
  const nw = Math.max(4, x1 - x0);
  const cx = (x0 + x1) * 0.5;

  // Fade gently near far horizon so notes materialize smoothly
  const alpha = z > 0.86 ? Math.max(0, (1 - (z - 0.86) / 0.18)) : (z < -0.1 ? Math.max(0, 1 + (z + 0.1) / 0.14) : 1);
  if (alpha <= 0.02) return;

  ctx.save();
  ctx.globalAlpha = alpha;

  // TRACE / CRITICAL TRACE (APPEND signature slender crystal bar + floating diamond core)
  if (kind === 'trace' || kind === 'ctrace') {
    const [tc1, tc2] = kind === 'ctrace' ? skin.ctrace : skin.trace;
    const th = Math.max(2.2, 6.2 * scale * settings.visual.noteHeightScale);
    ctx.fillStyle = tc1;
    ctx.globalAlpha = alpha * 0.85;
    ctx.beginPath();
    ctx.roundRect(x0, y - th * 0.5, nw, th, th * 0.5);
    ctx.fill();

    ctx.strokeStyle = tc2;
    ctx.lineWidth = Math.max(0.8, 1.4 * scale);
    ctx.stroke();

    // Central faceted crystal octahedron
    const ds = Math.max(4, 11.5 * scale * settings.visual.noteHeightScale);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = tc2;
    ctx.beginPath();
    ctx.moveTo(cx, y - ds);
    ctx.lineTo(cx + ds * 0.78, y);
    ctx.lineTo(cx, y + ds);
    ctx.lineTo(cx - ds * 0.78, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = tc1;
    ctx.lineWidth = Math.max(1, 1.8 * scale);
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.moveTo(cx, y - ds * 0.55);
    ctx.lineTo(cx + ds * 0.42, y);
    ctx.lineTo(cx, y + ds * 0.15);
    ctx.lineTo(cx - ds * 0.42, y);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    return;
  }

  // Standard 3D Note Block (TAP / CRIT / FLICK / CFLICK)
  const nh = Math.max(3.5, 19.5 * scale * settings.visual.noteHeightScale);
  const topY = y - nh * 0.52;
  const radius = Math.min(nh * 0.42, 6.5 * scale);
  const pal = kind === 'crit' ? skin.crit : (kind === 'flick' ? skin.flick : (kind === 'cflick' ? skin.cflick : skin.tap));
  const [cTop, cMid, cBot, cRim] = pal;
  const isCrit = kind === 'crit' || kind === 'cflick';

  // Soft outer aura for Critical notes (and full-stage golden wing aura on Width-12 "全部" Slams!)
  if (isCrit && scale > 0.22) {
    const isFullSlam = width >= 11;
    ctx.fillStyle = isFullSlam
      ? 'rgba(253, 224, 71, 0.44)'
      : (kind === 'cflick' ? 'rgba(250, 204, 21, 0.26)' : 'rgba(251, 191, 36, 0.26)');
    const padGlow = (isFullSlam ? 6.5 : 3.0) * scale;
    ctx.beginPath();
    ctx.roundRect(x0 - padGlow, topY - padGlow, nw + padGlow * 2, nh + padGlow * 2, radius + 3);
    ctx.fill();
  }

  // 3D extruded lower edge shadow
  ctx.fillStyle = cRim;
  ctx.beginPath();
  ctx.roundRect(x0, topY + nh * 0.22, nw, nh * 0.92, radius);
  ctx.fill();

  // Main glossy gradient body
  const bg = ctx.createLinearGradient(0, topY, 0, topY + nh);
  bg.addColorStop(0, cTop);
  bg.addColorStop(0.42, cMid);
  bg.addColorStop(1, cBot);
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(x0, topY, nw, nh, radius);
  ctx.fill();

  // Skin-specific geometric detailing (Prism sheen / Honeycomb lattice / Goldleaf center notch)
  if (skinId === 'prism' || skinId === 'crystal') {
    ctx.save();
    ctx.beginPath();
    ctx.roundRect(x0, topY, nw, nh, radius);
    ctx.clip();
    const sheenX = x0 + nw * (0.18 + 0.55 * (1 - Math.max(0, z)));
    const sg = ctx.createLinearGradient(sheenX - nw * 0.2, topY, sheenX + nw * 0.2, topY + nh);
    sg.addColorStop(0, 'rgba(255,255,255,0)');
    sg.addColorStop(0.5, 'rgba(255,255,255,0.48)');
    sg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = sg;
    ctx.fillRect(x0, topY, nw, nh);
    ctx.restore();
  } else if (skinId === 'honeycomb' && scale > 0.3 && nw >= 24) {
    // Subtle Our Notes hexagonal cell accents
    ctx.save();
    ctx.strokeStyle = 'rgba(255,255,255,0.34)';
    ctx.lineWidth = Math.max(0.8, 1.1 * scale);
    const step = Math.max(10, 16 * scale);
    for (let hx = x0 + step; hx < x1 - step * 0.6; hx += step) {
      ctx.beginPath();
      ctx.moveTo(hx - 3 * scale, topY + nh * 0.22);
      ctx.lineTo(hx + 3 * scale, topY + nh * 0.5);
      ctx.lineTo(hx - 3 * scale, topY + nh * 0.78);
      ctx.stroke();
    }
    ctx.restore();
  } else if (skinId === 'goldleaf' && scale > 0.28) {
    // Arcade Chunithm-inspired metallic center diamond notch
    const ns = Math.max(2.5, 4.5 * scale);
    ctx.fillStyle = '#FEF9C3';
    ctx.beginPath();
    ctx.moveTo(cx, topY + nh * 0.5 - ns);
    ctx.lineTo(cx + ns * 1.2, topY + nh * 0.5);
    ctx.lineTo(cx, topY + nh * 0.5 + ns);
    ctx.lineTo(cx - ns * 1.2, topY + nh * 0.5);
    ctx.closePath();
    ctx.fill();
  }

  // Upper crisp glass highlight strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x0 + 2 * scale, topY + 1.4 * scale, Math.max(2, nw - 4 * scale), Math.max(1.2, nh * 0.25), radius * 0.5);
  ctx.fill();

  // Crisp left/right side ear caps (authentic PJSK readability cue!)
  const earW = Math.max(2.2, Math.min(nw * 0.14, 7.5 * scale));
  ctx.fillStyle = isCrit ? '#FEF9C3' : '#FFFFFF';
  ctx.fillRect(x0 + 1 * scale, topY + nh * 0.16, earW * 0.55, nh * 0.68);
  ctx.fillRect(x1 - earW * 0.55 - 1 * scale, topY + nh * 0.16, earW * 0.55, nh * 0.68);

  // Outer white / gold hairline border
  ctx.strokeStyle = skin.innerBorder;
  ctx.lineWidth = Math.max(0.8, (isCrit ? 1.85 : 1.35) * scale);
  ctx.beginPath();
  ctx.roundRect(x0, topY, nw, nh, radius);
  ctx.stroke();

  // Subtle left/right hand cue ring on 3+ finger chords when enabled
  if (settings.assist.fingerColorRing && finger && simCount >= 3 && scale > 0.34) {
    const isLeft = finger.startsWith('L');
    ctx.fillStyle = isLeft ? '#DBEAFE' : '#FEF3C7';
    ctx.fillRect(x0 + earW * 0.9, topY + nh - Math.max(2, 3 * scale), Math.max(0, nw - earW * 1.8), Math.max(1.6, 2.6 * scale));
  }

  // Optional finger hint label (L3 L2 L1 R1 R2 R3) — clean legible micro badge
  if (settings.assist.showFingerHints && finger && scale > 0.42 && nw >= 22) {
    const show = simCount >= 2 || width <= 2;
    if (show) {
      const fSize = Math.max(9, Math.min(13, 11.5 * scale));
      ctx.font = `700 ${fSize.toFixed(1)}px "JetBrains Mono", "Outfit", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isCrit ? '#451A03' : '#0F172A';
      ctx.fillText(finger, cx, topY + nh * 0.56);
    }
  }

  // Flick 3D floating prism arrow
  if (kind === 'flick' || kind === 'cflick') {
    drawFlickArrow(ctx, cx, topY, nw, scale, dir, isCrit, time);
  }

  ctx.restore();
}

function drawHoldRibbon(
  ctx: CanvasRenderingContext2D,
  geo: StageGeometry,
  hold: HoldNote,
  state: HoldRuntimeState,
  time: number,
  approachTime: number,
  skin: SkinColors,
  skinId: NoteSkinId,
  settings: GameSettings,
) {
  if (state.tailJudged) return;
  const visStart = Math.max(hold.startTime, state.active ? time : time - approachTime * 0.14);
  const visEnd = Math.min(hold.endTime, time + approachTime * 1.02);
  if (visEnd <= visStart) return;

  const span = visEnd - visStart;
  const steps = Math.max(6, Math.min(48, Math.ceil(span * 26)));

  const leftPts: [number, number][] = [];
  const rightPts: [number, number][] = [];
  const pad = hold.traceRibbon ? 0.14 : 0.1;

  for (let i = 0; i <= steps; i++) {
    const t = visStart + (span * i) / steps;
    const z = (t - time) / approachTime;
    const { y, halfW } = projectZ(geo, z);
    const { lane, width } = interpolateHoldAt(hold.points, t);
    leftPts.push([laneToX(geo.cx, halfW, lane + pad), y]);
    rightPts.push([laneToX(geo.cx, halfW, lane + Math.max(0.35, width - pad)), y]);
  }

  const isDim = state.headMissed && !state.active;
  const yStart = leftPts[0][1];
  const yEnd = leftPts[leftPts.length - 1][1];

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  for (let i = steps; i >= 0; i--) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, yStart, 0, yEnd);
  if (isDim) {
    grad.addColorStop(0, 'rgba(148, 163, 184, 0.34)');
    grad.addColorStop(1, 'rgba(100, 116, 139, 0.22)');
  } else if (hold.traceRibbon) {
    grad.addColorStop(0, 'rgba(167, 139, 250, 0.48)');
    grad.addColorStop(1, 'rgba(196, 181, 253, 0.22)');
  } else if (hold.crit) {
    grad.addColorStop(0, state.active ? 'rgba(254, 240, 138, 0.92)' : skin.holdCritFill[0]);
    grad.addColorStop(1, skin.holdCritFill[1]);
  } else {
    grad.addColorStop(0, state.active ? 'rgba(94, 234, 212, 0.90)' : skin.holdFill[0]);
    grad.addColorStop(1, skin.holdFill[1]);
  }
  ctx.fillStyle = grad;
  ctx.fill();

  // Flowing inner center shimmer stripe
  if (!isDim && !hold.traceRibbon) {
    ctx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const mx = (leftPts[i][0] + rightPts[i][0]) * 0.5;
      const my = leftPts[i][1];
      if (i === 0) ctx.moveTo(mx, my);
      else ctx.lineTo(mx, my);
    }
    ctx.strokeStyle = hold.crit ? 'rgba(255,255,255,0.48)' : 'rgba(255,255,255,0.36)';
    ctx.lineWidth = state.active ? 4.2 : 2.2;
    ctx.stroke();
  }

  // Crisp luminous side rails
  ctx.strokeStyle = isDim
    ? 'rgba(203, 213, 225, 0.35)'
    : (hold.traceRibbon ? '#EDE9FE' : (hold.crit ? skin.holdCritEdge : skin.holdEdge));
  ctx.lineWidth = state.active ? 2.6 : 1.7;
  ctx.beginPath();
  ctx.moveTo(leftPts[0][0], leftPts[0][1]);
  for (let i = 1; i <= steps; i++) ctx.lineTo(leftPts[i][0], leftPts[i][1]);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(rightPts[0][0], rightPts[0][1]);
  for (let i = 1; i <= steps; i++) ctx.lineTo(rightPts[i][0], rightPts[i][1]);
  ctx.stroke();
  ctx.restore();

  // Intermediate diamond Ticks
  for (let i = 0; i < hold.ticks.length; i++) {
    if (state.ticksJudged[i]) continue;
    const tk = hold.ticks[i];
    const z = (tk.time - time) / approachTime;
    if (z < -0.05 || z > 1.0) continue;
    const { y, halfW, scale } = projectZ(geo, z);
    const cx = laneToX(geo.cx, halfW, tk.lane + tk.width * 0.5);
    const ds = Math.max(3, 8.2 * scale);
    ctx.save();
    ctx.translate(cx, y);
    ctx.fillStyle = hold.crit ? '#FEF9C3' : (hold.traceRibbon ? '#EDE9FE' : '#CCFBF1');
    ctx.strokeStyle = hold.crit ? '#D97706' : (hold.traceRibbon ? '#7C3AED' : '#0D9488');
    ctx.lineWidth = Math.max(1, 1.5 * scale);
    ctx.beginPath();
    ctx.moveTo(0, -ds);
    ctx.lineTo(ds * 0.85, 0);
    ctx.lineTo(0, ds);
    ctx.lineTo(-ds * 0.85, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Head cap (if not yet judged)
  if (!state.headJudged && hold.headType !== 'none') {
    const p0 = hold.points[0];
    const z0 = (p0.time - time) / approachTime;
    if (z0 <= 1.02 && z0 >= -0.2) {
      const hKind: NoteKind = hold.headType === 'trace'
        ? (hold.crit ? 'ctrace' : 'trace')
        : (hold.crit || hold.headType === 'crit' ? 'crit' : 'tap');
      drawSingleBlock(ctx, geo, z0, p0.lane, p0.width, hKind, 'none', hold.finger, 2, skin, skinId, settings, time);
    }
  }

  // Active hold anchor glowing gem sliding right on the judge line with high-energy rotating core!
  if (state.active && time >= hold.startTime && time <= hold.endTime) {
    const cur = interpolateHoldAt(hold.points, time);
    const cx = laneToX(geo.cx, geo.botHalfW, cur.lane + cur.width * 0.5);
    const nw = (cur.width / 12) * geo.botHalfW * 2;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const pulse = 1 + 0.18 * Math.sin(time * 26);
    const rot = time * 8.0;

    // Outer Expanding Aura
    ctx.fillStyle = hold.crit ? 'rgba(253, 224, 71, 0.45)' : 'rgba(94, 234, 212, 0.45)';
    ctx.beginPath();
    ctx.ellipse(cx, geo.judgeY, Math.max(22, nw * 0.68) * pulse, 14 * pulse, 0, 0, Math.PI * 2);
    ctx.fill();

    // Rotating Nova Energy Core
    ctx.save();
    ctx.translate(cx, geo.judgeY);
    ctx.rotate(rot);
    const cs = Math.max(12, nw * 0.32) * pulse;
    ctx.strokeStyle = hold.crit ? '#FDE047' : '#5EEAD4';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -cs);
    ctx.lineTo(cs * 0.7, 0);
    ctx.lineTo(0, cs);
    ctx.lineTo(-cs * 0.7, 0);
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Central Gloss Core
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(cx - nw * 0.44, geo.judgeY - 5, nw * 0.88, 10, 5);
    ctx.fill();
    ctx.restore();
  }

  // Tail cap
  if (hold.tailType !== 'none') {
    const pe = hold.points[hold.points.length - 1];
    const ze = (pe.time - time) / approachTime;
    if (ze <= 1.02 && ze >= -0.18) {
      if (hold.tailType === 'flick' || hold.tailType === 'cflick') {
        drawSingleBlock(
          ctx, geo, ze, pe.lane, pe.width,
          hold.tailType === 'cflick' ? 'cflick' : 'flick',
          hold.tailDir, null, 1, skin, skinId, settings, time,
        );
      } else if (hold.tailType === 'trace') {
        drawSingleBlock(ctx, geo, ze, pe.lane, pe.width, hold.crit ? 'ctrace' : 'trace', 'none', null, 1, skin, skinId, settings, time);
      } else {
        // Clean slim emerald/gold release cap
        const { y, halfW, scale } = projectZ(geo, ze);
        const x0 = laneToX(geo.cx, halfW, pe.lane + 0.08);
        const x1 = laneToX(geo.cx, halfW, pe.lane + pe.width - 0.08);
        const th = Math.max(3, 11 * scale * settings.visual.noteHeightScale);
        ctx.save();
        ctx.fillStyle = hold.crit ? '#FEF08A' : '#5EEAD4';
        ctx.strokeStyle = '#FFFFFF';
        ctx.lineWidth = Math.max(0.8, 1.3 * scale);
        ctx.beginPath();
        ctx.roundRect(x0, y - th * 0.5, Math.max(4, x1 - x0), th, th * 0.4);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
    }
  }
}

export function renderStage(ctx: CanvasRenderingContext2D, geo: StageGeometry, st: RenderState) {
  const { w, h, cx, horizonY, judgeY, topHalfW, botHalfW, bottomY } = geo;
  const { settings, time, approachTime, mood, particles } = st;
  const vis = settings.visual;
  const skin = SKINS[vis.noteSkin];

  ctx.save();

  // Subtle depth breath on MIDI crashes (NEVER moves judge line unpredictably — purely tiny radial background swell!)
  const bgScale = 1.02 + particles.stagePulse * 0.018;

  // 1. Background image with smooth theme & Bridge crossfade
  const baseBg = vis.stageTheme === 'midnight'
    ? st.bgImages.midnight
    : (vis.stageTheme === 'twilight' ? st.bgImages.bridge : st.bgImages.day);

  ctx.fillStyle = vis.stageTheme === 'midnight' ? '#0B1324' : (vis.stageTheme === 'twilight' ? '#261A20' : '#DCE8F7');
  ctx.fillRect(0, 0, w, h);

  if (baseBg && baseBg.complete) {
    ctx.save();
    if (vis.bgBlur > 0.2) ctx.filter = `blur(${vis.bgBlur.toFixed(1)}px)`;
    drawCoverImage(ctx, baseBg, w, h, bgScale);
    if (vis.dynamicBridgeBg && vis.stageTheme === 'daybreak' && st.bridgeBlend > 0.01 && st.bgImages.bridge?.complete) {
      ctx.globalAlpha = st.bridgeBlend;
      drawCoverImage(ctx, st.bgImages.bridge, w, h, bgScale);
    }
    ctx.restore();
  }

  // Soft readability veil controlled by bgBrightness slider (preserves bright airy or focused recital mood!)
  const veilAlpha = Math.max(0.06, Math.min(0.88, 1.02 - vis.bgBrightness * 0.92));
  const veilGrad = ctx.createLinearGradient(0, 0, 0, h);
  if (vis.stageTheme === 'daybreak' && st.bridgeBlend < 0.5) {
    veilGrad.addColorStop(0, `rgba(15, 28, 56, ${(veilAlpha * 0.72).toFixed(3)})`);
    veilGrad.addColorStop(0.55, `rgba(12, 22, 44, ${(veilAlpha * 0.85).toFixed(3)})`);
    veilGrad.addColorStop(1, `rgba(9, 16, 34, ${(veilAlpha * 0.94).toFixed(3)})`);
  } else if (vis.stageTheme === 'twilight' || st.bridgeBlend >= 0.5) {
    veilGrad.addColorStop(0, `rgba(38, 22, 30, ${(veilAlpha * 0.68).toFixed(3)})`);
    veilGrad.addColorStop(1, `rgba(18, 12, 20, ${(veilAlpha * 0.92).toFixed(3)})`);
  } else {
    veilGrad.addColorStop(0, `rgba(8, 13, 28, ${(veilAlpha * 0.75).toFixed(3)})`);
    veilGrad.addColorStop(1, `rgba(5, 9, 20, ${(veilAlpha * 0.95).toFixed(3)})`);
  }
  ctx.fillStyle = veilGrad;
  ctx.fillRect(0, 0, w, h);

  // 2. Stage FX: Dramatic dome spotlights & crash rays (strictly aesthetic, behind track!)
  if (vis.stageFx) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const chorusPower = mood === 'finale' ? 1.0 : (mood === 'chorus' ? 0.68 : (mood === 'build' ? 0.55 : 0.22));
    const sway = Math.sin(time * 0.75) * 0.14;
    const rays = mood === 'finale' ? [-0.42, -0.22, 0, 0.22, 0.42] : [-0.34, 0, 0.34];
    for (let i = 0; i < rays.length; i++) {
      const ang = rays[i] + sway * (i % 2 === 0 ? 1 : -1);
      const tx = cx + ang * w * 0.12;
      const bx = cx + ang * w * 0.92;
      const rg = ctx.createLinearGradient(tx, -24, bx, h * 0.96);
      const rgb = mood === 'bridge'
        ? '253, 211, 130'
        : (i % 2 === 0 ? '125, 211, 252' : '253, 230, 138');
      const peakA = mood === 'bridge'
        ? 0.065 + particles.crashFlash * 0.075
        : (i % 2 === 0 ? 0.055 : 0.062) * chorusPower + particles.crashFlash * 0.09;
      rg.addColorStop(0, `rgba(${rgb}, 0)`);
      rg.addColorStop(0.22, `rgba(${rgb}, ${peakA.toFixed(3)})`);
      rg.addColorStop(0.68, `rgba(${rgb}, ${(peakA * 0.42).toFixed(3)})`);
      rg.addColorStop(1, `rgba(${rgb}, 0)`);
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(tx - w * 0.045, -24);
      ctx.lineTo(tx + w * 0.045, -24);
      ctx.lineTo(bx + w * 0.14, h);
      ctx.lineTo(bx - w * 0.14, h);
      ctx.closePath();
      ctx.fill();
    }

    // Horizon vanishing halo on crash
    if (particles.crashFlash > 0.01) {
      const rad = Math.max(w, h) * 0.36;
      const hg = ctx.createRadialGradient(cx, horizonY, 2, cx, horizonY, rad);
      const col = particles.crashHue === 'gold'
        ? `rgba(253, 224, 71, ${(particles.crashFlash * 0.34).toFixed(3)})`
        : (particles.crashHue === 'rose'
            ? `rgba(251, 113, 133, ${(particles.crashFlash * 0.28).toFixed(3)})`
            : `rgba(125, 211, 252, ${(particles.crashFlash * 0.30).toFixed(3)})`);
      hg.addColorStop(0, col);
      hg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = hg;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();

    // Side-framing encore confetti / twilight dust (never covers central track!)
    particles.renderAmbient(ctx, w, h, mood, vis.particleQuality);
  }

  // 3. 3D Trapezoid Track Surface (frosted sapphire/ivory-rimmed recital stage)
  const extScale = (bottomY - horizonY) / (judgeY - horizonY);
  const extHalfW = topHalfW + (botHalfW - topHalfW) * extScale;

  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW, horizonY);
  ctx.lineTo(cx + topHalfW, horizonY);
  ctx.lineTo(cx + extHalfW, bottomY);
  ctx.lineTo(cx - extHalfW, bottomY);
  ctx.closePath();

  const laneGrad = ctx.createLinearGradient(0, horizonY, 0, bottomY);
  const lo = vis.laneOpacity;
  if (vis.stageTheme === 'twilight' || st.bridgeBlend > 0.55) {
    laneGrad.addColorStop(0, `rgba(26, 19, 30, ${(lo * 0.62).toFixed(3)})`);
    laneGrad.addColorStop(0.28, `rgba(24, 18, 30, ${(lo * 0.90).toFixed(3)})`);
    laneGrad.addColorStop(1, `rgba(16, 12, 22, ${Math.min(0.98, lo * 1.03).toFixed(3)})`);
  } else if (vis.stageTheme === 'midnight') {
    laneGrad.addColorStop(0, `rgba(9, 15, 30, ${(lo * 0.68).toFixed(3)})`);
    laneGrad.addColorStop(0.28, `rgba(10, 17, 34, ${(lo * 0.94).toFixed(3)})`);
    laneGrad.addColorStop(1, `rgba(7, 12, 25, ${Math.min(0.98, lo * 1.04).toFixed(3)})`);
  } else {
    // Signature Daybreak Prism frosted deep-azure recital glass (ultra crisp note contrast!)
    laneGrad.addColorStop(0, `rgba(18, 32, 62, ${(lo * 0.54).toFixed(3)})`);
    laneGrad.addColorStop(0.22, `rgba(16, 28, 54, ${(lo * 0.88).toFixed(3)})`);
    laneGrad.addColorStop(0.84, `rgba(12, 21, 42, ${Math.min(0.97, lo * 1.0).toFixed(3)})`);
    laneGrad.addColorStop(1, `rgba(9, 16, 33, ${Math.min(0.98, lo * 1.04).toFixed(3)})`);
  }
  ctx.fillStyle = laneGrad;
  ctx.fill();

  // Clip subtle alternating lane bands, beams & guides inside track trapezoid
  ctx.save();
  ctx.clip();

  // Subtle 2-lane paired shading (makes reading 6-finger L3/L2/L1/R1/R2/R3 zones effortless!)
  for (let p = 0; p < 6; p++) {
    if (p % 2 === 1) {
      const l0 = p * 2;
      const l1 = l0 + 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.024)';
      ctx.beginPath();
      ctx.moveTo(laneToX(cx, topHalfW, l0), horizonY);
      ctx.lineTo(laneToX(cx, topHalfW, l1), horizonY);
      ctx.lineTo(laneToX(cx, extHalfW, l1), bottomY);
      ctx.lineTo(laneToX(cx, extHalfW, l0), bottomY);
      ctx.closePath();
      ctx.fill();
    }
  }

  // Center L/R symmetry subtle golden/ivory seam (lane 6)
  ctx.strokeStyle = `rgba(253, 230, 138, ${(0.28 * vis.laneDividerAlpha + 0.08).toFixed(3)})`;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx, horizonY);
  ctx.lineTo(cx, bottomY);
  ctx.stroke();

  // Lane divider lines (major every 2 lanes for 6-finger clarity, subtle hairlines on odd lanes)
  if (vis.laneDividerAlpha > 0.02) {
    for (let l = 1; l < 12; l++) {
      if (l === 6) continue;
      const isMajor = l % 2 === 0;
      ctx.strokeStyle = isMajor
        ? `rgba(224, 242, 254, ${(0.28 * vis.laneDividerAlpha).toFixed(3)})`
        : `rgba(186, 230, 253, ${(0.085 * vis.laneDividerAlpha).toFixed(3)})`;
      ctx.lineWidth = isMajor ? 1.1 : 0.75;
      ctx.beginPath();
      ctx.moveTo(laneToX(cx, topHalfW, l), horizonY);
      ctx.lineTo(laneToX(cx, extHalfW, l), bottomY);
      ctx.stroke();
    }
  }

  // Touch & Hit Perspective Key-Flash (Silky & Low-Glare: fades cleanly in bottom 36% so incoming notes stay 100% crisp!)
  if (vis.laneBeams) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const fadeTopY = judgeY - (judgeY - horizonY) * 0.36;
    for (let l = 0; l < 12; l++) {
      const gVal = Math.max(st.laneGlow[l] * 0.68, st.laneTouch[l] ? 0.24 : 0);
      if (gVal <= 0.01) continue;
      const tx0 = laneToX(cx, topHalfW, l);
      const tx1 = laneToX(cx, topHalfW, l + 1);
      const bx0 = laneToX(cx, extHalfW, l);
      const bx1 = laneToX(cx, extHalfW, l + 1);
      const bg = ctx.createLinearGradient(0, judgeY + 18, 0, fadeTopY);
      bg.addColorStop(0, st.laneGlowColor[l] || 'rgba(125, 211, 252, 0.5)');
      bg.addColorStop(0.55, 'rgba(186, 230, 253, 0.14)');
      bg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.globalAlpha = gVal * 0.38;
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(tx0, horizonY);
      ctx.lineTo(tx1, horizonY);
      ctx.lineTo(bx1, bottomY);
      ctx.lineTo(bx0, bottomY);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  // Horizontal Measure Bar Lines
  if (vis.beatLines) {
    for (let i = 0; i < BAR_LINES.length; i++) {
      const bt = BAR_LINES[i];
      const z = (bt - time) / approachTime;
      if (z < -0.05) continue;
      if (z > 1.0) break;
      const { y, halfW, scale } = projectZ(geo, z);
      const isPhrase = i % 4 === 0;
      ctx.strokeStyle = isPhrase
        ? `rgba(253, 230, 138, ${(0.34 * scale).toFixed(3)})`
        : `rgba(226, 232, 240, ${(0.16 * scale).toFixed(3)})`;
      ctx.lineWidth = isPhrase ? 1.6 : 0.9;
      ctx.beginPath();
      ctx.moveTo(cx - halfW, y);
      ctx.lineTo(cx + halfW, y);
      ctx.stroke();
    }
  }

  // Decorative Luminous GUIDE Ribbons (drawn below combo & notes)
  for (let i = 0; i < st.chart.guides.length; i++) {
    const g = st.chart.guides[i];
    if (g.endTime < time || g.startTime > time + approachTime) continue;
    const vs = Math.max(g.startTime, time);
    const ve = Math.min(g.endTime, time + approachTime);
    if (ve <= vs) continue;
    const steps = 16;
    const lp: [number, number][] = [];
    const rp: [number, number][] = [];
    for (let k = 0; k <= steps; k++) {
      const tt = vs + ((ve - vs) * k) / steps;
      const z = (tt - time) / approachTime;
      const { y, halfW } = projectZ(geo, z);
      const { lane, width } = interpolateHoldAt(g.points as HoldNote['points'], tt);
      lp.push([laneToX(cx, halfW, lane), y]);
      rp.push([laneToX(cx, halfW, lane + width), y]);
    }
    const gg = ctx.createLinearGradient(0, lp[0][1], 0, lp[steps][1]);
    const rgb = g.color === 'gold' ? '253,224,71' : (g.color === 'rose' ? '251,113,133' : (g.color === 'emerald' ? '94,234,212' : '125,211,252'));
    gg.addColorStop(0, `rgba(${rgb}, ${g.alpha})`);
    gg.addColorStop(1, `rgba(${rgb}, 0.02)`);
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.moveTo(lp[0][0], lp[0][1]);
    for (let k = 1; k <= steps; k++) ctx.lineTo(lp[k][0], lp[k][1]);
    for (let k = steps; k >= 0; k--) ctx.lineTo(rp[k][0], rp[k][1]);
    ctx.closePath();
    ctx.fill();
  }

  // Delicate center-track background COMBO watermark (respects settings.assist.comboPos!)
  if (st.combo >= 2 && settings.assist.comboPos === 'center') {
    const pop = 1 + particles.comboPop * 0.12;
    const coverShift = Math.max(0, vis.laneCover * 0.42);
    const cy = horizonY + (judgeY - horizonY) * (0.44 + coverShift);
    const numSize = Math.round((geo.isPortrait ? Math.min(w * 0.18, 82) : Math.min(h * 0.175, 112)) * pop);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    // Label
    ctx.font = `600 ${Math.max(11, Math.round(numSize * 0.16))}px "Outfit", sans-serif`;
    ctx.fillStyle = st.comboTier === 'ap'
      ? 'rgba(254, 240, 138, 0.78)'
      : (st.comboTier === 'fc' ? 'rgba(186, 230, 253, 0.72)' : 'rgba(226, 232, 240, 0.56)');
    ctx.fillText(st.isAuto ? 'AUTO · COMBO' : (st.comboTier === 'ap' ? 'ALL PERFECT' : (st.comboTier === 'fc' ? 'FULL COMBO' : 'COMBO')), 0, -numSize * 0.54);

    // Big crisp tabular combo numeral
    const cg = ctx.createLinearGradient(0, -numSize * 0.45, 0, numSize * 0.45);
    if (st.comboTier === 'ap') {
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.62)');
      cg.addColorStop(0.5, 'rgba(254, 240, 138, 0.56)');
      cg.addColorStop(1, 'rgba(244, 114, 182, 0.44)');
    } else if (st.comboTier === 'fc') {
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.56)');
      cg.addColorStop(1, 'rgba(125, 211, 252, 0.44)');
    } else {
      cg.addColorStop(0, 'rgba(255, 255, 255, 0.48)');
      cg.addColorStop(1, 'rgba(203, 213, 225, 0.34)');
    }
    ctx.font = `800 ${numSize}px "Outfit", sans-serif`;
    ctx.fillStyle = cg;
    ctx.fillText(String(st.combo), 0, 0);
    ctx.restore();
  }

  // Far horizon fade haze mask
  const hFade = ctx.createLinearGradient(0, horizonY, 0, horizonY + (judgeY - horizonY) * 0.13);
  hFade.addColorStop(0, 'rgba(255, 255, 255, 0.18)');
  hFade.addColorStop(1, 'rgba(255, 255, 255, 0)');
  ctx.fillStyle = hFade;
  ctx.fillRect(cx - botHalfW, horizonY, botHalfW * 2, (judgeY - horizonY) * 0.13);

  ctx.restore(); // end track clip

  // Outer sculpted platinum-gold stage border rails (double prism bevel!)
  const drawRail = (xTop: number, xBot: number, sign: number) => {
    const rg = ctx.createLinearGradient(0, horizonY, 0, bottomY);
    if (st.comboTier === 'ap') {
      rg.addColorStop(0, 'rgba(254, 240, 138, 0.28)');
      rg.addColorStop(0.65, 'rgba(253, 224, 71, 0.85)');
      rg.addColorStop(1, 'rgba(255, 255, 255, 0.95)');
    } else if (mood === 'finale') {
      rg.addColorStop(0, 'rgba(251, 113, 133, 0.3)');
      rg.addColorStop(0.65, 'rgba(253, 230, 138, 0.85)');
      rg.addColorStop(1, '#FFFFFF');
    } else {
      rg.addColorStop(0, 'rgba(186, 230, 253, 0.25)');
      rg.addColorStop(0.7, 'rgba(224, 242, 254, 0.82)');
      rg.addColorStop(1, '#FFFFFF');
    }
    ctx.strokeStyle = rg;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.moveTo(xTop, horizonY);
    ctx.lineTo(xBot, bottomY);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(xTop + sign * 5, horizonY);
    ctx.lineTo(xBot + sign * 11, bottomY);
    ctx.stroke();
  };
  drawRail(cx - topHalfW, cx - extHalfW, -1);
  drawRail(cx + topHalfW, cx + extHalfW, 1);

  // Far horizon gleaming hairline
  const hl = ctx.createLinearGradient(cx - topHalfW, 0, cx + topHalfW, 0);
  hl.addColorStop(0, 'rgba(255,255,255,0)');
  hl.addColorStop(0.5, 'rgba(255,255,255,0.85)');
  hl.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.strokeStyle = hl;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(cx - topHalfW - 12, horizonY);
  ctx.lineTo(cx + topHalfW + 12, horizonY);
  ctx.stroke();

  ctx.restore();

  // 4. STABLE, CRYSTAL-CLEAR JUDGMENT LINE (never flies or flips!)
  ctx.save();
  const jlStyle = vis.judgeLineStyle;
  const barH = jlStyle === 'prism' ? 11 : (jlStyle === 'gold' ? 9 : 7);

  // Subtle recessed key receptor zone right along the judgment bar
  ctx.fillStyle = jlStyle === 'gold'
    ? 'rgba(253, 224, 71, 0.14)'
    : 'rgba(186, 230, 253, 0.14)';
  ctx.fillRect(cx - botHalfW, judgeY - barH * 0.5, botHalfW * 2, barH);

  // Outer ambient line glow
  const jg = ctx.createLinearGradient(cx - botHalfW, 0, cx + botHalfW, 0);
  if (jlStyle === 'gold' || st.comboTier === 'ap') {
    jg.addColorStop(0, '#FDE68A');
    jg.addColorStop(0.25, '#FFFFFF');
    jg.addColorStop(0.5, '#FBBF24');
    jg.addColorStop(0.75, '#FFFFFF');
    jg.addColorStop(1, '#FDE68A');
  } else if (jlStyle === 'prism') {
    jg.addColorStop(0, '#7DD3FC');
    jg.addColorStop(0.28, '#FFFFFF');
    jg.addColorStop(0.5, '#DDD6FE');
    jg.addColorStop(0.72, '#FFFFFF');
    jg.addColorStop(1, '#FDE68A');
  } else {
    jg.addColorStop(0, '#BAE6FD');
    jg.addColorStop(0.5, '#FFFFFF');
    jg.addColorStop(1, '#BAE6FD');
  }

  ctx.strokeStyle = jg;
  ctx.lineWidth = jlStyle === 'classic' ? 3.2 : 2.2;
  ctx.beginPath();
  ctx.moveTo(cx - botHalfW - 6, judgeY - (jlStyle === 'classic' ? 0 : barH * 0.5));
  ctx.lineTo(cx + botHalfW + 6, judgeY - (jlStyle === 'classic' ? 0 : barH * 0.5));
  ctx.stroke();

  if (jlStyle !== 'classic') {
    ctx.beginPath();
    ctx.moveTo(cx - botHalfW - 6, judgeY + barH * 0.5);
    ctx.lineTo(cx + botHalfW + 6, judgeY + barH * 0.5);
    ctx.stroke();

    // Central bright razor line
    ctx.strokeStyle = 'rgba(255,255,255,0.95)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - botHalfW, judgeY);
    ctx.lineTo(cx + botHalfW, judgeY);
    ctx.stroke();
  }

  // Subtle 6-zone receptor facet ticks along the judgment line + AP/FC Live Pacelamp End-Cap Gems!
  for (let l = 2; l <= 10; l += 2) {
    const rx = laneToX(cx, botHalfW, l);
    ctx.fillStyle = l === 6 ? 'rgba(253, 230, 138, 0.85)' : 'rgba(224, 242, 254, 0.55)';
    ctx.fillRect(rx - 1, judgeY - barH * 0.45, 2, barH * 0.9);
  }
  const lampFill = st.comboTier === 'ap' ? '#FDE047' : (st.comboTier === 'fc' ? '#38BDF8' : '#E2E8F0');
  const lampGlow = st.comboTier === 'ap' ? 'rgba(253, 224, 71, 0.45)' : (st.comboTier === 'fc' ? 'rgba(56, 189, 248, 0.40)' : 'rgba(255,255,255,0.2)');
  for (const ex of [cx - botHalfW, cx + botHalfW]) {
    ctx.fillStyle = lampGlow;
    ctx.beginPath();
    ctx.arc(ex, judgeY, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = lampFill;
    ctx.strokeStyle = '#FFFFFF';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(ex, judgeY - 9.5);
    ctx.lineTo(ex + 7, judgeY);
    ctx.lineTo(ex, judgeY + 9.5);
    ctx.lineTo(ex - 7, judgeY);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Subtle 6-finger zone labels right below judgment line (hidden when AUTO virtual fingers already label L3..R3!)
  if (settings.assist.showFingerHints && !(st.isAuto && settings.assist.showAutoFingers)) {
    const labels: FingerId[] = ['L3', 'L2', 'L1', 'R1', 'R2', 'R3'];
    ctx.font = `600 ${geo.isPortrait ? 10.5 : 11.5}px "JetBrains Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    for (let i = 0; i < 6; i++) {
      const lx = laneToX(cx, botHalfW, i * 2 + 1);
      ctx.fillStyle = i < 3 ? 'rgba(186, 230, 253, 0.46)' : 'rgba(254, 240, 138, 0.46)';
      ctx.fillText(labels[i], lx, judgeY + 13);
    }
  }
  ctx.restore();

  // 5. Simultaneous Connector Lines (Sim-Lines)
  if (vis.simLines) {
    const sls = st.chart.simLines;
    for (let i = 0; i < sls.length; i++) {
      const sl = sls[i];
      const z = (sl.time - time) / approachTime;
      if (z < -0.02) continue;
      if (z > 0.98) break;
      const { y, halfW, scale } = projectZ(geo, z);
      const x0 = laneToX(cx, halfW, sl.leftX);
      const x1 = laneToX(cx, halfW, sl.rightX);
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - z) * 3.5) * (sl.count >= 5 ? 0.92 : 0.72);
      ctx.strokeStyle = sl.count >= 6
        ? '#FDE047'
        : (sl.count >= 4 ? '#FED7AA' : (sl.hasCrit ? '#FEF3C7' : '#E0F2FE'));
      ctx.lineWidth = Math.max(1, (sl.count >= 5 ? 3.2 : 2.1) * scale);
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.stroke();
      ctx.restore();
    }
  }

  // 6. HOLD / SLIDE Ribbons (draw far-to-near underneath single tap blocks)
  for (let i = 0; i < st.chart.holds.length; i++) {
    const hold = st.chart.holds[i];
    if (hold.startTime > time + approachTime * 1.04) break;
    if (hold.endTime < time - approachTime * 0.2) continue;
    drawHoldRibbon(ctx, geo, hold, st.holdStates[i], time, approachTime, skin, skinIdOrDefault(vis.noteSkin), settings);
  }

  // 7. Single Notes (sorted far-to-near so closer notes cleanly layer above further ones!)
  const singles = st.chart.singles;
  const visible: SingleNote[] = [];
  for (let i = 0; i < singles.length; i++) {
    const n = singles[i];
    if (n.time > time + approachTime * 1.04) break;
    if (st.singleJudged[i]) continue;
    if (n.time < time - approachTime * 0.22) continue;
    visible.push(n);
  }
  for (let i = visible.length - 1; i >= 0; i--) {
    const n = visible[i];
    const z = (n.time - time) / approachTime;
    drawSingleBlock(ctx, geo, z, n.lane, n.width, n.kind, n.dir, n.finger, n.simCount, skin, vis.noteSkin, settings, time);
  }

  // 7.5 Upper Lane Cover / Sudden+ (`上隠条`, 0%..45% — clipped cleanly over notes at top of track!)
  if (vis.laneCover > 0.01) {
    const covRatio = Math.min(0.45, vis.laneCover);
    const covY = horizonY + (judgeY - horizonY) * covRatio;
    const covHalfW = topHalfW + (botHalfW - topHalfW) * covRatio;
    ctx.save();
    const cg = ctx.createLinearGradient(0, horizonY, 0, covY);
    cg.addColorStop(0, 'rgba(13, 22, 42, 0.97)');
    cg.addColorStop(0.88, 'rgba(17, 29, 54, 0.95)');
    cg.addColorStop(1, 'rgba(24, 40, 72, 0.92)');
    ctx.fillStyle = cg;
    ctx.beginPath();
    ctx.moveTo(cx - topHalfW - 2, horizonY - 1);
    ctx.lineTo(cx + topHalfW + 2, horizonY - 1);
    ctx.lineTo(cx + covHalfW + 2, covY);
    ctx.lineTo(cx - covHalfW - 2, covY);
    ctx.closePath();
    ctx.fill();

    // Ornate conservatory gold-ivory bottom trim on the Lane Cover
    const tg = ctx.createLinearGradient(cx - covHalfW, 0, cx + covHalfW, 0);
    tg.addColorStop(0, 'rgba(186,230,253,0.4)');
    tg.addColorStop(0.5, '#FDE68A');
    tg.addColorStop(1, 'rgba(186,230,253,0.4)');
    ctx.strokeStyle = tg;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(cx - covHalfW, covY);
    ctx.lineTo(cx + covHalfW, covY);
    ctx.stroke();

    // Subtle crest diamond + cover readout
    ctx.fillStyle = '#FDE68A';
    ctx.beginPath();
    ctx.moveTo(cx, covY - 5); ctx.lineTo(cx + 5, covY); ctx.lineTo(cx, covY + 5); ctx.lineTo(cx - 5, covY);
    ctx.closePath();
    ctx.fill();
    if (covY - horizonY >= 24) {
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(226, 232, 240, 0.65)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      ctx.fillText(`COVER ${Math.round(covRatio * 100)}%`, cx, covY - 7);
    }
    ctx.restore();
  }

  // 8. Hit Burst Particles, Shock Rings & Flick Slashes
  particles.renderBursts(ctx);

  // 9. AUTO PLAY Virtual 6-Finger Live Showcase Halos
  if (st.isAuto && settings.assist.showAutoFingers && st.virtualFingers) {
    ctx.save();
    for (const vf of st.virtualFingers) {
      const fx = laneToX(cx, botHalfW, vf.laneX);
      const isLeft = vf.id.startsWith('L');
      const liftY = vf.flickAge > 0 ? -Math.sin(Math.min(1, vf.flickAge) * Math.PI) * 36 : 0;
      const liftX = vf.flickAge > 0
        ? (vf.flickDir === 'left' ? -26 : (vf.flickDir === 'right' ? 26 : 0)) * Math.sin(Math.min(1, vf.flickAge) * Math.PI)
        : 0;
      const fy = judgeY + (vf.active ? 1 : 14) + liftY;
      const r = (geo.isPortrait ? 14 : 17.5) * (1 + vf.pressAge * 0.35);

      ctx.save();
      ctx.translate(fx + liftX, fy);

      // Flick Kinetic Trail
      if (vf.flickAge > 0.05) {
        ctx.save();
        ctx.globalAlpha = vf.flickAge * 0.8;
        ctx.strokeStyle = '#FDE047';
        ctx.lineWidth = 3.5;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-liftX * 0.6, -liftY * 0.6);
        ctx.stroke();
        ctx.restore();
      }

      // Outer Touch Impact Ripple on Press
      if (vf.pressAge > 0.1) {
        ctx.save();
        ctx.globalAlpha = vf.pressAge * 0.7;
        ctx.strokeStyle = vf.holding ? '#5EEAD4' : (isLeft ? '#7DD3FC' : '#FDE047');
        ctx.lineWidth = 1.8;
        ctx.beginPath();
        ctx.arc(0, 0, r * (1.1 + (1 - vf.pressAge) * 0.7), 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      ctx.globalAlpha = vf.active ? 0.95 : 0.28;

      // Inner Luminous Disc
      const discGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, r);
      if (vf.holding) {
        discGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        discGrad.addColorStop(0.5, 'rgba(45, 212, 191, 0.65)');
        discGrad.addColorStop(1, 'rgba(13, 148, 136, 0.2)');
      } else if (isLeft) {
        discGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        discGrad.addColorStop(0.5, 'rgba(56, 189, 248, 0.6)');
        discGrad.addColorStop(1, 'rgba(3, 105, 161, 0.2)');
      } else {
        discGrad.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
        discGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.65)');
        discGrad.addColorStop(1, 'rgba(180, 83, 9, 0.2)');
      }

      ctx.fillStyle = discGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();

      // Sharp Crisp Ring
      ctx.strokeStyle = vf.holding ? '#CCFBF1' : (isLeft ? '#E0F2FE' : '#FEF3C7');
      ctx.lineWidth = vf.active ? 2.4 : 1.2;
      ctx.stroke();

      // Finger ID Label
      ctx.font = `800 ${geo.isPortrait ? 9.5 : 11}px "JetBrains Mono", monospace`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = vf.active ? '#0F172A' : '#FFFFFF';
      ctx.fillText(vf.id, 0, 0.5);
      ctx.restore();
    }
    ctx.restore();
  }

  // 10. Crisp Floating Judgment Text + Detailed FAST/SLOW (±ms) with customizable height!
  if (particles.judge && settings.assist.judgePos !== 'off') {
    const j = particles.judge;
    const u = j.age / j.life;
    const pop = u < 0.12 ? 0.84 + (u / 0.12) * 0.24 : (u < 0.26 ? 1.08 - ((u - 0.12) / 0.14) * 0.08 : 1.0);
    const alpha = u > 0.72 ? Math.max(0, 1 - (u - 0.72) / 0.28) : 0.94;
    const posRatio = settings.assist.judgePos === 'low' ? 0.13 : (settings.assist.judgePos === 'high' ? 0.36 : 0.22);
    const jy = judgeY - (judgeY - horizonY) * posRatio;

    ctx.save();
    ctx.translate(cx, jy);
    ctx.scale(pop, pop);
    ctx.globalAlpha = alpha;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (settings.assist.fastLateMode !== 'off' && j.subText) {
      ctx.font = `700 ${geo.isPortrait ? 11 : 12}px "JetBrains Mono", "Outfit", sans-serif`;
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(10, 17, 34, 0.82)';
      ctx.strokeText(j.subText, 0, -21);
      ctx.fillStyle = j.subColor;
      ctx.fillText(j.subText, 0, -21);
    }

    const jSize = geo.isPortrait ? 23 : 27;
    ctx.font = `800 ${jSize}px "Outfit", sans-serif`;
    ctx.lineWidth = 3.8;
    ctx.strokeStyle = 'rgba(10, 17, 34, 0.82)';
    ctx.lineJoin = 'round';
    ctx.strokeText(j.text, 0, 0);
    if (j.isRainbowJust) {
      const rg = ctx.createLinearGradient(-70, -10, 70, 10);
      rg.addColorStop(0, '#BAE6FD');
      rg.addColorStop(0.35, '#FFFFFF');
      rg.addColorStop(0.68, '#FEF08A');
      rg.addColorStop(1, '#FBCFE8');
      ctx.fillStyle = rg;
    } else {
      ctx.fillStyle = j.color;
    }
    ctx.fillText(j.text, 0, 0);
    ctx.restore();
  }

  // 11. Miniature Live Sync Timing Meter below Judge Line ([-125ms .. +125ms])
  if (settings.assist.showSyncMeter && !st.isAuto) {
    const mw = Math.min(200, botHalfW * 0.65);
    const my = judgeY + (settings.assist.showFingerHints ? 36 : 22);
    if (my < h - 10) {
      ctx.save();
      ctx.globalAlpha = 0.78;
      // Track bar
      ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
      ctx.beginPath();
      ctx.roundRect(cx - mw * 0.5, my - 3, mw, 6, 3);
      ctx.fill();
      // Perfect window band
      const pFrac = (settings.gameplay.judgeSystem === 'ournotes' ? 50 : 41.7) / 125;
      ctx.fillStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.fillRect(cx - mw * 0.5 * pFrac, my - 2.5, mw * pFrac, 5);
      // Exact 0ms center notch
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(cx - 1, my - 5.5, 2, 11);
      // Recent hit ticks
      const rd = st.recentDeltas;
      for (let i = 0; i < rd.length; i++) {
        const d = rd[i];
        const frac = Math.max(-1, Math.min(1, d / 125));
        const tx = cx + frac * (mw * 0.5);
        const ageAlpha = (i + 1) / rd.length;
        const ad = Math.abs(d);
        ctx.fillStyle = ad <= 25 ? '#FDE047' : (ad <= 45 ? '#38BDF8' : (d < 0 ? '#60A5FA' : '#FB7185'));
        ctx.globalAlpha = ageAlpha * 0.9;
        ctx.fillRect(tx - 1, my - 4.5, 2, 9);
      }
      ctx.restore();
    }
  }

  ctx.restore();
}

function skinIdOrDefault(id: NoteSkinId): NoteSkinId {
  return id;
}
