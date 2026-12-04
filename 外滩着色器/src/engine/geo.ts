/**
 * Stylised geography of the Bund / Lujiazui diorama.
 * Axes: +x = south, -x = north, -z = east (Pudong), +z = west (Puxi).
 * Horizontal scale ≈ 130 units / km (compressed in depth), vertical ≈ 0.3 units / m.
 * Landmark order seen from the Bund (left→right): Oriental Pearl, Jin Mao, SWFC, Shanghai Tower.
 */
export const RIVER_HALF = 32;
export const RIVER_Z = -20;
export const BEND_X = -70; // where the Huangpu starts to curve east (north of the Bund)
export const BEND_CZ = -90;
export const BEND_R = 70;
export const CREEK_X = -118; // Suzhou Creek mouth (Waibaidu Bridge)
export const CREEK_HALF = 5;

export const BOUNDS = { x0: -235, x1: 245, z0: -285, z1: 170 };

export function riverDist(x: number, z: number): number {
  if (x >= BEND_X) return Math.abs(z - RIVER_Z);
  if (z > BEND_CZ) {
    const dx = x - BEND_X;
    const dz = z - BEND_CZ;
    return Math.abs(Math.sqrt(dx * dx + dz * dz) - BEND_R);
  }
  return Math.abs(x - (BEND_X - BEND_R));
}

export function isCreek(x: number, z: number) {
  return z > -2 && Math.abs(x - CREEK_X) < CREEK_HALF;
}

export function isWater(x: number, z: number) {
  return riverDist(x, z) < RIVER_HALF || isCreek(x, z);
}

/** Pudong = inside of the bend. */
export function isPudong(x: number, z: number) {
  if (x >= BEND_X) return z < RIVER_Z;
  if (z > BEND_CZ) {
    const dx = x - BEND_X;
    const dz = z - BEND_CZ;
    return Math.sqrt(dx * dx + dz * dz) < BEND_R && z < RIVER_Z + 10;
  }
  return x > BEND_X - BEND_R;
}

/** Centre line of the river as a dense polyline (used by boats). Flows from south to the bend and then east. */
export function riverPolyline(): { x: number; z: number }[] {
  const pts: { x: number; z: number }[] = [];
  for (let x = 250; x > BEND_X; x -= 4) pts.push({ x, z: RIVER_Z });
  for (let a = 0; a <= Math.PI / 2 + 1e-6; a += Math.PI / 2 / 30) {
    pts.push({ x: BEND_X - Math.sin(a) * BEND_R, z: BEND_CZ + Math.cos(a) * BEND_R });
  }
  for (let z = BEND_CZ - 4; z > -300; z -= 4) pts.push({ x: BEND_X - BEND_R, z });
  return pts;
}

export interface WalkArea {
  name: string;
  x0: number;
  x1: number;
  z0: number;
  z1: number;
  weight: number;
}

export const WALK_AREAS: WalkArea[] = [
  { name: "bund", x0: -66, x1: 116, z0: 13.6, z1: 25.2, weight: 0.62 },
  { name: "nanjing", x0: -15.5, x1: -10.5, z0: 40, z1: 158, weight: 0.2 },
  { name: "pudong", x0: -60, x1: 170, z0: -61, z1: -55, weight: 0.18 },
];

export function nearestArea(x: number, z: number): WalkArea {
  let best = WALK_AREAS[0];
  let bd = Infinity;
  for (const a of WALK_AREAS) {
    const cx = Math.max(a.x0, Math.min(a.x1, x));
    const cz = Math.max(a.z0, Math.min(a.z1, z));
    const d = (cx - x) ** 2 + (cz - z) ** 2;
    if (d < bd) {
      bd = d;
      best = a;
    }
  }
  return best;
}

export const LANDMARKS = {
  pearl: { x: -9, z: -94 },
  jinmao: { x: 23, z: -153 },
  swfc: { x: 65, z: -176 },
  shTower: { x: 83, z: -152 },
  ring: { x: 16, z: -118 },
  green: { x: -8, z: -143 },
};
