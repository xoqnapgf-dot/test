import * as THREE from "three";
import { gradientMap } from "./models";
import { clamp, rand, TAU } from "./math";

const dummy = new THREE.Object3D();
const tmpColor = new THREE.Color();
const zeroMatrix = new THREE.Matrix4().makeScale(0, 0, 0);

interface P {
  active: boolean;
  x: number;
  y: number;
  z: number;
  vx: number;
  vy: number;
  vz: number;
  life: number;
  max: number;
  size: number;
  rot: number;
  rotV: number;
  rx: number;
  rz: number;
  color: THREE.Color;
  grav: number;
  drag: number;
  kind: number;
}

const mkP = (): P => ({ active: false, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, life: 0, max: 1, size: 1, rot: 0, rotV: 0, rx: 0, rz: 0, color: new THREE.Color(), grav: 0, drag: 0, kind: 0 });

/** Fixed-capacity instanced particle pool (one draw call, zero allocations during play). */
class Pool {
  mesh: THREE.InstancedMesh;
  items: P[];
  private cursor = 0;
  constructor(geo: THREE.BufferGeometry, mat: THREE.Material, public cap: number, scene: THREE.Scene, castShadow = false) {
    this.mesh = new THREE.InstancedMesh(geo, mat, cap);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = castShadow;
    this.items = Array.from({ length: cap }, mkP);
    for (let i = 0; i < cap; i++) {
      this.mesh.setMatrixAt(i, zeroMatrix);
      this.mesh.setColorAt(i, tmpColor.set("#ffffff"));
    }
    scene.add(this.mesh);
  }
  spawn(): P {
    // ring buffer – oldest particle gets recycled when full
    for (let n = 0; n < this.cap; n++) {
      const i = (this.cursor + n) % this.cap;
      if (!this.items[i].active) {
        this.cursor = (i + 1) % this.cap;
        return this.items[i];
      }
    }
    const p = this.items[this.cursor];
    this.cursor = (this.cursor + 1) % this.cap;
    return p;
  }
  clear() {
    for (let i = 0; i < this.cap; i++) {
      this.items[i].active = false;
      this.mesh.setMatrixAt(i, zeroMatrix);
    }
    this.mesh.instanceMatrix.needsUpdate = true;
  }
}

