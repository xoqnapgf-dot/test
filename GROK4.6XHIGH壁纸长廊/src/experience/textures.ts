import * as THREE from "three";

function hash2(x: number, y: number) {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return s - Math.floor(s);
}

function noise2(x: number, y: number) {
  const ix = Math.floor(x);
  const iy = Math.floor(y);
  const fx = x - ix;
  const fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx);
  const uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy);
  const b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1);
  const d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

function fbm(x: number, y: number, oct = 5) {
  let v = 0;
  let a = 0.5;
  let f = 1;
  for (let i = 0; i < oct; i++) {
    v += a * noise2(x * f, y * f);
    a *= 0.5;
    f *= 2.03;
  }
  return v;
}

function canvasTexture(
  size: number,
  fill: (x: number, y: number, u: number, v: number) => [number, number, number, number?],
  srgb = true,
) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d", { willReadFrequently: true })!;
  const img = ctx.createImageData(size, size);
  const d = img.data;
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const i = (y * size + x) * 4;
      const col = fill(x, y, x / size, y / size);
      d[i] = col[0];
      d[i + 1] = col[1];
      d[i + 2] = col[2];
      d[i + 3] = col[3] ?? 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  tex.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  tex.needsUpdate = true;
  return tex;
}

export function createMarbleMaps(size = 1024) {
  const albedo = canvasTexture(size, (_x, _y, u, v) => {
    const groutU = Math.abs(((u * 2) % 1) - 0.5);
    const groutV = Math.abs(((v * 12) % 1) - 0.5);
    const grout = groutU < 0.012 || groutV < 0.01 ? 1 : 0;
    const n = fbm(u * 6.0, v * 18.0, 6);
    const vein = Math.pow(
      Math.abs(Math.sin(u * 38.0 + v * 9.0 + n * 6.0 + Math.sin(v * 22.0) * 1.8)),
      12,
    );
    const vein2 = Math.pow(Math.abs(Math.sin(u * 17.0 - v * 28.0 + n * 4.0)), 16);
    // 深色石材：反照率压低，顶灯才不会在地面上烧出一条白带
    const base = 5 + n * 5;
    const gold = vein * 54 + vein2 * 26;
    const r = Math.min(255, base + gold * 0.8 + grout * -3);
    const g = Math.min(255, base * 0.95 + gold * 0.58 + grout * -3);
    const b = Math.min(255, base * 1.08 + gold * 0.26 + grout * -2);
    return [r, g, b];
  });
  albedo.repeat.set(1, 1);

  const bump = canvasTexture(
    size,
    (_x, _y, u, v) => {
      const groutU = Math.abs(((u * 2) % 1) - 0.5);
      const groutV = Math.abs(((v * 12) % 1) - 0.5);
      const grout = groutU < 0.012 || groutV < 0.01 ? 0 : 1;
      const n = fbm(u * 6.0, v * 18.0, 5);
      const vein = Math.pow(Math.abs(Math.sin(u * 38.0 + v * 9.0 + n * 6.0)), 10);
      const h = (0.45 + n * 0.2 + vein * 0.4) * grout * 255;
      return [h, h, h];
    },
    false,
  );

  const roughness = canvasTexture(
    512,
    (_x, _y, u, v) => {
      const groutU = Math.abs(((u * 2) % 1) - 0.5);
      const groutV = Math.abs(((v * 12) % 1) - 0.5);
      const grout = groutU < 0.012 || groutV < 0.01 ? 1 : 0;
      const n = fbm(u * 8, v * 20, 4);
      const r = (0.18 + n * 0.22 + grout * 0.55) * 255;
      return [r, r, r];
    },
    false,
  );

  return { albedo, bump, roughness };
}

export function createPlasterTexture(size = 512) {
  return canvasTexture(size, (_x, _y, u, v) => {
    const n = fbm(u * 18, v * 14, 5);
    const speckle = hash2(u * 400, v * 400) > 0.97 ? 20 : 0;
    // 墙面反照率抬高，让洗墙灯能"吃"上光，不再死黑
    const g = 44 + n * 22 + speckle;
    return [g + 4, g + 1, g - 2];
  });
}

export function createWoodTexture(size = 512) {
  return canvasTexture(size, (_x, _y, u, v) => {
    const grain = fbm(u * 3.5, v * 48.0, 5);
    const ring = Math.sin(u * 40.0 + grain * 8.0) * 0.5 + 0.5;
    const r = 28 + grain * 22 + ring * 10;
    const g = 16 + grain * 12 + ring * 6;
    const b = 10 + grain * 8;
    return [r, g, b];
  });
}

export function createBrassTexture(size = 256) {
  return canvasTexture(size, (_x, _y, u, v) => {
    const n = fbm(u * 10, v * 10, 4);
    const r = 180 + n * 40;
    const g = 140 + n * 30;
    const b = 72 + n * 18;
    return [r, g, b];
  });
}

export function createSoftParticle() {
  const size = 64;
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, "rgba(255,244,220,1)");
  g.addColorStop(0.35, "rgba(255,230,190,0.35)");
  g.addColorStop(1, "rgba(255,230,190,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}
