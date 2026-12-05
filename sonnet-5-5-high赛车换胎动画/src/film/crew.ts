// Visual rig for the crew: procedural humanoids driven by 2-bone IK, plus pneumatic wheel guns & hoses.
import * as THREE from 'three';
import { Pose, rightOf, GunState } from './choreo';

const V3 = THREE.Vector3;
const UP = new V3(0, 1, 0);
const L_THIGH = 0.43;
const L_SHIN = 0.42;
const L_UARM = 0.3;
const L_FARM = 0.28;

const CYL = new THREE.CylinderGeometry(1, 1, 1, 10, 1);
const SPH = new THREE.SphereGeometry(1, 14, 10);

function ik(root: THREE.Vector3, target: THREE.Vector3, l1: number, l2: number, pole: THREE.Vector3, mid: THREE.Vector3, end: THREE.Vector3) {
  const d = new V3().subVectors(target, root);
  let dist = d.length();
  const maxd = (l1 + l2) * 0.998;
  const mind = Math.abs(l1 - l2) * 1.05 + 0.01;
  dist = Math.min(Math.max(dist, mind), maxd);
  const dir = dist > 1e-5 ? d.clone().normalize() : new V3(0, -1, 0);
  const cosA = (l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist);
  const a = Math.acos(Math.min(1, Math.max(-1, cosA)));
  const perp = pole.clone().addScaledVector(dir, -pole.dot(dir));
  if (perp.lengthSq() < 1e-6) perp.set(0, 0, 1).addScaledVector(dir, -dir.z);
  perp.normalize();
  mid.copy(root).addScaledVector(dir, l1 * Math.cos(a)).addScaledVector(perp, l1 * Math.sin(a));
  end.copy(root).addScaledVector(dir, dist);
}

export interface Livery {
  suit: number;
  accent: number;
  helmet: number;
}

class Limb {
  mesh: THREE.Mesh;
  band: THREE.Mesh;
  constructor(mat: THREE.Material, bandMat: THREE.Material, public r: number, parent: THREE.Object3D) {
    this.mesh = new THREE.Mesh(CYL, mat);
    this.mesh.castShadow = true;
    this.band = new THREE.Mesh(CYL, bandMat);
    parent.add(this.mesh, this.band);
  }
  set(a: THREE.Vector3, b: THREE.Vector3) {
    const d = new V3().subVectors(b, a);
    const len = d.length();
    const dir = d.clone().normalize();
    const q = new THREE.Quaternion().setFromUnitVectors(UP, dir);
    this.mesh.position.copy(a).addScaledVector(d, 0.5);
    this.mesh.quaternion.copy(q);
    this.mesh.scale.set(this.r, len, this.r);
    this.band.position.copy(a).addScaledVector(d, 0.62);
    this.band.quaternion.copy(q);
    this.band.scale.set(this.r * 1.06, 0.035, this.r * 1.06);
  }
}

const mats = {
  suit: new THREE.MeshStandardMaterial({ color: 0x0b1633, roughness: 0.78, metalness: 0.05 }),
  accent: new THREE.MeshStandardMaterial({ color: 0xd9500f, roughness: 0.75 }),
  helmet: new THREE.MeshPhysicalMaterial({ color: 0xf4f6f9, roughness: 0.25, clearcoat: 1 }),
  visor: new THREE.MeshPhysicalMaterial({ color: 0x07090d, metalness: 0.95, roughness: 0.05, clearcoat: 1 }),
  glove: new THREE.MeshStandardMaterial({ color: 0x151517, roughness: 0.7 }),
  boot: new THREE.MeshStandardMaterial({ color: 0x0c0c0e, roughness: 0.55 }),
  reflect: new THREE.MeshStandardMaterial({ color: 0xd8dce2, roughness: 0.3, metalness: 0.4 }),
};

