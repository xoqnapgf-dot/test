import * as THREE from "three";

/* Small deterministic PRNG so the world looks the same on every load */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return [c, c.getContext("2d")!] as const;
}

function finish(c: HTMLCanvasElement, srgb = true, repeat = true) {
  const tex = new THREE.CanvasTexture(c);
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  if (srgb) tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

const cache = new Map<string, THREE.Texture>();
function memo(key: string, make: () => THREE.Texture) {
  let t = cache.get(key);
  if (!t) {
    t = make();
    cache.set(key, t);
  }
  return t;
}

/** One tile = 4 m along the road (x) x 3.6 m across (y). Dashed yellow centre line, white edge lines. */
export const asphaltTexture = () =>
  memo("asphalt", () => {
    const [c, ctx] = canvas(1024, 512);
    const rnd = mulberry32(7);
    ctx.fillStyle = "#4a4b4f";
    ctx.fillRect(0, 0, 1024, 512);
    // grain
    for (let i = 0; i < 90000; i++) {
      const v = 55 + rnd() * 50;
      ctx.fillStyle = `rgba(${v},${v},${v + 3},${0.25 + rnd() * 0.5})`;
      ctx.fillRect(rnd() * 1024, rnd() * 512, 1 + rnd() * 2, 1 + rnd() * 2);
    }
    // darker wheel tracks
    const grad = (y: number) => {
      const g = ctx.createLinearGradient(0, y - 60, 0, y + 60);
      g.addColorStop(0, "rgba(0,0,0,0)");
      g.addColorStop(0.5, "rgba(0,0,0,0.18)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, y - 60, 1024, 120);
    };
    grad(512 * 0.3);
    grad(512 * 0.7);
    // a few cracks
    ctx.strokeStyle = "rgba(20,20,22,0.55)";
    ctx.lineWidth = 1.5;
    for (let k = 0; k < 6; k++) {
      let x = rnd() * 1024;
      let y = rnd() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 10; s++) {
        x += (rnd() - 0.5) * 60;
        y += (rnd() - 0.5) * 40;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    // centre dashed line (2 m dash, 2 m gap)
    const lineH = Math.round((0.12 / 3.6) * 512);
    ctx.fillStyle = "#e0b43a";
    ctx.fillRect(16, 256 - lineH / 2, 496, lineH);
    // wear on the paint
    for (let i = 0; i < 1600; i++) {
      ctx.fillStyle = `rgba(70,70,72,${rnd() * 0.5})`;
      ctx.fillRect(16 + rnd() * 496, 256 - lineH / 2 + rnd() * lineH, 2, 2);
    }
    // edge lines
    const edgeH = Math.round((0.1 / 3.6) * 512);
    ctx.fillStyle = "#e9e5db";
    ctx.fillRect(0, Math.round(512 * 0.045), 1024, edgeH);
    ctx.fillRect(0, Math.round(512 * 0.955) - edgeH, 1024, edgeH);
    for (let i = 0; i < 3000; i++) {
      ctx.fillStyle = `rgba(74,75,79,${rnd() * 0.6})`;
      const top = rnd() < 0.5;
      ctx.fillRect(rnd() * 1024, (top ? 512 * 0.045 : 512 * 0.955 - edgeH) + rnd() * edgeH, 2, 2);
    }
    return finish(c);
  });

export const asphaltRoughness = () =>
  memo("asphaltRough", () => {
    const [c, ctx] = canvas(256, 256);
    const rnd = mulberry32(11);
    ctx.fillStyle = "#c8c8c8";
    ctx.fillRect(0, 0, 256, 256);
    for (let i = 0; i < 20000; i++) {
      const v = 150 + rnd() * 100;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rnd() * 256, rnd() * 256, 2, 2);
    }
    return finish(c, false);
  });

/** Sand, 1 tile = 3 m */
export const sandTexture = () =>
  memo("sand", () => {
    const [c, ctx] = canvas(512, 512);
    const rnd = mulberry32(3);
    ctx.fillStyle = "#d8c29a";
    ctx.fillRect(0, 0, 512, 512);
    // soft blotches
    for (let i = 0; i < 40; i++) {
      const x = rnd() * 512;
      const y = rnd() * 512;
      const r = 40 + rnd() * 120;
      const g = ctx.createRadialGradient(x, y, 0, x, y, r);
      const dark = rnd() < 0.5;
      g.addColorStop(0, dark ? "rgba(150,120,80,0.16)" : "rgba(255,245,220,0.14)");
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(x - r, y - r, r * 2, r * 2);
    }
    // ripples (wind-blown sand)
    ctx.lineWidth = 2;
    for (let y = 0; y < 512; y += 9) {
      ctx.strokeStyle = `rgba(120,95,60,${0.05 + rnd() * 0.06})`;
      ctx.beginPath();
      for (let x = 0; x <= 512; x += 8) {
        const yy = y + Math.sin(x * 0.03 + y * 0.2) * 3 + Math.sin(x * 0.011 + y) * 2;
        if (x === 0) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // grains
    for (let i = 0; i < 50000; i++) {
      const d = rnd() < 0.5;
      ctx.fillStyle = d ? `rgba(110,85,55,${rnd() * 0.5})` : `rgba(255,250,235,${rnd() * 0.6})`;
      ctx.fillRect(rnd() * 512, rnd() * 512, 1, 1);
    }
    return finish(c);
  });

/** Overlapping scalloped feathers (bump map) */
export const featherBump = () =>
  memo("featherBump", () => {
    const [c, ctx] = canvas(512, 512);
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, 512, 512);
    const rows = 14;
    const cols = 10;
    const rh = 512 / rows;
    const cw = 512 / cols;
    for (let r = 0; r < rows + 1; r++) {
      for (let col = -1; col < cols + 1; col++) {
        const x = col * cw + (r % 2 ? cw / 2 : 0);
        const y = r * rh;
        const g = ctx.createRadialGradient(x, y, 0, x, y, cw * 0.78);
        g.addColorStop(0, "rgba(150,150,150,0.9)");
        g.addColorStop(0.75, "rgba(128,128,128,0.6)");
        g.addColorStop(0.92, "rgba(70,70,70,0.9)");
        g.addColorStop(1, "rgba(60,60,60,0)");
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(x, y, cw * 0.78, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // fine barbs
    ctx.strokeStyle = "rgba(100,100,100,0.25)";
    ctx.lineWidth = 1;
    for (let i = 0; i < 400; i++) {
      const x = Math.random() * 512;
      const y = Math.random() * 512;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 4, y + 6 + Math.random() * 10);
      ctx.stroke();
    }
    return finish(c, false);
  });

/** bicycle chain: alternating plates */
export const chainTexture = () =>
  memo("chain", () => {
    const [c, ctx] = canvas(64, 16);
    ctx.fillStyle = "#2a2a2c";
    ctx.fillRect(0, 0, 64, 16);
    ctx.fillStyle = "#b9bcc2";
    ctx.fillRect(4, 1, 26, 14);
    ctx.fillStyle = "#8c8f94";
    ctx.fillRect(36, 3, 26, 10);
    ctx.fillStyle = "#3a3a3c";
    ctx.beginPath();
    ctx.arc(17, 8, 3, 0, Math.PI * 2);
    ctx.arc(49, 8, 3, 0, Math.PI * 2);
    ctx.fill();
    const t = finish(c);
    t.magFilter = THREE.LinearFilter;
    return t;
  });

export const spriteTexture = () =>
  memo("sprite", () => {
    const [c, ctx] = canvas(64, 64);
    const g = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.35, "rgba(255,255,255,0.5)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 64, 64);
    return finish(c, true, false);
  });

/** 1-D gradient along U */
export function gradientTexture(key: string, stops: [number, string][]) {
  return memo("grad:" + key, () => {
    const [c, ctx] = canvas(256, 4);
    const g = ctx.createLinearGradient(0, 0, 256, 0);
    for (const [p, col] of stops) g.addColorStop(p, col);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 4);
    const t = finish(c, true, false);
    t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
}

export const palmBark = () =>
  memo("bark", () => {
    // u runs along the trunk, so the leaf-scar bands vary along x
    const [c, ctx] = canvas(256, 128);
    const rnd = mulberry32(5);
    ctx.fillStyle = "#8d7556";
    ctx.fillRect(0, 0, 256, 128);
    for (let x = 0; x < 256; x += 14) {
      ctx.fillStyle = `rgba(60,42,25,${0.35 + rnd() * 0.3})`;
      ctx.fillRect(x, 0, 5 + rnd() * 3, 128);
      ctx.fillStyle = `rgba(200,175,130,${0.2 + rnd() * 0.2})`;
      ctx.fillRect(x + 8, 0, 2, 128);
    }
    for (let i = 0; i < 2500; i++) {
      ctx.fillStyle = `rgba(40,30,20,${rnd() * 0.4})`;
      ctx.fillRect(rnd() * 256, rnd() * 128, 3, 2);
    }
    return finish(c);
  });

export const lighthouseStripes = () =>
  memo("lh", () => {
    const [c, ctx] = canvas(16, 256);
    ctx.fillStyle = "#f3efe6";
    ctx.fillRect(0, 0, 16, 256);
    ctx.fillStyle = "#c8392b";
    ctx.fillRect(0, 32, 16, 40);
    ctx.fillRect(0, 128, 16, 40);
    ctx.fillRect(0, 224, 16, 32);
    const t = finish(c);
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.ClampToEdgeWrapping;
    return t;
  });
