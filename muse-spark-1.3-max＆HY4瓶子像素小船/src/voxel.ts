import * as THREE from 'three';

/* ============================================================
   Voxel core: deterministic RNG, palette helpers, VoxelChunk
   builder that bakes voxel lists into a single InstancedMesh.
   Everything in the diorama is procedural — no external assets.
   ============================================================ */

export function mulberry32(seed: number) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Seeded value-noise 2D (for terrain / seabed bumps). */
export function makeNoise2D(seed: number) {
  const rng = mulberry32(seed);
  const perm = new Uint8Array(512);
  const p = new Uint8Array(256);
  for (let i = 0; i < 256; i++) p[i] = i;
  for (let i = 255; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const t = p[i]; p[i] = p[j]; p[j] = t;
  }
  for (let i = 0; i < 512; i++) perm[i] = p[i & 255];
  const fade = (t: number) => t * t * (3 - 2 * t);
  const grad = (h: number, x: number, y: number) => {
    switch (h & 3) {
      case 0: return x + y;
      case 1: return -x + y;
      case 2: return x - y;
      default: return -x - y;
    }
  };
  return function noise2(x: number, y: number) {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255;
    x -= Math.floor(x); y -= Math.floor(y);
    const u = fade(x), v = fade(y);
    const a = perm[X] + Y, b = perm[X + 1] + Y;
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(grad(perm[a], x, y), grad(perm[b], x - 1, y), u),
      THREE.MathUtils.lerp(grad(perm[a + 1], x, y - 1), grad(perm[b + 1], x - 1, y - 1), u),
      v
    );
  };
}

const WHITE = new THREE.Color(0xffffff);
const BLACK = new THREE.Color(0x000000);

/** Lighten (amt>0) or darken (amt<0) a hex color. */
export function shade(hex: number, amt: number): THREE.Color {
  const c = new THREE.Color(hex);
  if (amt >= 0) c.lerp(WHITE, Math.min(amt, 1));
  else c.lerp(BLACK, Math.min(-amt, 1));
  return c;
}

/** Subtle per-voxel hue/lightness variation for a hand-crafted feel. */
export function jitter(hex: number, amt = 0.07, rng: () => number = Math.random): THREE.Color {
  const c = new THREE.Color(hex);
  const hsl = { h: 0, s: 0, l: 0 };
  c.getHSL(hsl);
  c.setHSL(
    (hsl.h + (rng() - 0.5) * 0.025 + 1) % 1,
    THREE.MathUtils.clamp(hsl.s + (rng() - 0.5) * amt, 0, 1),
    THREE.MathUtils.clamp(hsl.l + (rng() - 0.5) * amt, 0, 1)
  );
  return c;
}

export type ColorLike = number | string | THREE.Color;
export function toColor(c: ColorLike): THREE.Color {
  return c instanceof THREE.Color ? c.clone() : new THREE.Color(c);
}

export interface VoxelDef {
  x: number; y: number; z: number;
  c: THREE.Color;
}

export interface BuildOptions {
  roughness?: number;
  metalness?: number;
  emissive?: number;
  emissiveIntensity?: number;
  transparent?: boolean;
  opacity?: number;
  castShadow?: boolean;
  receiveShadow?: boolean;
  gap?: number; // 0..1 fraction of air between voxels (default 0.05)
  flatShading?: boolean;
}

// Shared unit-box geometries keyed by quantized size (saves GPU memory).
const geoCache = new Map<string, THREE.BoxGeometry>();
export function boxGeo(size: number, gap = 0.05): THREE.BoxGeometry {
  const key = `${size.toFixed(3)}|${gap.toFixed(3)}`;
  let g = geoCache.get(key);
  if (!g) {
    const s = size * (1 - gap);
    g = new THREE.BoxGeometry(s, s, s);
    geoCache.set(key, g);
  }
  return g;
}

export class VoxelChunk {
  list: VoxelDef[] = [];

  get count() { return this.list.length; }

  add(x: number, y: number, z: number, color: ColorLike): this {
    this.list.push({ x, y, z, c: toColor(color) });
    return this;
  }