export class FX {
  private puffs: Pool;
  private flames: Pool;
  private sparks: Pool;
  private debris: Pool;
  private skids: THREE.InstancedMesh;
  private skidCursor = 0;
  private skidCap = 900;
  private rings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; t: number; max: number; size: number }[] = [];
  private flashes: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; t: number; max: number; size: number }[] = [];

  constructor(scene: THREE.Scene) {
    const puffMat = new THREE.MeshToonMaterial({ gradientMap });
    this.puffs = new Pool(new THREE.IcosahedronGeometry(1, 0), puffMat, 260, scene);
    const flameMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    this.flames = new Pool(new THREE.IcosahedronGeometry(1, 0), flameMat, 110, scene);
    const sparkMat = new THREE.MeshBasicMaterial({ color: "#ffffff" });
    this.sparks = new Pool(new THREE.BoxGeometry(1, 1, 1), sparkMat, 140, scene);
    const debrisMat = new THREE.MeshToonMaterial({ gradientMap });
    this.debris = new Pool(new THREE.BoxGeometry(1, 1, 1), debrisMat, 130, scene, true);

    const skidGeo = new THREE.PlaneGeometry(1, 1);
    skidGeo.rotateX(-Math.PI / 2);
    const skidMat = new THREE.MeshBasicMaterial({
      color: "#5a3020",
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    this.skids = new THREE.InstancedMesh(skidGeo, skidMat, this.skidCap);
    this.skids.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.skids.frustumCulled = false;
    this.skids.renderOrder = 1;
    for (let i = 0; i < this.skidCap; i++) this.skids.setMatrixAt(i, zeroMatrix);
    scene.add(this.skids);

    const ringGeo = new THREE.RingGeometry(0.82, 1, 40);
    ringGeo.rotateX(-Math.PI / 2);
    const flashGeo = new THREE.SphereGeometry(1, 14, 10);
    for (let i = 0; i < 8; i++) {
      const rm = new THREE.MeshBasicMaterial({ color: "#ffe2a0", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const r = new THREE.Mesh(ringGeo, rm);
      r.visible = false;
      r.renderOrder = 3;
      scene.add(r);
      this.rings.push({ mesh: r, mat: rm, t: 0, max: 1, size: 1 });
      const fm = new THREE.MeshBasicMaterial({ color: "#fff1c4", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
      const f = new THREE.Mesh(flashGeo, fm);
      f.visible = false;
      f.renderOrder = 4;
      scene.add(f);
      this.flashes.push({ mesh: f, mat: fm, t: 0, max: 1, size: 1 });
    }
  }

  // ---------------------------------------------------------------- emitters
  puff(x: number, y: number, z: number, color: THREE.ColorRepresentation, size: number, life: number, vx = 0, vy = 1, vz = 0) {
    const p = this.puffs.spawn();
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = vx + rand(-0.6, 0.6);
    p.vy = vy;
    p.vz = vz + rand(-0.6, 0.6);
    p.life = p.max = life * rand(0.8, 1.2);
    p.size = size * rand(0.8, 1.2);
    p.rot = rand(0, TAU);
    p.rotV = rand(-2, 2);
    p.color.set(color);
    p.drag = 2.2;
    p.grav = -0.4;
  }

  flame(x: number, y: number, z: number, size: number, power = 4) {
    const p = this.flames.spawn();
    const a = rand(0, TAU);
    const s = rand(0.2, 1) * power;
    p.active = true;
    p.x = x;
    p.y = y;
    p.z = z;
    p.vx = Math.cos(a) * s;
    p.vz = Math.sin(a) * s;
    p.vy = rand(2, 6);
    p.life = p.max = rand(0.35, 0.7);
    p.size = size * rand(0.7, 1.3);
    p.rot = rand(0, TAU);
    p.rotV = rand(-4, 4);
    p.drag = 3;
    p.grav = -3;
  }

  sparksAt(x: number, y: number, z: number, count: number, power = 10, nx = 0, nz = 0) {
    for (let i = 0; i < count; i++) {
      const p = this.sparks.spawn();
      const a = rand(0, TAU);
      const s = rand(0.3, 1) * power;
      p.active = true;
      p.x = x;
      p.y = y;
      p.z = z;
      p.vx = Math.cos(a) * s + nx * power * 0.6;
      p.vz = Math.sin(a) * s + nz * power * 0.6;
      p.vy = rand(1, 7);
      p.life = p.max = rand(0.18, 0.45);
      p.size = rand(0.6, 1);
      p.drag = 1.2;
      p.grav = 22;
      p.color.set(Math.random() < 0.5 ? "#fff3b0" : "#ffb23a");
    }
  }

  debrisAt(x: number, y: number, z: number, count: number, colors: readonly string[], power = 9, size = 0.35) {
    for (let i = 0; i < count; i++) {
      const p = this.debris.spawn();
      const a = rand(0, TAU);
      const s = rand(0.3, 1) * power;
      p.active = true;
      p.x = x + rand(-0.6, 0.6);
      p.y = y + rand(0, 0.6);
      p.z = z + rand(-0.6, 0.6);
      p.vx = Math.cos(a) * s;
      p.vz = Math.sin(a) * s;
      p.vy = rand(4, 12) * (power / 9);
      p.life = p.max = rand(2.2, 3.6);
      p.size = size * rand(0.6, 1.5);
      p.rot = rand(0, TAU);
      p.rotV = rand(-12, 12);
      p.rx = rand(0, TAU);
      p.rz = rand(0, TAU);
      p.grav = 26;
      p.drag = 0.4;
      p.color.set(colors[i % colors.length]);
      p.kind = Math.random() < 0.5 ? 0 : 1;
    }
  }

  ring(x: number, z: number, size: number, life = 0.45, color = "#ffe2a0") {
    const r = this.rings.find((q) => !q.mesh.visible) ?? this.rings[0];
    r.mesh.visible = true;
    r.mesh.position.set(x, 0.12, z);
    r.t = 0;
    r.max = life;
    r.size = size;
    r.mat.color.set(color);
  }

  flash(x: number, y: number, z: number, size: number) {
    const f = this.flashes.find((q) => !q.mesh.visible) ?? this.flashes[0];
    f.mesh.visible = true;
    f.mesh.position.set(x, y, z);
    f.t = 0;
    f.max = 0.28;
    f.size = size;
  }

  explosion(x: number, z: number, scale = 1, debrisColors: readonly string[] = ["#2a2a30", "#f4f6f8", "#1d2230", "#ff3b30", "#2f7dff"]) {
    this.flash(x, 1.4, z, 4.5 * scale);
    this.ring(x, z, 11 * scale, 0.5);
    for (let i = 0; i < 14 * scale; i++) this.flame(x + rand(-1, 1), 1 + rand(0, 1), z + rand(-1, 1), 0.9 * scale, 6 * scale);
    for (let i = 0; i < 12 * scale; i++) this.puff(x + rand(-1.5, 1.5), 1 + rand(0, 1.5), z + rand(-1.5, 1.5), i % 3 ? "#3d3236" : "#5b4a48", 1.4 * scale, 1.4, rand(-3, 3), rand(1.5, 4), rand(-3, 3));
    this.debrisAt(x, 1, z, Math.round(16 * scale), debrisColors, 11 * scale);
    this.sparksAt(x, 1.2, z, Math.round(22 * scale), 16 * scale);
  }

  skid(x1: number, z1: number, x2: number, z2: number, width: number) {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05 || len > 4) return;
    dummy.position.set((x1 + x2) / 2, 0.035, (z1 + z2) / 2);
    dummy.rotation.set(0, -Math.atan2(dz, dx), 0);
    dummy.scale.set(len + 0.05, 1, width);
    dummy.updateMatrix();
    this.skids.setMatrixAt(this.skidCursor, dummy.matrix);
    this.skidCursor = (this.skidCursor + 1) % this.skidCap;
    this.skids.instanceMatrix.needsUpdate = true;
  }

  clear() {
    this.puffs.clear();
    this.flames.clear();
    this.sparks.clear();
    this.debris.clear();
    for (let i = 0; i < this.skidCap; i++) this.skids.setMatrixAt(i, zeroMatrix);
    this.skids.instanceMatrix.needsUpdate = true;
    this.rings.forEach((r) => (r.mesh.visible = false));
    this.flashes.forEach((f) => (f.mesh.visible = false));
  }

  // ---------------------------------------------------------------- update
  update(dt: number) {
    // puffs: grow fast, shrink out (cartoon smoke, no transparency needed)
    this.step(this.puffs, dt, (p, t) => {
      const s = p.size * Math.sin(Math.PI * Math.pow(t, 0.55));
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot * 0.7, 0);
      dummy.scale.setScalar(Math.max(0.001, s));
    });
    this.step(this.flames, dt, (p, t) => {
      const s = p.size * (1 - t) * (0.6 + 0.4 * Math.sin(t * 20));
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rot, p.rot, 0);
      dummy.scale.setScalar(Math.max(0.001, s));
      tmpColor.setRGB(1, clamp(0.95 - t * 1.1, 0.15, 1), clamp(0.55 - t * 1.6, 0, 1));
      this.flames.mesh.setColorAt(this.curIndex, tmpColor);
    });
    this.flames.mesh.instanceColor && (this.flames.mesh.instanceColor.needsUpdate = true);
    this.step(this.sparks, dt, (p, t) => {
      const sp = Math.hypot(p.vx, p.vy, p.vz);
      dummy.position.set(p.x, p.y, p.z);
      dummy.lookAt(p.x + p.vx, p.y + p.vy, p.z + p.vz);
      dummy.scale.set(0.09 * (1 - t), 0.09 * (1 - t), Math.max(0.05, 0.12 + sp * 0.045));
    });
    this.step(this.debris, dt, (p, t) => {
      if (p.y < p.size * 0.5) {
        p.y = p.size * 0.5;
        if (p.vy < 0) p.vy *= -0.35;
        p.vx *= 0.82;
        p.vz *= 0.82;
        p.rotV *= 0.8;
      }
      const s = t > 0.8 ? (1 - t) / 0.2 : 1;
      dummy.position.set(p.x, p.y, p.z);
      dummy.rotation.set(p.rx + p.rot, p.rot, p.rz + p.rot * 0.5);
      dummy.scale.set(p.size * s, p.size * 0.55 * s, p.size * (p.kind ? 1.6 : 1) * s);
    });

    for (const r of this.rings) {
      if (!r.mesh.visible) continue;
      r.t += dt;
      const t = r.t / r.max;
      if (t >= 1) {
        r.mesh.visible = false;
        continue;
      }
      const e = 1 - Math.pow(1 - t, 3);
      r.mesh.scale.setScalar(0.5 + e * r.size);
      r.mat.opacity = (1 - t) * 0.9;
    }
    for (const f of this.flashes) {
      if (!f.mesh.visible) continue;
      f.t += dt;
      const t = f.t / f.max;
      if (t >= 1) {
        f.mesh.visible = false;
        continue;
      }
      f.mesh.scale.setScalar(f.size * (0.4 + 0.6 * Math.sqrt(t)));
      f.mat.opacity = (1 - t) * 0.95;
    }
  }

  private curIndex = 0;
  private step(pool: Pool, dt: number, write: (p: P, t: number) => void) {
    const mesh = pool.mesh;
    let colorDirty = false;
    for (let i = 0; i < pool.cap; i++) {
      const p = pool.items[i];
      if (!p.active) continue;
      p.life -= dt;
      if (p.life <= 0) {
        p.active = false;
        mesh.setMatrixAt(i, zeroMatrix);
        continue;
      }
      const k = Math.exp(-p.drag * dt);
      p.vx *= k;
      p.vz *= k;
      p.vy -= p.grav * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.z += p.vz * dt;
      p.rot += p.rotV * dt;
      this.curIndex = i;
      write(p, 1 - p.life / p.max);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      if (pool !== this.flames) {
        mesh.setColorAt(i, p.color);
        colorDirty = true;
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (colorDirty && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }
}
