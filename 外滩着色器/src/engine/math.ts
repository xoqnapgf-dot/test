import * as THREE from "three";

export type Col = [number, number, number];

/** Deterministic PRNG so the city is identical on every load. */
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

/** sRGB hex -> linear RGB triple (three's ColorManagement does the conversion). */
export function lin(hex: string | number): Col {
  const c = new THREE.Color(hex as THREE.ColorRepresentation);
  return [c.r, c.g, c.b];
}

export function scale(c: Col, s: number): Col {
  return [c[0] * s, c[1] * s, c[2] * s];
}

export function mixc(a: Col, b: Col, t: number): Col {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

export function jitterCol(c: Col, rnd: () => number, amt = 0.08): Col {
  const k = 1 + (rnd() - 0.5) * 2 * amt;
  return [c[0] * k, c[1] * k, c[2] * k];
}

export const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));
export const smoothstep = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}
