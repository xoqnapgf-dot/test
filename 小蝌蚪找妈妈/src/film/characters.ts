import * as THREE from "three";
import {
  arc,
  extrude,
  eye,
  finShape,
  forkTail,
  leafShape,
  LOW_SPHERE,
  part,
  SPHERE,
  tailShape,
  toon,
  type TailDeform,
} from "./toon";
import { carpTex, frogTex, shellTex, tadTex } from "./textures";

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);
const blinkAt = (t: number, seed: number) => ((t * 0.27 + seed * 0.371) % 1) < 0.028;

function tail(len: number): TailDeform {
  return { kind: "tail", phase: { value: 0 }, amp: { value: 0.2 }, len: { value: len } };
}

/* ------------------------------------------------------------------ */
/* 小蝌蚪（可成长：后腿 → 前腿 → 变绿 → 尾巴缩短）                         */
/* ------------------------------------------------------------------ */
export type Growth = { swim: number; hind: number; front: number; tail: number; green: number; talk: number };

const TAD_DARK = new THREE.Color(0x3b4447);
const TAD_GREEN = new THREE.Color(0x6aa956);

export class Tadpole {
  readonly root = new THREE.Group();
  readonly body = new THREE.Group();
  private rig = new THREE.Group();
  private d = tail(1.3);
  private skin = toon(0xffffff, { map: tadTex(), rim: 0.75 });
  private tailGroup = new THREE.Group();
  private bellyWrap = new THREE.Group();
  private hind: THREE.Group[] = [];
  private front: THREE.Group[] = [];
  private eyes: THREE.Group[] = [];
  private mouth: THREE.Mesh;
  private tailSkin: THREE.MeshToonMaterial;

  constructor(readonly seed: number, size = 1) {
    this.root.add(this.body);
    this.body.add(this.rig);
    this.rig.scale.setScalar(size);
    const skin = this.skin;

    this.rig.add(part(SPHERE, skin, { s: [0.56, 0.47, 0.47] }));
    this.rig.add(part(SPHERE, skin, { s: [0.34, 0.3, 0.36], p: [0.26, -0.07, 0], line: 0.022 }));

    this.tailSkin = toon(0xffffff, { map: tadTex(), rim: 0.6, deform: this.d });
    const fin = toon(0x9daaa4, { rim: 0.35, deform: this.d });
    this.tailGroup.position.x = -0.34;
    this.tailGroup.add(part(extrude(tailShape(1.3, 0.26), 0.07), this.tailSkin, { line: 0.024, deform: this.d }));
    this.tailGroup.add(
      part(extrude(tailShape(1.38, 0.54), 0.024), fin, { p: [0.02, 0, -0.03], line: 0.018, deform: this.d, shadow: false }),
    );
    this.rig.add(this.tailGroup);

    this.bellyWrap.add(part(SPHERE, toon(0xe8e0bd, { rim: 0.3 }), { s: [0.44, 0.3, 0.42], p: [0.08, -0.2, 0], line: 0.02 }));
    this.rig.add(this.bellyWrap);

    [1, -1].forEach((sd) => {
      const e = eye(0.14, V(0.55, 0.25, sd));
      e.position.set(0.3, 0.18, sd * 0.33);
      this.rig.add(e);
      this.eyes.push(e);
    });

    this.mouth = arc(0.075, 0.014, Math.PI * 0.85);
    this.mouth.position.set(0.52, -0.1, 0.24);
    this.mouth.rotation.y = 0.55;
    this.rig.add(this.mouth);

    const cheek = new THREE.Mesh(
      new THREE.CircleGeometry(0.07, 18),
      new THREE.MeshBasicMaterial({ color: 0xe08c80, transparent: true, opacity: 0.55 }),
    );
    cheek.position.set(0.42, -0.02, 0.37);
    cheek.rotation.y = 0.55;
    this.rig.add(cheek);

    [1, -1].forEach((sd) => {
      this.hind.push(this.leg(false, sd));
      this.front.push(this.leg(true, sd));
    });
  }