export class Person {
  group = new THREE.Group();
  private torso: THREE.Mesh;
  private chest: THREE.Mesh;
  private pelvisM: THREE.Mesh;
  private head: THREE.Group;
  private neck: THREE.Mesh;
  private armL: Limb[];
  private armR: Limb[];
  private legL: Limb[];
  private legR: Limb[];
  private joints: THREE.Mesh[] = [];
  private gloveL: THREE.Mesh;
  private gloveR: THREE.Mesh;
  private bootL: THREE.Mesh;
  private bootR: THREE.Mesh;
  private number: THREE.Mesh;
  private t = { m: new V3(), e: new V3() };
  constructor(public index: number) {
    const g = this.group;
    this.pelvisM = new THREE.Mesh(SPH, mats.suit);
    this.pelvisM.scale.set(0.17, 0.12, 0.12);
    this.torso = new THREE.Mesh(new THREE.CapsuleGeometry(1, 1.3, 6, 14), mats.suit);
    this.torso.castShadow = true;
    this.chest = new THREE.Mesh(new THREE.BoxGeometry(1, 0.2, 1), mats.accent);
    this.chest.castShadow = false;
    g.add(this.pelvisM, this.torso, this.chest);
    const numCanvas = document.createElement('canvas');
    numCanvas.width = 128;
    numCanvas.height = 128;
    const cx = numCanvas.getContext('2d')!;
    cx.fillStyle = '#f4f6f9';
    cx.font = '900 96px Arial Black, Arial, sans-serif';
    cx.textAlign = 'center';
    cx.textBaseline = 'middle';
    cx.fillText(String(index + 1), 64, 70);
    const nt = new THREE.CanvasTexture(numCanvas);
    nt.colorSpace = THREE.SRGBColorSpace;
    this.number = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), new THREE.MeshBasicMaterial({ map: nt, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
    g.add(this.number);
    this.head = new THREE.Group();
    const helmet = new THREE.Mesh(SPH, mats.helmet);
    helmet.scale.set(0.125, 0.135, 0.145);
    helmet.castShadow = true;
    const visor = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 10, -0.9, 1.8, 0.95, 0.85), mats.visor);
    visor.scale.set(0.131, 0.141, 0.152);
    visor.rotation.y = Math.PI / 2; // visor looks along +z of head group
    const stripe = new THREE.Mesh(new THREE.TorusGeometry(1, 0.05, 6, 28), mats.accent);
    stripe.scale.set(0.128, 0.138, 0.128);
    stripe.rotation.x = Math.PI / 2;
    stripe.position.y = 0.06;
    this.head.add(helmet, visor, stripe);
    g.add(this.head);
    this.neck = new THREE.Mesh(CYL, mats.suit);
    g.add(this.neck);
    const mk = (r: number) => [new Limb(mats.suit, mats.accent, r, g), new Limb(mats.suit, mats.accent, r * 0.88, g)];
    this.armL = mk(0.052);
    this.armR = mk(0.052);
    this.legL = mk(0.075);
    this.legR = mk(0.075);
    for (let k = 0; k < 8; k++) {
      const j = new THREE.Mesh(SPH, mats.suit);
      this.joints.push(j);
      g.add(j);
    }
    this.gloveL = new THREE.Mesh(SPH, mats.glove);
    this.gloveR = new THREE.Mesh(SPH, mats.glove);
    this.gloveL.scale.setScalar(0.06);
    this.gloveR.scale.setScalar(0.06);
    this.gloveL.castShadow = this.gloveR.castShadow = true;
    this.bootL = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.1, 0.27), mats.boot);
    this.bootR = this.bootL.clone();
    this.bootL.castShadow = this.bootR.castShadow = true;
    g.add(this.gloveL, this.gloveR, this.bootL, this.bootR);
  }
  update(p: Pose) {
    const f = p.face;
    const r = rightOf(f);
    const lean = p.lean;
    const d = UP.clone().multiplyScalar(Math.cos(lean)).addScaledVector(f, Math.sin(lean));
    const pel = p.pelvis;
    const sc = pel.clone().addScaledVector(d, 0.5);
    // torso (capsule oriented along d)
    const bx = r.clone();
    const by = d.clone();
    const bz = new V3().crossVectors(bx, by).normalize();
    const mTorso = new THREE.Matrix4().makeBasis(bx, by, bz);
    this.torso.quaternion.setFromRotationMatrix(mTorso);
    this.torso.position.copy(pel).addScaledVector(d, 0.3);
    this.torso.scale.set(0.2, 0.2, 0.135);
    this.pelvisM.position.copy(pel);
    this.pelvisM.quaternion.setFromRotationMatrix(mTorso);
    this.chest.position.copy(pel).addScaledVector(d, 0.36).addScaledVector(bz, 0.125);
    this.chest.quaternion.copy(this.torso.quaternion);
    this.chest.scale.set(0.34, 0.5, 0.05);
    this.number.position.copy(pel).addScaledVector(d, 0.33).addScaledVector(bz, -0.14);
    this.number.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bx.clone().multiplyScalar(-1), by, bz.clone().multiplyScalar(-1)));
    // head
    const neckBase = sc.clone().addScaledVector(d, 0.03);
    const headC = neckBase.clone().addScaledVector(d, 0.2);
    const look = p.look.clone().sub(headC).normalize();
    const hf = f.clone().multiplyScalar(0.35).addScaledVector(look, 0.65).normalize();
    this.head.position.copy(headC);
    const hr = new V3().crossVectors(hf, UP).normalize();
    const hu = new V3().crossVectors(hr, hf).normalize();
    this.head.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(hr.clone().multiplyScalar(-1), hu, hf));
    this.neck.position.copy(neckBase).addScaledVector(d, 0.06);
    this.neck.quaternion.setFromUnitVectors(UP, d);
    this.neck.scale.set(0.055, 0.14, 0.055);

    // arms
    const arm = (side: number, limbs: Limb[], hand: THREE.Vector3, glove: THREE.Mesh, j0: number) => {
      const sh = sc.clone().addScaledVector(r, 0.2 * side).addScaledVector(d, -0.04);
      const pole = new V3(0, -0.9, 0).addScaledVector(r, 0.55 * side).addScaledVector(f, -0.35);
      ik(sh, hand, L_UARM, L_FARM, pole, this.t.m, this.t.e);
      limbs[0].set(sh, this.t.m);
      limbs[1].set(this.t.m, this.t.e);
      this.joints[j0].position.copy(sh);
      this.joints[j0].scale.setScalar(0.062);
      this.joints[j0 + 1].position.copy(this.t.m);
      this.joints[j0 + 1].scale.setScalar(0.053);
      glove.position.copy(this.t.e);
    };
    arm(-1, this.armL, p.handL, this.gloveL, 0);
    arm(1, this.armR, p.handR, this.gloveR, 2);
    // legs
    const leg = (side: number, limbs: Limb[], foot: THREE.Vector3, boot: THREE.Mesh, j0: number) => {
      const hip = pel.clone().addScaledVector(r, 0.1 * side).add(new V3(0, -0.05, 0));
      const ankle = foot.clone().add(new V3(0, 0.1, 0));
      const pole = f.clone().addScaledVector(r, 0.25 * side).add(new V3(0, 0.15, 0));
      ik(hip, ankle, L_THIGH, L_SHIN, pole, this.t.m, this.t.e);
      limbs[0].set(hip, this.t.m);
      limbs[1].set(this.t.m, this.t.e);
      this.joints[j0].position.copy(hip);
      this.joints[j0].scale.setScalar(0.082);
      this.joints[j0 + 1].position.copy(this.t.m);
      this.joints[j0 + 1].scale.setScalar(0.07);
      boot.position.copy(this.t.e).add(new V3(0, -0.07, 0)).addScaledVector(f, 0.05);
      const bz2 = f.clone();
      const bx2 = new V3().crossVectors(UP, bz2).normalize().multiplyScalar(-1);
      boot.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(bx2, UP, bz2));
    };
    leg(-1, this.legL, p.footL, this.bootL, 4);
    leg(1, this.legR, p.footR, this.bootR, 6);
  }
}

