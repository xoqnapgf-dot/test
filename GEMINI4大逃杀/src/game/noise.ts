import { ISLAND_HALF_SIZE, POIS } from './constants';

export function createSeededRng(seed: number): () => number {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash2(ix: number, iz: number): [number, number] {
  const n = Math.imul(ix, 374761393) + Math.imul(iz, 668265263) + 1442695041;
  let h = (n ^ (n >>> 13)) >>> 0;
  h = Math.imul(h, 1274126177) >>> 0;
  const angle = ((h & 0xffff) / 65536) * Math.PI * 2;
  return [Math.cos(angle), Math.sin(angle)];
}

export function noise2D(x: number, z: number): number {
  const ix = Math.floor(x);
  const iz = Math.floor(z);
  const fx = x - ix;
  const fz = z - iz;

  // Quintic interpolation curve from The Book of Shaders Ch.11
  const ux = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
  const uz = fz * fz * fz * (fz * (fz * 6 - 15) + 10);

  const [g00x, g00z] = hash2(ix, iz);
  const [g10x, g10z] = hash2(ix + 1, iz);
  const [g01x, g01z] = hash2(ix, iz + 1);
  const [g11x, g11z] = hash2(ix + 1, iz + 1);

  const n00 = g00x * fx + g00z * fz;
  const n10 = g10x * (fx - 1) + g10z * fz;
  const n01 = g01x * fx + g01z * (fz - 1);
  const n11 = g11x * (fx - 1) + g11z * (fz - 1);

  const nx0 = n00 + (n10 - n00) * ux;
  const nx1 = n01 + (n11 - n01) * ux;
  return (nx0 + (nx1 - nx0) * uz) * 1.414;
}

export function fbm2D(x: number, z: number, octaves = 4): number {
  let value = 0;
  let amp = 0.5;
  let freq = 1.0;
  for (let i = 0; i < octaves; i++) {
    value += amp * noise2D(x * freq, z * freq);
    freq *= 2.02;
    amp *= 0.5;
  }
  return value;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function distToSegment(
  px: number,
  pz: number,
  ax: number,
  az: number,
  bx: number,
  bz: number
): number {
  const vx = bx - ax;
  const vz = bz - az;
  const wx = px - ax;
  const wz = pz - az;
  const lenSq = vx * vx + vz * vz;
  const t = lenSq > 0 ? Math.max(0, Math.min(1, (wx * vx + wz * vz) / lenSq)) : 0;
  const cx = ax + t * vx;
  const cz = az + t * vz;
  return Math.hypot(px - cx, pz - cz);
}

// Road network linking all named POIs through Crown Citadel
const ROAD_SEGMENTS: [number, number, number, number][] = [
  [-64, -56, -4, 6], // Pleasant Plaza -> Crown Citadel
  [64, 54, -4, 6],   // Retail Row -> Crown Citadel
  [58, -62, -4, 6],  // Sunny Orchard -> Crown Citadel
  [-66, 60, -4, 6],  // Breezy Grove -> Crown Citadel
  [-64, -56, 58, -62], // Northern scenic road
  [-66, 60, 64, 54],   // Southern scenic road
];

export function getRoadFactor(x: number, z: number): number {
  // Subtle organic curve wobble on roads
  const wobbleX = x + noise2D(x * 0.035, z * 0.035) * 4.5;
  const wobbleZ = z + noise2D(x * 0.035 + 19.3, z * 0.035 - 7.1) * 4.5;

  let minDist = 999;
  for (let i = 0; i < ROAD_SEGMENTS.length; i++) {
    const [ax, az, bx, bz] = ROAD_SEGMENTS[i];
    const d = distToSegment(wobbleX, wobbleZ, ax, az, bx, bz);
    if (d < minDist) minDist = d;
  }

  // Also town plaza paved squares
  for (let i = 0; i < 2; i++) {
    const poi = POIS[i];
    const dx = Math.abs(x - poi.x);
    const dz = Math.abs(z - poi.z);
    if (dx < 16 && dz < 4.2) minDist = Math.min(minDist, 0.5);
    if (dz < 16 && dx < 4.2) minDist = Math.min(minDist, 0.5);
  }

  return 1.0 - smoothstep(2.1, 4.3, minDist);
}

const POI_TARGET_HEIGHTS: number[] = [4.2, 4.6, 5.4, 7.8, 3.8];

function rawIslandHeight(x: number, z: number): number {
  const r = Math.hypot(x, z);
  // Organic coastline silhouette wobble
  const coastWarp =
    noise2D(x * 0.016 + 3.1, z * 0.016 - 5.7) * 18 +
    noise2D(x * 0.042 - 9.4, z * 0.042 + 2.2) * 6;
  const effectiveRadius = r + coastWarp;
  const coastLimit = ISLAND_HALF_SIZE - 16; // ~164m shoreline

  // Smooth island falloff into ocean
  const landMask = 1.0 - smoothstep(coastLimit - 34, coastLimit + 10, effectiveRadius);
  if (landMask <= 0.001) {
    return -3.4;
  }

  // Rolling Fortnite grassy hills + scenic ridges
  const baseHills = (fbm2D(x * 0.012 + 11.2, z * 0.012 - 4.8, 4) * 0.5 + 0.5) * 13.5;
  const ridge = Math.pow(
    Math.max(0, 1.0 - Math.abs(noise2D(x * 0.009 - 2.3, z * 0.009 + 8.1))),
    2.4
  ) * 6.5;

  let h = -2.2 + landMask * (4.2 + baseHills + ridge * smoothstep(0.35, 0.9, landMask));

  // Flatten named POI towns onto clean buildable terraces
  for (let i = 0; i < POIS.length; i++) {
    const poi = POIS[i];
    const d = Math.hypot(x - poi.x, z - poi.z);
    const flatBlend = 1.0 - smoothstep(poi.radius * 0.62, poi.radius * 1.28, d);
    if (flatBlend > 0) {
      h = h + (POI_TARGET_HEIGHTS[i] - h) * flatBlend * 0.92;
    }
  }

  // Slightly smooth along main dirt roads so driving/sprinting feels buttery
  const road = getRoadFactor(x, z);
  if (road > 0.05 && h > 1.5) {
    h -= road * 0.14;
  }

  return h;
}

// Prebaked 361x361 height grid (-180..+180 at 1m resolution, plus outer clamp) for microsecond bilinear lookups
const GRID_RES = 384;
const HALF_EXTENT = 192;
const heightLut = new Float32Array((GRID_RES + 1) * (GRID_RES + 1));
let lutInitialized = false;

export function initTerrainLut(): void {
  if (lutInitialized) return;
  const stride = GRID_RES + 1;
  for (let iz = 0; iz <= GRID_RES; iz++) {
    const wz = (iz / GRID_RES) * (HALF_EXTENT * 2) - HALF_EXTENT;
    for (let ix = 0; ix <= GRID_RES; ix++) {
      const wx = (ix / GRID_RES) * (HALF_EXTENT * 2) - HALF_EXTENT;
      heightLut[iz * stride + ix] = rawIslandHeight(wx, wz);
    }
  }
  lutInitialized = true;
}

export function getTerrainHeight(x: number, z: number): number {
  if (!lutInitialized) initTerrainLut();
  if (Math.abs(x) >= HALF_EXTENT - 1 || Math.abs(z) >= HALF_EXTENT - 1) {
    return -3.4;
  }
  const gx = ((x + HALF_EXTENT) / (HALF_EXTENT * 2)) * GRID_RES;
  const gz = ((z + HALF_EXTENT) / (HALF_EXTENT * 2)) * GRID_RES;
  const ix = Math.floor(gx);
  const iz = Math.floor(gz);
  const fx = gx - ix;
  const fz = gz - iz;
  const stride = GRID_RES + 1;
  const h00 = heightLut[iz * stride + ix];
  const h10 = heightLut[iz * stride + ix + 1];
  const h01 = heightLut[(iz + 1) * stride + ix];
  const h11 = heightLut[(iz + 1) * stride + ix + 1];
  const hx0 = h00 + (h10 - h00) * fx;
  const hx1 = h01 + (h11 - h01) * fx;
  return hx0 + (hx1 - hx0) * fz;
}

export function getTerrainNormal(x: number, z: number): [number, number, number] {
  const eps = 0.65;
  const hL = getTerrainHeight(x - eps, z);
  const hR = getTerrainHeight(x + eps, z);
  const hD = getTerrainHeight(x, z - eps);
  const hU = getTerrainHeight(x, z + eps);
  const nx = hL - hR;
  const ny = 2 * eps;
  const nz = hD - hU;
  const len = Math.hypot(nx, ny, nz) || 1;
  return [nx / len, ny / len, nz / len];
}