  private leg(front: boolean, sd: number) {
    const g = new THREE.Group();
    const s = this.skin;
    if (front) {
      g.add(part(LOW_SPHERE, s, { s: [0.08, 0.15, 0.08], p: [0, -0.08, 0], line: 0.016 }));
      g.add(part(LOW_SPHERE, s, { s: [0.05, 0.1, 0.05], p: [0.03, -0.22, 0], line: 0.014 }));
      g.add(part(LOW_SPHERE, s, { s: [0.1, 0.028, 0.08], p: [0.07, -0.31, 0], line: 0.012 }));
      g.position.set(0.24, -0.26, sd * 0.25);
    } else {
      g.add(part(LOW_SPHERE, s, { s: [0.2, 0.1, 0.1], p: [-0.12, 0, 0], line: 0.018 }));
      g.add(part(LOW_SPHERE, s, { s: [0.18, 0.065, 0.065], p: [-0.06, -0.12, 0], r: [0, 0, 0.6], line: 0.015 }));
      g.add(part(LOW_SPHERE, s, { s: [0.14, 0.03, 0.1], p: [0.09, -0.2, 0], line: 0.012 }));
      g.position.set(-0.24, -0.24, sd * 0.28);
    }
    g.scale.setScalar(0.001);
    this.rig.add(g);
    return g;
  }

  update(t: number, k: Growth) {
    const sw = k.swim;
    this.d.phase.value = t * (8.5 + (this.seed % 3) * 0.9) + this.seed;
    this.d.amp.value = 0.08 + 0.22 * sw * (0.35 + 0.65 * k.tail);
    this.rig.rotation.z = Math.sin(t * 8.5 + this.seed + 1.2) * 0.045 * sw;
    this.rig.position.y = Math.sin(t * 2.1 + this.seed) * 0.03;

    const kick = Math.sin(t * 6 + this.seed) * 0.35 * sw;
    this.hind.forEach((l) => {
      l.scale.setScalar(Math.max(0.001, k.hind));
      l.rotation.z = kick * k.hind * (1 - k.tail * 0.5);
    });
    this.front.forEach((l) => {
      l.scale.setScalar(Math.max(0.001, k.front));
      l.rotation.z = -kick * 0.5 * k.front;
    });

    const tk = Math.max(0.001, k.tail);
    this.tailGroup.scale.set(tk, 0.35 + 0.65 * tk, 1);

    this.skin.color.copy(TAD_DARK).lerp(TAD_GREEN, k.green);
    this.tailSkin.color.copy(this.skin.color);
    this.bellyWrap.scale.setScalar(Math.max(0.001, k.green));

    const blink = blinkAt(t, this.seed) ? 0.1 : 1;
    const es = 1 + k.green * 0.35;
    this.eyes.forEach((e) => e.scale.set(es, es * blink, es));
    this.mouth.scale.set(1, 1 + k.talk * (0.6 + Math.sin(t * 16 + this.seed) * 0.6), 1);
  }
}

/* ------------------------------------------------------------------ */
/* 鲤鱼                                                                */
/* ------------------------------------------------------------------ */
export class Carp {
  readonly root = new THREE.Group();
  private rig = new THREE.Group();
  private d = tail(1.05);
  private pecs: THREE.Group[] = [];
  private eyes: THREE.Group[] = [];
  private mouth: THREE.Group;

