import * as THREE from "three";

/**
 * Time-of-day palette. Keyframes are cyclic (24h wraps to 0h) and every channel
 * is interpolated with a smoothstep in *linear* colour space, so there is never a
 * discontinuity — including at midnight.
 */
type KeyDef = {
  h: number;
  skyTop: string;
  skyMid: string;
  horizon: string;
  sun: string;
  sunInt: number;
  moonInt: number;
  ambSky: string;
  ambGround: string;
  ambInt: number;
  fog: string;
  fogDensity: number;
  night: number;
  windows: number;
  additive: number;
  bloom: number;
  exposure: number;
  stars: number;
  waterDeep: string;
  waterShallow: string;
  dust: string;
  dustAlpha: number;
  cloudLit: string;
  cloudShadow: string;
  ribA: string;
  ribB: string;
  ribC: string;
  tint: string;
};

const KEYS: KeyDef[] = [
  {
    h: 0, skyTop: "#03071a", skyMid: "#0a1440", horizon: "#1d2a64", sun: "#000000", sunInt: 0, moonInt: 0.42,
    ambSky: "#3d5199", ambGround: "#121733", ambInt: 0.34, fog: "#0f1940", fogDensity: 0.0016,
    night: 1, windows: 0.62, additive: 0.85, bloom: 1.05, exposure: 1.0, stars: 1,
    waterDeep: "#030716", waterShallow: "#0d1c4a", dust: "#9fb6ff", dustAlpha: 0.55,
    cloudLit: "#26305e", cloudShadow: "#0a0f2e", ribA: "#ff4fa3", ribB: "#39e1ff", ribC: "#ffd36b", tint: "#c8d4ff",
  },
  {
    h: 3.6, skyTop: "#04081c", skyMid: "#0c1642", horizon: "#232c66", sun: "#000000", sunInt: 0, moonInt: 0.36,
    ambSky: "#3a4d92", ambGround: "#121633", ambInt: 0.33, fog: "#121b44", fogDensity: 0.0017,
    night: 0.92, windows: 0.36, additive: 0.82, bloom: 0.98, exposure: 1.0, stars: 1,
    waterDeep: "#040818", waterShallow: "#0e1d4c", dust: "#a8b8ff", dustAlpha: 0.5,
    cloudLit: "#2a3262", cloudShadow: "#0b1030", ribA: "#ff5fae", ribB: "#4bd8ff", ribC: "#ffd98a", tint: "#c8d2ff",
  },
  {
    h: 5.2, skyTop: "#18214e", skyMid: "#4a4a88", horizon: "#d98d8a", sun: "#ff9a6a", sunInt: 0.18, moonInt: 0.12,
    ambSky: "#6b70aa", ambGround: "#2a2541", ambInt: 0.46, fog: "#6d6992", fogDensity: 0.0019,
    night: 0.72, windows: 0.3, additive: 0.58, bloom: 0.82, exposure: 1.02, stars: 0.42,
    waterDeep: "#141a3a", waterShallow: "#4c4b7a", dust: "#ffc1a0", dustAlpha: 0.42,
    cloudLit: "#eb9c8c", cloudShadow: "#3c3a6b", ribA: "#ff7a8a", ribB: "#8a7dff", ribC: "#ffc27a", tint: "#ffd8d0",
  },
  {
    h: 6.4, skyTop: "#3d6db2", skyMid: "#a2b5da", horizon: "#ffc28c", sun: "#ffb272", sunInt: 1.1, moonInt: 0,
    ambSky: "#aabae2", ambGround: "#6d5d5c", ambInt: 0.7, fog: "#ebc9b3", fogDensity: 0.0022,
    night: 0.14, windows: 0.1, additive: 0.14, bloom: 0.55, exposure: 1.02, stars: 0,
    waterDeep: "#2c4a7a", waterShallow: "#cdab9c", dust: "#ffd9a8", dustAlpha: 0.55,
    cloudLit: "#ffd2a2", cloudShadow: "#8c80aa", ribA: "#ff6f61", ribB: "#3fa7d6", ribC: "#f7c548", tint: "#fff0e0",
  },
  {
    h: 9, skyTop: "#468cd8", skyMid: "#8fc0ec", horizon: "#dcecf6", sun: "#fff1dc", sunInt: 1.45, moonInt: 0,
    ambSky: "#b9d5f1", ambGround: "#8b8171", ambInt: 0.84, fog: "#d6e5ef", fogDensity: 0.0017,
    night: 0, windows: 0, additive: 0, bloom: 0.32, exposure: 1.0, stars: 0,
    waterDeep: "#2a5f8b", waterShallow: "#93bbcf", dust: "#fff6d8", dustAlpha: 0.32,
    cloudLit: "#ffffff", cloudShadow: "#a9b9d2", ribA: "#e8505b", ribB: "#2b7bba", ribC: "#f2b134", tint: "#ffffff",
  },
  {
    h: 12.5, skyTop: "#3a80d4", skyMid: "#80b7eb", horizon: "#e3eff7", sun: "#fffaf0", sunInt: 1.55, moonInt: 0,
    ambSky: "#c5ddf5", ambGround: "#968b79", ambInt: 0.9, fog: "#dde8f0", fogDensity: 0.0015,
    night: 0, windows: 0, additive: 0, bloom: 0.3, exposure: 1.0, stars: 0,
    waterDeep: "#28608f", waterShallow: "#9cc4d6", dust: "#fffbe8", dustAlpha: 0.28,
    cloudLit: "#ffffff", cloudShadow: "#b2c2da", ribA: "#e4475a", ribB: "#1f86c4", ribC: "#f4b63a", tint: "#ffffff",
  },
  {
    h: 16, skyTop: "#3f7bcb", skyMid: "#93bde6", horizon: "#f1e3ca", sun: "#ffe3ba", sunInt: 1.42, moonInt: 0,
    ambSky: "#bed2ea", ambGround: "#94826c", ambInt: 0.84, fog: "#e8dcc9", fogDensity: 0.0017,
    night: 0, windows: 0.02, additive: 0, bloom: 0.36, exposure: 1.0, stars: 0,
    waterDeep: "#2d5a86", waterShallow: "#b9c3c6", dust: "#ffeccc", dustAlpha: 0.36,
    cloudLit: "#fff5e6", cloudShadow: "#b0b4cc", ribA: "#ef5a4f", ribB: "#2e7fb8", ribC: "#f5a83a", tint: "#fff8ec",
  },
  {
    h: 17.8, skyTop: "#3e5f9f", skyMid: "#c48ea2", horizon: "#ffb46c", sun: "#ff9a4a", sunInt: 1.22, moonInt: 0,
    ambSky: "#c9a2aa", ambGround: "#6b4a41", ambInt: 0.7, fog: "#f0b28a", fogDensity: 0.0023,
    night: 0.16, windows: 0.16, additive: 0.1, bloom: 0.66, exposure: 1.02, stars: 0,
    waterDeep: "#3a4a79", waterShallow: "#e9a272", dust: "#ffc070", dustAlpha: 0.62,
    cloudLit: "#ffb282", cloudShadow: "#8b6b9b", ribA: "#ff5e5b", ribB: "#ffb84d", ribC: "#7a5cff", tint: "#ffe2c4",
  },
  {
    h: 18.8, skyTop: "#283a7b", skyMid: "#7b5a99", horizon: "#ff7c5a", sun: "#ff6a3a", sunInt: 0.5, moonInt: 0.04,
    ambSky: "#8b7bb1", ambGround: "#3a2a41", ambInt: 0.54, fog: "#8b6a9b", fogDensity: 0.0021,
    night: 0.58, windows: 0.42, additive: 0.46, bloom: 0.92, exposure: 1.02, stars: 0.1,
    waterDeep: "#1a2051", waterShallow: "#a26172", dust: "#ff9ac0", dustAlpha: 0.52,
    cloudLit: "#ff8c6c", cloudShadow: "#4a3a6b", ribA: "#ff4f8b", ribB: "#ffb347", ribC: "#47c6ff", tint: "#f2d0e6",
  },
  {
    h: 19.7, skyTop: "#0e1949", skyMid: "#24357b", horizon: "#5c5caa", sun: "#000000", sunInt: 0, moonInt: 0.22,
    ambSky: "#4b5ba2", ambGround: "#1a1a38", ambInt: 0.44, fog: "#2a3571", fogDensity: 0.0018,
    night: 0.92, windows: 0.78, additive: 0.76, bloom: 1.1, exposure: 1.0, stars: 0.5,
    waterDeep: "#0a1237", waterShallow: "#2b3b82", dust: "#a8c0ff", dustAlpha: 0.52,
    cloudLit: "#3b4b8b", cloudShadow: "#141a41", ribA: "#ff3fa4", ribB: "#2fe6ff", ribC: "#ffd166", tint: "#d0d8ff",
  },
  {
    h: 21.6, skyTop: "#040920", skyMid: "#0c1748", horizon: "#22306c", sun: "#000000", sunInt: 0, moonInt: 0.42,
    ambSky: "#3f539b", ambGround: "#131834", ambInt: 0.35, fog: "#111b44", fogDensity: 0.0016,
    night: 1, windows: 0.86, additive: 0.85, bloom: 1.14, exposure: 1.0, stars: 0.95,
    waterDeep: "#030716", waterShallow: "#0e1e4e", dust: "#9fb6ff", dustAlpha: 0.56,
    cloudLit: "#283262", cloudShadow: "#0a0f2e", ribA: "#ff4fa3", ribB: "#39e1ff", ribC: "#ffd36b", tint: "#c8d4ff",
  },
];

