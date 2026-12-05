import * as THREE from 'three';

// =================== Voxel arena: generation, baked-light meshing, physics ===================
export const W = 64, H = 30, D = 64;

export const B = {
  AIR: 0, GRASS: 1, DIRT: 2, STONE: 3, SAND: 4, PLANK: 5, LEAF: 6, CRATE: 7,
  BRICK: 8, BEDROCK: 9, GLOW: 10, SLATE: 11, STONE_D: 12, HAZARD: 13, TRUNK: 14,
} as const;

const COLORS: Record<number, number> = {
  [B.GRASS]: 0x74b34d, [B.DIRT]: 0x8a5f38, [B.STONE]: 0x9aa1a3, [B.SAND]: 0xdcc88b,
  [B.PLANK]: 0xb28a55, [B.LEAF]: 0x4f903b, [B.CRATE]: 0xa8783f, [B.BRICK]: 0xb2634a,
  [B.BEDROCK]: 0x4b5154, [B.GLOW]: 0xffc46b, [B.SLATE]: 0x5d6770, [B.STONE_D]: 0x7f8689,
  [B.HAZARD]: 0xff8c2e, [B.TRUNK]: 0x77552f,
};
export const blockColor = (b: number) => COLORS[b] ?? 0xffffff;
const EMISSIVE = new Set<number>([B.GLOW]);