  /** Fill an axis-aligned box (inclusive) with voxels at `step` spacing. */
  box(
    x0: number, y0: number, z0: number,
    x1: number, y1: number, z1: number,
    step: number,
    color: ColorLike | ((x: number, y: number, z: number, rng: () => number) => ColorLike),
    opts: { shell?: boolean; rng?: () => number } = {}
  ): this {
    const rng = opts.rng ?? Math.random;
    const shell = opts.shell ?? false;
    const nx = Math.max(1, Math.round((x1 - x0) / step) + 1);
    const ny = Math.max(1, Math.round((y1 - y0) / step) + 1);
    const nz = Math.max(1, Math.round((z1 - z0) / step) + 1);
    for (let ix = 0; ix < nx; ix++) {
      for (let iy = 0; iy < ny; iy++) {
        for (let iz = 0; iz < nz; iz++) {
          if (shell && ix > 0 && iy > 0 && iz > 0 && ix < nx - 1 && iy < ny - 1 && iz < nz - 1) continue;
          const x = x0 + ix * step, y = y0 + iy * step, z = z0 + iz * step;
          const c = typeof color === 'function' ? color(x, y, z, rng) : color;
          this.add(x, y, z, c);
        }
      }
    }
    return this;
  }

  /** Fill an ellipsoid. `hollow` keeps only the shell. */
  blob(
    cx: number, cy: number, cz: number,
    rx: number, ry: number, rz: number,
    step: number,
    color: ColorLike | ((x: number, y: number, z: number, f: number, rng: () => number) => ColorLike),
    opts: { hollow?: boolean; rng?: () => number } = {}
  ): this {
    const rng = opts.rng ?? Math.random;
    for (let x = cx - rx; x <= cx + rx + 1e-4; x += step) {
      for (let y = cy - ry; y <= cy + ry + 1e-4; y += step) {
        for (let z = cz - rz; z <= cz + rz + 1e-4; z += step) {
          const dx = (x - cx) / rx, dy = (y - cy) / ry, dz = (z - cz) / rz;
          const d = dx * dx + dy * dy + dz * dz;
          if (d > 1) continue;
          if (opts.hollow && d < 0.55) continue;
          const c = typeof color === 'function' ? color(x, y, z, Math.sqrt(d), rng) : color;
          this.add(x, y, z, c);
        }
      }
    }
    return this;
  }

  /** Thick line of voxels from a to b. */
  strut(ax: number, ay: number, az: number, bx: number, by: number, bz: number, step: number, color: ColorLike | ((t: number, rng: () => number) => ColorLike), rng: () => number = Math.random): this {
    const dx = bx - ax, dy = by - ay, dz = bz - az;
    const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
    const n = Math.max(1, Math.round(len / step));
    for (let i = 0; i <= n; i++) {
      const t = i / n;
      const c = typeof color === 'function' ? color(t, rng) : color;
      this.add(ax + dx * t, ay + dy * t, az + dz * t, c);
    }
    return this;
  }

  merge(other: VoxelChunk): this {
    for (const v of other.list) this.list.push(v);
    return this;
  }

  /** Bake into a single InstancedMesh. */
  build(voxelSize: number, opts: BuildOptions = {}): THREE.InstancedMesh {
    const {
      roughness = 0.85, metalness = 0.0, emissive = 0x000000,
      emissiveIntensity = 1, transparent = false, opacity = 1,
      castShadow = true, receiveShadow = true, gap = 0.05,
    } = opts;
    const geo = boxGeo(voxelSize, gap);
    const mat = new THREE.MeshStandardMaterial({
      roughness, metalness, emissive, emissiveIntensity, transparent, opacity,
    });
    const n = Math.max(this.list.length, 1);
    const mesh = new THREE.InstancedMesh(geo, mat, n);
    const m = new THREE.Matrix4();
    if (this.list.length === 0) {
      m.makeScale(0, 0, 0);
      mesh.setMatrixAt(0, m);
      mesh.setColorAt(0, BLACK);
    } else {
      for (let i = 0; i < this.list.length; i++) {
        const v = this.list[i];
        m.makeTranslation(v.x, v.y, v.z);
        mesh.setMatrixAt(i, m);
        mesh.setColorAt(i, v.c);
      }
    }
    mesh.castShadow = castShadow;
    mesh.receiveShadow = receiveShadow;
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false; // instanced bounds confuse culling; scene is small
    return mesh;
  }
}

/** Reusable dummy for per-frame matrix updates. */
export const dummy = new THREE.Object3D();
export const tmpColor = new THREE.Color();
