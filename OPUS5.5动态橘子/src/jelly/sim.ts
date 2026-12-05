// XPBD tetrahedral soft body ("small steps": many substeps, one iteration each).
import type { SimMesh } from './mesh';

export const GRAVITY = -13.0;
export const STEP_DT = 1 / 60;
export const SUBSTEPS = 16;

export class SoftBody {
  n: number;
  nt: number;
  ne: number;
  x: Float64Array;
  xp: Float64Array;
  v: Float64Array;
  w: Float64Array; // inverse mass
  x0: Float32Array; // rest
  tets: Uint32Array;
  edges: Uint32Array;
  restVol: Float64Array;
  restLen: Float64Array;
  qr: Float64Array; // rest offsets from tet centroid (12 per tet)
  quat: Float64Array; // warm-started rotation per tet (x,y,z,w)

  // parameters
  edgeCompliance = 2e-5;
  shapeCompliance = 2e-5;
  volumeCompliance = 0;
  edgeDamping = 0.02;
  airDrag = 0.35;
  muS = 0.85;
  muK = 0.55;
  strainMax = 1.8;
  strainMin = 0.35;

  // grab
  grabActive = false;
  grabIdx = new Uint32Array(0);
  grabWt = new Float64Array(0);
  grabOff = new Float64Array(0);
  grabTarget = [0, 0, 0];
  grabCompliance = 4e-7;

  substeps = SUBSTEPS;
  settle = 0;
  lastSpeed = 0;
  poise = 1; // weak yaw-free pull toward the upright rest shape
  private gbuf = new Float64Array(12);
  private ibuf = new Uint32Array(4);
  private restC = [0, 0, 0];
  resets = 0;

  constructor(mesh: SimMesh) {
    this.n = mesh.n; this.nt = mesh.nt; this.ne = mesh.ne;
    this.x0 = mesh.pos;
    this.tets = mesh.tets; this.edges = mesh.edges;
    this.x = new Float64Array(this.n * 3);
    this.xp = new Float64Array(this.n * 3);
    this.v = new Float64Array(this.n * 3);
    this.w = new Float64Array(this.n);
    this.restVol = new Float64Array(this.nt);
    this.restLen = new Float64Array(this.ne);
    this.qr = new Float64Array(this.nt * 12);
    this.quat = new Float64Array(this.nt * 4);
    const mass = new Float64Array(this.n);
    const p = mesh.pos;
    let totalV = 0;
    for (let t = 0; t < this.nt; t++) {
      const a = this.tets[4 * t], b = this.tets[4 * t + 1], c = this.tets[4 * t + 2], d = this.tets[4 * t + 3];
      const V = tetVolume(p, a, b, c, d);
      this.restVol[t] = V; totalV += V;
      for (const id of [a, b, c, d]) mass[id] += V / 4;
      const cx = (p[3 * a] + p[3 * b] + p[3 * c] + p[3 * d]) / 4;
      const cy = (p[3 * a + 1] + p[3 * b + 1] + p[3 * c + 1] + p[3 * d + 1]) / 4;
      const cz = (p[3 * a + 2] + p[3 * b + 2] + p[3 * c + 2] + p[3 * d + 2]) / 4;
      [a, b, c, d].forEach((id, k) => {
        this.qr[12 * t + 3 * k] = p[3 * id] - cx;
        this.qr[12 * t + 3 * k + 1] = p[3 * id + 1] - cy;
        this.qr[12 * t + 3 * k + 2] = p[3 * id + 2] - cz;
      });
    }
    // normalise masses so the average vertex mass is 1
    const avg = totalV / this.n;
    for (let i = 0; i < this.n; i++) this.w[i] = avg / mass[i];
    for (let e = 0; e < this.ne; e++) {
      const i = this.edges[2 * e], j = this.edges[2 * e + 1];
      this.restLen[e] = Math.hypot(p[3 * i] - p[3 * j], p[3 * i + 1] - p[3 * j + 1], p[3 * i + 2] - p[3 * j + 2]);
    }
    for (let i = 0; i < this.n; i++) { this.restC[0] += p[3 * i] / this.n; this.restC[1] += p[3 * i + 1] / this.n; this.restC[2] += p[3 * i + 2] / this.n; }
    this.reset(0.32);
  }

