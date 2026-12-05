// Engine: assembles world + car + crew + FX + post, renders any film time t deterministically.
import * as THREE from 'three';
import { buildCar, CarRig } from './car';
import { buildWorld, WorldRig } from './world';
import { buildFx, FxRig } from './fx';
import { Person, Gun, Hose } from './crew';
import { CORNERS, warp, carX, brakeTemp, lightsGreen, tau, DURATION } from './timeline';
import { oldWheel, newWheel, oldNutAngle, newNutAngle, crewPose, gunState, hoseAnchor, CREW_COUNT } from './choreo';
import { cameraAt, CamState } from './cameras';
import { Post } from './post';
import { clamp, smooth, seg } from './math';

export class Engine {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(35, 16 / 9, 0.08, 1200);
  car: CarRig;
  world: WorldRig;
  fx: FxRig;
  post: Post;
  people: Person[] = [];
  guns: Gun[] = [];
  hoses: Hose[] = [];
  w = 1280;
  h = 720;
  private prevCam: CamState | null = null;
  private tmpCam = cameraAt(0, undefined);
  reflectOn = true;
  pixelRatio = 1;
  private lastT = -1;

  constructor(public canvas: HTMLCanvasElement) {
    const r = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer = r;
    r.outputColorSpace = THREE.SRGBColorSpace;
    r.toneMapping = THREE.ACESFilmicToneMapping;
    r.toneMappingExposure = 1.05;
    r.shadowMap.enabled = true;
    r.shadowMap.type = THREE.PCFSoftShadowMap;
    this.world = buildWorld();
    this.car = buildCar();
    this.fx = buildFx();
    const pm = new THREE.PMREMGenerator(r);
    const envTex = pm.fromScene(this.world.envScene, 0.03).texture;
    this.scene.environment = envTex;
    this.scene.environmentIntensity = 0.06;
    const hero = (o: THREE.Object3D) =>
      o.traverse((m) => {
        const mat = (m as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
        if (mat && (mat as any).isMeshStandardMaterial && !(mat as any).isMeshBasicMaterial) {
          mat.envMap = envTex;
          mat.envMapIntensity = (mat as any).clearcoat ? 1.1 : 0.8;
        }
      });
    hero(this.car.root);
    this.car.oldWheels.forEach((w) => hero(w.group));
    this.car.newWheels.forEach((w) => hero(w.group));
    this.car.jacks.children.forEach((c) => hero(c));
    pm.dispose();
    this.scene.fog = new THREE.FogExp2(0x0a111c, 0.0062);
    this.scene.background = new THREE.Color(0x000000);
    this.scene.add(this.world.group, this.car.root, this.car.jacks, this.car.gantry, this.fx.group);
    this.car.oldWheels.forEach((w) => this.scene.add(w.group));
    this.car.newWheels.forEach((w) => this.scene.add(w.group));
    for (let i = 0; i < CREW_COUNT; i++) {
      const p = new Person(i);
      this.people.push(p);
      this.scene.add(p.group);
    }
    for (let i = 0; i < 4; i++) {
      const g = new Gun();
      const hz = new Hose();
      this.guns.push(g);
      this.hoses.push(hz);
      this.scene.add(g.group, hz.mesh);
    }
    // garage-side spectators (static, arms crossed) for depth
    for (let i = 0; i < 5; i++) {
      const p = new Person(10 + i);
      const x = -4.5 + i * 2.6 + (i % 2) * 0.4;
      const z = -8.2 - (i % 3) * 0.8;
      const face = new THREE.Vector3(0.2, 0, 1).normalize();
      p.update({
        pelvis: new THREE.Vector3(x, 0.95, z),
        face,
        lean: 0.05,
        handL: new THREE.Vector3(x + 0.05, 1.3, z + 0.3),
        handR: new THREE.Vector3(x - 0.1, 1.3, z + 0.3),
        footL: new THREE.Vector3(x - 0.18, 0.05, z),
        footR: new THREE.Vector3(x + 0.18, 0.05, z + 0.05),
        look: new THREE.Vector3(0, 1.4, 0),
        cheer: 0,
        crouch: 0,
        speed: 0,
      });
      this.scene.add(p.group);
    }
    this.post = new Post(r, this.scene, this.camera, this.w, this.h);
    this.scene.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) o.frustumCulled = o.frustumCulled;
    });
    this.resize(1280, 720, 1);
  }

  resize(w: number, h: number, pr: number) {
    this.w = Math.max(2, Math.floor(w));
    this.h = Math.max(2, Math.floor(h));
    this.pixelRatio = pr;
    const W = Math.floor(this.w * pr);
    const H = Math.floor(this.h * pr);
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(W, H, false);
    this.canvas.style.width = this.w + 'px';
    this.canvas.style.height = this.h + 'px';
    this.camera.aspect = this.w / this.h;
    this.camera.updateProjectionMatrix();
    this.post.setSize(W, H);
    this.world.setReflection(this.reflectOn, W, H);
  }

  setReflection(on: boolean) {
    this.reflectOn = on;
    this.world.setReflection(on, this.w * this.pixelRatio, this.h * this.pixelRatio);
  }

  private applyCamera(c: CamState) {
    this.camera.fov = c.fov;
    this.camera.position.copy(c.pos);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(c.target);
    if (c.roll) this.camera.rotateZ(c.roll);
    this.camera.updateProjectionMatrix();
    this.camera.updateMatrixWorld(true);
  }

  private project(p: THREE.Vector3, cam: CamState, out: THREE.Vector2) {
    const cc = this.camera.clone();
    cc.fov = cam.fov;
    cc.position.copy(cam.pos);
    cc.up.set(0, 1, 0);
    cc.lookAt(cam.target);
    if (cam.roll) cc.rotateZ(cam.roll);
    cc.updateProjectionMatrix();
    cc.updateMatrixWorld(true);
    const v = p.clone().project(cc);
    out.set(v.x * 0.5 + 0.5, v.y * 0.5 + 0.5);
    return v.z < 1;
  }

  render(t: number, fade = 1, flash = 0) {
    t = clamp(t, 0, DURATION);
    const s = warp(t);
    const D = ((globalThis as any).__dbg || {}) as Record<string, any>;
    this.world.mist.visible = !D.noMist;
    this.fx.group.visible = !D.noFx;
    this.world.crowd.visible = !D.noCrowd;
    this.world.reflector.visible = this.reflectOn && !D.noRefl;
    // scene state --------------------------------------------------------------
    this.car.update(s);
    CORNERS.forEach((c, i) => {
      const o = oldWheel(c, s);
      const nw = newWheel(c, s);
      const ow = this.car.oldWheels[i];
      const nwr = this.car.newWheels[i];
      const base = c.side < 0 ? Math.PI : 0;
      ow.group.position.copy(o.pos);
      ow.group.rotation.set(o.tilt, base, 0, 'XYZ');
      ow.spin.rotation.z = o.spin;
      ow.nut.rotation.z = oldNutAngle(c, s);
      nwr.group.position.copy(nw.pos);
      nwr.group.rotation.set(0, base, 0, 'XYZ');
      nwr.spin.rotation.z = nw.spin;
      nwr.nut.rotation.z = newNutAngle(c, s);
      const tt = tau(s);
      ow.lightRing.visible = true;
      void tt;
      const gs = gunState(c, s);
      this.guns[i].update(gs, s);
      this.hoses[i].update(gs.rearGrip.clone().addScaledVector(gs.axis, 0.1), gs.axis, hoseAnchor(c));
      this.car.discMats[i].emissiveIntensity *= 1;
      this.world.brakeLights[i].intensity = brakeTemp(s) * (nw.attached ? 0.12 : 1.1);
    });
    for (let i = 0; i < CREW_COUNT; i++) this.people[i].update(crewPose(i, s));
    const green = lightsGreen(s);
    this.world.gantryLight.color.setRGB(green ? 0.1 : 1, green ? 1 : 0.07, green ? 0.25 : 0.05);
    this.world.gantryLight.intensity = green ? 26 : 14;
    this.world.update(t);
    this.fx.update(s, this.h * this.pixelRatio, this.camera.fov);
    const sc = (this.h * this.pixelRatio) / 720;
    (this.world.crowd.material as THREE.ShaderMaterial).uniforms.uScale.value = sc;

    // camera + motion vectors --------------------------------------------------
    const cam = cameraAt(t, this.tmpCam);
    this.applyCamera(cam);
    const dtm = 1 / 55;
    const prev = cameraAt(Math.max(0, t - dtm), {
      pos: new THREE.Vector3(),
      target: new THREE.Vector3(),
      fov: 35,
      roll: 0,
      focus: 5,
      aperture: 0,
      shake: 0,
      zoomBlur: 0,
    });
    const sPrev = warp(Math.max(0, t - dtm));
    const fwd = cam.target.clone().sub(cam.pos).normalize();
    const pStatic = cam.pos.clone().addScaledVector(fwd, 25);
    const a = new THREE.Vector2();
    const b = new THREE.Vector2();
    this.project(pStatic, cam, a);
    this.project(pStatic, prev, b);
    const vbg = a.clone().sub(b);
    const carNow = new THREE.Vector3(carX(s) + 0.6, 0.5, 0);
    const carPrev = new THREE.Vector3(carX(sPrev) + 0.6, 0.5, 0);
    const c1 = new THREE.Vector2();
    const c0 = new THREE.Vector2();
    const vis = this.project(carNow, cam, c1);
    this.project(carPrev, prev, c0);
    const vcar = c1.clone().sub(c0);
    if (!vis) vcar.copy(vbg);
    const clampV = (v: THREE.Vector2, m: number) => {
      const l = v.length();
      if (l > m) v.multiplyScalar(m / l);
    };
    clampV(vbg, 0.09);
    clampV(vcar, 0.12);
    const fovScale = 1;
    void fovScale;
    const dist = cam.pos.distanceTo(carNow);
    const carRad = clamp(2.8 / Math.max(dist, 1) * 0.55, 0.06, 0.6);
    this.post.render({
      near: this.camera.near,
      far: this.camera.far,
      focus: cam.focus,
      aperture: cam.aperture * (D.ap ?? 1),
      zoom: cam.zoomBlur,
      vbg,
      vcar,
      car: new THREE.Vector3(c1.x, c1.y, carRad),
      time: t,
      fade,
      flash,
      bloom: D.bloom ?? 0.3,
    });
    this.lastT = t;
    void smooth;
    void seg;
    void this.prevCam;
    void this.lastT;
  }

  dispose() {
    this.post.dispose();
    this.renderer.dispose();
  }
}
