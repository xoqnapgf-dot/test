import * as THREE from 'three';
import type { WeaponId, Rarity } from './data';
import { RARITY_GLOW } from './data';

export interface CharRig {
  group: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  torso: THREE.Mesh;
  head: THREE.Group;
  gunMount: THREE.Group;
  bodyParts: THREE.Object3D[]; // for hit flash
  height: number;
}

const SKINS = [0xf2c89b, 0xc98d5e, 0x8d5a3b, 0xf7d7b5, 0x6e4530];
const SHIRTS = [0x2f80ed, 0xe5484d, 0x8e4ec6, 0x46a758, 0xf76b15, 0x12a594, 0xe93d82, 0xffd224];
const PANTS = [0x2b2f36, 0x3e63dd, 0x5b5bd6, 0x6f6a5e, 0x008191, 0xb13a3a];
const HAIRS = [0x2b2118, 0x6e4a1f, 0xd9a441, 0xb8b8b8, 0x3dd68c, 0xe93d82, 0x0090ff];
const PACKS = [0xffd224, 0xe5484d, 0x46a758, 0x8e4ec6, 0x12a594];

export function randomOutfit(seed?: number) {
  const r = seed !== undefined ? () => { seed = (seed! * 16807) % 2147483647; return seed! / 2147483647; } : Math.random;
  const p = <T,>(a: T[]) => a[Math.floor(r() * a.length)];
  return { skin: p(SKINS), shirt: p(SHIRTS), pants: p(PANTS), hair: p(HAIRS), pack: p(PACKS) };
}

export interface Outfit { skin: number; shirt: number; pants: number; hair: number; pack: number; }

export function createCharacter(o: Outfit): CharRig {
  const group = new THREE.Group();
  const bodyParts: THREE.Object3D[] = [];
  const lam = (c: number) => new THREE.MeshLambertMaterial({ color: c });

  const pantsMat = lam(o.pants), shirtMat = lam(o.shirt), skinMat = lam(o.skin);
  // legs
  const legGeo = new THREE.BoxGeometry(0.27, 0.95, 0.32);
  const shoeGeo = new THREE.BoxGeometry(0.29, 0.18, 0.42);
  const shoeMat = lam(0x2b2f36);
  function makeLeg(x: number) {
    const g = new THREE.Group();
    g.position.set(x, 0.95, 0);
    const m = new THREE.Mesh(legGeo, pantsMat);
    m.position.y = -0.475; m.castShadow = true; g.add(m); bodyParts.push(m);
    const shoe = new THREE.Mesh(shoeGeo, shoeMat);
    shoe.position.set(0, -0.87, 0.05); shoe.castShadow = true; g.add(shoe);
    group.add(g);
    return g;
  }
  const leftLeg = makeLeg(-0.19), rightLeg = makeLeg(0.19);
  // torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.75, 0.38), shirtMat);
  torso.position.y = 1.32; torso.castShadow = true; group.add(torso); bodyParts.push(torso);
  // belt
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.12, 0.4), lam(0x2b2f36));
  belt.position.y = 0.98; group.add(belt);
  // backpack
  const pack = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.55, 0.24), lam(o.pack));
  pack.position.set(0, 1.42, -0.3); pack.castShadow = true; group.add(pack);
  const packRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.5, 8), lam(0xf5f0e6));
  packRoll.rotation.z = Math.PI / 2; packRoll.position.set(0, 1.72, -0.3); group.add(packRoll);
  // head
  const head = new THREE.Group();
  head.position.y = 1.95;
  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.48, 0.46), skinMat);
  skull.position.y = 0.22; skull.castShadow = true; head.add(skull); bodyParts.push(skull);
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.22, 0.5), lam(o.hair));
  hair.position.y = 0.5; head.add(hair);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.34, 0.12), lam(o.hair));
  hairBack.position.set(0, 0.32, -0.24); head.add(hairBack);
  const eyeMat = new THREE.MeshBasicMaterial({ color: 0x1a1a1a });
  for (const ex of [-0.12, 0.12]) {
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.11, 0.03), eyeMat);
    eye.position.set(ex, 0.24, 0.24); head.add(eye);
  }
  group.add(head);
  // arms
  function makeArm(x: number) {
    const g = new THREE.Group();
    g.position.set(x, 1.62, 0);
    const sleeve = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.34, 0.27), shirtMat);
    sleeve.position.y = -0.15; sleeve.castShadow = true; g.add(sleeve); bodyParts.push(sleeve);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.34, 0.24), skinMat);
    arm.position.y = -0.48; arm.castShadow = true; g.add(arm); bodyParts.push(arm);
    group.add(g);
    return g;
  }
  const leftArm = makeArm(-0.44), rightArm = makeArm(0.44);
  // gun mount (in front of chest, rotated with aim)
  const gunMount = new THREE.Group();
  gunMount.position.set(0.28, 1.42, 0.35);
  group.add(gunMount);

  return { group, leftLeg, rightLeg, leftArm, rightArm, torso, head, gunMount, bodyParts, height: 2.2 };
}