const COLOR_KEYS = [
  "skyTop", "skyMid", "horizon", "sun", "ambSky", "ambGround", "fog", "waterDeep", "waterShallow",
  "dust", "cloudLit", "cloudShadow", "ribA", "ribB", "ribC", "tint",
] as const;
const NUM_KEYS = [
  "sunInt", "moonInt", "ambInt", "fogDensity", "night", "windows", "additive", "bloom", "exposure", "stars", "dustAlpha",
] as const;

type ColorKey = (typeof COLOR_KEYS)[number];
type NumKey = (typeof NUM_KEYS)[number];

export type Palette = { [K in ColorKey]: THREE.Color } & { [K in NumKey]: number };

// Pre-convert keyframes to linear colours once.
const PRE = KEYS.map((k) => {
  const o: Record<string, THREE.Color | number> = { h: k.h };
  for (const c of COLOR_KEYS) o[c] = new THREE.Color(k[c]);
  for (const n of NUM_KEYS) o[n] = k[n];
  return o;
});

export function createPalette(): Palette {
  const p: Record<string, THREE.Color | number> = {};
  for (const c of COLOR_KEYS) p[c] = new THREE.Color();
  for (const n of NUM_KEYS) p[n] = 0;
  return p as unknown as Palette;
}

/** Evaluate palette at hour h (any real number; wrapped to [0,24)). */
export function samplePalette(hour: number, out: Palette): Palette {
  const h = ((hour % 24) + 24) % 24;
  const n = PRE.length;
  let i = n - 1;
  for (let k = 0; k < n; k++) {
    if ((PRE[k].h as number) <= h) i = k;
  }
  const a = PRE[i];
  const b = PRE[(i + 1) % n];
  const ha = a.h as number;
  let hb = b.h as number;
  if (hb <= ha) hb += 24;
  let hh = h;
  if (hh < ha) hh += 24;
  let t = (hh - ha) / (hb - ha);
  t = t * t * (3 - 2 * t);
  for (const c of COLOR_KEYS) (out[c] as THREE.Color).copy(a[c] as THREE.Color).lerp(b[c] as THREE.Color, t);
  for (const k of NUM_KEYS) (out as Record<string, number | THREE.Color>)[k] = (a[k] as number) * (1 - t) + (b[k] as number) * t;
  return out;
}

