import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { makePBR, radialTexture, textTexture, type PBRSet, type TexKind } from "../core/textures";
import { Perlin2, mulberry32 } from "../core/noise";
import { makeGrassMaterial } from "../core/shaders";
import type { Quality } from "../core/post";

export interface PlinthOpts {
  half: number;
  top: TexKind;
  topRepeat?: number;
  topTint?: number;
  trim?: number;
  seed?: number;
  depth?: number;
  topMaterial?: THREE.Material;
  sideTint?: number;
  lanterns?: number | null;
}

/** Shared materials, textures and procedural prop builders. */
export class Kit {
  tex: Partial<Record<TexKind, PBRSet>> = {};
  glowTex = radialTexture(128);
  quality: Quality;
  private cache = new Map<string, THREE.Material>();
  private repeatedTextures = new Map<string, PBRSet>();
  updaters: ((t: number, dt: number) => void)[] = [];
  grassMats: THREE.ShaderMaterial[] = [];
  occluders: { obj: THREE.Object3D; mat: THREE.MeshStandardMaterial }[] = [];

  constructor(quality: Quality) {
    this.quality = quality;
  }

  async init(progress: (p: number, t: string) => void) {
    const size = this.quality === "low" ? 256 : 512;
    const kinds: [TexKind, string][] = [
      ["stone", "凿刻石材"],
      ["strata", "沉积岩层"],
      ["grass", "草甸"],
      ["marble", "大理石纹"],
      ["basalt", "玄武岩"],
      ["metal", "拉丝金属"],
      ["gold", "锤纹黄金"],
      ["wood", "拼花木地板"],
      ["soil", "苔藓土壤"],
      ["slate", "板岩"],
      ["sand", "梦砂"],
    ];
    for (let i = 0; i < kinds.length; i++) {
      const [k, label] = kinds[i];
      progress(0.1 + (i / kinds.length) * 0.55, `生成材质 · ${label}`);
      await new Promise((r) => setTimeout(r, 0));
      this.tex[k] = makePBR(k, size, 11 + i * 7);
    }
  }

  /** PBR material from generated texture set. */
  pbr(kind: TexKind, repeat = 1, opts: Partial<THREE.MeshPhysicalMaterialParameters> & { tint?: number } = {}): THREE.MeshStandardMaterial {
    const key = `${kind}|${repeat}|${JSON.stringify(opts)}`;
    const c = this.cache.get(key);
    if (c) return c as THREE.MeshStandardMaterial;
    const textureKey = `${kind}|${repeat}`;
    let set = this.repeatedTextures.get(textureKey);
    if (!set) {
      const original = this.tex[kind]!;
      const clone = (t: THREE.Texture) => {
        const n = t.clone();
        n.repeat.set(repeat, repeat);
        n.needsUpdate = true;
        return n;
      };
      set = { map: clone(original.map), normalMap: clone(original.normalMap), roughnessMap: clone(original.roughnessMap) };
      this.repeatedTextures.set(textureKey, set);
    }
    const { tint, ...rest } = opts;
    const isMetal = kind === "metal" || kind === "gold";
    const usePhysical = rest.clearcoat !== undefined || rest.sheen !== undefined || rest.transmission !== undefined;
    const params = {
      map: set.map,
      normalMap: set.normalMap,
      roughnessMap: set.roughnessMap,
      roughness: 1,
      metalness: isMetal ? 1 : 0,
      color: new THREE.Color(tint ?? 0xffffff),
      normalScale: new THREE.Vector2(1, 1),
      ...rest,
    };
    const m = usePhysical ? new THREE.MeshPhysicalMaterial(params) : new THREE.MeshStandardMaterial(params);
    this.cache.set(key, m);
    return m;
  }

  emissive(color: THREE.ColorRepresentation, intensity = 2, base = 0x111111): THREE.MeshStandardMaterial {
    return new THREE.MeshStandardMaterial({ color: base, emissive: new THREE.Color(color), emissiveIntensity: intensity, roughness: 0.4 });
  }

