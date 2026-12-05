// Geometry: profile curve, Bowyer–Watson Delaunay, extruded tetrahedral sim mesh,
// rounded render slab and barycentric embedding of the render mesh in the sim tets.

export const SLICE = {
  R: 1.0, // half-disk radius
  rc: 0.2, // corner rounding where arc meets cut edge
  h: 0.27, // half thickness
  bevel: 0.11, // rounded-edge radius of the slab
};

// ---------------------------------------------------------------------------
// Bowyer–Watson Delaunay triangulation (2D). pts: flat [x0,y0,x1,y1,...]
// ---------------------------------------------------------------------------
export function delaunay(pts: ArrayLike<number>): number[] {
  const n = pts.length / 2;
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (let i = 0; i < n; i++) {
    const x = pts[2 * i], y = pts[2 * i + 1];
    if (x < minX) minX = x; if (y < minY) minY = y;
    if (x > maxX) maxX = x; if (y > maxY) maxY = y;
  }
  const dx = maxX - minX, dy = maxY - minY, dm = Math.max(dx, dy) * 50;
  const mx = (minX + maxX) / 2, my = (minY + maxY) / 2;
  const P = new Float64Array((n + 3) * 2);
  for (let i = 0; i < n * 2; i++) P[i] = pts[i];
  P[2 * n] = mx - dm; P[2 * n + 1] = my - dm;
  P[2 * n + 2] = mx; P[2 * n + 3] = my + dm;
  P[2 * n + 4] = mx + dm; P[2 * n + 5] = my - dm;

  type Tri = { a: number; b: number; c: number; cx: number; cy: number; r2: number };
  const circ = (a: number, b: number, c: number): Tri => {
    const ax = P[2 * a], ay = P[2 * a + 1], bx = P[2 * b], by = P[2 * b + 1], cx = P[2 * c], cy = P[2 * c + 1];
    const d = 2 * (ax * (by - cy) + bx * (cy - ay) + cx * (ay - by));
    const a2 = ax * ax + ay * ay, b2 = bx * bx + by * by, c2 = cx * cx + cy * cy;
    const ux = (a2 * (by - cy) + b2 * (cy - ay) + c2 * (ay - by)) / d;
    const uy = (a2 * (cx - bx) + b2 * (ax - cx) + c2 * (bx - ax)) / d;
    return { a, b, c, cx: ux, cy: uy, r2: (ax - ux) ** 2 + (ay - uy) ** 2 };
  };
  let tris: Tri[] = [circ(n, n + 1, n + 2)];
  for (let i = 0; i < n; i++) {
    const px = P[2 * i], py = P[2 * i + 1];
    const edges = new Map<number, [number, number]>();
    const keep: Tri[] = [];
    for (const t of tris) {
      const d2 = (px - t.cx) ** 2 + (py - t.cy) ** 2;
      if (d2 < t.r2 * (1 - 1e-12)) {
        for (const [u, v] of [[t.a, t.b], [t.b, t.c], [t.c, t.a]]) {
          const k = Math.min(u, v) * (n + 3) + Math.max(u, v);
          if (edges.has(k)) edges.delete(k); else edges.set(k, [u, v]);
        }
      } else keep.push(t);
    }
    for (const [u, v] of edges.values()) keep.push(circ(u, v, i));
    tris = keep;
  }
  const out: number[] = [];
  for (const t of tris) {
    if (t.a >= n || t.b >= n || t.c >= n) continue;
    // ensure CCW
    const ax = P[2 * t.a], ay = P[2 * t.a + 1], bx = P[2 * t.b], by = P[2 * t.b + 1], cx = P[2 * t.c], cy = P[2 * t.c + 1];
    const ar = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax);
    if (Math.abs(ar) < 1e-10) continue;
    if (ar > 0) out.push(t.a, t.b, t.c); else out.push(t.a, t.c, t.b);
  }
  return out;
}

// ---------------------------------------------------------------------------
// Outer profile curve (half disk with rounded corners), CCW, flat edge at y=0.
// ---------------------------------------------------------------------------
type Curve = { p: Float64Array; n: Float64Array; count: number };

