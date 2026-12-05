import * as THREE from 'three';
import { VoxelChunk, jitter, mulberry32, dummy, toColor } from './voxel';

/* ============================================================
   HMS TEMPEST — voxel galleon.
   Local space: bow toward +X, origin at waterline amidships.
   Voxel size 0.3. App scales the group (~0.62) to fit the bottle.
   ============================================================ */

export const SHIP_VOXEL = 0.3;

export interface FlagCloth {
  mesh: THREE.InstancedMesh;
  base: Float32Array;
  cols: number;
  rows: number;
  update: (t: number, wind: number) => void;
}

export interface ShipRefs {
  group: THREE.Group;
  flags: FlagCloth[];
  lanternMat: THREE.MeshStandardMaterial;
  windowMat: THREE.MeshStandardMaterial;
  muzzlesPort: THREE.Object3D[];
  muzzlesStarboard: THREE.Object3D[];
  voxelCount: number;
}

const rng = mulberry32(20240);

// ---- hull form curves (t: 0 stern → 1 bow) ----
function halfBreadth(t: number): number {
  const s = Math.sin(Math.PI * (0.1 + 0.9 * t));
  return Math.max(0.14, 1.45 * Math.pow(Math.max(s, 0), 0.65));
}
function deckYAtX(x: number): number {
  const t = (x + 4.5) / 9;
  return 0.15 + 0.75 * Math.pow(Math.abs(t - 0.45) / 0.55, 2.2);
}
function keelYAtX(x: number): number {
  const t = (x + 4.5) / 9;
  const s = Math.sin(Math.PI * (0.06 + 0.88 * t));
  return -(0.25 + 1.35 * Math.pow(Math.max(s, 0), 0.6));
}
function widthAt(x: number, y: number): number {
  const b = halfBreadth((x + 4.5) / 9);
  const d = deckYAtX(x), k = keelYAtX(x);
  const f = THREE.MathUtils.clamp((y - k) / (d - k), 0, 1);
  return b * (0.22 + 0.78 * Math.pow(f, 0.55));
}

