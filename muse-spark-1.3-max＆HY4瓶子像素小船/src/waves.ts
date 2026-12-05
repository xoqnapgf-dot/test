/* ============================================================
   WaveField: sum of directional travelling waves.
   Single source of truth for:
     - water surface voxel heights
     - ship / floater buoyancy (heave, pitch, roll targets)
     - splash particle kill-plane, spindrift height
   Sea state `sea` in [0..1] scales amplitude ~ Beaufort 1..9.
   ============================================================ */

export interface WaveComp {
  dx: number; dz: number; // normalized direction
  k: number;              // wave number 2π/λ
  amp: number;            // relative amplitude (sums to 1)
  speed: number;          // phase speed
  phase: number;
}

export class WaveField {
  comps: WaveComp[] = [];
  /** Max surface displacement at full storm (world units). */
  maxAmp = 0.62;

  constructor() {
    const raw: Array<[number, number, number, number, number, number]> = [
      // dirX, dirZ, wavelength, amp, speed, phase
      [1.0, 0.18, 7.5, 0.46, 1.05, 0.0],
      [0.72, -0.69, 3.6, 0.27, 1.5, 1.7],
      [-0.38, 0.92, 2.0, 0.17, 2.1, 3.9],
      [0.89, 0.45, 1.0, 0.10, 2.8, 2.3],
    ];
    for (const [dx, dz, lambda, amp, speed, phase] of raw) {
      const l = Math.hypot(dx, dz);
      this.comps.push({ dx: dx / l, dz: dz / l, k: (Math.PI * 2) / lambda, amp, speed, phase });
    }
  }

  /** Amplitude scale from sea state with a dead-calm floor. */
  scale(sea: number): number {
    return 0.05 + sea * sea * 0.95;
  }

  height(x: number, z: number, t: number, sea: number): number {
    const s = this.scale(sea);
    const timeScale = 0.65 + 0.7 * sea;
    let h = 0;
    for (let i = 0; i < this.comps.length; i++) {
      const c = this.comps[i];
      h += c.amp * Math.sin(c.k * (c.dx * x + c.dz * z) - t * c.speed * timeScale + c.phase);
    }
    return h * this.maxAmp * s;
  }

  /** Height + finite-difference slope (for foam + normals). */
  sample(x: number, z: number, t: number, sea: number): { h: number; sx: number; sz: number } {
    const e = 0.22;
    const h = this.height(x, z, t, sea);
    const hx = this.height(x + e, z, t, sea);
    const hz = this.height(x, z + e, t, sea);
    return { h, sx: (hx - h) / e, sz: (hz - h) / e };
  }
}

/** Critically-damped-ish spring integrator for buoyant bodies. */
export class Spring3 {
  x = 0; v = 0;
  constructor(public stiffness = 3.0, public damping = 1.7) {}
  /** Integrate toward target. Returns new x. */
  step(target: number, dt: number): number {
    const a = (target - this.x) * this.stiffness - this.v * this.damping;
    this.v += a * dt;
    this.x += this.v * dt;
    return this.x;
  }
  /** Instant velocity kick (cannon recoil, wave slap). */
  kick(dv: number) { this.v += dv; }
}

export function beaufortLabel(sea: number): string {
  if (sea < 0.12) return '风平浪静 · 如镜';
  if (sea < 0.28) return '软风 · 涟漪';
  if (sea < 0.45) return '微风 · 小浪';
  if (sea < 0.62) return '和缓 · 中浪';
  if (sea < 0.78) return '大浪 · 白沫';
  if (sea < 0.92) return '狂涛 · 浪花飞溅';
  return '风暴 · 惊涛骇浪';
}
