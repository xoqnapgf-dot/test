import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { AIS } from "./data";
import { FACE_N } from "./cube";
import { World, geo, rng, TONES } from "./worlds";
import { softShadowGeo, softShadowTexture } from "./textures";

// ---------------- walk graph on the island streets ----------------
const G4 = [-1.29, -0.43, 0.43, 1.29];
const G7 = [-1.29, -0.86, -0.43, 0, 0.43, 0.86, 1.29];
const inG4 = (v: number) => G4.some((g) => Math.abs(g - v) < 1e-3);
const NODES: { x: number; z: number; ok: boolean; nb: number[] }[] = [];
for (let i = 0; i < 7; i++)
  for (let j = 0; j < 7; j++) {
    const x = G7[i],
      z = G7[j];
    NODES.push({ x, z, ok: inG4(x) || inG4(z), nb: [] });
  }
for (let i = 0; i < 7; i++)
  for (let j = 0; j < 7; j++) {
    const id = i * 7 + j;
    if (!NODES[id].ok) continue;
    if (i < 6 && NODES[id + 7].ok && inG4(G7[j])) {
      NODES[id].nb.push(id + 7);
      NODES[id + 7].nb.push(id);
    }
    if (j < 6 && NODES[id + 1].ok && inG4(G7[i])) {
      NODES[id].nb.push(id + 1);
      NODES[id + 1].nb.push(id);
    }
  }
const VALID = NODES.map((n, i) => (n.ok ? i : -1)).filter((i) => i >= 0);
function nodeAt(x: number, z: number) {
  let best = VALID[0],
    bd = 1e9;
  for (const i of VALID) {
    const d = (NODES[i].x - x) ** 2 + (NODES[i].z - z) ** 2;
    if (d < bd) {
      bd = d;
      best = i;
    }
  }
  return best;
}
function bfs(a: number, b: number): number[] {
  if (a === b) return [];
  const prev = new Map<number, number>();
  const q = [a];
  prev.set(a, -1);
  while (q.length) {
    const c = q.shift()!;
    if (c === b) break;
    for (const n of NODES[c].nb)
      if (!prev.has(n)) {
        prev.set(n, c);
        q.push(n);
      }
  }
  if (!prev.has(b)) return [];
  const path: number[] = [];
  let c = b;
  while (c !== a) {
    path.unshift(c);
    c = prev.get(c)!;
  }
  return path;
}
const GATHER = [
  [-0.43, -0.43],
  [0, -0.43],
  [0.43, -0.43],
  [0.43, 0],
  [0.43, 0.43],
  [0, 0.43],
  [-0.43, 0.43],
  [-0.43, 0],
].map(([x, z]) => nodeAt(x, z));

