import type { HitFxId, ParticleQualityId } from '../types/game';
import type { FlickDir } from '../data/chartData';

export interface BurstParticle {
  alive: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  age: number;
  life: number;
  color: string;
  shape: 'diamond' | 'shard' | 'petal' | 'spark' | 'star' | 'note';
  gravity: number;
  drag: number;
}

export interface ShockRing {
  alive: boolean;
  x: number;
  y: number;
  rx: number;
  ry: number;
  maxRx: number;
  age: number;
  life: number;
  color: string;
  color2: string;
  lineWidth: number;
  kind: 'prism' | 'octagon' | 'minimal' | 'crit';
}

export interface FlickSlash {
  alive: boolean;
  x: number;
  y: number;
  dx: number;
  dy: number;
  age: number;
  life: number;
  color: string;
  color2: string;
  width: number;
}

export interface ReceptorPlume {
  alive: boolean;
  x: number;
  y0: number;
  width: number;
  height: number;
  age: number;
  life: number;
  color: string;
  isCrit: boolean;
}

export interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  vrot: number;
  phase: number;
  side: -1 | 1;
  colorIdx: number;
}

export interface FloatingJudge {
  text: string;
  subText: string;
  subColor: string;
  color: string;
  glow: string;
  age: number;
  life: number;
  isCrit: boolean;
  isRainbowJust: boolean;
}

const MAX_PARTICLES = 480;
const MAX_RINGS = 84;
const MAX_SLASHES = 56;
const MAX_PLUMES = 36;
const AMBIENT_COUNT = 60;