function hash2(x: number, z: number, seed: number) {
  let h = (x * 374761393 + z * 668265263 + seed * 1442695041) | 0;
  h = (h ^ (h >> 13)) | 0; h = Math.imul(h, 1274126177);
  return ((h ^ (h >> 16)) >>> 0) / 4294967295;
}
function vnoise(x: number, z: number, seed: number) {
  const xi = Math.floor(x), zi = Math.floor(z), xf = x - xi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = zf * zf * (3 - 2 * zf);
  const a = hash2(xi, zi, seed), b = hash2(xi + 1, zi, seed), c = hash2(xi, zi + 1, seed), d = hash2(xi + 1, zi + 1, seed);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export interface RayHit { t: number; x: number; y: number; z: number; nx: number; ny: number; nz: number; block: number; }

export interface Body {
  pos: THREE.Vector3; vel: THREE.Vector3;
  hx: number; h: number; onGround: boolean; stepSmooth: number; wantStep: boolean;
}

export class VoxelWorld {
  data = new Uint8Array(W * H * D);
  top = new Int16Array(W * D);
  spawns: THREE.Vector3[] = [];
  playerSpawn = new THREE.Vector3(32.5, 6, 45.5);
  mesh: THREE.Mesh | null = null;
  minimap: HTMLCanvasElement | null = null;
  seed = 7;

  idx(x: number, y: number, z: number) { return (y * D + z) * W + x; }
  get(x: number, y: number, z: number): number {
    if (x < 0 || x >= W || z < 0 || z >= D || y < 0 || y >= H) return 0;
    return this.data[this.idx(x, y, z)];
  }
  set(x: number, y: number, z: number, b: number) {
    if (x < 0 || x >= W || z < 0 || z >= D || y < 0 || y >= H) return;
    this.data[this.idx(x, y, z)] = b;
  }
  solid(x: number, y: number, z: number): boolean {
    if (y < 0) return true; if (y >= H) return false;
    if (x < 0 || x >= W || z < 0 || z >= D) return true;
    return this.data[this.idx(x, y, z)] !== 0;
  }
  solidAt(x: number, y: number, z: number) { return this.solid(Math.floor(x), Math.floor(y), Math.floor(z)); }
  groundY(x: number, z: number) {
    const xi = Math.min(W - 1, Math.max(0, Math.floor(x))), zi = Math.min(D - 1, Math.max(0, Math.floor(z)));
    return this.top[zi * W + xi] + 1;
  }

  private fillColumn(x: number, z: number, h: number, topB: number) {
    for (let y = 0; y < h; y++) {
      this.set(x, y, z, y === h - 1 ? topB : y >= h - 3 ? B.DIRT : B.STONE);
    }
  }

  generate() {
    const s = this.seed;
    // terrain
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const n = vnoise(x / 11, z / 11, s) * 0.72 + vnoise(x / 5, z / 5, s + 9) * 0.28;
      let h = Math.round(2.5 + n * 5);
      const sandy = vnoise(x / 9 + 40, z / 9, s + 31) > 0.72;
      this.fillColumn(x, z, h, sandy ? B.SAND : B.GRASS);
    }
    // central plaza (flattened)
    const cx = 32, cz = 32;
    for (let z = cz - 11; z <= cz + 11; z++) for (let x = cx - 11; x <= cx + 11; x++) {
      const r = Math.hypot(x - cx + 0.5, z - cz + 0.5);
      if (r < 10.5) {
        for (let y = 0; y < H; y++) this.set(x, y, z, 0);
        let topB: number = ((x + z) & 1) ? B.STONE : B.STONE_D;
        if (r >= 8.2 && r < 9.8) {
          const seg = Math.floor((Math.atan2(z - cz, x - cx) + Math.PI) / Math.PI * 10);
          topB = (seg & 1) ? B.HAZARD : B.STONE_D;
        }
        this.fillColumn(x, z, 4, topB);
      }
    }
    // beacon monument
    for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) this.set(x, 4, z, B.STONE_D);
    for (let y = 5; y <= 9; y++) this.set(cx, y, cz, B.GLOW);
    this.set(cx, 10, cz, B.SLATE);

    // paths + buildings
    const blds = [
      { x: 12, z: 12, w: 9, d: 7 }, { x: 43, z: 13, w: 9, d: 7 },
      { x: 12, z: 44, w: 9, d: 7 }, { x: 43, z: 44, w: 9, d: 7 },
    ];
    for (const b of blds) {
      const bx = b.x, bz = b.z, bw = b.w, bd = b.d;
      const base = 4;
      // flatten footprint + approach path toward plaza
      for (let z = bz - 2; z <= bz + bd + 1; z++) for (let x = bx - 2; x <= bx + bw + 1; x++) {
        for (let y = 0; y < H; y++) this.set(x, y, z, 0);
        this.fillColumn(x, z, base, B.GRASS);
      }
      const doorX = bx + (bw >> 1), doorZ = bz + (bd >> 1);
      const dx = Math.sign(cx - doorX), dz = Math.sign(cz - doorZ);
      let px = doorX, pz = doorZ;
      for (let i = 0; i < 26; i++) {
        px += Math.abs(cx - px) > Math.abs(cz - pz) ? dx : 0;
        pz += Math.abs(cx - px) > Math.abs(cz - pz) ? 0 : dz;
        if (Math.hypot(px - cx, pz - cz) < 10) break;
        for (let o = -1; o <= 0; o++) {
          const tx = px + (dx !== 0 ? 0 : o), tz = pz + (dz !== 0 ? 0 : o);
          this.set(tx, base - 1, tz, B.SAND);
        }
      }
      // walls
      for (let y = base; y < base + 4; y++) for (let z = bz; z < bz + bd; z++) for (let x = bx; x < bx + bw; x++) {
        const edge = x === bx || x === bx + bw - 1 || z === bz || z === bz + bd - 1;
        if (!edge) { this.set(x, y, z, 0); continue; }
        const corner = (x === bx || x === bx + bw - 1) && (z === bz || z === bz + bd - 1);
        this.set(x, y, z, corner ? B.PLANK : B.BRICK);
      }
      // floor + roof
      for (let z = bz; z < bz + bd; z++) for (let x = bx; x < bx + bw; x++) {
        this.set(x, base - 1, z, B.STONE_D);
        this.set(x, base + 4, z, B.SLATE);
      }
      // door facing plaza (2 wide, 2 tall)
      const fdx = Math.abs(cx - doorX) > Math.abs(cz - doorZ) ? Math.sign(cx - doorX) : 0;
      const fdz = fdx === 0 ? Math.sign(cz - doorZ) : 0;
      const wx = fdx !== 0 ? (fdx > 0 ? bx + bw - 1 : bx) : doorX;
      const wz = fdz !== 0 ? (fdz > 0 ? bz + bd - 1 : bz) : doorZ;
      for (let y = base; y < base + 2; y++) {
        this.set(wx, y, wz, 0);
        this.set(wx + (fdz !== 0 ? 1 : 0), y, wz + (fdx !== 0 ? 1 : 0), 0);
      }
      // windows on the long sides
      for (const zz of [bz, bz + bd - 1]) {
        this.set(bx + 2, base + 2, zz, 0); this.set(bx + bw - 3, base + 2, zz, 0);
      }
      // interior crates
      this.set(bx + 2, base, bz + 2, B.CRATE);
      this.set(bx + bw - 3, base, bz + bd - 3, B.CRATE);
      // exterior stair to roof (stacked steps along the far side)
      const sx = fdx !== 0 ? (fdx > 0 ? bx - 1 : bx + bw) : bx - 1;
      for (let i = 0; i < 4; i++) {
        const sz = bz + 1 + i;
        for (let y = base; y <= base + i; y++) this.set(sx, y, sz, B.PLANK);
      }
    }

    // trees
    let placed = 0, guard = 0;
    while (placed < 13 && guard++ < 400) {
      const x = 4 + Math.floor(hash2(guard, 1, s + 5) * (W - 8));
      const z = 4 + Math.floor(hash2(guard, 2, s + 5) * (D - 8));
      if (Math.hypot(x - cx, z - cz) < 13) continue;
      let clear = true;
      for (const b of blds) if (x > b.x - 3 && x < b.x + b.w + 3 && z > b.z - 3 && z < b.z + b.d + 3) clear = false;
      if (!clear) continue;
      const g = this.columnTop(x, z);
      if (this.get(x, g, z) !== B.GRASS) continue;
      const th = 3 + Math.floor(hash2(x, z, s + 7) * 2);
      for (let y = g + 1; y <= g + th; y++) this.set(x, y, z, B.TRUNK);
      for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) for (let dy = 0; dy <= 1; dy++) {
        if (dx === 0 && dz === 0 && dy === 0) continue;
        this.set(x + dx, g + th + dy, z + dz, B.LEAF);
      }
      this.set(x, g + th + 2, z, B.LEAF);
      placed++;
    }
    // crate cover clusters
    const covers = [[26, 22], [38, 24], [24, 40], [40, 40], [32, 18], [18, 32], [46, 32], [32, 46]];
    for (let i = 0; i < covers.length; i++) {
      const [x, z] = covers[i];
      const g = this.columnTop(x, z);
      this.set(x, g + 1, z, B.CRATE);
      this.set(x + 1, g + 1, z, B.CRATE);
      if (i % 3 === 0) this.set(x, g + 2, z, B.CRATE);
    }
    // low stone walls
    const walls = [[22, 27, 5, 0], [37, 36, 5, 0], [28, 20, 0, 4], [36, 42, 0, 4]];
    for (const [x, z, lx, lz] of walls) {
      for (let i = 0; i < Math.max(lx, lz); i++) {
        const tx = x + Math.sign(lx) * i, tz = z + Math.sign(lz) * i;
        const g = this.columnTop(tx, tz);
        this.set(tx, g + 1, tz, B.STONE);
        if (i % 2 === 0) this.set(tx, g + 2, tz, B.STONE);
      }
    }
    // bedrock perimeter
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      if (x < 2 || x >= W - 2 || z < 2 || z >= D - 2) {
        const wh = 9 + Math.floor(hash2(x, z, s + 13) * 3);
        for (let y = 0; y < wh; y++) this.set(x, y, z, B.BEDROCK);
        for (let y = wh; y < H; y++) this.set(x, y, z, 0);
      }
    }
    // recompute tops
    this.refreshTops();
    // spawn ring
    this.spawns = [];
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.31;
      const x = Math.round(cx + Math.cos(a) * 25), z = Math.round(cz + Math.sin(a) * 25);
      const g = this.columnTop(x, z);
      for (let y = g + 1; y <= g + 3; y++) { this.set(x, y, z, 0); this.set(x + 1, y, z, 0); this.set(x, y, z + 1, 0); }
      this.spawns.push(new THREE.Vector3(x + 0.5, g + 1.01, z + 0.5));
    }
    const pg = this.columnTop(32, 45);
    this.playerSpawn.set(32.5, pg + 1.01, 45.5);
    this.refreshTops();
  }

  private columnTop(x: number, z: number) {
    for (let y = H - 1; y >= 0; y--) if (this.get(x, y, z) !== 0) return y;
    return 0;
  }
  private refreshTops() {
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) this.top[z * W + x] = this.columnTop(x, z);
  }

  // ---------- meshing with baked sun shadows + AO ----------
  async buildMesh(onProgress: (p: number) => void): Promise<THREE.Mesh> {
    const positions: number[] = [], colors: number[] = [], indices: number[] = [];
    const faces = [
      { n: [1, 0, 0], v: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]], shade: 0.82 },
      { n: [-1, 0, 0], v: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]], shade: 0.82 },
      { n: [0, 1, 0], v: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]], shade: 1.0 },
      { n: [0, -1, 0], v: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]], shade: 0.52 },
      { n: [0, 0, 1], v: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]], shade: 0.72 },
      { n: [0, 0, -1], v: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]], shade: 0.72 },
    ];
    const sun = new THREE.Vector3(0.55, 1.0, 0.35).normalize();
    const col = new THREE.Color(), dirt = new THREE.Color(COLORS[B.DIRT]), grass = new THREE.Color(COLORS[B.GRASS]);
    const tick = () => new Promise<void>(r => setTimeout(r, 0));

    for (let x = 0; x < W; x++) {
      if ((x & 7) === 0) { onProgress(x / W); await tick(); }
      for (let z = 0; z < D; z++) for (let y = 0; y < H; y++) {
        const b = this.get(x, y, z);
        if (b === 0) continue;
        const emissive = EMISSIVE.has(b);
        const jitter = 0.95 + hash2(x * 3 + y, z * 5 - y, this.seed + y) * 0.09;
        for (let f = 0; f < 6; f++) {
          const F = faces[f];
          const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
          if (this.solid(nx, ny, nz) && !(ny < 0)) continue;
          const axis = F.n[0] !== 0 ? 0 : F.n[1] !== 0 ? 1 : 2;
          const a1 = (axis + 1) % 3, a2 = (axis + 2) % 3;
          const base = positions.length / 3;
          const ao: number[] = [];
          const facingSun = F.n[0] * sun.x + F.n[1] * sun.y + F.n[2] * sun.z;
          // per-face skylight probe (interiors get darker)
          let sky = 1;
          if (!emissive) {
            for (let up = 2; up <= 5; up++) if (this.solid(nx, ny + up, nz)) { sky = 0.82; break; }
          }
          for (let vi = 0; vi < 4; vi++) {
            const v = F.v[vi];
            // AO
            const d1 = [0, 0, 0], d2 = [0, 0, 0];
            d1[a1] = v[a1] === 0 ? -1 : 1; d2[a2] = v[a2] === 0 ? -1 : 1;
            const s1 = this.solid(nx + d1[0], ny + d1[1], nz + d1[2]) ? 1 : 0;
            const s2 = this.solid(nx + d2[0], ny + d2[1], nz + d2[2]) ? 1 : 0;
            const cc = this.solid(nx + d1[0] + d2[0], ny + d1[1] + d2[1], nz + d1[2] + d2[2]) ? 1 : 0;
            const aoL = s1 && s2 ? 0 : 3 - (s1 + s2 + cc);
            ao.push(aoL);
            const aoF = emissive ? 1 : 0.58 + aoL * 0.14;
            // baked sun shadow march
            let sunF = 1;
            if (!emissive && facingSun > 0.01) {
              let ox = x + v[0] + F.n[0] * 0.52, oy = y + v[1] + F.n[1] * 0.52, oz = z + v[2] + F.n[2] * 0.52;
              for (let t = 0; t < 24; t++) {
                ox += sun.x * 0.9; oy += sun.y * 0.9; oz += sun.z * 0.9;
                if (oy >= H) break;
                if (this.solid(Math.floor(ox), Math.floor(oy), Math.floor(oz))) { sunF = 0.6; break; }
              }
            } else if (!emissive && F.n[1] >= 0) sunF = 0.9;
            // color
            col.set(COLORS[b]);
            if (b === B.GRASS && axis !== 1) col.copy(dirt).lerp(grass, v[1] * 0.85);
            if (b === B.GRASS && F.n[1] < 0) col.copy(dirt);
            const lum = emissive ? 1.28 : F.shade * aoF * sunF * sky * jitter;
            positions.push(x + v[0], y + v[1], z + v[2]);
            colors.push(col.r * lum, col.g * lum, col.b * lum);
          }
          if (ao[0] + ao[2] >= ao[1] + ao[3]) indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
          else indices.push(base + 1, base + 2, base + 3, base + 1, base + 3, base);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    g.setIndex(indices);
    g.computeBoundingSphere();
    const mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    const mesh = new THREE.Mesh(g, mat);
    mesh.matrixAutoUpdate = false;
    this.mesh = mesh;
    this.buildMinimap();
    return mesh;
  }

  private buildMinimap() {
    const cv = document.createElement('canvas');
    cv.width = W * 4; cv.height = D * 4;
    const ctx = cv.getContext('2d')!;
    const c = new THREE.Color();
    for (let z = 0; z < D; z++) for (let x = 0; x < W; x++) {
      const t = this.top[z * W + x];
      const b = this.get(x, t, z) || B.STONE;
      c.set(COLORS[b]);
      const sh = 0.62 + Math.min(1, t / 12) * 0.5;
      ctx.fillStyle = `rgb(${Math.min(255, c.r * 255 * sh) | 0},${Math.min(255, c.g * 255 * sh) | 0},${Math.min(255, c.b * 255 * sh) | 0})`;
      ctx.fillRect(x * 4, z * 4, 4, 4);
    }
    this.minimap = cv;
  }

  // ---------- voxel raycast (Amanatides & Woo) ----------
  raycast(o: THREE.Vector3, d: THREE.Vector3, maxDist: number): RayHit | null {
    let x = Math.floor(o.x), y = Math.floor(o.y), z = Math.floor(o.z);
    const stx = Math.sign(d.x), sty = Math.sign(d.y), stz = Math.sign(d.z);
    const tdx = Math.abs(1 / (d.x || 1e-9)), tdy = Math.abs(1 / (d.y || 1e-9)), tdz = Math.abs(1 / (d.z || 1e-9));
    let tmx = stx > 0 ? (x + 1 - o.x) * tdx : (o.x - x) * tdx;
    let tmy = sty > 0 ? (y + 1 - o.y) * tdy : (o.y - o.y + o.y - y) * tdy;
    let tmz = stz > 0 ? (z + 1 - o.z) * tdz : (o.z - z) * tdz;
    let nx = 0, ny = 0, nz = 0, t = 0;
    for (let i = 0; i < 220; i++) {
      const b = this.get(x, y, z);
      if (b !== 0 && i > 0) return { t, x, y, z, nx, ny, nz, block: b };
      if (tmx < tmy && tmx < tmz) { x += stx; t = tmx; tmx += tdx; nx = -stx; ny = 0; nz = 0; }
      else if (tmy < tmz) { y += sty; t = tmy; tmy += tdy; nx = 0; ny = -sty; nz = 0; }
      else { z += stz; t = tmz; tmz += tdz; nx = 0; ny = 0; nz = -stz; }
      if (t > maxDist) return null;
      if (y < 0 || y >= H) return null;
    }
    return null;
  }

  hasLOS(a: THREE.Vector3, b: THREE.Vector3): boolean {
    const d = b.clone().sub(a);
    const len = d.length();
    if (len < 0.001) return true;
    d.multiplyScalar(1 / len);
    const hit = this.raycast(a, d, len - 0.3);
    return !hit;
  }
}

// ---------- shared AABB physics with auto step-up ----------
const EPS = 0.001;
function boxCollides(w: VoxelWorld, px: number, py: number, pz: number, hx: number, h: number) {
  const x0 = Math.floor(px - hx), x1 = Math.floor(px + hx);
  const y0 = Math.floor(py + EPS), y1 = Math.floor(py + h - EPS);
  const z0 = Math.floor(pz - hx), z1 = Math.floor(pz + hx);
  for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) {
    if (w.solid(x, y, z)) return true;
  }
  return false;
}

