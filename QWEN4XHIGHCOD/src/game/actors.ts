import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { VoxelWorld, moveBody, type Body } from './world';
import { makeFlashTexture } from './fx';

// =============== Blocky hostile troopers — procedural, shared geometry ===============
const FATIGUE = 0x47503f, VEST = 0x2c322a, ACCENT = 0xd8452f, VISOR = 0xff6a48, BOOT = 0x24281f, GUN = 0x20262a;

function cbox(w: number, h: number, d: number, color: number, x: number, y: number, z: number) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(x, y, z);
  const c = new THREE.Color(color);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

interface BotGeoms { head: THREE.BufferGeometry; torso: THREE.BufferGeometry; armL: THREE.BufferGeometry; armR: THREE.BufferGeometry; legL: THREE.BufferGeometry; legR: THREE.BufferGeometry; flashTex: THREE.CanvasTexture; }
let shared: BotGeoms | null = null;

function getGeoms(): BotGeoms {
  if (shared) return shared;
  // pivots: arms/legs hang from their top; head centered; torso centered
  const head = mergeGeometries([
    cbox(0.42, 0.42, 0.42, FATIGUE, 0, 0, 0),
    cbox(0.46, 0.1, 0.46, VEST, 0, 0.19, 0), // helmet rim
    cbox(0.3, 0.1, 0.035, VISOR, 0, 0.01, 0.215),
    cbox(0.1, 0.06, 0.06, ACCENT, 0.18, 0.26, 0), // antenna nub
  ])!;
  const torso = mergeGeometries([
    cbox(0.46, 0.58, 0.26, FATIGUE, 0, 0, 0),
    cbox(0.5, 0.34, 0.3, VEST, 0, 0.05, 0),
    cbox(0.5, 0.08, 0.31, ACCENT, 0, 0.19, 0), // chest stripe
    cbox(0.14, 0.14, 0.06, BOOT, -0.12, -0.06, 0.16), // pouches
    cbox(0.14, 0.14, 0.06, BOOT, 0.12, -0.06, 0.16),
  ])!;
  const armBase = (side: 1 | -1, withGun: boolean) => {
    const list = [
      cbox(0.15, 0.2, 0.19, ACCENT, 0, -0.06, 0), // shoulder pad
      cbox(0.13, 0.52, 0.16, FATIGUE, 0, -0.28, 0),
      cbox(0.14, 0.1, 0.17, BOOT, 0, -0.5, 0), // glove
    ];
    if (withGun) {
      list.push(cbox(0.08, 0.1, 0.56, GUN, 0, -0.52, 0.2));
      list.push(cbox(0.06, 0.16, 0.08, GUN, 0, -0.62, 0.12));
      list.push(cbox(0.05, 0.05, 0.14, ACCENT, 0, -0.5, 0.42));
    }
    void side;
    return mergeGeometries(list)!;
  };
  const legBase = () => mergeGeometries([
    cbox(0.17, 0.44, 0.2, FATIGUE, 0, -0.22, 0),
    cbox(0.18, 0.12, 0.21, ACCENT, 0, -0.42, 0), // knee pad
    cbox(0.18, 0.12, 0.24, BOOT, 0, -0.6, 0.015),
  ])!;
  shared = {
    head, torso, armL: armBase(-1, false), armR: armBase(1, true),
    legL: legBase(), legR: legBase(), flashTex: makeFlashTexture(),
  };
  return shared;
}

export interface BotContext {
  world: VoxelWorld;
  playerFeet: THREE.Vector3;
  playerEye: THREE.Vector3;
  playerSpeed: number;
  playerAlive: boolean;
  time: number;
  diffAcc: number;
  bots: Bot[];
  onShoot: (bot: Bot, hit: boolean) => void;
}

let botId = 0;
const tmpV = new THREE.Vector3();

export class Bot implements Body {
  id: number;
  name: string;
  pos: THREE.Vector3;
  vel = new THREE.Vector3();
  hx = 0.34; h = 1.68;
  onGround = false; stepSmooth = 0; wantStep = true;
  hp: number; maxHp: number;
  group = new THREE.Group();
  mat: THREE.MeshBasicMaterial;
  private head: THREE.Mesh; private torso: THREE.Mesh;
  private armL: THREE.Mesh; private armR: THREE.Mesh;
  private legL: THREE.Mesh; private legR: THREE.Mesh;
  private flashMesh: THREE.Mesh;
  private flashMat: THREE.MeshBasicMaterial;
  yaw = 0;
  state: 'advance' | 'combat' = 'advance';
  spawnT = 0.38;
  flash = 0;
  showHpT = 0;
  speed: number;
  private thinkT = Math.random() * 0.15;
  private hasLos = false;
  private losLostT = 0;
  private strafeDir = Math.random() > 0.5 ? 1 : -1;
  private strafeT = 1 + Math.random() * 1.5;
  private aimT = 0;
  private burstLeft = 0;
  private burstT = 0;
  private coolT = 0.6 + Math.random();
  private walkT = Math.random() * 6;
  private stuckT = 0;
  private lastPos = new THREE.Vector3();
  private turnBias = 0;
  private turnBiasT = 0;
  private flashT = 0;
  private aimBlend = 0;

