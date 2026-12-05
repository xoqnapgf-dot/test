import * as THREE from 'three';
import { boxGeo, dummy } from './voxel';

/* ============================================================
   Pooled voxel particles: splash, smoke, spray, bubbles, embers.
   One InstancedMesh, Euler integration, gravity + drag + wobble.
   Cannonballs: separate small pool with ballistic flight.
   ============================================================ */

interface Particle {
  alive: boolean;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number; maxLife: number;
  gravity: number; drag: number;
  size: number; grow: number;
  wobble: number; wobPhase: number;
  ceiling: number; // rising particles vanish above this Y (bubbles at the waterline)
  r: number; g: number; b: number;
}

const tmpC = new THREE.Color();

export class ParticleSystem {
  mesh: THREE.InstancedMesh;
  parts: Particle[] = [];
  cursor = 0;
  waterKillY: number | null = null;
  onWaterHit: ((x: number, y: number, z: number) => void) | null = null;

  constructor(capacity = 1100, voxelSize = 0.11) {
    const geo = boxGeo(voxelSize, 0.02);
    const mat = new THREE.MeshStandardMaterial({ roughness: 0.9, metalness: 0 });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = false;
    this.mesh.receiveShadow = false;
    this.mesh.frustumCulled = false;
    for (let i = 0; i < capacity; i++) {
      this.parts.push({
        alive: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0,
        life: 0, maxLife: 1, gravity: 9, drag: 0, size: 1, grow: 0,
        wobble: 0, wobPhase: 0, ceiling: Infinity, r: 1, g: 1, b: 1,
      });
      dummy.position.set(0, -999, 0);
      dummy.scale.setScalar(0.0001);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, tmpC.setRGB(1, 1, 1));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }

  spawn(o: {
    x: number; y: number; z: number;
    vx?: number; vy?: number; vz?: number;
    spread?: number;
    life?: number; gravity?: number; drag?: number;
    size?: number; grow?: number;
    wobble?: number;
    ceiling?: number;
    color: number | THREE.Color;
    colorJitter?: number;
  }) {
    const p = this.parts[this.cursor];
    this.cursor = (this.cursor + 1) % this.parts.length;
    const sp = o.spread ?? 0;
    p.alive = true;
    p.x = o.x; p.y = o.y; p.z = o.z;
    p.vx = (o.vx ?? 0) + (Math.random() - 0.5) * sp;
    p.vy = (o.vy ?? 0) + (Math.random() - 0.5) * sp;
    p.vz = (o.vz ?? 0) + (Math.random() - 0.5) * sp;
    p.maxLife = o.life ?? 1;
    p.life = p.maxLife;
    p.gravity = o.gravity ?? 9;
    p.drag = o.drag ?? 0;
    p.size = o.size ?? 1;
    p.grow = o.grow ?? 0;
    p.wobble = o.wobble ?? 0;
    p.ceiling = o.ceiling ?? Infinity;
    p.wobPhase = Math.random() * Math.PI * 2;
    tmpC.set(o.color as number);
    const j = o.colorJitter ?? 0;
    if (j > 0) {
      tmpC.offsetHSL((Math.random() - 0.5) * 0.02, 0, (Math.random() - 0.5) * j);
    }
    p.r = tmpC.r; p.g = tmpC.g; p.b = tmpC.b;
  }

  burst(x: number, y: number, z: number, n: number, o: Omit<Parameters<ParticleSystem['spawn']>[0], 'x' | 'y' | 'z'>) {
    for (let i = 0; i < n; i++) this.spawn({ x, y, z, ...o });
  }

  update(dt: number, t: number) {
    const killY = this.waterKillY;
    for (let i = 0; i < this.parts.length; i++) {
      const p = this.parts[i];
      if (!p.alive) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.alive = false;
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      // drag
      if (p.drag > 0) {
        const d = Math.max(0, 1 - p.drag * dt);
        p.vx *= d; p.vy *= d; p.vz *= d;
      }
      p.vy -= p.gravity * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      // rising particles (bubbles) pop at the ceiling
      if (p.vy > 0 && p.y > p.ceiling) {
        p.alive = false;
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0.0001);
        dummy.rotation.set(0, 0, 0);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      // water hit
      if (killY !== null && p.gravity > 0 && p.y < killY) {
        if (this.onWaterHit) this.onWaterHit(p.x, killY, p.z);
        p.alive = false;
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      const f = p.life / p.maxLife; // 1 → 0
      const s = Math.max(0.001, p.size * (1 + p.grow * (1 - f)) * (f < 0.25 ? f / 0.25 : 1));
      const wob = p.wobble > 0 ? Math.sin(t * 6 + p.wobPhase) * p.wobble : 0;
      dummy.position.set(p.x + wob, p.y, p.z + wob * 0.6);
      dummy.scale.setScalar(s);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, tmpC.setRGB(p.r, p.g, p.b));
    }
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

/* ---------------- Cannonballs ---------------- */

interface Ball {
  alive: boolean;
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  life: number;
}

export class CannonballPool {
  mesh: THREE.InstancedMesh;
  balls: Ball[] = [];
  gravity = 7.5;
  onSplash: ((x: number, y: number, z: number) => void) | null = null;
  waveHeightAt: ((x: number, z: number) => number) | null = null;
  boundsCheck: ((x: number, y: number, z: number) => boolean) | null = null;

  constructor(capacity = 24) {
    const geo = new THREE.SphereGeometry(0.14, 10, 8);
    const mat = new THREE.MeshStandardMaterial({ color: 0x1b1d22, roughness: 0.45, metalness: 0.75 });
    this.mesh = new THREE.InstancedMesh(geo, mat, capacity);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    for (let i = 0; i < capacity; i++) {
      this.balls.push({ alive: false, x: 0, y: -999, z: 0, vx: 0, vy: 0, vz: 0, life: 0 });
      dummy.position.set(0, -999, 0);
      dummy.scale.setScalar(0.0001);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }

  get activeCount() {
    let n = 0;
    for (const b of this.balls) if (b.alive) n++;
    return n;
  }

  fire(x: number, y: number, z: number, vx: number, vy: number, vz: number) {
    let b = this.balls.find((k) => !k.alive);
    if (!b) b = this.balls[0];
    b.alive = true;
    b.x = x; b.y = y; b.z = z;
    b.vx = vx; b.vy = vy; b.vz = vz;
    b.life = 6;
  }

  update(dt: number) {
    for (let i = 0; i < this.balls.length; i++) {
      const b = this.balls[i];
      if (!b.alive) continue;
      b.life -= dt;
      b.vy -= this.gravity * dt;
      // light air drag
      const d = Math.max(0, 1 - 0.12 * dt);
      b.vx *= d; b.vy *= d; b.vz *= d;
      b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
      const wy = this.waveHeightAt ? this.waveHeightAt(b.x, b.z) : -999;
      const out = this.boundsCheck ? !this.boundsCheck(b.x, b.y, b.z) : false;
      if (b.life <= 0 || b.y < wy || out) {
        b.alive = false;
        if (b.y < wy + 0.4 && this.onSplash) this.onSplash(b.x, wy, b.z);
        dummy.position.set(0, -999, 0);
        dummy.scale.setScalar(0.0001);
        dummy.updateMatrix();
        this.mesh.setMatrixAt(i, dummy.matrix);
        continue;
      }
      dummy.position.set(b.x, b.y, b.z);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}