// run/walk procedural animation
export function animateCharacter(rig: CharRig, opts: {
  moving: boolean; sprinting: boolean; aiming: boolean; airborne: boolean;
  time: number; firing: boolean; gliding: boolean; emoting?: boolean;
}) {
  const t = opts.time;
  const speed = opts.sprinting ? 13 : 9;
  const amp = opts.moving ? (opts.sprinting ? 0.85 : 0.65) : 0;
  const sw = Math.sin(t * speed) * amp;
  const sw2 = Math.sin(t * speed + Math.PI) * amp;
  if (opts.gliding) {
    rig.group.rotation.x = 0.5;
    rig.leftLeg.rotation.x = 0.35; rig.rightLeg.rotation.x = 0.35;
    rig.leftArm.rotation.x = -2.6; rig.rightArm.rotation.x = -2.6;
    rig.leftArm.rotation.z = 0.5; rig.rightArm.rotation.z = -0.5;
    return;
  }
  rig.group.rotation.x = 0;
  if (opts.airborne) {
    rig.leftLeg.rotation.x = 0.45; rig.rightLeg.rotation.x = -0.3;
    rig.leftArm.rotation.x = -0.7; rig.rightArm.rotation.x = opts.aiming ? -1.5 : -0.7;
    rig.group.position.y += 0; // handled by physics
    return;
  }
  rig.leftLeg.rotation.x = sw;
  rig.rightLeg.rotation.x = sw2;
  rig.leftLeg.rotation.z = 0; rig.rightLeg.rotation.z = 0;
  if (opts.aiming) {
    rig.rightArm.rotation.x = -1.52 + (opts.firing ? -0.08 : 0);
    rig.rightArm.rotation.z = -0.12;
    rig.leftArm.rotation.x = -1.35;
    rig.leftArm.rotation.z = 0.55;
    rig.leftArm.rotation.y = 0.5;
  } else if (opts.moving) {
    rig.rightArm.rotation.x = sw2 * 0.8;
    rig.leftArm.rotation.x = sw * 0.8;
    rig.rightArm.rotation.z = -0.08; rig.leftArm.rotation.z = 0.08;
    rig.leftArm.rotation.y = 0;
  } else {
    const idle = Math.sin(t * 2.2) * 0.06;
    rig.rightArm.rotation.x = idle; rig.leftArm.rotation.x = -idle;
    rig.rightArm.rotation.z = -0.08; rig.leftArm.rotation.z = 0.08;
    rig.leftArm.rotation.y = 0;
    rig.torso.position.y = 1.32 + Math.sin(t * 2.2) * 0.015;
  }
  // bounce
  if (opts.moving && !opts.airborne) {
    rig.group.children.forEach(() => {});
  }
}

