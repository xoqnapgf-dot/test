import * as THREE from "three";
import { easeInOutCubic, clamp } from "./math";
import type { HeightFn } from "./terrain";

export type CamMode = "cruise" | "manual" | "fly" | "return";

export interface Shot {
  name: string;
  pos: THREE.Vector3;
  tgt: THREE.Vector3;
}

/** 4 个固定机位（高度为「离地高度」，构建时换算成世界坐标） */
export function makeShots(h: HeightFn, base: number): Shot[] {
  const S = (name: string, x: number, above: number, z: number, tx: number, ty: number, tz: number): Shot => ({
    name,
    pos: new THREE.Vector3(x, h(x, z) + above, z),
    tgt: new THREE.Vector3(tx, base + ty, tz),
  });
  return [
    S("开场 · 逆光", 7, 6.5, 66, 0.5, 13.5, 0),
    S("树冠之下", -8.5, 3.2, 13, 1.5, 19, -5),
    S("盆地全景", -78, 46, 96, 0, 3, -25),
    S("晶簇侧光", 41, 3.4, -21, 2, 10, -1),
  ];
}

export class CameraRig {
  camera: THREE.PerspectiveCamera;
  mode: CamMode = "cruise";
  private h: HeightFn;
  private curve: THREE.CatmullRomCurve3;
  private tcurve: THREE.CatmullRomCurve3;
  private u = 0;
  private loop = 180;
  private pos = new THREE.Vector3();
  private tgt = new THREE.Vector3();
  // 手动
  private mTarget = new THREE.Vector3();
  private theta = 0;
  private phi = 0.2;
  private radius = 60;
  private radiusGoal = 60;
  private vTheta = 0;
  private vPhi = 0;
  lastInput = -100;
  // 过渡
  private fromPos = new THREE.Vector3();
  private fromTgt = new THREE.Vector3();
  private toPos = new THREE.Vector3();
  private toTgt = new THREE.Vector3();
  private blendT = 0;
  private blendDur = 1;
  // 冲击
  private kick = 0;
  private shake = 0;
  private treeTop: number;
  onMode?: (m: CamMode) => void;

  constructor(camera: THREE.PerspectiveCamera, h: HeightFn, base: number, treeTop: number, shots: Shot[]) {
    this.camera = camera;
    this.h = h;
    this.treeTop = treeTop;
    const P = (x: number, above: number, z: number) => new THREE.Vector3(x, h(x, z) + above, z);
    const T = (x: number, y: number, z: number) => new THREE.Vector3(x, base + y, z);
    // 巡航航线：从开场机位出发，绕盆地一周，高低起伏、远近交替
    const pts = [
      shots[0].pos.clone(),
      P(38, 11, 52),
      P(56, 6, 8),
      P(36, 4, -24),
      P(-6, 20, -44),
      P(-50, 30, -6),
      P(-62, 14, 40),
      P(-26, 8, 62),
    ];
    const tps = [
      shots[0].tgt.clone(),
      T(0, 14, 0),
      T(-2, 12, -2),
      T(0, 11, 0),
      T(0, 15, 4),
      T(4, 9, 0),
      T(0, 13, -6),
      T(0, 14, -2),
    ];
    this.curve = new THREE.CatmullRomCurve3(pts, true, "centripetal");
    this.tcurve = new THREE.CatmullRomCurve3(tps, true, "centripetal");
    this.curve.arcLengthDivisions = 600;
    this.tcurve.arcLengthDivisions = 600;
    this.cruisePose(0, 0, this.pos, this.tgt);
  }

  private setMode(m: CamMode) {
    if (this.mode !== m) {
      this.mode = m;
      this.onMode?.(m);
    }
  }

  private cruisePose(u: number, t: number, outP: THREE.Vector3, outT: THREE.Vector3) {
    this.curve.getPointAt(((u % 1) + 1) % 1, outP);
    this.tcurve.getPointAt(((u % 1) + 1) % 1, outT);
    // 手持呼吸感
    outP.x += Math.sin(t * 0.37) * 0.22;
    outP.y += Math.sin(t * 0.29 + 1.0) * 0.16;
    outP.z += Math.cos(t * 0.31) * 0.22;
    outT.x += Math.sin(t * 0.21 + 2.0) * 0.15;
    outT.y += Math.sin(t * 0.17) * 0.12;
  }

  private syncSpherical() {
    this.mTarget.copy(this.tgt);
    const d = this.pos.clone().sub(this.mTarget);
    this.radius = this.radiusGoal = Math.max(d.length(), 4);
    this.phi = Math.asin(clamp(d.y / this.radius, -1, 1));
    this.theta = Math.atan2(d.x, d.z);
  }

