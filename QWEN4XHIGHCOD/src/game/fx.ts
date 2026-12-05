import * as THREE from 'three';
import type { VoxelWorld } from './world';

// =============== Pooled, instanced FX — zero per-frame allocation ===============
const dummy = new THREE.Object3D();
const tmpC = new THREE.Color();

export class Particles {
  mesh: THREE.InstancedMesh;
  cap: number;
  n = 0;
  px: Float32Array; py: Float32Array; pz: Float32Array;
  vx: Float32Array; vy: Float32Array; vz: Float32Array;
  life: Float32Array; ttl: Float32Array; size: Float32Array;
  cr: Float32Array; cg: Float32Array; cb: Float32Array;
  grav: Float32Array;

  constructor(cap = 512) {
    this.cap = cap;
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(g, m, cap);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    this.px = new Float32Array(cap); this.py = new Float32Array(cap); this.pz = new Float32Array(cap);
    this.vx = new Float32Array(cap); this.vy = new Float32Array(cap); this.vz = new Float32Array(cap);
    this.life = new Float32Array(cap); this.ttl = new Float32Array(cap); this.size = new Float32Array(cap);
    this.cr = new Float32Array(cap); this.cg = new Float32Array(cap); this.cb = new Float32Array(cap);
    this.grav = new Float32Array(cap);
  }

  burst(x: number, y: number, z: number, color: number, count: number, opt?: { speed?: number; size?: number; ttl?: number; up?: number; gravity?: number }) {
    const speed = opt?.speed ?? 4, size = opt?.size ?? 0.09, ttl = opt?.ttl ?? 0.7, up = opt?.up ?? 2.4, gravity = opt?.gravity ?? 16;
    tmpC.set(color);
    for (let i = 0; i < count; i++) {
      if (this.n >= this.cap) return;
      const k = this.n++;
      this.px[k] = x + (Math.random() - 0.5) * 0.3;
      this.py[k] = y + (Math.random() - 0.5) * 0.3;
      this.pz[k] = z + (Math.random() - 0.5) * 0.3;
      const a = Math.random() * Math.PI * 2, r = Math.random() * speed;
      this.vx[k] = Math.cos(a) * r; this.vz[k] = Math.sin(a) * r;
      this.vy[k] = Math.random() * up + up * 0.3;
      this.ttl[k] = ttl * (0.6 + Math.random() * 0.6); this.life[k] = this.ttl[k];
      this.size[k] = size * (0.6 + Math.random() * 0.9);
      const v = 0.85 + Math.random() * 0.3;
      this.cr[k] = tmpC.r * v; this.cg[k] = tmpC.g * v; this.cb[k] = tmpC.b * v;
      this.grav[k] = gravity;
    }
  }

  update(dt: number, world: VoxelWorld) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        const last = --this.n;
        if (i !== last) {
          this.px[i] = this.px[last]; this.py[i] = this.py[last]; this.pz[i] = this.pz[last];
          this.vx[i] = this.vx[last]; this.vy[i] = this.vy[last]; this.vz[i] = this.vz[last];
          this.life[i] = this.life[last]; this.ttl[i] = this.ttl[last]; this.size[i] = this.size[last];
          this.cr[i] = this.cr[last]; this.cg[i] = this.cg[last]; this.cb[i] = this.cb[last];
          this.grav[i] = this.grav[last];
        }
        continue;
      }
      this.vy[i] -= this.grav[i] * dt;
      const nx = this.px[i] + this.vx[i] * dt, ny = this.py[i] + this.vy[i] * dt, nz = this.pz[i] + this.vz[i] * dt;
      if (world.solidAt(nx, ny, nz)) {
        this.vy[i] = Math.abs(this.vy[i]) * 0.3;
        this.vx[i] *= 0.55; this.vz[i] *= 0.55;
      } else { this.px[i] = nx; this.py[i] = ny; this.pz[i] = nz; }
      const t = this.life[i] / this.ttl[i];
      const s = this.size[i] * (0.35 + 0.65 * t);
      dummy.position.set(this.px[i], this.py[i], this.pz[i]);
      dummy.rotation.set(this.life[i] * 5 + i, this.life[i] * 4, 0);
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, tmpC.setRGB(this.cr[i], this.cg[i], this.cb[i]));
      i++;
    }
    this.mesh.count = this.n;
    if (this.n > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }

  clear() { this.n = 0; this.mesh.count = 0; }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

