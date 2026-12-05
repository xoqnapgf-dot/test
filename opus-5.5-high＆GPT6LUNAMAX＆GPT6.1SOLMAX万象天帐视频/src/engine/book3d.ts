import * as THREE from "three";
import { CITIES, ROADS } from "../data/world";

// 账图坐标 1000×760 → 世界坐标：x ∈ [-5,5]，z ∈ [-3.8,3.8]
export const mapToWorld = (x: number, y: number) => new THREE.Vector3((x - 500) / 100, 0, (y - 380) / 100);
const PAGE_LIFT = (ax: number) => 0.2 * (1 - Math.exp(-ax * 5)) - 0.012 * ax; // 书页自装订线隆起

function drawSpread(fontKai: string): HTMLCanvasElement {
  const S = 1.8, W = 1000 * S, H = 760 * S;
  const c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!;
  let seed = 1729;
  const rand = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  // 乌金纸底
  const grd = g.createLinearGradient(0, 0, W, 0);
  grd.addColorStop(0, "#15171b"); grd.addColorStop(0.47, "#1d1c1a"); grd.addColorStop(0.5, "#0d0d0e"); grd.addColorStop(0.53, "#1d1c1a"); grd.addColorStop(1, "#15171b");
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  // 纸纤维
  for (let i = 0; i < 2600; i++) {
    const x = rand() * W, y = rand() * H, l = 4 + rand() * 26;
    g.strokeStyle = `rgba(${200 + rand() * 40},${170 + rand() * 30},120,${rand() * 0.05})`;
    g.lineWidth = rand() * 1.6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + l * (rand() - 0.5), y + l * (rand() - 0.5)); g.stroke();
  }
  // 计里画方：每方五十度
  g.lineWidth = 1.2;
  for (let x = 0; x <= 1000; x += 50) {
    if (x === 500) continue;
    g.strokeStyle = x % 250 === 0 ? "rgba(200,163,90,.30)" : "rgba(200,163,90,.13)";
    g.beginPath(); g.moveTo(x * S, 0); g.lineTo(x * S, H); g.stroke();
  }
  for (let y = 0; y <= 760; y += 50) {
    g.strokeStyle = y % 250 === 0 ? "rgba(200,163,90,.30)" : "rgba(200,163,90,.13)";
    g.beginPath(); g.moveTo(0, y * S); g.lineTo(W, y * S); g.stroke();
  }
  // 账页朱栏（双线框）
  g.strokeStyle = "rgba(192,64,46,.55)"; g.lineWidth = 4;
  g.strokeRect(36 * S, 40 * S, 430 * S, 680 * S); g.strokeRect(534 * S, 40 * S, 430 * S, 680 * S);
  g.lineWidth = 1.5; g.strokeRect(44 * S, 48 * S, 414 * S, 664 * S); g.strokeRect(542 * S, 48 * S, 414 * S, 664 * S);
  // 金沟（装订线）
  const gg = g.createLinearGradient(470 * S, 0, 530 * S, 0);
  gg.addColorStop(0, "rgba(0,0,0,0)"); gg.addColorStop(0.35, "rgba(70,48,14,.85)"); gg.addColorStop(0.5, "rgba(120,86,30,.95)"); gg.addColorStop(0.65, "rgba(70,48,14,.85)"); gg.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gg; g.fillRect(470 * S, 0, 60 * S, H);
  // 金沟三桥
  g.strokeStyle = "rgba(227,201,141,.8)"; g.lineWidth = 5;
  for (const y of [150, 300, 450]) { g.beginPath(); g.moveTo(468 * S, y * S); g.quadraticCurveTo(500 * S, (y - 10) * S, 532 * S, y * S); g.stroke(); }
  // 道路
  const P = Object.fromEntries(CITIES.map((c) => [c.id, c.pos]));
  for (const [a, b, kind] of ROADS) {
    const [x1, y1] = P[a], [x2, y2] = P[b];
    g.setLineDash(kind === "脊" ? [10 * S, 8 * S] : kind === "桥" ? [3 * S, 5 * S] : []);
    g.strokeStyle = kind === "道" ? "rgba(214,204,178,.42)" : kind === "桥" ? "rgba(227,201,141,.55)" : "rgba(192,64,46,.55)";
    g.lineWidth = kind === "道" ? 3 : 2.5;
    g.beginPath(); g.moveTo(x1 * S, y1 * S);
    if (kind === "脊" && a === "yan") g.quadraticCurveTo(380 * S, 520 * S, x2 * S, y2 * S); else g.lineTo(x2 * S, y2 * S);
    g.stroke();
  }
  g.setLineDash([]);
  // 京位：朱印小方 + 金圈
  for (const ct of CITIES) {
    const [x, y] = ct.pos;
    if (ct.id === "wuzi") {
      g.setLineDash([6 * S, 6 * S]); g.strokeStyle = "rgba(214,204,178,.45)"; g.lineWidth = 3;
      g.beginPath(); g.arc(x * S, y * S, 22 * S, 0, Math.PI * 2); g.stroke(); g.setLineDash([]); continue;
    }
    g.fillStyle = "rgba(10,10,12,.9)"; g.beginPath(); g.arc(x * S, y * S, 18 * S, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "rgba(200,163,90,.95)"; g.lineWidth = 3.5; g.stroke();
    g.strokeStyle = "rgba(200,163,90,.4)"; g.lineWidth = 1.5; g.beginPath(); g.arc(x * S, y * S, 25 * S, 0, Math.PI * 2); g.stroke();
    g.fillStyle = "rgba(192,64,46,.95)"; g.fillRect((x - 6) * S, (y - 6) * S, 12 * S, 12 * S);
  }
  // 冲销坑（螺旋）与废账海（波纹）
  g.strokeStyle = "rgba(192,64,46,.5)"; g.lineWidth = 2.5; g.beginPath();
  for (let a = 0; a < Math.PI * 9; a += 0.05) { const r = 2 + a * 3.6; const x = 215 + Math.cos(a) * r, y = 640 + Math.sin(a) * r * 0.55; a === 0 ? g.moveTo(x * S, y * S) : g.lineTo(x * S, y * S); }
  g.stroke();
  g.strokeStyle = "rgba(121,207,196,.35)"; g.lineWidth = 2;
  for (let k = 0; k < 6; k++) { g.beginPath(); for (let x = 700; x <= 880; x += 4) { const y = 610 + k * 13 + Math.sin(x * 0.08 + k) * 4; x === 700 ? g.moveTo(x * S, y * S) : g.lineTo(x * S, y * S); } g.stroke(); }
  // 文字标注
  g.textAlign = "center"; g.textBaseline = "middle";
  g.fillStyle = "rgba(214,204,178,.55)"; g.font = `${15 * S}px ${fontKai}`;
  g.fillText("冲销坑", 215 * S, 700 * S); g.fillText("废账海", 790 * S, 700 * S);
  g.fillText("澜江", 250 * S, 520 * S); g.fillText("北屏山", 752 * S, 540 * S);
  g.fillStyle = "rgba(227,201,141,.6)"; g.font = `${13 * S}px ${fontKai}`;
  g.save(); g.translate(500 * S, 236 * S); g.fillText("金沟三桥", 0, 0); g.restore();
  // 阴页 / 阳页 竖排题签
  const vtext = (s: string, x: number, y: number, size: number, col: string) => {
    g.fillStyle = col; g.font = `${size * S}px ${fontKai}`;
    [...s].forEach((ch, i) => g.fillText(ch, x * S, (y + i * size * 1.15) * S));
  };
  vtext("阴页", 60, 80, 30, "rgba(227,201,141,.7)");
  vtext("阳页", 940, 80, 30, "rgba(227,201,141,.7)");
  vtext("左页六京", 60, 170, 14, "rgba(214,204,178,.4)");
  vtext("右页六京", 940, 170, 14, "rgba(214,204,178,.4)");
  // 页脚细账（纹理用的蝇头小字列）
  g.fillStyle = "rgba(214,204,178,.10)"; g.font = `${8 * S}px ${fontKai}`;
  const glyphs = "借贷旧管新收开除实在昭晏赤玄澜钟枢岫白冥闻野存还结勾平赊销启立盈";
  for (let col = 0; col < 2; col++) for (let r = 0; r < 70; r++) {
    let s = ""; for (let k = 0; k < 6; k++) s += glyphs[(r * 7 + k * 3 + col * 11) % glyphs.length];
    g.fillText(s, (col ? 925 : 75) * S, (300 + r * 6) * S);
  }
  return c;
}

