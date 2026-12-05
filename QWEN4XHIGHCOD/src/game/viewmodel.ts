import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { makeFlashTexture } from './fx';

function cbox(w: number, h: number, d: number, color: number, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  if (rx) g.rotateX(rx); if (ry) g.rotateY(ry); if (rz) g.rotateZ(rz);
  g.translate(x, y, z);
  const c = new THREE.Color(color);
  const n = g.getAttribute('position').count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
  return g;
}

export interface VMState {
  speed01: number; sprint: number; ads: number; grounded: boolean;
  lookDX: number; lookDY: number; reloadT: number; // -1 = not reloading, else 0..1
}

const GUNMETAL = 0x343b40, DARK = 0x22282c, OLIVE = 0x59634a, ACCENT = 0xff8c2e, SKIN = 0xd9a066, SLEEVE = 0x4a5440;

export class Viewmodel {
  scene = new THREE.Scene();
  camera: THREE.PerspectiveCamera;
  root = new THREE.Group();
  private mag: THREE.Mesh;
  private flash: THREE.Mesh;
  private flashT = 0;
  private recoil = 0; private recoilV = 0;
  private swayX = 0; private swayY = 0;
  private bobPhase = 0;
  private aspectFactor = 1;
  private geoms: THREE.BufferGeometry[] = [];
  private mats: THREE.Material[] = [];

  setAspect(a: number) { this.aspectFactor = Math.max(0.52, Math.min(1, a / 1.25)); }

