import * as THREE from "three";
import { WALLPAPERS, type WallpaperDef, type WallpaperId } from "./catalog";
import { FRAG, VERT } from "./shaders";
import { HALL, QUALITY } from "./constants";

export interface LiveWallpaper {
  def: WallpaperDef;
  rt: THREE.WebGLRenderTarget;
  material: THREE.ShaderMaterial;
  mesh: THREE.Mesh;
  group: THREE.Group;
  light: THREE.PointLight;
  glow: THREE.Mesh;
  floorGlow: THREE.Mesh;
  frame: THREE.Group;
  quality: number;
  imageAspect: number;
  worldPos: THREE.Vector3;
  normal: THREE.Vector3;
}

function makeRT(size: number) {
  const rt = new THREE.WebGLRenderTarget(size, Math.round(size * 9 / 16), {
    minFilter: THREE.LinearFilter,
    magFilter: THREE.LinearFilter,
    format: THREE.RGBAFormat,
    depthBuffer: false,
    stencilBuffer: false,
  });
  rt.texture.colorSpace = THREE.NoColorSpace;
  return rt;
}

function brassMat(map?: THREE.Texture) {
  return new THREE.MeshPhysicalMaterial({
    color: 0xc4a36a,
    metalness: 1,
    roughness: 0.28,
    map,
    envMapIntensity: 1.25,
    clearcoat: 0.4,
    clearcoatRoughness: 0.35,
  });
}

function createFrame(w: number, h: number, brass: THREE.Material, dark: THREE.Material) {
  const g = new THREE.Group();
  const t = 0.075;
  const d = 0.07;
  const inner = 0.028;
  const mk = (bw: number, bh: number, x: number, y: number, z: number, mat: THREE.Material) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, d), mat);
    m.position.set(x, y, z);
    m.castShadow = false;
    g.add(m);
  };
  mk(w + t * 2, t, 0, h / 2 + t / 2, 0, brass);
  mk(w + t * 2, t, 0, -h / 2 - t / 2, 0, brass);
  mk(t, h, -w / 2 - t / 2, 0, 0, brass);
  mk(t, h, w / 2 + t / 2, 0, 0, brass);
  mk(w + inner * 2, inner, 0, h / 2 + inner / 2, d * 0.28, dark);
  mk(w + inner * 2, inner, 0, -h / 2 - inner / 2, d * 0.28, dark);
  mk(inner, h, -w / 2 - inner / 2, 0, d * 0.28, dark);
  mk(inner, h, w / 2 + inner / 2, 0, d * 0.28, dark);

  const capGeo = new THREE.BoxGeometry(0.11, 0.11, 0.09);
  const corners = [
    [-w / 2 - t * 0.15, h / 2 + t * 0.15],
    [w / 2 + t * 0.15, h / 2 + t * 0.15],
    [-w / 2 - t * 0.15, -h / 2 - t * 0.15],
    [w / 2 + t * 0.15, -h / 2 - t * 0.15],
  ];
  corners.forEach(([x, y]) => {
    const c = new THREE.Mesh(capGeo, brass);
    c.position.set(x, y, 0.01);
    g.add(c);
  });
  return g;
}

export class WallpaperSystem {
  items: LiveWallpaper[] = [];
  rtScene = new THREE.Scene();
  rtCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  quad: THREE.Mesh;
  hovered: WallpaperId | null = null;
  fullscreen: WallpaperId | null = null;
  private frame = 0;
  private brass: THREE.MeshPhysicalMaterial;
  private dark: THREE.MeshPhysicalMaterial;

