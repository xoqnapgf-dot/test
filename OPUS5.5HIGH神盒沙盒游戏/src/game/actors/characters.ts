import * as THREE from "three";
import type { Kit } from "../world/kit";

function robeGeometry(points: [number, number][], seg = 28) {
  const pts = points.map(([r, y]) => new THREE.Vector2(r, y));
  const g = new THREE.LatheGeometry(pts, seg);
  // cloth folds
  const p = g.attributes.position as THREE.BufferAttribute;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i),
      y = p.getY(i),
      z = p.getZ(i);
    const a = Math.atan2(z, x);
    const fold = 1 + Math.sin(a * 9) * 0.035 * Math.max(0, 1 - y);
    p.setXYZ(i, x * fold, y, z * fold);
  }
  g.computeVertexNormals();
  return g;
}

/** The player — a small hooded traveler with a lantern staff and a trailing scarf. */
export class Traveler {
  root = new THREE.Group();
  body = new THREE.Group();
  lantern: THREE.PointLight;
  private scarf: THREE.Mesh;
  private scarfPts: THREE.Vector3[] = [];
  private staff: THREE.Group;
  private walkPhase = 0;
  speed01 = 0;

  constructor(kit: Kit) {
    const cloth = new THREE.MeshPhysicalMaterial({ color: 0x7a2e22, roughness: 0.85, sheen: 1, sheenColor: new THREE.Color(0xd08060), sheenRoughness: 0.5 });
    const clothDark = new THREE.MeshPhysicalMaterial({ color: 0x3a1712, roughness: 0.9, sheen: 0.6, sheenColor: new THREE.Color(0x804030) });
    const robe = new THREE.Mesh(
      robeGeometry([
        [0.0, 0.02],
        [0.36, 0.02],
        [0.34, 0.12],
        [0.28, 0.45],
        [0.22, 0.78],
        [0.2, 0.92],
        [0.12, 1.0],
        [0.0, 1.02],
      ]),
      cloth
    );
    robe.castShadow = true;
    // belt
    const belt = new THREE.Mesh(new THREE.TorusGeometry(0.235, 0.025, 8, 28), kit.pbr("gold", 1));
    belt.rotation.x = Math.PI / 2;
    belt.position.y = 0.68;
    // hood
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.22, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.72), clothDark);
    hood.position.y = 1.15;
    hood.rotation.x = -0.35;
    hood.castShadow = true;
    const face = new THREE.Mesh(new THREE.SphereGeometry(0.17, 20, 14), new THREE.MeshStandardMaterial({ color: 0x0b0a0c, roughness: 1 }));
    face.position.set(0, 1.12, 0.05);
    const eyeMat = kit.emissive(0xfff1c8, 6);
    for (const s of [-1, 1]) {
      const eye = new THREE.Mesh(new THREE.SphereGeometry(0.022, 8, 6), eyeMat);
      eye.position.set(s * 0.06, 1.14, 0.205);
      this.body.add(eye);
    }
    // hood tip
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.28, 12), clothDark);
    tip.position.set(0, 1.28, -0.16);
    tip.rotation.x = -1.1;
    this.body.add(robe, belt, hood, face, tip);

    // staff + lantern
    this.staff = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.024, 1.5, 8), kit.pbr("wood", 0.3, { tint: 0x7a5a40 }));
    pole.position.y = 0.75;
    pole.castShadow = true;
    const hook = new THREE.Mesh(new THREE.TorusGeometry(0.08, 0.012, 6, 16, Math.PI), kit.pbr("metal", 1, { tint: 0x665544 }));
    hook.position.set(0.08, 1.5, 0);
    const lamp = new THREE.Group();
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.05, 0.12, 6), kit.emissive(0xffc56a, 4, 0x332211));
    const capT = new THREE.Mesh(new THREE.ConeGeometry(0.075, 0.06, 6), kit.pbr("gold", 1));
    capT.position.y = 0.09;
    const capB = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.065, 0.03, 6), kit.pbr("gold", 1));
    capB.position.y = -0.075;
    const lg = kit.glow(0xffb757, 0.9, 0.6);
    lamp.add(glass, capT, capB, lg);
    lamp.position.set(0.16, 1.38, 0);
    this.staff.add(pole, hook, lamp);
    this.staff.position.set(0.3, 0, 0.05);
    this.body.add(this.staff);

    this.lantern = new THREE.PointLight(0xffb15c, 6, 7, 1.8);
    this.lantern.position.set(0.46, 1.38, 0.05);
    this.body.add(this.lantern);

    // scarf ribbon
    const SEG = 14;
    const sg = new THREE.PlaneGeometry(0.11, 1, 1, SEG);
    this.scarf = new THREE.Mesh(
      sg,
      new THREE.MeshPhysicalMaterial({ color: 0xe8c77a, roughness: 0.7, sheen: 1, sheenColor: new THREE.Color(0xfff0c0), side: THREE.DoubleSide })
    );
    this.scarf.castShadow = true;
    this.scarf.frustumCulled = false;
    for (let i = 0; i <= SEG; i++) this.scarfPts.push(new THREE.Vector3());
    this.root.add(this.body);
    this.root.add(this.scarf);
  }

  /** world-space scarf anchor */
  private anchor = new THREE.Vector3();

  update(t: number, dt: number, moving: number) {
    this.speed01 += (moving - this.speed01) * Math.min(1, dt * 8);
    this.walkPhase += dt * 9 * this.speed01;
    const s = this.speed01;
    this.body.position.y = Math.abs(Math.sin(this.walkPhase)) * 0.06 * s + Math.sin(t * 2) * 0.008 * (1 - s);
    this.body.rotation.x = 0.12 * s;
    this.body.rotation.z = Math.sin(this.walkPhase) * 0.04 * s;
    this.staff.rotation.x = Math.sin(this.walkPhase) * 0.18 * s;
    this.lantern.intensity = 6 + Math.sin(t * 13) * 0.4 + Math.sin(t * 7.3) * 0.3;

    // scarf verlet-ish chain in local root space (root rotation applied by parent)
    this.anchor.set(0, 1.0 + this.body.position.y, -0.12);
    const pts = this.scarfPts;
    pts[0].copy(this.anchor);
    const segLen = 0.065;
    const wind = new THREE.Vector3(Math.sin(t * 1.3) * 0.2, 0, -0.6 - s * 1.6);
    for (let i = 1; i < pts.length; i++) {
      const target = pts[i - 1].clone().add(new THREE.Vector3(Math.sin(t * 6 + i * 0.6) * 0.012 * (1 + s * 2), -0.04 + s * 0.02, 0).add(wind.clone().multiplyScalar(0.05)));
      pts[i].lerp(target, Math.min(1, dt * 18));
      const d = pts[i].clone().sub(pts[i - 1]);
      d.setLength(segLen);
      pts[i].copy(pts[i - 1]).add(d);
      if (pts[i].y < 0.05) pts[i].y = 0.05;
    }
    const p = this.scarf.geometry.attributes.position as THREE.BufferAttribute;
    // PlaneGeometry rows from top (y=+0.5) to bottom; 2 verts per row
    const rows = pts.length;
    for (let r = 0; r < rows; r++) {
      const q = pts[r];
      const w = 0.055 * (1 - (r / rows) * 0.3);
      p.setXYZ(r * 2, q.x - w, q.y, q.z);
      p.setXYZ(r * 2 + 1, q.x + w, q.y, q.z);
    }
    p.needsUpdate = true;
    this.scarf.geometry.computeVertexNormals();
  }
}