// ---------------- passages ----------------
const tubeVert = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
void main(){ vUv = uv; vec4 wp = modelMatrix * vec4(position, 1.0); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`;
const tubeFrag = /* glsl */ `
varying vec2 vUv; varying vec3 vN; varying vec3 vV;
uniform vec3 uA; uniform vec3 uB; uniform float uTime; uniform float uSeed;
void main(){
  float s = vUv.x;
  vec3 col = mix(uA, uB, smoothstep(0.0, 1.0, s));
  float p1 = fract(uTime * 0.035 + uSeed);
  float p2 = fract(-uTime * 0.028 + uSeed * 1.7);
  float bead = exp(-pow((s - p1) * 70.0, 2.0)) + 0.7 * exp(-pow((s - p2) * 70.0, 2.0));
  float fres = 1.0 - abs(dot(normalize(vN), normalize(vV)));
  float ends = smoothstep(0.0, 0.03, s) * smoothstep(1.0, 0.97, s);
  float a = (0.14 + 0.2 * fres + 0.6 * bead) * ends;
  col = mix(col, vec3(1.0), bead * 0.35);
  gl_FragColor = vec4(col, a);
}`;

export class Passage {
  a: number;
  b: number;
  curve: THREE.CatmullRomCurve3;
  length: number;
  dirA: THREE.Vector3; // local direction (in world A) toward B
  dirB: THREE.Vector3;
  uniforms: Record<string, THREE.IUniform>;
  constructor(a: World, b: World, scene: THREE.Object3D, idx: number) {
    this.a = a.ai;
    this.b = b.ai;
    const na = a.n,
      nb = b.n;
    const inv = (w: World, d: THREE.Vector3) => {
      const v = d.clone().applyQuaternion(w.group.quaternion.clone().invert());
      return new THREE.Vector3(Math.round(v.x), 0, Math.round(v.z));
    };
    this.dirA = inv(a, nb);
    this.dirB = inv(b, na);
    const pa = a.toWorld(this.portalLocal(0), new THREE.Vector3());
    const pb = b.toWorld(this.portalLocal(1), new THREE.Vector3());
    const mid = na.clone().add(nb).normalize().multiplyScalar(7.9);
    const p1 = pa.clone().addScaledVector(nb, 0.8).addScaledVector(na, 0.3);
    const p3 = pb.clone().addScaledVector(na, 0.8).addScaledVector(nb, 0.3);
    this.curve = new THREE.CatmullRomCurve3([pa, p1, mid, p3, pb], false, "centripetal");
    this.length = this.curve.getLength();
    this.uniforms = {
      uA: { value: new THREE.Color(AIS[a.ai].accent) },
      uB: { value: new THREE.Color(AIS[b.ai].accent) },
      uTime: { value: 0 },
      uSeed: { value: idx * 0.137 },
    };
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(this.curve, 180, 0.011, 6, false),
      new THREE.ShaderMaterial({ vertexShader: tubeVert, fragmentShader: tubeFrag, uniforms: this.uniforms, transparent: true, depthWrite: false })
    );
    tube.renderOrder = 1;
    scene.add(tube);
    // portal rings
    const rg = geo("portal", () => new THREE.TorusGeometry(0.075, 0.007, 8, 40));
    const mk = (pos: THREE.Vector3, tan: THREE.Vector3, color: string) => {
      const m = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 }));
      m.position.copy(pos);
      m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tan.clone().normalize());
      scene.add(m);
    };
    mk(pa, this.curve.getTangentAt(0), AIS[b.ai].accent);
    mk(pb, this.curve.getTangentAt(1), AIS[a.ai].accent);
    // waystones
    const og = geo("way", () => new THREE.OctahedronGeometry(0.028, 0));
    for (const s of [0.33, 0.67]) {
      const c = new THREE.Color(AIS[a.ai].accent).lerp(new THREE.Color(AIS[b.ai].accent), s);
      const m = new THREE.Mesh(og, new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.55 }));
      m.position.copy(this.curve.getPointAt(s));
      m.userData.spin = true;
      scene.add(m);
      wayStones.push(m);
    }
  }
  portalLocal(end: 0 | 1) {
    const d = end === 0 ? this.dirA : this.dirB;
    return new THREE.Vector3(d.x * 1.66, 0.12, d.z * 1.66);
  }
  rimNode(end: 0 | 1) {
    const d = end === 0 ? this.dirA : this.dirB;
    return nodeAt(d.x * 1.29, d.z * 1.29);
  }
}
const wayStones: THREE.Mesh[] = [];

// ---------------- creatures ----------------
type State = "walk" | "toPortal" | "portalWait" | "travel" | "fly";

interface Creature {
  species: number;
  flyer: boolean;
  obj: THREE.Group;
  head: THREE.Object3D | null;
  parts: THREE.Object3D[];
  tint: { m: THREE.MeshStandardMaterial; base: THREE.Color }[];
  halo: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  world: number;
  state: State;
  node: number;
  path: number[];
  from: THREE.Vector3;
  to: THREE.Vector3;
  segT: number;
  wait: number;
  pos: THREE.Vector3; // local (in world) logical position
  disp: THREE.Vector3; // smoothed local position
  heading: number;
  vel: THREE.Vector3;
  target: THREE.Vector3;
  targetTimer: number;
  passage: Passage | null;
  dirSign: number;
  s: number;
  lateral: number;
  infl: number[];
  phase: number;
  nod: number;
  nodCool: number;
  migrate: number;
  exitStage: number;
  gather: number;
  meet: number; // 0 none, 1 scripted, 2 met
  meetPause: number;
  lastPrev: number;
  awayTime: number;
  shadow: THREE.Mesh | null;
}

const UP = new THREE.Vector3(0, 1, 0);
const tmpV = new THREE.Vector3();
const tmpV2 = new THREE.Vector3();
const tmpQ = new THREE.Quaternion();
const tmpM = new THREE.Matrix4();

export class Life {
  worlds: World[];
  passages: Passage[] = [];
  creatures: Creature[] = [];
  root = new THREE.Group();
  drops: { m: THREE.Mesh; p: Passage; s: number; dir: number; delay: number; speed: number }[] = [];
  meetTimer = 45;
  meetPair: [Creature, Creature] | null = null;
  meetPassage: Passage | null = null;
  meetAge = 0;
  shadowGeo = softShadowGeo();
  shadowMat = new THREE.MeshBasicMaterial({
    map: softShadowTexture(),
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
    toneMapped: false,
  });

  constructor(worlds: World[], scene: THREE.Scene) {
    this.worlds = worlds;
    scene.add(this.root);
    wayStones.length = 0;
    let idx = 0;
    for (let i = 0; i < 6; i++)
      for (let j = i + 1; j < 6; j++) {
        if (Math.abs(FACE_N[i].dot(FACE_N[j])) > 0.5) continue; // opposite faces: no thread
        this.passages.push(new Passage(worlds[i], worlds[j], this.root, idx++));
      }
    const R = rng(2026);
    for (let sp = 0; sp < 6; sp++)
      for (let k = 0; k < 8; k++) this.creatures.push(this.spawn(sp, R, k));
    // distillation droplets: GPT -> DeepSeek, Claude -> DeepSeek
    const cu = new THREE.MeshStandardMaterial({ color: "#c47b48", roughness: 0.3, metalness: 0.9 });
    const dg = geo("drop", () => new THREE.SphereGeometry(0.02, 10, 8));
    for (const src of [1, 0]) {
      const p = this.passages.find((q) => (q.a === src && q.b === 4) || (q.a === 4 && q.b === src))!;
      const dir = p.a === 4 ? -1 : 1;
      for (let i = 0; i < 3; i++) {
        const m = new THREE.Mesh(dg, cu);
        m.scale.set(1, 1, 1.5);
        this.root.add(m);
        this.drops.push({ m, p, s: dir > 0 ? 0 : 1, dir, delay: i * 9 + R() * 6, speed: 0.016 + R() * 0.006 });
      }
    }
  }

  // ---------- species models ----------
  private model(sp: number, special: boolean) {
    const g = new THREE.Group();
    const parts: THREE.Object3D[] = [];
    const tint: { m: THREE.MeshStandardMaterial; base: THREE.Color }[] = [];
    let head: THREE.Object3D | null = null;
    const M = (color: string, rough = 0.6, metal = 0, emissive?: string, ei = 0, tintable = false) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal });
      if (emissive) {
        m.emissive.set(emissive);
        m.emissiveIntensity = ei;
      }
      if (tintable) tint.push({ m, base: new THREE.Color(color) });
      return m;
    };
    const add = (parent: THREE.Object3D, gg: THREE.BufferGeometry, m: THREE.Material, s: number[], p: number[]) => {
      const o = new THREE.Mesh(gg, m);
      o.scale.set(s[0], s[1], s[2]);
      o.position.set(p[0], p[1], p[2]);
      parent.add(o);
      return o;
    };
    const sph = geo("csph", () => new THREE.SphereGeometry(1, 16, 12));
    const cyl = geo("ccyl", () => new THREE.CylinderGeometry(1, 1, 1, 10));
    const box = geo("cbox", () => new THREE.BoxGeometry(1, 1, 1));
    if (sp === 0) {
      const robe = M("#b9573a", 0.8, 0, undefined, 0, true);
      const hood = M("#97452d", 0.8, 0, undefined, 0, true);
      const skin = M("#f0dcc4", 0.7);
      const book = M("#f3e9d6", 0.6);
      add(g, geo("robe", () => new THREE.CylinderGeometry(0.028, 0.042, 0.085, 10)), robe, [1, 1, 1], [0, 0.0425, 0]);
      head = new THREE.Group();
      head.position.y = 0.098;
      add(head, sph, skin, [0.025, 0.026, 0.025], [0, 0.006, 0.004]);
      add(head, geo("hood", () => new THREE.SphereGeometry(1, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.62)), hood, [0.031, 0.034, 0.031], [0, 0.004, -0.004]);
      g.add(head);
      add(g, box, book, [0.026, 0.018, 0.006], [0, 0.058, 0.032]);
    } else if (sp === 1) {
      const por = M("#f2f3ef", 0.3, 0, undefined, 0, true);
      const dark = M("#15181a", 0.4);
      const teal = M("#10a37f", 0.4, 0, "#10a37f", 0.9);
      const grey = M("#9aa09d", 0.5, 0.3);
      add(g, geo("botT", () => new RoundedBoxGeometry(0.058, 0.055, 0.048, 2, 0.014)), por, [1, 1, 1], [0, 0.055, 0]);
      add(g, cyl, grey, [0.008, 0.028, 0.008], [-0.014, 0.014, 0]);
      add(g, cyl, grey, [0.008, 0.028, 0.008], [0.014, 0.014, 0]);
      head = new THREE.Group();
      head.position.y = 0.1;
      add(head, geo("botH", () => new RoundedBoxGeometry(0.052, 0.042, 0.046, 2, 0.014)), por, [1, 1, 1], [0, 0.006, 0]);
      add(head, box, dark, [0.042, 0.016, 0.004], [0, 0.008, 0.023]);
      add(head, box, teal, [0.007, 0.005, 0.002], [-0.01, 0.008, 0.026]);
      add(head, box, teal, [0.007, 0.005, 0.002], [0.01, 0.008, 0.026]);
      g.add(head);
    } else if (sp === 3) {
      const shell = M("#1c1d22", 0.3, 0.85, undefined, 0, true);
      const eye = M("#ffffff", 0.3, 0, "#e8eeff", 1.2);
      const leg = M("#2c2e35", 0.5, 0.6);
      add(g, sph, shell, [0.042, 0.024, 0.056], [0, 0.034, 0]);
      add(g, box, eye, [0.03, 0.005, 0.004], [0, 0.04, 0.052]);
      for (let i = 0; i < 6; i++) {
        const side = i < 3 ? -1 : 1;
        const z = ((i % 3) - 1) * 0.03;
        const piv = new THREE.Group();
        piv.position.set(side * 0.03, 0.03, z);
        add(piv, box, leg, [0.04, 0.004, 0.004], [side * 0.018, -0.012, 0]).rotation.z = side * 0.7;
        g.add(piv);
        parts.push(piv);
      }
    } else if (sp === 2) {
      const a = M("#a9c4ff", 0.3, 0, "#8ab4ff", 0.9, true);
      const b = M("#ffc3dc", 0.3, 0, "#f4a6c8", 0.9, true);
      const p1 = add(g, sph, a, [0.022, 0.022, 0.022], [0.035, 0, 0]);
      const p2 = add(g, sph, b, [0.02, 0.02, 0.02], [-0.035, 0, 0]);
      parts.push(p1, p2);
    } else if (sp === 4) {
      const body = M("#4d6bfe", 0.4, 0.1, undefined, 0, true);
      const belly = M("#e9f0ff", 0.5);
      add(g, sph, body, [0.034, 0.03, 0.064], [0, 0, 0]);
      add(g, sph, belly, [0.028, 0.018, 0.054], [0, -0.013, -0.004]);
      const tail = new THREE.Group();
      tail.position.set(0, 0.004, -0.058);
      add(tail, sph, body, [0.014, 0.012, 0.03], [0, 0, -0.02]);
      add(tail, box, body, [0.05, 0.004, 0.018], [0, 0.002, -0.045]);
      g.add(tail);
      parts.push(tail);
      add(g, sph, M("#0b1640", 0.5), [0.004, 0.004, 0.004], [0.022, 0.008, 0.042]);
      add(g, sph, M("#0b1640", 0.5), [0.004, 0.004, 0.004], [-0.022, 0.008, 0.042]);
    } else {
      const dome = M("#8c74f5", 0.35, 0, "#b49cff", 0.35, true);
      const ten = M("#d8ccff", 0.5);
      const d = add(g, geo("dome", () => new THREE.SphereGeometry(1, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2)), dome, [0.042, 0.036, 0.042], [0, 0, 0]);
      parts.push(d);
      for (let i = 0; i < 4; i++) {
        const piv = new THREE.Group();
        const a = (i / 4) * Math.PI * 2 + 0.4;
        piv.position.set(Math.cos(a) * 0.022, 0, Math.sin(a) * 0.022);
        add(piv, cyl, ten, [0.003, 0.06, 0.003], [0, -0.03, 0]);
        g.add(piv);
        parts.push(piv);
      }
      if (special) {
        const ink = M("#1a1240", 0.5);
        add(g, sph, ink, [0.006, 0.007, 0.004], [-0.014, 0.018, 0.036]);
        add(g, sph, ink, [0.006, 0.007, 0.004], [0.014, 0.018, 0.036]);
        const w = add(g, geo("qw", () => new THREE.TorusGeometry(0.006, 0.0018, 4, 10, Math.PI)), ink, [1, 1, 1], [-0.006, 0.008, 0.039]);
        w.rotation.z = Math.PI;
        const w2 = add(g, geo("qw", () => new THREE.TorusGeometry(0.006, 0.0018, 4, 10, Math.PI)), ink, [1, 1, 1], [0.006, 0.008, 0.039]);
        w2.rotation.z = Math.PI;
      }
    }
    const haloMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0 });
    const halo = new THREE.Mesh(geo("halo", () => new THREE.TorusGeometry(0.026, 0.0035, 6, 24)), haloMat);
    halo.rotation.x = Math.PI / 2;
    halo.position.y = sp === 0 ? 0.15 : sp === 1 ? 0.15 : sp === 3 ? 0.075 : 0.06;
    halo.visible = false;
    g.add(halo);
    return { g, head, parts, tint, halo, haloMat };
  }

  private spawn(sp: number, R: () => number, k: number): Creature {
    const flyer = sp === 2 || sp === 4 || sp === 5;
    const { g, head, parts, tint, halo, haloMat } = this.model(sp, sp === 5 && k === 0);
    this.root.add(g);
    const node = VALID[(k * 5 + 2 + Math.floor(R() * 2) * 0) % VALID.length];
    const pos = flyer
      ? new THREE.Vector3((R() - 0.5) * 2.2, 0.9 + R() * 0.7, (R() - 0.5) * 2.2)
      : new THREE.Vector3(NODES[node].x, 0, NODES[node].z);
    const c: Creature = {
      species: sp,
      flyer,
      obj: g,
      head,
      parts,
      tint,
      halo,
      haloMat,
      world: sp,
      state: flyer ? "fly" : "walk",
      node,
      path: [],
      from: pos.clone(),
      to: pos.clone(),
      segT: 1,
      wait: R() * 3,
      pos,
      disp: pos.clone(),
      heading: R() * Math.PI * 2,
      vel: new THREE.Vector3(),
      target: pos.clone(),
      targetTimer: 0,
      passage: null,
      dirSign: 1,
      s: 0,
      lateral: 0,
      infl: [0, 0, 0, 0, 0, 0],
      phase: R() * 100,
      nod: 0,
      nodCool: 0,
      migrate: 40 + R() * 120,
      exitStage: 0,
      gather: k,
      meet: 0,
      meetPause: 0,
      lastPrev: -1,
      awayTime: 0,
      shadow: null,
    };
    if (!flyer) {
      // a small grounding decal so the walkers read as standing *on* the streets
      const sh = new THREE.Mesh(this.shadowGeo, this.shadowMat);
      sh.rotation.x = -Math.PI / 2;
      sh.scale.setScalar(0.17);
      sh.position.y = 0.0025;
      sh.renderOrder = -1;
      g.add(sh);
      c.shadow = sh;
    }
    return c;
  }

  private passagesOf(w: number) {
    return this.passages.filter((p) => p.a === w || p.b === w);
  }

  private choosePassage(c: Creature): Passage {
    const list = this.passagesOf(c.world);
    if (c.world !== c.species && c.awayTime > 70) {
      const direct = list.find((p) => p.a === c.species || p.b === c.species);
      if (direct) return direct;
    }
    return list[Math.floor(Math.random() * list.length)];
  }

  private beginExit(c: Creature, p: Passage) {
    c.passage = p;
    c.dirSign = p.a === c.world ? 1 : -1;
    c.state = "toPortal";
    c.exitStage = 0;
    c.wait = 0;
    if (!c.flyer) {
      const end = p.a === c.world ? 0 : 1;
      c.path = bfs(c.node, p.rimNode(end));
    }
  }

  private arrive(c: Creature) {
    const p = c.passage!;
    const dest = c.dirSign > 0 ? p.b : p.a;
    const end = c.dirSign > 0 ? 1 : 0;
    c.world = dest;
    if (c.shadow) c.shadow.visible = !c.flyer;
    const pl = p.portalLocal(end as 0 | 1);
    c.pos.copy(pl);
    c.disp.copy(pl);
    c.state = c.flyer ? "fly" : "walk";
    c.passage = null;
    c.migrate = 50 + Math.random() * 110;
    if (!c.flyer) {
      c.node = p.rimNode(end as 0 | 1);
      c.from.copy(pl);
      c.to.set(NODES[c.node].x, 0, NODES[c.node].z);
      c.segT = 0;
      c.path = [];
    } else {
      c.target.set(pl.x * 0.8, 1.0, pl.z * 0.8);
      c.targetTimer = 3;
      c.vel.set(0, 0.05, 0);
    }
    if (c.meet) c.meet = 0;
  }

  private visitorClock = 0;
  update(dt: number, t: number) {
    this.visitorClock -= dt;
    if (this.visitorClock <= 0) {
      this.visitorClock = 2;
      for (const w of this.worlds) {
        const v = this.creatures
          .filter((c) => c.world === w.ai && c.species !== w.ai && c.state !== "travel")
          .map((c) => c.species)
          .sort();
        w.setVisitors(v);
      }
    }
    for (const p of this.passages) p.uniforms.uTime.value = t;
    for (const w of wayStones) w.rotation.y += dt * 0.6;
    this.updateDrops(dt);
    this.updateMeeting(dt);
    for (const c of this.creatures) this.step(c, dt, t);
  }

  private updateDrops(dt: number) {
    for (const d of this.drops) {
      if (d.delay > 0) {
        d.delay -= dt;
        d.m.visible = false;
        continue;
      }
      d.m.visible = true;
      d.s += d.dir * d.speed * dt;
      if (d.s > 1 || d.s < 0) {
        d.s = d.dir > 0 ? 0 : 1;
        d.delay = 6 + Math.random() * 10;
        d.m.visible = false;
        continue;
      }
      d.p.curve.getPointAt(d.s, d.m.position);
      d.p.curve.getTangentAt(d.s, tmpV);
      d.m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), tmpV);
    }
  }

  private updateMeeting(dt: number) {
    if (this.meetPair) {
      this.meetAge += dt;
      const [a, b] = this.meetPair;
      if (a.state === "portalWait" && b.state === "portalWait") {
        for (const c of [a, b]) {
          c.state = "travel";
          c.s = c.dirSign > 0 ? 0 : 1;
          c.lateral = 0;
        }
      }
      if ((a.meet === 0 && b.meet === 0) || this.meetAge > 120) {
        a.meet = 0;
        b.meet = 0;
        if (a.state === "portalWait") a.state = "travel";
        if (b.state === "portalWait") b.state = "travel";
        this.meetPair = null;
        this.meetTimer = 70 + Math.random() * 60;
      }
      return;
    }
    this.meetTimer -= dt;
    if (this.meetTimer > 0) return;
    const p = this.passages.find((q) => (q.a === 0 && q.b === 1) || (q.a === 1 && q.b === 0))!;
    const g = this.creatures.find((c) => c.species === 1 && c.world === 1 && c.state === "walk" && c.meet === 0);
    const cl = this.creatures.find((c) => c.species === 0 && c.world === 0 && c.state === "walk" && c.meet === 0);
    if (!g || !cl) {
      this.meetTimer = 15;
      return;
    }
    for (const c of [g, cl]) {
      c.meet = 1;
      c.wait = 0;
      this.beginExit(c, p);
    }
    this.meetPair = [g, cl];
    this.meetPassage = p;
    this.meetAge = 0;
  }

  private walkersNear(c: Creature) {
    return this.creatures.filter((o) => o !== c && o.world === c.world && o.state !== "travel");
  }

  private step(c: Creature, dt: number, t: number) {
    const W = this.worlds[c.world];
    const native = c.world === c.species;
    const styleW = native ? 1 : c.infl[c.world];
    const tempo = native ? AIS[c.species].tempo : THREE.MathUtils.lerp(AIS[c.species].tempo, AIS[c.world].tempo, c.infl[c.world]);
    const vital = 0.85 + 0.25 * Math.min(1, W.links / 10);
    c.phase += dt * tempo * 6;
    // influence bookkeeping
    if (c.state !== "travel") {
      if (!native) {
        c.infl[c.world] = Math.min(1, c.infl[c.world] + dt / 40);
        c.awayTime += dt;
      } else c.awayTime = 0;
      for (let k = 0; k < 6; k++) if (k !== c.world && k !== c.species) c.infl[k] = Math.max(0, c.infl[k] - dt / (native ? 90 : 140));
    }
    c.nodCool = Math.max(0, c.nodCool - dt);
    c.nod = Math.max(0, c.nod - dt);

    if (c.state === "travel") {
      this.stepTravel(c, dt, t, tempo);
    } else if (c.flyer) {
      this.stepFly(c, dt, t, tempo * vital, styleW, W);
    } else {
      this.stepWalk(c, dt, t, tempo * vital, styleW, W);
    }

    // migration trigger
    if ((c.state === "walk" || c.state === "fly") && !c.meet && W.peak < 0.5) {
      c.migrate -= dt;
      if (c.migrate <= 0) {
        const homeBias = !native && c.awayTime > 70;
        if (homeBias || Math.random() < 0.6) this.beginExit(c, this.choosePassage(c));
        else c.migrate = 30 + Math.random() * 60;
      }
    }
    this.appearance(c, t);
  }

  private stepWalk(c: Creature, dt: number, t: number, tempo: number, styleW: number, W: World) {
    const style = c.world;
    if (c.state === "portalWait") {
      c.disp.lerp(c.pos, Math.min(1, dt * 8));
      tmpV.set(c.disp.x, 0, c.disp.z);
      W.toWorld(tmpV, c.obj.position);
      if (c.shadow) {
        c.shadow.visible = true;
        c.shadow.position.y = 0.0025;
      }
      tmpQ.setFromAxisAngle(UP, c.heading);
      c.obj.quaternion.copy(W.group.quaternion).multiply(tmpQ);
      if (c.head) c.head.rotation.set(0, 0, 0);
      return;
    }
    if (c.segT >= 1) {
      // at a node
      if (c.state === "toPortal") {
        if (c.path.length === 0) {
          if (c.exitStage === 0) {
            const end = c.passage!.a === c.world ? 0 : 1;
            c.from.copy(c.pos);
            c.to.copy(c.passage!.portalLocal(end as 0 | 1)).setY(0);
            c.segT = 0;
            c.exitStage = 1;
          } else {
            if (c.meet === 1) c.state = "portalWait";
            else {
              c.state = "travel";
              c.s = c.dirSign > 0 ? 0 : 1;
              c.lateral = 0;
            }
            return;
          }
        }
      } else if (c.wait > 0) {
        c.wait -= dt;
      } else if (c.path.length === 0) {
        if (W.peak > 0.5) {
          const target = GATHER[c.gather % 8];
          if (c.node !== target) c.path = bfs(c.node, target);
          else {
            c.wait = 1.0;
            const dx = -c.pos.x,
              dz = -c.pos.z;
            c.heading = lerpAngle(c.heading, Math.atan2(dx, dz), Math.min(1, dt * 3));
          }
        } else {
          const nb = NODES[c.node].nb.filter((n) => n !== c.lastPrev);
          const opts = nb.length ? nb : NODES[c.node].nb;
          c.path = [opts[Math.floor(Math.random() * opts.length)]];
          if (Math.random() < 0.35) c.wait = (0.4 + Math.random() * 1.8) * (style === 0 ? 1 + styleW * 1.5 : 1);
        }
      }
      if (c.path.length && c.wait <= 0) {
        const nx = c.path.shift()!;
        c.lastPrev = c.node;
        c.from.set(NODES[c.node].x, 0, NODES[c.node].z);
        c.to.set(NODES[nx].x, 0, NODES[nx].z);
        c.node = nx;
        c.segT = 0;
      }
    }
    if (c.segT < 1) {
      const len = Math.max(0.05, c.from.distanceTo(c.to));
      // courtesy: wait if someone is just ahead
      let blocked = false;
      const dir = tmpV.copy(c.to).sub(c.from).normalize();
      for (const o of this.walkersNear(c)) {
        if (o.flyer) continue;
        tmpV2.copy(o.pos).sub(c.pos);
        const dl = tmpV2.length();
        if (dl < 0.12 && tmpV2.dot(dir) > 0.04) {
          const oMoving = o.segT < 1 && o.state !== "portalWait";
          const od = tmpV3.copy(o.to).sub(o.from);
          const odl = od.length();
          const same = oMoving && odl > 1e-4 ? od.dot(dir) / odl : 0;
          if (!oMoving) blocked = true; // someone standing on my street: wait
          else if (same > 0.5) blocked = true; // following: keep distance
          else if (same > -0.5 && c.gather + c.species * 8 < o.gather + o.species * 8) blocked = true; // crossing: fixed priority
          // head-on: pass each other on the right
        }
        if (c.species === 0 && dl < 0.25 && c.nodCool <= 0) {
          c.nod = 1.4;
          c.nodCool = 6;
        }
      }
      if (!blocked) c.segT = Math.min(1, c.segT + (0.15 * tempo * dt) / len);
      c.pos.lerpVectors(c.from, c.to, c.segT);
      const right = tmpV2.set(dir.z, 0, -dir.x);
      // keep right; plus local style sway/jitter
      let lat = -0.045;
      if (style === 4) lat += Math.sin(t * 2.4 + c.phase * 0.1) * 0.022 * styleW;
      if (style === 3) lat += Math.sin(t * 17 + c.phase) * 0.006 * styleW;
      c.target.copy(c.pos).addScaledVector(right, c.state === "toPortal" && c.exitStage === 1 ? 0 : lat);
      c.heading = lerpAngle(c.heading, Math.atan2(dir.x, dir.z), Math.min(1, dt * 6));
    } else c.target.copy(c.pos);
    c.disp.lerp(c.target, Math.min(1, dt * 8));
    // place
    const hop = style === 5 ? Math.max(0, Math.sin(c.phase * 0.5)) * 0.02 * styleW : 0;
    const bob = (c.segT < 1 ? Math.abs(Math.sin(c.phase)) * 0.008 : 0) + hop;
    tmpV.set(c.disp.x, bob, c.disp.z);
    W.toWorld(tmpV, c.obj.position);
    if (c.shadow) {
      c.shadow.visible = true;
      c.shadow.position.y = 0.0025 - bob;
    }
    tmpQ.setFromAxisAngle(UP, c.heading);
    c.obj.quaternion.copy(W.group.quaternion).multiply(tmpQ);
    // limbs / head
    if (c.species === 3) c.parts.forEach((p, i) => (p.rotation.y = Math.sin(c.phase * 1.4 + i * 1.7) * (c.segT < 1 ? 0.35 : 0.05)));
    if (c.head) {
      c.head.rotation.set(0, 0, 0);
      if (c.nod > 0) c.head.rotation.x = Math.sin(c.nod * 14) * 0.35 * Math.min(1, c.nod);
      if (c.meet === 2 && c.meetPause > 0) {
        if (c.species === 0) c.head.rotation.x = Math.sin(t * 9) * 0.3;
        else c.head.rotation.z = 0.35;
      }
    }
  }

  private stepFly(c: Creature, dt: number, t: number, tempo: number, styleW: number, W: World) {
    const max = 0.17 * tempo;
    if (c.state === "toPortal") {
      const end = c.passage!.a === c.world ? 0 : 1;
      const pl = c.passage!.portalLocal(end as 0 | 1);
      if (c.exitStage === 0) c.target.set(pl.x * 1.06, 0.95, pl.z * 1.06);
      else c.target.copy(pl);
      if (c.pos.distanceTo(c.target) < 0.08) {
        if (c.exitStage === 0) c.exitStage = 1;
        else {
          c.state = "travel";
          c.s = c.dirSign > 0 ? 0 : 1;
          c.lateral = 0;
          return;
        }
      }
    } else if (W.peak > 0.5) {
      const a = t * 0.25 + c.gather * 0.785;
      c.target.set(Math.cos(a) * 1.35, 1.3 + Math.sin(t * 0.7 + c.gather) * 0.08, Math.sin(a) * 1.35);
    } else {
      c.targetTimer -= dt;
      if (c.targetTimer <= 0 || c.pos.distanceTo(c.target) < 0.1) {
        const a = Math.random() * Math.PI * 2,
          r = 0.55 + Math.random() * 0.9;
        c.target.set(Math.cos(a) * r, 0.85 + Math.random() * 0.8, Math.sin(a) * r);
        c.targetTimer = 5 + Math.random() * 6;
      }
    }
    const desired = tmpV.copy(c.target).sub(c.pos);
    const dist = desired.length();
    desired.normalize().multiplyScalar(Math.min(max, dist * 0.8 + 0.03));
    // separation
    for (const o of this.creatures) {
      if (o === c || o.world !== c.world || !o.flyer || o.state === "travel") continue;
      tmpV2.copy(c.pos).sub(o.pos);
      const d = tmpV2.length();
      if (d < 0.22 && d > 1e-4) desired.addScaledVector(tmpV2.normalize(), (0.22 - d) * 1.5);
    }
    // keep clear of the central landmark & the island surface
    const rxz = Math.hypot(c.pos.x, c.pos.z);
    if (c.state !== "toPortal") {
      if (rxz < 0.55) desired.add(tmpV2.set(c.pos.x, 0, c.pos.z).normalize().multiplyScalar((0.55 - rxz) * 2 + 0.02));
      if (c.pos.y < 0.8) desired.y += (0.8 - c.pos.y) * 2;
    }
    if (c.world === 3 && !(c.world === c.species)) desired.x += Math.sin(t * 13 + c.phase) * 0.03 * styleW;
    c.vel.lerp(desired, Math.min(1, dt * 1.4));
    c.pos.addScaledVector(c.vel, dt);
    if (c.state !== "toPortal") {
      const r2 = Math.hypot(c.pos.x, c.pos.z);
      if (r2 > 1.7) {
        c.pos.x *= 1.7 / r2;
        c.pos.z *= 1.7 / r2;
      }
      c.pos.y = THREE.MathUtils.clamp(c.pos.y, 0.7, 1.85);
    }
    c.disp.copy(c.pos);
    const sp = c.vel.length();
    if (sp > 0.01) c.heading = lerpAngle(c.heading, Math.atan2(c.vel.x, c.vel.z), Math.min(1, dt * 3));
    let bob = 0;
    if (c.species === 5) bob = Math.sin(c.phase * 0.35) * 0.02;
    if (c.species === 4) bob = Math.sin(c.phase * 0.3) * 0.015;
    if (c.world === 2 && styleW > 0) bob += Math.sin(t * 1.6 + c.phase) * 0.02 * styleW;
    tmpV.set(c.disp.x, c.disp.y + bob, c.disp.z);
    W.toWorld(tmpV, c.obj.position);
    tmpQ.setFromAxisAngle(UP, c.heading);
    c.obj.quaternion.copy(W.group.quaternion).multiply(tmpQ);
    this.animateFlyer(c, t);
  }

  private animateFlyer(c: Creature, t: number) {
    if (c.species === 2) {
      const a = t * 2.2 + c.phase * 0.05;
      c.parts[0].position.set(Math.cos(a) * 0.035, Math.sin(a * 1.3) * 0.01, Math.sin(a) * 0.035);
      c.parts[1].position.set(-Math.cos(a) * 0.035, -Math.sin(a * 1.3) * 0.01, -Math.sin(a) * 0.035);
    } else if (c.species === 4) {
      c.parts[0].rotation.x = Math.sin(c.phase * 0.6) * 0.4;
    } else if (c.species === 5) {
      const pulse = 1 + Math.sin(c.phase * 0.35) * 0.08;
      c.parts[0].scale.set(0.042 * pulse, 0.036 / pulse, 0.042 * pulse);
      for (let i = 1; i < c.parts.length; i++) c.parts[i].rotation.z = Math.sin(c.phase * 0.35 + i) * 0.25;
    }
  }

  private stepTravel(c: Creature, dt: number, t: number, tempo: number) {
    const p = c.passage!;
    if (c.shadow) c.shadow.visible = false;
    let speed = 0.42 * tempo;
    // the scripted encounter on the GPT–Claude thread
    if (c.meet && this.meetPair && this.meetPair.includes(c)) {
      const other = this.meetPair[0] === c ? this.meetPair[1] : this.meetPair[0];
      if (other.state === "travel") {
        const gap = (other.s - c.s) * c.dirSign;
        if (c.meet === 1 && gap > 0 && gap * p.length < 0.2) {
          c.meet = 2;
          other.meet = 2;
          c.meetPause = 3.4;
          other.meetPause = 3.4;
        }
      }
      if (c.meet === 2) {
        if (c.meetPause > 0) {
          c.meetPause -= dt;
          speed = 0;
        } else {
          speed *= 0.6;
          c.lateral += (0.075 - c.lateral) * Math.min(1, dt * 2);
        }
      }
    } else {
      c.lateral += (0.035 - c.lateral) * Math.min(1, dt * 2);
    }
    c.s += (c.dirSign * speed * dt) / p.length;
    if (c.s >= 1 || c.s <= 0) {
      c.s = THREE.MathUtils.clamp(c.s, 0, 1);
      this.arrive(c);
      return;
    }
    const pos = p.curve.getPointAt(c.s, tmpV);
    const tan = p.curve.getTangentAt(c.s, tmpV2).multiplyScalar(c.dirSign);
    const na = this.worlds[p.a].n,
      nb = this.worlds[p.b].n;
    const up = new THREE.Vector3().copy(na).lerp(nb, c.s).normalize();
    const upO = up.clone().addScaledVector(tan, -up.dot(tan)).normalize();
    const right = new THREE.Vector3().crossVectors(tan, upO).normalize();
    c.obj.position.copy(pos).addScaledVector(right, c.lateral);
    if (c.flyer) c.obj.position.addScaledVector(upO, 0.06 + Math.sin(c.phase * 0.3) * 0.01);
    else c.obj.position.addScaledVector(upO, 0.012 + Math.abs(Math.sin(c.phase)) * 0.006);
    const xAxis = new THREE.Vector3().crossVectors(upO, tan).normalize();
    tmpM.makeBasis(xAxis, upO, tan);
    c.obj.quaternion.setFromRotationMatrix(tmpM);
    if (c.head) {
      c.head.rotation.set(0, 0, 0);
      if (c.meet === 2 && c.meetPause > 0) {
        if (c.species === 0) c.head.rotation.x = Math.sin(t * 9) * 0.3;
        else c.head.rotation.z = 0.35;
      }
    }
    if (c.species === 3) c.parts.forEach((pp, i) => (pp.rotation.y = Math.sin(c.phase * 1.4 + i * 1.7) * 0.35));
    if (c.flyer) this.animateFlyer(c, t);
  }

  private appearance(c: Creature, t: number) {
    // hybrid tint toward the worlds this creature has lived in
    let sum = 0;
    const mix = tmpCol.setRGB(0, 0, 0);
    let best = -1,
      bestV = 0;
    for (let k = 0; k < 6; k++) {
      if (k === c.species || c.infl[k] <= 0) continue;
      sum += c.infl[k];
      mix.add(tmpCol2.copy(this.worlds[k].color).multiplyScalar(c.infl[k]));
      if (c.infl[k] > bestV) {
        bestV = c.infl[k];
        best = k;
      }
    }
    const amt = Math.min(1, sum) * 0.45;
    if (sum > 0) mix.multiplyScalar(1 / sum);
    for (const tt of c.tint) {
      tt.m.color.copy(tt.base);
      if (amt > 0.001) tt.m.color.lerp(mix, amt);
    }
    if (best >= 0 && bestV > 0.08) {
      c.halo.visible = true;
      c.haloMat.color.copy(TONES[best]).lerp(tmpCol2.set("#ffffff"), best === 3 ? 0.5 : 0.15);
      c.haloMat.opacity = Math.min(0.85, bestV) * (0.75 + 0.25 * Math.sin(t * 2 + c.phase));
      c.halo.rotation.z = t * 0.8;
    } else c.halo.visible = false;
  }
}
const tmpCol = new THREE.Color();
const tmpCol2 = new THREE.Color();
const tmpV3 = new THREE.Vector3();

function lerpAngle(a: number, b: number, k: number) {
  let d = b - a;
  while (d > Math.PI) d -= Math.PI * 2;
  while (d < -Math.PI) d += Math.PI * 2;
  return a + d * k;
}
