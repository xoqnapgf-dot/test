import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, ease, rng } from './util';

export const CLAWD_ORANGE = 0xda7758;
export const CLAWD_EYE = 0x0e0b09;

type Part = 'body' | 'nubL' | 'nubR' | 'leg0' | 'leg1' | 'leg2' | 'leg3';

interface Voxel {
  part: Part;
  local: THREE.Vector3; // final position in character space (feet at y=0, facing +z)
  start: THREE.Vector3; // assembly start position
  arc: THREE.Vector3; // arc offset during flight
  delay: number;
  spin: number;
}

export interface ClawdPose {
  bodyY: number; // vertical offset of body + nubs
  bodyTilt: number; // rotation around z (lean)
  bodyPitch: number; // rotation around x (nod)
  bodyYaw: number;
  legSwing: number[]; // 4 angles around z at hip
  legPitch: number[]; // 4 angles around x at hip
  legStretch: number[]; // 4 scale y
  nubAngle: number; // arms raised (rotation around z, outward)
  nubLift: number;
  eyeOpen: number; // 1 open, 0 closed
  eyeHappy: number; // 0..1 squint upward
  lookX: number; // eye pupil shift
  lookY: number;
  squash: number; // 1 = none; <1 squash, >1 stretch
}

export const defaultPose = (): ClawdPose => ({
  bodyY: 0,
  bodyTilt: 0,
  bodyPitch: 0,
  bodyYaw: 0,
  legSwing: [0, 0, 0, 0],
  legPitch: [0, 0, 0, 0],
  legStretch: [1, 1, 1, 1],
  nubAngle: 0,
  nubLift: 0,
  eyeOpen: 1,
  eyeHappy: 0,
  lookX: 0,
  lookY: 0,
  squash: 1,
});

// Geometry constants (voxel units). Body 8 wide x 6 tall x 4 deep.
const BODY_W = 8;
const BODY_H = 6;
const BODY_D = 4;
const LEG_COLS = [0, 2, 5, 7];
const LEG_H = 2;
const HIP_Y = LEG_H; // legs hang from y=2
const NUB_ROWS = [4.5, 5.5];
const EYE_Y = 6.5;
const EYE_X = [-2.5, 2.5];

export class Clawd {
  group = new THREE.Group();
  mesh: THREE.InstancedMesh;
  eyes: THREE.Mesh[] = [];
  pupils: THREE.Mesh[] = [];
  voxels: Voxel[] = [];
  pose: ClawdPose = defaultPose();
  /** 0 = fully scattered, 1 = fully assembled. */
  assemble = 1;
  material: THREE.MeshPhysicalMaterial;
  private dummy = new THREE.Object3D();
  private partMat = new Map<Part, THREE.Matrix4>();
  private tmpV = new THREE.Vector3();
  private tmpQ = new THREE.Quaternion();
  private tmpS = new THREE.Vector3();
  private tmpM = new THREE.Matrix4();

  constructor(seed = 7) {
    const rand = rng(seed);
    // Build voxel list.
    const push = (part: Part, x: number, y: number, z: number) => {
      const local = new THREE.Vector3(x, y, z);
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);
      const r = 10 + rand() * 12;
      const start = new THREE.Vector3(
        Math.sin(phi) * Math.cos(theta) * r,
        Math.abs(Math.cos(phi)) * r * 0.8 + 2,
        Math.sin(phi) * Math.sin(theta) * r,
      );
      const arc = new THREE.Vector3((rand() - 0.5) * 6, 2 + rand() * 5, (rand() - 0.5) * 6);
      this.voxels.push({ part, local, start, arc, delay: rand() * 0.72, spin: rand() * Math.PI * 2 });
    };
    for (let x = 0; x < BODY_W; x++)
      for (let y = 0; y < BODY_H; y++)
        for (let z = 0; z < BODY_D; z++) {
          const px = x - BODY_W / 2 + 0.5;
          const py = HIP_Y + y + 0.5;
          const pz = z - BODY_D / 2 + 0.5;
          push('body', px, py, pz);
        }
    for (const ry of NUB_ROWS)
      for (let z = 0; z < 2; z++) {
        push('nubL', -BODY_W / 2 - 0.5, ry + HIP_Y - 2 + 0.5 - 0.5, z - 0.5);
        push('nubL', -BODY_W / 2 - 1.5, ry + HIP_Y - 2 + 0.5 - 0.5, z - 0.5);
        push('nubR', BODY_W / 2 + 0.5, ry + HIP_Y - 2 + 0.5 - 0.5, z - 0.5);
        push('nubR', BODY_W / 2 + 1.5, ry + HIP_Y - 2 + 0.5 - 0.5, z - 0.5);
      }
    LEG_COLS.forEach((c, i) => {
      for (let y = 0; y < LEG_H; y++)
        for (let z = 0; z < 2; z++) push(`leg${i}` as Part, c - BODY_W / 2 + 0.5, y + 0.5, z - 0.5);
    });

