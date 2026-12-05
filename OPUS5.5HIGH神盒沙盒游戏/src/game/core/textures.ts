import * as THREE from "three";
import { Perlin2, clamp, mulberry32, smooth } from "./noise";

export type TexKind =
  | "stone"
  | "grass"
  | "marble"
  | "basalt"
  | "metal"
  | "wood"
  | "soil"
  | "gold"
  | "strata"
  | "slate"
  | "sand";

export interface PBRSet {
  map: THREE.Texture;
  normalMap: THREE.Texture;
  roughnessMap: THREE.Texture;
}

type RGB = [number, number, number];
const hex = (h: number): RGB => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/**
 * Generates tileable albedo / normal / roughness maps on the CPU.
 * Every sample uses periodic noise so the textures repeat seamlessly.
 */
export function makePBR(kind: TexKind, size: number, seed = 7, tint = 0xffffff): PBRSet {
  const P = new Perlin2(seed);
  const rnd = mulberry32(seed * 31 + 3);
  const N = size;
  const height = new Float32Array(N * N);
  const col = new Float32Array(N * N * 3);
  const rough = new Float32Array(N * N);
  const T = hex(tint);
  const per = 8; // lattice period at base frequency

  for (let y = 0; y < N; y++) {
    for (let x = 0; x < N; x++) {
      const u = (x / N) * per;
      const v = (y / N) * per;
      const i = y * N + x;
      let h = 0;
      let c: RGB = [0.5, 0.5, 0.5];
      let r = 0.8;
      switch (kind) {
        case "stone": {
          const f = P.fbm(u, v, per, 6);
          const cr = P.ridge(u * 0.5 + 11, v * 0.5 + 3, per / 2, 4);
          const crack = smooth(0.86, 0.97, cr);
          h = f * 0.6 - crack * 0.5;
          c = mix(hex(0x7d7468), hex(0xa79e8f), clamp(f * 0.8 + 0.5));
          c = mix(c, hex(0x5b5248), clamp(P.fbm(u * 0.25 + 7, v * 0.25, per / 4, 3) + 0.3) * 0.5);
          c = mix(c, hex(0x2c2722), crack * 0.8);
          r = 0.82 + f * 0.1 + crack * 0.1;
          break;
        }
        case "slate": {
          const f = P.fbm(u, v, per, 6);
          const lay = P.fbm(u * 0.3, v * 3, per, 3);
          h = f * 0.4 + lay * 0.3;
          c = mix(hex(0x23262b), hex(0x3b4048), clamp(f + 0.5));
          c = mix(c, hex(0x14161a), clamp(lay * 0.8 + 0.3) * 0.5);
          r = 0.55 + f * 0.2;
          break;
        }
        case "grass": {
          const f = P.fbm(u * 2, v * 2, per * 2, 6);
          const patch = P.fbm(u * 0.4 + 5, v * 0.4 + 9, per * 0.5, 4);
          const dirt = smooth(0.15, 0.45, patch);
          h = f * 0.5 + (1 - dirt) * 0.2;
          c = mix(hex(0x3f5a22), hex(0x6f8b33), clamp(f + 0.5));
          c = mix(c, hex(0x8a9a3a), clamp(P.noise(u * 6, v * 6, per * 6) * 0.5 + 0.3) * 0.35);
          c = mix(c, hex(0x5e4a34), dirt * 0.85);
          r = 0.92;
          break;
        }
        case "marble": {
          const w = P.fbm(u * 0.5, v * 0.5, per / 2, 6);
          const vein = Math.abs(Math.sin((u * 0.9 + v * 0.4 + w * 4.0) * 2.0));
          const veinL = Math.pow(1 - vein, 14);
          const fine = Math.pow(1 - Math.abs(Math.sin((u * 2.3 - v + w * 6) * 3.0)), 30);
          h = -veinL * 0.2;
          c = mix(hex(0xc9c3b8), hex(0xb3ab9f), clamp(w + 0.5));
          c = mix(c, hex(0x6f6a64), veinL * 0.75 + fine * 0.35);
          r = 0.38 + veinL * 0.1;
          break;
        }
        case "basalt": {
          const f = P.fbm(u * 1.5, v * 1.5, per * 1.5, 6);
          const cr = smooth(0.9, 0.98, P.ridge(u * 0.7, v * 0.7, Math.round(per * 0.7) || 1, 3));
          h = f * 0.5 - cr * 0.6;
          c = mix(hex(0x2c2a32), hex(0x4e4a56), clamp(f + 0.5));
          c = mix(c, hex(0x0a090c), cr);
          r = 0.7 + f * 0.2;
          break;
        }
        case "metal": {
          const br = P.fbm(u * 0.25, v * 18, per, 3);
          const sm = P.fbm(u * 0.6 + 3, v * 0.6, per, 4);
          h = br * 0.08;
          const k = clamp(0.5 + br * 0.35 + sm * 0.2);
          c = mix(hex(0x8a8d91), hex(0xc9ccd0), k);
          r = 0.28 + sm * 0.15 + br * 0.08;
          break;
        }
        case "gold": {
          const ham = P.fbm(u * 3, v * 3, per * 3, 3);
          const sm = P.fbm(u * 0.5, v * 0.5, per / 2, 4);
          h = ham * 0.3;
          c = mix(hex(0xb8862b), hex(0xf0c86a), clamp(0.5 + sm * 0.6 + ham * 0.2));
          r = 0.22 + clamp(sm + 0.3) * 0.2;
          break;
        }
        case "wood": {
          // parquet planks
          const pw = N / 8;
          const row = Math.floor(y / pw);
          const off = (row * 37) % 5;
          const plank = Math.floor((x + off * pw * 0.6) / (pw * 3));
          const seedP = (row * 13 + plank * 7) % 17;
          const grain = P.fbm(u * 0.4 + seedP, v * 6 + seedP * 3, per, 4);
          const ring = Math.abs(Math.sin((v * 8 + grain * 3) * 3.14));
          const gy = (y % pw) / pw;
          const gx = ((x + off * pw * 0.6) % (pw * 3)) / (pw * 3);
          const seam = Math.min(smooth(0, 0.04, gy), smooth(1, 0.96, gy), smooth(0, 0.012, gx), smooth(1, 0.988, gx));
          h = seam * 0.5 + grain * 0.1;
          c = mix(hex(0x4a2b17), hex(0x8a5a33), clamp(0.5 + grain * 0.6 + (seedP / 17 - 0.5) * 0.5));
          c = mix(c, hex(0x2b170c), (1 - ring) * 0.15 + (1 - seam) * 0.8);
          r = 0.45 + (1 - seam) * 0.4;
          break;
        }
        case "soil": {
          const f = P.fbm(u * 1.5, v * 1.5, per * 1.5, 6);
          const moss = smooth(-0.05, 0.25, P.fbm(u * 0.5 + 9, v * 0.5, per / 2, 4));
          h = f * 0.6;
          c = mix(hex(0x2e2118), hex(0x4f3a28), clamp(f + 0.5));
          c = mix(c, hex(0x2f4a24), moss * 0.8);
          r = 0.95;
          break;
        }
        case "sand": {
          const f = P.fbm(u * 3, v * 3, per * 3, 5);
          const dune = Math.sin(u * 4 + P.fbm(u * 0.5, v * 0.5, per / 2, 3) * 6) * 0.5 + 0.5;
          h = f * 0.2 + dune * 0.3;
          c = mix(hex(0xc8b08a), hex(0xe6d3ae), clamp(f * 0.8 + 0.5));
          r = 0.9;
          break;
        }
        case "strata": {
          // side cliff of plinths: horizontal sediment bands
          const warp = P.fbm(u * 0.6, v * 0.6, per, 4);
          const band = Math.sin((v * 3.2 + warp * 1.6) * Math.PI);
          const f = P.fbm(u * 2, v * 2, per * 2, 5);
          const cr = smooth(0.88, 0.97, P.ridge(u * 0.8, v * 0.8, Math.round(per * 0.8) || 1, 3));
          h = band * 0.25 + f * 0.4 - cr * 0.5;
          c = mix(hex(0x6b5d4f), hex(0x9c8b76), clamp(band * 0.5 + 0.5));
          c = mix(c, hex(0x4a4038), clamp(f + 0.4) * 0.45);
          c = mix(c, hex(0x231d18), cr * 0.85);
          r = 0.9;
          break;
        }
      }
      // fine grain
      const g = (rnd() - 0.5) * 0.035;
      height[i] = h;
      col[i * 3] = clamp(c[0] * T[0] + g);
      col[i * 3 + 1] = clamp(c[1] * T[1] + g);
      col[i * 3 + 2] = clamp(c[2] * T[2] + g);
      rough[i] = clamp(r);
    }
  }

  const mk = (fill: (d: Uint8ClampedArray) => void, srgb: boolean) => {
    const cv = document.createElement("canvas");
    cv.width = cv.height = N;
    const ctx = cv.getContext("2d")!;
    const img = ctx.createImageData(N, N);
    fill(img.data);
    ctx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(cv);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    t.anisotropy = 8;
    t.generateMipmaps = true;
    t.minFilter = THREE.LinearMipmapLinearFilter;
    return t;
  };

  const map = mk((d) => {
    for (let i = 0; i < N * N; i++) {
      d[i * 4] = Math.pow(col[i * 3], 1) * 255;
      d[i * 4 + 1] = col[i * 3 + 1] * 255;
      d[i * 4 + 2] = col[i * 3 + 2] * 255;
      d[i * 4 + 3] = 255;
    }
  }, true);
  const strength = kind === "marble" || kind === "metal" ? 1.2 : 3.0;
  const normalMap = mk((d) => {
    for (let y = 0; y < N; y++)
      for (let x = 0; x < N; x++) {
        const l = height[y * N + ((x - 1 + N) % N)];
        const r = height[y * N + ((x + 1) % N)];
        const t = height[((y - 1 + N) % N) * N + x];
        const b = height[((y + 1) % N) * N + x];
        let nx = (l - r) * strength * (N / 256);
        let ny = (t - b) * strength * (N / 256);
        let nz = 1;
        const len = Math.hypot(nx, ny, nz);
        nx /= len;
        ny /= len;
        nz /= len;
        const i = (y * N + x) * 4;
        d[i] = (nx * 0.5 + 0.5) * 255;
        d[i + 1] = (ny * 0.5 + 0.5) * 255;
        d[i + 2] = (nz * 0.5 + 0.5) * 255;
        d[i + 3] = 255;
      }
  }, false);
  const roughnessMap = mk((d) => {
    for (let i = 0; i < N * N; i++) {
      const v = rough[i] * 255;
      d[i * 4] = v;
      d[i * 4 + 1] = v; // roughness is read from G channel
      d[i * 4 + 2] = v;
      d[i * 4 + 3] = 255;
    }
  }, false);
  return { map, normalMap, roughnessMap };
}

