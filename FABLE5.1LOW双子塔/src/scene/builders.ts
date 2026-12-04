import * as THREE from "three";

/* ------------------------------------------------------------- utilities */
// Deterministic PRNG so the city is identical on every load.
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class PointsBuilder {
  pos: number[] = [];
  nor: number[] = [];
  col: number[] = [];
  seed: number[] = [];
  data: number[] = [];
  count = 0;
  add(
    x: number, y: number, z: number,
    nx: number, ny: number, nz: number,
    r: number, g: number, b: number,
    seed: number,
    kind: number, hf: number, win: number, size: number,
  ) {
    this.pos.push(x, y, z);
    this.nor.push(nx, ny, nz);
    this.col.push(r, g, b);
    this.seed.push(seed);
    this.data.push(kind, hf, win, size);
    this.count++;
  }
  build(): THREE.BufferGeometry {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute("aNormal", new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute("aColor", new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute("aSeed", new THREE.Float32BufferAttribute(this.seed, 1));
    g.setAttribute("aData", new THREE.Float32BufferAttribute(this.data, 4));
    g.computeBoundingSphere();
    return g;
  }
}

/** World scale: 1 unit = 4 metres. */
export const U = 1 / 4;

export interface TowerSpec {
  x: number; z: number; w: number; h: number; antenna?: number;
}

// 1 WTC (north, 417 m, with the 110 m antenna) and 2 WTC (south, 415 m); 63.4 m footprints.
export const TOWERS: TowerSpec[] = [
  { x: -16, z: -15, w: 63.4 * U, h: 417 * U, antenna: 110 * U },
  { x: 13, z: 15, w: 63.4 * U, h: 415 * U },
];

const FLOOR = 3.66 * U; // storey height

/* --------------------------------------------------------------- towers */
export function buildTowers(density: number): THREE.BufferGeometry {
  const pb = new PointsBuilder();
  const rnd = mulberry32(1973);
  const s = 0.5 / Math.sqrt(density);
  const facade: [number, number, number] = [0.8, 0.83, 0.9];
  const mech: [number, number, number] = [0.3, 0.32, 0.38];
  const mechFloors = [[7, 9], [41, 43], [75, 77], [108, 111]];

  const isMech = (floor: number) => mechFloors.some(([a, b]) => floor >= a && floor < b);

  for (const t of TOWERS) {
    const half = t.w / 2;
    // four faces: normal, axis function
    const faces: Array<{ n: [number, number, number]; p: (u: number, y: number) => [number, number, number] }> = [
      { n: [0, 0, 1], p: (u, y) => [t.x + u, y, t.z + half] },
      { n: [0, 0, -1], p: (u, y) => [t.x - u, y, t.z - half] },
      { n: [1, 0, 0], p: (u, y) => [t.x + half, y, t.z - u] },
      { n: [-1, 0, 0], p: (u, y) => [t.x - half, y, t.z + u] },
    ];
    const cols = Math.floor(t.w / s);
    const rows = Math.floor(t.h / s);
    // per-floor/column window state is shared by both particles rows in that floor
    const windowState = new Map<string, number>();
    const winOf = (fi: number, f: number, c: number) => {
      const k = `${fi}:${f}:${c}`;
      let v = windowState.get(k);
      if (v === undefined) {
        // lit in clusters: floors have "activity" levels
        const floorAct = 0.25 + 0.6 * Math.abs(Math.sin(f * 0.37 + fi * 1.7)) ;
        v = rnd() < floorAct * 0.5 ? 1 : 0;
        windowState.set(k, v);
      }
      return v;
    };

    faces.forEach((face, fi) => {
      for (let ci = 0; ci <= cols; ci++) {
        const u = -half + ci * s;
        for (let ri = 0; ri <= rows; ri++) {
          const y = ri * s;
          const floor = Math.floor(y / FLOOR);
          const lobby = y < 22 * U;
          // lobby arches: sparser columns
          if (lobby && ci % 3 !== 0) continue;
          const [x, yy, z] = face.p(u, y);
          const m = isMech(floor);
          const c = m ? mech : facade;
          const edge = ci === 0 || ci === cols;
          const win = m || lobby ? 0 : winOf(fi, floor, ci) * (ri % 2 === 0 ? 1 : 0.0);
          const jitter = (rnd() - 0.5) * s * 0.3;
          pb.add(
            x + (face.n[0] === 0 ? jitter : 0), yy + (rnd() - 0.5) * s * 0.2, z + (face.n[2] === 0 ? jitter : 0),
            face.n[0], face.n[1], face.n[2],
            edge ? 0.95 : c[0], edge ? 0.96 : c[1], edge ? 1.0 : c[2],
            rnd(), 0, y / t.h, win, edge ? 1.25 : 0.9 + rnd() * 0.3,
          );
        }
      }
    });

    // roof
    const rs = s * 1.6;
    for (let x = -half; x <= half; x += rs) {
      for (let z = -half; z <= half; z += rs) {
        const ring = Math.max(Math.abs(x), Math.abs(z)) > half - rs * 1.5;
        pb.add(t.x + x, t.h + (ring ? 0.6 : 0), t.z + z, 0, 1, 0, ring ? 0.9 : 0.42, ring ? 0.92 : 0.44, ring ? 0.98 : 0.5, rnd(), 0, 1, 0, ring ? 1.3 : 1.0);
      }
    }
    // vertical corner "ink lines"
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      for (let y = 0; y <= t.h; y += s * 0.5) {
        pb.add(t.x + sx * half, y, t.z + sz * half, sx * 0.707, 0, sz * 0.707, 0.97, 0.98, 1.0, rnd(), 0, y / t.h, 0, 1.0);
      }
    }
    // antenna
    if (t.antenna) {
      for (let y = 0; y <= t.antenna; y += s * 0.6) {
        const r = 0.5 * (1 - y / t.antenna) + 0.12;
        const a = rnd() * Math.PI * 2;
        pb.add(t.x + Math.cos(a) * r, t.h + y, t.z + Math.sin(a) * r, Math.cos(a), 0, Math.sin(a), 0.75, 0.78, 0.85, rnd(), 0, 1, 0, 0.9);
      }
      // beacons
      for (let i = 0; i < 3; i++) {
        pb.add(t.x, t.h + t.antenna * (0.55 + i * 0.22), t.z, 0, 1, 0, 1.0, 0.15, 0.1, rnd(), 3, 1, 0, 1.6);
      }
    }
  }
  return pb.build();
}

/* ------------------------------------------------------------------ city */
export function insideIsland(x: number, z: number): boolean {
  const cx = 12, cz = -60;
  const dz = z - cz;
  const az = 250;
  const southTaper = Math.max(0, (z - 10) / 190);
  const ax = 125 - 70 * Math.pow(Math.min(southTaper, 1), 1.4);
  const dx = x - cx;
  return (dx * dx) / (ax * ax) + (dz * dz) / (az * az) < 1;
}

const PLAZA = 40; // superblock half-size

export function inPlaza(x: number, z: number) {
  return Math.abs(x + 1) < PLAZA && Math.abs(z) < PLAZA;
}

const PALETTES: Array<[number, number, number]> = [
  [0.82, 0.76, 0.64], // limestone
  [0.58, 0.36, 0.3], // brick
  [0.48, 0.62, 0.72], // glass
  [0.62, 0.62, 0.66], // concrete
  [0.72, 0.68, 0.6], // sandstone
  [0.36, 0.42, 0.5], // dark glass
];

interface Block { x: number; z: number; w: number; d: number; h: number; pal: [number, number, number]; }

export function layoutCity(): Block[] {
  const rnd = mulberry32(2001);
  const blocks: Block[] = [];
  const blockW = 16, blockD = 11, street = 3.2;
  for (let gx = -160; gx < 160; gx += blockW + street) {
    for (let gz = -320; gz < 220; gz += blockD + street) {
      const cx = gx + blockW / 2, cz = gz + blockD / 2;
      if (!insideIsland(cx, cz)) continue;
      if (inPlaza(cx, cz)) continue;
      // split each block into 1-3 lots
      const lots = 1 + Math.floor(rnd() * 3);
      const lotW = blockW / lots;
      for (let l = 0; l < lots; l++) {
        if (rnd() < 0.08) continue; // empty lot / park
        const lx = gx + l * lotW + lotW / 2;
        // density falls off from the financial district (south-east of the towers)
        const fdx = lx - 55, fdz = cz - 45;
        const fd = Math.sqrt(fdx * fdx + fdz * fdz);
        const fdBoost = Math.exp(-fd / 110);
        const near = Math.exp(-Math.hypot(lx, cz) / 160);
        let h = 5 + Math.pow(rnd(), 2.2) * (14 + 60 * fdBoost + 18 * near);
        if (rnd() < 0.035 + 0.06 * fdBoost) h *= 1.6 + rnd(); // a few landmarks
        h = Math.min(h, 82);
        blocks.push({
          x: lx, z: cz, w: lotW * (0.82 + rnd() * 0.15), d: blockD * (0.8 + rnd() * 0.18), h,
          pal: PALETTES[Math.floor(rnd() * PALETTES.length)],
        });
      }
    }
  }
  // distant shores: New Jersey (west) and Brooklyn (east) low-rise bands
  for (let i = 0; i < 260; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const x = side * (215 + rnd() * 200);
    const z = -500 + rnd() * 900;
    const h = 3 + Math.pow(rnd(), 2) * (10 + (rnd() < 0.05 ? 35 : 0));
    blocks.push({ x, z, w: 8 + rnd() * 14, d: 8 + rnd() * 14, h, pal: PALETTES[Math.floor(rnd() * PALETTES.length)] });
  }
  return blocks;
}

export function buildCity(blocks: Block[], density: number): THREE.BufferGeometry {
  const pb = new PointsBuilder();
  const rnd = mulberry32(77);
  for (const b of blocks) {
    const dist = Math.hypot(b.x, b.z);
    const base = dist < 120 ? 0.85 : dist < 220 ? 1.15 : 1.6;
    const s = base / Math.sqrt(density);
    const hw = b.w / 2, hd = b.d / 2;
    const [r, g, bl] = b.pal;
    const shade = 0.85 + rnd() * 0.3;
    const faces: Array<{ n: [number, number, number]; len: number; p: (u: number, y: number) => [number, number, number] }> = [
      { n: [0, 0, 1], len: b.w, p: (u, y) => [b.x - hw + u, y, b.z + hd] },
      { n: [0, 0, -1], len: b.w, p: (u, y) => [b.x + hw - u, y, b.z - hd] },
      { n: [1, 0, 0], len: b.d, p: (u, y) => [b.x + hw, y, b.z + hd - u] },
      { n: [-1, 0, 0], len: b.d, p: (u, y) => [b.x - hw, y, b.z - hd + u] },
    ];
    const winProb = 0.2 + rnd() * 0.2;
    for (const f of faces) {
      const cols = Math.max(1, Math.floor(f.len / s));
      const rows = Math.max(1, Math.floor(b.h / s));
      for (let ci = 0; ci <= cols; ci++) {
        for (let ri = 0; ri <= rows; ri++) {
          const u = (ci / cols) * f.len;
          const y = (ri / rows) * b.h;
          const [x, yy, z] = f.p(u, y);
          const edge = ci === 0 || ci === cols || ri === rows;
          const win = !edge && ri % 2 === 0 && rnd() < winProb ? 1 : 0;
          pb.add(x, yy, z, f.n[0], f.n[1], f.n[2], r * shade, g * shade, bl * shade, rnd(), 0, y / b.h, win, (edge ? 1.15 : 0.95) * (dist > 220 ? 1.6 : 1));
        }
      }
    }
    // roof
    const rs = s * 1.5;
    for (let x = -hw; x <= hw; x += rs) for (let z = -hd; z <= hd; z += rs) {
      pb.add(b.x + x, b.h, b.z + z, 0, 1, 0, r * 0.6, g * 0.6, bl * 0.62, rnd(), 0, 1, 0, 1.0);
    }
    // rooftop light on tall buildings
    if (b.h > 45) pb.add(b.x, b.h + 0.6, b.z, 0, 1, 0, 1.0, 0.2, 0.12, rnd(), 3, 1, 0, 1.4);
  }
  return pb.build();
}

/* ------------------------------------------------------------ ground / water */
export function buildLand(blocks: Block[], density: number): THREE.BufferGeometry {
  const pb = new PointsBuilder();
  const rnd = mulberry32(31);
  const s = 1.5 / Math.sqrt(density);
  const blockW = 16, blockD = 11, street = 3.2;
  for (let x = -170; x <= 170; x += s) {
    for (let z = -330; z <= 230; z += s) {
      if (!insideIsland(x, z)) continue;
      const jx = x + (rnd() - 0.5) * s * 0.6, jz = z + (rnd() - 0.5) * s * 0.6;
      let r = 0.5, g = 0.48, b = 0.46, size = 0.9;
      if (inPlaza(jx, jz)) {
        // travertine plaza with concentric rings around The Sphere
        const d = Math.hypot(jx, jz);
        const ring = Math.sin(d * 1.4) > 0.6 ? 0.9 : 1.0;
        r = 0.86 * ring; g = 0.8 * ring; b = 0.7 * ring; size = 1.0;
        if (d < 7.5 && d > 4.5) { r = 0.3; g = 0.45; b = 0.55; } // fountain pool
      } else {
        const gx = ((jx + 160) % (blockW + street) + (blockW + street)) % (blockW + street);
        const gz = ((jz + 320) % (blockD + street) + (blockD + street)) % (blockD + street);
        const isStreet = gx > blockW || gz > blockD;
        if (isStreet) { r = 0.22; g = 0.22; b = 0.26; size = 0.8; }
        else { r = 0.5; g = 0.47; b = 0.44; }
      }
      pb.add(jx, 0, jz, 0, 1, 0, r, g, b, rnd(), 1, 0, 0, size);
    }
  }
  // distant shore land pads under the far buildings
  for (const bl of blocks) {
    if (Math.abs(bl.x) < 200) continue;
    const pad = 6;
    for (let x = -bl.w / 2 - pad; x <= bl.w / 2 + pad; x += 4) for (let z = -bl.d / 2 - pad; z <= bl.d / 2 + pad; z += 4) {
      pb.add(bl.x + x, 0, bl.z + z, 0, 1, 0, 0.35, 0.36, 0.34, rnd(), 1, 0, 0, 1.8);
    }
  }
  // street lamps along the plaza edge (emissive)
  for (let i = 0; i < 40; i++) {
    const a = (i / 40) * Math.PI * 2;
    const rr = PLAZA - 2;
    const px = -1 + Math.cos(a) * rr * 1.2, pz = Math.sin(a) * rr * 1.2;
    if (Math.abs(px + 1) > PLAZA || Math.abs(pz) > PLAZA) continue;
    pb.add(px, 1.6, pz, 0, 1, 0, 1.0, 0.85, 0.55, rnd(), 3, 0, 0, 1.1);
  }
  return pb.build();
}

export function buildWater(density: number): THREE.BufferGeometry {
  const pb = new PointsBuilder();
  const rnd = mulberry32(99);
  const inner = 3.4 / Math.sqrt(density);
  const outer = 8.5 / Math.sqrt(density);
  const R = 760;
  for (let x = -R; x <= R; x += inner) {
    for (let z = -R; z <= R; z += inner) {
      const d = Math.hypot(x, z);
      if (d > R) continue;
      const far = d > 300;
      // far zone sampled on a coarser lattice
      if (far && (Math.round(x / inner) % Math.round(outer / inner) !== 0 || Math.round(z / inner) % Math.round(outer / inner) !== 0)) continue;
      const jx = x + (rnd() - 0.5) * inner * 0.7, jz = z + (rnd() - 0.5) * inner * 0.7;
      if (insideIsland(jx, jz)) continue;
      pb.add(jx, -0.4, jz, 0, 1, 0, 0.3, 0.45, 0.6, rnd(), 2, 0, 0, far ? 2.4 : 1.1);
    }
  }
  return pb.build();
}

/** Fritz Koenig's "The Sphere" at the plaza centre. */
export function buildSphere(): THREE.BufferGeometry {
  const pb = new PointsBuilder();
  const rnd = mulberry32(5);
  const n = 900, r = 1.9, cy = 2.4;
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const nx = Math.cos(th) * rad, nz = Math.sin(th) * rad;
    const seam = Math.abs(Math.sin(th * 3.0)) < 0.1;
    pb.add(nx * r, cy + y * r, nz * r, nx, y, nz, seam ? 1.0 : 0.82, seam ? 0.8 : 0.56, seam ? 0.45 : 0.28, rnd(), 0, 0.5, 0, 1.1);
  }
  // pedestal
  for (let a = 0; a < Math.PI * 2; a += 0.12) for (let yy = 0; yy < 0.6; yy += 0.3) {
    pb.add(Math.cos(a) * 1.0, yy, Math.sin(a) * 1.0, Math.cos(a), 0, Math.sin(a), 0.5, 0.5, 0.52, rnd(), 0, 0, 0, 0.9);
  }
  return pb.build();
}