function denseProfile(): { p: number[]; n: number[] } {
  const { R, rc } = SLICE;
  const xc = Math.sqrt((R - rc) ** 2 - rc * rc);
  const a0 = Math.atan2(rc, xc);
  const p: number[] = [], n: number[] = [];
  const N = 2400;
  const push = (x: number, y: number, nx: number, ny: number) => { p.push(x, y); n.push(nx, ny); };
  const segLen = [2 * xc, rc * (a0 + Math.PI / 2), R * (Math.PI - 2 * a0), rc * (a0 + Math.PI / 2)];
  const total = segLen.reduce((a, b) => a + b, 0);
  const cnt = segLen.map((l) => Math.max(8, Math.round((N * l) / total)));
  for (let i = 0; i < cnt[0]; i++) { const t = i / cnt[0]; push(-xc + 2 * xc * t, 0, 0, -1); }
  for (let i = 0; i < cnt[1]; i++) { const t = -Math.PI / 2 + (a0 + Math.PI / 2) * (i / cnt[1]); push(xc + rc * Math.cos(t), rc + rc * Math.sin(t), Math.cos(t), Math.sin(t)); }
  for (let i = 0; i < cnt[2]; i++) { const t = a0 + (Math.PI - 2 * a0) * (i / cnt[2]); push(R * Math.cos(t), R * Math.sin(t), Math.cos(t), Math.sin(t)); }
  for (let i = 0; i < cnt[3]; i++) { const t = Math.PI - a0 + (a0 + Math.PI / 2) * (i / cnt[3]); push(-xc + rc * Math.cos(t), rc + rc * Math.sin(t), Math.cos(t), Math.sin(t)); }
  return { p, n };
}

const DENSE = denseProfile();

/** Resample the outer profile at `count` points evenly spaced in arc length. */
export function profileCurve(count: number): Curve {
  const { p, n } = DENSE;
  const m = p.length / 2;
  const cum = new Float64Array(m + 1);
  for (let i = 0; i < m; i++) {
    const j = (i + 1) % m;
    cum[i + 1] = cum[i] + Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]);
  }
  const L = cum[m];
  const op = new Float64Array(count * 2), on = new Float64Array(count * 2);
  let k = 0;
  for (let s = 0; s < count; s++) {
    const target = (s / count) * L;
    while (cum[k + 1] < target) k++;
    const f = (target - cum[k]) / (cum[k + 1] - cum[k] || 1);
    const j = (k + 1) % m;
    op[2 * s] = p[2 * k] + (p[2 * j] - p[2 * k]) * f;
    op[2 * s + 1] = p[2 * k + 1] + (p[2 * j + 1] - p[2 * k + 1]) * f;
    let nx = n[2 * k] + (n[2 * j] - n[2 * k]) * f, ny = n[2 * k + 1] + (n[2 * j + 1] - n[2 * k + 1]) * f;
    const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    on[2 * s] = nx; on[2 * s + 1] = ny;
  }
  return { p: op, n: on, count };
}

export function profilePerimeter(): number {
  const { p } = DENSE; const m = p.length / 2; let L = 0;
  for (let i = 0; i < m; i++) { const j = (i + 1) % m; L += Math.hypot(p[2 * j] - p[2 * i], p[2 * j + 1] - p[2 * i + 1]); }
  return L;
}

/** Signed distance to the outer profile (negative inside). */
export function profileSDF(x: number, y: number): number {
  const { R, rc } = SLICE;
  const xc = Math.sqrt((R - rc) ** 2 - rc * rc);
  const ax = Math.abs(x);
  // corner region
  if (ax > xc && y < rc) return Math.hypot(ax - xc, y - rc) - rc;
  const dArc = Math.hypot(x, y) - R;
  const dFlat = -y;
  return Math.max(dArc, dFlat);
}

function hexInterior(spacing: number, margin: number, inside: (x: number, y: number) => boolean): number[] {
  const out: number[] = [];
  const dy = spacing * Math.sqrt(3) / 2;
  let row = 0;
  for (let y = margin * 0.5; y < SLICE.R; y += dy, row++) {
    const off = (row % 2) * spacing * 0.5;
    for (let x = -SLICE.R + off; x < SLICE.R; x += spacing) {
      if (inside(x, y)) out.push(x, y);
    }
  }
  return out;
}