export class Tracers {
  mesh: THREE.InstancedMesh;
  cap = 48;
  n = 0;
  ax: Float32Array; ay: Float32Array; az: Float32Array;
  bx: Float32Array; by: Float32Array; bz: Float32Array;
  life: Float32Array; ttl: Float32Array; wid: Float32Array;
  cr: Float32Array; cg: Float32Array; cb: Float32Array;
  private dir = new THREE.Vector3();
  private quat = new THREE.Quaternion();
  private Z = new THREE.Vector3(0, 0, 1);

  constructor() {
    const g = new THREE.BoxGeometry(1, 1, 1);
    const m = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
    this.mesh = new THREE.InstancedMesh(g, m, this.cap);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    const f = () => new Float32Array(this.cap);
    this.ax = f(); this.ay = f(); this.az = f(); this.bx = f(); this.by = f(); this.bz = f();
    this.life = f(); this.ttl = f(); this.wid = f(); this.cr = f(); this.cg = f(); this.cb = f();
  }

  spawn(a: THREE.Vector3, b: THREE.Vector3, color: number, ttl = 0.07, width = 0.025) {
    if (this.n >= this.cap) return;
    const k = this.n++;
    this.ax[k] = a.x; this.ay[k] = a.y; this.az[k] = a.z;
    this.bx[k] = b.x; this.by[k] = b.y; this.bz[k] = b.z;
    this.ttl[k] = ttl; this.life[k] = ttl; this.wid[k] = width;
    tmpC.set(color);
    this.cr[k] = tmpC.r; this.cg[k] = tmpC.g; this.cb[k] = tmpC.b;
  }

  update(dt: number) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        const last = --this.n;
        if (i !== last) {
          this.ax[i] = this.ax[last]; this.ay[i] = this.ay[last]; this.az[i] = this.az[last];
          this.bx[i] = this.bx[last]; this.by[i] = this.by[last]; this.bz[i] = this.bz[last];
          this.life[i] = this.life[last]; this.ttl[i] = this.ttl[last]; this.wid[i] = this.wid[last];
          this.cr[i] = this.cr[last]; this.cg[i] = this.cg[last]; this.cb[i] = this.cb[last];
        }
        continue;
      }
      this.dir.set(this.bx[i] - this.ax[i], this.by[i] - this.ay[i], this.bz[i] - this.az[i]);
      const len = Math.max(0.01, this.dir.length());
      this.dir.multiplyScalar(1 / len);
      this.quat.setFromUnitVectors(this.Z, this.dir);
      const t = this.life[i] / this.ttl[i];
      dummy.position.set((this.ax[i] + this.bx[i]) / 2, (this.ay[i] + this.by[i]) / 2, (this.az[i] + this.bz[i]) / 2);
      dummy.quaternion.copy(this.quat);
      dummy.scale.set(this.wid[i], this.wid[i], len);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, tmpC.setRGB(this.cr[i] * t, this.cg[i] * t, this.cb[i] * t));
      i++;
    }
    this.mesh.count = this.n;
    if (this.n > 0) {
      this.mesh.instanceMatrix.needsUpdate = true;
      if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
    }
  }

  clear() { this.n = 0; this.mesh.count = 0; }
  dispose() { this.mesh.geometry.dispose(); (this.mesh.material as THREE.Material).dispose(); }
}

// Procedural muzzle-flash sprite texture (no external assets)
export function makeFlashTexture(): THREE.CanvasTexture {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 64;
  const ctx = cv.getContext('2d')!;
  const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  grad.addColorStop(0, 'rgba(255,255,240,1)');
  grad.addColorStop(0.25, 'rgba(255,200,90,0.9)');
  grad.addColorStop(0.6, 'rgba(255,120,30,0.35)');
  grad.addColorStop(1, 'rgba(255,80,10,0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 64, 64);
  ctx.strokeStyle = 'rgba(255,230,160,0.9)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(32 + Math.cos(a) * 6, 32 + Math.sin(a) * 6);
    ctx.lineTo(32 + Math.cos(a) * 28, 32 + Math.sin(a) * 28);
    ctx.stroke();
  }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}