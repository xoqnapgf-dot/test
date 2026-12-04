import * as THREE from "three";
import { TrackballControls } from "three/examples/jsm/controls/TrackballControls.js";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { ShaderPass } from "three/examples/jsm/postprocessing/ShaderPass.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { Cube } from "./cube";
import { World } from "./worlds";
import { Life } from "./creatures";

const bgVert = /* glsl */ `
varying vec3 vDir;
void main(){ vDir = normalize(position); vec4 p = projectionMatrix * modelViewMatrix * vec4(position, 1.0); gl_Position = p.xyww; }`;
const bgFrag = /* glsl */ `
varying vec3 vDir;
uniform float uTime;
float h31(vec3 p){ return fract(sin(dot(p, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float n3(vec3 p){ vec3 i = floor(p); vec3 f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(mix(h31(i), h31(i+vec3(1,0,0)), f.x), mix(h31(i+vec3(0,1,0)), h31(i+vec3(1,1,0)), f.x), f.y),
             mix(mix(h31(i+vec3(0,0,1)), h31(i+vec3(1,0,1)), f.x), mix(h31(i+vec3(0,1,1)), h31(i+vec3(1,1,1)), f.x), f.y), f.z); }
float fbm(vec3 p){ float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++){ s += a * n3(p); p *= 2.02; a *= 0.5; } return s; }
// the void itself is faintly stained by the six families, each along its own axis
vec3 familyStain(vec3 d){
  vec3 c = vec3(0.0);
  float k = max(dot(d, vec3( 1.0, 0.0, 0.0)), 0.0); c += vec3(0.46, 0.20, 0.13) * pow(k, 30.0);
  k = max(dot(d, vec3( 0.0, 0.0, 1.0)), 0.0);      c += vec3(0.09, 0.36, 0.30) * pow(k, 30.0);
  k = max(dot(d, vec3( 0.0, 1.0, 0.0)), 0.0);      c += vec3(0.26, 0.27, 0.56) * pow(k, 30.0);
  k = max(dot(d, vec3( 0.0, 0.0,-1.0)), 0.0);      c += vec3(0.30, 0.33, 0.40) * pow(k, 30.0);
  k = max(dot(d, vec3( 0.0,-1.0, 0.0)), 0.0);      c += vec3(0.13, 0.23, 0.55) * pow(k, 30.0);
  k = max(dot(d, vec3(-1.0, 0.0, 0.0)), 0.0);      c += vec3(0.30, 0.22, 0.55) * pow(k, 30.0);
  return c;
}
float starField(vec3 d, float scale, float thresh, float speed){
  vec3 g = d * scale;
  vec3 id = floor(g);
  float h = h31(id);
  vec3 off = vec3(h31(id + 1.3), h31(id + 2.7), h31(id + 5.1)) - 0.5;
  float sd = length(fract(g) - 0.5 - off * 0.7);
  float tw = 0.55 + 0.45 * sin(uTime * (0.4 + h * 1.8) + h * 40.0);
  return step(thresh, h) * smoothstep(0.11, 0.0, sd) * tw;
}
void main(){
  vec3 d = normalize(vDir);
  vec3 c = mix(vec3(0.014, 0.017, 0.030), vec3(0.046, 0.054, 0.090), smoothstep(-0.85, 0.95, d.y));
  float neb = fbm(d * 2.1 + vec3(0.0, uTime * 0.0035, 0.0));
  float neb2 = fbm(d * 4.3 - 4.0 + uTime * 0.002);
  c += vec3(0.11, 0.065, 0.17) * pow(neb, 3.0) * 0.60;
  c += vec3(0.03, 0.10, 0.13) * pow(neb2, 3.6) * 0.48;
  c += familyStain(d) * 0.13 * (0.6 + 0.4 * neb);
  // drifting dust far below the horizon glow
  float dust = fbm(d * 9.0 + vec3(uTime * 0.012, 0.0, -uTime * 0.008));
  c += vec3(0.30, 0.32, 0.44) * smoothstep(0.62, 0.9, dust) * 0.055 * (1.0 - abs(d.y));
  // two star layers: sparse bright, dense faint
  c += vec3(0.78, 0.83, 1.00) * starField(d, 150.0, 0.986, 1.0) * 0.60;
  c += vec3(0.70, 0.76, 0.95) * starField(d + 3.7, 330.0, 0.975, 1.0) * 0.20;
  gl_FragColor = vec4(c, 1.0);
}`;