  constructor(size = 1, private seed = 0) {
    this.root.add(this.rig);
    this.rig.scale.setScalar(size);
    const skin = toon(0xffffff, { map: carpTex(), rim: 0.6 });
    const finA = toon(0xd4552a, { rim: 0.5 });
    const finB = toon(0xf09a4e, { rim: 0.5 });

    this.rig.add(part(SPHERE, skin, { s: [1.45, 0.72, 0.5] }));
    this.rig.add(part(SPHERE, skin, { s: [0.62, 0.56, 0.45], p: [0.92, 0.02, 0] }));
    this.rig.add(part(SPHERE, toon(0xf8dc9f, { rim: 0.3 }), { s: [1.15, 0.4, 0.43], p: [0.12, -0.27, 0], line: 0.02 }));

    const tg = new THREE.Group();
    tg.position.x = -1.3;
    tg.add(part(extrude(forkTail(1.05, 0.72), 0.04), toon(0xd9582a, { rim: 0.5, deform: this.d }), { line: 0.024, deform: this.d }));
    this.rig.add(tg);

    this.rig.add(part(extrude(finShape(1.3, 0.6), 0.035), finA, { p: [-0.78, 0.55, 0], line: 0.02 }));
    this.rig.add(part(extrude(finShape(0.55, 0.3), 0.03), finA, { p: [-0.85, -0.5, 0], r: [Math.PI, 0, 0], line: 0.018 }));

    [1, -1].forEach((sd) => {
      const pv = new THREE.Group();
      pv.position.set(0.52, -0.3, sd * 0.4);
      pv.add(part(extrude(leafShape(0.55, 0.2), 0.03), finB, { r: [0, 0, -0.9], line: 0.018 }));
      pv.rotation.y = sd * -0.5;
      this.rig.add(pv);
      this.pecs.push(pv);

      const e = eye(0.15, V(0.6, 0.18, sd));
      e.position.set(1.12, 0.18, sd * 0.33);
      this.rig.add(e);
      this.eyes.push(e);

      const gill = arc(0.34, 0.013, 1.5, 0x7a2e18);
      gill.rotation.z = -Math.PI / 2;
      gill.position.set(0.62, 0.0, sd * 0.44);
      this.rig.add(gill);

      const curve = new THREE.CatmullRomCurve3([V(1.44, -0.12, sd * 0.12), V(1.56, -0.3, sd * 0.2), V(1.46, -0.52, sd * 0.26)]);
      this.rig.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.018, 6), new THREE.MeshBasicMaterial({ color: 0x6b2c16 })));
    });

    this.mouth = new THREE.Group();
    this.mouth.position.set(1.52, -0.08, 0);
    this.mouth.add(part(new THREE.TorusGeometry(0.11, 0.045, 10, 24), toon(0xb2472a), { r: [0, Math.PI / 2, 0], line: 0.014 }));
    this.rig.add(this.mouth);
  }

  update(t: number, talk: number, swim: number) {
    this.d.phase.value = t * (4.5 + swim * 3) + this.seed;
    this.d.amp.value = 0.14 + 0.14 * swim;
    this.rig.position.y = Math.sin(t * 1.3 + this.seed) * 0.05;
    this.rig.rotation.z = Math.sin(t * 1.1 + this.seed) * 0.03;
    this.pecs.forEach((p, i) => (p.rotation.z = Math.sin(t * 5 + i + this.seed) * 0.3));
    const m = 1 + talk * (0.35 + Math.sin(t * 14) * 0.35) + Math.sin(t * 3 + this.seed) * 0.08;
    this.mouth.scale.set(1, m, m);
    const b = blinkAt(t, this.seed + 3) ? 0.12 : 1;
    this.eyes.forEach((e) => (e.scale.y = b));
  }
}

/* ------------------------------------------------------------------ */
/* 乌龟                                                                */
/* ------------------------------------------------------------------ */
export class Turtle {
  readonly root = new THREE.Group();
  private rig = new THREE.Group();
  private head = new THREE.Group();
  private flippers: { pv: THREE.Group; base: number }[] = [];
  private eyes: THREE.Group[] = [];