  glass(color = 0xffffff, opacity = 0.25): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
      color,
      roughness: 0.05,
      metalness: 0,
      transparent: true,
      opacity,
      clearcoat: 1,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.5,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
  }

  crystalMat(color: THREE.ColorRepresentation, glow = 1.2): THREE.MeshPhysicalMaterial {
    return new THREE.MeshPhysicalMaterial({
      color,
      emissive: new THREE.Color(color),
      emissiveIntensity: glow,
      roughness: 0.08,
      metalness: 0.1,
      clearcoat: 1,
      iridescence: 0.8,
      iridescenceIOR: 1.6,
      flatShading: true,
    });
  }

  /** Floating diorama plinth: stone body, inset top, gold trim, rocky underside, floating debris. */
  plinth(o: PlinthOpts): THREE.Group {
    const g = new THREE.Group();
    const H = o.half;
    const seed = o.seed ?? 1;
    const depth = o.depth ?? 1.8;
    const side = this.pbr("strata", 2.2, { tint: o.sideTint ?? 0xffffff });
    const body = new THREE.Mesh(new RoundedBoxGeometry(H * 2, depth, H * 2, 3, 0.28), side);
    body.position.y = -depth / 2 - 0.02;
    body.castShadow = true;
    body.receiveShadow = true;
    g.add(body);

    const topMat = o.topMaterial ?? this.pbr(o.top, o.topRepeat ?? 3, { tint: o.topTint });
    const top = new THREE.Mesh(new THREE.BoxGeometry(H * 2 - 0.6, 0.14, H * 2 - 0.6), topMat);
    top.position.y = -0.07;
    top.receiveShadow = true;
    top.name = "walk";
    g.add(top);

    // gold trim — the "box" frame motif
    const trimMat = this.pbr("gold", 1, { tint: o.trim ?? 0xffffff, roughness: 0.6 });
    const tw = 0.12;
    const bars = [
      [0, H - 0.24, H * 2 - 0.36, tw],
      [0, -H + 0.24, H * 2 - 0.36, tw],
      [H - 0.24, 0, tw, H * 2 - 0.36],
      [-H + 0.24, 0, tw, H * 2 - 0.36],
    ];
    const trimGeos: THREE.BufferGeometry[] = [];
    for (const [x, z, w, d] of bars) {
      const b = new THREE.BoxGeometry(w, 0.1, d);
      b.translate(x, 0.02, z);
      trimGeos.push(b);
    }
    // lower trim band around body
    for (const s of [-1, 1]) {
      const a = new THREE.BoxGeometry(H * 2 + 0.04, 0.08, 0.06);
      a.translate(0, -0.42, s * (H + 0.0));
      trimGeos.push(a);
      const b = new THREE.BoxGeometry(0.06, 0.08, H * 2 + 0.04);
      b.translate(s * (H + 0.0), -0.42, 0);
      trimGeos.push(b);
    }
    const trim = new THREE.Mesh(mergeGeometries(trimGeos), trimMat);
    trim.castShadow = true;
    g.add(trim);

    // rocky underside: tapered, noise-displaced box
    const P = new Perlin2(seed);
    const under = new THREE.BoxGeometry(H * 1.9, H * 1.3, H * 1.9, 10, 10, 10);
    const pos = under.attributes.position as THREE.BufferAttribute;
    const hh = H * 0.65;
    for (let i = 0; i < pos.count; i++) {
      let x = pos.getX(i),
        y = pos.getY(i),
        z = pos.getZ(i);
      const t = Math.min(1, Math.max(0, (hh - y) / (hh * 2))); // 0 top -> 1 bottom
      const taper = Math.pow(1 - t, 1.25) * 0.95 + 0.05;
      const n = P.fbm(x * 0.18 + 3, z * 0.18 + y * 0.12, 64, 4);
      const n2 = P.noise(Math.atan2(z, x) * 3, y * 0.3, 64);
      x *= taper * (1 + n * 0.35);
      z *= taper * (1 + n * 0.35);
      y = y - t * t * H * 0.25 * (1 + n2 * 0.6);
      pos.setXYZ(i, x, y, z);
    }
    under.computeVertexNormals();
    under.translate(0, -depth - hh + 0.3, 0);
    const underMesh = new THREE.Mesh(under, this.pbr("strata", 1.6, { tint: (o.sideTint ?? 0xffffff) & 0xdddddd }));
    underMesh.castShadow = true;
    g.add(underMesh);

    // floating debris
    const r = mulberry32(seed + 5);
    const debris = new THREE.Group();
    const rockMat = this.pbr("stone", 1);
    for (let i = 0; i < 9; i++) {
      const rk = this.rock(0.25 + r() * 0.6, seed * 10 + i, rockMat);
      const a = r() * Math.PI * 2;
      const rad = H * (0.8 + r() * 0.7);
      rk.position.set(Math.cos(a) * rad, -depth - 1 - r() * H * 0.8, Math.sin(a) * rad);
      rk.userData.baseY = rk.position.y;
      rk.userData.spin = (r() - 0.5) * 0.4;
      rk.userData.bob = r() * 6;
      debris.add(rk);
    }
    g.add(debris);
    this.updaters.push((t, dt) => {
      debris.rotation.y = t * 0.03;
      debris.children.forEach((c) => {
        c.rotation.y += c.userData.spin * dt;
        c.position.y = c.userData.baseY + Math.sin(t * 0.6 + c.userData.bob) * 0.15;
      });
    });

    // corner lantern posts
    if (o.lanterns !== null) {
      const lc = o.lanterns ?? 0xffc874;
      for (const [sx, sz] of [
        [1, 1],
        [-1, 1],
        [1, -1],
        [-1, -1],
      ]) {
        const l = this.lanternPost(lc);
        l.userData.lantern = true;
        l.position.set(sx * (H - 0.45), 0, sz * (H - 0.45));
        g.add(l);
      }
    }
    return g;
  }

  rock(size: number, seed: number, mat?: THREE.Material): THREE.Mesh {
    const geo = new THREE.IcosahedronGeometry(size, 2);
    const P = new Perlin2(seed);
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      const n = P.fbm(v.x * 2 + seed, v.z * 2 + v.y * 1.3, 64, 3);
      v.multiplyScalar(1 + n * 0.45);
      v.y *= 0.72;
      pos.setXYZ(i, v.x, v.y, v.z);
    }
    geo.computeVertexNormals();
    const m = new THREE.Mesh(geo, mat ?? this.pbr("stone", 1));
    m.castShadow = true;
    m.receiveShadow = true;
    return m;
  }

  lanternPost(color: number): THREE.Group {
    const g = new THREE.Group();
    const stone = this.pbr("stone", 0.5);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.22, 0.25, 8), stone);
    base.position.y = 0.12;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.06, 1.0, 8), this.pbr("metal", 1, { tint: 0x554433 }));
    pole.position.y = 0.75;
    const cage = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.11, 0.26, 6, 1, true), this.pbr("gold", 1, { roughness: 0.5, side: THREE.DoubleSide, wireframe: false }));
    cage.position.y = 1.35;
    const flame = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), this.emissive(color, 5));
    flame.position.y = 1.34;
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.17, 0.14, 6), this.pbr("gold", 1));
    cap.position.y = 1.55;
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: 0.55 }));
    glow.scale.setScalar(1.1);
    glow.position.y = 1.35;
    [base, pole, cage, cap].forEach((m) => (m.castShadow = true));
    g.add(base, pole, cage, flame, cap, glow);
    return g;
  }

  /** Stylized-realistic tree: tapered trunk with branches + noisy leaf clusters. */
  tree(seed: number, scale = 1, leaf = 0x5f8a3a): THREE.Group {
    const g = new THREE.Group();
    const r = mulberry32(seed);
    const bark = this.pbr("wood", 0.4, { tint: 0x9a8070 });
    const trunkGeo = new THREE.CylinderGeometry(0.1, 0.22, 2.2, 8, 6);
    const tp = trunkGeo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < tp.count; i++) {
      const y = tp.getY(i);
      tp.setX(i, tp.getX(i) + Math.sin(y * 1.7 + seed) * 0.08);
      tp.setZ(i, tp.getZ(i) + Math.cos(y * 1.3 + seed) * 0.08);
    }
    trunkGeo.computeVertexNormals();
    const trunk = new THREE.Mesh(trunkGeo, bark);
    trunk.position.y = 1.1;
    trunk.castShadow = true;
    g.add(trunk);
    const leafMat = new THREE.MeshStandardMaterial({ color: leaf, roughness: 0.85, flatShading: false, transparent: true });
    this.occluders.push({ obj: g, mat: leafMat });
    const P = new Perlin2(seed + 3);
    const clusters = 5 + Math.floor(r() * 3);
    for (let i = 0; i < clusters; i++) {
      const s = 0.55 + r() * 0.5;
      const geo = new THREE.IcosahedronGeometry(s, 3);
      const p = geo.attributes.position as THREE.BufferAttribute;
      const v = new THREE.Vector3();
      for (let k = 0; k < p.count; k++) {
        v.fromBufferAttribute(p, k);
        const n = P.fbm(v.x * 3 + i, v.y * 3 + v.z * 2, 64, 3);
        v.multiplyScalar(1 + n * 0.35);
        p.setXYZ(k, v.x, v.y, v.z);
      }
      geo.computeVertexNormals();
      const colors = new Float32Array(p.count * 3);
      const base = new THREE.Color(leaf);
      for (let k = 0; k < p.count; k++) {
        const y = p.getY(k) / s;
        const c = base.clone().multiplyScalar(0.55 + (y * 0.5 + 0.5) * 0.65 + r() * 0.06);
        colors.set([c.r, c.g, c.b], k * 3);
      }
      geo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      const m = new THREE.Mesh(geo, leafMat);
      leafMat.vertexColors = true;
      const a = (i / clusters) * Math.PI * 2 + r();
      const rad = i === 0 ? 0 : 0.45 + r() * 0.3;
      m.position.set(Math.cos(a) * rad, 2.2 + (i === 0 ? 0.5 : r() * 0.6 - 0.1), Math.sin(a) * rad);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    }
    g.scale.setScalar(scale);
    const sway = r() * 10;
    this.updaters.push((t) => {
      g.rotation.z = Math.sin(t * 0.9 + sway) * 0.015;
      g.rotation.x = Math.cos(t * 0.7 + sway) * 0.012;
    });
    return g;
  }

  pedestal(height = 0.9, tint = 0xffffff): THREE.Group {
    const g = new THREE.Group();
    const m = this.pbr("marble", 0.6, { tint });
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.65, 0.18, 24), m);
    base.position.y = 0.09;
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, height, 24, 1), m);
    col.position.y = 0.18 + height / 2;
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.42, 0.14, 24), m);
    top.position.y = 0.18 + height + 0.07;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.36, 0.025, 8, 32), this.pbr("gold", 1));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.18 + height * 0.85;
    [base, col, top, ring].forEach((x) => {
      x.castShadow = true;
      x.receiveShadow = true;
      g.add(x);
    });
    g.userData.topY = 0.18 + height + 0.14;
    return g;
  }

  crystal(color: THREE.ColorRepresentation, size = 0.35, glow = 1.2): THREE.Mesh {
    const geo = new THREE.OctahedronGeometry(size, 0);
    geo.scale(0.7, 1.4, 0.7);
    const m = new THREE.Mesh(geo, this.crystalMat(color, glow));
    m.castShadow = true;
    return m;
  }

  glow(color: THREE.ColorRepresentation, scale = 1, opacity = 0.8): THREE.Sprite {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.glowTex, color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity }));
    s.scale.setScalar(scale);
    return s;
  }

  /** Billboard name label (sprite) for signage. */
  label(text: string, sub?: string, scale = 4, color = "#f3e6c4"): THREE.Sprite {
    const tex = textTexture(text, { w: 1024, h: 256, size: 96, sub, color, glow: "rgba(255,200,120,0.6)" });
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, fog: false }));
    s.scale.set(scale, scale / 4, 1);
    return s;
  }

  /** Flat engraved/emissive text plate lying on the ground or standing. */
  plate(text: string, w = 1.4, h = 0.5, color = "#ffe2a8"): THREE.Mesh {
    const tex = textTexture(text, { w: 512, h: Math.round(512 * (h / w)), color, glow: color });
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, color: 0xffffff })
    );
    return m;
  }

  /** Instanced grass carpet. avoid(x,z) returns true where grass should not grow. */
  grass(half: number, density: number, avoid: (x: number, z: number) => boolean, base?: number, tip?: number): THREE.InstancedMesh | null {
    const q = this.quality;
    const count = Math.floor(density * (q === "high" ? 1 : q === "medium" ? 0.55 : 0.25));
    if (count < 10) return null;
    const blade = new THREE.PlaneGeometry(0.07, 0.42, 1, 3);
    blade.translate(0, 0.21, 0);
    const bp = blade.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < bp.count; i++) {
      const y = bp.getY(i) / 0.42;
      bp.setX(i, bp.getX(i) * (1 - y * 0.85));
    }
    const mat = makeGrassMaterial(base ? new THREE.Color(base) : undefined, tip ? new THREE.Color(tip) : undefined);
    this.grassMats.push(mat);
    const mesh = new THREE.InstancedMesh(blade, mat, count);
    const r = mulberry32(Math.floor(half * 1000 + density));
    const m4 = new THREE.Matrix4();
    const q4 = new THREE.Quaternion();
    const e = new THREE.Euler();
    let n = 0;
    for (let tries = 0; tries < count * 3 && n < count; tries++) {
      const x = (r() * 2 - 1) * (half - 0.4);
      const z = (r() * 2 - 1) * (half - 0.4);
      if (avoid(x, z)) continue;
      e.set((r() - 0.5) * 0.4, r() * Math.PI, (r() - 0.5) * 0.4);
      q4.setFromEuler(e);
      const s = 0.6 + r() * 0.9;
      m4.compose(new THREE.Vector3(x, 0, z), q4, new THREE.Vector3(s, s * (0.8 + r() * 0.6), s));
      mesh.setMatrixAt(n++, m4);
    }
    mesh.count = n;
    mesh.frustumCulled = false;
    return mesh;
  }

  /** Drifting luminous motes. */
  motes(count: number, half: number, height: number, color: THREE.ColorRepresentation, size = 0.08): THREE.Points {
    const q = this.quality;
    const n = Math.floor(count * (q === "low" ? 0.4 : 1));
    const geo = new THREE.BufferGeometry();
    const p = new Float32Array(n * 3);
    const s = new Float32Array(n);
    const r = mulberry32(n + Math.floor(half));
    for (let i = 0; i < n; i++) {
      p[i * 3] = (r() * 2 - 1) * half;
      p[i * 3 + 1] = r() * height;
      p[i * 3 + 2] = (r() * 2 - 1) * half;
      s[i] = r();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(p, 3));
    geo.setAttribute("seed", new THREE.BufferAttribute(s, 1));
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uTime: { value: 0 }, uColor: { value: new THREE.Color(color) }, uSize: { value: size }, uH: { value: height }, uTex: { value: this.glowTex } },
      vertexShader: /* glsl */ `
        attribute float seed; uniform float uTime; uniform float uSize; uniform float uH; varying float vA;
        void main(){
          vec3 p = position;
          p.y = mod(p.y + uTime*(0.15+seed*0.25), uH);
          p.x += sin(uTime*0.5 + seed*30.0)*0.3; p.z += cos(uTime*0.4 + seed*20.0)*0.3;
          vA = sin(3.14159*p.y/uH) * (0.5+0.5*sin(uTime*2.0+seed*50.0));
          vec4 mv = modelViewMatrix*vec4(p,1.0);
          gl_PointSize = uSize * (300.0 / -mv.z) * (0.5+seed);
          gl_Position = projectionMatrix*mv;
        }`,
      fragmentShader: /* glsl */ `uniform vec3 uColor; uniform sampler2D uTex; varying float vA;
        void main(){ vec4 t = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(uColor*2.0*t.a*vA, t.a*vA); }`,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    this.updaters.push((t) => (mat.uniforms.uTime.value = t));
    return pts;
  }

  /** Collectible concept fragment. */
  fragment(color: THREE.ColorRepresentation): THREE.Group {
    const g = new THREE.Group();
    const c = this.crystal(color, 0.38, 2.2);
    c.position.y = 1.4;
    const inner = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), this.emissive(0xffffff, 6));
    inner.position.y = 1.4;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.7, 0.025, 8, 64), this.emissive(color, 3));
    ring.position.y = 1.4;
    const ring2 = ring.clone();
    ring2.scale.setScalar(0.8);
    const glow = this.glow(color, 3.2, 0.7);
    glow.position.y = 1.4;
    const disc = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 1.0, 48),
      new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.5, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    );
    disc.rotation.x = -Math.PI / 2;
    disc.position.y = 0.03;
    g.add(c, inner, ring, ring2, glow, disc);
    g.userData.anim = (t: number) => {
      c.rotation.y = t * 1.2;
      inner.rotation.y = -t * 2;
      ring.rotation.set(t * 0.8, t * 0.5, 0);
      ring2.rotation.set(-t * 0.6, 0, t * 0.9);
      const b = Math.sin(t * 2) * 0.12;
      c.position.y = inner.position.y = ring.position.y = ring2.position.y = glow.position.y = 1.4 + b;
      disc.scale.setScalar(1 + Math.sin(t * 3) * 0.1);
    };
    return g;
  }

  update(t: number, dt: number) {
    for (const u of this.updaters) u(t, dt);
    for (const m of this.grassMats) m.uniforms.uTime.value = t;
  }
}