export function createGunMesh(id: WeaponId, rarity: Rarity): THREE.Group {
  const g = new THREE.Group();
  const glow = RARITY_GLOW[rarity];
  const dark = new THREE.MeshLambertMaterial({ color: 0x2e3440 });
  const mid = new THREE.MeshLambertMaterial({ color: 0x4c566a });
  const accent = new THREE.MeshLambertMaterial({ color: glow, emissive: glow, emissiveIntensity: 0.55 });
  const woodM = new THREE.MeshLambertMaterial({ color: 0x8d5a2b });
  const add = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z); m.castShadow = true; g.add(m); return m;
  };
  if (id === 'ar') {
    add(new THREE.BoxGeometry(0.11, 0.14, 0.62), dark, 0, 0, -0.1);
    add(new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8), mid, 0, 0.02, -0.6).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.09, 0.2, 0.12), woodM, 0, -0.14, 0.05);
    add(new THREE.BoxGeometry(0.1, 0.16, 0.22), woodM, 0, -0.02, 0.3);
    add(new THREE.BoxGeometry(0.12, 0.04, 0.3), accent, 0, 0.09, -0.15);
    add(new THREE.BoxGeometry(0.05, 0.1, 0.05), dark, 0, 0.12, 0.12);
  } else if (id === 'shotgun') {
    add(new THREE.BoxGeometry(0.12, 0.15, 0.5), woodM, 0, 0, 0.05);
    add(new THREE.CylinderGeometry(0.05, 0.05, 0.55, 8), dark, 0, 0.03, -0.45).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.1, 0.12, 0.24), mid, 0, -0.05, -0.35);
    add(new THREE.BoxGeometry(0.13, 0.05, 0.2), accent, 0, 0.1, 0.0);
    add(new THREE.BoxGeometry(0.1, 0.18, 0.2), woodM, 0, -0.03, 0.38);
  } else if (id === 'smg') {
    add(new THREE.BoxGeometry(0.1, 0.13, 0.45), dark, 0, 0, 0);
    add(new THREE.CylinderGeometry(0.04, 0.045, 0.3, 8), mid, 0, 0.01, -0.35).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.08, 0.18, 0.1), mid, 0, -0.14, -0.02);
    add(new THREE.BoxGeometry(0.11, 0.04, 0.22), accent, 0, 0.085, -0.05);
    add(new THREE.BoxGeometry(0.07, 0.12, 0.08), dark, 0, -0.02, 0.28);
  } else if (id === 'sniper') {
    add(new THREE.BoxGeometry(0.1, 0.13, 0.6), woodM, 0, 0, 0.05);
    add(new THREE.CylinderGeometry(0.032, 0.032, 0.75, 8), dark, 0, 0.03, -0.6).rotation.x = Math.PI / 2;
    add(new THREE.CylinderGeometry(0.06, 0.06, 0.22, 10), dark, 0, 0.14, 0.05).rotation.x = Math.PI / 2;
    add(new THREE.BoxGeometry(0.09, 0.05, 0.09), accent, 0, 0.14, 0.05);
    add(new THREE.BoxGeometry(0.1, 0.17, 0.28), woodM, 0, -0.03, 0.42);
    add(new THREE.BoxGeometry(0.06, 0.14, 0.06), mid, 0.08, -0.08, 0.1);
  } else {
    add(new THREE.BoxGeometry(0.09, 0.12, 0.32), dark, 0, 0, -0.05);
    add(new THREE.BoxGeometry(0.08, 0.16, 0.1), mid, 0, -0.12, 0.05);
    add(new THREE.BoxGeometry(0.1, 0.035, 0.18), accent, 0, 0.075, -0.08);
  }
  // muzzle tip ref
  g.userData.muzzleZ = id === 'sniper' ? -1.0 : id === 'ar' ? -0.88 : id === 'shotgun' ? -0.75 : id === 'smg' ? -0.52 : -0.25;
  return g;
}

export function createPickaxe(): THREE.Group {
  const g = new THREE.Group();
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 1.0, 8), new THREE.MeshLambertMaterial({ color: 0x8d5a2b }));
  handle.rotation.x = 0.4; g.add(handle);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.09, 0.09), new THREE.MeshLambertMaterial({ color: 0x7d8aa0 }));
  head.position.set(0, 0.48, -0.18); g.add(head);
  const tip1 = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.18, 6), new THREE.MeshLambertMaterial({ color: 0xbfe3ff }));
  tip1.position.set(0.32, 0.48, -0.18); tip1.rotation.z = -Math.PI / 2; g.add(tip1);
  const tip2 = tip1.clone(); tip2.position.x = -0.32; tip2.rotation.z = Math.PI / 2; g.add(tip2);
  return g;
}

export function createHealMesh(id: string): THREE.Group {
  const g = new THREE.Group();
  if (id === 'shield') {
    const jar = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 0.42, 10),
      new THREE.MeshLambertMaterial({ color: 0x29b6f6, transparent: true, opacity: 0.85 }));
    jar.position.y = 0.1; g.add(jar);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.1, 8), new THREE.MeshLambertMaterial({ color: 0x37474f }));
    cap.position.y = 0.36; g.add(cap);
  } else if (id === 'medkit') {
    const box = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.3), new THREE.MeshLambertMaterial({ color: 0xf5f5f5 }));
    box.position.y = 0.1; g.add(box);
    const cross1 = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.07, 0.02), new THREE.MeshBasicMaterial({ color: 0xe53935 }));
    cross1.position.set(0, 0.12, 0.16); g.add(cross1);
    const cross2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.2, 0.02), new THREE.MeshBasicMaterial({ color: 0xe53935 }));
    cross2.position.set(0, 0.12, 0.16); g.add(cross2);
  } else {
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.07, 0.12), new THREE.MeshLambertMaterial({ color: 0xffffff }));
      b.position.set((i - 1) * 0.05, 0.05 + i * 0.07, 0); b.rotation.y = i * 0.4; g.add(b);
    }
  }
  return g;
}

