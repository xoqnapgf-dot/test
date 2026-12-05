import { Ctx, TAU, ROAD_Y, ellipse, line, hash } from '../kit/draw';

export type RiderMode =
  | 'standard' | 'rock' | 'egypt' | 'rubbing' | 'ink' | 'mughal'
  | 'wayang' | 'woodcut' | 'oil' | 'expression' | 'shadow' | 'scope'
  | 'pixel' | 'chat' | 'vapor' | 'short' | 'code';

export interface RiderOptions {
  mode: RiderMode;
  x?: number;
  y?: number;
  scale?: number;
  opacity?: number;
  jump?: number;
  freezeAt?: number;
  facing?: number;
  eyeRoll?: number;
}

interface Palette {
  feather: string;
  featherShade: string;
  bill: string;
  pouch: string;
  outline: string;
  bicycle: string;
  tire: string;
  highlight: string;
  eye: string;
  weight: number;
}

const BASE: Palette = {
  feather: '#f5eee0', featherShade: '#d9d1c1', bill: '#d79150', pouch: '#c96f57',
  outline: '#493b35', bicycle: '#4d6570', tire: '#332f2e', highlight: '#e7c2a2', eye: '#292721', weight: 3.2,
};

const MODES: Partial<Record<RiderMode, Partial<Palette>>> = {
  rock: { feather: '#ae6945', featherShade: '#9e5338', bill: '#703927', pouch: '#7f3d30', outline: '#d59b70', bicycle: '#a96848', tire: '#814534', eye: '#f4d3a1', highlight: '#c78960', weight: 4 },
  egypt: { feather: '#f4e9ce', featherShade: '#dcb86c', bill: '#c88336', pouch: '#ac573d', outline: '#2a3937', bicycle: '#41605c', tire: '#334344', eye: '#142f32', highlight: '#eed5a0', weight: 4 },
  rubbing: { feather: '#272521', featherShade: '#4f4b41', bill: '#514d44', pouch: '#403e38', outline: '#d4c9ae', bicycle: '#c9bda1', tire: '#b8ac94', eye: '#efe7cf', highlight: '#eee4c8', weight: 3.1 },
  ink: { feather: '#e7e5dc', featherShade: '#c8c9bb', bill: '#cec3a9', pouch: '#c5bda9', outline: '#282e2b', bicycle: '#303632', tire: '#3c423c', highlight: '#f7f2e5', eye: '#1b211d', weight: 2.3 },
  mughal: { feather: '#fff6da', featherShade: '#e1d3a3', bill: '#db9b63', pouch: '#b26d56', outline: '#3a413d', bicycle: '#b58b4a', tire: '#514d40', highlight: '#e7ce79', eye: '#1b272a', weight: 3 },
  wayang: { feather: '#362318', featherShade: '#523222', bill: '#41271a', pouch: '#342014', outline: '#c18c42', bicycle: '#34251b', tire: '#32251e', highlight: '#d3a65e', eye: '#eacb81', weight: 3 },
  woodcut: { feather: '#f7ecd0', featherShade: '#b9c3bd', bill: '#d17a55', pouch: '#ac5d53', outline: '#1e3b55', bicycle: '#25475e', tire: '#18344f', highlight: '#f2d89a', eye: '#142d41', weight: 3.5 },
  oil: { feather: '#ebdaa2', featherShade: '#c3b87c', bill: '#ecae51', pouch: '#bc6751', outline: '#152745', bicycle: '#dfbb65', tire: '#142b4d', highlight: '#f5d678', eye: '#152242', weight: 6 },
  expression: { feather: '#e1af85', featherShade: '#c78378', bill: '#e37d59', pouch: '#bd5d6b', outline: '#402b47', bicycle: '#6c3855', tire: '#382744', highlight: '#f6c48c', eye: '#482a45', weight: 6 },
  shadow: { feather: '#252724', featherShade: '#252724', bill: '#252724', pouch: '#252724', outline: '#1c211f', bicycle: '#282b29', tire: '#262826', highlight: '#393b36', eye: '#252724', weight: 1 },
  scope: { feather: '#102f25', featherShade: '#113b2a', bill: '#164631', pouch: '#123325', outline: '#7bffac', bicycle: '#68f4a0', tire: '#58dc91', highlight: '#b9ffd0', eye: '#b9ffd0', weight: 2.5 },
  chat: { feather: '#fffbe6', featherShade: '#e3e0c1', bill: '#d4a861', pouch: '#d37c72', outline: '#31546c', bicycle: '#5e9097', tire: '#324f68', highlight: '#fff4d7', eye: '#334766', weight: 4.5 },
  vapor: { feather: '#f6ebf8', featherShade: '#d8c3e9', bill: '#f6b58d', pouch: '#d79ab8', outline: '#423673', bicycle: '#54d6d9', tire: '#362c68', highlight: '#fff6db', eye: '#49377e', weight: 4 },
  short: { feather: '#f0e8d7', featherShade: '#c6d0c2', bill: '#e7a77e', pouch: '#e18678', outline: '#303842', bicycle: '#4daaad', tire: '#303841', highlight: '#fff3db', eye: '#282e35', weight: 3 },
  code: { feather: '#f8f4e9', featherShade: '#d5e4d9', bill: '#f0b384', pouch: '#da817b', outline: '#193b3d', bicycle: '#61b8ac', tire: '#234b50', highlight: '#fffaf1', eye: '#183d3d', weight: 3 },
};