// ---------------------------------------------------------------------------
// Simulation mesh: 2D Delaunay → prisms → tets
// ---------------------------------------------------------------------------
export type SimMesh = {
  pos: Float32Array; // rest positions (3n)
  n: number;
  tets: Uint32Array;
  nt: number;
  edges: Uint32Array;
  ne: number;
  layers: number;
};

export function buildSimMesh(): SimMesh {
  const per = profilePerimeter();
  const nb = Math.round(per / 0.125);
  const curve = profileCurve(nb);
  const pts: number[] = [];
  for (let i = 0; i < nb; i++) {
    let x = curve.p[2 * i], y = curve.p[2 * i + 1];
    if (Math.abs(y) < 1e-9) y -= 2e-4 * (1 - (x / SLICE.R) ** 2); // tiny convex bulge on collinear edge
    pts.push(x, y);
  }
  const spacing = 0.155;
  pts.push(...hexInterior(spacing, spacing, (x, y) => profileSDF(x, y) < -spacing * 0.62));
  const tri = delaunay(pts);
  const np = pts.length / 2;
  const L = 3;
  const { h } = SLICE;
  const pos = new Float32Array(np * (L + 1) * 3);
  for (let k = 0; k <= L; k++) {
    const z = -h + (2 * h * k) / L;
    for (let i = 0; i < np; i++) {
      const id = k * np + i;
      pos[3 * id] = pts[2 * i];
      pos[3 * id + 1] = Math.max(0, pts[2 * i + 1]);
      pos[3 * id + 2] = z;
    }
  }
  const tets: number[] = [];
  const vol = (a: number, b: number, c: number, d: number) => {
    const ax = pos[3 * b] - pos[3 * a], ay = pos[3 * b + 1] - pos[3 * a + 1], az = pos[3 * b + 2] - pos[3 * a + 2];
    const bx = pos[3 * c] - pos[3 * a], by = pos[3 * c + 1] - pos[3 * a + 1], bz = pos[3 * c + 2] - pos[3 * a + 2];
    const cx = pos[3 * d] - pos[3 * a], cy = pos[3 * d + 1] - pos[3 * a + 1], cz = pos[3 * d + 2] - pos[3 * a + 2];
    return (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  };
  for (let t = 0; t < tri.length; t += 3) {
    const s = [tri[t], tri[t + 1], tri[t + 2]].sort((a, b) => a - b);
    for (let k = 0; k < L; k++) {
      const v0 = k * np + s[0], v1 = k * np + s[1], v2 = k * np + s[2];
      const u0 = v0 + np, u1 = v1 + np, u2 = v2 + np;
      for (const tt of [[v0, v1, v2, u0], [v1, v2, u0, u1], [v2, u0, u1, u2]]) {
        if (vol(tt[0], tt[1], tt[2], tt[3]) < 0) { const tmp = tt[1]; tt[1] = tt[2]; tt[2] = tmp; }
        tets.push(...tt);
      }
    }
  }
  const emap = new Set<number>();
  const n = np * (L + 1);
  const edges: number[] = [];
  for (let t = 0; t < tets.length; t += 4) {
    for (let a = 0; a < 4; a++) for (let b = a + 1; b < 4; b++) {
      const i = tets[t + a], j = tets[t + b];
      const key = Math.min(i, j) * n + Math.max(i, j);
      if (!emap.has(key)) { emap.add(key); edges.push(Math.min(i, j), Math.max(i, j)); }
    }
  }
  return { pos, n, tets: new Uint32Array(tets), nt: tets.length / 4, edges: new Uint32Array(edges), ne: edges.length / 2, layers: L };
}

// ---------------------------------------------------------------------------
// Render mesh: rounded slab (Minkowski of inset profile × z-range with bevel)
// ---------------------------------------------------------------------------
export type RenderMesh = {
  rest: Float32Array; // 3n rest positions
  nrm: Float32Array; // 3n rest normals
  index: Uint32Array;
  n: number;
};

export function buildRenderMesh(S = 208, quarter = 9, mid = 3, faceSpacing = 0.058): RenderMesh {
  const { h, bevel: r } = SLICE;
  const hz = h - r;
  const C = profileCurve(S);
  const ip = new Float64Array(S * 2);
  for (let i = 0; i < S; i++) { ip[2 * i] = C.p[2 * i] - r * C.n[2 * i]; ip[2 * i + 1] = C.p[2 * i + 1] - r * C.n[2 * i + 1]; }

  const P: number[] = [], N: number[] = [], I: number[] = [];
  const key = new Map<string, number>();
  const add = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    const k = `${Math.round(x * 1e5)},${Math.round(y * 1e5)},${Math.round(z * 1e5)}`;
    const e = key.get(k);
    if (e !== undefined) return e;
    const id = P.length / 3;
    P.push(x, y, z); N.push(nx, ny, nz); key.set(k, id);
    return id;
  };
  const tri = (a: number, b: number, c: number) => {
    // orient outward using rest normals
    const ax = P[3 * a], ay = P[3 * a + 1], az = P[3 * a + 2];
    const ux = P[3 * b] - ax, uy = P[3 * b + 1] - ay, uz = P[3 * b + 2] - az;
    const vx = P[3 * c] - ax, vy = P[3 * c + 1] - ay, vz = P[3 * c + 2] - az;
    const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
    if (fx * fx + fy * fy + fz * fz < 1e-16) return;
    const nx = N[3 * a] + N[3 * b] + N[3 * c], ny = N[3 * a + 1] + N[3 * b + 1] + N[3 * c + 1], nz = N[3 * a + 2] + N[3 * b + 2] + N[3 * c + 2];
    if (fx * nx + fy * ny + fz * nz >= 0) I.push(a, b, c); else I.push(a, c, b);
  };

  // profile rings (rho, z, nr, nz)
  const rings: [number, number, number, number][] = [];
  for (let j = 0; j <= quarter; j++) { const f = -Math.PI / 2 + (Math.PI / 2) * (j / quarter); rings.push([r * Math.cos(f), -hz + r * Math.sin(f), Math.cos(f), Math.sin(f)]); }
  for (let j = 1; j < mid; j++) { rings.push([r, -hz + (2 * hz * j) / mid, 1, 0]); }
  for (let j = 0; j <= quarter; j++) { const f = (Math.PI / 2) * (j / quarter); rings.push([r * Math.cos(f), hz + r * Math.sin(f), Math.cos(f), Math.sin(f)]); }
  const ids: number[][] = [];
  for (let i = 0; i < S; i++) {
    const row: number[] = [];
    for (const [rho, z, nr, nz] of rings) {
      row.push(add(ip[2 * i] + rho * C.n[2 * i], ip[2 * i + 1] + rho * C.n[2 * i + 1], z, nr * C.n[2 * i], nr * C.n[2 * i + 1], nz));
    }
    ids.push(row);
  }
  for (let i = 0; i < S; i++) {
    const i2 = (i + 1) % S;
    for (let j = 0; j < rings.length - 1; j++) {
      const a = ids[i][j], b = ids[i2][j], c = ids[i2][j + 1], d = ids[i][j + 1];
      tri(a, b, c); tri(a, c, d);
    }
  }
  // flat faces
  const fp: number[] = [];
  for (let i = 0; i < S; i++) {
    let x = ip[2 * i], y = ip[2 * i + 1];
    if (Math.abs(y - r) < 1e-9) y -= 1e-4 * (1 - (x / SLICE.R) ** 2);
    fp.push(x, y);
  }
  fp.push(...hexInterior(faceSpacing, faceSpacing, (x, y) => profileSDF(x, y) < -r - faceSpacing * 0.55));
  const ft = delaunay(fp);
  const nf = fp.length / 2;
  for (const side of [1, -1]) {
    const fid: number[] = [];
    for (let i = 0; i < nf; i++) {
      const y = i < S ? ip[2 * i + 1] : fp[2 * i + 1];
      const x = i < S ? ip[2 * i] : fp[2 * i];
      fid.push(add(x, y, side * h, 0, 0, side));
    }
    for (let t = 0; t < ft.length; t += 3) tri(fid[ft[t]], fid[ft[t + 1]], fid[ft[t + 2]]);
  }
  return { rest: new Float32Array(P), nrm: new Float32Array(N), index: new Uint32Array(I), n: P.length / 3 };
}