/** Text label texture (for stage plates, glyphs, signs). */
export function textTexture(
  text: string,
  opts: { w?: number; h?: number; font?: string; color?: string; bg?: string; glow?: string; size?: number; sub?: string } = {}
): THREE.CanvasTexture {
  const w = opts.w ?? 512,
    h = opts.h ?? 128;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  if (opts.bg) {
    c.fillStyle = opts.bg;
    c.fillRect(0, 0, w, h);
  }
  const size = opts.size ?? Math.floor(h * 0.5);
  c.font = `${opts.font ?? "600"} ${size}px "GameSerif","Noto Serif SC","Songti SC",serif`;
  c.textAlign = "center";
  c.textBaseline = "middle";
  if (opts.glow) {
    c.shadowColor = opts.glow;
    c.shadowBlur = size * 0.4;
  }
  c.fillStyle = opts.color ?? "#f3e6c4";
  c.fillText(text, w / 2, opts.sub ? h * 0.4 : h / 2);
  if (opts.sub) {
    c.shadowBlur = 0;
    c.font = `500 ${Math.floor(size * 0.36)}px "GameSerif","Noto Serif SC",serif`;
    c.globalAlpha = 0.75;
    c.fillText(opts.sub, w / 2, h * 0.8);
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Glyph atlas (8x8) for the language-rain and engraved floors. */
export function glyphAtlas(chars: string, cell = 64, color = "#fff"): THREE.CanvasTexture {
  const cols = 8;
  const rows = Math.ceil(chars.length / cols);
  const cv = document.createElement("canvas");
  cv.width = cols * cell;
  cv.height = rows * cell;
  const c = cv.getContext("2d")!;
  c.fillStyle = color;
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.font = `600 ${cell * 0.78}px "GameSerif","Noto Serif SC",serif`;
  [...chars].forEach((ch, i) => {
    c.fillText(ch, (i % cols) * cell + cell / 2, Math.floor(i / cols) * cell + cell / 2 + 2);
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Engraved floor texture: tiled symbols over stone (used as emissive mask). */
export function engravingTexture(symbols: string[], size = 1024, color = "#fff"): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, size, size);
  const r = mulberry32(99);
  c.strokeStyle = color;
  c.fillStyle = color;
  c.lineWidth = 2;
  // concentric guide circles
  c.globalAlpha = 0.5;
  for (let k = 1; k < 6; k++) {
    c.beginPath();
    c.arc(size / 2, size / 2, (size / 2) * (k / 6), 0, Math.PI * 2);
    c.stroke();
  }
  c.globalAlpha = 1;
  c.textAlign = "center";
  c.textBaseline = "middle";
  for (let i = 0; i < 90; i++) {
    const s = symbols[Math.floor(r() * symbols.length)];
    const a = r() * Math.PI * 2;
    const rad = (0.12 + r() * 0.36) * size;
    c.save();
    c.translate(size / 2 + Math.cos(a) * rad, size / 2 + Math.sin(a) * rad);
    c.rotate(a + Math.PI / 2);
    c.globalAlpha = 0.35 + r() * 0.65;
    c.font = `600 ${18 + r() * 34}px "GameSerif",serif`;
    c.fillText(s, 0, 0);
    c.restore();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Soft radial sprite for glows / particles. */
export function radialTexture(size = 128, inner = "rgba(255,255,255,1)", outer = "rgba(255,255,255,0)"): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, inner.replace(/[\d.]+\)$/, "0.55)"));
  g.addColorStop(1, outer);
  c.fillStyle = g;
  c.fillRect(0, 0, size, size);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Circuit board emissive texture for the supercomputer box. */
export function circuitTexture(size = 1024): THREE.CanvasTexture {
  const cv = document.createElement("canvas");
  cv.width = cv.height = size;
  const c = cv.getContext("2d")!;
  c.fillStyle = "#000";
  c.fillRect(0, 0, size, size);
  const r = mulberry32(5);
  const g = size / 32;
  c.lineCap = "round";
  for (let i = 0; i < 160; i++) {
    let x = Math.floor(r() * 32) * g,
      y = Math.floor(r() * 32) * g;
    c.strokeStyle = r() < 0.7 ? "#3cf" : "#9ff";
    c.lineWidth = r() < 0.8 ? 2 : 4;
    c.globalAlpha = 0.4 + r() * 0.6;
    c.beginPath();
    c.moveTo(x, y);
    const steps = 2 + Math.floor(r() * 5);
    for (let s = 0; s < steps; s++) {
      const dir = Math.floor(r() * 4);
      const len = (1 + Math.floor(r() * 4)) * g;
      if (dir === 0) x += len;
      else if (dir === 1) x -= len;
      else if (dir === 2) y += len;
      else {
        x += len * 0.7;
        y += len * 0.7;
      }
      c.lineTo(x, y);
    }
    c.stroke();
    c.beginPath();
    c.arc(x, y, c.lineWidth * 2, 0, Math.PI * 2);
    c.fillStyle = c.strokeStyle;
    c.fill();
  }
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}