export function pedalPhase(t: number) {
  // Two beats at 120 BPM are exactly one second.
  return (t - 5) * TAU;
}

function curved(ctx: Ctx, draw: (path: Ctx) => void, fill: string, stroke: string, weight: number) {
  ctx.beginPath();
  draw(ctx);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.lineWidth = weight;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.strokeStyle = stroke;
  ctx.stroke();
}

function bicycle(ctx: Ctx, phase: number, p: Palette, mode: RiderMode) {
  const rear = [-126, -58] as const;
  const front = [119, -58] as const;
  const r = 57;
  for (const [cx, cy] of [rear, front]) {
    ctx.save();
    ctx.lineWidth = mode === 'rock' ? 5 : 7;
    ctx.strokeStyle = p.tire;
    ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU); ctx.stroke();
    ctx.lineWidth = mode === 'rock' ? 1.5 : 2.2;
    ctx.strokeStyle = p.highlight;
    ctx.beginPath(); ctx.arc(cx, cy, r - 7, 0, TAU); ctx.stroke();
    if (mode !== 'shadow') {
      ctx.lineWidth = mode === 'scope' ? 1.8 : 1.35;
      ctx.strokeStyle = p.bicycle;
      for (let s = 0; s < 12; s++) {
        const a = (s * TAU) / 12 + phase * 1.13;
        line(ctx, [cx, cy, cx + Math.cos(a) * (r - 7), cy + Math.sin(a) * (r - 7)], p.bicycle, ctx.lineWidth, mode === 'rock' ? 0.5 : 0.78);
      }
    }
    ellipse(ctx, cx, cy, 5.5, 5.5, p.bicycle, p.outline, 1);
    ctx.restore();
  }
  const bw = mode === 'rock' ? 5.5 : mode === 'scope' ? 3 : 6;
  line(ctx, [-126, -58, -49, -155, 10, -58, -126, -58], p.bicycle, bw);
  line(ctx, [-49, -155, 68, -152, 10, -58], p.bicycle, bw);
  line(ctx, [68, -152, 119, -58], p.bicycle, bw);
  line(ctx, [-49, -155, -63, -180], p.bicycle, bw);
  line(ctx, [-87, -181, -30, -181], p.outline, 8);
  line(ctx, [68, -152, 78, -184, 101, -187], p.bicycle, bw);
  line(ctx, [93, -190, 113, -190], p.outline, 7);
  // The chainring and crank share the rig's absolute pedal angle.
  ctx.beginPath(); ctx.arc(10, -58, 18, 0, TAU);
  ctx.strokeStyle = p.highlight; ctx.lineWidth = 3; ctx.stroke();
  const px = 10 + 31 * Math.cos(phase);
  const py = -58 + 31 * Math.sin(phase);
  line(ctx, [10, -58, px, py], p.outline, 5);
  ellipse(ctx, px, py, 4, 4, p.outline);
  ctx.save();
  ctx.globalAlpha = mode === 'shadow' ? 1 : 0.42;
  line(ctx, [-126, -58, 10, -58], p.highlight, 1.8);
  ctx.restore();
}