function makeFlag(
  voxels: Array<{ x: number; y: number; z: number; c: THREE.Color; col: number; row: number }>,
  cols: number, rows: number, size: number
): FlagCloth {
  const geo = new THREE.BoxGeometry(size * 0.92, size * 0.92, size * 0.92);
  const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0, side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geo, mat, voxels.length);
  mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  mesh.castShadow = true;
  mesh.frustumCulled = false;
  const base = new Float32Array(voxels.length * 3);
  voxels.forEach((v, i) => {
    base[i * 3] = v.x; base[i * 3 + 1] = v.y; base[i * 3 + 2] = v.z;
    mesh.setColorAt(i, v.c);
  });
  if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  const update = (t: number, wind: number) => {
    const w = 0.3 + wind * 0.9;
    for (let i = 0; i < voxels.length; i++) {
      const v = voxels[i];
      const taper = 0.2 + 0.8 * (v.col / Math.max(cols - 1, 1));
      const ph = v.col * 0.85 - t * (3.0 + wind * 7.0) + v.row * 0.18;
      const z = base[i * 3 + 2] + Math.sin(ph) * 0.11 * taper * w;
      const droop = (v.col / Math.max(cols - 1, 1)) ** 2 * (1 - wind) * 0.55;
      const y = base[i * 3 + 1] + Math.sin(ph * 1.3) * 0.03 * taper - droop;
      dummy.position.set(base[i * 3], y, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  };
  update(0, 0.5);
  return { mesh, base, cols, rows, update };
}

function fillTriangle(
  chunk: VoxelChunk,
  a: THREE.Vector3, b: THREE.Vector3, c: THREE.Vector3,
  step: number,
  colorAt: (u: number, v: number, w: number, p: THREE.Vector3) => number | THREE.Color,
  billow: (u: number, v: number, w: number) => number
) {
  const min = new THREE.Vector3(
    Math.min(a.x, b.x, c.x), Math.min(a.y, b.y, c.y), Math.min(a.z, b.z, c.z));
  const max = new THREE.Vector3(
    Math.max(a.x, b.x, c.x), Math.max(a.y, b.y, c.y), Math.max(a.z, b.z, c.z));
  const d = (p1: THREE.Vector3, p2: THREE.Vector3, p3: THREE.Vector3) =>
    (p2.y - p3.y) * (p1.x - p3.x) + (p3.x - p2.x) * (p1.y - p3.y);
  const denom = d(a, b, c);
  if (Math.abs(denom) < 1e-6) return;
  for (let x = min.x; x <= max.x + 1e-4; x += step) {
    for (let y = min.y; y <= max.y + 1e-4; y += step) {
      const p = new THREE.Vector3(x, y, (a.z + b.z + c.z) / 3);
      const u = d(p, b, c) / denom, v = d(p, c, a) / denom, w = 1 - u - v;
      if (u < -0.06 || v < -0.06 || w < -0.06) continue;
      const z = p.z + billow(u, v, w);
      chunk.add(x, y, z, colorAt(u, v, w, p) as never);
    }
  }
}

export function buildShip(): ShipRefs {
  const group = new THREE.Group();
  const hull = new VoxelChunk();    // hull, decks, spars, details (matte)
  const canvas = new VoxelChunk();  // sails (lighter)
  const glow = new VoxelChunk();    // lanterns (emissive amber)
  const windows = new VoxelChunk(); // cabin windows (emissive warm)
  const flags: FlagCloth[] = [];
  const muzzlesPort: THREE.Object3D[] = [];
  const muzzlesStarboard: THREE.Object3D[] = [];
  const rig: number[] = [];
  const seg = (ax: number, ay: number, az: number, bx: number, by: number, bz: number) => {
    rig.push(ax, ay, az, bx, by, bz);
  };

  const S = SHIP_VOXEL;

  /* ---------------- hull shell ---------------- */
  for (let ix = 0; ix <= 30; ix++) {
    const x = -4.5 + ix * S;
    const t = ix / 30;
    const b = halfBreadth(t);
    const d = deckYAtX(x);
    const k = keelYAtX(x);
    // keel protrusion
    hull.add(x, k - 0.14, 0, 0x3a2a1c);
    for (let y = k; y <= d + 1e-3; y += S) {
      const f = THREE.MathUtils.clamp((y - k) / (d - k), 0, 1);
      const w = b * (0.22 + 0.78 * Math.pow(f, 0.55));
      const transom = ix === 0;
      const stemPost = ix === 30;
      for (let z = -w; z <= w + 1e-4; z += S) {
        const isShell = Math.abs(z) > w - 0.32 || y < k + 0.34 || transom || stemPost;
        if (!isShell) continue;
        const belowDeck = d - y;
        let col: number | THREE.Color;
        if (transom && y > d - 0.55) {
          col = y > d - 0.2 ? jitter(0xc9973f, 0.05, rng) : jitter(0x6e2f26, 0.06, rng);
        } else if (y < -0.12) {
          col = jitter(0x4a3423, 0.08, rng);
          if (y > -0.32 && y < 0.06 && rng() < 0.35) col = jitter(0x5a6b3c, 0.09, rng);
        } else if ((belowDeck > 0.45 && belowDeck < 0.85) || (belowDeck > 1.22 && belowDeck < 1.48)) {
          col = jitter(0x201812, 0.04, rng); // black wales
        } else if (belowDeck > 0.3 && belowDeck < 0.44) {
          col = jitter(0xc9973f, 0.05, rng); // gold sheer trim
        } else {
          col = jitter(0x6e4a2f, 0.09, rng); // planking
        }
        hull.add(x, y, z, col);
      }
    }
    // deck planks
    if (b > 0.4) {
      let zi = 0;
      for (let z = -(b - 0.22); z <= b - 0.22 + 1e-4; z += S, zi++) {
        const margin = Math.abs(z) > b - 0.62;
        const c = margin ? 0x6e4a2f : zi % 2 === 0 ? 0x9a7350 : 0x8d6a48;
        hull.add(x, d + 0.04, z, jitter(c, 0.06, rng));
      }
    }
    // bulwark + cap rail
    if (b > 0.55) {
      for (const s of [-1, 1]) {
        hull.add(x, d + 0.24, s * (b + 0.04), jitter(0x5a3d27, 0.06, rng));
        hull.add(x, d + 0.5, s * (b + 0.04), jitter(0x5a3d27, 0.06, rng));
        hull.add(x, d + 0.68, s * (b + 0.04), jitter(0x8a5f3a, 0.05, rng));
      }
    }
    // channels (chainwales) where shrouds land
    if (b > 0.95) {
      for (const s of [-1, 1]) hull.add(x, d - 0.55, s * (b + 0.28), jitter(0x4f3a26, 0.05, rng));
    }
  }
  // cutwater stem + sternpost + rudder
  hull.strut(4.5, -0.7, 0, 5.0, 1.15, 0, 0.28, () => jitter(0x3a2a1c, 0.05, rng));
  hull.strut(-4.5, -0.7, 0, -4.62, 0.7, 0, 0.28, () => jitter(0x3a2a1c, 0.05, rng));
  hull.box(-4.72, -0.75, -0.12, -4.45, 0.1, 0.12, S, () => jitter(0x4a3423, 0.06, rng));

  // anchors
  for (const s of [-1, 1]) {
    const ax = 3.7, az = s * (widthAt(ax, 0.4) + 0.22);
    hull.add(ax, 0.15, az, 0x23262c);
    hull.add(ax, -0.15, az, 0x23262c);
    hull.add(ax, -0.45, az, 0x23262c);
    hull.add(ax - 0.3, -0.45, az, 0x23262c);
    hull.add(ax + 0.3, -0.45, az, 0x23262c);
    hull.add(ax - 0.3, -0.18, az, 0x23262c);
    hull.add(ax + 0.3, -0.18, az, 0x23262c);
    hull.add(ax, 0.45, az, 0x3d434c);
    seg(ax, 0.5, az, ax - 0.2, deckYAtX(ax) + 0.6, s * (halfBreadth((ax + 4.5) / 9)));
  }

  /* ---------------- gunports + broadside cannon ---------------- */
  const portX = [-2.55, -1.05, 0.45, 1.95];
  for (const px of portX) {
    const d = deckYAtX(px);
    const py = d - 0.62;
    const w = widthAt(px, py);
    for (const s of [-1, 1]) {
      hull.add(px, py, s * (w + 0.16), 0x0b0b0e);
      hull.add(px, py + 0.3, s * (w + 0.14), jitter(0x5a3d27, 0.05, rng)); // open lid
      hull.add(px, py, s * (w + 0.42), 0x23262c);
      hull.add(px, py, s * (w + 0.66), 0x3d434c); // muzzle ring
      const anchor = new THREE.Object3D();
      anchor.position.set(px, py + 0.08, s * (w + 0.9));
      anchor.userData.side = s;
      group.add(anchor);
      (s < 0 ? muzzlesPort : muzzlesStarboard).push(anchor);
    }
  }

  /* ---------------- quarterdeck + forecastle ---------------- */
  const qdAt = (x: number) => deckYAtX(x) + 0.95;
  for (let x = -4.4; x <= -2.35 + 1e-4; x += S) {
    const b = halfBreadth((x + 4.5) / 9);
    const q = qdAt(x);
    for (let z = -(b - 0.2); z <= b - 0.2 + 1e-4; z += S) {
      hull.add(x, q, z, jitter(0xa37d54, 0.06, rng));
    }
    // taffrail across the stern
    if (x < -4.2) {
      for (let z = -(b - 0.2); z <= b - 0.2 + 1e-4; z += S) {
        hull.add(x, q + 0.3, z, jitter(0x5a3d27, 0.05, rng));
        hull.add(x, q + 0.55, z, jitter(0x8a5f3a, 0.05, rng));
      }
    }
  }
  // quarterdeck front bulkhead with door + side rails + stairs
  {
    const bx = -2.35, d = deckYAtX(bx), q = qdAt(bx);
    const b = halfBreadth((bx + 4.5) / 9);
    for (let y = d + 0.2; y <= q - 0.05; y += S) {
      for (let z = -b + 0.3; z <= b - 0.3 + 1e-4; z += S) {
        const door = Math.abs(z) < 0.35;
        hull.add(bx, y, z, door ? 0x2a1c12 : jitter(0x7a5230, 0.06, rng));
      }
    }
    for (let x = -4.3; x <= -2.4; x += 0.6) {
      for (const s of [-1, 1]) {
        const bb = halfBreadth((x + 4.5) / 9);
        hull.add(x, qdAt(x) + 0.28, s * (bb - 0.15), 0x5a3d27);
      }
    }
    for (let x = -4.3; x <= -2.4 + 1e-4; x += S) {
      for (const s of [-1, 1]) {
        const bb = halfBreadth((x + 4.5) / 9);
        hull.add(x, qdAt(x) + 0.52, s * (bb - 0.15), jitter(0x8a5f3a, 0.05, rng));
      }
    }
    // stairs down to main deck
    hull.add(-2.1, d + 0.3, 0.3, 0x7a5230);
    hull.add(-1.85, d + 0.5, 0.3, 0x7a5230);
    hull.add(-1.85, d + 0.2, 0.3, 0x5a3d27);
  }
  // skylight + companionway + helm + binnacle on quarterdeck
  {
    const q = qdAt(-3.3);
    hull.add(-3.5, q + 0.28, -0.3, 0x4f3a26); hull.add(-3.5, q + 0.28, 0.3, 0x4f3a26);
    hull.add(-3.1, q + 0.28, -0.3, 0x4f3a26); hull.add(-3.1, q + 0.28, 0.3, 0x4f3a26);
    windows.add(-3.3, q + 0.42, 0, 0xffd9a0);
    hull.add(-3.9, q + 0.3, -0.5, 0x5a3d27); hull.add(-3.9, q + 0.3, 0.5, 0x5a3d27);
    hull.add(-3.9, q + 0.55, -0.5, 0x4f3a26); hull.add(-3.9, q + 0.55, 0.5, 0x4f3a26);
    // helm wheel (faces aft)
    const hx = -2.7, hy = qdAt(hx) + 0.75;
    hull.add(hx, qdAt(hx) + 0.25, 0, 0x4f3a26);
    for (let a = 0; a < 8; a++) {
      const an = (a / 8) * Math.PI * 2;
      hull.add(hx, hy + Math.sin(an) * 0.34, Math.cos(an) * 0.34, jitter(0x7a5230, 0.04, rng));
    }
    hull.add(hx, hy + 0.34, 0, 0xa8895a); hull.add(hx, hy - 0.34, 0, 0xa8895a);
    hull.add(hx, hy, 0.34, 0xa8895a); hull.add(hx, hy, -0.34, 0xa8895a);
    hull.add(hx, hy, 0, 0xd8b26a);
    hull.add(hx + 0.35, qdAt(hx) + 0.3, 0, 0x4f3a26);
    windows.add(hx + 0.35, qdAt(hx) + 0.55, 0, 0xffd9a0);
  }
  // forecastle
  for (let x = 2.95; x <= 4.35 + 1e-4; x += S) {
    const b = halfBreadth((x + 4.5) / 9);
    const f = deckYAtX(x) + 0.7;
    for (let z = -(b - 0.3); z <= b - 0.3 + 1e-4; z += S) {
      hull.add(x, f, z, jitter(0xa37d54, 0.06, rng));
    }
  }
  {
    const bx = 2.95, d = deckYAtX(bx), f = d + 0.7;
    const b = halfBreadth((bx + 4.5) / 9);
    for (let y = d + 0.2; y <= f - 0.05; y += S) {
      for (let z = -b + 0.35; z <= b - 0.35 + 1e-4; z += S) {
        hull.add(bx, y, z, Math.abs(z) < 0.3 ? 0x2a1c12 : jitter(0x7a5230, 0.06, rng));
      }
    }
    // ship's bell on a bracket
    hull.add(3.15, f + 0.3, 0.25, 0x4f3a26); hull.add(3.15, f + 0.3, -0.25, 0x4f3a26);
    hull.add(3.15, f + 0.55, 0, 0x4f3a26);
    hull.add(3.15, f + 0.32, 0, 0xd8a83f);
  }

  // great-cabin windows on the transom + quarter windows
  for (let i = -2; i <= 2; i++) {
    windows.add(-4.68, qdAt(-4.4) - 0.32, i * 0.3, 0xffd9a0);
    hull.add(-4.68, qdAt(-4.4) - 0.62, i * 0.3, 0xc9973f);
  }
  for (const s of [-1, 1]) {
    windows.add(-3.6, qdAt(-3.6) - 0.3, s * (widthAt(-3.6, qdAt(-3.6) - 0.3) + 0.1), 0xffd9a0);
    windows.add(-2.9, qdAt(-2.9) - 0.3, s * (widthAt(-2.9, qdAt(-2.9) - 0.3) + 0.1), 0xffd9a0);
  }

  // stern lantern posts
  for (const lz of [-0.6, 0, 0.6]) {
    const q = qdAt(-4.35);
    hull.add(-4.62, q + 0.75, lz, 0x3a2a1c);
    hull.add(-4.62, q + 1.0, lz, 0x3a2a1c);
    glow.add(-4.62, q + 1.28, lz, 0xffc06a);
    hull.add(-4.62, q + 1.52, lz, 0xc9973f);
  }
  // rail lanterns + bow lantern
  {
    const q = qdAt(-2.6);
    for (const s of [-1, 1]) {
      const bb = halfBreadth((-2.6 + 4.5) / 9);
      hull.add(-2.6, q + 0.7, s * (bb - 0.15), 0x3a2a1c);
      glow.add(-2.6, q + 0.95, s * (bb - 0.15), 0xffc06a);
    }
    const f = deckYAtX(4.1) + 0.7;
    hull.add(4.15, f + 0.25, 0, 0x3a2a1c);
    glow.add(4.15, f + 0.5, 0, 0xffc06a);
  }

  /* ---------------- deck furniture ---------------- */
  {
    // capstan
    const cx = 1.35, cy = deckYAtX(cx);
    hull.add(cx, cy + 0.3, 0, 0x6e4a2f); hull.add(cx, cy + 0.55, 0, 0x7a5230);
    hull.add(cx + 0.25, cy + 0.55, 0, 0x5a3d27); hull.add(cx - 0.25, cy + 0.55, 0, 0x5a3d27);
    hull.add(cx, cy + 0.55, 0.25, 0x5a3d27); hull.add(cx, cy + 0.55, -0.25, 0x5a3d27);
    // hatches with gratings
    for (const hx of [-1.4, 0.5]) {
      const hy = deckYAtX(hx);
      for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
        const edge = Math.abs(ix) === 1 || Math.abs(iz) === 1;
        hull.add(hx + ix * 0.3, hy + 0.2, iz * 0.3, edge ? 0x4f3a26 : 0x241a10);
      }
    }
    // galley stove pipe
    hull.add(2.0, deckYAtX(2.0) + 0.3, -0.5, 0x1e2024);
    hull.add(2.0, deckYAtX(2.0) + 0.55, -0.5, 0x1e2024);
    // barrels + crates
    const barrel = (x: number, y: number, z: number) => {
      hull.add(x, y + 0.15, z, jitter(0x7a5230, 0.05, rng));
      hull.add(x, y + 0.4, z, jitter(0x3a2a1c, 0.04, rng));
      hull.add(x, y + 0.62, z, jitter(0x7a5230, 0.05, rng));
    };
    barrel(-2.0, deckYAtX(-2.0), 0.7); barrel(-1.7, deckYAtX(-1.7), 1.0); barrel(-2.05, deckYAtX(-2.05), -0.8);
    hull.add(2.3, deckYAtX(2.3) + 0.25, 0.75, jitter(0x8a6238, 0.05, rng));
    hull.add(2.3, deckYAtX(2.3) + 0.25, 0.15, jitter(0x8a6238, 0.05, rng));
    hull.add(2.3, deckYAtX(2.3) + 0.5, 0.45, jitter(0x8a6238, 0.05, rng));
    // rope coils
    for (const [rx, rz] of [[-0.5, 0.9], [0.9, -0.9]] as const) {
      const ry = deckYAtX(rx);
      for (let a = 0; a < 8; a++) {
        const an = (a / 8) * Math.PI * 2;
        hull.add(rx + Math.cos(an) * 0.26, ry + 0.2, rz + Math.sin(an) * 0.26, jitter(0xa8895a, 0.05, rng));
      }
    }
    // ship's boat on skids amidships
    const boatX = 0.75, boatY = deckYAtX(boatX) + 0.15;
    hull.add(boatX - 0.5, boatY + 0.15, 0, 0x4f3a26); hull.add(boatX + 0.5, boatY + 0.15, 0, 0x4f3a26);
    for (let ix = -2; ix <= 2; ix++) {
      const w = ix === 0 ? 0.45 : 0.3;
      hull.add(boatX + ix * 0.3, boatY + 0.35, 0, jitter(0xb08d4f, 0.05, rng));
      hull.add(boatX + ix * 0.3, boatY + 0.55, -w, jitter(0xb08d4f, 0.05, rng));
      hull.add(boatX + ix * 0.3, boatY + 0.55, w, jitter(0xb08d4f, 0.05, rng));
    }
    hull.add(boatX - 0.3, boatY + 0.55, 0, 0x7a5230);
    hull.add(boatX + 0.3, boatY + 0.55, 0, 0x7a5230);
    // deck cannons (carriage + barrel)
    for (const s of [-1, 1]) {
      const gx = -0.7, gy = deckYAtX(gx);
      hull.add(gx, gy + 0.2, s * 0.75, 0x3a2a1c);
      hull.add(gx, gy + 0.35, s * 0.9, 0x23262c);
      hull.add(gx, gy + 0.35, s * 1.15, 0x3d434c);
      const anchor = new THREE.Object3D();
      anchor.position.set(gx, gy + 0.4, s * 1.3);
      anchor.userData.side = s;
      group.add(anchor);
      (s < 0 ? muzzlesPort : muzzlesStarboard).push(anchor);
    }
  }

  /* ---------------- bowsprit ---------------- */
  const spritBase = new THREE.Vector3(4.25, deckYAtX(4.25) + 0.55, 0);
  const spritDir = new THREE.Vector3(Math.cos(0.42), Math.sin(0.42), 0);
  const spritTip = spritBase.clone().addScaledVector(spritDir, 2.3);
  hull.strut(spritBase.x, spritBase.y, 0, spritTip.x, spritTip.y, 0, 0.27, () => jitter(0x5d4128, 0.05, rng));
  hull.add(spritTip.x, spritTip.y, 0, 0xc9973f);
  seg(spritTip.x, spritTip.y, 0, 4.55, -0.4, 0); // martingale

  /* ---------------- masts, yards, sails ---------------- */
  interface MastDef { x: number; baseY: number; h: number; rake: number; yards: Array<{ f: number; len: number; depth: number }> }
  const masts: MastDef[] = [
    { x: 2.45, baseY: deckYAtX(2.45) + 0.1, h: 4.3, rake: 0.35, yards: [{ f: 0.45, len: 3.2, depth: 1.9 }, { f: 0.68, len: 2.5, depth: 1.5 }, { f: 0.88, len: 1.7, depth: 1.05 }] },
    { x: -0.15, baseY: deckYAtX(-0.15) + 0.1, h: 4.9, rake: 0.38, yards: [{ f: 0.44, len: 3.6, depth: 2.0 }, { f: 0.67, len: 2.8, depth: 1.6 }, { f: 0.87, len: 1.9, depth: 1.1 }] },
    { x: -3.0, baseY: qdAt(-3.0), h: 3.3, rake: 0.22, yards: [{ f: 0.55, len: 2.2, depth: 1.4 }] },
  ];
  const mastTops: THREE.Vector3[] = [];
  masts.forEach((m, mi) => {
    const topY = m.baseY + m.h;
    const mxAt = (y: number) => m.x - m.rake * ((y - m.baseY) / m.h);
    // mast pole with wooldings
    for (let y = m.baseY; y <= topY + 1e-3; y += S) {
      const band = Math.sin((y - m.baseY) * 7.0) > 0.86;
      hull.add(mxAt(y), y, 0, band ? 0x2e2116 : jitter(0x5d4128, 0.05, rng));
      if (y < m.baseY + m.h * 0.4) hull.add(mxAt(y) - 0.12, y, 0.1, jitter(0x4f3a26, 0.05, rng));
    }
    // top platform
    const platY = m.baseY + m.h * 0.52;
    const platX = mxAt(platY);
    for (let ix = -1; ix <= 1; ix++) for (let iz = -1; iz <= 1; iz++) {
      if (Math.abs(ix) === 1 && Math.abs(iz) === 1) continue;
      hull.add(platX + ix * 0.3, platY, iz * 0.3, 0x4f3a26);
    }
    hull.add(platX, platY + 0.28, 0.3, 0x4f3a26); hull.add(platX, platY + 0.28, -0.3, 0x4f3a26);
    // truck + pennant staff
    hull.add(mxAt(topY) - 0.02, topY + 0.18, 0, 0x4f3a26);
    hull.add(mxAt(topY) - 0.02, topY + 0.42, 0, 0xc9973f);
    mastTops.push(new THREE.Vector3(mxAt(topY), topY, 0));

    // yards + square sails
    for (const yd of m.yards) {
      const yy = m.baseY + yd.f * m.h;
      const xx = mxAt(yy);
      for (let z = -yd.len / 2; z <= yd.len / 2 + 1e-4; z += S) {
        const c = Math.abs(z) < 0.3 ? 0x5d4128 : 0x4a3524;
        hull.add(xx, yy, z, jitter(c, 0.05, rng));
      }
      seg(xx, yy, -yd.len / 2, mxAt(yy + 0.5), yy + 0.5, 0);
      seg(xx, yy, yd.len / 2, mxAt(yy + 0.5), yy + 0.5, 0);
      // sail
      const W = yd.len * 0.9;
      const rows = Math.max(2, Math.round(yd.depth / 0.3));
      const cols = Math.max(3, Math.round(W / 0.32));
      const isMainCourse = mi === 1 && yd.f < 0.5;
      for (let r = 0; r < rows; r++) {
        const rf = r / (rows - 1);
        const sy = yy - 0.22 - r * 0.3;
        for (let cI = 0; cI < cols; cI++) {
          const cf = cols === 1 ? 0.5 : cI / (cols - 1);
          const sz = -W / 2 + cI * (W / Math.max(cols - 1, 1));
          const belly = 0.62 * Math.sin(Math.PI * cf) * Math.sin(Math.PI * THREE.MathUtils.clamp(rf, 0.02, 0.98));
          const sx = mxAt(sy) + belly + 0.06;
          let col: number | THREE.Color = jitter(0xe6dabd, 0.045, rng);
          if (cI % 3 === 2) col = jitter(0xd8c8a8, 0.04, rng);
          if (Math.abs(rf - 0.36) < 0.09 || Math.abs(rf - 0.68) < 0.09) col = jitter(0xcbb691, 0.04, rng);
          if (r === rows - 1) col = jitter(0xb9a67f, 0.04, rng);
          if (isMainCourse) {
            const dc = cI - Math.floor(cols / 2), dr = r - Math.floor(rows / 2);
            const anchorPx =
              (dc === 0 && dr >= -2 && dr <= 2) || (dr === 1 && Math.abs(dc) <= 2) ||
              (dr === -2 && Math.abs(dc) <= 1);
            if (Math.abs(dr) <= 2 && Math.abs(dc) <= 2 && (dc === 0 || dr === 1 || dr === -2)) {
              if (anchorPx) col = dr === -3 ? 0xc9973f : 0x9e2b25;
            }
            if (rf > 0.82 && rf < 0.92) col = jitter(0x9e2b25, 0.04, rng); // crimson foot band
          }
          canvas.add(sx, sy, sz, col);
        }
      }
      // braces from yard arms down aft
      seg(xx, yy, -yd.len / 2, xx - 1.6, m.baseY + 0.5, -halfBreadth((xx - 1.6 + 4.5) / 9) * 0.8);
      seg(xx, yy, yd.len / 2, xx - 1.6, m.baseY + 0.5, halfBreadth((xx - 1.6 + 4.5) / 9) * 0.8);
    }
    // shrouds: platform → channels
    for (const s of [-1, 1]) {
      for (let k = -1; k <= 1; k++) {
        const lx = platX + k * 0.55;
        const bb = halfBreadth(THREE.MathUtils.clamp((lx + 4.5) / 9, 0.02, 0.98));
        seg(platX, platY, s * 0.25, lx, deckYAtX(THREE.MathUtils.clamp(lx, -4.4, 4.4)) - 0.4, s * (bb + 0.24));
      }
    }
  });

  // stays between masts + to bowsprit / stern
  seg(spritTip.x, spritTip.y, 0, mastTops[0].x, mastTops[0].y - 0.6, 0);
  seg(mastTops[0].x, mastTops[0].y - 0.3, 0, mastTops[1].x, mastTops[1].y - 1.2, 0);
  seg(mastTops[1].x, mastTops[1].y - 0.3, 0, mastTops[2].x, mastTops[2].y - 0.5, 0);
  seg(mastTops[2].x, mastTops[2].y - 0.2, 0, -4.62, qdAt(-4.35) + 1.5, 0);
  seg(mastTops[1].x, mastTops[1].y - 0.2, 0, -4.15, deckYAtX(-4.15) + 0.7, 1.0);
  seg(mastTops[1].x, mastTops[1].y - 0.2, 0, -4.15, deckYAtX(-4.15) + 0.7, -1.0);

  // spanker (fore-and-aft sail on mizzen)
  {
    const m = masts[2];
    const q = m.baseY;
    const T = new THREE.Vector3(m.x - 0.1, q + m.h - 0.7, 0);
    const P = new THREE.Vector3(m.x - 1.75, q + m.h - 0.2, 0);
    const C = new THREE.Vector3(m.x - 1.95, q + 0.5, 0);
    const K = new THREE.Vector3(m.x - 0.1, q + 0.35, 0);
    hull.strut(T.x, T.y, 0, P.x, P.y, 0, 0.28, () => jitter(0x4a3524, 0.05, rng));
    hull.strut(K.x, K.y - 0.1, 0, C.x - 0.1, C.y, 0, 0.28, () => jitter(0x4a3524, 0.05, rng));
    const nu = 7, nv = 6;
    for (let iu = 0; iu <= nu; iu++) {
      for (let iv = 0; iv <= nv; iv++) {
        const u = iu / nu, v = iv / nv;
        const bx = THREE.MathUtils.lerp(THREE.MathUtils.lerp(K.x, C.x, u), THREE.MathUtils.lerp(T.x, P.x, u), v);
        const by = THREE.MathUtils.lerp(THREE.MathUtils.lerp(K.y, C.y, u), THREE.MathUtils.lerp(T.y, P.y, u), v);
        const bz = 0.45 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v);
        let col: number | THREE.Color = jitter(0xded0b2, 0.045, rng);
        if (iv % 2 === 1) col = jitter(0xd3c4a3, 0.04, rng);
        canvas.add(bx, by, bz, col);
      }
    }
  }
  // jibs (triangular headsails)
  {
    const sailCol = () => jitter(0xe9ddc2, 0.04, rng);
    fillTriangle(canvas,
      new THREE.Vector3(2.28, 3.55, 0), new THREE.Vector3(4.75, 1.62, 0), new THREE.Vector3(3.95, 0.95, 0),
      0.3, () => sailCol(), (u, v) => 0.3 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
    fillTriangle(canvas,
      new THREE.Vector3(2.05, 4.35, 0), new THREE.Vector3(6.05, 2.15, 0), new THREE.Vector3(4.75, 1.62, 0),
      0.3, () => sailCol(), (u, v) => 0.3 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v));
    void 0;
  }

  /* ---------------- flags & pennants ---------------- */
  {
    // stern ensign
    const staffX = -4.62, staffBase = qdAt(-4.35);
    hull.strut(staffX, staffBase + 0.4, 0, staffX, staffBase + 2.1, 0, 0.26, () => jitter(0x5d4128, 0.05, rng));
    hull.add(staffX, staffBase + 2.2, 0, 0xc9973f);
    const cols = 10, rows = 6, sp = 0.24;
    const vox: Array<{ x: number; y: number; z: number; c: THREE.Color; col: number; row: number }> = [];
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        let col = new THREE.Color(0xa8232b);
        if (c === cols - 1) col = new THREE.Color(0xc9973f);
        if (c <= 3 && r <= 2) {
          col = new THREE.Color(0xe8dcc3);
          if (c === 1 || r === 1) col = new THREE.Color(0xa8232b);
        }
        vox.push({ x: staffX - 0.15 - c * sp, y: staffBase + 2.05 - r * sp, z: 0, c: col, col: c, row: r });
      }
    }
    flags.push(makeFlag(vox, cols, rows, 0.24));
    // masthead pennants
    mastTops.forEach((mt, i) => {
      const pc = 9;
      const pv: Array<{ x: number; y: number; z: number; c: THREE.Color; col: number; row: number }> = [];
      for (let c = 0; c < pc; c++) {
        const rowsHere = c < 4 ? 2 : 1;
        for (let r = 0; r < rowsHere; r++) {
          const cc = new THREE.Color(0xb3202c).lerp(new THREE.Color(0xe8b83f), c / (pc - 1));
          pv.push({ x: mt.x - 0.1 - c * 0.22, y: mt.y + 0.35 - r * 0.22, z: 0, c: cc, col: c, row: r });
        }
      }
      void i;
      flags.push(makeFlag(pv, pc, 2, 0.22));
    });
  }

  /* ---------------- bake ---------------- */
  const hullMesh = hull.build(S, { roughness: 0.82 });
  const sailMesh = canvas.build(S * 0.99, { roughness: 0.94, gap: 0.03 });
  const lanternMat = new THREE.MeshStandardMaterial({
    roughness: 0.4, metalness: 0.1, emissive: 0xffab4e, emissiveIntensity: 2.0, color: 0x552f00,
  });
  const glowMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(S * 0.8, S * 0.8, S * 0.8), lanternMat, Math.max(glow.count, 1));
  {
    glow.list.forEach((v, i) => {
      dummy.position.set(v.x, v.y, v.z);
      dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      glowMesh.setMatrixAt(i, dummy.matrix);
      glowMesh.setColorAt(i, toColor(0xffc06a));
    });
  }
  glowMesh.frustumCulled = false;
  const windowMat = new THREE.MeshStandardMaterial({
    roughness: 0.35, metalness: 0.1, emissive: 0xffc98a, emissiveIntensity: 1.6, color: 0x4a3200,
  });
  const winMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(S * 0.82, S * 0.82, S * 0.82), windowMat, Math.max(windows.count, 1));
  {
    windows.list.forEach((v, i) => {
      dummy.position.set(v.x, v.y, v.z);
      dummy.scale.setScalar(1); dummy.rotation.set(0, 0, 0); dummy.updateMatrix();
      winMesh.setMatrixAt(i, dummy.matrix);
      winMesh.setColorAt(i, toColor(0xffd9a0));
    });
  }
  winMesh.frustumCulled = false;

  const rigGeo = new THREE.BufferGeometry();
  rigGeo.setAttribute('position', new THREE.Float32BufferAttribute(rig, 3));
  const rigging = new THREE.LineSegments(
    rigGeo, new THREE.LineBasicMaterial({ color: 0x2a211a, transparent: true, opacity: 0.9 }));

  group.add(hullMesh, sailMesh, glowMesh, winMesh, rigging);
  for (const f of flags) group.add(f.mesh);

  const voxelCount = hull.count + canvas.count + glow.count + windows.count +
    flags.reduce((n, f) => n + f.base.length / 3, 0);

  return { group, flags, lanternMat, windowMat, muzzlesPort, muzzlesStarboard, voxelCount };
}