    const geo = new RoundedBoxGeometry(0.98, 0.98, 0.98, 2, 0.09);
    this.material = new THREE.MeshPhysicalMaterial({
      color: CLAWD_ORANGE,
      roughness: 0.55,
      metalness: 0.0,
      clearcoat: 0.25,
      clearcoatRoughness: 0.5,
      sheen: 0.3,
      sheenColor: new THREE.Color(0xffb08a),
    });
    this.mesh = new THREE.InstancedMesh(geo, this.material, this.voxels.length);
    this.mesh.castShadow = true;
    this.mesh.receiveShadow = true;
    this.mesh.frustumCulled = false;
    this.group.add(this.mesh);

    // Eyes: dark glossy slabs slightly proud of the face, plus a tiny highlight pupil.
    const eyeGeo = new RoundedBoxGeometry(1.0, 1.0, 0.3, 2, 0.08);
    const eyeMat = new THREE.MeshPhysicalMaterial({
      color: CLAWD_EYE,
      roughness: 0.18,
      metalness: 0.1,
      clearcoat: 1,
      clearcoatRoughness: 0.1,
    });
    const pupilGeo = new THREE.BoxGeometry(0.22, 0.22, 0.06);
    const pupilMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    for (let i = 0; i < 2; i++) {
      const e = new THREE.Mesh(eyeGeo, eyeMat);
      e.castShadow = false;
      const p = new THREE.Mesh(pupilGeo, pupilMat);
      this.group.add(e);
      this.group.add(p);
      this.eyes.push(e);
      this.pupils.push(p);
    }
    (['body', 'nubL', 'nubR', 'leg0', 'leg1', 'leg2', 'leg3'] as Part[]).forEach((p) =>
      this.partMat.set(p, new THREE.Matrix4()),
    );
    this.update(0);
  }

  /** Compute part matrices from the current pose. */
  private computeParts() {
    const p = this.pose;
    const m = this.partMat;
    // Body: pivot at feet centre (0, HIP_Y, 0) so tilt looks like a lean.
    const bodyPivot = new THREE.Vector3(0, HIP_Y, 0);
    const bodyM = m.get('body')!;
    bodyM.identity();
    const bodyT = new THREE.Matrix4().makeTranslation(0, p.bodyY, 0);
    const bodyR = new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(p.bodyPitch, p.bodyYaw, p.bodyTilt));
    const sq = new THREE.Matrix4().makeScale(1 / Math.sqrt(p.squash), p.squash, 1 / Math.sqrt(p.squash));
    bodyM
      .multiply(bodyT)
      .multiply(new THREE.Matrix4().makeTranslation(bodyPivot.x, bodyPivot.y, bodyPivot.z))
      .multiply(bodyR)
      .multiply(sq)
      .multiply(new THREE.Matrix4().makeTranslation(-bodyPivot.x, -bodyPivot.y, -bodyPivot.z));

    // Nubs: child of body, pivot at shoulder.
    const nubPivL = new THREE.Vector3(-BODY_W / 2, HIP_Y + 2.5 + 0.5, 0);
    const nubPivR = new THREE.Vector3(BODY_W / 2, HIP_Y + 2.5 + 0.5, 0);
    const nL = m.get('nubL')!;
    nL.copy(bodyM)
      .multiply(new THREE.Matrix4().makeTranslation(nubPivL.x, nubPivL.y + p.nubLift, nubPivL.z))
      .multiply(new THREE.Matrix4().makeRotationZ(-p.nubAngle))
      .multiply(new THREE.Matrix4().makeTranslation(-nubPivL.x, -nubPivL.y, -nubPivL.z));
    const nR = m.get('nubR')!;
    nR.copy(bodyM)
      .multiply(new THREE.Matrix4().makeTranslation(nubPivR.x, nubPivR.y + p.nubLift, nubPivR.z))
      .multiply(new THREE.Matrix4().makeRotationZ(p.nubAngle))
      .multiply(new THREE.Matrix4().makeTranslation(-nubPivR.x, -nubPivR.y, -nubPivR.z));

    // Legs: pivot at hip (x = col, y = HIP_Y). Legs follow body vertical offset partly (stretch).
    LEG_COLS.forEach((c, i) => {
      const hx = c - BODY_W / 2 + 0.5;
      const lm = m.get(`leg${i}` as Part)!;
      const stretch = p.legStretch[i] * (1 + p.bodyY / HIP_Y);
      lm.identity()
        .multiply(new THREE.Matrix4().makeTranslation(hx, HIP_Y + p.bodyY, 0))
        .multiply(new THREE.Matrix4().makeRotationZ(p.legSwing[i]))
        .multiply(new THREE.Matrix4().makeRotationX(p.legPitch[i]))
        .multiply(new THREE.Matrix4().makeScale(1, Math.max(0.05, stretch), 1))
        .multiply(new THREE.Matrix4().makeTranslation(-hx, -HIP_Y, 0));
    });
  }

  /**
   * Update instance matrices. `time` drives the spin of flying voxels.
   */
  update(time: number) {
    this.computeParts();
    const a = this.assemble;
    for (let i = 0; i < this.voxels.length; i++) {
      const v = this.voxels[i];
      const pm = this.partMat.get(v.part)!;
      if (a >= 1) {
        this.dummy.position.copy(v.local);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.setScalar(1);
        this.dummy.updateMatrix();
        this.tmpM.multiplyMatrices(pm, this.dummy.matrix);
        this.mesh.setMatrixAt(i, this.tmpM);
        continue;
      }
      // Per-voxel progress with delay window.
      const window = 0.28;
      const p = clamp((a - v.delay) / window);
      if (p <= 0) {
        this.tmpM.makeScale(0, 0, 0);
        this.mesh.setMatrixAt(i, this.tmpM);
        continue;
      }
      const e = ease.outCubic(p);
      const arcAmt = Math.sin(p * Math.PI);
      this.tmpV.lerpVectors(v.start, v.local, e).addScaledVector(v.arc, arcAmt);
      const snap = p > 0.85 ? 1 + 0.25 * Math.sin(((p - 0.85) / 0.15) * Math.PI) : 1;
      const s = Math.min(1, p * 1.6) * snap;
      this.dummy.position.copy(this.tmpV);
      const spin = (1 - e) * (v.spin + time * 4);
      this.dummy.rotation.set(spin, spin * 0.7, spin * 0.3);
      this.dummy.scale.setScalar(s);
      this.dummy.updateMatrix();
      // Local voxels should be in part space when nearly assembled; blend via part matrix.
      this.tmpM.multiplyMatrices(pm, this.dummy.matrix);
      this.mesh.setMatrixAt(i, this.tmpM);
    }
    this.mesh.instanceMatrix.needsUpdate = true;

    // Eyes.
    const bodyM = this.partMat.get('body')!;
    const p = this.pose;
    // Eyes appear during the last 10% of the assembly.
    const eyeIn = clamp((a - 0.9) / 0.1);
    for (let i = 0; i < 2; i++) {
      const open = Math.max(0.08, p.eyeOpen * (1 - p.eyeHappy * 0.65));
      const yOff = p.eyeHappy * 0.22 + p.lookY * 0.18;
      const x = EYE_X[i] + p.lookX * 0.22;
      const y = EYE_Y + yOff;
      const z = BODY_D / 2 + 0.08 - (1 - eyeIn) * 6;
      this.tmpM.makeTranslation(x, y, z).multiply(new THREE.Matrix4().makeScale(1, open, 1));
      this.tmpM.premultiply(bodyM);
      this.tmpM.decompose(this.tmpV, this.tmpQ, this.tmpS);
      const e = this.eyes[i];
      e.position.copy(this.tmpV);
      e.quaternion.copy(this.tmpQ);
      e.scale.copy(this.tmpS).multiplyScalar(eyeIn > 0 ? 1 : 0);
      // Pupil highlight at the top-left.
      const pu = this.pupils[i];
      this.tmpM
        .makeTranslation(x - 0.28 + p.lookX * 0.1, y + 0.26 * open, BODY_D / 2 + 0.26)
        .premultiply(bodyM)
        .decompose(this.tmpV, this.tmpQ, this.tmpS);
      pu.position.copy(this.tmpV);
      pu.quaternion.copy(this.tmpQ);
      pu.scale.setScalar(eyeIn > 0 && open > 0.3 ? 1 : 0);
    }
  }

  /** Walk cycle helper. phase in radians, amp 0..1. Legs swing around z (profile walk along x). */
  applyWalk(phase: number, amp: number, pitchWalk = false) {
    const p = this.pose;
    const offs = [0, Math.PI, Math.PI, 0];
    for (let i = 0; i < 4; i++) {
      const s = Math.sin(phase + offs[i]);
      if (pitchWalk) {
        p.legPitch[i] = s * 0.55 * amp;
        p.legSwing[i] = 0;
      } else {
        p.legSwing[i] = s * 0.5 * amp;
        p.legPitch[i] = 0;
      }
      p.legStretch[i] = 1 - Math.max(0, -Math.cos(phase + offs[i])) * 0.25 * amp;
    }
    p.bodyY = Math.abs(Math.sin(phase)) * 0.35 * amp;
    p.bodyTilt = pitchWalk ? 0 : Math.sin(phase) * 0.05 * amp;
    p.bodyPitch = pitchWalk ? Math.sin(phase) * 0.04 * amp : 0;
    p.squash = 1 + Math.sin(phase * 2) * 0.03 * amp;
  }

  /** Periodic natural blink. Returns eyeOpen for given time with optional forced blink times. */
  static blinkAt(t: number, period = 3.7, offset = 0, forced: number[] = []) {
    let open = 1;
    const local = ((t + offset) % period + period) % period;
    const blink = (x: number) => {
      // 0.18s blink: close fast, open slower
      if (x < 0 || x > 0.2) return 1;
      return x < 0.07 ? 1 - x / 0.07 : (x - 0.07) / 0.13;
    };
    open = Math.min(open, blink(local));
    for (const f of forced) open = Math.min(open, blink(t - f));
    return open;
  }

  /** Reset pose to defaults (keeps assembly state). */
  resetPose() {
    this.pose = defaultPose();
  }

  idle(t: number, amp = 1) {
    const p = this.pose;
    p.bodyY = Math.sin(t * 2.1) * 0.08 * amp;
    p.squash = 1 + Math.sin(t * 2.1) * 0.012 * amp;
    p.nubLift = Math.sin(t * 2.1 + 1) * 0.06 * amp;
  }
}