// -------------------------------------------------------------------- pneumatic wheel gun
export class Gun {
  group = new THREE.Group();
  private led: THREE.Mesh;
  private socket: THREE.Mesh;
  private ledMat = new THREE.MeshBasicMaterial({ color: 0xff2a10 });
  constructor() {
    const g = this.group;
    const body = new THREE.MeshStandardMaterial({ color: 0x23262c, metalness: 0.85, roughness: 0.38 });
    const orange = new THREE.MeshStandardMaterial({ color: 0xff5a14, metalness: 0.4, roughness: 0.4 });
    const steel = new THREE.MeshStandardMaterial({ color: 0xcbd0d8, metalness: 1, roughness: 0.22 });
    const cyl = (r0: number, r1: number, z0: number, z1: number, m: THREE.Material, seg = 20) => {
      const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, z1 - z0, seg), m);
      mesh.rotation.x = Math.PI / 2;
      mesh.position.z = (z0 + z1) / 2;
      mesh.castShadow = true;
      g.add(mesh);
      return mesh;
    };
    this.socket = cyl(0.046, 0.046, 0, 0.075, steel, 6);
    cyl(0.062, 0.058, 0.075, 0.2, body);
    cyl(0.075, 0.075, 0.2, 0.36, body);
    cyl(0.08, 0.08, 0.17, 0.2, orange);
    cyl(0.06, 0.06, 0.36, 0.4, steel);
    const handle = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.14, 0.05), body);
    handle.position.set(0, -0.11, 0.31);
    handle.castShadow = true;
    g.add(handle);
    const grip = new THREE.Mesh(new THREE.SphereGeometry(0.035, 10, 8), orange);
    grip.position.set(0, -0.075, 0.15);
    g.add(grip);
    this.led = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.006, 6, 24), this.ledMat);
    this.led.position.z = 0.24;
    g.add(this.led);
    g.traverse((o) => ((o as THREE.Mesh).isMesh ? ((o as THREE.Mesh).receiveShadow = true) : null));
  }
  update(st: GunState, time: number) {
    const z = st.axis.clone().normalize();
    let ref = UP.clone();
    if (Math.abs(z.dot(UP)) > 0.93) ref = new V3(1, 0, 0);
    const x = new V3().crossVectors(ref, z).normalize();
    const y = new V3().crossVectors(z, x).normalize();
    this.group.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
    const jit = st.spin !== 0 ? 0.004 : 0;
    this.group.position.copy(st.tip);
    this.group.position.x += Math.sin(time * 140) * jit;
    this.group.position.y += Math.cos(time * 170) * jit;
    this.socket.rotation.y = st.spin * time * 40;
    if (st.green > 0.5) this.ledMat.color.setRGB(0.1, 3, 0.4);
    else if (st.spin !== 0) this.ledMat.color.setRGB(3.2, 1.6, 0.1);
    else this.ledMat.color.setRGB(2.4, 0.18, 0.05);
  }
}

