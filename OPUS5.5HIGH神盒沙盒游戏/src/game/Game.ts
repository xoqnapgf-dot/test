import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Post, type Quality } from "./core/post";
import { makeSkyMaterial } from "./core/shaders";
import { audio } from "./core/audio";
import { mulberry32, damp, clamp } from "./core/noise";
import { findPath, type Point } from "./core/navigation";
import { Kit } from "./world/kit";
import { Traveler } from "./actors/characters";
import { LAYOUT, EDGES, HALF } from "./world/layout";
import type { BoxInstance, GameAPI, Interactable } from "./world/types";
import { buildHub, buildStage1, buildStage2, buildStage3, buildStage4 } from "./world/boxesA";
import { buildStage5, buildStage6, buildStage7, buildStage8 } from "./world/boxesB";
import { buildStage9, buildStage10, buildStage11, buildStage12, buildStageQ } from "./world/boxesC";
import { store, pushToast } from "./store";
import { LORE, GUIDE_NAME, ENDING_LINES } from "./data/lore";

const BUILDERS = [buildHub, buildStage1, buildStage2, buildStage3, buildStage4, buildStage5, buildStage6, buildStage7, buildStage8, buildStage9, buildStage10, buildStage11, buildStage12, buildStageQ];

interface Bridge {
  a: number;
  b: number;
  pa: THREE.Vector3;
  pb: THREE.Vector3;
  group: THREE.Group;
  slabs: THREE.InstancedMesh;
  slabMats: THREE.Matrix4[];
  built: boolean;
  walkable: boolean;
  buildK: number;
  rails: THREE.Mesh[];
}

const BOX_TINT = [
  [1.0, 0.98, 0.94],
  [1.03, 0.98, 0.93],
  [0.96, 1.0, 1.05],
  [0.95, 1.03, 1.02],
  [1.04, 1.0, 0.92],
  [1.05, 0.96, 0.92],
  [1.03, 0.99, 0.94],
  [1.0, 0.97, 1.03],
  [0.94, 0.99, 1.06],
  [1.04, 0.97, 1.03],
  [1.05, 1.0, 0.9],
  [0.93, 1.02, 1.06],
  [1.0, 0.99, 1.04],
  [1.0, 1.0, 1.0],
];

export class Game {
  renderer!: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(30, 1, 0.3, 3000);
  post!: Post;
  kit!: Kit;
  player!: Traveler;
  boxes: BoxInstance[] = [];
  bridges: Bridge[] = [];
  sky!: THREE.ShaderMaterial;
  sun!: THREE.DirectionalLight;
  hemi!: THREE.HemisphereLight;
  labels: THREE.Sprite[] = [];
  fragments: (THREE.Group | null)[] = [];
  private container: HTMLElement;
  private clock = new THREE.Clock();
  private t = 0;
  private running = false;
  quality: Quality;

  // player state
  pos = new THREE.Vector3(0, 0, 5);
  private yaw = 0; // facing
  private moveTarget: THREE.Vector3 | null = null;
  private movePath: Point[] = [];
  private pendingUse: Interactable | null = null;
  private keys = new Set<string>();
  joy = new THREE.Vector2();
  private actionHeld = false;
  private holdT = 0;
  private holdTarget: Interactable | null = null;
  private insideAuto = new Set<string>();
  private stepT = 0;
  private current = -1;

  // camera
  private camYaw = 0.62;
  private camYawTarget = 0.62;
  private camDist = 24;
  private camDistTarget = 24;
  private camPitch = 0.74;
  private camTarget = new THREE.Vector3();
  private shakeAmt = 0;
  private flashAmt = 0;
  private fade = 1;
  private dream = 0;
  private dreamTarget = 0;
  private endingT = -1;
  private tintCur = new THREE.Vector3(1, 1, 1);
  private fpsAcc = 0;
  private fpsN = 0;
  private dprScale = 1;
  private lowFpsTime = 0;
  private saveTimer = 0;
  private raycaster = new THREE.Raycaster();
  private walkMeshes: THREE.Object3D[] = [];
  private clickMarker!: THREE.Mesh;

  constructor(container: HTMLElement, quality: Quality) {
    this.container = container;
    this.quality = quality;
  }

