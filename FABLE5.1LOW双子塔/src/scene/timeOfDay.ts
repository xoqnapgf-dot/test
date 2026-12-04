import * as THREE from "three";

/**
 * Continuous 24h palette. Every visual parameter is derived from `hour` via
 * smooth keyframe interpolation (wrap-around), so transitions never pop.
 */
export interface DayState {
  skyTop: THREE.Color;
  skyMid: THREE.Color;
  skyBottom: THREE.Color;
  horizonGlow: THREE.Color;
  sunColor: THREE.Color;
  ambientColor: THREE.Color;
  fogColor: THREE.Color;
  ambient: number; // 0..1 ambient light amount
  sunIntensity: number; // 0..1 direct light amount
  windows: number; // 0..1 window emissive amount
  stars: number; // 0..1 star visibility
  bloom: number; // bloom strength
  exposure: number;
  cloudTint: THREE.Color;
  waterTint: THREE.Color;
  ribbonTint: THREE.Color;
}

interface Key {
  h: number;
  skyTop: string;
  skyMid: string;
  skyBottom: string;
  horizonGlow: string;
  sun: string;
  ambientColor: string;
  fog: string;
  ambient: number;
  sunI: number;
  windows: number;
  stars: number;
  bloom: number;
  exposure: number;
  cloud: string;
  water: string;
  ribbon: string;
}

// Keyframes around the clock. Hour values must be strictly increasing.
const KEYS: Key[] = [
  { h: 0.0, skyTop: "#03040c", skyMid: "#0a1130", skyBottom: "#141c42", horizonGlow: "#1b2650", sun: "#b9c6ff", ambientColor: "#6e7fc4", fog: "#070b1f", ambient: 0.34, sunI: 0.22, windows: 1.0, stars: 1.0, bloom: 0.38, exposure: 1.05, cloud: "#1a2250", water: "#0a1234", ribbon: "#7fd0ff" },
  { h: 4.0, skyTop: "#04061a", skyMid: "#101640", skyBottom: "#262a58", horizonGlow: "#3a2f5e", sun: "#b9c6ff", ambientColor: "#6e78bc", fog: "#0b0f28", ambient: 0.34, sunI: 0.18, windows: 0.9, stars: 0.9, bloom: 0.38, exposure: 1.05, cloud: "#242a5a", water: "#10183c", ribbon: "#9ab8ff" },
  { h: 5.4, skyTop: "#0d1440", skyMid: "#3a2d66", skyBottom: "#8a4a6a", horizonGlow: "#e07a5a", sun: "#ffb28a", ambientColor: "#8a6a9a", fog: "#3a2a4a", ambient: 0.35, sunI: 0.2, windows: 0.7, stars: 0.45, bloom: 0.38, exposure: 1.05, cloud: "#7a4a6e", water: "#2a2448", ribbon: "#ff9fc0" },
  { h: 6.5, skyTop: "#2a4d96", skyMid: "#7a86c0", skyBottom: "#f5a874", horizonGlow: "#ffc48a", sun: "#ffc99a", ambientColor: "#c7a7b0", fog: "#d9a28a", ambient: 0.55, sunI: 0.75, windows: 0.3, stars: 0.0, bloom: 0.36, exposure: 1.0, cloud: "#ffb98f", water: "#5a5c8c", ribbon: "#ffd38a" },
  { h: 8.5, skyTop: "#3b7ad8", skyMid: "#86b7ee", skyBottom: "#d8ebfb", horizonGlow: "#f3f3f0", sun: "#fff3dc", ambientColor: "#bcd3ee", fog: "#cfe0f4", ambient: 0.85, sunI: 0.95, windows: 0.0, stars: 0.0, bloom: 0.25, exposure: 1.0, cloud: "#ffffff", water: "#5b8fcc", ribbon: "#8ad8ff" },
  { h: 12.5, skyTop: "#2a66cc", skyMid: "#6fa9ec", skyBottom: "#c6def7", horizonGlow: "#e6eef8", sun: "#ffffff", ambientColor: "#aecbf0", fog: "#bcd5f0", ambient: 1.0, sunI: 1.0, windows: 0.0, stars: 0.0, bloom: 0.23, exposure: 1.0, cloud: "#ffffff", water: "#4f88c8", ribbon: "#7fe0ff" },
  { h: 16.5, skyTop: "#3a6cc4", skyMid: "#8fb0e0", skyBottom: "#f2cf9a", horizonGlow: "#ffe2b0", sun: "#ffe0a6", ambientColor: "#d6c8c0", fog: "#e6cfae", ambient: 0.9, sunI: 0.95, windows: 0.05, stars: 0.0, bloom: 0.27, exposure: 1.0, cloud: "#fff0d6", water: "#6a88b8", ribbon: "#ffd080" },
  { h: 18.6, skyTop: "#243a84", skyMid: "#8b5a8e", skyBottom: "#ff8a52", horizonGlow: "#ffae60", sun: "#ff7a3c", ambientColor: "#b58a90", fog: "#c47a66", ambient: 0.55, sunI: 0.7, windows: 0.45, stars: 0.05, bloom: 0.41, exposure: 1.0, cloud: "#ff9a66", water: "#6a4e78", ribbon: "#ff9a6a" },
  { h: 20.0, skyTop: "#0b1240", skyMid: "#3a2a6a", skyBottom: "#8a4a76", horizonGlow: "#c86a6a", sun: "#d08aa0", ambientColor: "#7a6a9a", fog: "#3a2a52", ambient: 0.32, sunI: 0.2, windows: 0.9, stars: 0.55, bloom: 0.38, exposure: 1.05, cloud: "#5a3a6e", water: "#2a2050", ribbon: "#d08cff" },
  { h: 22.0, skyTop: "#03040e", skyMid: "#0a1132", skyBottom: "#161e46", horizonGlow: "#222c58", sun: "#b9c6ff", ambientColor: "#6e7fc4", fog: "#070b1f", ambient: 0.34, sunI: 0.22, windows: 1.0, stars: 1.0, bloom: 0.38, exposure: 1.05, cloud: "#1a2250", water: "#0a1234", ribbon: "#7fd0ff" },
];

