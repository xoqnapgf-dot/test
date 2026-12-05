import * as THREE from "three";

export interface MaterialLibrary {
  concrete: THREE.MeshStandardMaterial;
  concretePale: THREE.MeshStandardMaterial;
  paving: THREE.MeshStandardMaterial;
  pavingDark: THREE.MeshStandardMaterial;
  wood: THREE.MeshPhysicalMaterial;
  woodDark: THREE.MeshPhysicalMaterial;
  corten: THREE.MeshStandardMaterial;
  bronze: THREE.MeshStandardMaterial;
  steel: THREE.MeshStandardMaterial;
  blackMetal: THREE.MeshStandardMaterial;
  glass: THREE.MeshPhysicalMaterial;
  glassRoof: THREE.MeshPhysicalMaterial;
  warmLight: THREE.MeshBasicMaterial;
  coolLight: THREE.MeshBasicMaterial;
  foliage: THREE.MeshStandardMaterial;
  grass: THREE.MeshStandardMaterial;
  terrain: THREE.MeshStandardMaterial;
  rock: THREE.MeshStandardMaterial;
  poolFloor: THREE.MeshStandardMaterial;
  fabric: THREE.MeshStandardMaterial;
  paper: THREE.MeshStandardMaterial;
  plaster: THREE.MeshStandardMaterial;
  darkVoid: THREE.MeshBasicMaterial;
  roofDeck: THREE.MeshStandardMaterial;
  glowSprite: THREE.Texture;
  waterNormal: THREE.Texture;
  caustic: THREE.Texture;
  all: THREE.Material[];
  clippables: THREE.Material[];
  dispose: () => void;
}

const rand = (() => {
  let s = 0x9e3779b9;
  return () => {
    s |= 0;
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
})();

function canvas(size: number) {
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  return { c, ctx: c.getContext("2d")! };
}

function tex(c: HTMLCanvasElement, srgb: boolean, repeat = 1) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeat, repeat);
  t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, alpha: number) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    d[i + 3] = d[i + 3] * alpha;
  }
  ctx.putImageData(img, 0, 0);
}

function softBlob(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  color: string,
  alpha: number,
) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, "rgba(0,0,0,0)");
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
}

