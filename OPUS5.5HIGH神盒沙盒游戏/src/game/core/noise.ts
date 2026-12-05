// Deterministic RNG + tileable Perlin noise used for procedural textures & layouts.
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class Perlin2 {
  private perm = new Uint8Array(512);
  private gx = new Float32Array(256);
  private gy = new Float32Array(256);
  constructor(seed = 1) {
    const r = mulberry32(seed);
    const p = new Uint8Array(256);
    for (let i = 0; i < 256; i++) p[i] = i;
    for (let i = 255; i > 0; i--) {
      const j = Math.floor(r() * (i + 1));
      const t = p[i];
      p[i] = p[j];
      p[j] = t;
    }
    for (let i = 0; i < 512; i++) this.perm[i] = p[i & 255];
    for (let i = 0; i < 256; i++) {
      const a = r() * Math.PI * 2;
      this.gx[i] = Math.cos(a);
      this.gy[i] = Math.sin(a);
    }
  }
  /** periodic perlin noise in [-1,1]-ish; period in lattice units (integer) */
  noise(x: number, y: number, period = 256): number {
    const xi = Math.floor(x);
    const yi = Math.floor(y);
    const xf = x - xi;
    const yf = y - yi;
    const x0 = ((xi % period) + period) % period;
    const y0 = ((yi % period) + period) % period;
    const x1 = (x0 + 1) % period;
    const y1 = (y0 + 1) % period;
    const P = this.perm;
    const h00 = P[P[x0 & 255] + (y0 & 255)];
    const h10 = P[P[x1 & 255] + (y0 & 255)];
    const h01 = P[P[x0 & 255] + (y1 & 255)];
    const h11 = P[P[x1 & 255] + (y1 & 255)];
    const d00 = this.gx[h00] * xf + this.gy[h00] * yf;
    const d10 = this.gx[h10] * (xf - 1) + this.gy[h10] * yf;
    const d01 = this.gx[h01] * xf + this.gy[h01] * (yf - 1);
    const d11 = this.gx[h11] * (xf - 1) + this.gy[h11] * (yf - 1);
    const u = xf * xf * xf * (xf * (xf * 6 - 15) + 10);
    const v = yf * yf * yf * (yf * (yf * 6 - 15) + 10);
    const a = d00 + (d10 - d00) * u;
    const b = d01 + (d11 - d01) * u;
    return (a + (b - a) * v) * 1.414;
  }
  fbm(x: number, y: number, period: number, oct = 5, gain = 0.5): number {
    let s = 0,
      amp = 0.5,
      f = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      s += amp * this.noise(x * f, y * f, period * f);
      norm += amp;
      amp *= gain;
      f *= 2;
    }
    return s / norm;
  }
  ridge(x: number, y: number, period: number, oct = 4): number {
    let s = 0,
      amp = 0.5,
      f = 1,
      norm = 0;
    for (let i = 0; i < oct; i++) {
      let n = 1 - Math.abs(this.noise(x * f, y * f, period * f));
      n *= n;
      s += amp * n;
      norm += amp;
      amp *= 0.5;
      f *= 2;
    }
    return s / norm;
  }
}

export const clamp = (v: number, a = 0, b = 1) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (a: number, b: number, v: number) => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};
export const damp = (a: number, b: number, lambda: number, dt: number) =>
  lerp(a, b, 1 - Math.exp(-lambda * dt));
