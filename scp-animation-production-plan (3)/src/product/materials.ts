import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

let steps: THREE.DataTexture | null = null;
let grain: THREE.CanvasTexture | null = null;
let relief: THREE.CanvasTexture | null = null;

export const INK = 0x111619;
export const ACCENT = 0x84e4d2;

export function gradientMap() {
  if (steps) return steps;
  // Five deliberate cel-shading steps: ink, deep shadow, midtone, key light, paper.
  steps = new THREE.DataTexture(new Uint8Array([24, 76, 139, 202, 255]), 5, 1, THREE.RedFormat);
  steps.minFilter = THREE.NearestFilter;
  steps.magFilter = THREE.NearestFilter;
  steps.generateMipmaps = false;
  steps.needsUpdate = true;
  return steps;
}

function textureCanvas(size: number, draw: (ctx: CanvasRenderingContext2D) => void) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  draw(canvas.getContext("2d")!);
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function microGrain() {
  if (grain) return grain;
  grain = textureCanvas(512, (ctx) => {
    ctx.fillStyle = "#f4f5f2";
    ctx.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 13000; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      const alpha = 0.025 + Math.random() * 0.095;
      ctx.fillStyle = `rgba(35,43,46,${alpha})`;
      ctx.fillRect(x, y, 0.5 + Math.random() * 2.5, 0.5 + Math.random() * 0.7);
    }
    ctx.globalAlpha = 0.16;
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.strokeStyle = i % 2 ? "#ffffff" : "#8a9897";
      ctx.lineWidth = Math.random() * 0.8 + 0.2;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + 80 + Math.random() * 160, y + (Math.random() - 0.5) * 4);
      ctx.stroke();
    }
  });
  grain.repeat.set(2, 2);
  return grain;
}

export function microRelief() {
  if (relief) return relief;
  relief = textureCanvas(256, (ctx) => {
    ctx.fillStyle = "#888888";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 5000; i++) {
      const v = 105 + Math.random() * 50;
      ctx.fillStyle = `rgba(${v},${v},${v},0.25)`;
      ctx.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random(), 1);
    }
    for (let i = 0; i < 120; i++) {
      const y = Math.random() * 256;
      ctx.strokeStyle = `rgba(220,220,220,${Math.random() * 0.32})`;
      ctx.lineWidth = 0.5;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y + (Math.random() - 0.5) * 2);
      ctx.stroke();
    }
  });
  relief.colorSpace = THREE.NoColorSpace;
  relief.repeat.set(2, 2);
  return relief;
}

export function toon(
  color: THREE.ColorRepresentation,
  options: Partial<THREE.MeshToonMaterialParameters> = {},
) {
  return new THREE.MeshToonMaterial({
    color,
    gradientMap: gradientMap(),
    ...options,
  });
}

export function ceramic(color: THREE.ColorRepresentation, roughness = 0.25) {
  const c = new THREE.MeshPhysicalMaterial({
    color,
    map: microGrain(),
    bumpMap: microRelief(),
    bumpScale: 0.012,
    metalness: 0.12,
    roughness,
    clearcoat: 0.82,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.2,
  });
  return c;
}

export function anodized(color: THREE.ColorRepresentation = 0xaeb9ba) {
  return new THREE.MeshPhysicalMaterial({
    color,
    map: microGrain(),
    roughnessMap: microRelief(),
    metalness: 0.88,
    roughness: 0.3,
    clearcoat: 0.3,
    clearcoatRoughness: 0.26,
    envMapIntensity: 1.55,
  });
}

export function rubber(color: THREE.ColorRepresentation = 0x171c1e) {
  return new THREE.MeshToonMaterial({
    color,
    map: microGrain(),
    gradientMap: gradientMap(),
  });
}

export function roundedRect(w: number, h: number, r: number) {
  const x = -w / 2;
  const y = -h / 2;
  const s = new THREE.Shape();
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function roundedExtrude(w: number, h: number, r: number, depth: number, bevel = 0.06) {
  const g = new THREE.ExtrudeGeometry(roundedRect(w, h, r), {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 10,
    steps: 1,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

export function softBox(w: number, h: number, d: number, r = 0.06, segments = 3) {
  return new RoundedBoxGeometry(w, h, d, segments, r);
}

const outlines = new Map<number, THREE.MeshBasicMaterial>();
export function outlineMaterial(color = INK) {
  if (!outlines.has(color)) {
    outlines.set(color, new THREE.MeshBasicMaterial({ color, side: THREE.BackSide, toneMapped: false }));
  }
  return outlines.get(color)!;
}

/** Physical shell plus slightly expanded ink backface, grouped for independent animation. */
export function outlined(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  options: {
    position?: [number, number, number];
    rotation?: [number, number, number];
    scale?: [number, number, number];
    width?: number;
    lineColor?: number;
    castShadow?: boolean;
    receiveShadow?: boolean;
  } = {},
) {
  const group = new THREE.Group();
  if (options.position) group.position.set(...options.position);
  if (options.rotation) group.rotation.set(...options.rotation);
  if (options.scale) group.scale.set(...options.scale);
  const base = new THREE.Mesh(geometry, material);
  base.castShadow = options.castShadow ?? true;
  base.receiveShadow = options.receiveShadow ?? true;
  base.userData.role = "surface";
  group.add(base);
  if ((options.width ?? 0.025) > 0) {
    const edge = new THREE.Mesh(geometry, outlineMaterial(options.lineColor));
    edge.scale.setScalar(1 + (options.width ?? 0.025));
    edge.renderOrder = -1;
    edge.userData.role = "outline";
    group.add(edge);
  }
  return group;
}

export function line3(points: THREE.Vector3[], radius: number, material: THREE.Material, segments = 32) {
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, segments, radius, 6, false), material);
}

export function torus(radius: number, tube: number, material: THREE.Material, arc = Math.PI * 2) {
  return new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 10, 80, arc), material);
}

export function roundedButtonShape(w: number, h: number, r: number) {
  return roundedRect(w, h, r);
}

export function labelTexture(text: string, accent = "#79dfcf") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, 256, 256);
  ctx.fillStyle = "rgba(13,20,22,.86)";
  ctx.beginPath();
  ctx.arc(128, 128, 123, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(128, 128, 116, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#f2f4ed";
  ctx.font = "500 126px Arial, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 128, 130);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}