const GUTTER_FRAG = `uniform float T; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
float n(vec2 p){ vec2 i=floor(p), f=fract(p); vec2 u=f*f*(3.-2.*f); return mix(mix(h(i),h(i+vec2(1,0)),u.x), mix(h(i+vec2(0,1)),h(i+vec2(1,1)),u.x), u.y); }
void main(){
  float x = abs(vUv.x - .5) * 2.;
  float flow = n(vec2(vUv.x*6., vUv.y*40. - T*1.4)) * .6 + n(vec2(vUv.x*14., vUv.y*90. - T*2.6)) * .4;
  float core = exp(-x*x*5.);
  vec3 col = mix(vec3(.55,.33,.08), vec3(1.,.86,.5), flow*core);
  float a = core * (.55 + .45*flow) * smoothstep(0., .04, vUv.y) * smoothstep(1., .96, vUv.y);
  gl_FragColor = vec4(col * (1.2 + flow), a);
}`;
const GUTTER_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.); }`;
const PILLAR_VERT = `attribute float aK; attribute float aGray; varying vec2 vUv; varying float vK; varying float vGray;
void main(){ vUv=uv; vK=aK; vGray=aGray; gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.); }`;
const PILLAR_FRAG = `uniform float T; varying vec2 vUv; varying float vK; varying float vGray;
void main(){ float a=pow(1.-vUv.y,1.7)*vK*(.82+.18*sin(T*1.7+vUv.y*8.)); vec3 c=mix(vec3(1.,.74,.30),vec3(.72,.74,.75),vGray); gl_FragColor=vec4(c,a*.31); }`;

export type CamKey = { t: number; pos: [number, number, number]; tgt: [number, number, number] };

export class Book3D {
  renderer: THREE.WebGLRenderer | null = null;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 16 / 9, 0.05, 100);
  left = new THREE.Group(); right = new THREE.Group();
  gutterMat: THREE.ShaderMaterial | null = null;
  pillars: THREE.InstancedMesh | null = null;
  pillarK: THREE.InstancedBufferAttribute | null = null;
  pillarMat: THREE.ShaderMaterial | null = null;
  cityPoints = CITIES.map((c) => mapToWorld(c.pos[0], c.pos[1]));
  dummy = new THREE.Object3D();
  renderCap = 900;
  tex: THREE.CanvasTexture | null = null;
  ok = false;
  constructor(public canvas: HTMLCanvasElement) {
    try {
      this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
      this.renderer.setClearColor(0x000000, 0);
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
      const gl = this.renderer.getContext();
      const debug = gl.getExtension("WEBGL_debug_renderer_info") as { UNMASKED_RENDERER_WEBGL: number } | null;
      const gpu = debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) as string : gl.getParameter(gl.RENDERER) as string;
      const cores = navigator.hardwareConcurrency || 4;
      this.renderCap = /swiftshader|llvmpipe|software/i.test(gpu) ? 360 : cores <= 2 ? 560 : cores <= 4 ? 720 : 960;
      this.build("serif");
      this.ok = true;
    } catch (e) {
      console.warn("three.js 账册不可用", e);
    }
  }
  private pageGeo(sign: number) {
    const geo = new THREE.PlaneGeometry(5, 7.6, 60, 4);
    geo.rotateX(-Math.PI / 2);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const uv = geo.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const lx = pos.getX(i) + 2.5; // 0..5 自装订线向外
      const ax = sign < 0 ? 5 - lx : lx; // 离装订线距离
      const x = sign < 0 ? -(5 - lx) : lx;
      pos.setX(i, x); pos.setY(i, PAGE_LIFT(ax));
      // 合页贴图：左页取 0..0.5，右页取 0.5..1
      const u = uv.getX(i);
      uv.setX(i, sign < 0 ? u * 0.5 : 0.5 + u * 0.5);
    }
    geo.computeVertexNormals();
    return geo;
  }
  build(font: string) {
    const sc = this.scene;
    this.pillars?.dispose();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    sc.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => materials.add(m));
    });
    geometries.forEach((g) => g.dispose()); materials.forEach((m) => m.dispose()); this.tex?.dispose();
    sc.clear();
    this.left = new THREE.Group(); this.right = new THREE.Group();
    const canvasTex = drawSpread(font);
    const tex = new THREE.CanvasTexture(canvasTex);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4; this.tex = tex;
    const mat = new THREE.MeshBasicMaterial({ map: tex, color: 0xe5dfd2, side: THREE.DoubleSide });
    const lp = new THREE.Mesh(this.pageGeo(-1), mat), rp = new THREE.Mesh(this.pageGeo(1), mat);
    this.left.add(lp); this.right.add(rp);
    // 书页厚度（纸边）与封板
    const edgeMat = new THREE.MeshBasicMaterial({ color: 0x8a7a5c });
    const boardMat = new THREE.MeshBasicMaterial({ color: 0x1a0f0c });
    for (const [grp, s] of [[this.left, -1], [this.right, 1]] as const) {
      const block = new THREE.Mesh(new THREE.BoxGeometry(4.96, 0.16, 7.56), edgeMat);
      block.position.set(s * 2.52, -0.06, 0); grp.add(block);
      const board = new THREE.Mesh(new THREE.BoxGeometry(5.15, 0.07, 7.9), boardMat);
      board.position.set(s * 2.6, -0.18, 0); grp.add(board);
    }
    sc.add(this.left, this.right);
    // 金沟
    this.gutterMat = new THREE.ShaderMaterial({ vertexShader: GUTTER_VERT, fragmentShader: GUTTER_FRAG, uniforms: { T: { value: 0 } }, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
    const gut = new THREE.Mesh(new THREE.PlaneGeometry(0.62, 7.6), this.gutterMat);
    gut.rotateX(-Math.PI / 2); gut.position.y = 0.01; sc.add(gut);
    // 京城光柱
    const pillarGeo = new THREE.CylinderGeometry(0.06, 0.16, 1.6, 12, 1, true);
    const kAttr = new THREE.InstancedBufferAttribute(new Float32Array(CITIES.length), 1);
    const grayAttr = new THREE.InstancedBufferAttribute(new Float32Array(CITIES.map((c) => c.id === "wuzi" ? 1 : 0)), 1);
    pillarGeo.setAttribute("aK", kAttr); pillarGeo.setAttribute("aGray", grayAttr);
    this.pillarMat = new THREE.ShaderMaterial({ vertexShader: PILLAR_VERT, fragmentShader: PILLAR_FRAG, transparent: true,
      blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, uniforms: { T: { value: 0 } } });
    this.pillars = new THREE.InstancedMesh(pillarGeo, this.pillarMat, CITIES.length);
    this.pillars.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.pillarK = kAttr;
    CITIES.forEach((_, i) => {
      const p = this.cityPoints[i], lift = PAGE_LIFT(Math.abs(p.x));
      this.dummy.position.set(p.x, lift + 0.02, p.z); this.dummy.scale.set(1, 0.001, 1); this.dummy.updateMatrix();
      this.pillars!.setMatrixAt(i, this.dummy.matrix);
    });
    this.pillars.frustumCulled = false;
    sc.add(this.pillars);
  }
  setFont(font: string) { if (this.ok) this.build(font); }
  resize(w: number, h: number) {
    if (!this.renderer) return;
    this.renderer.setPixelRatio(1);
    const cap = this.renderCap;
    const scale = Math.min(1, cap / Math.max(2, w), (cap * 9 / 16) / Math.max(2, h));
    this.renderer.setSize(Math.max(2, Math.round(w * scale)), Math.max(2, Math.round(h * scale)), false);
    this.camera.aspect = w / h; this.camera.updateProjectionMatrix();
  }
  dispose() {
    this.pillars?.dispose();
    const geometries = new Set<THREE.BufferGeometry>();
    const materials = new Set<THREE.Material>();
    this.scene.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return;
      geometries.add(o.geometry);
      (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => materials.add(m));
    });
    geometries.forEach((g) => g.dispose()); materials.forEach((m) => m.dispose());
    this.tex?.dispose(); this.renderer?.dispose();
  }
  /** open: 0 合 → 1 平摊；ignite: 京 id → 0..1；active: 正在讲的京 */
  render(t: number, open: number, cam: { pos: THREE.Vector3; tgt: THREE.Vector3 }, ignite: Record<string, number>, active: string | null) {
    if (!this.ok || !this.renderer) return;
    const a = (1 - open) * 1.48;
    this.left.rotation.z = -a; this.right.rotation.z = a;
    if (this.gutterMat) this.gutterMat.uniforms.T.value = t;
    CITIES.forEach((c, i) => {
      const k = (ignite[c.id] ?? 0) * open;
      const h = k * (active === c.id ? 1.05 : .68);
      const p = this.cityPoints[i];
      this.pillarK!.array[i] = k * (active === c.id ? 1.25 : 0.8);
      this.dummy.position.set(p.x, 0.02 + PAGE_LIFT(Math.abs(p.x)) + 0.8 * h, p.z);
      this.dummy.scale.set(1, Math.max(0.001, h), 1); this.dummy.updateMatrix();
      this.pillars!.setMatrixAt(i, this.dummy.matrix);
    });
    this.pillarMat!.uniforms.T.value = t;
    this.pillarK!.needsUpdate = true; this.pillars!.instanceMatrix.needsUpdate = true;
    this.camera.position.copy(cam.pos); this.camera.lookAt(cam.tgt);
    this.renderer.render(this.scene, this.camera);
  }
  /** 世界坐标 → 舞台坐标（1920×1080） */
  project(id: string): { x: number; y: number; vis: boolean } {
    const c = CITIES.find((x) => x.id === id)!;
    const p = mapToWorld(c.pos[0], c.pos[1]); p.y = PAGE_LIFT(Math.abs(p.x)) + 0.05;
    p.project(this.camera);
    return { x: (p.x * 0.5 + 0.5) * 1920, y: (-p.y * 0.5 + 0.5) * 1080, vis: p.z < 1 };
  }
}

export function camAt(keys: CamKey[], t: number, ease: (p: number) => number) {
  const P = new THREE.Vector3(), G = new THREE.Vector3();
  if (t <= keys[0].t) return { pos: P.set(...keys[0].pos), tgt: G.set(...keys[0].tgt) };
  for (let i = 0; i < keys.length - 1; i++) {
    const A = keys[i], B = keys[i + 1];
    if (t >= A.t && t <= B.t) {
      const p = ease((t - A.t) / Math.max(1e-6, B.t - A.t));
      P.set(A.pos[0] + (B.pos[0] - A.pos[0]) * p, A.pos[1] + (B.pos[1] - A.pos[1]) * p, A.pos[2] + (B.pos[2] - A.pos[2]) * p);
      G.set(A.tgt[0] + (B.tgt[0] - A.tgt[0]) * p, A.tgt[1] + (B.tgt[1] - A.tgt[1]) * p, A.tgt[2] + (B.tgt[2] - A.tgt[2]) * p);
      return { pos: P, tgt: G };
    }
  }
  const L = keys[keys.length - 1];
  return { pos: P.set(...L.pos), tgt: G.set(...L.tgt) };
}