  /** Whole-body shape match with yaw-only rotation: a gentle "keel" that lets the
   *  slice wobble, hop and twist freely but rights it if it topples, and slowly
   *  drifts it back toward the middle of the sweep. */
  private solvePoise(dt: number) {
    const k = this.poise * 0.9 * dt; // fraction per substep (~0.9/s)
    if (k <= 0) return;
    const { x, x0, n, restC } = this;
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < n; i++) { cx += x[3 * i]; cy += x[3 * i + 1]; cz += x[3 * i + 2]; }
    cx /= n; cy /= n; cz /= n;
    // yaw from xz covariance
    let sxx = 0, sxz = 0;
    for (let i = 0; i < n; i++) {
      const px = x[3 * i] - cx, pz = x[3 * i + 2] - cz;
      const qx = x0[3 * i] - restC[0], qz = x0[3 * i + 2] - restC[2];
      sxx += px * qx + pz * qz; sxz += pz * qx - px * qz;
    }
    const yaw = Math.atan2(-sxz, sxx);
    const cs = Math.cos(yaw), sn = Math.sin(yaw);
    const hx = -cx * 0.25 * dt, hz = -cz * 0.25 * dt; // homing drift
    for (let i = 0; i < n; i++) {
      const qx = x0[3 * i] - restC[0], qy = x0[3 * i + 1] - restC[1], qz = x0[3 * i + 2] - restC[2];
      const gx = cx + cs * qx + sn * qz, gy = cy + qy, gz = cz - sn * qx + cs * qz;
      x[3 * i] += (gx - x[3 * i]) * k + hx;
      x[3 * i + 1] += (gy - x[3 * i + 1]) * k;
      x[3 * i + 2] += (gz - x[3 * i + 2]) * k + hz;
    }
  }

  reset(lift = 0.15) {
    for (let i = 0; i < this.n; i++) {
      this.x[3 * i] = this.x0[3 * i];
      this.x[3 * i + 1] = this.x0[3 * i + 1] + lift;
      this.x[3 * i + 2] = this.x0[3 * i + 2];
    }
    this.xp.set(this.x);
    this.v.fill(0);
    for (let t = 0; t < this.nt; t++) { this.quat[4 * t] = 0; this.quat[4 * t + 1] = 0; this.quat[4 * t + 2] = 0; this.quat[4 * t + 3] = 1; }
    this.grabActive = false;
    this.settle = 0;
  }

  /** Firmness 0..1 → log-mapped compliance. */
  setFirmness(f: number) {
    const c = Math.pow(10, -2.05 - 2.85 * f);
    this.edgeCompliance = c * 3.0;
    this.shapeCompliance = c;
  }
  /** Damping 0..1 → per-substep relative edge velocity damping. */
  setDamping(d: number) {
    this.edgeDamping = 0.0015 + 0.09 * d * d;
  }

  centroid(): [number, number, number] {
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < this.n; i++) { cx += this.x[3 * i]; cy += this.x[3 * i + 1]; cz += this.x[3 * i + 2]; }
    return [cx / this.n, cy / this.n, cz / this.n];
  }

  nudge() {
    const [cx, , cz] = this.centroid();
    const spin = (Math.random() < 0.5 ? -1 : 1) * (3.2 + Math.random() * 1.2);
    const tilt = (Math.random() - 0.5) * 1.6;
    for (let i = 0; i < this.n; i++) {
      const rx = this.x[3 * i] - cx, rz = this.x[3 * i + 2] - cz, ry = this.x[3 * i + 1];
      // omega = (tilt, spin, 0): v += omega × r, plus an upward hop
      this.v[3 * i] += spin * rz;
      this.v[3 * i + 1] += 3.4 - tilt * rz;
      this.v[3 * i + 2] += -spin * rx + tilt * (ry - 0.4);
    }
    this.settle = 0;
  }

  // ------------------------------------------------------------ grabbing
  beginGrab(hit: [number, number, number], radius = 0.34) {
    const idx: number[] = [], wt: number[] = [], off: number[] = [];
    let nearest = 0, nd = Infinity;
    for (let i = 0; i < this.n; i++) {
      const dx = this.x[3 * i] - hit[0], dy = this.x[3 * i + 1] - hit[1], dz = this.x[3 * i + 2] - hit[2];
      const d = Math.hypot(dx, dy, dz);
      if (d < nd) { nd = d; nearest = i; }
      if (d < radius) {
        const f = 1 - (d / radius) ** 2;
        idx.push(i); wt.push(f * f); off.push(dx, dy, dz);
      }
    }
    if (idx.length === 0) {
      idx.push(nearest); wt.push(1);
      off.push(this.x[3 * nearest] - hit[0], this.x[3 * nearest + 1] - hit[1], this.x[3 * nearest + 2] - hit[2]);
    }
    this.grabIdx = new Uint32Array(idx);
    this.grabWt = new Float64Array(wt);
    this.grabOff = new Float64Array(off);
    this.grabTarget = [...hit];
    this.grabActive = true;
    this.settle = 0;
  }

  /** Set target; lifts the target so the held patch never goes below the floor. */
  setGrabTarget(t: [number, number, number]) {
    let minY = Infinity;
    for (let k = 0; k < this.grabIdx.length; k++) minY = Math.min(minY, t[1] + this.grabOff[3 * k + 1]);
    const floorGap = 0.012;
    if (minY < floorGap) t[1] += floorGap - minY;
    this.grabTarget = t;
  }

  endGrab() { this.grabActive = false; }

  // ------------------------------------------------------------ step
  step() {
    const dt = STEP_DT / this.substeps;
    for (let s = 0; s < this.substeps; s++) this.substep(dt);
    this.postStep();
  }

  private substep(dt: number) {
    const { x, xp, v, n } = this;
    const drag = Math.exp(-this.airDrag * dt);
    for (let i = 0; i < n; i++) {
      v[3 * i] *= drag; v[3 * i + 1] = v[3 * i + 1] * drag + GRAVITY * dt; v[3 * i + 2] *= drag;
      xp[3 * i] = x[3 * i]; xp[3 * i + 1] = x[3 * i + 1]; xp[3 * i + 2] = x[3 * i + 2];
      x[3 * i] += v[3 * i] * dt; x[3 * i + 1] += v[3 * i + 1] * dt; x[3 * i + 2] += v[3 * i + 2] * dt;
    }
    const dt2 = dt * dt;
    this.solveEdges(this.edgeCompliance / dt2);
    this.solveShapes(this.shapeCompliance / dt2);
    this.solveVolumes(this.volumeCompliance / dt2);
    if (this.grabActive) this.solveGrab(this.grabCompliance / dt2);
    else this.solvePoise(dt);
    this.solveStrainLimits();
    this.solveFloor();
    const idt = 1 / dt;
    for (let i = 0; i < 3 * n; i++) v[i] = (x[i] - xp[i]) * idt;
    this.dampEdges();
  }

  private solveEdges(alpha: number) {
    const { x, w, edges, restLen } = this;
    for (let e = 0; e < this.ne; e++) {
      const i = edges[2 * e], j = edges[2 * e + 1];
      const wi = w[i], wj = w[j];
      const dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2];
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (len < 1e-9) continue;
      const C = len - restLen[e];
      const dl = -C / (wi + wj + alpha);
      const s = dl / len;
      x[3 * i] += wi * s * dx; x[3 * i + 1] += wi * s * dy; x[3 * i + 2] += wi * s * dz;
      x[3 * j] -= wj * s * dx; x[3 * j + 1] -= wj * s * dy; x[3 * j + 2] -= wj * s * dz;
    }
  }

  private solveStrainLimits() {
    const { x, w, edges, restLen } = this;
    const mx = this.strainMax, mn = this.strainMin;
    for (let e = 0; e < this.ne; e++) {
      const i = edges[2 * e], j = edges[2 * e + 1];
      const dx = x[3 * i] - x[3 * j], dy = x[3 * i + 1] - x[3 * j + 1], dz = x[3 * i + 2] - x[3 * j + 2];
      const len = Math.sqrt(dx * dx + dy * dy + dz * dz);
      const L0 = restLen[e];
      let target: number;
      if (len > mx * L0) target = mx * L0;
      else if (len < mn * L0) target = mn * L0;
      else continue;
      if (len < 1e-9) continue;
      const wi = w[i], wj = w[j], ws = wi + wj;
      if (ws <= 0) continue;
      const s = -(len - target) / ws / len;
      x[3 * i] += wi * s * dx; x[3 * i + 1] += wi * s * dy; x[3 * i + 2] += wi * s * dz;
      x[3 * j] -= wj * s * dx; x[3 * j + 1] -= wj * s * dy; x[3 * j + 2] -= wj * s * dz;
    }
  }

  private solveShapes(alpha: number) {
    const { x, w, tets, qr, quat } = this;
    for (let t = 0; t < this.nt; t++) {
      const a = tets[4 * t], b = tets[4 * t + 1], c = tets[4 * t + 2], d = tets[4 * t + 3];
      const cx = (x[3 * a] + x[3 * b] + x[3 * c] + x[3 * d]) * 0.25;
      const cy = (x[3 * a + 1] + x[3 * b + 1] + x[3 * c + 1] + x[3 * d + 1]) * 0.25;
      const cz = (x[3 * a + 2] + x[3 * b + 2] + x[3 * c + 2] + x[3 * d + 2]) * 0.25;
      // A = sum (p - c) q^T ; A[r][col]
      let a00 = 0, a01 = 0, a02 = 0, a10 = 0, a11 = 0, a12 = 0, a20 = 0, a21 = 0, a22 = 0;
      const o = 12 * t;
      for (let k = 0; k < 4; k++) {
        const id = k === 0 ? a : k === 1 ? b : k === 2 ? c : d;
        const px = x[3 * id] - cx, py = x[3 * id + 1] - cy, pz = x[3 * id + 2] - cz;
        const qx = qr[o + 3 * k], qy = qr[o + 3 * k + 1], qz = qr[o + 3 * k + 2];
        a00 += px * qx; a01 += px * qy; a02 += px * qz;
        a10 += py * qx; a11 += py * qy; a12 += py * qz;
        a20 += pz * qx; a21 += pz * qy; a22 += pz * qz;
      }
      // Müller 2016 rotation extraction, warm-started
      let qx = quat[4 * t], qy = quat[4 * t + 1], qz = quat[4 * t + 2], qw = quat[4 * t + 3];
      let r00 = 1, r01 = 0, r02 = 0, r10 = 0, r11 = 1, r12 = 0, r20 = 0, r21 = 0, r22 = 1;
      for (let it = 0; it < 2; it++) {
        const xx = qx * qx, yy = qy * qy, zz = qz * qz, xy = qx * qy, xz = qx * qz, yz = qy * qz, wx = qw * qx, wy = qw * qy, wz = qw * qz;
        r00 = 1 - 2 * (yy + zz); r01 = 2 * (xy - wz); r02 = 2 * (xz + wy);
        r10 = 2 * (xy + wz); r11 = 1 - 2 * (xx + zz); r12 = 2 * (yz - wx);
        r20 = 2 * (xz - wy); r21 = 2 * (yz + wx); r22 = 1 - 2 * (xx + yy);
        // omega = sum_i R.col(i) x A.col(i)
        const ox = (r10 * a20 - r20 * a10) + (r11 * a21 - r21 * a11) + (r12 * a22 - r22 * a12);
        const oy = (r20 * a00 - r00 * a20) + (r21 * a01 - r01 * a21) + (r22 * a02 - r02 * a22);
        const oz = (r00 * a10 - r10 * a00) + (r01 * a11 - r11 * a01) + (r02 * a12 - r12 * a02);
        const den = Math.abs(r00 * a00 + r10 * a10 + r20 * a20 + r01 * a01 + r11 * a11 + r21 * a21 + r02 * a02 + r12 * a12 + r22 * a22) + 1e-9;
        const ex = ox / den, ey = oy / den, ez = oz / den;
        const wl = Math.sqrt(ex * ex + ey * ey + ez * ez);
        if (wl < 1e-9) break;
        const ha = wl * 0.5, sn = Math.sin(ha) / wl;
        const dx = ex * sn, dy = ey * sn, dz = ez * sn, dw = Math.cos(ha);
        // q = dq * q
        const nx = dw * qx + dx * qw + dy * qz - dz * qy;
        const ny = dw * qy - dx * qz + dy * qw + dz * qx;
        const nz = dw * qz + dx * qy - dy * qx + dz * qw;
        const nw = dw * qw - dx * qx - dy * qy - dz * qz;
        const ql = Math.sqrt(nx * nx + ny * ny + nz * nz + nw * nw) || 1;
        qx = nx / ql; qy = ny / ql; qz = nz / ql; qw = nw / ql;
      }
      {
        const xx = qx * qx, yy = qy * qy, zz = qz * qz, xy = qx * qy, xz = qx * qz, yz = qy * qz, wx = qw * qx, wy = qw * qy, wz = qw * qz;
        r00 = 1 - 2 * (yy + zz); r01 = 2 * (xy - wz); r02 = 2 * (xz + wy);
        r10 = 2 * (xy + wz); r11 = 1 - 2 * (xx + zz); r12 = 2 * (yz - wx);
        r20 = 2 * (xz - wy); r21 = 2 * (yz + wx); r22 = 1 - 2 * (xx + yy);
      }
      quat[4 * t] = qx; quat[4 * t + 1] = qy; quat[4 * t + 2] = qz; quat[4 * t + 3] = qw;
      for (let k = 0; k < 4; k++) {
        const id = k === 0 ? a : k === 1 ? b : k === 2 ? c : d;
        const wi = w[id];
        const s = wi / (wi + alpha);
        const qx2 = qr[o + 3 * k], qy2 = qr[o + 3 * k + 1], qz2 = qr[o + 3 * k + 2];
        const gx = cx + r00 * qx2 + r01 * qy2 + r02 * qz2;
        const gy = cy + r10 * qx2 + r11 * qy2 + r12 * qz2;
        const gz = cz + r20 * qx2 + r21 * qy2 + r22 * qz2;
        x[3 * id] += (gx - x[3 * id]) * s;
        x[3 * id + 1] += (gy - x[3 * id + 1]) * s;
        x[3 * id + 2] += (gz - x[3 * id + 2]) * s;
      }
    }
  }

  private solveVolumes(alpha: number) {
    const { x, w, tets, restVol } = this;
    const g = this.gbuf;
    const ids = this.ibuf;
    for (let t = 0; t < this.nt; t++) {
      const i0 = tets[4 * t], i1 = tets[4 * t + 1], i2 = tets[4 * t + 2], i3 = tets[4 * t + 3];
      ids[0] = i0; ids[1] = i1; ids[2] = i2; ids[3] = i3;
      // gradients: dV/dx_k
      // V = (x1-x0) . ((x2-x0) x (x3-x0)) / 6
      grad(x, i1, i3, i2, g, 0); // for x0: (x3-x1) x (x2-x1) / 6
      grad(x, i0, i2, i3, g, 3);
      grad(x, i0, i3, i1, g, 6);
      grad(x, i0, i1, i2, g, 9);
      let wsum = 0;
      for (let k = 0; k < 4; k++) wsum += w[ids[k]] * (g[3 * k] ** 2 + g[3 * k + 1] ** 2 + g[3 * k + 2] ** 2);
      if (wsum < 1e-14) continue;
      const V = tetVolume(x, i0, i1, i2, i3);
      const C = V - restVol[t];
      const s = -C / (wsum + alpha);
      for (let k = 0; k < 4; k++) {
        const id = ids[k], wi = w[id] * s;
        x[3 * id] += wi * g[3 * k]; x[3 * id + 1] += wi * g[3 * k + 1]; x[3 * id + 2] += wi * g[3 * k + 2];
      }
    }
  }

  private solveGrab(alpha: number) {
    const { x, w, grabIdx, grabWt, grabOff, grabTarget } = this;
    for (let k = 0; k < grabIdx.length; k++) {
      const id = grabIdx[k];
      const wi = w[id];
      const s = wi / (wi + alpha / grabWt[k]);
      const tx = grabTarget[0] + grabOff[3 * k], ty = grabTarget[1] + grabOff[3 * k + 1], tz = grabTarget[2] + grabOff[3 * k + 2];
      x[3 * id] += (tx - x[3 * id]) * s;
      x[3 * id + 1] += (ty - x[3 * id + 1]) * s;
      x[3 * id + 2] += (tz - x[3 * id + 2]) * s;
    }
  }

  private solveFloor() {
    const { x, xp, n } = this;
    for (let i = 0; i < n; i++) {
      const y = x[3 * i + 1];
      if (y >= 0) continue;
      const pen = -y;
      x[3 * i + 1] = 0;
      const dx = x[3 * i] - xp[3 * i], dz = x[3 * i + 2] - xp[3 * i + 2];
      const dl = Math.sqrt(dx * dx + dz * dz);
      if (dl < this.muS * pen) { x[3 * i] = xp[3 * i]; x[3 * i + 2] = xp[3 * i + 2]; }
      else if (dl > 0) {
        const k = Math.min((this.muK * pen) / dl, 1);
        x[3 * i] -= dx * k; x[3 * i + 2] -= dz * k;
      }
    }
  }

  private dampEdges() {
    const { x, v, w, edges } = this;
    const kd = this.edgeDamping;
    for (let e = 0; e < this.ne; e++) {
      const i = edges[2 * e], j = edges[2 * e + 1];
      let nx = x[3 * j] - x[3 * i], ny = x[3 * j + 1] - x[3 * i + 1], nz = x[3 * j + 2] - x[3 * i + 2];
      const l = Math.sqrt(nx * nx + ny * ny + nz * nz);
      if (l < 1e-9) continue;
      nx /= l; ny /= l; nz /= l;
      const dv = (v[3 * j] - v[3 * i]) * nx + (v[3 * j + 1] - v[3 * i + 1]) * ny + (v[3 * j + 2] - v[3 * i + 2]) * nz;
      const wi = w[i], wj = w[j], ws = wi + wj;
      const imp = (kd * dv) / ws;
      v[3 * i] += nx * imp * wi; v[3 * i + 1] += ny * imp * wi; v[3 * i + 2] += nz * imp * wi;
      v[3 * j] -= nx * imp * wj; v[3 * j + 1] -= ny * imp * wj; v[3 * j + 2] -= nz * imp * wj;
    }
  }

  /** Settling: bleed off residual jitter once motion is small; NaN safety. */
  private postStep() {
    const { v, n } = this;
    let sum = 0, ok = true;
    for (let i = 0; i < n; i++) {
      const s = v[3 * i] ** 2 + v[3 * i + 1] ** 2 + v[3 * i + 2] ** 2;
      if (!Number.isFinite(s)) { ok = false; break; }
      sum += s;
    }
    for (let i = 0; i < 3 * n && ok; i += 7) if (!Number.isFinite(this.x[i])) ok = false;
    if (!ok) { this.resets++; this.reset(0.12); return; }
    const rms = Math.sqrt(sum / n);
    this.lastSpeed = rms;
    if (this.grabActive) { this.settle = 0; return; }
    // smooth settle factor (0 while moving, ramps to 1 when nearly still)
    const target = rms < 0.06 ? 1 : rms > 0.22 ? 0 : 1 - (rms - 0.06) / 0.16;
    this.settle += (target - this.settle) * 0.08;
    const k = 1 - 0.12 * this.settle * this.settle;
    if (k < 1) for (let i = 0; i < 3 * n; i++) v[i] *= k;
  }
}