function leg(ctx: Ctx, phase: number, p: Palette, far = false) {
  const a = phase + (far ? Math.PI : 0);
  const footX = 10 + 31 * Math.cos(a);
  const footY = -58 + 31 * Math.sin(a);
  const hipX = far ? -62 : -35;
  const kneeX = hipX + 30 + 23 * Math.cos(a + 0.43);
  const kneeY = -121 + 8 * Math.sin(a);
  line(ctx, [hipX, -177, kneeX, kneeY, footX, footY], p.featherShade, far ? 13 : 16);
  line(ctx, [hipX, -177, kneeX, kneeY, footX, footY], p.outline, 2.5, far ? 0.6 : 0.9);
  line(ctx, [footX - 5, footY, footX + 21, footY + 3], p.bill, 8);
  line(ctx, [footX + 14, footY + 2, footX + 20, footY + 8], p.outline, 1.8);
}

export function drawRider(ctx: Ctx, absoluteTime: number, opts: RiderOptions) {
  const p = { ...BASE, ...(MODES[opts.mode] || {}) };
  const phase = pedalPhase(opts.freezeAt ?? absoluteTime);
  const bob = opts.mode === 'egypt' || opts.mode === 'shadow' ? 0 : Math.sin(phase * 2) * 2.5;
  const mode = opts.mode;
  ctx.save();
  ctx.translate(opts.x ?? 500, (opts.y ?? ROAD_Y) - (opts.jump ?? 0));
  ctx.scale((opts.scale ?? 1) * (opts.facing ?? 1), opts.scale ?? 1);
  ctx.globalAlpha *= opts.opacity ?? 1;
  if (mode === 'scope') {
    ctx.shadowColor = '#4ff59c';
    ctx.shadowBlur = 20;
  } else if (mode === 'vapor') {
    ctx.shadowColor = '#9ef8ee';
    ctx.shadowBlur = 9;
  }
  if (mode === 'pixel') {
    drawPixelRider(ctx, phase);
    ctx.restore();
    return;
  }
  bicycle(ctx, phase, p, mode);
  leg(ctx, phase, p, true);
  ctx.translate(0, bob);

  // The tail and body are separate shapes so the neck remains an obvious pelican silhouette.
  curved(ctx, c => {
    c.moveTo(-103, -226); c.lineTo(-163, -241); c.quadraticCurveTo(-147, -212, -110, -198); c.closePath();
  }, p.featherShade, p.outline, p.weight);
  curved(ctx, c => {
    c.moveTo(-109, -220); c.bezierCurveTo(-128, -267, -52, -276, -22, -232);
    c.bezierCurveTo(0, -201, -25, -178, -66, -181);
    c.bezierCurveTo(-94, -182, -113, -201, -109, -220); c.closePath();
  }, p.feather, p.outline, p.weight);
  leg(ctx, phase, p, false);

  curved(ctx, c => {
    c.moveTo(-85, -219); c.bezierCurveTo(-103, -246, -108, -279, -91, -314);
    c.bezierCurveTo(-73, -351, -30, -357, -15, -328);
    c.bezierCurveTo(-9, -310, -18, -294, -38, -292);
    c.bezierCurveTo(-54, -289, -55, -271, -45, -243); c.closePath();
  }, p.feather, p.outline, p.weight);
  ellipse(ctx, -43, -323, 41, 41, p.feather, p.outline, p.weight);
  // Head crest, joint line, and eye are readable even at thumbnail size.
  for (let i = 0; i < 3; i++) {
    line(ctx, [-72 + i * 11, -354, -80 + i * 7, -379 - i * 4], p.outline, 2.7);
  }
  ellipse(ctx, -20, -330, 9, 8, p.featherShade);
  ellipse(ctx, -19, -330 - (opts.eyeRoll ?? 0) * 5, 4, 4, p.eye);
  ellipse(ctx, -20.4, -332 - (opts.eyeRoll ?? 0) * 5, 1.3, 1.3, '#ffffff');

  curved(ctx, c => {
    c.moveTo(-3, -305); c.quadraticCurveTo(63, -312, 150, -298);
    c.quadraticCurveTo(158, -294, 150, -290); c.quadraticCurveTo(73, -283, 3, -291); c.closePath();
  }, p.bill, p.outline, Math.max(2.5, p.weight));
  curved(ctx, c => {
    c.moveTo(8, -291); c.bezierCurveTo(35, -244, 67, -221, 100, -233);
    c.bezierCurveTo(126, -242, 140, -268, 147, -291);
    c.quadraticCurveTo(76, -283, 8, -291); c.closePath();
  }, p.pouch, p.outline, Math.max(2.4, p.weight));
  line(ctx, [33, -284, 116, -285], p.highlight, 2.3, mode === 'shadow' ? 0 : 0.55);
  ellipse(ctx, 1, -303, 2.7, 1.5, p.outline);

  const flap = Math.sin(phase * 0.5) * (mode === 'ink' || mode === 'oil' ? 11 : 4);
  curved(ctx, c => {
    c.moveTo(-100, -226); c.bezierCurveTo(-77, -247 - flap, -47, -237 - flap, -24, -216);
    c.bezierCurveTo(-22, -197, -70, -183, -101, -211); c.closePath();
  }, p.featherShade, p.outline, p.weight * 0.85);
  for (let i = 0; i < 5; i++) {
    line(ctx, [-89 + i * 9, -210, -79 + i * 9, -196 - i * 0.6], p.outline, 1.7, 0.6);
  }
  line(ctx, [-30, -209, 20, -187, 85, -183], p.feather, 13);
  line(ctx, [-30, -209, 20, -187, 85, -183], p.outline, 2.2);
  line(ctx, [84, -181, 93, -187], p.bill, 6);

  if (mode === 'wayang') {
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14;
      ellipse(ctx, -72 + Math.cos(a) * 29, -218 + Math.sin(a) * 14, 2.9, 2.9, '#dfb56f');
    }
    line(ctx, [-44, -267, -25, 35], '#382719', 3.8);
    line(ctx, [91, -183, 140, 35], '#382719', 3.8);
  }
  if (mode === 'mughal') {
    for (let i = 0; i < 14; i++) {
      const x = -87 + hash(i * 27) * 52;
      const y = -220 + hash(i * 43) * 28;
      ellipse(ctx, x, y, 1.7, 1.7, '#c69358');
    }
  }
  if (mode === 'rock' || mode === 'oil' || mode === 'expression') {
    for (let i = 0; i < 24; i++) {
      const x = -97 + hash(i * 61) * 62;
      const y = -229 + hash(i * 59) * 28;
      line(ctx, [x, y, x + 2 + hash(i * 7) * 8, y + 2], p.highlight, mode === 'oil' ? 3.4 : 1, 0.48);
    }
  }
  ctx.restore();
}