  /* ───────────── setup ───────────── */
  async init() {
    const set = (p: number, t: string) => store.set({ loadProgress: p, loadText: t });
    set(0.03, "初始化渲染器");
    const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance", alpha: false, stencil: false });
    r.setPixelRatio(this.basePixelRatio());
    r.setSize(this.container.clientWidth, this.container.clientHeight);
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.shadowMap.enabled = this.quality !== "low";
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer = r;
    this.container.appendChild(r.domElement);
    r.domElement.style.touchAction = "none";

    // environment
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    this.scene.environmentIntensity = 0.42;
    this.scene.fog = new THREE.FogExp2(0x1b1733, 0.0062);
    this.scene.background = new THREE.Color(0x05060f);

    this.sky = makeSkyMaterial();
    const skyMesh = new THREE.Mesh(new THREE.SphereGeometry(1500, 48, 32), this.sky);
    skyMesh.frustumCulled = false;
    skyMesh.renderOrder = -10;
    this.scene.add(skyMesh);
    (skyMesh as THREE.Mesh & { isSky?: boolean }).userData.sky = true;
    this.skyMesh = skyMesh;

    this.hemi = new THREE.HemisphereLight(0xa8b8ff, 0x3a2a3a, 0.75);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffe0b8, 2.8);
    this.sun.castShadow = this.quality !== "low";
    const sm = this.quality === "high" ? 2048 : 1024;
    this.sun.shadow.mapSize.set(sm, sm);
    const sc = this.sun.shadow.camera;
    sc.left = sc.bottom = -17;
    sc.right = sc.top = 17;
    sc.near = 1;
    sc.far = 80;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target);

    this.post = new Post(r, this.scene, this.camera, this.quality);

    // fonts must be ready before canvas text textures are generated
    set(0.06, "载入字体");
    try {
      await Promise.race([document.fonts.load('600 64px "GameSerif"'), new Promise((res) => setTimeout(res, 2500))]);
    } catch {
      /* ignore */
    }

    this.kit = new Kit(this.quality);
    await this.kit.init(set);

    set(0.68, "构造背景中的无数盒子");
    await tick();
    this.buildBackdrop();

    this.player = new Traveler(this.kit);
    this.scene.add(this.player.root);

    const api = (i: number): GameAPI => this.makeAPI(i);
    for (let i = 0; i < BUILDERS.length; i++) {
      set(0.7 + (i / BUILDERS.length) * 0.24, `展开第 ${i + 1} / ${BUILDERS.length} 座沙盒 · ${LORE[i].stage} ${LORE[i].name}`);
      await tick();
      const b = BUILDERS[i]({ kit: this.kit, game: api(i), quality: this.quality, half: HALF });
      const L = LAYOUT[i];
      b.group.position.set(L.x, L.y, L.z);
      b.group.traverse((o) => {
        if (o.name === "walk") this.walkMeshes.push(o);
        if ((o as THREE.Mesh).isMesh && !(o as THREE.Mesh).castShadow && o.userData.noShadow === undefined) {
          (o as THREE.Mesh).receiveShadow = true;
        }
      });
      this.scene.add(b.group);
      this.boxes.push(b);
      this.fragments.push(null);
      const lab = this.kit.label(`${LORE[i].stage} · ${LORE[i].name}`, LORE[i].en, 8, LORE[i].accent);
      lab.position.set(L.x, L.y + 7.5, L.z);
      this.scene.add(lab);
      this.labels.push(lab);
    }

    set(0.95, "架设桥梁");
    await tick();
    this.buildBridges();

    // click marker
    this.clickMarker = new THREE.Mesh(
      new THREE.RingGeometry(0.25, 0.36, 32),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(2, 1.6, 1), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })
    );
    this.clickMarker.rotation.x = -Math.PI / 2;
    this.scene.add(this.clickMarker);

    // restore save
    const st = store.get();
    st.solved.forEach((s, i) => {
      if (s || st.pending[i]) this.boxes[i].restoreSolved?.();
    });
    st.pending.forEach((pending, i) => {
      if (pending && !st.solved[i]) this.spawnFragment(i, true);
    });
    this.updateBridges(true);

    if (st.visited[st.lastBox]) {
      const L = LAYOUT[st.lastBox];
      const x = st.lastPosition?.[0] ?? L.x;
      const z = st.lastPosition?.[1] ?? L.z + 3.5;
      if (this.boxAt(x, z) === st.lastBox && !this.blocked(x, z)) {
        this.pos.set(x, L.y, z);
      } else {
        this.pos.set(L.x, L.y, L.z + 3.5);
      }
    }

    this.player.root.position.copy(this.pos);
    this.camTarget.copy(this.pos);
    this.bindInput();
    document.addEventListener("visibilitychange", () => {
      if (document.hidden && store.get().phase === "playing") this.saveLocation();
    });
    window.addEventListener("resize", this.onResize);
    this.onResize();
    set(1, "完成");
    this.running = true;
    this.clock.start();
    this.loop();
  }

  private skyMesh!: THREE.Mesh;

  private basePixelRatio() {
    const d = window.devicePixelRatio || 1;
    const cap = this.quality === "high" ? 2 : this.quality === "medium" ? 1.5 : 1;
    return Math.min(d, cap) * this.dprScale;
  }

  private buildBackdrop() {
    const r = mulberry32(2024);
    const center = new THREE.Vector3(0, 10, -136);
    // distant boxes — the "boxes outside the box"
    const N = this.quality === "low" ? 120 : 260;
    const geo = new THREE.BoxGeometry(1, 1, 1);
    const mat = this.kit.pbr("strata", 1, { tint: 0x6a6070 }).clone();
    mat.fog = false;
    mat.envMapIntensity = 0.2;
    const inst = new THREE.InstancedMesh(geo, mat, N);
    const m4 = new THREE.Matrix4();
    const edgePos: number[] = [];
    const eg = new THREE.EdgesGeometry(geo).attributes.position.array as Float32Array;
    for (let i = 0; i < N; i++) {
      const u = r() * 2 - 1,
        th = r() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      const rad = 300 + Math.pow(r(), 0.7) * 520;
      const p = new THREE.Vector3(Math.cos(th) * s * rad, u * rad * 0.55, Math.sin(th) * s * rad).add(center);
      const size = 8 + Math.pow(r(), 2.0) * 60;
      const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(r() * 0.5, r() * 6, r() * 0.5));
      m4.compose(p, q, new THREE.Vector3(size, size * (0.25 + r() * 0.5), size));
      inst.setMatrixAt(i, m4);
      if (r() < 0.35) {
        const e = new THREE.Vector3();
        for (let k = 0; k < eg.length; k += 3) {
          e.set(eg[k], eg[k + 1], eg[k + 2]).applyMatrix4(m4);
          edgePos.push(e.x, e.y, e.z);
        }
      }
    }
    this.scene.add(inst);
    const eGeo = new THREE.BufferGeometry();
    eGeo.setAttribute("position", new THREE.Float32BufferAttribute(edgePos, 3));
    this.scene.add(new THREE.LineSegments(eGeo, new THREE.LineBasicMaterial({ color: new THREE.Color(1.6, 1.25, 0.8), transparent: true, opacity: 0.4, fog: false })));
    // nested enclosing cubes
    [900, 1300, 1750].forEach((s, i) => {
      const c = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(s, s * 0.7, s)),
        new THREE.LineBasicMaterial({ color: new THREE.Color(0.5, 0.45, 0.9).multiplyScalar(0.9 - i * 0.2), transparent: true, opacity: 0.6, fog: false })
      );
      c.position.copy(center);
      c.rotation.y = i * 0.35;
      c.userData.spin = (i % 2 ? -1 : 1) * 0.004;
      this.scene.add(c);
      this.enclosures.push(c);
    });
  }
  private enclosures: THREE.LineSegments[] = [];

  private buildBridges() {
    const stone = this.kit.pbr("stone", 0.6, { tint: 0xc8bfb0 });
    const H = HALF;
    for (const [a, b] of EDGES) {
      const A = LAYOUT[a],
        B = LAYOUT[b];
      const d = new THREE.Vector2(B.x - A.x, B.z - A.z).normalize();
      const sA = H / Math.max(Math.abs(d.x), Math.abs(d.y));
      const pa = new THREE.Vector3(A.x + d.x * (sA - 0.7), A.y, A.z + d.y * (sA - 0.7));
      const pb = new THREE.Vector3(B.x - d.x * (sA - 0.7), B.y, B.z - d.y * (sA - 0.7));
      const len = Math.hypot(pb.x - pa.x, pb.z - pa.z);
      const n = Math.ceil(len / 1.0);
      const g = new THREE.Group();
      const slabGeo = new THREE.BoxGeometry(2.3, 0.28, 0.92);
      slabGeo.translate(0, -0.14, 0);
      const slabs = new THREE.InstancedMesh(slabGeo, stone, n);
      slabs.castShadow = slabs.receiveShadow = true;
      const ang = Math.atan2(pb.x - pa.x, pb.z - pa.z);
      const pitch = Math.atan2(pb.y - pa.y, len);
      const mats: THREE.Matrix4[] = [];
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n;
        const p = new THREE.Vector3().lerpVectors(pa, pb, u);
        const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(-pitch, ang, 0, "YXZ"));
        const m = new THREE.Matrix4().compose(p, q, new THREE.Vector3(1, 1, 1));
        mats.push(m);
        slabs.setMatrixAt(i, new THREE.Matrix4().makeScale(0, 0, 0));
      }
      slabs.frustumCulled = false;
      g.add(slabs);
      const rails: THREE.Mesh[] = [];
      for (const side of [-1, 1]) {
        const off = new THREE.Vector3(Math.cos(ang) * side * 1.1, 0.55, -Math.sin(ang) * side * 1.1);
        const p0 = pa.clone().add(off),
          p1 = pb.clone().add(off);
        const rail = new THREE.Mesh(
          new THREE.CylinderGeometry(0.025, 0.025, 1, 6),
          new THREE.MeshBasicMaterial({ color: new THREE.Color(LORE[a].accent).multiplyScalar(2.2), transparent: true, opacity: 0 })
        );
        rail.position.lerpVectors(p0, p1, 0.5);
        rail.scale.y = p0.distanceTo(p1);
        rail.lookAt(p1);
        rail.rotateX(Math.PI / 2);
        g.add(rail);
        rails.push(rail);
      }
      this.scene.add(g);
      this.bridges.push({ a, b, pa, pb, group: g, slabs, slabMats: mats, built: false, walkable: false, buildK: 0, rails });
      // hide lantern posts that sit where the bridge lands
      for (const [idx, P] of [
        [a, pa],
        [b, pb],
      ] as const) {
        this.boxes[idx].group.traverse((o) => {
          if (!o.userData.lantern) return;
          const w = new THREE.Vector3();
          o.getWorldPosition(w);
          if (Math.hypot(w.x - P.x, w.z - P.z) < 2.2) o.visible = false;
        });
      }
    }
  }

  private bridgeOpen(b: Bridge) {
    const s = store.get().solved;
    if (b.b === 13) return s.slice(1, 13).every(Boolean);
    return s[b.a];
  }

  private updateBridges(instant = false) {
    for (const b of this.bridges) {
      if (b.built || !this.bridgeOpen(b)) continue;
      b.built = true;
      if (instant) {
        b.buildK = 1;
        b.walkable = true;
        this.applyBridge(b, 1);
      } else {
        b.buildK = 0.0001;
        audio.sfx("bridge");
        pushToast({ title: "新的桥梁已架起", sub: `${LORE[b.a].name} → ${LORE[b.b].stage} · ${LORE[b.b].name}`, kind: "bridge" });
      }
    }
  }

  private applyBridge(b: Bridge, k: number) {
    const n = b.slabMats.length;
    const m = new THREE.Matrix4();
    const p = new THREE.Vector3(),
      q = new THREE.Quaternion(),
      s = new THREE.Vector3();
    for (let i = 0; i < n; i++) {
      const local = clamp(k * (1 + n * 0.04) - (i / n) * n * 0.04 * 0.98);
      const e = 1 - Math.pow(1 - local, 3);
      b.slabMats[i].decompose(p, q, s);
      p.y -= (1 - e) * 7;
      const wob = new THREE.Quaternion().setFromEuler(new THREE.Euler((1 - e) * 1.5, (1 - e) * 2, (1 - e) * 0.8));
      q.multiply(wob);
      s.setScalar(local <= 0 ? 0 : 0.4 + e * 0.6);
      m.compose(p, q, s);
      b.slabs.setMatrixAt(i, m);
    }
    b.slabs.instanceMatrix.needsUpdate = true;
    b.rails.forEach((r) => ((r.material as THREE.MeshBasicMaterial).opacity = clamp(k * 1.4 - 0.4) * 0.8));
  }

  /* ───────────── API for boxes ───────────── */
  private makeAPI(i: number): GameAPI {
    return {
      sfx: (n) => audio.sfx(n),
      toast: (title, sub) => pushToast({ title, sub, kind: "info" }),
      say: (lines, speaker, onDone) => store.set({ dialog: { speaker: speaker ?? GUIDE_NAME, lines, index: 0, onDone } }),
      status: (text) => store.set({ boxStatus: text }),
      solve: () => this.spawnFragment(i),
      shake: (a) => (this.shakeAmt = Math.max(this.shakeAmt, a)),
      flash: (a) => (this.flashAmt = Math.max(this.flashAmt, a)),
      playerLocal: () => this.pos.clone().sub(this.boxes[i].group.position),
      carry: (item, add) => store.set((s) => ({ carrying: add ? [...s.carrying, item] : s.carrying.filter((x) => x !== item) })),
      carrying: () => store.get().carrying,
      isSolved: () => store.get().solved[i] || this.fragments[i] !== null,
      time: () => this.t,
      setDream: (v) => (this.dreamTarget = v),
      openCodex: (k) => store.set({ panel: "codex", codexFocus: k }),
      ending: () => this.startEnding(),
    };
  }

  private spawnFragment(i: number, restoring = false) {
    if (store.get().solved[i] || this.fragments[i]) return;
    const f = this.kit.fragment(LORE[i].accent);
    const fp = this.boxes[i].fragmentPos;
    f.position.copy(fp);
    f.scale.setScalar(0.001);
    this.boxes[i].group.add(f);
    this.fragments[i] = f;
    f.userData.born = restoring ? this.t - 2 : this.t;
    if (!restoring) {
      const pending = [...store.get().pending];
      pending[i] = true;
      store.set({ pending });
      store.save();
    }
    store.set({ boxStatus: i === 0 ? "拾起「引路之印」" : "拾起概念碎片" });
    if (!restoring) audio.sfx("interact");
  }

  private collectFragment(i: number) {
    const f = this.fragments[i];
    if (!f) return;
    this.boxes[i].group.remove(f);
    this.fragments[i] = null;
    const solved = [...store.get().solved];
    solved[i] = true;
    const pending = [...store.get().pending];
    pending[i] = false;
    store.set({ solved, pending });
    store.save();
    audio.sfx("collect");
    this.flashAmt = 0.35;
    const count = solved.slice(1, 13).filter(Boolean).length;
    if (i === 0) pushToast({ title: "获得「引路之印」", sub: "通往第一阶段的桥正在成形", kind: "fragment" });
    else pushToast({ title: `概念碎片 · ${LORE[i].stage}`, sub: `「${LORE[i].name}」已收录图鉴 —— ${count} / 12`, kind: "fragment" });
    if (count === 12 && i !== 0) {
      setTimeout(() => store.set({ dialog: { speaker: GUIDE_NAME, lines: ["十二枚碎片……都在你手里了。", "通往「？」的桥正在升起。它就在无限结合点的另一侧。"], index: 0 } }), 1800);
    }
    store.set({ boxStatus: this.boxes[i].status() });
    setTimeout(() => this.updateBridges(), 700);
  }

  /* ───────────── input ───────────── */
  private pointer = { down: false, x: 0, y: 0, sx: 0, sy: 0, button: 0, moved: false, id: -1 };
  private touches = new Map<number, { x: number; y: number }>();
  private pinchD = 0;

  private bindInput() {
    window.addEventListener("keydown", (e) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const k = e.key.toLowerCase();
      this.keys.add(k);
      const s = store.get();
      if (s.phase !== "playing") return;
      if (k === "m") store.set({ panel: s.panel === "map" ? null : "map" });
      if (k === "c" || k === "tab") {
        e.preventDefault();
        store.set({ panel: s.panel === "codex" ? null : "codex", codexFocus: Math.max(0, this.current) });
      }
      if (k === "escape") store.set({ panel: s.panel ? null : "settings" });
      if (s.dialog || s.panel) return;
      if (k === "e" || k === "f" || k === " " || k === "enter") {
        e.preventDefault();
        this.setAction(true);
      }
    });
    window.addEventListener("keyup", (e) => {
      const k = e.key.toLowerCase();
      this.keys.delete(k);
      if (k === "e" || k === "f" || k === " " || k === "enter") this.setAction(false);
    });
    window.addEventListener("blur", () => this.keys.clear());
    const el = this.renderer.domElement;
    el.addEventListener("contextmenu", (e) => e.preventDefault());
    el.addEventListener("pointerdown", (e) => {
      this.touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (this.touches.size === 2) {
        const [a, b] = [...this.touches.values()];
        this.pinchD = Math.hypot(a.x - b.x, a.y - b.y);
      }
      Object.assign(this.pointer, { down: true, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, button: e.button, moved: false, id: e.pointerId });
    });
    window.addEventListener("pointermove", (e) => {
      const t = this.touches.get(e.pointerId);
      if (this.touches.size === 2 && t) {
        const prev = { ...t };
        t.x = e.clientX;
        t.y = e.clientY;
        const [a, b] = [...this.touches.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        this.camDistTarget = clamp(this.camDistTarget * (this.pinchD / Math.max(1, d)), 12, 46);
        this.pinchD = d;
        this.camYawTarget -= ((e.clientX - prev.x) / window.innerWidth) * 2.2;
        this.pointer.moved = true;
        return;
      }
      if (t) {
        t.x = e.clientX;
        t.y = e.clientY;
      }
      if (!this.pointer.down || e.pointerId !== this.pointer.id) return;
      const dx = e.clientX - this.pointer.x;
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      if (Math.hypot(e.clientX - this.pointer.sx, e.clientY - this.pointer.sy) > 8) this.pointer.moved = true;
      if (this.pointer.moved && (this.pointer.button === 2 || this.pointer.button === 1 || e.pointerType === "mouse")) {
        this.camYawTarget -= (dx / window.innerWidth) * 3.2;
      } else if (this.pointer.moved && e.pointerType !== "mouse") {
        this.camYawTarget -= (dx / window.innerWidth) * 3.2;
      }
    });
    window.addEventListener("pointerup", (e) => {
      const wasTwo = this.touches.size >= 2;
      this.touches.delete(e.pointerId);
      if (!this.pointer.down || e.pointerId !== this.pointer.id) return;
      this.pointer.down = false;
      if (!this.pointer.moved && !wasTwo && this.pointer.button === 0 && e.target === el) this.clickAt(e.clientX, e.clientY);
    });
    window.addEventListener("pointercancel", (e) => {
      this.touches.delete(e.pointerId);
      if (this.pointer.id === e.pointerId) this.pointer.down = false;
    });
    el.addEventListener(
      "wheel",
      (e) => {
        e.preventDefault();
        this.camDistTarget = clamp(this.camDistTarget * (1 + Math.sign(e.deltaY) * 0.1), 12, 46);
      },
      { passive: false }
    );
  }

  setAction(down: boolean) {
    const s = store.get();
    if (s.phase !== "playing" || s.dialog || s.panel) {
      this.actionHeld = false;
      this.holdTarget = null;
      return;
    }
    if (down && !this.actionHeld) {
      this.actionHeld = true;
      const ia = this.nearestInteractable();
      if (ia && !ia.hold) {
        ia.onUse();
        this.refreshStatus();
      } else if (ia && ia.hold) {
        this.holdTarget = ia;
        this.holdT = 0;
      }
    } else if (!down) {
      this.actionHeld = false;
      this.holdTarget = null;
      this.holdT = 0;
    }
  }

  rotateCam(d: number) {
    this.camYawTarget += d;
  }
  zoomCam(f: number) {
    this.camDistTarget = clamp(this.camDistTarget * f, 12, 46);
  }

  private clickAt(cx: number, cy: number) {
    const s = store.get();
    if (s.phase !== "playing" || s.dialog || s.panel) return;
    const rect = this.renderer.domElement.getBoundingClientRect();
    const ndc = new THREE.Vector2(((cx - rect.left) / rect.width) * 2 - 1, -((cy - rect.top) / rect.height) * 2 + 1);
    this.raycaster.setFromCamera(ndc, this.camera);
    // interactable meshes first
    const box = this.boxes[this.current];
    if (box) {
      const targets: THREE.Object3D[] = [];
      const map = new Map<THREE.Object3D, Interactable>();
      box.interactables.forEach((ia) => {
        if (ia.mesh && (!ia.enabled || ia.enabled())) {
          targets.push(ia.mesh);
          ia.mesh.traverse((o) => map.set(o, ia));
        }
      });
      const hit = this.raycaster.intersectObjects(targets, true)[0];
      if (hit) {
        const ia = map.get(hit.object);
        if (ia) {
          const wp = ia.pos.clone().add(box.group.position);
          this.navigateTo(wp, ia);
          return;
        }
      }
    }
    const walkTargets = [...this.walkMeshes, ...this.bridges.filter((b) => b.walkable).map((b) => b.slabs)];
    const hit = this.raycaster.intersectObjects(walkTargets, false)[0];
    if (hit) {
      this.navigateTo(hit.point);
    }
  }

  /** Plan around physical props instead of walking into a collider forever. */
  navigateTo(world: THREE.Vector3, action: Interactable | null = null) {
    const start = { x: this.pos.x, z: this.pos.z };
    if (action && Math.hypot(world.x - start.x, world.z - start.z) < action.radius) {
      if (action.hold) {
        this.holdTarget = action;
        this.actionHeld = true;
        this.holdT = 0;
      } else {
        action.onUse();
        this.refreshStatus();
      }
      return true;
    }
    const walkable = (x: number, z: number) => !this.blocked(x, z);
    const candidates: Point[] = [];
    if (action) {
      const stand = Math.max(0.65, Math.min(action.radius * 0.7, action.radius - 0.15));
      for (let i = 0; i < 12; i++) {
        const a = i * Math.PI / 6;
        const p = { x: world.x + Math.cos(a) * stand, z: world.z + Math.sin(a) * stand };
        if (walkable(p.x, p.z)) candidates.push(p);
      }
      candidates.sort((a, b) => Math.hypot(a.x - start.x, a.z - start.z) - Math.hypot(b.x - start.x, b.z - start.z));
    } else if (walkable(world.x, world.z)) candidates.push({ x: world.x, z: world.z });
    // A direct route is preferred; try longer routes only when blocked by scenery.
    let path: Point[] | null = null;
    let chosen: Point | null = null;
    for (const candidate of candidates) {
      path = findPath(start, candidate, walkable);
      if (path) { chosen = candidate; break; }
    }
    if (!path || !chosen) {
      pushToast({ title: "这条路暂时无法通行", sub: "试着从另一侧靠近，或用地图前往已到访的盒子" });
      return false;
    }
    this.movePath = path;
    this.pendingUse = action;
    this.moveTarget = new THREE.Vector3(path[0].x, 0, path[0].z);
    this.showMarker(new THREE.Vector3(chosen.x, world.y, chosen.z));
    return true;
  }

  private showMarker(p: THREE.Vector3) {
    this.clickMarker.position.set(p.x, this.groundAt(p.x, p.z) ?? p.y, p.z).add(new THREE.Vector3(0, 0.05, 0));
    (this.clickMarker.material as THREE.MeshBasicMaterial).opacity = 1;
    this.clickMarker.scale.setScalar(1.6);
  }

  /* ───────────── world queries ───────────── */
  groundAt(x: number, z: number): number | null {
    let best: number | null = null;
    const H = HALF - 0.38;
    for (let i = 0; i < LAYOUT.length; i++) {
      const L = LAYOUT[i];
      if (Math.abs(x - L.x) < H && Math.abs(z - L.z) < H) best = best === null ? L.y : Math.max(best, L.y);
    }
    for (const b of this.bridges) {
      if (!b.walkable) continue;
      const ax = b.pa.x,
        az = b.pa.z,
        bx = b.pb.x,
        bz = b.pb.z;
      const dx = bx - ax,
        dz = bz - az;
      const l2 = dx * dx + dz * dz;
      const u = ((x - ax) * dx + (z - az) * dz) / l2;
      if (u < -0.02 || u > 1.02) continue;
      const px = ax + dx * u,
        pz = az + dz * u;
      if (Math.hypot(x - px, z - pz) > 1.0) continue;
      const y = b.pa.y + (b.pb.y - b.pa.y) * clamp(u);
      best = best === null ? y : Math.max(best, y);
    }
    return best;
  }

  private boxAt(x: number, z: number): number {
    for (let i = 0; i < LAYOUT.length; i++) {
      const L = LAYOUT[i];
      if (Math.abs(x - L.x) < HALF && Math.abs(z - L.z) < HALF) return i;
    }
    return -1;
  }

  private blocked(x: number, z: number): boolean {
    if (this.groundAt(x, z) === null) return true;
    const bi = this.boxAt(x, z);
    if (bi < 0) return false;
    const b = this.boxes[bi];
    const L = LAYOUT[bi];
    const lx = x - L.x,
      lz = z - L.z;
    for (const c of b.colliders) if (Math.hypot(lx - c.x, lz - c.z) < c.r + 0.28) return true;
    if (b.rects) for (const r of b.rects) if (Math.abs(lx - r.x) < r.w / 2 + 0.2 && Math.abs(lz - r.z) < r.d / 2 + 0.2) return true;
    return false;
  }

  private nearestInteractable(): Interactable | null {
    const b = this.boxes[this.current];
    if (!b) return null;
    const lp = this.pos.clone().sub(b.group.position);
    let best: Interactable | null = null;
    let bd = Infinity;
    for (const ia of b.interactables) {
      if (ia.auto) continue;
      if (ia.enabled && !ia.enabled()) continue;
      const d = Math.hypot(lp.x - ia.pos.x, lp.z - ia.pos.z);
      if (d < ia.radius && d < bd) {
        bd = d;
        best = ia;
      }
    }
    return best;
  }

  private refreshStatus() {
    const b = this.boxes[this.current];
    if (b && !this.fragments[this.current]) store.set({ boxStatus: b.status() });
  }

  /* ───────────── public controls ───────────── */
  start() {
    audio.start();
    audio.setVolumes(store.get().settings.music, store.get().settings.sfx);
    store.set({ phase: "playing" });
    this.camDistTarget = 24;
    this.enterBox(Math.max(0, this.boxAt(this.pos.x, this.pos.z)));
  }

  private saveLocation() {
    if (this.current < 0 || this.boxAt(this.pos.x, this.pos.z) !== this.current) return;
    store.set({ lastBox: this.current, lastPosition: [this.pos.x, this.pos.z] });
    store.save();
  }

  travel(i: number) {
    if (!store.get().visited[i]) return;
    const L = LAYOUT[i];
    const box = this.boxes[i];
    const cands = [
      [0, 3.5],
      [3, 3],
      [-3, 3],
      [0, -3.5],
      [3.5, 0],
      [-3.5, 0],
      [5, 5],
      [-5, 5],
      [5, -5],
      [-5, -5],
      [0, 6],
      [6, 0],
    ];
    this.fade = 1;
    audio.sfx("whoosh");
    for (const [x, z] of cands) {
      if (!this.blocked(L.x + x, L.z + z)) {
        this.pos.set(L.x + x, L.y, L.z + z);
        break;
      }
    }
    this.moveTarget = null;
    this.movePath = [];
    this.pendingUse = null;
    this.holdTarget = null;
    this.actionHeld = false;
    this.camTarget.copy(this.pos);
    store.set({ panel: null });
    this.saveLocation();
    void box;
  }

  setQuality(q: Quality) {
    store.set((s) => ({ settings: { ...s.settings, quality: q } }));
    store.save();
    // a full re-init is the most reliable way to rebuild textures/shadows
    location.reload();
  }

  setTiltShift(on: boolean) {
    this.post.final.uniforms.uBlur.value = on ? (this.quality === "high" ? 7 : this.quality === "medium" ? 5 : 0) : 0;
  }

  /* ───────────── ending ───────────── */
  private startEnding() {
    if (this.endingT >= 0) return;
    this.endingT = 0;
    store.set({ phase: "ending", endingStep: 0, dialog: null, prompt: null });
    const solved = [...store.get().solved];
    solved[13] = true;
    store.set({ solved });
    store.save();
  }

  endEnding(cont: boolean) {
    if (cont) {
      this.endingT = -1;
      this.camDistTarget = 24;
      store.set({ phase: "playing" });
    } else {
      store.set((s) => ({ cycle: s.cycle + 1 }));
      store.resetProgress();
      location.reload();
    }
  }

  /* ───────────── loop ───────────── */
  private onResize = () => {
    const w = this.container.clientWidth,
      h = this.container.clientHeight;
    this.renderer.setPixelRatio(this.basePixelRatio());
    this.renderer.setSize(w, h);
    this.camera.aspect = w / h;
    // keep the diorama framed on portrait phones
    this.camera.fov = w < h ? 42 : 30;
    this.camera.updateProjectionMatrix();
    this.post.setSize(w, h);
  };

  private loop = () => {
    if (!this.running) return;
    requestAnimationFrame(this.loop);
    const frameTime = this.clock.getDelta();
    if (document.hidden) {
      this.lowFpsTime = 0;
      return;
    }
    const dt = Math.min(0.05, frameTime);
    // Keep collision steps small, but advance visual time independently so slow devices
    // do not stretch dialogue rewards and world animations by several times.
    const visualDt = Math.min(0.2, frameTime);
    this.t += visualDt;
    this.update(dt, visualDt);
    this.post.render(visualDt);
    this.trackFps(frameTime);
  };

  private trackFps(dt: number) {
    this.fpsAcc += dt;
    this.fpsN++;
    if (this.fpsAcc >= 1) {
      const fps = this.fpsN / this.fpsAcc;
      store.set({ fps: Math.round(fps) });
      if (fps < 38) this.lowFpsTime += this.fpsAcc;
      else this.lowFpsTime = Math.max(0, this.lowFpsTime - 1);
      if (this.lowFpsTime > 3 && this.dprScale > 0.6) {
        this.dprScale -= 0.15;
        this.lowFpsTime = 0;
        this.onResize();
      }
      this.fpsAcc = 0;
      this.fpsN = 0;
    }
  }

  private update(dt: number, visualDt: number) {
    const s = store.get();
    const t = this.t;
    const playing = s.phase === "playing";
    if (s.dialog || s.panel) {
      this.joy.set(0, 0);
      this.holdTarget = null;
      this.actionHeld = false;
      this.holdT = 0;
    }

    // movement
    let moving = 0;
    if (playing && !s.dialog && !s.panel) {
      const f = new THREE.Vector3(),
        rgt = new THREE.Vector3();
      f.set(-Math.sin(this.camYaw), 0, -Math.cos(this.camYaw));
      rgt.set(-f.z, 0, f.x);
      const dir = new THREE.Vector3();
      const k = this.keys;
      if (k.has("w") || k.has("arrowup")) dir.add(f);
      if (k.has("s") || k.has("arrowdown")) dir.sub(f);
      if (k.has("d") || k.has("arrowright")) dir.add(rgt);
      if (k.has("a") || k.has("arrowleft")) dir.sub(rgt);
      if (this.joy.lengthSq() > 0.01) dir.addScaledVector(f, -this.joy.y).addScaledVector(rgt, this.joy.x);
      if (k.has("q")) this.camYawTarget += dt * 1.8;
      if (k.has("r")) this.camYawTarget -= dt * 1.8;
      if (dir.lengthSq() > 0.001) {
        this.moveTarget = null;
        this.movePath = [];
        this.pendingUse = null;
      } else if (this.moveTarget) {
        dir.set(this.moveTarget.x - this.pos.x, 0, this.moveTarget.z - this.pos.z);
        const d = dir.length();
        const stopR = this.movePath.length > 1 ? 0.22 : 0.18;
        if (d < stopR) {
          this.movePath.shift();
          if (this.movePath.length) {
            this.moveTarget.set(this.movePath[0].x, 0, this.movePath[0].z);
          } else {
            this.moveTarget = null;
          }
          if (!this.moveTarget && this.pendingUse) {
            const ia = this.pendingUse;
            this.pendingUse = null;
            if (!ia.enabled || ia.enabled()) {
              if (ia.hold) {
                this.holdTarget = ia;
                this.actionHeld = true;
                this.holdT = 0;
              } else {
                ia.onUse();
                this.refreshStatus();
              }
            }
          }
          dir.set(0, 0, 0);
        }
      }
      const mag = Math.min(1, dir.length());
      if (mag > 0.01) {
        dir.normalize();
        const speed = 4.4 * (this.joy.lengthSq() > 0.01 ? Math.min(1, this.joy.length() * 1.2) : 1);
        const step = dir.clone().multiplyScalar(speed * dt * mag);
        const nx = this.pos.x + step.x,
          nz = this.pos.z + step.z;
        if (!this.blocked(nx, nz)) {
          this.pos.x = nx;
          this.pos.z = nz;
        } else if (!this.blocked(nx, this.pos.z)) this.pos.x = nx;
        else if (!this.blocked(this.pos.x, nz)) this.pos.z = nz;
        else if (this.moveTarget) {
          this.moveTarget = null;
          this.movePath = [];
          this.pendingUse = null;
        }
        const targetYaw = Math.atan2(dir.x, dir.z);
        let dy = targetYaw - this.yaw;
        while (dy > Math.PI) dy -= Math.PI * 2;
        while (dy < -Math.PI) dy += Math.PI * 2;
        this.yaw += dy * Math.min(1, dt * 12);
        moving = mag;
        this.stepT -= dt;
        if (this.stepT <= 0) {
          audio.sfx("step");
          this.stepT = 0.34;
        }
      }
    }
    const gy = this.groundAt(this.pos.x, this.pos.z);
    if (gy !== null) this.pos.y = damp(this.pos.y, gy, 14, dt);
    this.player.root.position.copy(this.pos);
    this.player.root.rotation.y = this.yaw;
    this.player.update(t, visualDt, moving);
    for (const m of this.kit.grassMats) m.uniforms.uPlayer.value.copy(this.pos);

    // current box
    const bi = this.boxAt(this.pos.x, this.pos.z);
    if (bi >= 0 && bi !== this.current) {
      if (playing) this.enterBox(bi);
      else this.current = bi;
    }

    // interactions
    if (playing && !s.dialog && !s.panel && this.current >= 0) {
      const b = this.boxes[this.current];
      const lp = this.pos.clone().sub(b.group.position);
      for (const ia of b.interactables) {
        if (!ia.auto) continue;
        const inside = Math.hypot(lp.x - ia.pos.x, lp.z - ia.pos.z) < ia.radius;
        const was = this.insideAuto.has(ia.id);
        if (inside && !was) {
          this.insideAuto.add(ia.id);
          if (!ia.enabled || ia.enabled()) {
            ia.onUse();
            this.refreshStatus();
          }
        } else if (!inside && was) this.insideAuto.delete(ia.id);
      }
      // fragment pickup
      const f = this.fragments[this.current];
      if (f && t - f.userData.born > 1.2 && Math.hypot(lp.x - f.position.x, lp.z - f.position.z) < 1.15) this.collectFragment(this.current);
      // prompt
      const near = s.dialog || s.panel ? null : this.nearestInteractable();
      if (this.holdTarget && this.actionHeld) {
        if (near !== this.holdTarget || (this.holdTarget.enabled && !this.holdTarget.enabled())) {
          this.holdTarget = null;
          this.holdT = 0;
          this.actionHeld = false;
            } else {
          this.holdT += visualDt;
        }
        if (this.holdTarget && this.holdT >= (this.holdTarget.hold ?? 1)) {
          const ia = this.holdTarget;
          this.holdTarget = null;
          this.holdT = 0;
          this.actionHeld = false;
              ia.onUse();
          this.refreshStatus();
        }
      }
      const label = near ? (typeof near.label === "function" ? near.label() : near.label) : null;
      const progress = this.holdTarget ? this.holdT / (this.holdTarget.hold ?? 1) : 0;
      const prev = s.prompt;
      if (!label) {
        if (prev) store.set({ prompt: null });
      } else if (!prev || prev.text !== label || Math.abs((prev.progress ?? 0) - progress) > 0.02 || prev.hold !== !!near?.hold) {
        store.set({ prompt: { text: label, hold: !!near?.hold, progress } });
      }
    } else if (s.prompt) {
      store.set({ prompt: null });
    }

    // fragments animation
    this.fragments.forEach((f) => {
      if (!f) return;
      const age = t - f.userData.born;
      f.scale.setScalar(Math.min(1, age / 1.0) * (1 + Math.max(0, 1 - age) * 0.3));
      f.userData.anim(t);
    });

    // bridges
    for (const b of this.bridges) {
      if (b.built && b.buildK > 0 && b.buildK < 1) {
        b.buildK = Math.min(1, b.buildK + dt / 3.2);
        this.applyBridge(b, b.buildK);
        if (b.buildK >= 1) b.walkable = true;
      }
    }

    // boxes update (only near ones animate)
    for (let i = 0; i < this.boxes.length; i++) {
      const L = LAYOUT[i];
      const d = Math.hypot(L.x - this.camTarget.x, L.z - this.camTarget.z);
      const near = d < 60 || s.phase === "title" ? (s.phase === "title" ? i <= 1 : true) : false;
      this.boxes[i].group.visible = d < 260 || s.phase === "ending";
      this.boxes[i].update(t, visualDt, near || s.phase === "ending");
      this.labels[i].visible = i !== this.current && d > 14;
      (this.labels[i].material as THREE.SpriteMaterial).opacity = clamp((d - 14) / 20) * 0.95;
    }
    this.kit.update(t, visualDt);
    this.enclosures.forEach((c) => (c.rotation.y += c.userData.spin * dt));

    // dream / tint / sky
    if (this.current !== 9) this.dreamTarget = 0;
    this.dream = damp(this.dream, this.dreamTarget, 1.5, dt);
    this.sky.uniforms.uTime.value = t;
    this.sky.uniforms.uDream.value = this.dream;
    const fog = this.scene.fog as THREE.FogExp2;
    fog.color.setRGB(0.106, 0.09, 0.2).lerp(new THREE.Color(0.85, 0.72, 0.85), this.dream * 0.7);
    this.hemi.intensity = 0.75 + this.dream * 0.5;
    const tint = BOX_TINT[Math.max(0, this.current)] ?? [1, 1, 1];
    this.tintCur.x = damp(this.tintCur.x, tint[0], 1.2, dt);
    this.tintCur.y = damp(this.tintCur.y, tint[1], 1.2, dt);
    this.tintCur.z = damp(this.tintCur.z, tint[2], 1.2, dt);
    this.post.final.uniforms.uTint.value.setRGB(this.tintCur.x, this.tintCur.y, this.tintCur.z);

    // click marker
    const mm = this.clickMarker.material as THREE.MeshBasicMaterial;
    mm.opacity = Math.max(0, mm.opacity - dt * 1.5);
    this.clickMarker.scale.setScalar(1 + mm.opacity * 0.6);

    this.updateCamera(visualDt);
    audio.update(visualDt);

    if (playing && !s.dialog && !s.panel) {
      this.saveTimer += visualDt;
      if (this.saveTimer > 6) {
        this.saveTimer = 0;
        this.saveLocation();
      }
    }

    this.flashAmt = Math.max(0, this.flashAmt - visualDt * 1.4);
    this.fade = Math.max(0, this.fade - Math.max(visualDt, 0.033) * 0.9);
    this.post.final.uniforms.uFlash.value = this.flashAmt;
    this.post.final.uniforms.uFade.value = this.fade;
  }

  private enterBox(i: number) {
    const prev = this.current;
    this.current = i;
    this.holdTarget = null;
    this.actionHeld = false;
    this.holdT = 0;
    const s = store.get();
    const visited = [...s.visited];
    const first = !visited[i];
    visited[i] = true;
    store.set({ currentBox: i, visited, boxStatus: this.fragments[i] ? "拾起概念碎片" : this.boxes[i].status(), banner: { title: LORE[i].name, sub: LORE[i].en, stage: LORE[i].stage, key: Date.now() } });
    store.save();
    this.saveLocation();
    audio.setMood(i);
    this.boxes[i].onEnter?.();
    this.insideAuto.clear();
    if (first && prev >= 0 && i !== 0 && s.phase === "playing" && !s.solved[i]) {
      setTimeout(() => {
        if (this.current === i && !store.get().dialog) store.set({ dialog: { speaker: GUIDE_NAME, lines: [...LORE[i].arrive, `目标：${LORE[i].task}`], index: 0 } });
      }, 900);
    }
  }

  private updateCamera(dt: number) {
    const s = store.get();
    let target = this.pos.clone().add(new THREE.Vector3(0, 1.0, 0));
    let dist = this.camDistTarget;
    let pitch = 0.62 + (this.camDistTarget - 12) / 34 * 0.2;
    if (s.phase === "title" || s.phase === "loading") {
      this.camYawTarget += dt * 0.06;
      target = new THREE.Vector3(0, 1.5, -6);
      dist = 34;
      pitch = 0.5;
    }
    if (s.phase === "ending" && this.endingT >= 0) {
      this.endingT += dt;
      const k = clamp(this.endingT / 22);
      const e = k * k * (3 - 2 * k);
      target = this.pos.clone().lerp(new THREE.Vector3(0, 10, -136), e);
      dist = 24 + e * 620;
      pitch = 0.6 + e * 0.5;
      this.camYawTarget += dt * 0.05;
      const step = Math.min(ENDING_LINES.length, Math.floor(this.endingT / 4.2));
      if (step !== s.endingStep) store.set({ endingStep: step });
    }
    this.camYaw = damp(this.camYaw, this.camYawTarget, 6, dt);
    this.camDist = damp(this.camDist, dist, s.phase === "ending" ? 1.2 : 4, dt);
    this.camPitch = damp(this.camPitch, pitch, 3, dt);
    this.camTarget.lerp(target, 1 - Math.exp(-(s.phase === "ending" ? 1.5 : 5) * dt));
    const cp = this.camTarget.clone().add(
      new THREE.Vector3(Math.sin(this.camYaw) * Math.cos(this.camPitch), Math.sin(this.camPitch), Math.cos(this.camYaw) * Math.cos(this.camPitch)).multiplyScalar(this.camDist)
    );
    if (this.shakeAmt > 0) {
      cp.add(new THREE.Vector3((Math.random() - 0.5) * this.shakeAmt, (Math.random() - 0.5) * this.shakeAmt, (Math.random() - 0.5) * this.shakeAmt));
      this.shakeAmt = Math.max(0, this.shakeAmt - dt * 0.8);
    }
    this.camera.position.copy(cp);
    this.camera.lookAt(this.camTarget);
    this.camera.far = s.phase === "ending" ? 4000 : 3000;
    this.camera.updateProjectionMatrix();
    this.skyMesh.position.copy(this.camera.position);

    // sun follows the player for a tight shadow frustum
    const sunDir = new THREE.Vector3(0.45, 0.85, 0.35).normalize();
    this.sun.position.copy(this.camTarget).addScaledVector(sunDir, 40);
    this.sun.target.position.copy(this.camTarget);

    // fade tree foliage that hides the traveler
    const cam = this.camera.position;
    const head = this.pos.clone().add(new THREE.Vector3(0, 0.8, 0));
    const seg = head.clone().sub(cam);
    const segL = seg.length();
    seg.divideScalar(segL);
    const wp = new THREE.Vector3();
    for (const o of this.kit.occluders) {
      o.obj.getWorldPosition(wp);
      wp.y += 2.2 * o.obj.scale.y;
      const along = wp.clone().sub(cam).dot(seg);
      let target = 1;
      if (along > 0 && along < segL - 0.3) {
        const perp = wp.clone().sub(cam).addScaledVector(seg, -along).length();
        if (perp < 2.0 * o.obj.scale.x) target = 0.22;
      }
      o.mat.opacity = damp(o.mat.opacity, target, 8, dt);
      o.mat.depthWrite = o.mat.opacity > 0.95;
    }

    // tilt-shift focus at the player's screen position
    const pp = this.pos.clone().add(new THREE.Vector3(0, 0.7, 0)).project(this.camera);
    const fy = s.phase === "playing" ? clamp(pp.y * 0.5 + 0.5, 0.2, 0.8) : 0.5;
    const u = this.post.final.uniforms.uFocus.value;
    u.y = damp(u.y, fy, 4, dt);
    this.post.final.uniforms.uBand.value = s.phase === "ending" ? 0.6 : 0.17 + (this.camDist - 12) / 34 * 0.08;
  }
}

function tick() {
  return new Promise((r) => setTimeout(r, 0));
}