  // —— 输入 ——
  beginDrag(t: number) {
    this.lastInput = t;
    if (this.mode !== "manual") {
      this.syncSpherical();
      this.vTheta = this.vPhi = 0;
      this.setMode("manual");
    }
  }
  drag(dx: number, dy: number, t: number) {
    this.lastInput = t;
    this.vTheta += -dx * 0.0042;
    this.vPhi += dy * 0.0032;
  }
  zoom(delta: number, t: number) {
    this.beginDrag(t);
    this.radiusGoal = clamp(this.radiusGoal * Math.exp(delta * 0.0011), 6, 230);
  }
  flyTo(shot: Shot, t: number) {
    this.lastInput = t + 14; // 机位停留更久才回巡航
    this.fromPos.copy(this.pos);
    this.fromTgt.copy(this.tgt);
    this.toPos.copy(shot.pos);
    this.toTgt.copy(shot.tgt);
    this.blendT = 0;
    this.blendDur = 3.6;
    this.setMode("fly");
  }
  resumeCruise() {
    this.startReturn();
  }
  impulse(kick: number, shake: number) {
    this.kick = Math.max(this.kick, kick);
    this.shake = Math.max(this.shake, shake);
  }

  private startReturn() {
    // 找航线上离当前位置最近的点，从那里汇入
    let best = 0, bd = Infinity;
    const p = new THREE.Vector3();
    for (let i = 0; i < 240; i++) {
      this.curve.getPointAt(i / 240, p);
      const d = p.distanceToSquared(this.pos);
      if (d < bd) { bd = d; best = i / 240; }
    }
    this.u = best;
    this.fromPos.copy(this.pos);
    this.fromTgt.copy(this.tgt);
    this.blendT = 0;
    this.blendDur = 5;
    this.setMode("return");
  }

  update(dt: number, t: number) {
    const cp = new THREE.Vector3(), ct = new THREE.Vector3();
    this.u += dt / this.loop;

    if (this.mode === "cruise") {
      this.cruisePose(this.u, t, this.pos, this.tgt);
    } else if (this.mode === "return") {
      this.blendT += dt;
      const e = easeInOutCubic(clamp(this.blendT / this.blendDur, 0, 1));
      this.cruisePose(this.u, t, cp, ct);
      this.pos.lerpVectors(this.fromPos, cp, e);
      this.tgt.lerpVectors(this.fromTgt, ct, e);
      if (this.blendT >= this.blendDur) this.setMode("cruise");
    } else if (this.mode === "fly") {
      this.blendT += dt;
      const k = clamp(this.blendT / this.blendDur, 0, 1);
      const e = easeInOutCubic(k);
      this.pos.lerpVectors(this.fromPos, this.toPos, e);
      this.pos.y += Math.sin(Math.PI * e) * this.fromPos.distanceTo(this.toPos) * 0.12; // 摇臂式弧线
      this.tgt.lerpVectors(this.fromTgt, this.toTgt, e);
      if (k >= 1) {
        this.syncSpherical();
        this.vTheta = this.vPhi = 0;
        this.setMode("manual");
      }
    } else {
      // 手动：惯性阻尼
      const damp = Math.exp(-dt * 5.5);
      this.theta += this.vTheta;
      this.phi = clamp(this.phi + this.vPhi, -0.08, 1.35);
      this.vTheta *= damp;
      this.vPhi *= damp;
      this.radius += (this.radiusGoal - this.radius) * Math.min(dt * 5, 1);
      const cph = Math.cos(this.phi);
      this.pos.set(
        this.mTarget.x + this.radius * cph * Math.sin(this.theta),
        this.mTarget.y + this.radius * Math.sin(this.phi),
        this.mTarget.z + this.radius * cph * Math.cos(this.theta)
      );
      this.tgt.copy(this.mTarget);
      // 微弱漂移，避免死帧
      this.pos.y += Math.sin(t * 0.4) * 0.05;
      if (t - this.lastInput > 9) this.startReturn();
    }

    // 地面与树干避让
    const minY = this.h(this.pos.x, this.pos.z) + 2.2;
    if (this.pos.y < minY) this.pos.y = minY;
    const hr = Math.hypot(this.pos.x, this.pos.z);
    if (hr < 3.2 && this.pos.y < this.treeTop) {
      const s = 3.2 / Math.max(hr, 0.001);
      this.pos.x *= s;
      this.pos.z *= s;
    }

    // 冲击：沿视线反向后拉 + 衰减抖动
    const out = this.pos.clone();
    if (this.kick > 0.0005) {
      const back = out.clone().sub(this.tgt).normalize();
      out.addScaledVector(back, this.kick * out.distanceTo(this.tgt) * 0.12);
      this.kick *= Math.exp(-dt * 0.6);
    }
    if (this.shake > 0.0005) {
      out.x += (Math.sin(t * 37.0) + Math.sin(t * 23.0)) * this.shake * 0.25;
      out.y += Math.sin(t * 41.0) * this.shake * 0.25;
      this.shake *= Math.exp(-dt * 2.5);
    }
    this.camera.position.copy(out);
    this.camera.lookAt(this.tgt);
  }
}