export function moveBody(w: VoxelWorld, e: Body, dt: number): { blocked: boolean; landed: number } {
  let blocked = false, landed = 0;
  const tryStep = (cx: number, cz: number) => {
    if (!e.onGround || !e.wantStep) return false;
    if (!boxCollides(w, cx, e.pos.y + 1.02, cz, e.hx, e.h) && !boxCollides(w, e.pos.x, e.pos.y + 1.02, e.pos.z, e.hx, e.h)) {
      e.pos.y += 1.02; e.stepSmooth -= 1.02;
      return true;
    }
    return false;
  };
  // X
  let nx = e.pos.x + e.vel.x * dt;
  if (boxCollides(w, nx, e.pos.y, e.pos.z, e.hx, e.h)) {
    if (!tryStep(nx, e.pos.z)) {
      nx = e.vel.x > 0 ? Math.floor(nx + e.hx) - e.hx - EPS : Math.floor(nx - e.hx) + 1 + e.hx + EPS;
      if (boxCollides(w, nx, e.pos.y, e.pos.z, e.hx, e.h)) nx = e.pos.x;
      e.vel.x = 0; blocked = true;
    }
  }
  e.pos.x = nx;
  // Z
  let nz = e.pos.z + e.vel.z * dt;
  if (boxCollides(w, e.pos.x, e.pos.y, nz, e.hx, e.h)) {
    if (!tryStep(e.pos.x, nz)) {
      nz = e.vel.z > 0 ? Math.floor(nz + e.hx) - e.hx - EPS : Math.floor(nz - e.hx) + 1 + e.hx + EPS;
      if (boxCollides(w, e.pos.x, e.pos.y, nz, e.hx, e.h)) nz = e.pos.z;
      e.vel.z = 0; blocked = true;
    }
  }
  e.pos.z = nz;
  // Y
  e.vel.y = Math.max(-34, e.vel.y - 23 * dt);
  let ny = e.pos.y + e.vel.y * dt;
  if (boxCollides(w, e.pos.x, ny, e.pos.z, e.hx, e.h)) {
    if (e.vel.y <= 0) {
      landed = -e.vel.y;
      ny = Math.floor(ny + EPS) + 1 + EPS;
      if (boxCollides(w, e.pos.x, ny, e.pos.z, e.hx, e.h)) ny = e.pos.y;
      e.onGround = true;
    } else {
      ny = Math.floor(ny + e.h) - e.h - EPS;
      if (boxCollides(w, e.pos.x, ny, e.pos.z, e.hx, e.h)) ny = e.pos.y;
      blocked = true;
    }
    e.vel.y = 0;
  } else {
    e.onGround = false;
  }
  e.pos.y = ny;
  // safety: never below world
  if (e.pos.y < 1) { e.pos.y = 1; e.vel.y = 0; e.onGround = true; }
  e.stepSmooth += (0 - e.stepSmooth) * Math.min(1, dt * 11);
  return { blocked, landed };
}