const smooth = (t: number) => t * t * (3 - 2 * t);

function findSegment(hour: number): [Key, Key, number] {
  const h = ((hour % 24) + 24) % 24;
  for (let i = 0; i < KEYS.length; i++) {
    const a = KEYS[i];
    const b = KEYS[(i + 1) % KEYS.length];
    const bh = i + 1 < KEYS.length ? b.h : b.h + 24;
    if (h >= a.h && h < bh) {
      return [a, b, smooth((h - a.h) / (bh - a.h))];
    }
  }
  // h < KEYS[0].h  (only happens if first key isn't 0)
  const a = KEYS[KEYS.length - 1];
  const b = KEYS[0];
  const span = b.h + 24 - a.h;
  return [a, b, smooth((h + 24 - a.h) / span)];
}

const cA = new THREE.Color();
const cB = new THREE.Color();
function lerpColor(out: THREE.Color, a: string, b: string, t: number) {
  cA.set(a);
  cB.set(b);
  // Interpolate in linear space for natural blending
  out.copy(cA).lerp(cB, t);
  return out;
}

export function createDayState(): DayState {
  return {
    skyTop: new THREE.Color(),
    skyMid: new THREE.Color(),
    skyBottom: new THREE.Color(),
    horizonGlow: new THREE.Color(),
    sunColor: new THREE.Color(),
    ambientColor: new THREE.Color(),
    fogColor: new THREE.Color(),
    ambient: 0,
    sunIntensity: 0,
    windows: 0,
    stars: 0,
    bloom: 0.00,
    exposure: 1,
    cloudTint: new THREE.Color(),
    waterTint: new THREE.Color(),
    ribbonTint: new THREE.Color(),
  };
}

export function evaluateDay(hour: number, out: DayState): DayState {
  const [a, b, t] = findSegment(hour);
  const l = (x: number, y: number) => x + (y - x) * t;
  lerpColor(out.skyTop, a.skyTop, b.skyTop, t);
  lerpColor(out.skyMid, a.skyMid, b.skyMid, t);
  lerpColor(out.skyBottom, a.skyBottom, b.skyBottom, t);
  lerpColor(out.horizonGlow, a.horizonGlow, b.horizonGlow, t);
  lerpColor(out.sunColor, a.sun, b.sun, t);
  lerpColor(out.ambientColor, a.ambientColor, b.ambientColor, t);
  lerpColor(out.fogColor, a.fog, b.fog, t);
  lerpColor(out.cloudTint, a.cloud, b.cloud, t);
  lerpColor(out.waterTint, a.water, b.water, t);
  lerpColor(out.ribbonTint, a.ribbon, b.ribbon, t);
  out.ambient = l(a.ambient, b.ambient);
  out.sunIntensity = l(a.sunI, b.sunI);
  out.windows = l(a.windows, b.windows);
  out.stars = l(a.stars, b.stars);
  out.bloom = l(a.bloom, b.bloom);
  out.exposure = l(a.exposure, b.exposure);
  return out;
}

/** Sun direction: rises in the east (+x), sets in the west (-x), arcs through the south (-z). */
export function sunDirection(hour: number, out: THREE.Vector3): THREE.Vector3 {
  const a = ((hour - 5.6) / 13.6) * Math.PI; // rises 05:36, sets 19:12
  const elev = Math.sin(a) * THREE.MathUtils.degToRad(68);
  const ce = Math.cos(elev);
  out.set(Math.cos(a) * ce, Math.sin(elev), 0.38 * ce);
  return out.normalize();
}

/** Moon takes the opposite half of the sky. */
export function moonDirection(hour: number, out: THREE.Vector3): THREE.Vector3 {
  const a = ((hour - 19.5) / 10.5) * Math.PI;
  const elev = Math.sin(a) * THREE.MathUtils.degToRad(55);
  const ce = Math.cos(elev);
  out.set(Math.cos(a) * ce * -1, Math.sin(elev), -0.6 * ce);
  return out.normalize();
}

export function phaseLabel(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  if (h < 4.5) return "深夜";
  if (h < 6) return "黎明";
  if (h < 7.5) return "日出";
  if (h < 11) return "清晨";
  if (h < 14.5) return "正午";
  if (h < 17.5) return "午后";
  if (h < 19.3) return "日落";
  if (h < 20.8) return "暮色";
  return "夜晚";
}

export function formatHour(hour: number): string {
  const h = ((hour % 24) + 24) % 24;
  const hh = Math.floor(h);
  const mm = Math.floor((h - hh) * 60);
  return `${hh.toString().padStart(2, "0")}:${mm.toString().padStart(2, "0")}`;
}