  constructor(spawn: THREE.Vector3, hp: number, speed: number) {
    this.id = ++botId;
    this.name = `EMBER-${String(this.id).padStart(2, '0')}`;
    this.pos = spawn.clone();
    this.lastPos.copy(spawn);
    this.hp = this.maxHp = hp;
    this.speed = speed;
    const g = getGeoms();
    this.mat = new THREE.MeshBasicMaterial({ vertexColors: true });
    this.head = new THREE.Mesh(g.head, this.mat);
    this.torso = new THREE.Mesh(g.torso, this.mat);
    this.armL = new THREE.Mesh(g.armL, this.mat);
    this.armR = new THREE.Mesh(g.armR, this.mat);
    this.legL = new THREE.Mesh(g.legL, this.mat);
    this.legR = new THREE.Mesh(g.legR, this.mat);
    this.head.position.y = 1.46;
    this.torso.position.y = 0.95;
    this.armL.position.set(-0.315, 1.2, 0);
    this.armR.position.set(0.315, 1.2, 0);
    this.legL.position.set(-0.12, 0.67, 0);
    this.legR.position.set(0.12, 0.67, 0);
    this.flashMat = new THREE.MeshBasicMaterial({
      map: g.flashTex, color: 0xffb066, transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, side: THREE.DoubleSide, fog: false,
    });
    this.flashMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), this.flashMat);
    this.flashMesh.position.set(0, -0.52, 0.52);
    this.flashMesh.visible = false;
    this.armR.add(this.flashMesh);
    this.group.add(this.head, this.torso, this.armL, this.armR, this.legL, this.legR);
    this.group.scale.setScalar(0.01);
    this.yaw = Math.random() * Math.PI * 2;
  }

  get alive() { return this.hp > 0; }

  damage(amount: number): boolean {
    this.hp -= amount;
    this.flash = 1;
    this.showHpT = 2.6;
    return this.hp <= 0;
  }

  eye(out: THREE.Vector3) { return out.set(this.pos.x, this.pos.y + 1.46, this.pos.z); }
  muzzle(out: THREE.Vector3) {
    const fx = Math.sin(this.yaw), fz = Math.cos(this.yaw);
    return out.set(this.pos.x + fx * 0.6, this.pos.y + 1.25, this.pos.z + fz * 0.6);
  }

  update(dt: number, ctx: BotContext) {
    if (this.spawnT > 0) {
      this.spawnT -= dt;
      const t = 1 - Math.max(0, this.spawnT) / 0.38;
      this.group.scale.setScalar(Math.max(0.01, t));
      this.group.position.copy(this.pos);
      return;
    }
    const toPlayer = tmpV.set(ctx.playerFeet.x - this.pos.x, 0, ctx.playerFeet.z - this.pos.z);
    const dist = toPlayer.length();
    if (dist > 0.01) toPlayer.multiplyScalar(1 / dist);

    // --- think (throttled) ---
    this.thinkT -= dt;
    if (this.thinkT <= 0) {
      this.thinkT = 0.14 + Math.random() * 0.05;
      const eye = this.eye(new THREE.Vector3());
      this.hasLos = ctx.playerAlive && dist < 34 && ctx.world.hasLOS(eye, ctx.playerEye);
      if (this.hasLos) { this.losLostT = 0; if (dist < 27) this.state = 'combat'; }
      else {
        this.losLostT += 0.16;
        if (this.losLostT > 1.1) this.state = 'advance';
      }
      // stuck detection
      const moved = this.pos.distanceTo(this.lastPos);
      if (moved < 0.3 && this.vel.lengthSq() < 4) {
        this.stuckT += 0.16;
        if (this.stuckT > 0.8) {
          this.stuckT = 0;
          if (this.onGround) this.vel.y = 7.7;
          this.strafeDir *= -1;
          this.turnBias = (Math.random() > 0.5 ? 1 : -1) * 1.35;
          this.turnBiasT = 0.75;
        }
      } else this.stuckT = 0;
      this.lastPos.copy(this.pos);
    }

    // --- movement ---
    let mx = 0, mz = 0;
    const combat = this.state === 'combat' && ctx.playerAlive;
    if (ctx.playerAlive) {
      if (combat) {
        this.strafeT -= dt;
        if (this.strafeT <= 0) { this.strafeT = 0.9 + Math.random() * 1.6; this.strafeDir *= -1; }
        const band = dist > 17 ? 0.85 : dist < 8 ? -0.75 : 0;
        mx = toPlayer.x * band + -toPlayer.z * this.strafeDir * 0.75;
        mz = toPlayer.z * band + toPlayer.x * this.strafeDir * 0.75;
      } else {
        mx = toPlayer.x; mz = toPlayer.z;
        // gentle weave so squads don't queue in straight lines
        const weave = Math.sin(ctx.time * 0.9 + this.id * 1.7) * 0.35;
        mx += -toPlayer.z * weave; mz += toPlayer.x * weave;
      }
      if (this.turnBiasT > 0) {
        this.turnBiasT -= dt;
        const c = Math.cos(this.turnBias), s = Math.sin(this.turnBias);
        const rx = mx * c - mz * s, rz = mx * s + mz * c;
        mx = rx; mz = rz;
      }
      // separation
      for (const other of ctx.bots) {
        if (other === this || !other.alive) continue;
        const dx = this.pos.x - other.pos.x, dz = this.pos.z - other.pos.z;
        const d2 = dx * dx + dz * dz;
        if (d2 < 2.6 && d2 > 0.0001) {
          const d = Math.sqrt(d2), push = (1.62 - d) * 0.8 / d;
          mx += dx * push; mz += dz * push;
        }
      }
    }
    const ml = Math.hypot(mx, mz);
    if (ml > 0.01) { mx /= ml; mz /= ml; }
    const spd = this.speed * (combat ? 0.82 : dist > 18 ? 1.3 : 1);
    this.vel.x += (mx * spd - this.vel.x) * Math.min(1, dt * 7);
    this.vel.z += (mz * spd - this.vel.z) * Math.min(1, dt * 7);
    const res = moveBody(ctx.world, this, dt);
    if (res.blocked && this.onGround && ml > 0.1 && Math.random() < 0.12) this.vel.y = 7.7;

    // --- shooting ---
    this.coolT -= dt;
    if (combat && this.hasLos && dist < 30) {
      if (this.burstLeft > 0) {
        this.burstT -= dt;
        if (this.burstT <= 0) {
          this.burstT = 0.13;
          this.burstLeft--;
          const acc = Math.max(0.05, Math.min(0.52,
            0.36 - dist * 0.007 - ctx.playerSpeed * 0.022)) * ctx.diffAcc;
          const hit = Math.random() < acc;
          this.flashT = 0.05;
          this.flashMesh.visible = true;
          this.flashMesh.rotation.z = Math.random() * Math.PI;
          ctx.onShoot(this, hit);
        }
      } else if (this.coolT <= 0) {
        this.aimT += dt;
        if (this.aimT > 0.42) {
          this.aimT = 0;
          this.burstLeft = 3;
          this.burstT = 0;
          this.coolT = (1.05 + Math.random() * 0.9) / Math.max(0.5, ctx.diffAcc);
        }
      }
    } else {
      this.aimT = Math.max(0, this.aimT - dt);
    }
    if (this.flashT > 0) { this.flashT -= dt; if (this.flashT <= 0) this.flashMesh.visible = false; }

    // --- animation ---
    const targetYaw = combat && dist > 0.5
      ? Math.atan2(toPlayer.x, toPlayer.z)
      : (ml > 0.1 ? Math.atan2(mx, mz) : this.yaw);
    let dy = targetYaw - this.yaw;
    while (dy > Math.PI) dy -= Math.PI * 2;
    while (dy < -Math.PI) dy += Math.PI * 2;
    this.yaw += dy * Math.min(1, dt * 8);
    const speed01 = Math.min(1, Math.hypot(this.vel.x, this.vel.z) / this.speed);
    this.walkT += dt * (4 + speed01 * 6);
    const swing = Math.sin(this.walkT) * 0.55 * speed01;
    this.legL.rotation.x = swing;
    this.legR.rotation.x = -swing;
    this.aimBlend += ((combat ? 1 : 0) - this.aimBlend) * Math.min(1, dt * 7);
    const aimPitch = combat ? Math.atan2(ctx.playerEye.y - (this.pos.y + 1.3), dist) : 0;
    this.armR.rotation.x = swing * 0.7 * (1 - this.aimBlend) + (-Math.PI / 2 - aimPitch) * this.aimBlend;
    this.armL.rotation.x = -swing * 0.7 * (1 - this.aimBlend) + (-Math.PI / 2 - aimPitch + 0.25) * this.aimBlend;
    this.armL.rotation.z = 0.35 * this.aimBlend;
    this.head.rotation.x = -aimPitch * 0.5 * this.aimBlend;
    this.torso.position.y = 0.95 + Math.abs(Math.cos(this.walkT)) * 0.03 * speed01;
    this.group.position.copy(this.pos);
    this.group.rotation.y = this.yaw;
    // hit flash decay
    if (this.flash > 0) {
      this.flash = Math.max(0, this.flash - dt * 6);
      const f = 1 + this.flash * 1.7;
      this.mat.color.setRGB(f, f, f);
    }
    if (this.showHpT > 0) this.showHpT -= dt;
  }

  dispose(scene: THREE.Scene) {
    scene.remove(this.group);
    this.mat.dispose();
    this.flashMat.dispose();
    this.flashMesh.geometry.dispose();
  }
}