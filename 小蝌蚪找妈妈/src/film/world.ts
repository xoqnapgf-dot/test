import * as THREE from "three";
import { Carp, Dragonfly, Eggs, Frog, Tadpole, Turtle } from "./characters";
import {
  buildFloor,
  buildIce,
  buildLand,
  buildLotus,
  buildParticles,
  buildPlants,
  buildRipples,
  buildRocks,
  buildShafts,
  buildSky,
  buildSurface,
  floorHeight,
  FLOOR,
  SURF,
} from "./environment";
import { globalTime, pulse, range } from "./toon";

type Key = [number, number, number, number];

/** 按时间参数化的 Hermite 样条：C1 连续，停顿处自然缓入缓出 */
function hermite(keys: Key[], t: number, out: THREE.Vector3) {
  if (t <= keys[0][0]) return out.set(keys[0][1], keys[0][2], keys[0][3]);
  const n = keys.length;
  if (t >= keys[n - 1][0]) return out.set(keys[n - 1][1], keys[n - 1][2], keys[n - 1][3]);
  let i = 0;
  while (i < n - 2 && t > keys[i + 1][0]) i++;
  const k0 = keys[i];
  const k1 = keys[i + 1];
  const km = keys[Math.max(0, i - 1)];
  const kp = keys[Math.min(n - 1, i + 2)];
  const h = k1[0] - k0[0];
  const u = (t - k0[0]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  const r: number[] = [];
  for (let c = 1; c <= 3; c++) {
    const m0 = i === 0 ? (k1[c] - k0[c]) / h : (k1[c] - km[c]) / (k1[0] - km[0]);
    const m1 = i + 2 >= n ? (k1[c] - k0[c]) / h : (kp[c] - k0[c]) / (kp[0] - k0[0]);
    // 停顿段（首尾相同）切线归零，避免漂移
    const still = Math.abs(k1[c] - k0[c]) < 1e-4;
    r.push(h00 * k0[c] + h10 * h * (still ? 0 : m0) + h01 * k1[c] + h11 * h * (still ? 0 : m1));
  }
  return out.set(r[0], r[1], r[2]);
}

/* ------------------------------ 镜头 ------------------------------ */
const CAM: Key[] = [
  [0, -4.6, 2.3, 7.4],
  [4.6, -1.4, 0.9, 4.6],
  [9.4, 0.4, 0.35, 3.8],
  [13.8, 4.2, 1.0, 5.4],
  [17.8, 10.2, 1.3, 6.6],
  [21.6, 13.0, 1.1, 6.4],
  [25.4, 15.9, 0.6, 4.6],
  [29.4, 25.6, 0.4, 6.6],
  [33.0, 28.3, 0.1, 6.2],
  [37.2, 30.3, -0.2, 4.1],
  [41.4, 39.0, 0.4, 6.4],
  [45.6, 46.4, 1.7, 5.6],
  [47.9, 48.7, 3.8, 5.3],
  [49.4, 49.5, 5.15, 5.8],
  [53.6, 50.4, 5.9, 6.7],
  [57.4, 51.5, 6.3, 7.1],
  [60, 52.3, 7.5, 9.4],
];
const LOOK: Key[] = [
  [0, -2.0, 4.3, 0],
  [4.6, -0.2, 0.15, 0],
  [9.4, 0.5, -0.1, 0],
  [13.8, 5.6, 0.25, 0],
  [17.8, 13.2, 0.6, 0],
  [21.6, 14.6, 0.6, 0],
  [25.4, 15.2, 0.35, 0.4],
  [29.4, 28.6, -1.3, 0],
  [33.0, 29.0, -1.45, 0],
  [37.2, 29.6, -0.7, 0.6],
  [41.4, 42.5, 2.2, 0],
  [45.6, 51.2, 4.4, -0.3],
  [47.9, 51.8, 4.8, -0.3],
  [49.4, 52.2, 4.9, -0.3],
  [53.6, 52.6, 4.95, -0.1],
  [57.4, 52.8, 5.0, -0.2],
  [60, 52.8, 5.4, -0.6],
];

/* ---------------------------- 蝌蚪群路径 ---------------------------- */
const LEAD: Key[] = [
  [8.6, 0.0, -0.2, 0.1],
  [9.8, 0.9, 0.0, 0.2],
  [11.8, 2.6, 0.55, 0.4],
  [13.8, 5.4, 0.2, 0.3],
  [15.8, 8.6, 0.6, 0.5],
  [17.8, 11.6, 0.5, 0.6],
  [21.6, 12.9, 0.55, 0.7],
  [25.4, 15.0, 0.3, 0.7],
  [27.4, 20.5, -0.4, 0.6],
  [29.4, 26.9, -1.35, 0.6],
  [33.0, 27.4, -1.4, 0.7],
  [37.2, 29.2, -1.0, 0.8],
  [39.4, 34.5, 0.2, 0.6],
  [41.4, 40.5, 1.4, 0.5],
  [43.6, 45.0, 2.6, 0.4],
  [45.6, 48.4, 3.5, 0.5],
  [47.4, 50.0, 4.3, 0.8],
  [49.4, 50.6, SURF - 0.1, 1.0],
  [60, 50.9, SURF - 0.1, 1.0],
];

const PAD = new THREE.Vector3(52.6, SURF + 0.07, -0.3);
const SPOTS: [number, number][] = [
  [-1.7, 0.6],
  [-0.9, 1.5],
  [0.4, 1.9],
  [1.5, 1.2],
  [1.9, -0.2],
  [-1.9, -0.6],
  [-1.1, 0.1],
];
const FLOCK = 7;

export type FrameInfo = { air: number; wet: number };

export class PondWorld {
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.05, 700);

  private hemi = new THREE.HemisphereLight(0xcdeedd, 0x2a4a44, 1.35);
  private sun = new THREE.DirectionalLight(0xdff5d6, 2.4);
  private fog = new THREE.FogExp2(0x2c6a64, 0.05);
  private sky = buildSky(this.scene);
  private surf = buildSurface(this.scene);
  private shafts = buildShafts(this.scene);
  private ice = buildIce(this.scene);
  private particles = buildParticles(this.scene);
  private ripples = buildRipples(this.scene);
  private clouds: THREE.Group[];

  private eggs = new Eggs(14);
  private tads: Tadpole[] = [];
  private carp = new Carp(1.05, 0);
  private babies = [new Carp(0.34, 1), new Carp(0.3, 2), new Carp(0.32, 3)];
  private turtle = new Turtle();
  private frog = new Frog(1.25);
  private fly = new Dragonfly();

  private offsets: THREE.Vector3[] = [];
  private surfacePos: THREE.Vector3[] = [];
  private spots: THREE.Vector3[] = [];
  private rippleEvents: { t: number; x: number; z: number; s: number }[] = [];
  private crossT = 99;

  private v = new THREE.Vector3();
  private a = new THREE.Vector3();
  private b = new THREE.Vector3();
  private look = new THREE.Vector3();
  private airFog = new THREE.Color(0xdbe8d6);
  private waterFog = new THREE.Color(0x2c6a64);

  constructor() {
    const s = this.scene;
    s.fog = this.fog;
    s.add(this.hemi);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -13;
    sc.right = 13;
    sc.top = 10;
    sc.bottom = -10;
    sc.near = 1;
    sc.far = 70;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.02;
    s.add(this.sun, this.sun.target);

    buildFloor(s);
    buildRocks(s);
    buildPlants(s);
    buildLotus(s);
    this.clouds = buildLand(s);

    this.eggs.root.position.set(0, -0.2, 0.1);
    s.add(this.eggs.root);
    // 卵团附着的水草茎
    for (let i = 0; i < FLOCK; i++) {
      const tp = new Tadpole(i * 1.37 + 0.4, i === 0 ? 0.64 : 0.5 + (i % 3) * 0.035);
      s.add(tp.root);
      this.tads.push(tp);
      this.offsets.push(
        new THREE.Vector3(
          i === 0 ? 0.35 : -0.25 - (i % 3) * 0.55 - Math.floor(i / 3) * 0.3,
          i === 0 ? 0 : (((i * 37) % 5) - 2) * 0.22,
          i === 0 ? 0.5 : (((i * 53) % 5) - 2) * 0.32 - 0.2,
        ),
      );
      this.surfacePos.push(new THREE.Vector3(49.6 + i * 0.42 + (i % 2) * 0.1, SURF - 0.1, 0.9 + (i % 3) * 0.45 - (i === 0 ? 0.3 : 0)));
      const [dx, dz] = SPOTS[i];
      this.spots.push(new THREE.Vector3(PAD.x + dx, PAD.y + 0.2, PAD.z + dz));
    }

    this.carp.root.position.set(15.9, 0.8, -0.5);
    s.add(this.carp.root);
    this.babies.forEach((b) => s.add(b.root));

    this.turtle.root.position.set(30.4, floorHeight(30.4, -0.3) + 0.1, -0.3);
    this.turtle.root.rotation.y = Math.PI;
    s.add(this.turtle.root);

    this.frog.root.position.set(53.1, SURF + 0.07, -0.75);
    this.frog.root.rotation.y = -Math.PI / 2 - 0.35;
    s.add(this.frog.root);

    this.fly.root.scale.setScalar(0.9);
    s.add(this.fly.root);

    // 涟漪事件
    this.surfacePos.forEach((p, i) => {
      this.rippleEvents.push({ t: 48.2 + i * 0.16, x: p.x, z: p.z, s: 0.6 });
      this.rippleEvents.push({ t: this.jumpStart(i), x: p.x, z: p.z, s: 0.8 });
    });
    [45.9, 50.1, 57.6, 58.6].forEach((t) => this.rippleEvents.push({ t, x: PAD.x, z: PAD.z, s: 2.6 }));

    // 预计算镜头穿过水面的时刻
    for (let t = 44; t < 52; t += 0.02) {
      hermite(CAM, t, this.v);
      if (this.v.y >= SURF) {
        this.crossT = t;
        break;
      }
    }
  }

  get cross() {
    return this.crossT;
  }

  private jumpStart(i: number) {
    return 53.9 + i * 0.36;
  }

  resize(w: number, h: number) {
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 1 ? 58 : 40;
    this.camera.updateProjectionMatrix();
  }

  /** t: 影片时间；amb: 连续环境时间（暂停时水草/水面仍在呼吸） */
  update(t: number, amb: number): FrameInfo {
    globalTime.value = amb;

    /* ---------- 镜头 ---------- */
    hermite(CAM, t, this.camera.position);
    hermite(LOOK, t, this.look);
    this.camera.position.x += Math.sin(t * 0.61) * 0.06;
    this.camera.position.y += Math.sin(t * 0.83 + 1) * 0.045;
    this.camera.lookAt(this.look);
    this.camera.rotateZ(Math.sin(t * 0.37) * 0.012);

    const air = THREE.MathUtils.smoothstep(this.camera.position.y, SURF - 0.1, SURF + 0.1);
    const wet = t > this.crossT ? Math.exp(-(t - this.crossT) * 1.5) : 0;

    /* ---------- 光与雾 ---------- */
    this.fog.color.copy(this.waterFog).lerp(this.airFog, air);
    this.fog.density = THREE.MathUtils.lerp(0.052, 0.0055, air);
    this.hemi.color.set(0xcdeedd).lerp(new THREE.Color(0xfff4e0), air);
    this.hemi.groundColor.set(0x2a4a44).lerp(new THREE.Color(0x6a8a5a), air);
    this.hemi.intensity = THREE.MathUtils.lerp(1.35, 1.25, air);
    this.sun.color.set(0xdff5d6).lerp(new THREE.Color(0xfff0cf), air);
    this.sun.intensity = THREE.MathUtils.lerp(2.4, 3.1, air);
    this.sun.position.copy(this.look).add(this.v.set(9, 22, 12));
    this.sun.target.position.copy(this.look);

    this.sky.mesh.position.copy(this.camera.position);
    this.sky.u.uAir.value = air;
    this.surf.uTime.value = amb;
    this.surf.uCam.value.copy(this.camera.position);

    this.shafts.forEach(({ m, u }) => {
      u.uTime.value = amb;
      u.uI.value = 1 - air;
      const yaw = Math.atan2(this.camera.position.x - m.position.x, this.camera.position.z - m.position.z);
      m.rotation.set(0, yaw, m.userData.tilt as number);
    });

    const melt = range(t, 0.4, 6.8);
    this.ice.forEach((p, i) => {
      const k = Math.max(0.001, 1 - melt * (0.9 + (i % 3) * 0.05));
      p.scale.set(k, 1, k);
      p.position.x += Math.sin(amb * 0.3 + i) * 0.0008;
      p.visible = k > 0.01;
    });

    this.clouds.forEach((c, i) => {
      c.userData.x0 ??= c.position.x;
      c.position.x = (c.userData.x0 as number) + amb * 0.25 * (1 + (i % 3) * 0.4);
      c.visible = air > 0.01;
    });

    /* ---------- 粒子 ---------- */
    const P = this.particles;
    const bp = P.bubbles.geometry.attributes.position as THREE.BufferAttribute;
    const H = SURF - FLOOR;
    for (let i = 0; i < bp.count; i++) {
      const by = P.base[i * 3 + 1] - FLOOR + amb * P.speed[i];
      bp.setY(i, FLOOR + (by % H));
      bp.setX(i, P.base[i * 3] + Math.sin(amb * 2 + i) * 0.05);
    }
    bp.needsUpdate = true;
    P.motes.position.set(Math.sin(amb * 0.1) * 0.4, Math.sin(amb * 0.13) * 0.2, 0);
    P.bubbles.visible = P.motes.visible = air < 0.5;

    /* ---------- 卵 ---------- */
    this.eggs.update(t);

    /* ---------- 小蝌蚪 ---------- */
    const talkTad = Math.max(pulse(t, 13.8, 17.8), pulse(t, 17.8, 21.6), pulse(t, 29.4, 33), pulse(t, 45.6, 49.4));
    this.tads.forEach((tp, i) => this.updateTadpole(tp, i, t, talkTad));

    /* ---------- 鲤鱼 ---------- */
    const leave = range(t, 25.4, 31);
    const cp = this.carp.root.position;
    cp.set(15.9 + leave * 6.5, 0.8 + leave * 0.8, -0.5 - leave * 4.2);
    this.carp.root.rotation.y = THREE.MathUtils.lerp(Math.PI, 0.58, range(t, 25.2, 27.2));
    this.carp.update(t, pulse(t, 21.6, 25.4), leave > 0 && leave < 1 ? 1 : 0.2);
    this.babies.forEach((b, i) => {
      const ang = t * 1.1 + i * 2.1;
      b.root.position.set(cp.x + Math.cos(ang) * 1.7, cp.y + 0.25 + Math.sin(ang * 2) * 0.3, cp.z + Math.sin(ang) * 1.1);
      b.root.rotation.y = Math.atan2(-Math.cos(ang) * 1.1, -Math.sin(ang) * 1.7);
      b.update(t * 1.4, 0, 1);
    });

    /* ---------- 乌龟 ---------- */
    const go = range(t, 37.6, 46);
    this.turtle.root.position.set(30.4 + go * 3.4, floorHeight(30.4, -0.3) + 0.1 + go * 0.6, -0.3 - go * 5);
    this.turtle.root.rotation.y = THREE.MathUtils.lerp(Math.PI, 1.05, range(t, 37.4, 39));
    this.turtle.update(t, pulse(t, 33, 37.2), go > 0 && go < 1 ? 1 : 0);

    /* ---------- 青蛙妈妈 ---------- */
    const croak = Math.max(pulse(t, 45.8, 46.9, 0.2), pulse(t, 50.0, 50.9, 0.2), pulse(t, 57.4, 59.6, 0.3));
    this.frog.update(t, pulse(t, 49.4, 53.6), croak);

    /* ---------- 蜻蜓 ---------- */
    const fa = t * 0.75;
    this.fly.root.position.set(53.2 + Math.cos(fa) * 2.6, SURF + 2.1 + Math.sin(fa * 2.3) * 0.45, 0.6 + Math.sin(fa) * 1.5);
    this.fly.root.rotation.y = Math.atan2(-Math.cos(fa) * 1.5, -Math.sin(fa) * 2.6);
    this.fly.root.visible = t > 44;
    this.fly.update(amb);

    /* ---------- 涟漪 ---------- */
    let ri = 0;
    for (const e of this.rippleEvents) {
      const age = t - e.t;
      if (age < 0 || age > 1.8 || ri >= this.ripples.length) continue;
      const r = this.ripples[ri++];
      r.visible = true;
      r.position.set(e.x, SURF + 0.02, e.z);
      r.scale.setScalar(e.s * (0.3 + age * 1.2));
      r.material.opacity = (1 - age / 1.8) * 0.75;
    }
    for (; ri < this.ripples.length; ri++) this.ripples[ri].visible = false;

    return { air, wet };
  }

  private updateTadpole(tp: Tadpole, i: number, t: number, talk: number) {
    const off = this.offsets[i];
    const delay = i * 0.12;
    const tt = t - delay;
    const wander = (o: number) => Math.sin(t * 0.9 + i * 1.7 + o) * 0.22;

    // 群游位置
    hermite(LEAD, tt, this.a).add(off);
    this.a.x += wander(0);
    this.a.y += wander(2) * 0.8;
    this.a.z += wander(4) * 0.7;

    // 破卵
    const born = range(t, 8.5 + i * 0.07, 9.4 + i * 0.07);
    if (t < 10.4) {
      const egg = this.v.copy(this.eggs.root.position).add(this.eggsOffset(i));
      this.a.lerp(egg, 1 - range(t, 8.8, 10.4));
    }

    // 浮上水面
    const surf = range(t, 46.6, 48.6 + i * 0.1);
    this.a.lerp(this.surfacePos[i], surf);
    if (surf > 0.99) this.a.y += Math.sin(t * 2.4 + i) * 0.025;

    // 起跳 → 荷叶
    const j0 = this.jumpStart(i);
    const ju = Math.min(1, Math.max(0, (t - j0) / 0.62));
    let yaw = 0;
    let pitch = 0;
    if (ju > 0) {
      const from = this.surfacePos[i];
      const to = this.spots[i];
      this.a.copy(from).lerp(to, ju);
      this.a.y += Math.sin(Math.PI * ju) * 1.25;
      if (ju >= 1) this.a.y += Math.abs(Math.sin(t * 3 + i)) * 0.02;
      const dir = this.b.copy(to).sub(from);
      const jumpYaw = Math.atan2(-dir.z, dir.x);
      const faceCam = -1.62 + (i - 3) * 0.08;
      yaw = THREE.MathUtils.lerp(jumpYaw, faceCam, range(t, j0 + 0.62, j0 + 1.3));
      pitch = ju < 1 ? Math.cos(Math.PI * ju) * 0.7 : Math.sin(t * 2 + i) * 0.03;
    } else {
      // 由速度求朝向
      hermite(LEAD, tt + 0.3, this.b);
      hermite(LEAD, tt - 0.3, this.v);
      const vel = this.b.sub(this.v);
      vel.x += 0.12;
      yaw = Math.atan2(-vel.z, vel.x) * (1 - surf);
      pitch = Math.atan2(vel.y, Math.hypot(vel.x, vel.z)) * (1 - surf) + surf * 0.32;
      pitch = THREE.MathUtils.clamp(pitch, -0.7, 0.7);
    }

    tp.root.position.copy(this.a);
    tp.body.rotation.set(0, yaw, pitch);
    tp.root.scale.setScalar(Math.max(0.001, born));

    const moving = ju > 0 && ju < 1 ? 0.2 : surf > 0.99 ? 0.35 : 1;
    tp.update(t, {
      swim: moving,
      hind: range(t, 25.8 + i * 0.08, 28.6 + i * 0.08),
      front: range(t, 37.5 + i * 0.08, 40.4 + i * 0.08),
      green: range(t, 38, 50),
      tail: 1 - range(t, 49.8 + i * 0.1, 53.6 + i * 0.05),
      talk: i === 0 ? talk : talk * 0.5,
    });
  }

  private eggsOffset(i: number) {
    return (this.eggs as unknown as { offsets: THREE.Vector3[] }).offsets[i % 14];
  }

  dispose() {
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
      else mat?.dispose();
    });
  }
}