function heightToNormal(height: HTMLCanvasElement, strength = 2.2) {
  const w = height.width;
  const h = height.height;
  const src = height.getContext("2d")!.getImageData(0, 0, w, h).data;
  const { c, ctx } = canvas(w);
  const out = ctx.createImageData(w, h);
  const at = (x: number, y: number) => src[((((y + h) % h) * w) + ((x + w) % w)) * 4] / 255;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const dx = (at(x + 1, y) - at(x - 1, y)) * strength;
      const dy = (at(x, y + 1) - at(x, y - 1)) * strength;
      const nx = -dx;
      const ny = -dy;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz) || 1;
      const i = (y * w + x) * 4;
      out.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      out.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      out.data[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      out.data[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.NoColorSpace;
  t.anisotropy = 16;
  return t;
}

function concreteTextures() {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#b8b3a5";
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 220; i++) {
    const shade = 150 + Math.floor(rand() * 62);
    softBlob(
      ctx,
      rand() * size,
      rand() * size,
      30 + rand() * 150,
      `rgb(${shade},${shade - 3},${shade - 12})`,
      0.04 + rand() * 0.07,
    );
  }
  // horizontal form-board joints + fine pores
  for (let y = 0; y < size; y += 170) {
    ctx.strokeStyle = "rgba(72,70,63,0.34)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y);
    ctx.stroke();
    ctx.strokeStyle = "rgba(255,252,240,0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, y + 3);
    ctx.lineTo(size, y + 3);
    ctx.stroke();
  }
  for (let x = 0; x < size; x += 341) {
    ctx.strokeStyle = "rgba(78,76,70,0.2)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, size);
    ctx.stroke();
  }
  // tie holes on a 255 grid
  for (let y = 85; y < size; y += 255) {
    for (let x = 128; x < size; x += 255) {
      ctx.fillStyle = "rgba(47,46,42,0.8)";
      ctx.beginPath();
      ctx.arc(x, y, 7.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(255,252,242,0.28)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(x, y - 1, 9.5, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
    }
  }
  for (let i = 0; i < 3600; i++) {
    const x = rand() * size;
    const y = rand() * size;
    const r = 0.5 + rand() * 2.4;
    ctx.fillStyle = `rgba(${40 + rand() * 40},${40 + rand() * 38},${36 + rand() * 34},${0.06 + rand() * 0.18})`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // weathering streaks
  for (let i = 0; i < 22; i++) {
    const x = rand() * size;
    const width = 4 + rand() * 30;
    const g = ctx.createLinearGradient(x, 0, x + width, 0);
    g.addColorStop(0, "rgba(60,58,50,0)");
    g.addColorStop(0.5, `rgba(58,56,48,${0.04 + rand() * 0.08})`);
    g.addColorStop(1, "rgba(60,58,50,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, width, size);
  }
  grain(ctx, size, size, 9, 1);

  const { c: hc, ctx: hctx } = canvas(size);
  hctx.fillStyle = "#888";
  hctx.fillRect(0, 0, size, size);
  for (let y = 0; y < size; y += 170) {
    hctx.fillStyle = "rgba(30,30,30,0.7)";
    hctx.fillRect(0, y, size, 3);
  }
  for (let x = 0; x < size; x += 341) {
    hctx.fillStyle = "rgba(60,60,60,0.4)";
    hctx.fillRect(x, 0, 2, size);
  }
  for (let i = 0; i < 4200; i++) {
    hctx.fillStyle = `rgba(${rand() > 0.5 ? 30 : 210},${rand() > 0.5 ? 30 : 210},${rand() > 0.5 ? 30 : 210},0.18)`;
    hctx.beginPath();
    hctx.arc(rand() * size, rand() * size, 1 + rand() * 3, 0, Math.PI * 2);
    hctx.fill();
  }
  const rough = tex(hc, false);
  const normal = heightToNormal(hc, 1.1);

  return { map: tex(c, true), normal, rough };
}

function stoneTexture(dark = false) {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = dark ? "#7e7d73" : "#c3bcac";
  ctx.fillRect(0, 0, size, size);
  const cols = 4;
  const rows = 5;
  const w = size / cols;
  const h = size / rows;
  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const offset = r % 2 === 0 ? 0 : w * 0.5;
      const x = col * w + offset - w;
      const v = Math.floor(rand() * 30) - 15;
      ctx.fillStyle = dark
        ? `rgb(${112 + v},${112 + v},${104 + v})`
        : `rgb(${196 + v},${188 + v},${170 + v})`;
      ctx.fillRect(x + 2, r * h + 2, w - 4, h - 4);
      // natural stone sedimentation
      for (let i = 0; i < 16; i++) {
        ctx.strokeStyle = `rgba(${dark ? "80,80,74" : "146,138,122"},${0.03 + rand() * 0.08})`;
        ctx.lineWidth = 0.6 + rand() * 2.3;
        const yy = r * h + rand() * h;
        ctx.beginPath();
        ctx.moveTo(x, yy);
        for (let sx = 0; sx < w; sx += 24) {
          ctx.lineTo(x + sx, yy + Math.sin(sx * 0.05 + i) * 4 + (rand() - 0.5) * 4);
        }
        ctx.stroke();
      }
    }
  }
  // joints
  ctx.strokeStyle = dark ? "rgba(30,32,29,0.85)" : "rgba(48,46,41,0.75)";
  ctx.lineWidth = 4;
  for (let r = 0; r <= rows; r++) {
    ctx.beginPath();
    ctx.moveTo(0, r * h);
    ctx.lineTo(size, r * h);
    ctx.stroke();
  }
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : w * 0.5;
    for (let col = 0; col <= cols; col++) {
      const x = col * w + offset;
      ctx.beginPath();
      ctx.moveTo(x, r * h);
      ctx.lineTo(x, (r + 1) * h);
      ctx.stroke();
    }
  }
  grain(ctx, size, size, 22, 1);
  return tex(c, true);
}

function woodTexture() {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#9d7f5c";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 70; i++) {
    const y0 = rand() * size;
    ctx.strokeStyle = `rgba(${70 + rand() * 40},${46 + rand() * 30},${26 + rand() * 22},${0.08 + rand() * 0.22})`;
    ctx.lineWidth = 0.6 + rand() * 3.4;
    ctx.beginPath();
    for (let x = 0; x <= size; x += 8) {
      const y = y0 + Math.sin(x * 0.011 + i * 2.3) * (4 + rand() * 8) + Math.sin(x * 0.06) * 1.9;
      if (x === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  for (let i = 0; i < 320; i++) {
    ctx.strokeStyle = `rgba(255,231,194,${0.02 + rand() * 0.06})`;
    ctx.lineWidth = 0.5;
    const y = rand() * size;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(size, y + (rand() - 0.5) * 16);
    ctx.stroke();
  }
  for (let k = 0; k < 3; k++) {
    const x = rand() * size;
    const y = rand() * size;
    for (let r = 3; r < 26; r += 4) {
      ctx.strokeStyle = `rgba(66,42,24,${0.28 - r * 0.008})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.ellipse(x, y, r * 1.9, r * 0.62, 0.2, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  grain(ctx, size, size, 12, 1);
  const map = tex(c, true);
  const bump = tex(c, true);
  return { map, bump };
}

function cortenTexture() {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#8a4c2e";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 420; i++) {
    const palette = [
      [122, 66, 36],
      [162, 92, 48],
      [93, 55, 34],
      [179, 108, 54],
      [74, 46, 33],
    ];
    const p = palette[Math.floor(rand() * palette.length)];
    softBlob(
      ctx,
      rand() * size,
      rand() * size,
      10 + rand() * 90,
      `rgb(${p[0]},${p[1]},${p[2]})`,
      0.1 + rand() * 0.3,
    );
  }
  for (let i = 0; i < 9000; i++) {
    const v = rand();
    ctx.fillStyle = v > 0.5 ? `rgba(56,34,24,${rand() * 0.35})` : `rgba(206,138,86,${rand() * 0.22})`;
    ctx.beginPath();
    ctx.arc(rand() * size, rand() * size, 0.4 + rand() * 2.1, 0, Math.PI * 2);
    ctx.fill();
  }
  // vertical runoff
  for (let i = 0; i < 30; i++) {
    const x = rand() * size;
    const g = ctx.createLinearGradient(x, 0, x, size);
    g.addColorStop(0, "rgba(50,32,24,0.2)");
    g.addColorStop(1, "rgba(50,32,24,0)");
    ctx.fillStyle = g;
    ctx.fillRect(x, 0, 2 + rand() * 12, size);
  }
  const map = tex(c, true);
  return { map, normal: heightToNormal(c, 0.55) };
}

function metalTexture() {
  const size = 512;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#676d6c";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2200; i++) {
    const y = rand() * size;
    ctx.strokeStyle = `rgba(${rand() > 0.5 ? "220,224,220" : "32,36,35"},${0.02 + rand() * 0.13})`;
    ctx.lineWidth = 0.4 + rand() * 1.1;
    ctx.beginPath();
    ctx.moveTo(rand() * size - 60, y);
    ctx.lineTo(rand() * size + 100, y + (rand() - 0.5) * 1.4);
    ctx.stroke();
  }
  return tex(c, true);
}

function pebbleTexture() {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#3f443f";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 900; i++) {
    const r = 4 + rand() * 18;
    const x = rand() * size;
    const y = rand() * size;
    const v = 64 + Math.floor(rand() * 70);
    ctx.fillStyle = `rgb(${v},${v + 2},${v - 6})`;
    ctx.beginPath();
    ctx.ellipse(x, y, r, r * (0.5 + rand() * 0.5), rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(24,28,28,0.35)";
    ctx.lineWidth = 1.2;
    ctx.stroke();
  }
  for (let i = 0; i < 400; i++) {
    softBlob(ctx, rand() * size, rand() * size, 20 + rand() * 60, "rgb(108,112,96)", 0.16);
  }
  return tex(c, true);
}

function groundTexture() {
  const size = 1024;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#6f7a55";
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 820; i++) {
    const pal = ["#5b6742", "#4b5834", "#7b8258", "#847a58", "#6d6f4c", "#56633d", "#87825f"];
    ctx.fillStyle = pal[Math.floor(rand() * pal.length)];
    ctx.globalAlpha = 0.1 + rand() * 0.24;
    ctx.beginPath();
    ctx.ellipse(rand() * size, rand() * size, 3 + rand() * 42, 3 + rand() * 26, rand() * Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  for (let i = 0; i < 8000; i++) {
    ctx.fillStyle = rand() > 0.5 ? "rgba(40,48,30,0.26)" : "rgba(172,164,128,0.16)";
    ctx.fillRect(rand() * size, rand() * size, 1 + rand() * 2, 1 + rand() * 3);
  }
  return tex(c, true, 24);
}

function foliageTexture() {
  const size = 512;
  const { c, ctx } = canvas(size);
  ctx.clearRect(0, 0, size, size);
  const palette = ["#4a6034", "#5c7441", "#6e8550", "#3b4f2b", "#7f9360", "#566d3e"];
  const leaf = (x: number, y: number, a: number, l: number) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(a);
    ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
    ctx.globalAlpha = 0.9 + rand() * 0.1;
    ctx.beginPath();
    ctx.ellipse(l * 0.5, 0, l * 0.52, l * 0.26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(30,42,22,0.32)";
    ctx.lineWidth = 0.8;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(l, 0);
    ctx.stroke();
    ctx.restore();
  };
  const cluster = (cx: number, cy: number, radius: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = rand() * Math.PI * 2;
      const d = Math.pow(rand(), 0.55) * radius;
      const x = cx + Math.cos(a) * d;
      const y = cy + Math.sin(a) * d * 0.85;
      leaf(x, y, rand() * Math.PI * 2, 14 + rand() * 16);
    }
  };
  cluster(size * 0.5, size * 0.5, size * 0.46, 340);
  cluster(size * 0.34, size * 0.38, size * 0.24, 120);
  cluster(size * 0.68, size * 0.42, size * 0.22, 110);
  cluster(size * 0.52, size * 0.72, size * 0.24, 120);
  ctx.strokeStyle = "rgba(58,46,30,0.55)";
  ctx.lineWidth = 3;
  for (let i = 0; i < 7; i++) {
    const a = rand() * Math.PI * 2;
    ctx.beginPath();
    ctx.moveTo(size / 2, size / 2);
    ctx.quadraticCurveTo(size * 0.5 + Math.cos(a) * 60, size * 0.5 + Math.sin(a) * 60, size * 0.5 + Math.cos(a) * 200, size * 0.5 + Math.sin(a) * 190);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
}

function waterNormalTexture() {
  const size = 512;
  const { c: hc, ctx } = canvas(size);
  hc.width = hc.height = size;
  const img = ctx.createImageData(size, size);
  const wave = (x: number, y: number) => {
    let v = 0;
    v += Math.sin(x * 0.055 + Math.sin(y * 0.021) * 2.4) * 0.5;
    v += Math.sin(y * 0.087 + Math.cos(x * 0.034) * 1.7) * 0.3;
    v += Math.sin((x + y) * 0.13) * 0.14;
    v += Math.sin((x - y) * 0.033 + 1.8) * 0.26;
    return v;
  };
  const height = new Float32Array(size * size);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      height[y * size + x] = wave(x, y);
    }
  }
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const hL = height[y * size + ((x - 1 + size) % size)];
      const hR = height[y * size + ((x + 1) % size)];
      const hU = height[((y - 1 + size) % size) * size + x];
      const hD = height[((y + 1) % size) * size + x];
      const nx = (hL - hR) * 1.6;
      const ny = (hU - hD) * 1.6;
      const nz = 1;
      const len = Math.hypot(nx, ny, nz);
      const i = (y * size + x) * 4;
      img.data[i] = ((nx / len) * 0.5 + 0.5) * 255;
      img.data[i + 1] = ((ny / len) * 0.5 + 0.5) * 255;
      img.data[i + 2] = ((nz / len) * 0.5 + 0.5) * 255;
      img.data[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  const t = new THREE.CanvasTexture(hc);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(16, 16);
  t.colorSpace = THREE.NoColorSpace;
  return t;
}

function causticTexture() {
  const size = 512;
  const { c, ctx } = canvas(size);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, size, size);
  ctx.globalCompositeOperation = "lighter";
  for (let i = 0; i < 90; i++) {
    ctx.strokeStyle = `rgba(${170 + rand() * 60},${220 + rand() * 30},${210 + rand() * 40},${0.1 + rand() * 0.25})`;
    ctx.lineWidth = 0.8 + rand() * 3;
    ctx.beginPath();
    const x = rand() * size;
    const y = rand() * size;
    for (let s = 0; s < 5; s++) {
      const nx = x + Math.sin(s * 1.7 + i) * (16 + rand() * 30);
      const ny = y + Math.cos(s * 1.3 + i) * (16 + rand() * 30);
      if (s === 0) ctx.moveTo(nx, ny);
      else ctx.lineTo(nx, ny);
    }
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function glowTexture() {
  const size = 128;
  const { c, ctx } = canvas(size);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, "rgba(255,255,255,1)");
  g.addColorStop(0.18, "rgba(255,248,230,0.8)");
  g.addColorStop(0.55, "rgba(255,226,180,0.16)");
  g.addColorStop(1, "rgba(255,220,170,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createMaterials(): MaterialLibrary {
  const concrete = concreteTextures();
  const stone = stoneTexture(false);
  const stoneDark = stoneTexture(true);
  const stoneNormal = heightToNormal(
    (() => {
      const { c, ctx } = canvas(512);
      ctx.fillStyle = "#7a7a7a";
      ctx.fillRect(0, 0, 512, 512);
      for (let i = 0; i < 2600; i++) {
        ctx.fillStyle = `rgba(${rand() > 0.5 ? 30 : 220},${rand() > 0.5 ? 30 : 220},${rand() > 0.5 ? 30 : 220},0.18)`;
        ctx.beginPath();
        ctx.arc(rand() * 512, rand() * 512, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      return c;
    })(),
    0.8,
  );
  const wood = woodTexture();
  const corten = cortenTexture();
  const metal = metalTexture();
  const pebble = pebbleTexture();
  const foliageMap = foliageTexture();
  const waterNormal = waterNormalTexture();
  const ground = groundTexture();
  const caustic = causticTexture();
  const glowSprite = glowTexture();

  const make = <T extends THREE.Material>(m: T): T => m;

  const concreteMat = make(
    new THREE.MeshStandardMaterial({
      map: concrete.map,
      normalMap: concrete.normal,
      normalScale: new THREE.Vector2(0.62, 0.62),
      roughnessMap: concrete.rough,
      roughness: 0.82,
      metalness: 0.03,
      color: 0xd4cebe,
      envMapIntensity: 0.92,
    }),
  );

  const paving = make(
    new THREE.MeshStandardMaterial({
      map: stone,
      normalMap: stoneNormal,
      normalScale: new THREE.Vector2(0.42, 0.42),
      roughness: 0.76,
      color: 0x8c8672,
      envMapIntensity: 0.68,
      metalness: 0.04,
    }),
  );

  const woodMat = make(
    new THREE.MeshPhysicalMaterial({
      map: wood.map,
      roughness: 0.48,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.1,
      color: 0xdcc4a4,
    }),
  );
  // NOTE: anisotropy intentionally NOT used — it requires tangent attributes;
  // without them the lighting math divides by a zero-length tangent and
  // produces NaN pixels that bloom smears into flickering black blocks.

  const foliage = make(
    new THREE.MeshStandardMaterial({
      map: foliageMap,
      transparent: false,
      alphaTest: 0.34,
      side: THREE.DoubleSide,
      roughness: 0.82,
      metalness: 0,
      color: 0xd9e4c8,
      envMapIntensity: 0.7,
    }),
  );

  const roofCanvas = (() => {
    const { c, ctx } = canvas(512);
    ctx.fillStyle = "#a8a294";
    ctx.fillRect(0, 0, 512, 512);
    for (let x = 0; x < 512; x += 64) {
      ctx.fillStyle = "rgba(20,20,18,0.55)";
      ctx.fillRect(x, 0, 3, 512);
      ctx.fillStyle = "rgba(148,140,122,0.16)";
      ctx.fillRect(x + 3, 0, 2, 512);
    }
    for (let i = 0; i < 520; i++) {
      const v = 40 + rand() * 40;
      ctx.fillStyle = `rgba(${v + 12},${v + 8},${v - 2},${0.1 + rand() * 0.25})`;
      ctx.beginPath();
      ctx.ellipse(rand() * 512, rand() * 512, 2 + rand() * 22, 1 + rand() * 4, rand() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    for (let i = 0; i < 2000; i++) {
      ctx.fillStyle = `rgba(${rand() > 0.5 ? "190,182,160" : "20,20,18"},${rand() * 0.1})`;
      ctx.fillRect(rand() * 512, rand() * 512, 1, 1);
    }
    return tex(c, true);
  })();
  const roofDeckMat = new THREE.MeshStandardMaterial({
    map: roofCanvas,
    color: 0xe2dccd,
    roughness: 0.72,
    metalness: 0.18,
    envMapIntensity: 1.05,
  });

  const glass = make(
    new THREE.MeshPhysicalMaterial({
      color: 0x8ab4ad,
      metalness: 0.02,
      roughness: 0.045,
      transparent: true,
      opacity: 0.28,
      ior: 1.52,
      clearcoat: 1,
      clearcoatRoughness: 0.022,
      envMapIntensity: 3.2,
      // FrontSide only: double-sided transparent panes resort every frame
      // as the camera moves, flashing dark panels on the façade.
      side: THREE.FrontSide,
      depthWrite: false,
    }),
  );

  const mats = {
    concrete: concreteMat,
    concretePale: concreteMat.clone(),
    paving,
    pavingDark: new THREE.MeshStandardMaterial({
      map: stoneDark,
      normalMap: stoneNormal,
      roughness: 0.9,
      color: 0x6f6c62,
      envMapIntensity: 0.4,
    }),
    wood: woodMat,
    woodDark: woodMat.clone(),
    corten: new THREE.MeshStandardMaterial({
      map: corten.map,
      normalMap: corten.normal,
      normalScale: new THREE.Vector2(0.58, 0.58),
      roughness: 0.62,
      metalness: 0.32,
      color: 0x8a7f6c,
      envMapIntensity: 1.25,
    }),
    bronze: new THREE.MeshStandardMaterial({
      color: 0x2c2b24,
      metalness: 0.94,
      roughness: 0.22,
      envMapIntensity: 1.6,
    }),
    steel: new THREE.MeshStandardMaterial({
      color: 0x899190,
      metalness: 0.94,
      roughness: 0.28,
      envMapIntensity: 1.6,
      map: metal,
    }),
    blackMetal: new THREE.MeshStandardMaterial({
      color: 0x161c1a,
      metalness: 0.78,
      roughness: 0.38,
      envMapIntensity: 1.3,
    }),
    glass,
    glassRoof: glass.clone(),
    warmLight: new THREE.MeshBasicMaterial({ color: 0xd9a978, toneMapped: true }),
    coolLight: new THREE.MeshBasicMaterial({ color: 0xbfe4ea, toneMapped: true }),
    foliage,
    grass: new THREE.MeshStandardMaterial({
      color: 0x8a9464,
      roughness: 0.88,
      metalness: 0,
      side: THREE.DoubleSide,
      envMapIntensity: 0.62,
    }),
    terrain: new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: ground,
      roughness: 0.96,
      metalness: 0,
      envMapIntensity: 0.52,
    }),
    rock: new THREE.MeshStandardMaterial({
      color: 0x7a7668,
      roughness: 0.92,
      flatShading: true,
      envMapIntensity: 0.55,
    }),
    poolFloor: new THREE.MeshStandardMaterial({
      map: pebble,
      roughness: 0.58,
      color: 0x7e9288,
      envMapIntensity: 0.62,
    }),
    fabric: new THREE.MeshStandardMaterial({ color: 0xd9d3c0, roughness: 0.9 }),
    paper: new THREE.MeshStandardMaterial({ color: 0xe9e2d2, roughness: 0.85 }),
    plaster: new THREE.MeshStandardMaterial({ color: 0xd8d2c3, roughness: 0.94, metalness: 0, envMapIntensity: 0.5 }),
    darkVoid: new THREE.MeshBasicMaterial({ color: 0x0c110f }),
    roofDeck: roofDeckMat,
    glowSprite,
    waterNormal,
    caustic,
  };

  mats.concretePale.color.setHex(0xb5ad9d);
  mats.woodDark.color.setHex(0xd8bb96);
  mats.woodDark.roughness = 0.7;
  mats.glassRoof.color.setHex(0xa8c4bf);
  mats.glassRoof.opacity = 0.16;

  const all: THREE.Material[] = [
    mats.plaster,
    mats.concrete,
    mats.concretePale,
    mats.paving,
    mats.pavingDark,
    mats.wood,
    mats.woodDark,
    mats.corten,
    mats.bronze,
    mats.steel,
    mats.blackMetal,
    mats.glass,
    mats.glassRoof,
    mats.warmLight,
    mats.coolLight,
    mats.foliage,
    mats.grass,
    mats.terrain,
    mats.rock,
    mats.poolFloor,
    mats.fabric,
    mats.paper,
    mats.darkVoid,
    mats.roofDeck,
  ];

  return {
    ...mats,
    all,
    clippables: [
      mats.concrete,
      mats.concretePale,
      mats.paving,
      mats.wood,
      mats.woodDark,
      mats.corten,
      mats.bronze,
      mats.steel,
      mats.blackMetal,
      mats.glass,
      mats.glassRoof,
      mats.warmLight,
      mats.foliage,
      mats.grass,
      mats.fabric,
      mats.paper,
    ],
    dispose: () => {
      const textures = new Set<THREE.Texture>();
      all.forEach((m) => {
        [
          "map",
          "normalMap",
          "roughnessMap",
          "bumpMap",
          "alphaMap",
          "emissiveMap",
        ].forEach((k) => {
          const t = (m as unknown as Record<string, unknown>)[k];
          if (t instanceof THREE.Texture) textures.add(t);
        });
        m.dispose();
      });
      textures.forEach((t) => t.dispose());
      glowSprite.dispose();
      waterNormal.dispose();
      caustic.dispose();
      foliageMap.dispose();
      pebble.dispose();
      metal.dispose();
      corten.map.dispose();
      corten.normal.dispose();
      wood.map.dispose();
      wood.bump.dispose();
      stone.dispose();
      stoneDark.dispose();
      stoneNormal.dispose();
      roofCanvas.dispose();
      ground.dispose();
    },
  };
}