export function createGlider(): THREE.Group {
  const g = new THREE.Group();
  const wingMat = new THREE.MeshLambertMaterial({ color: 0x8e4ec6, side: THREE.DoubleSide });
  const wingMat2 = new THREE.MeshLambertMaterial({ color: 0xffd224, side: THREE.DoubleSide });
  const wingGeo = new THREE.BoxGeometry(1.7, 0.06, 0.9);
  const wl = new THREE.Mesh(wingGeo, wingMat); wl.position.x = -0.9; wl.rotation.z = 0.18; g.add(wl);
  const wr = new THREE.Mesh(wingGeo, wingMat); wr.position.x = 0.9; wr.rotation.z = -0.18; g.add(wr);
  const c = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.08, 0.9), wingMat2); g.add(c);
  const barG = new THREE.CylinderGeometry(0.03, 0.03, 1.0, 6);
  const barM = new THREE.MeshLambertMaterial({ color: 0x37474f });
  for (const bx of [-0.4, 0.4]) {
    const bar = new THREE.Mesh(barG, barM);
    bar.position.set(bx, -0.5, 0); g.add(bar);
  }
  return g;
}

export function createBus(): THREE.Group {
  const g = new THREE.Group();
  const body = new THREE.Mesh(new THREE.BoxGeometry(9, 3, 3.4), new THREE.MeshLambertMaterial({ color: 0x2f80ed }));
  g.add(body);
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(9.1, 0.7, 3.5), new THREE.MeshLambertMaterial({ color: 0xffd224 }));
  stripe.position.y = 0.4; g.add(stripe);
  const winM = new THREE.MeshLambertMaterial({ color: 0xbfe9ff, emissive: 0x9fd8ff, emissiveIntensity: 0.4 });
  for (let i = -3; i <= 3; i++) {
    const w = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.9, 0.1), winM);
    w.position.set(i * 1.15, 0.5, 1.72); g.add(w);
    const w2 = w.clone(); w2.position.z = -1.72; g.add(w2);
  }
  // balloon
  const balloon = new THREE.Mesh(new THREE.SphereGeometry(5.5, 18, 14), new THREE.MeshLambertMaterial({ color: 0xe5484d }));
  balloon.position.y = 10; balloon.scale.y = 1.15; g.add(balloon);
  const band = new THREE.Mesh(new THREE.SphereGeometry(5.55, 18, 6, 0, Math.PI * 2, Math.PI * 0.35, Math.PI * 0.3),
    new THREE.MeshLambertMaterial({ color: 0xffd224 }));
  band.position.y = 10; band.scale.y = 1.15; g.add(band);
  const ropeM = new THREE.MeshLambertMaterial({ color: 0x5b3b22 });
  for (const [rx, rz] of [[-3.4, 1.2], [3.4, 1.2], [-3.4, -1.2], [3.4, -1.2]]) {
    const rope = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6.4, 5), ropeM);
    rope.position.set(rx as number, 4.6, rz as number);
    rope.rotation.z = (rx as number) > 0 ? -0.12 : 0.12;
    g.add(rope);
  }
  // propeller-ish glow
  const glow = new THREE.Mesh(new THREE.SphereGeometry(1.2, 10, 10),
    new THREE.MeshBasicMaterial({ color: 0x9fd8ff, transparent: true, opacity: 0.7 }));
  glow.position.set(0, -2.2, 0); g.add(glow);
  return g;
}

export function flashCharacter(rig: CharRig) {
  rig.bodyParts.forEach(p => {
    const m = p as THREE.Mesh;
    const mat = m.material as THREE.MeshLambertMaterial;
    if (mat && 'emissive' in mat) {
      const orig = mat.emissive.clone();
      mat.emissive.setHex(0xff2222);
      mat.emissiveIntensity = 0.9;
      setTimeout(() => { mat.emissive.copy(orig); mat.emissiveIntensity = 1; }, 90);
    }
  });
}
