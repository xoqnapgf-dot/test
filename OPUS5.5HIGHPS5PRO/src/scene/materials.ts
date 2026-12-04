import * as THREE from "three";

/* ----------------------------------------------------------------- */
/*  Shared GLSL                                                       */
/* ----------------------------------------------------------------- */
const NOISE = /* glsl */ `
float h13(vec3 p){ p = fract(p*0.1031); p += dot(p, p.zyx+31.32); return fract((p.x+p.y)*p.z); }
float vnoise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
  return mix(mix(mix(h13(i),h13(i+vec3(1,0,0)),f.x),mix(h13(i+vec3(0,1,0)),h13(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h13(i+vec3(0,0,1)),h13(i+vec3(1,0,1)),f.x),mix(h13(i+vec3(0,1,1)),h13(i+vec3(1,1,1)),f.x),f.y),f.z);
}
`;

type Patch = {
  key: string;
  uniforms?: Record<string, THREE.IUniform>;
  fragDecl?: string;
  /** runs after color_fragment; has vObj / vObjN, may modify diffuseColor */
  color?: string;
  /** runs after roughnessmap_fragment; may modify roughnessFactor */
  rough?: string;
  /** runs after emissivemap_fragment; may modify totalEmissiveRadiance */
  emissive?: string;
};