/** 引路人 — the Guide: tall indigo-robed figure with a floating halo staff. */
export class Guide {
  root = new THREE.Group();
  private halo: THREE.Group;
  private orbs: THREE.Mesh[] = [];
  constructor(kit: Kit) {
    const robeMat = new THREE.MeshPhysicalMaterial({ color: 0x1d2244, roughness: 0.75, sheen: 1, sheenColor: new THREE.Color(0x6a78d0) });
    const robe = new THREE.Mesh(
      robeGeometry([
        [0, 0.02],
        [0.5, 0.02],
        [0.46, 0.2],
        [0.36, 0.7],
        [0.3, 1.2],
        [0.28, 1.36],
        [0.15, 1.46],
        [0, 1.48],
      ]),
      robeMat
    );
    robe.castShadow = true;
    const gold = kit.pbr("gold", 1);
    for (const y of [0.1, 0.95]) {
      const t = new THREE.Mesh(new THREE.TorusGeometry(y < 0.5 ? 0.47 : 0.33, 0.022, 8, 40), gold);
      t.rotation.x = Math.PI / 2;
      t.position.y = y;
      this.root.add(t);
    }
    const hood = new THREE.Mesh(new THREE.SphereGeometry(0.27, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.7), robeMat);
    hood.position.y = 1.62;
    hood.rotation.x = -0.3;
    hood.castShadow = true;
    const mask = new THREE.Mesh(new THREE.SphereGeometry(0.19, 24, 16, -Math.PI * 0.35, Math.PI * 0.7, Math.PI * 0.25, Math.PI * 0.5), new THREE.MeshStandardMaterial({ color: 0xf2ead8, roughness: 0.3, metalness: 0.2, emissive: 0x332a18, side: THREE.DoubleSide }));
    mask.position.set(0, 1.6, 0.04);
    mask.rotation.y = Math.PI / 2 - Math.PI / 2;
    const eyeMat = kit.emissive(0x9fc6ff, 5);
    for (const s of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.018, 8, 6), eyeMat);
      e.position.set(s * 0.065, 1.63, 0.225);
      this.root.add(e);
    }
    // staff
    const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.03, 2.3, 8), kit.pbr("wood", 0.3, { tint: 0x3a2a20 }));
    staff.position.set(0.48, 1.15, 0.1);
    staff.castShadow = true;
    this.halo = new THREE.Group();
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.014, 8, 48), kit.emissive(0xbcd4ff, 3));
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.01, 8, 48), kit.emissive(0xffe0a0, 3));
    const core = new THREE.Mesh(new THREE.IcosahedronGeometry(0.06, 1), kit.emissive(0xffffff, 6));
    const g = kit.glow(0xa8c4ff, 1.4, 0.6);
    this.halo.add(ring, ring2, core, g);
    this.halo.position.set(0.48, 2.45, 0.1);
    this.root.add(robe, hood, mask, staff, this.halo);
    for (let i = 0; i < 3; i++) {
      const o = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 8), kit.emissive(0xcfe0ff, 4));
      this.orbs.push(o);
      this.root.add(o);
    }
  }
  update(t: number) {
    this.halo.children[0].rotation.set(t * 0.9, t * 0.6, 0);
    this.halo.children[1].rotation.set(-t * 0.7, 0, t);
    this.halo.position.y = 2.45 + Math.sin(t * 1.5) * 0.05;
    this.orbs.forEach((o, i) => {
      const a = t * 0.8 + (i * Math.PI * 2) / 3;
      o.position.set(Math.cos(a) * 0.75, 1.1 + Math.sin(t * 1.3 + i) * 0.25, Math.sin(a) * 0.75);
    });
    this.root.position.y = Math.sin(t * 1.1) * 0.02;
  }
}