const gradeVert = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
// display-space finish: split tone, restrained vignette, edge chromatic fringe,
// and grain that also breaks up banding in the dark field
const gradeFrag = /* glsl */ `
uniform sampler2D tDiffuse;
uniform float uTime;
uniform vec2 uRes;
uniform float uAmount;
varying vec2 vUv;
void main(){
  vec2 uv = vUv;
  vec2 c = uv - 0.5;
  float r2 = dot(c, c);
  float ca = 0.0022 * r2 * uAmount;
  vec3 col;
  col.r = texture2D(tDiffuse, uv + c * ca).r;
  col.g = texture2D(tDiffuse, uv).g;
  col.b = texture2D(tDiffuse, uv - c * ca).b;
  col = clamp(col, 0.0, 1.0);
  col = col * col * (3.0 - 2.0 * col) * 0.10 + col * 0.955;
  float lum = dot(col, vec3(0.2126, 0.7152, 0.0722));
  col = mix(col, lum * vec3(0.90, 0.96, 1.12), smoothstep(0.22, 0.0, lum) * 0.40);
  col = mix(col, lum * vec3(1.06, 1.00, 0.93), smoothstep(0.55, 1.0, lum) * 0.22);
  col *= 1.0 - smoothstep(0.22, 0.98, r2 * 1.42) * 0.46 * uAmount;
  float g = fract(sin(dot(uv * uRes * 0.5 + fract(uTime) * vec2(37.1, 17.3), vec2(12.9898, 78.233))) * 43758.5453);
  col += (g - 0.5) * 0.024 * uAmount;
  gl_FragColor = vec4(col, 1.0);
}`;