// Draw crisp vector eighth-note (♪) centered at (0,0)
function drawEighthNote(ctx: CanvasRenderingContext2D, s: number) {
  ctx.beginPath();
  ctx.ellipse(-s * 0.28, s * 0.45, s * 0.42, s * 0.30, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = Math.max(1.2, s * 0.20);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(s * 0.08, s * 0.38);
  ctx.lineTo(s * 0.08, -s * 0.72);
  ctx.quadraticCurveTo(s * 0.68, -s * 0.48, s * 0.52, -s * 0.02);
  ctx.stroke();
}

export class ParticleSystem {
  private particles: BurstParticle[] = [];
  private rings: ShockRing[] = [];
  private slashes: FlickSlash[] = [];
  private plumes: ReceptorPlume[] = [];
  private ambient: AmbientMote[] = [];

  private pCursor = 0;
  private rCursor = 0;
  private sCursor = 0;
  private plCursor = 0;

  public judge: FloatingJudge | null = null;
  public comboPop = 0;
  public crashFlash = 0;
  public crashHue: 'azure' | 'gold' | 'rose' = 'azure';
  public stagePulse = 0;

  constructor() {
    for (let i = 0; i < MAX_PARTICLES; i++) {
      this.particles.push({
        alive: false, x: 0, y: 0, vx: 0, vy: 0, size: 4, rot: 0, vrot: 0,
        age: 0, life: 0.4, color: '#fff', shape: 'diamond', gravity: 0, drag: 0.94,
      });
    }
    for (let i = 0; i < MAX_RINGS; i++) {
      this.rings.push({
        alive: false, x: 0, y: 0, rx: 10, ry: 5, maxRx: 70, age: 0, life: 0.35,
        color: '#38BDF8', color2: '#FFFFFF', lineWidth: 2, kind: 'prism',
      });
    }
    for (let i = 0; i < MAX_SLASHES; i++) {
      this.slashes.push({
        alive: false, x: 0, y: 0, dx: 0, dy: -80, age: 0, life: 0.26,
        color: '#FB7185', color2: '#FFFFFF', width: 6,
      });
    }
    for (let i = 0; i < MAX_PLUMES; i++) {
      this.plumes.push({
        alive: false, x: 0, y0: 0, width: 32, height: 95, age: 0, life: 0.17,
        color: '#38BDF8', isCrit: false,
      });
    }
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const side: -1 | 1 = i % 2 === 0 ? -1 : 1;
      this.ambient.push({
        x: side < 0 ? Math.random() * 0.24 : 0.76 + Math.random() * 0.24,
        y: Math.random(),
        vx: (Math.random() - 0.5) * 0.018,
        vy: 0.038 + Math.random() * 0.075,
        size: 3.5 + Math.random() * 5.2,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 3.2,
        phase: Math.random() * Math.PI * 2,
        side,
        colorIdx: i % 5,
      });
    }
  }

  public clear() {
    for (const p of this.particles) p.alive = false;
    for (const r of this.rings) r.alive = false;
    for (const s of this.slashes) s.alive = false;
    for (const pl of this.plumes) pl.alive = false;
    this.judge = null;
    this.comboPop = 0;
    this.crashFlash = 0;
    this.stagePulse = 0;
  }

  public triggerCrash(hue: 'azure' | 'gold' | 'rose', pulseEnabled: boolean) {
    this.crashFlash = 1.0;
    this.crashHue = hue;
    if (pulseEnabled) {
      this.stagePulse = Math.min(1.0, this.stagePulse + 0.85);
    }
  }

  public spawnHit(
    x: number,
    y: number,
    widthPx: number,
    palette: 'tap' | 'crit' | 'flick' | 'cflick' | 'hold' | 'trace' | 'great' | 'good',
    fxStyle: HitFxId,
    quality: ParticleQualityId,
    scale: number,
    flickDir: FlickDir = 'none',
  ) {
    const qMult = quality === 'high' ? 1.0 : (quality === 'medium' ? 0.62 : 0.30);
    const isCrit = palette === 'crit' || palette === 'cflick';
    const isFlick = palette === 'flick' || palette === 'cflick';
    const isTrace = palette === 'trace';

    const colors: Record<typeof palette, [string, string, string]> = {
      tap:    ['#38BDF8', '#93C5FD', '#FFFFFF'],
      crit:   ['#FBBF24', '#FDE68A', '#FFFFFF'],
      flick:  ['#FB7185', '#FDA4AF', '#FFFFFF'],
      cflick: ['#F59E0B', '#FDE047', '#FFFBEB'],
      hold:   ['#2DD4BF', '#99F6E4', '#FFFFFF'],
      trace:  ['#A78BFA', '#DDD6FE', '#FFFFFF'],
      great:  ['#F472B6', '#FBCFE8', '#FFFFFF'],
      good:   ['#34D399', '#A7F3D0', '#FFFFFF'],
    };
    const [c1, c2, c3] = colors[palette];
    const clampedW = Math.min(widthPx, 240);
    const baseR = Math.max(26, Math.min(78, clampedW * 0.58)) * scale;

    // 1. Subtle Low-Glare Receptor Micro-Plume (stays near judge line, NEVER washes out incoming notes!)
    if (fxStyle !== 'minimal' && !isTrace) {
      const pl = this.plumes[this.plCursor++ % MAX_PLUMES];
      pl.alive = true;
      pl.x = x;
      pl.y0 = y;
      pl.width = Math.max(18, Math.min(widthPx * 0.82, 220));
      pl.height = (isCrit ? 112 : 76) * scale;
      pl.age = 0;
      pl.life = isCrit ? 0.19 : 0.14;
      pl.color = isCrit ? '#FDE047' : (isFlick ? '#FB7185' : c1);
      pl.isCrit = isCrit;
    }

    // 2. Jewel-Crisp Perspective Shockwaves (Prism Diamond or Pure Octagon)
    const ringCount = (isCrit || fxStyle === 'ripple') ? 2 : 1;
    for (let rc = 0; rc < ringCount; rc++) {
      const r = this.rings[this.rCursor++ % MAX_RINGS];
      r.alive = true;
      r.x = x;
      r.y = y;
      r.rx = baseR * (0.26 + rc * 0.16);
      r.ry = r.rx * 0.40;
      r.maxRx = baseR * (isCrit ? 1.88 : 1.44) * (1 + rc * 0.30);
      r.age = -rc * 0.032;
      r.life = isCrit ? 0.34 : 0.26;
      r.color = rc === 0 ? c1 : c2;
      r.color2 = c3;
      r.lineWidth = (isCrit ? 3.0 : 2.1) * scale;
      r.kind = fxStyle === 'minimal' ? 'minimal' : (fxStyle === 'ripple' ? 'octagon' : (isCrit ? 'crit' : 'prism'));
    }

    // 3. Directional Flick Light Slash
    if (isFlick) {
      const sl = this.slashes[this.sCursor++ % MAX_SLASHES];
      sl.alive = true;
      sl.x = x;
      sl.y = y;
      const angle = flickDir === 'left' ? -Math.PI * 0.68 : (flickDir === 'right' ? -Math.PI * 0.32 : -Math.PI * 0.5);
      const len = (isCrit ? 138 : 104) * scale;
      sl.dx = Math.cos(angle) * len;
      sl.dy = Math.sin(angle) * len;
      sl.age = 0;
      sl.life = 0.25;
      sl.color = isCrit ? '#FDE047' : '#FB7185';
      sl.color2 = '#FFFFFF';
      sl.width = (isCrit ? 15 : 11) * scale;
    }

    // 4. Styled Particles (Prism Shards / Symphony ♪ Notes / Sakura Petals / Pure Sparks)
    const baseCount = fxStyle === 'minimal' ? (isCrit ? 4 : 2) : (fxStyle === 'ripple' ? (isCrit ? 7 : 4) : (isCrit ? 14 : (isTrace ? 5 : 9)));
    const count = Math.max(1, Math.round(baseCount * qMult));

    for (let i = 0; i < count; i++) {
      const p = this.particles[this.pCursor++ % MAX_PARTICLES];
      p.alive = true;
      p.x = x + (Math.random() - 0.5) * Math.min(widthPx * 0.72, 200);
      p.y = y + (Math.random() - 0.5) * 6;

      let ang = -Math.PI * (0.12 + Math.random() * 0.76);
      if (isFlick) {
        const bias = flickDir === 'left' ? -0.50 : (flickDir === 'right' ? 0.50 : 0);
        ang = -Math.PI * 0.5 + bias + (Math.random() - 0.5) * 0.68;
      }
      const spd = (115 + Math.random() * (isCrit ? 270 : 195)) * scale;
      p.vx = Math.cos(ang) * spd;
      p.vy = Math.sin(ang) * spd * (isFlick ? 1.22 : 0.92);
      p.size = ((isCrit ? 5.6 : 4.2) + Math.random() * 4.5) * scale;
      p.rot = fxStyle === 'symphony' ? (Math.random() - 0.5) * 0.5 : Math.random() * Math.PI * 2;
      p.vrot = fxStyle === 'symphony' ? (Math.random() - 0.5) * 2.2 : (Math.random() - 0.5) * 11;
      p.age = 0;
      p.life = (isCrit ? 0.44 : 0.34) + Math.random() * 0.16;
      p.color = i % 3 === 0 ? c3 : (i % 2 === 0 ? c1 : c2);

      if (fxStyle === 'symphony') {
        p.shape = i % 2 === 0 ? 'note' : 'star';
        p.size *= i % 2 === 0 ? 1.45 : 0.9;
        p.gravity = 75 * scale;
        p.drag = 0.945;
      } else if (fxStyle === 'petal') {
        p.shape = i % 4 === 0 ? 'star' : 'petal';
        p.gravity = 195 * scale;
        p.drag = 0.945;
      } else if (fxStyle === 'ripple' || fxStyle === 'minimal') {
        p.shape = 'spark';
        p.gravity = 40 * scale;
        p.drag = 0.91;
      } else {
        p.shape = isCrit && i % 3 === 0 ? 'star' : (i % 2 === 0 ? 'diamond' : 'shard');
        p.gravity = 155 * scale;
        p.drag = 0.93;
      }
    }
  }

  public spawnHoldSpark(x: number, y: number, crit: boolean, quality: ParticleQualityId, scale: number, fxStyle: HitFxId = 'prism') {
    if (quality === 'low' && Math.random() > 0.38) return;
    const p = this.particles[this.pCursor++ % MAX_PARTICLES];
    p.alive = true;
    p.x = x + (Math.random() - 0.5) * 26 * scale;
    p.y = y;
    p.vx = (Math.random() - 0.5) * 75 * scale;
    p.vy = -(105 + Math.random() * 145) * scale;
    p.size = (3.2 + Math.random() * 3.4) * scale;
    p.rot = fxStyle === 'symphony' ? 0 : Math.random() * Math.PI;
    p.vrot = fxStyle === 'symphony' ? (Math.random() - 0.5) * 1.8 : (Math.random() - 0.5) * 9;
    p.age = 0;
    p.life = 0.28 + Math.random() * 0.13;
    p.color = crit ? (Math.random() > 0.38 ? '#FDE047' : '#FFFFFF') : (Math.random() > 0.38 ? '#2DD4BF' : '#CCFBF1');
    p.shape = fxStyle === 'symphony' && Math.random() > 0.55 ? 'note' : 'diamond';
    if (p.shape === 'note') p.size *= 1.5;
    p.gravity = -20;
    p.drag = 0.94;
  }

  public setJudge(text: string, color: string, glow: string, isCrit: boolean, subText = '', subColor = '#94A3B8', isRainbowJust = false) {
    this.judge = { text, color, glow, isCrit, subText, subColor, age: 0, life: 0.52, isRainbowJust };
  }

  public update(dt: number, mood: 'day' | 'chorus' | 'bridge' | 'build' | 'finale') {
    const cDt = Math.min(0.05, Math.max(0, dt));
    const dragPow = cDt * 60;

    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.alive) continue;
      p.age += cDt;
      if (p.age >= p.life) { p.alive = false; continue; }
      const d = Math.pow(p.drag, dragPow);
      p.vx *= d;
      p.vy = p.vy * d + p.gravity * cDt;
      p.x += p.vx * cDt;
      p.y += p.vy * cDt;
      p.rot += p.vrot * cDt;
    }

    for (let i = 0; i < MAX_RINGS; i++) {
      const r = this.rings[i];
      if (!r.alive) continue;
      r.age += cDt;
      if (r.age >= r.life) { r.alive = false; continue; }
    }

    for (let i = 0; i < MAX_SLASHES; i++) {
      const s = this.slashes[i];
      if (!s.alive) continue;
      s.age += cDt;
      if (s.age >= s.life) { s.alive = false; continue; }
    }

    for (let i = 0; i < MAX_PLUMES; i++) {
      const pl = this.plumes[i];
      if (!pl.alive) continue;
      pl.age += cDt;
      if (pl.age >= pl.life) { pl.alive = false; continue; }
    }

    const isBridge = mood === 'bridge';
    const speedMul = mood === 'finale' ? 1.55 : (mood === 'chorus' ? 1.18 : (isBridge ? -0.34 : 0.46));
    for (let i = 0; i < AMBIENT_COUNT; i++) {
      const m = this.ambient[i];
      m.phase += cDt * 2.1;
      m.rot += m.vrot * cDt * (isBridge ? 0.35 : 1.0);
      m.x += (m.vx + Math.sin(m.phase) * 0.012) * cDt;
      m.y += m.vy * speedMul * cDt;
      if (m.y > 1.06) {
        m.y = -0.05;
        m.x = m.side < 0 ? Math.random() * 0.24 : 0.76 + Math.random() * 0.24;
      } else if (m.y < -0.06) {
        m.y = 1.05;
        m.x = m.side < 0 ? Math.random() * 0.26 : 0.74 + Math.random() * 0.26;
      }
      if (m.side < 0 && m.x > 0.27) m.x = 0.02;
      if (m.side > 0 && m.x < 0.73) m.x = 0.98;
    }

    if (this.judge) {
      this.judge.age += cDt;
      if (this.judge.age >= this.judge.life) this.judge = null;
    }
    this.comboPop = Math.max(0, this.comboPop - cDt * 7.5);
    this.crashFlash = Math.max(0, this.crashFlash - cDt * 2.5);
    this.stagePulse = Math.max(0, this.stagePulse - cDt * 5.2);
  }

  public renderAmbient(ctx: CanvasRenderingContext2D, w: number, h: number, mood: 'day' | 'chorus' | 'bridge' | 'build' | 'finale', quality: ParticleQualityId) {
    const count = quality === 'high' ? AMBIENT_COUNT : (quality === 'medium' ? 34 : 14);
    const activeCount = mood === 'day' ? Math.floor(count * 0.40) : count;
    const confettiPalette = ['#FDE68A', '#FFFFFF', '#BAE6FD', '#FECDD3', '#F59E0B'];
    const isBridge = mood === 'bridge';

    ctx.save();
    for (let i = 0; i < activeCount; i++) {
      const m = this.ambient[i];
      const px = m.x * w;
      const py = m.y * h;
      const twinkle = 0.45 + 0.55 * Math.sin(m.phase * 1.7);
      if (isBridge) {
        ctx.globalAlpha = 0.28 + 0.36 * twinkle;
        ctx.fillStyle = i % 2 === 0 ? '#FDE68A' : '#FED7AA';
        ctx.beginPath();
        ctx.arc(px, py, m.size * 0.44, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(m.rot);
        ctx.scale(1, Math.cos(m.phase * 2.3));
        ctx.globalAlpha = (mood === 'finale' ? 0.66 : (mood === 'chorus' ? 0.48 : 0.26)) * (0.65 + 0.35 * twinkle);
        ctx.fillStyle = confettiPalette[m.colorIdx];
        const s = m.size * (mood === 'finale' ? 1.15 : 0.92);
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.lineTo(s * 0.62, 0);
        ctx.lineTo(0, s);
        ctx.lineTo(-s * 0.62, 0);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();
  }

  public renderBursts(ctx: CanvasRenderingContext2D) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';

    // 1. Subtle Low-Glare Receptor Micro-Plume (gentle, transparent, near judge line only!)
    for (let i = 0; i < MAX_PLUMES; i++) {
      const pl = this.plumes[i];
      if (!pl.alive) continue;
      const u = pl.age / pl.life;
      const alpha = (1 - u) * (1 - u) * (pl.isCrit ? 0.34 : 0.24);
      const curH = pl.height * (0.55 + 0.45 * (1 - u * 0.4));
      const grad = ctx.createLinearGradient(0, pl.y0, 0, pl.y0 - curH);
      grad.addColorStop(0, pl.color);
      grad.addColorStop(0.5, pl.color);
      grad.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(pl.x - pl.width * 0.48, pl.y0);
      ctx.lineTo(pl.x + pl.width * 0.48, pl.y0);
      ctx.lineTo(pl.x + pl.width * 0.34, pl.y0 - curH);
      ctx.lineTo(pl.x - pl.width * 0.34, pl.y0 - curH);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 2. Jewel-Crisp Perspective Shockwaves (Prism Diamond / Pure Octagon)
    for (let i = 0; i < MAX_RINGS; i++) {
      const r = this.rings[i];
      if (!r.alive || r.age < 0) continue;
      const u = r.age / r.life;
      const ease = 1 - Math.pow(1 - u, 3);
      const alpha = (1 - u) * (1 - u);
      const rx = r.rx + (r.maxRx - r.rx) * ease;
      const ry = rx * 0.40;

      ctx.save();
      ctx.translate(r.x, r.y);
      ctx.globalAlpha = alpha * 0.90;
      ctx.strokeStyle = r.color;
      ctx.lineWidth = r.lineWidth * (1 - u * 0.58);

      if (r.kind === 'octagon') {
        // Pure Geometric 8-Sided Perspective Ring (Arcaea / Chunithm AP favorite!)
        ctx.beginPath();
        for (let k = 0; k < 8; k++) {
          const a = (k * Math.PI) / 4 + Math.PI / 8;
          const px = Math.cos(a) * rx;
          const py = Math.sin(a) * ry;
          if (k === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.stroke();
      } else {
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        ctx.stroke();

        if (r.kind === 'prism' || r.kind === 'crit') {
          ctx.globalAlpha = alpha * (r.kind === 'crit' ? 0.92 : 0.65);
          ctx.strokeStyle = r.color2;
          ctx.lineWidth = r.lineWidth * 0.68;
          const d = rx * 0.80;
          ctx.beginPath();
          ctx.moveTo(0, -d * 0.52);
          ctx.lineTo(d, 0);
          ctx.lineTo(0, d * 0.52);
          ctx.lineTo(-d, 0);
          ctx.closePath();
          ctx.stroke();
        }
      }

      // Razor-sharp 4-point starburst cross right on impact
      if (u < 0.40 && r.kind !== 'minimal') {
        const fu = 1 - u / 0.40;
        ctx.fillStyle = r.color2;
        ctx.globalAlpha = fu * (r.kind === 'crit' ? 0.90 : 0.68);
        const sw = rx * 1.18;
        const sh = (r.kind === 'crit' ? 4.2 : 2.6) * fu;
        ctx.beginPath();
        ctx.moveTo(-sw, 0); ctx.lineTo(0, -sh);
        ctx.lineTo(sw, 0);  ctx.lineTo(0, sh);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }

    // 3. Kinetic Flick Light Slashes
    for (let i = 0; i < MAX_SLASHES; i++) {
      const sl = this.slashes[i];
      if (!sl.alive) continue;
      const u = sl.age / sl.life;
      const ease = 1 - Math.pow(1 - u, 2.5);
      const alpha = 1 - u;
      const sx = sl.x + sl.dx * ease * 0.30;
      const sy = sl.y + sl.dy * ease * 0.30;
      const ex = sl.x + sl.dx * ease;
      const ey = sl.y + sl.dy * ease;

      const grad = ctx.createLinearGradient(sx, sy, ex, ey);
      grad.addColorStop(0, 'rgba(255,255,255,0)');
      grad.addColorStop(0.55, sl.color);
      grad.addColorStop(1, sl.color2);

      ctx.save();
      ctx.globalAlpha = alpha * 0.92;
      ctx.strokeStyle = grad;
      ctx.lineWidth = sl.width * (1 - u * 0.70);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(sx, sy);
      ctx.lineTo(ex, ey);
      ctx.stroke();
      ctx.restore();
    }

    // 4. Particles (Diamonds, Shards, Stars, Petals, Musical Notes ♪)
    for (let i = 0; i < MAX_PARTICLES; i++) {
      const p = this.particles[i];
      if (!p.alive) continue;
      const u = p.age / p.life;
      const alpha = 1 - u * u;
      const sz = p.size * (1 - u * 0.48);

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = alpha * 0.92;
      ctx.fillStyle = p.color;
      ctx.strokeStyle = p.color;

      if (p.shape === 'note') {
        drawEighthNote(ctx, sz);
      } else if (p.shape === 'star') {
        ctx.beginPath();
        const rIn = sz * 0.26;
        for (let k = 0; k < 8; k++) {
          const rad = k % 2 === 0 ? sz * 1.35 : rIn;
          const a = (k * Math.PI) / 4;
          if (k === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
          else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
        }
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'diamond') {
        ctx.beginPath();
        ctx.moveTo(0, -sz);
        ctx.lineTo(sz * 0.66, 0);
        ctx.lineTo(0, sz);
        ctx.lineTo(-sz * 0.66, 0);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'shard') {
        ctx.beginPath();
        ctx.moveTo(0, -sz * 1.3);
        ctx.lineTo(sz * 0.44, sz * 0.48);
        ctx.lineTo(-sz * 0.44, sz * 0.88);
        ctx.closePath();
        ctx.fill();
      } else if (p.shape === 'petal') {
        ctx.beginPath();
        ctx.ellipse(0, 0, sz * 1.08, sz * 0.46, 0, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, sz * 0.52, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