// ---------------------------------------------------------------------------
// Embedding: for every render vertex find the tet maximising min barycentric
// ---------------------------------------------------------------------------
export function embed(sim: SimMesh, rest: Float32Array): { tet: Uint32Array; bary: Float32Array } {
  const nv = rest.length / 3;
  const { pos, tets, nt } = sim;
  const inv = new Float64Array(nt * 9);
  const box = new Float64Array(nt * 6);
  for (let t = 0; t < nt; t++) {
    const a = tets[4 * t], b = tets[4 * t + 1], c = tets[4 * t + 2], d = tets[4 * t + 3];
    const m = [
      pos[3 * b] - pos[3 * a], pos[3 * c] - pos[3 * a], pos[3 * d] - pos[3 * a],
      pos[3 * b + 1] - pos[3 * a + 1], pos[3 * c + 1] - pos[3 * a + 1], pos[3 * d + 1] - pos[3 * a + 1],
      pos[3 * b + 2] - pos[3 * a + 2], pos[3 * c + 2] - pos[3 * a + 2], pos[3 * d + 2] - pos[3 * a + 2],
    ];
    const det = m[0] * (m[4] * m[8] - m[5] * m[7]) - m[1] * (m[3] * m[8] - m[5] * m[6]) + m[2] * (m[3] * m[7] - m[4] * m[6]);
    const id = 1 / det;
    inv[9 * t + 0] = (m[4] * m[8] - m[5] * m[7]) * id; inv[9 * t + 1] = (m[2] * m[7] - m[1] * m[8]) * id; inv[9 * t + 2] = (m[1] * m[5] - m[2] * m[4]) * id;
    inv[9 * t + 3] = (m[5] * m[6] - m[3] * m[8]) * id; inv[9 * t + 4] = (m[0] * m[8] - m[2] * m[6]) * id; inv[9 * t + 5] = (m[2] * m[3] - m[0] * m[5]) * id;
    inv[9 * t + 6] = (m[3] * m[7] - m[4] * m[6]) * id; inv[9 * t + 7] = (m[1] * m[6] - m[0] * m[7]) * id; inv[9 * t + 8] = (m[0] * m[4] - m[1] * m[3]) * id;
    for (let k = 0; k < 3; k++) {
      box[6 * t + k] = Math.min(pos[3 * a + k], pos[3 * b + k], pos[3 * c + k], pos[3 * d + k]);
      box[6 * t + 3 + k] = Math.max(pos[3 * a + k], pos[3 * b + k], pos[3 * c + k], pos[3 * d + k]);
    }
  }
  const tetOut = new Uint32Array(nv);
  const baryOut = new Float32Array(nv * 4);
  const pad = 0.05;
  for (let v = 0; v < nv; v++) {
    const px = rest[3 * v], py = rest[3 * v + 1], pz = rest[3 * v + 2];
    let best = -Infinity, bt = 0, b0 = 0, b1 = 0, b2 = 0, b3 = 0;
    for (let pass = 0; pass < 2 && best < -1e-3; pass++) {
      const pd = pass === 0 ? pad : 10;
      for (let t = 0; t < nt; t++) {
        if (px < box[6 * t] - pd || py < box[6 * t + 1] - pd || pz < box[6 * t + 2] - pd || px > box[6 * t + 3] + pd || py > box[6 * t + 4] + pd || pz > box[6 * t + 5] + pd) continue;
        const a = tets[4 * t];
        const dx = px - pos[3 * a], dy = py - pos[3 * a + 1], dz = pz - pos[3 * a + 2];
        const l1 = inv[9 * t] * dx + inv[9 * t + 1] * dy + inv[9 * t + 2] * dz;
        const l2 = inv[9 * t + 3] * dx + inv[9 * t + 4] * dy + inv[9 * t + 5] * dz;
        const l3 = inv[9 * t + 6] * dx + inv[9 * t + 7] * dy + inv[9 * t + 8] * dz;
        const l0 = 1 - l1 - l2 - l3;
        const mn = Math.min(l0, l1, l2, l3);
        if (mn > best) { best = mn; bt = t; b0 = l0; b1 = l1; b2 = l2; b3 = l3; }
      }
    }
    tetOut[v] = bt;
    baryOut[4 * v] = b0; baryOut[4 * v + 1] = b1; baryOut[4 * v + 2] = b2; baryOut[4 * v + 3] = b3;
  }
  return { tet: tetOut, bary: baryOut };
}