  constructor(aspect: number) {
    this.camera = new THREE.PerspectiveCamera(65, aspect, 0.01, 10);
    this.scene.add(this.camera);
    this.camera.add(this.root);

    const parts = [
      cbox(0.07, 0.11, 0.46, GUNMETAL, 0, 0, 0),
      cbox(0.075, 0.03, 0.2, DARK, 0, 0.065, 0.02),
      cbox(0.045, 0.045, 0.34, DARK, 0, 0.02, -0.4),
      cbox(0.06, 0.06, 0.05, GUNMETAL, 0, 0.02, -0.575),
      cbox(0.066, 0.085, 0.27, OLIVE, 0, -0.01, -0.31),
      cbox(0.07, 0.02, 0.1, ACCENT, 0, -0.056, -0.31),
      cbox(0.06, 0.09, 0.2, OLIVE, 0, -0.02, 0.31),
      cbox(0.065, 0.11, 0.04, DARK, 0, -0.03, 0.42),
      cbox(0.05, 0.13, 0.06, DARK, 0, -0.105, 0.13, 0.32),
      // sights
      cbox(0.012, 0.035, 0.012, DARK, -0.022, 0.088, 0.1),
      cbox(0.012, 0.035, 0.012, DARK, 0.022, 0.088, 0.1),
      cbox(0.012, 0.045, 0.012, DARK, 0, 0.088, -0.35),
      cbox(0.016, 0.014, 0.016, ACCENT, 0, 0.108, -0.35),
      // right arm + hand (grip)
      cbox(0.06, 0.06, 0.28, SLEEVE, 0.085, -0.15, 0.27, 0.18, 0.38),
      cbox(0.062, 0.07, 0.07, SKIN, 0.008, -0.115, 0.135),
      // left arm + hand (handguard)
      cbox(0.06, 0.06, 0.3, SLEEVE, -0.1, -0.13, -0.14, 0.12, -0.55),
      cbox(0.065, 0.06, 0.08, SKIN, -0.012, -0.065, -0.29),
    ];
    const bodyG = mergeGeometries(parts)!;
    parts.forEach(g => g.dispose());
    const bodyM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    const body = new THREE.Mesh(bodyG, bodyM);
    this.root.add(body);
    this.geoms.push(bodyG); this.mats.push(bodyM);

    const magG = cbox(0.05, 0.17, 0.09, ACCENT, 0, 0, 0, -0.14);
    const magM = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false });
    this.mag = new THREE.Mesh(magG, magM);
    this.mag.position.set(0, -0.135, -0.02);
    this.root.add(this.mag);
    this.geoms.push(magG); this.mats.push(magM);

    const flashG = new THREE.PlaneGeometry(0.34, 0.34);
    const flashM = new THREE.MeshBasicMaterial({
      map: makeFlashTexture(), transparent: true, blending: THREE.AdditiveBlending,
      depthWrite: false, fog: false, side: THREE.DoubleSide,
    });
    this.flash = new THREE.Mesh(flashG, flashM);
    this.flash.position.set(0, 0.02, -0.62);
    this.flash.visible = false;
    this.root.add(this.flash);
    this.geoms.push(flashG); this.mats.push(flashM);

    this.root.scale.setScalar(0.85);
    this.root.position.set(0.25, -0.25, -0.52);
  }

  fire() {
    this.recoilV += 3.4;
    this.flashT = 0.05;
    this.flash.visible = true;
    this.flash.rotation.z = Math.random() * Math.PI * 2;
    const s = 0.75 + Math.random() * 0.5;
    this.flash.scale.setScalar(s);
  }

  update(dt: number, s: VMState) {
    // recoil spring
    this.recoilV += (-this.recoil * 160 - this.recoilV * 13) * dt;
    this.recoil += this.recoilV * dt;
    // sway
    const swayMul = 1 - s.ads * 0.82;
    const tx = Math.max(-0.035, Math.min(0.035, -s.lookDX * 0.0016)) * swayMul;
    const ty = Math.max(-0.03, Math.min(0.03, s.lookDY * 0.0016)) * swayMul;
    this.swayX += (tx - this.swayX) * Math.min(1, dt * 11);
    this.swayY += (ty - this.swayY) * Math.min(1, dt * 11);
    // bob
    let bobX = 0, bobY = 0;
    if (s.grounded && s.speed01 > 0.06) {
      this.bobPhase += dt * (5.5 + s.speed01 * 5.5);
      const m = s.speed01 * (1 - s.ads * 0.85) * (1 - s.sprint * 0.3);
      bobX = Math.sin(this.bobPhase) * 0.011 * m;
      bobY = -Math.abs(Math.cos(this.bobPhase)) * 0.009 * m;
    }
    // hip -> ads pose (sight line y = 0.108 * 0.85 = 0.0918)
    const a = s.ads;
    const hipX = 0.25 * this.aspectFactor;
    const px = hipX * (1 - a) + this.swayX + bobX - 0.05 * s.sprint;
    const py = (-0.25 * (1 - a) + -0.0918 * a) + this.swayY + bobY - 0.06 * s.sprint;
    const pz = -0.52 * (1 - a) + -0.36 * a + this.recoil * 0.028 + 0.06 * s.sprint;
    this.root.position.set(px, py, pz);
    let rx = this.recoil * 0.055 + 0.3 * s.sprint;
    let ry = 0.04 * (1 - a) + 0.5 * s.sprint;
    let rz = -0.02 * (1 - a);
    // reload animation
    if (s.reloadT >= 0) {
      const t = s.reloadT;
      const dip = Math.sin(Math.PI * Math.min(1, t * 1.12));
      rx -= dip * 0.75; ry += dip * 0.2; rz += dip * 0.28;
      this.root.position.y -= dip * 0.1;
      let drop = 0;
      if (t > 0.14 && t < 0.5) drop = (t - 0.14) / 0.36;
      else if (t >= 0.5 && t < 0.82) drop = 1 - (t - 0.5) / 0.32;
      else if (t >= 0.82) drop = 0;
      this.mag.position.y = -0.135 - drop * 0.22;
      this.mag.rotation.z = drop * 0.4;
    } else {
      this.mag.position.y = -0.135; this.mag.rotation.z = 0;
    }
    this.root.rotation.set(rx, ry, rz);
    // flash
    if (this.flashT > 0) {
      this.flashT -= dt;
      if (this.flashT <= 0) this.flash.visible = false;
    }
  }

  dispose() {
    this.geoms.forEach(g => g.dispose());
    this.mats.forEach(m => m.dispose());
  }
}