function tetVolume(p: ArrayLike<number>, a: number, b: number, c: number, d: number) {
  const ax = p[3 * b] - p[3 * a], ay = p[3 * b + 1] - p[3 * a + 1], az = p[3 * b + 2] - p[3 * a + 2];
  const bx = p[3 * c] - p[3 * a], by = p[3 * c + 1] - p[3 * a + 1], bz = p[3 * c + 2] - p[3 * a + 2];
  const cx = p[3 * d] - p[3 * a], cy = p[3 * d + 1] - p[3 * a + 1], cz = p[3 * d + 2] - p[3 * a + 2];
  return (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
}

// g[o..o+3] = (x[j]-x[i]) x (x[k]-x[i]) / 6
function grad(x: Float64Array, i: number, j: number, k: number, g: Float64Array, o: number) {
  const ax = x[3 * j] - x[3 * i], ay = x[3 * j + 1] - x[3 * i + 1], az = x[3 * j + 2] - x[3 * i + 2];
  const bx = x[3 * k] - x[3 * i], by = x[3 * k + 1] - x[3 * i + 1], bz = x[3 * k + 2] - x[3 * i + 2];
  g[o] = (ay * bz - az * by) / 6; g[o + 1] = (az * bx - ax * bz) / 6; g[o + 2] = (ax * by - ay * bx) / 6;
}