/** Sun direction (unit) for hour. Rises in the east (-z), culminates in the south (+x), sets in the west (+z). */
export function sunDirection(hour: number, out: THREE.Vector3) {
  const a = ((hour - 6) / 12) * Math.PI;
  out.set(Math.sin(a) * 0.5, Math.sin(a) * 0.86, -Math.cos(a));
  return out.normalize();
}

export function moonDirection(hour: number, out: THREE.Vector3) {
  const a = ((hour - 18) / 12) * Math.PI;
  out.set(Math.abs(Math.sin(a)) * 0.55 + 0.1, Math.sin(a) * 0.7, -Math.cos(a) * 0.9);
  return out.normalize();
}

export const TIME_PRESETS = [
  { label: "破晓", en: "Dawn", h: 5.6 },
  { label: "清晨", en: "Morning", h: 7.4 },
  { label: "正午", en: "Noon", h: 12.5 },
  { label: "黄昏", en: "Golden", h: 17.7 },
  { label: "蓝调", en: "Blue hour", h: 19.4 },
  { label: "深夜", en: "Night", h: 22.5 },
];

/** CSS gradient that mirrors the palette, used by the timeline UI. */
export function paletteGradientCSS(): string {
  const tmp = createPalette();
  const stops: string[] = [];
  for (let i = 0; i <= 48; i++) {
    const h = (i / 48) * 24;
    samplePalette(h, tmp);
    const c = tmp.skyMid.clone().lerp(tmp.horizon, 0.45);
    stops.push(`#${c.getHexString()} ${((i / 48) * 100).toFixed(2)}%`);
  }
  return `linear-gradient(90deg, ${stops.join(",")})`;
}