export class Engine {
  container: HTMLElement;
  renderer!: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 400);
  composer!: EffectComposer;
  bloom!: UnrealBloomPass;
  controls!: TrackballControls;
  cube!: Cube;
  worlds: World[] = [];
  life!: Life;
  bgU = { uTime: { value: 0 } };
  gradeU!: Record<string, THREE.IUniform>;
  intro = 0;
  restDist = 23.4;
  mobile = false;
  raf = 0;
  last = 0;
  time = 0;
  disposed = false;
  lastInteract = performance.now();
  mode: "rest" | "scramble" | "solve" = "rest";
  restTimer = 8;
  drift = 0;
  private ray = new THREE.Raycaster();
  private ndc = new THREE.Vector2();
  private drag: {
    id: number;
    n: THREE.Vector3;
    p0: THREE.Vector3;
    plane: THREE.Plane;
    cubie: THREE.Object3D;
    decided: boolean;
    axis: number;
    layer: number;
    tvec: THREE.Vector3;
    angle: number;
    vel: number;
    lastT: number;
  } | null = null;
  private pointers = new Set<number>();
  private listeners: [EventTarget, string, EventListenerOrEventListenerObject, AddEventListenerOptions?][] = [];

  constructor(container: HTMLElement) {
    this.container = container;
  }

  private on(t: EventTarget, ev: string, fn: EventListenerOrEventListenerObject, opt?: AddEventListenerOptions) {
    t.addEventListener(ev, fn, opt);
    this.listeners.push([t, ev, fn, opt]);
  }

  async init(progress: (p: number) => void) {
    const tick = () =>
      new Promise<void>((res, rej) =>
        requestAnimationFrame(() => (this.disposed ? rej(new Error("disposed")) : res()))
      );
    progress(0.04);
    await tick();
    const r = new THREE.WebGLRenderer({ antialias: false, powerPreference: "high-performance" });
    this.renderer = r;
    this.mobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod|Mobile|Silk/i.test(navigator.userAgent);
    r.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mobile ? 1.6 : 2));
    r.toneMapping = THREE.NeutralToneMapping;
    r.toneMappingExposure = 1.0;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.domElement.style.display = "block";
    r.domElement.style.touchAction = "none";
    this.container.appendChild(r.domElement);
    const pm = new THREE.PMREMGenerator(r);
    this.scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    (this.scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 0.42;
    pm.dispose();

    // background sky sphere
    const bg = new THREE.Mesh(
      new THREE.SphereGeometry(150, 48, 32),
      new THREE.ShaderMaterial({ vertexShader: bgVert, fragmentShader: bgFrag, uniforms: this.bgU, side: THREE.BackSide, depthWrite: false })
    );
    bg.frustumCulled = false;
    bg.renderOrder = -10;
    this.scene.add(bg);

    // lights
    this.scene.add(new THREE.HemisphereLight(0xcfd8ff, 0x1c1622, 0.55));
    const key = new THREE.DirectionalLight(0xfff1e2, 1.45);
    key.position.set(6, 10, 7);
    this.scene.add(key);
    const rim = new THREE.DirectionalLight(0x9fb4ff, 0.55);
    rim.position.set(-8, -4, -6);
    this.scene.add(rim);
    progress(0.14);
    await tick();

    // cube
    this.cube = new Cube();
    this.scene.add(this.cube.root);
    progress(0.3);
    await tick();

    // worlds
    for (let i = 0; i < 6; i++) {
      const w = new World(i, r.getPixelRatio());
      this.worlds.push(w);
      this.scene.add(w.group);
      progress(0.3 + (i + 1) * 0.06);
      await tick();
    }
    this.syncWorlds();
    this.cube.onChange = () => this.syncWorlds();

    // life & passages
    this.life = new Life(this.worlds, this.scene);
    progress(0.72);
    await tick();

    // camera & controls
    this.camera.position.set(13.2, 9.6, 16.8);
    this.camera.lookAt(0, 0, 0);
    // cinematic arrival: start far out and ease in over the first seconds
    this.restDist = this.camera.position.length();
    this.camera.position.multiplyScalar(40 / this.restDist);
    this.intro = 0;
    this.setupInput();
    const c = new TrackballControls(this.camera, r.domElement);
    c.rotateSpeed = 2.6;
    c.zoomSpeed = 0.9;
    c.noPan = true;
    c.staticMoving = false;
    c.dynamicDampingFactor = 0.075;
    c.minDistance = 9.6;
    c.maxDistance = 36;
    this.controls = c;

    // post
    const size = new THREE.Vector2();
    r.getDrawingBufferSize(size);
    const rt = new THREE.WebGLRenderTarget(size.x, size.y, { type: THREE.HalfFloatType, samples: 4 });
    this.composer = new EffectComposer(r, rt);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    // threshold above 1.0: only small emissive accents (lanterns, LEDs) may softly glow
    this.bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.17, 0.42, 1.08);
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
    this.gradeU = {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uRes: { value: new THREE.Vector2(size.x, size.y) },
      uAmount: { value: 1 },
    };
    this.composer.addPass(new ShaderPass({ uniforms: this.gradeU, vertexShader: gradeVert, fragmentShader: gradeFrag }));
    this.resize();
    this.on(window, "resize", () => this.resize());
    progress(0.82);
    await tick();

    try {
      const anyR = r as THREE.WebGLRenderer & { compileAsync?: (s: THREE.Object3D, c: THREE.Camera) => Promise<unknown> };
      if (anyR.compileAsync) await anyR.compileAsync(this.scene, this.camera);
      else r.compile(this.scene, this.camera);
    } catch {
      /* compile on first frame instead */
    }
    progress(0.95);
    await tick();
    this.composer.render();
    progress(1);
    this.last = performance.now();
    const loop = () => {
      if (this.disposed) return;
      this.raf = requestAnimationFrame(loop);
      this.frame();
    };
    loop();
  }

  private syncWorlds() {
    this.cube.faces.forEach((f, i) => this.worlds[i].setComposition(f.homes, f.abilities, f.links, f.complete));
  }

  resize() {
    if (!this.renderer) return;
    const w = this.container.clientWidth || window.innerWidth;
    const h = this.container.clientHeight || window.innerHeight;
    this.renderer.setSize(w, h, false);
    this.renderer.domElement.style.width = "100%";
    this.renderer.domElement.style.height = "100%";
    this.camera.aspect = w / h;
    // keep the whole ring of worlds in view on portrait screens
    const asp = w / h;
    this.camera.fov = asp < 1.2 ? Math.min(70, (2 * Math.atan(Math.tan((21 * Math.PI) / 180) / asp) * 180) / Math.PI) : 38;
    this.camera.updateProjectionMatrix();
    const pr = this.renderer.getPixelRatio();
    this.composer?.setPixelRatio(pr);
    this.composer?.setSize(w, h);
    if (this.gradeU) (this.gradeU.uRes.value as THREE.Vector2).set(w * pr, h * pr);
    this.controls?.handleResize();
  }

  // ---------------- interaction ----------------
  private setNdc(e: PointerEvent) {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
    this.ray.setFromCamera(this.ndc, this.camera);
  }

  private hitCube() {
    const hits = this.ray.intersectObjects(this.cube.cubies, true);
    return hits.length ? hits[0] : null;
  }

  private setupInput() {
    const el = this.renderer.domElement;
    const snap = (v: THREE.Vector3) => {
      const ax = Math.abs(v.x),
        ay = Math.abs(v.y),
        az = Math.abs(v.z);
      if (ax >= ay && ax >= az) return new THREE.Vector3(Math.sign(v.x), 0, 0);
      if (ay >= az) return new THREE.Vector3(0, Math.sign(v.y), 0);
      return new THREE.Vector3(0, 0, Math.sign(v.z));
    };
    const axisOf = (v: THREE.Vector3) => (Math.abs(v.x) > 0.5 ? 0 : Math.abs(v.y) > 0.5 ? 1 : 2);

    this.on(el, "pointerdown", ((e: PointerEvent) => {
      this.lastInteract = performance.now();
      this.intro = 1;
      this.pointers.add(e.pointerId);
      if (this.pointers.size > 1 || this.drag) return;
      if (e.button !== undefined && e.button > 0) return;
      this.setNdc(e);
      let hit = this.hitCube();
      if (!hit) return;
      // the player takes over: settle any automatic motion first
      this.cube.clearQueue();
      this.cube.finishNow();
      this.mode = "rest";
      this.restTimer = 18;
      hit = this.hitCube();
      if (!hit) return;
      const obj = hit.object;
      const isSticker = obj.userData.sticker !== undefined;
      const cubie = isSticker ? obj.parent! : obj;
      let n: THREE.Vector3;
      if (isSticker) n = new THREE.Vector3(0, 0, 1).transformDirection(obj.matrixWorld);
      else n = (hit.face ? hit.face.normal.clone() : new THREE.Vector3(0, 0, 1)).transformDirection(obj.matrixWorld);
      n = snap(n);
      this.controls.enabled = false;
      el.setPointerCapture(e.pointerId);
      this.drag = {
        id: e.pointerId,
        n,
        p0: hit.point.clone(),
        plane: new THREE.Plane().setFromNormalAndCoplanarPoint(n, hit.point),
        cubie,
        decided: false,
        axis: 0,
        layer: 0,
        tvec: new THREE.Vector3(),
        angle: 0,
        vel: 0,
        lastT: performance.now(),
      };
    }) as EventListener);

    this.on(el, "pointermove", ((e: PointerEvent) => {
      if (this.pointers.size) this.lastInteract = performance.now();
      const d = this.drag;
      if (!d) {
        if (e.pointerType === "mouse" && !this.pointers.size) {
          this.setNdc(e);
          el.style.cursor = this.hitCube() ? "grab" : "default";
        }
        return;
      }
      if (e.pointerId !== d.id) return;
      this.setNdc(e);
      const p = new THREE.Vector3();
      if (!this.ray.ray.intersectPlane(d.plane, p)) return;
      const delta = p.sub(d.p0);
      if (!d.decided) {
        if (delta.length() < 0.09) return;
        const nAxis = axisOf(d.n);
        const cand = [0, 1, 2].filter((a) => a !== nAxis);
        const dragAxis = Math.abs(delta.getComponent(cand[0])) > Math.abs(delta.getComponent(cand[1])) ? cand[0] : cand[1];
        const rot = 3 - nAxis - dragAxis;
        d.axis = rot;
        d.layer = Math.round(d.cubie.position.getComponent(rot));
        const e3 = new THREE.Vector3().setComponent(rot, 1);
        d.tvec.crossVectors(e3, d.p0);
        d.decided = true;
        this.cube.beginInteractive(rot, d.layer);
        el.style.cursor = "grabbing";
      }
      let ang = delta.dot(d.tvec) / Math.max(d.tvec.lengthSq(), 1e-4);
      if (d.layer === 0) ang = 0.16 * Math.tanh(ang / 0.3); // centre layers are fixed: gentle rubber band
      const now = performance.now();
      const dtm = Math.max(1, now - d.lastT) / 1000;
      d.vel = d.vel * 0.6 + ((ang - d.angle) / dtm) * 0.4;
      d.angle = ang;
      d.lastT = now;
      this.cube.setInteractiveAngle(ang);
    }) as EventListener);

    const up = ((e: PointerEvent) => {
      this.pointers.delete(e.pointerId);
      const d = this.drag;
      if (!d || e.pointerId !== d.id) return;
      this.lastInteract = performance.now();
      if (d.decided) {
        let target = 0;
        if (d.layer !== 0) {
          const q = Math.PI / 2;
          const proj = d.angle + THREE.MathUtils.clamp(d.vel, -6, 6) * 0.1;
          target = Math.round(proj / q) * q;
        }
        this.cube.releaseInteractive(target);
      }
      this.drag = null;
      this.controls.enabled = true;
      el.style.cursor = "default";
      try {
        el.releasePointerCapture(e.pointerId);
      } catch {
        /* ignore */
      }
    }) as EventListener;
    this.on(el, "pointerup", up);
    this.on(el, "pointercancel", up);
    this.on(el, "lostpointercapture", up);
    this.on(window, "blur", () => {
      this.pointers.clear();
      if (this.drag) {
        if (this.drag.decided) this.cube.releaseInteractive(this.drag.layer === 0 ? 0 : Math.round(this.drag.angle / (Math.PI / 2)) * (Math.PI / 2));
        this.drag = null;
        this.controls.enabled = true;
      }
    });
    this.on(el, "wheel", () => (this.lastInteract = performance.now()), { passive: true });
  }

  /** corner button: slowly restore everything */
  restore() {
    this.lastInteract = performance.now();
    if (this.drag) return;
    this.cube.solve();
    this.mode = "solve";
  }

  // ---------------- loop ----------------
  private frame() {
    const now = performance.now();
    const dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    this.time += dt;
    const t = this.time % 7200;

    // director: keeps the world alive when nobody is touching it
    if (!this.cube.busy && !this.drag) {
      if (this.mode !== "rest") {
        this.mode = "rest";
        this.restTimer = this.cube.isSolved() ? 22 : 30;
      }
      this.restTimer -= dt;
      const idle = (now - this.lastInteract) / 1000;
      if (this.restTimer <= 0 && idle > 9) {
        if (this.cube.isSolved()) {
          this.cube.scramble(Math.random() < 0.38 ? "axis" : "full");
          this.mode = "scramble";
        } else {
          this.cube.solve();
          this.mode = "solve";
          if (!this.cube.busy) this.restTimer = 10;
        }
      }
    }

    if (this.intro < 1) {
      this.intro = Math.min(1, this.intro + dt / 4.6);
      const e = 1 - Math.pow(1 - this.intro, 3);
      const want = THREE.MathUtils.lerp(40, this.restDist, e);
      const cur = this.camera.position.length();
      if (cur > 0.001) this.camera.position.multiplyScalar(want / cur);
    }

    // gentle drift of the camera when idle
    const idle = (now - this.lastInteract) / 1000;
    const want = idle > 7 && !this.drag ? 1 : 0;
    this.drift += (want - this.drift) * Math.min(1, dt * 0.5);
    if (this.drift > 0.001) {
      const q = new THREE.Quaternion().setFromAxisAngle(this.camera.up.clone().normalize(), dt * 0.04 * this.drift);
      this.camera.position.applyQuaternion(q);
    }
    this.controls.update();

    this.cube.update(dt, t);
    const camDir = this.camera.position.clone().normalize();
    for (const w of this.worlds) w.update(dt, t, camDir);
    this.life.update(dt, t);
    this.bgU.uTime.value = t;
    this.gradeU.uTime.value = this.time;
    this.composer.render();
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    for (const [t, ev, fn, opt] of this.listeners) t.removeEventListener(ev, fn, opt);
    this.listeners = [];
    try {
      this.controls?.dispose();
      this.composer?.dispose();
      this.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mat = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mat)) mat.forEach((x) => x.dispose());
        else if (mat) mat.dispose();
      });
      this.renderer?.dispose();
      this.renderer?.domElement.remove();
    } catch {
      /* ignore */
    }
  }
}