  constructor(brassMap?: THREE.Texture, private highQuality = true) {
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2));
    this.rtScene.add(this.quad);
    this.brass = brassMat(brassMap);
    this.dark = new THREE.MeshPhysicalMaterial({
      color: 0x0a0908,
      metalness: 0.2,
      roughness: 0.7,
    });
  }

  async load(onProgress: (p: number, label: string) => void) {
    const loader = new THREE.TextureLoader();
    const total = WALLPAPERS.length;
    for (let i = 0; i < total; i++) {
      const def = WALLPAPERS[i];
      onProgress(i / (total + 1), `显影 · ${def.title}`);
      const tex = await loader.loadAsync(def.image);
      tex.colorSpace = THREE.NoColorSpace;
      tex.anisotropy = 4;
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      const imageAspect =
        tex.image && tex.image.width && tex.image.height
          ? tex.image.width / tex.image.height
          : 16 / 9;

      const rt = makeRT(QUALITY.near);
      const material = new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uResolution: { value: new THREE.Vector2(rt.width, rt.height) },
          uMouse: { value: new THREE.Vector2(0, 0) },
          uInteract: { value: 0 },
          uImageAspect: { value: imageAspect },
          uMap: { value: tex },
        },
        vertexShader: VERT,
        fragmentShader: FRAG[def.id],
        depthTest: false,
        depthWrite: false,
        toneMapped: false,
      });

      const w = HALL.wallpaperW;
      const h = HALL.wallpaperH;
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(w, h),
        new THREE.MeshBasicMaterial({
          map: rt.texture,
          toneMapped: false,
        }),
      );
      mesh.position.z = 0.046;
      mesh.userData.id = def.id;

      const group = new THREE.Group();
      const frame = createFrame(w, h, this.brass, this.dark);
      group.add(frame);
      group.add(mesh);

      const glowMat = new THREE.MeshBasicMaterial({
        color: new THREE.Color(def.accent),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      });
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(w + 0.22, h + 0.22), glowMat);
      glow.position.z = 0.02;
      group.add(glow);

      const back = new THREE.Mesh(
        new THREE.PlaneGeometry(w + 0.1, h + 0.1),
        new THREE.MeshStandardMaterial({ color: 0x050506, roughness: 0.92, metalness: 0 }),
      );
      back.position.z = -0.012;
      group.add(back);

      const plate = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.04, 0.03), this.brass);
      plate.position.set(0, -h / 2 - 0.16, 0.03);
      group.add(plate);

      // 画面只在自己周围投出一圈很弱的色光，不照亮整条走廊
      const light = new THREE.PointLight(new THREE.Color(def.accent), 2.6, 3.4, 2.2);
      light.position.set(0, 0.1, 0.5);
      group.add(light);

      if (this.highQuality) {
        const area = new THREE.RectAreaLight(new THREE.Color(0xfff0d8), 3.2, w * 0.86, 0.12);
        area.position.set(0, h / 2 + 0.2, 0.26);
        area.rotation.x = -1.0;
        group.add(area);
      }

      const fixture = new THREE.Mesh(
        new THREE.BoxGeometry(w * 0.55, 0.04, 0.08),
        this.brass,
      );
      fixture.position.set(0, h / 2 + 0.2, 0.16);
      group.add(fixture);
      const arm = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.12, 0.03), this.brass);
      arm.position.set(0, h / 2 + 0.14, 0.1);
      group.add(arm);

      const side = def.side === "left" ? -1 : 1;
      const z = HALL.bays[def.bay];
      group.position.set(side * (HALL.wallX - 0.06), HALL.wallpaperY, z);
      group.rotation.y = side === -1 ? Math.PI / 2 : -Math.PI / 2;

      // 画在地面上的柔和反光：比实时反射便宜得多，但能把画和地面联系起来
      const floorGlow = new THREE.Mesh(
        new THREE.PlaneGeometry(w * 1.5, 2.2),
        new THREE.MeshBasicMaterial({
          map: this.softMap,
          color: new THREE.Color(def.accent),
          transparent: true,
          opacity: 0.16,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          toneMapped: false,
        }),
      );
      floorGlow.rotation.x = -Math.PI / 2;
      floorGlow.position.set(side * (HALL.wallX - 1.1), 0.012, z);
      floorGlow.renderOrder = 2;

      const worldPos = new THREE.Vector3();
      const normal = new THREE.Vector3(side === -1 ? 1 : -1, 0, 0);
      group.getWorldPosition(worldPos);

      this.items.push({
        def,
        rt,
        material,
        mesh,
        group,
        light,
        glow,
        floorGlow,
        frame,
        quality: QUALITY.near,
        imageAspect,
        worldPos,
        normal,
      });
    }
    onProgress(0.92, "点亮画框");
  }

  bakePositions() {
    this.items.forEach((it) => {
      it.group.updateMatrixWorld(true);
      it.group.getWorldPosition(it.worldPos);
    });
  }

  setQuality(it: LiveWallpaper, size: number) {
    if (it.quality === size) return;
    it.quality = size;
    const h = Math.max(8, Math.round(size * 9 / 16));
    it.rt.setSize(size, h);
    it.material.uniforms.uResolution.value.set(size, h);
  }

  update(
    renderer: THREE.WebGLRenderer,
    camPos: THREE.Vector3,
    time: number,
    mouse: THREE.Vector2,
    dt: number,
  ) {
    this.frame++;
    void dt;
    const fs = this.fullscreen;
    if (fs) {
      const it = this.items.find((x) => x.def.id === fs);
      if (it) {
        it.material.uniforms.uTime.value = time;
        it.material.uniforms.uMouse.value.copy(mouse);
        it.material.uniforms.uInteract.value = 1;
      }
      return;
    }

    for (const it of this.items) {
      const dist = camPos.distanceTo(it.worldPos);
      const hovered = this.hovered === it.def.id;
      it.material.uniforms.uTime.value = time;
      it.material.uniforms.uMouse.value.set(0, 0);
      const targetInteract = hovered ? 0.32 : 0;
      const cur = it.material.uniforms.uInteract.value as number;
      it.material.uniforms.uInteract.value = cur + (targetInteract - cur) * 0.06;

      // 悬停不是硬切：边光缓慢呼吸，画框灯随之轻微提亮
      const glowMat = it.glow.material as THREE.MeshBasicMaterial;
      const pulse = 0.55 + 0.45 * Math.sin(time * 1.6 + it.def.bay);
      const targetGlow = hovered ? 0.07 + 0.05 * pulse : 0.0;
      glowMat.opacity += (targetGlow - glowMat.opacity) * 0.08;
      const targetInt = hovered ? 5.2 + pulse * 0.8 : 2.6;
      it.light.intensity += (targetInt - it.light.intensity) * 0.07;

      if (dist > QUALITY.farDist + 6) continue;
      let q = QUALITY.far;
      let every = 3;
      if (hovered) {
        q = QUALITY.focus;
        every = 1;
      } else if (dist < QUALITY.nearDist) {
        q = QUALITY.near;
        every = 1;
      } else if (dist < QUALITY.farDist) {
        q = QUALITY.far;
        every = 2;
      } else {
        every = 5;
      }
      if (this.frame % every !== 0) continue;
      this.setQuality(it, q);
      this.quad.material = it.material;
      renderer.setRenderTarget(it.rt);
      renderer.render(this.rtScene, this.rtCam);
    }
    renderer.setRenderTarget(null);
  }

  renderFullscreen(renderer: THREE.WebGLRenderer, time: number, mouse: THREE.Vector2, w: number, h: number) {
    const it = this.items.find((x) => x.def.id === this.fullscreen);
    if (!it) return;
    it.material.uniforms.uTime.value = time;
    it.material.uniforms.uMouse.value.copy(mouse);
    it.material.uniforms.uInteract.value = 1;
    it.material.uniforms.uResolution.value.set(w, h);
    this.quad.material = it.material;
    renderer.setRenderTarget(null);
    renderer.render(this.rtScene, this.rtCam);
  }

  restoreAfterFullscreen() {
    this.items.forEach((it) => {
      it.material.uniforms.uInteract.value = 0;
      it.material.uniforms.uResolution.value.set(it.rt.width, it.rt.height);
    });
  }

  pick(raycaster: THREE.Raycaster, camera: THREE.Camera) {
    const meshes = this.items.map((i) => i.mesh);
    const hits = raycaster.intersectObjects(meshes, false);
    if (hits.length && hits[0].distance < 7.5) {
      return hits[0].object.userData.id as WallpaperId;
    }
    void camera;
    return null;
  }

  get(id: WallpaperId) {
    return this.items.find((i) => i.def.id === id) ?? null;
  }

  dispose() {
    this.items.forEach((it) => {
      it.rt.dispose();
      it.material.dispose();
      (it.mesh.material as THREE.Material).dispose();
    });
  }
}