export const CLAWD_HEIGHT = HIP_Y + BODY_H;
export const CLAWD_WIDTH = BODY_W + 4;

/**
 * 2D pixel map of Clawd (for the constellation + terminal glyph).
 * Grid 12 wide (including nubs) x 8 tall, origin bottom-left; 1 = orange, 2 = eye.
 */
export function clawdPixelMap(): { x: number; y: number; kind: 1 | 2 }[] {
  const out: { x: number; y: number; kind: 1 | 2 }[] = [];
  for (let x = 0; x < BODY_W; x++)
    for (let y = 0; y < BODY_H; y++) {
      const gx = x - BODY_W / 2 + 0.5;
      const gy = HIP_Y + y + 0.5;
      const isEye = gy === EYE_Y && (gx === EYE_X[0] || gx === EYE_X[1]);
      out.push({ x: gx, y: gy, kind: isEye ? 2 : 1 });
    }
  for (const ry of NUB_ROWS) {
    out.push({ x: -BODY_W / 2 - 0.5, y: ry, kind: 1 });
    out.push({ x: -BODY_W / 2 - 1.5, y: ry, kind: 1 });
    out.push({ x: BODY_W / 2 + 0.5, y: ry, kind: 1 });
    out.push({ x: BODY_W / 2 + 1.5, y: ry, kind: 1 });
  }
  LEG_COLS.forEach((c) => {
    for (let y = 0; y < LEG_H; y++) out.push({ x: c - BODY_W / 2 + 0.5, y: y + 0.5, kind: 1 });
  });
  return out;
}