/** Inject object‑space position/normal varyings and custom snippets. */
export function patch<M extends THREE.MeshStandardMaterial>(mat: M, p: Patch): M {
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, p.uniforms || {});
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj;\nvarying vec3 vObjN;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObj = position;\nvObjN = normal;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>\nvarying vec3 vObj;\nvarying vec3 vObjN;\n${NOISE}\n${p.fragDecl || ""}`,
      )
      .replace("#include <color_fragment>", `#include <color_fragment>\n${p.color || ""}`)
      .replace("#include <roughnessmap_fragment>", `#include <roughnessmap_fragment>\n${p.rough || ""}`)
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>\n${p.emissive || ""}`);
  };
  mat.customProgramCacheKey = () => p.key;
  return mat;
}

/* ----------------------------------------------------------------- */
/*  Console                                                          */
/* ----------------------------------------------------------------- */
export const coverGloss = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color("#eeede9"),
  roughness: 0.22,
  metalness: 0,
  clearcoat: 1,
  clearcoatRoughness: 0.06,
  sheen: 0.15,
  sheenColor: new THREE.Color("#ffffff"),
  envMapIntensity: 1.0,
});

export const coverMatte = patch(
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#e6e6e3"),
    roughness: 0.5,
    metalness: 0,
    clearcoat: 0.25,
    clearcoatRoughness: 0.45,
    envMapIntensity: 0.9,
  }),
  {
    key: "coverMatte",
    // very fine sand‑blasted texture: breaks up the speculars like real ABS
    rough: `roughnessFactor = clamp(roughnessFactor + (vnoise(vObj*900.0)-0.5)*0.06, 0.05, 1.0);`,
    color: `diffuseColor.rgb *= 0.995 + vnoise(vObj*900.0)*0.01;`,
  },
);

export const stripeMat = new THREE.MeshPhysicalMaterial({
  color: new THREE.Color("#060607"),
  roughness: 0.16,
  metalness: 0.0,
  clearcoat: 1,
  clearcoatRoughness: 0.04,
  envMapIntensity: 1.3,
});

/** black core: glossy front, vents on the top & back faces */
export const coreMat = patch(
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#0b0c0e"),
    roughness: 0.32,
    metalness: 0.1,
    clearcoat: 0.6,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.1,
  }),
  {
    key: "coreMat",
    fragDecl: `
    float ventMask(){
      // back face slots (normal −Z)
      float m = 0.0;
      if (vObjN.z < -0.7) {
        float rows = step(0.42, fract(vObj.y * 16.0));
        float cols = step(0.06, fract(vObj.x * 9.0 + 0.5));
        float region = step(0.6, vObj.y) * step(vObj.y, 3.6);
        m = rows * cols * region;
      }
      if (vObjN.y > 0.7) {
        float rows = step(0.45, fract(vObj.z * 18.0));
        float region = step(abs(vObj.z), 0.92);
        m = rows * region;
      }
      return m;
    }`,
    color: `float vm = ventMask(); diffuseColor.rgb *= mix(1.0, 0.08, vm);`,
    rough: `roughnessFactor = mix(roughnessFactor, 0.9, ventMask());`,
  },
);

export const coreInner = new THREE.MeshStandardMaterial({
  color: new THREE.Color("#2a2d33"),
  roughness: 0.42,
  metalness: 0.75,
  envMapIntensity: 0.8,
});

export const blackMatte = new THREE.MeshStandardMaterial({ color: "#0d0e10", roughness: 0.6, metalness: 0.05 });
export const blackGloss = new THREE.MeshPhysicalMaterial({
  color: "#050506",
  roughness: 0.12,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
});
export const portMetal = new THREE.MeshStandardMaterial({ color: "#9aa0a8", roughness: 0.28, metalness: 1 });
export const chrome = new THREE.MeshStandardMaterial({ color: "#d8dbe0", roughness: 0.12, metalness: 1 });
export const copper = new THREE.MeshStandardMaterial({ color: "#d38a5c", roughness: 0.26, metalness: 1 });
export const aluminium = new THREE.MeshStandardMaterial({ color: "#c3c8ce", roughness: 0.3, metalness: 1 });
export const darkPlastic = new THREE.MeshStandardMaterial({ color: "#16181b", roughness: 0.45, metalness: 0.1 });
export const ledWhite = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false });
export const ledBlue = new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false });

/* PCB with procedural traces (canvas texture) */
function pcbTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 1024;
  const g = c.getContext("2d")!;
  g.fillStyle = "#081a14";
  g.fillRect(0, 0, 1024, 1024);
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  g.lineCap = "round";
  for (let i = 0; i < 520; i++) {
    g.strokeStyle = rnd() > 0.9 ? "rgba(150,120,60,0.55)" : `rgba(30,80,60,${0.25 + rnd() * 0.35})`;
    g.lineWidth = 0.8 + rnd() * 1.6;
    let x = rnd() * 1024, y = rnd() * 1024;
    g.beginPath();
    g.moveTo(x, y);
    for (let s = 0; s < 4; s++) {
      const len = 30 + rnd() * 160;
      const dir = Math.floor(rnd() * 8) * (Math.PI / 4);
      x += Math.cos(dir) * len;
      y += Math.sin(dir) * len;
      g.lineTo(x, y);
    }
    g.stroke();
  }
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() > 0.6 ? "rgba(170,140,70,0.7)" : "#163a2c";
    const s = 2 + rnd() * 4;
    g.fillRect(rnd() * 1024, rnd() * 1024, s, s);
  }
  // small SMD components
  for (let i = 0; i < 160; i++) {
    g.fillStyle = rnd() > 0.5 ? "#2b2b2b" : "#6b5a3a";
    g.fillRect(rnd() * 1024, rnd() * 1024, 6 + rnd() * 10, 4 + rnd() * 5);
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
let _pcb: THREE.MeshStandardMaterial | null = null;
export const pcbMat = () =>
  (_pcb ??= new THREE.MeshStandardMaterial({ map: pcbTexture(), roughness: 0.45, metalness: 0.2 }));

/* ----------------------------------------------------------------- */
/*  DualSense shell: two‑tone mask evaluated per‑pixel (crisp seam)   */
/* ----------------------------------------------------------------- */
export const DS_GLSL = /* glsl */ `
// mirrors the JS SDF layout in Controller.tsx
float gripMid(vec3 p){
  vec3 a = vec3(0.52,-0.03,0.02), b = vec3(0.60,-0.28,0.50);
  vec3 q = vec3(abs(p.x), p.y, p.z);
  vec3 ba = b-a; float t = clamp(dot(q-a,ba)/dot(ba,ba),0.0,1.0);
  vec3 c = a + ba*t;
  float w = smoothstep(0.30, 0.12, length((q-c).xz)) * smoothstep(0.0,0.25,t);
  return mix(-0.005, c.y + 0.02, w);
}
// signed distance (in xz) to the black centre plate boundary; < 0 inside plate
float centerPlate(vec3 p){
  vec2 q = vec2(abs(p.x), p.z);
  // rounded box: x half 0.335, z from -0.035 to 0.6
  vec2 c = vec2(0.0, 0.29); vec2 h = vec2(0.335, 0.325);
  vec2 d = abs(q-c)-h+0.09;
  return length(max(d,0.0)) + min(max(d.x,d.y),0.0) - 0.09;
}
float dsWhite(vec3 p, out float seam){
  float side = p.y - gripMid(p);          // >0 upper shell
  float plate = centerPlate(p);           // <0 black plate
  float topOnly = smoothstep(0.02, 0.06, p.y); // plate only on top face
  float s = side;
  // plate cuts into the white shell on the top face
  float cut = mix(1.0, plate*4.0, topOnly);
  s = min(s, cut);
  // back edge (light bar / bumpers) stays black below the top face
  s = min(s, (p.z + 0.30) * 3.0 + (p.y - 0.06) * 3.0 + 0.4);
  float aa = fwidth(s)*1.2 + 1e-4;
  seam = 1.0 - smoothstep(0.0, aa*2.5 + 0.002, abs(s));
  return smoothstep(-aa, aa, s);
}
float sdTri(vec2 p, float r){ const float k=sqrt(3.0); p.x=abs(p.x)-r; p.y=p.y+r/k; if(p.x+k*p.y>0.0) p=vec2(p.x-k*p.y,-k*p.x-p.y)/2.0; p.x-=clamp(p.x,-2.0*r,0.0); return -length(p)*sign(p.y); }
float gripPattern(vec2 uv){
  vec2 g = uv / 0.032; vec2 id = floor(g); vec2 f = fract(g) - 0.5;
  float k = mod(id.x + id.y*2.0, 4.0);
  float d;
  if (k < 1.0) d = abs(length(f) - 0.26);
  else if (k < 2.0) d = abs(sdTri(f*vec2(1.0,-1.0) + vec2(0.0,0.05), 0.24));
  else if (k < 3.0) { vec2 r = vec2(f.x+f.y, f.x-f.y)*0.7071; d = max(min(abs(r.x),abs(r.y)), max(abs(f.x),abs(f.y))-0.26); }
  else { vec2 a = abs(f) - 0.22; d = abs(max(a.x,a.y)); }
  return 1.0 - smoothstep(0.03, 0.07, d);
}
`;

export const dsShell = patch(
  new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.4,
    envMapIntensity: 0.75,
    specularIntensity: 0.6,
  }),
  {
    key: "dsShell",
    fragDecl: DS_GLSL,
    color: `
      float seam; float wm = dsWhite(vObj, seam);
      vec3 white = vec3(0.93,0.935,0.93) * (0.995 + vnoise(vObj*900.0)*0.01);
      vec3 black = vec3(0.022,0.023,0.027);
      // speaker grille dots between the sticks
      vec2 sp = vec2(vObj.x, vObj.z - 0.035);
      float spk = step(length(sp), 0.055) * step(0.04, vObj.y);
      vec2 cell = fract(sp/0.011) - 0.5;
      float dots = spk * (1.0 - smoothstep(0.18, 0.28, length(cell)));
      // tiny PlayStation symbols on the underside grip texture
      float under = smoothstep(-0.02, -0.07, vObj.y - gripMid(vObj));
      float pat = gripPattern(vObj.xz + vec2(vObj.y*0.3)) * under;
      vec3 col = mix(black, white, wm);
      col *= 1.0 - seam*0.75;
      col = mix(col, vec3(0.0), dots*0.9);
      col += pat * 0.018;
      diffuseColor.rgb = col;
    `,
    rough: `
      float seam2; float wm2 = dsWhite(vObj, seam2);
      float under2 = smoothstep(-0.02, -0.07, vObj.y - gripMid(vObj));
      float pat2 = gripPattern(vObj.xz + vec2(vObj.y*0.3)) * under2;
      roughnessFactor = mix(0.55, 0.42, wm2) + pat2*0.3 + (vnoise(vObj*900.0)-0.5)*0.04;
    `,
  },
);

export const dsButton = new THREE.MeshPhysicalMaterial({
  color: "#2b2e33",
  roughness: 0.22,
  clearcoat: 1,
  clearcoatRoughness: 0.08,
  envMapIntensity: 1.2,
});
export const dsSymbol = new THREE.MeshStandardMaterial({ color: "#c8ccd3", roughness: 0.35, metalness: 0.1 });
export const dsWhitePart = new THREE.MeshPhysicalMaterial({
  color: "#eeeeec",
  roughness: 0.42,
  clearcoat: 0.2,
  clearcoatRoughness: 0.5,
});
export const dsStickRubber = patch(new THREE.MeshStandardMaterial({ color: "#121316", roughness: 0.78 }), {
  key: "dsRubber",
  // concentric grip rings on the stick cap
  color: `float rr = length(vObj.xz); diffuseColor.rgb *= 0.85 + 0.3*step(0.5, fract(rr*120.0));`,
  rough: `roughnessFactor = 0.65 + 0.25*step(0.5, fract(length(vObj.xz)*120.0));`,
});