/* ------------------------------------------------------------------ stars */
export function buildStars(): THREE.BufferGeometry {
  const rnd = mulberry32(404);
  const n = 2600;
  const pos: number[] = [], seed: number[] = [], size: number[] = [];
  for (let i = 0; i < n; i++) {
    const u = rnd(), v = rnd();
    const th = u * Math.PI * 2;
    const ph = Math.acos(1 - v); // hemisphere
    const r = 1500;
    const y = Math.cos(ph);
    if (y < 0.015) continue;
    pos.push(Math.sin(ph) * Math.cos(th) * r, y * r, Math.sin(ph) * Math.sin(th) * r);
    seed.push(rnd());
    size.push(1.0 + Math.pow(rnd(), 3) * 3.2);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  return g;
}

/* ----------------------------------------------------------------- clouds */
export function buildClouds(): THREE.BufferGeometry {
  const rnd = mulberry32(808);
  const pos: number[] = [], seed: number[] = [], size: number[] = [], off: number[] = [];
  const clumps = 16;
  for (let c = 0; c < clumps; c++) {
    const cx = (rnd() - 0.5) * 1300, cy = 150 + rnd() * 120, cz = -750 + rnd() * 1200;
    const rx = 50 + rnd() * 70, ry = 10 + rnd() * 10, rz = 25 + rnd() * 35;
    const count = 70 + Math.floor(rnd() * 50);
    for (let i = 0; i < count; i++) {
      // gaussian-ish distribution inside the ellipsoid
      const ox = (rnd() + rnd() - 1) * rx, oy = (rnd() + rnd() - 1) * ry, oz = (rnd() + rnd() - 1) * rz;
      pos.push(cx + ox, cy + oy, cz + oz);
      seed.push(rnd());
      size.push(60 + rnd() * 90);
      off.push(ox / rx, oy / ry, oz / rz);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  g.setAttribute("aSize", new THREE.Float32BufferAttribute(size, 1));
  g.setAttribute("aOffset", new THREE.Float32BufferAttribute(off, 3));
  return g;
}

/* ---------------------------------------------------------------- figures */
export const WALKERS = 7;
export const BIRDS = 5;
export const FIGURE_COUNT = WALKERS + BIRDS;

export function buildFigures(): THREE.BufferGeometry {
  const rnd = mulberry32(1234);
  const pos: number[] = [], fig: number[] = [], part: number[] = [], seed: number[] = [];
  const add = (f: number, p: number, x: number, y: number, z: number) => { pos.push(x, y, z); fig.push(f); part.push(p); seed.push(rnd()); };
  const capsule = (f: number, p: number, ax: number, ay: number, az: number, bx: number, by: number, bz: number, r: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const t = rnd();
      const a = rnd() * Math.PI * 2, rr = Math.sqrt(rnd()) * r;
      add(f, p, ax + (bx - ax) * t + Math.cos(a) * rr, ay + (by - ay) * t + (rnd() - 0.5) * r, az + (bz - az) * t + Math.sin(a) * rr);
    }
  };
  const ellipsoid = (f: number, p: number, cx: number, cy: number, cz: number, rx: number, ry: number, rz: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const u = rnd() * 2 - 1, th = rnd() * Math.PI * 2, rad = Math.sqrt(1 - u * u) * Math.pow(rnd(), 0.3);
      add(f, p, cx + rad * Math.cos(th) * rx, cy + u * ry, cz + rad * Math.sin(th) * rz);
    }
  };
  for (let f = 0; f < WALKERS; f++) {
    ellipsoid(f, 5, 0, 1.68, 0, 0.13, 0.15, 0.13, 45); // head
    ellipsoid(f, 0, 0, 1.25, 0, 0.19, 0.3, 0.11, 140); // torso
    ellipsoid(f, 0, 0, 0.98, 0, 0.17, 0.1, 0.11, 30); // hips
    capsule(f, 1, -0.09, 1.0, 0, -0.09, 0.02, 0, 0.06, 55);
    capsule(f, 2, 0.09, 1.0, 0, 0.09, 0.02, 0, 0.06, 55);
    capsule(f, 3, -0.24, 1.52, 0, -0.26, 0.88, 0, 0.05, 40);
    capsule(f, 4, 0.24, 1.52, 0, 0.26, 0.88, 0, 0.05, 40);
  }
  for (let b = 0; b < BIRDS; b++) {
    const f = WALKERS + b;
    ellipsoid(f, 0, 0, 0, 0, 0.12, 0.1, 0.42, 90); // body along +z
    ellipsoid(f, 0, 0, 0.05, 0.48, 0.08, 0.08, 0.1, 20); // head
    // wings: thin triangles sweeping to ±x
    for (const side of [6, 7]) {
      const sx = side === 6 ? -1 : 1;
      for (let i = 0; i < 90; i++) {
        const t = rnd();
        const span = 0.95;
        const chord = 0.32 * (1 - t * 0.7);
        add(f, side, sx * t * span, (rnd() - 0.5) * 0.03, (rnd() - 0.5) * chord - 0.05 + t * 0.1);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("aFig", new THREE.Float32BufferAttribute(fig, 1));
  g.setAttribute("aPart", new THREE.Float32BufferAttribute(part, 1));
  g.setAttribute("aSeed", new THREE.Float32BufferAttribute(seed, 1));
  // Big bounding sphere so frustum culling never drops moving figures
  g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 60, 0), 400);
  return g;
}