  constructor() {
    this.root.add(this.rig);
    const skin = toon(0x8eaa6e, { rim: 0.5 });
    const shellGeo = new THREE.SphereGeometry(1, 56, 24, 0, Math.PI * 2, 0, Math.PI * 0.5);
    this.rig.add(part(shellGeo, toon(0xffffff, { map: shellTex(), rim: 0.55 }), { s: [1.5, 0.82, 1.2], p: [0, 0.05, 0], line: 0.03 }));
    this.rig.add(part(new THREE.TorusGeometry(1, 0.075, 10, 64), toon(0x3d5030), { s: [1.5, 1.2, 1], r: [Math.PI / 2, 0, 0], p: [0, 0.05, 0], line: 0.02 }));
    this.rig.add(part(SPHERE, toon(0xd4bf86, { rim: 0.3 }), { s: [1.38, 0.2, 1.08], p: [0, 0.02, 0], line: 0.02 }));
    this.rig.add(part(SPHERE, skin, { s: [0.52, 0.25, 0.25], p: [1.42, 0.12, 0] }));

    this.head.position.set(1.84, 0.2, 0);
    this.head.add(part(SPHERE, skin, { s: [0.42, 0.33, 0.33] }));
    [1, -1].forEach((sd) => {
      const e = eye(0.1, V(0.7, 0.3, sd));
      e.position.set(0.18, 0.12, sd * 0.23);
      this.head.add(e);
      this.eyes.push(e);
      const m = arc(0.13, 0.012, 1.7);
      m.position.set(0.24, -0.08, sd * 0.25);
      m.rotation.y = sd * 0.5;
      this.head.add(m);
    });
    this.rig.add(this.head);

    const fg = extrude(leafShape(0.95, 0.3), 0.07);
    [
      [0.95, 1.0, -0.8],
      [0.95, -1.0, 0.8],
      [-0.95, 0.95, -2.35],
      [-0.95, -0.95, 2.35],
    ].forEach(([x, z, yaw]) => {
      const pv = new THREE.Group();
      pv.position.set(x, 0.02, z);
      pv.rotation.y = yaw;
      pv.add(part(fg, skin, { r: [-Math.PI / 2, 0, 0], line: 0.02 }));
      this.rig.add(pv);
      this.flippers.push({ pv, base: yaw });
    });
    this.rig.add(part(new THREE.ConeGeometry(0.12, 0.42, 12), skin, { p: [-1.52, 0.06, 0], r: [0, 0, Math.PI / 2], line: 0.016 }));
  }

  update(t: number, talk: number, paddle: number) {
    this.flippers.forEach(({ pv, base }, i) => {
      pv.rotation.y = base + Math.sin(t * 2.2 + i * 1.7) * (0.12 + paddle * 0.35);
      pv.rotation.x = Math.sin(t * 2.2 + i * 1.7 + 1) * (0.05 + paddle * 0.2);
    });
    this.head.position.x = 1.84 + Math.sin(t * 0.9) * 0.05 + talk * 0.08;
    this.head.rotation.z = Math.sin(t * 9) * talk * 0.07 + Math.sin(t * 0.7) * 0.05;
    this.rig.position.y = Math.sin(t * 0.8) * 0.02 + paddle * Math.sin(t * 1.4) * 0.08;
    const b = blinkAt(t, 7) ? 0.1 : 1;
    this.eyes.forEach((e) => (e.scale.y = b));
  }
}

/* ------------------------------------------------------------------ */
/* 青蛙妈妈                                                             */
/* ------------------------------------------------------------------ */
export class Frog {
  readonly root = new THREE.Group();
  private rig = new THREE.Group();
  private headG = new THREE.Group();
  private sac = new THREE.Group();
  private eyes: THREE.Group[] = [];