// -------------------------------------------------------------------- hose (bezier tube, updated in place)
export class Hose {
  mesh: THREE.Mesh;
  private N = 22;
  private S = 6;
  constructor() {
    const N = this.N;
    const S = this.S;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * S * 3), 3));
    g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array((N + 1) * S * 3), 3));
    const idx: number[] = [];
    for (let i = 0; i < N; i++)
      for (let k = 0; k < S; k++) {
        const a = i * S + k;
        const b = i * S + ((k + 1) % S);
        const c = (i + 1) * S + k;
        const d = (i + 1) * S + ((k + 1) % S);
        idx.push(a, b, c, b, d, c);
      }
    g.setIndex(idx);
    this.mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x15171b, roughness: 0.6, metalness: 0.2, side: THREE.DoubleSide }));
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
  }
  update(p0: THREE.Vector3, dir0: THREE.Vector3, p3: THREE.Vector3) {
    const N = this.N;
    const S = this.S;
    const pos = this.mesh.geometry.getAttribute('position') as THREE.BufferAttribute;
    const nor = this.mesh.geometry.getAttribute('normal') as THREE.BufferAttribute;
    const p1 = p0.clone().addScaledVector(dir0, 0.7);
    const p2 = p3.clone().add(new V3(0, -1.6, 0)).lerp(p0, 0.15);
    const pt = new V3();
    const tg = new V3();
    for (let i = 0; i <= N; i++) {
      const u = i / N;
      const a = (1 - u) ** 3;
      const b = 3 * u * (1 - u) ** 2;
      const c = 3 * u * u * (1 - u);
      const d = u ** 3;
      pt.set(a * p0.x + b * p1.x + c * p2.x + d * p3.x, a * p0.y + b * p1.y + c * p2.y + d * p3.y, a * p0.z + b * p1.z + c * p2.z + d * p3.z);
      const u2 = Math.min(1, u + 0.01);
      const u1 = Math.max(0, u - 0.01);
      const bez = (q: number, k: 'x' | 'y' | 'z') => (1 - q) ** 3 * p0[k] + 3 * q * (1 - q) ** 2 * p1[k] + 3 * q * q * (1 - q) * p2[k] + q ** 3 * p3[k];
      tg.set(bez(u2, 'x') - bez(u1, 'x'), bez(u2, 'y') - bez(u1, 'y'), bez(u2, 'z') - bez(u1, 'z')).normalize();
      const ref = Math.abs(tg.y) > 0.9 ? new V3(1, 0, 0) : UP;
      const n1 = new V3().crossVectors(tg, ref).normalize();
      const n2 = new V3().crossVectors(tg, n1).normalize();
      for (let k = 0; k < S; k++) {
        const th = (k / S) * Math.PI * 2;
        const nx = n1.x * Math.cos(th) + n2.x * Math.sin(th);
        const ny = n1.y * Math.cos(th) + n2.y * Math.sin(th);
        const nz = n1.z * Math.cos(th) + n2.z * Math.sin(th);
        const r = 0.018;
        pos.setXYZ(i * S + k, pt.x + nx * r, pt.y + ny * r, pt.z + nz * r);
        nor.setXYZ(i * S + k, nx, ny, nz);
      }
    }
    pos.needsUpdate = true;
    nor.needsUpdate = true;
  }
}