function px(ctx: Ctx, x: number, y: number, w: number, h: number, color: string) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x / 7) * 7, Math.round(y / 7) * 7, Math.round(w / 7) * 7, Math.round(h / 7) * 7);
}

function drawPixelRider(ctx: Ctx, phase: number) {
  const dark = '#30254c';
  const rim = '#f7df8f';
  for (const center of [-126, 119]) {
    for (let i = 0; i < 16; i++) {
      const a = (i * TAU) / 16;
      px(ctx, center + Math.cos(a) * 56, -57 + Math.sin(a) * 56, 8, 8, dark);
      if (i % 2 === 0) line(ctx, [center, -57, center + Math.cos(a + phase) * 45, -57 + Math.sin(a + phase) * 45], '#837db1', 3);
    }
    px(ctx, center - 4, -61, 14, 14, rim);
  }
  line(ctx, [-126, -57, -49, -154, 10, -57, -126, -57], '#f5b15e', 8);
  line(ctx, [-49, -154, 67, -151, 10, -57], '#f5b15e', 8);
  line(ctx, [67, -151, 119, -57], '#f5b15e', 8);
  px(ctx, -112, -251, 119, 70, '#fff1ca');
  px(ctx, -91, -307, 42, 76, '#fff1ca');
  px(ctx, -77, -349, 76, 63, '#fff1ca');
  px(ctx, -14, -321, 160, 21, '#efad62');
  px(ctx, 28, -301, 104, 35, '#da7e70');
  px(ctx, -21, -328, 14, 14, dark);
  px(ctx, -101, -236, 56, 28, '#e4d2a6');
  const pedalX = 10 + Math.cos(phase) * 31;
  const pedalY = -57 + Math.sin(phase) * 31;
  line(ctx, [-40, -176, -6, -120, pedalX, pedalY], '#e4d2a6', 13);
  line(ctx, [-40, -211, 45, -186, 90, -188], '#fff1ca', 11);
  px(ctx, -85, -180, 70, 7, dark);
}