  constructor(size = 1) {
    this.root.add(this.rig);
    this.rig.scale.setScalar(size);
    const skin = toon(0xffffff, { map: frogTex(), rim: 0.6 });
    const cream = toon(0xf2ebd2, { rim: 0.3 });

    this.rig.add(part(SPHERE, skin, { s: [0.95, 0.7, 0.82], p: [-0.1, 0.66, 0], r: [0, 0, -0.35] }));
    this.rig.add(part(SPHERE, cream, { s: [0.66, 0.56, 0.66], p: [0.3, 0.56, 0], r: [0, 0, -0.35], line: 0.02 }));

    this.headG.position.set(0.6, 1.12, 0);
    this.rig.add(this.headG);
    const H = this.headG;
    H.add(part(SPHERE, skin, { s: [0.78, 0.5, 0.74] }));
    H.add(part(SPHERE, cream, { s: [0.62, 0.3, 0.62], p: [0.18, -0.17, 0], line: 0.02 }));
    [1, -1].forEach((sd) => {
      H.add(part(SPHERE, skin, { s: [0.27, 0.27, 0.27], p: [0.12, 0.36, sd * 0.36] }));
      const e = eye(0.22, V(1, 0.1, sd * 0.55), 0x13201f, 0.5);
      e.position.set(0.2, 0.43, sd * 0.38);
      H.add(e);
      this.eyes.push(e);
      const ck = new THREE.Mesh(
        new THREE.CircleGeometry(0.1, 20),
        new THREE.MeshBasicMaterial({ color: 0xf0a096, transparent: true, opacity: 0.65 }),
      );
      ck.position.set(0.62, 0.05, sd * 0.43);
      ck.rotation.y = sd > 0 ? 0.64 : Math.PI - 0.64;
      H.add(ck);
      const n = new THREE.Mesh(LOW_SPHERE, new THREE.MeshBasicMaterial({ color: 0x1b2425 }));
      n.scale.setScalar(0.028);
      n.position.set(0.76, 0.22, sd * 0.1);
      H.add(n);
    });
    const smileGeo = new THREE.TorusGeometry(0.42, 0.027, 8, 40, Math.PI * 0.72);
    smileGeo.rotateZ(-Math.PI / 2 - Math.PI * 0.36);
    smileGeo.rotateY(Math.PI / 2);
    const smile = new THREE.Mesh(smileGeo, new THREE.MeshBasicMaterial({ color: 0x1b2425 }));
    smile.position.set(0.71, 0.14, 0);
    H.add(smile);

    this.sac.position.set(1.0, 0.84, 0);
    this.sac.add(part(SPHERE, toon(0xfbf4de, { rim: 0.4 }), { s: [0.32, 0.26, 0.38], line: 0.02 }));
    this.sac.scale.setScalar(0.001);
    this.rig.add(this.sac);

    const foot = extrude(leafShape(0.55, 0.24), 0.035);
    [1, -1].forEach((sd) => {
      this.rig.add(part(SPHERE, skin, { s: [0.12, 0.34, 0.12], p: [0.98, 0.35, sd * 0.42], r: [0, 0, 0.25] }));
      this.rig.add(part(SPHERE, skin, { s: [0.18, 0.05, 0.14], p: [1.1, 0.04, sd * 0.47], line: 0.016 }));
      this.rig.add(part(SPHERE, skin, { s: [0.62, 0.34, 0.3], p: [-0.3, 0.34, sd * 0.62], r: [0, 0, 0.3] }));
      this.rig.add(part(SPHERE, skin, { s: [0.5, 0.14, 0.16], p: [0.05, 0.12, sd * 0.8], line: 0.018 }));
      this.rig.add(part(foot, skin, { p: [0.22, 0.03, sd * 0.84], r: [-Math.PI / 2, 0, sd * 0.3], line: 0.016 }));
    });
  }

  update(t: number, talk: number, croak: number) {
    this.rig.scale.y = this.rig.scale.x * (1 + Math.sin(t * 2.2) * 0.015);
    this.headG.rotation.z = Math.sin(t * 7) * talk * 0.06 + Math.sin(t * 0.8) * 0.03;
    const s = 0.001 + croak * (0.5 + 0.7 * Math.max(0, Math.sin(t * 8)));
    this.sac.scale.setScalar(s);
    const b = blinkAt(t, 11) ? 0.1 : 1;
    this.eyes.forEach((e) => (e.scale.y = b));
  }
}

/* ------------------------------------------------------------------ */
/* 卵团                                                                */
/* ------------------------------------------------------------------ */
export class Eggs {
  readonly root = new THREE.Group();
  readonly offsets: THREE.Vector3[] = [];
  private eggs: { g: THREE.Group; embryo: THREE.Group }[] = [];

  constructor(count = 14) {
    const jelly = toon(0xe6f2da, { rim: 1 });
    jelly.transparent = true;
    jelly.opacity = 0.42;
    jelly.depthWrite = false;
    const dark = toon(0x2e3639, { rim: 0.5 });
    const tg = extrude(tailShape(0.16, 0.06), 0.02);
    for (let i = 0; i < count; i++) {
      const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
      const th = Math.PI * (1 + Math.sqrt(5)) * i;
      const r = 0.48;
      const o = V(Math.cos(th) * Math.sin(phi) * r * 1.2, Math.cos(phi) * r * 0.8, Math.sin(th) * Math.sin(phi) * r);
      this.offsets.push(o);
      const g = new THREE.Group();
      g.position.copy(o);
      g.add(part(SPHERE, jelly, { s: [0.2, 0.2, 0.2], line: 0.012, shadow: false }));
      const em = new THREE.Group();
      em.add(part(LOW_SPHERE, dark, { s: [0.075, 0.068, 0.068], line: 0.01 }));
      em.add(part(tg, dark, { p: [-0.05, 0, 0], r: [0, 0, -0.9], line: 0.008 }));
      g.add(em);
      this.root.add(g);
      this.eggs.push({ g, embryo: em });
    }
  }

  update(t: number) {
    const hatch = Math.min(1, Math.max(0, (t - 8.4) / 1.3));
    const wig = Math.min(1, Math.max(0, (t - 4.8) / 1.6));
    this.eggs.forEach(({ g, embryo }, i) => {
      const s = Math.max(0.001, 1 - hatch * (1.1 - (i % 3) * 0.05));
      g.scale.setScalar(s + Math.sin(t * 7 + i) * 0.03 * wig * (1 - hatch));
      embryo.rotation.z = Math.sin(t * (6 + (i % 4)) + i) * 0.5 * wig;
      embryo.scale.setScalar(0.7 + 0.3 * Math.min(1, t / 8));
    });
    this.root.visible = hatch < 1;
    this.root.rotation.y = Math.sin(t * 0.4) * 0.15;
  }
}

/* ------------------------------------------------------------------ */
/* 蜻蜓                                                                */
/* ------------------------------------------------------------------ */
export class Dragonfly {
  readonly root = new THREE.Group();
  private wings: THREE.Group[] = [];

  constructor() {
    const blue = toon(0x3c7fbf, { rim: 0.7 });
    const deep = toon(0x28507a, { rim: 0.5 });
    this.root.add(part(LOW_SPHERE, deep, { s: [0.13, 0.12, 0.14], p: [0.2, 0, 0], line: 0.012 }));
    this.root.add(part(LOW_SPHERE, blue, { s: [0.16, 0.1, 0.1], line: 0.012 }));
    this.root.add(part(new THREE.CylinderGeometry(0.032, 0.045, 1.0, 10), blue, { p: [-0.6, 0, 0], r: [0, 0, Math.PI / 2], line: 0.01 }));
    const wm = toon(0xe4f6ff, { rim: 0.8 });
    wm.transparent = true;
    wm.opacity = 0.5;
    wm.depthWrite = false;
    const wg = extrude(leafShape(0.75, 0.12), 0.008);
    [
      [0.04, 1],
      [0.04, -1],
      [-0.12, 1],
      [-0.12, -1],
    ].forEach(([x, sd]) => {
      const pv = new THREE.Group();
      pv.position.set(x, 0.06, 0);
      pv.rotation.y = sd > 0 ? -Math.PI / 2 + 0.15 : Math.PI / 2 - 0.15;
      pv.add(part(wg, wm, { r: [-Math.PI / 2, 0, 0], line: 0.006, shadow: false }));
      this.root.add(pv);
      this.wings.push(pv);
    });
  }

  update(t: number) {
    this.wings.forEach((w, i) => (w.rotation.x = Math.sin(t * 55 + (i % 2) * 1.4) * 0.45));
  }
}
