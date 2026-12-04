import { geoEquirectangular, geoPath, geoGraticule } from "d3-geo";
import type { GeoPermissibleObjects } from "d3-geo";
import type { Country } from "./geo";
import { CITIES, OCEANS } from "./geo";
import type { MultiLineString } from "geojson";

const SERIF_ZH = `"Songti SC","STSong","Noto Serif CJK SC","Noto Serif SC","Source Han Serif SC","SimSun","Songti TC",serif`;
const SERIF_EN = `"Iowan Old Style","Palatino Linotype","Book Antiqua",Palatino,Georgia,"Times New Roman",serif`;

function mulberry32(a: number) {
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function makeCanvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d", { willReadFrequently: false })!;
  return { c, ctx };
}

function projection(W: number) {
  const H = W / 2;
  return geoEquirectangular()
    .scale(W / (2 * Math.PI))
    .translate([W / 2, H / 2])
    .precision(0.15);
}

const xy = (W: number, lat: number, lon: number): [number, number] => [
  ((lon + 180) / 360) * W,
  ((90 - lat) / 180) * (W / 2),
];

// ───────────────────────── country-id map (picking + highlight) ─────────────────────────
export function buildIdMap(countries: Country[], W: number) {
  const H = W / 2;
  const { c, ctx } = makeCanvas(W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  const path = geoPath(projection(W), ctx);
  for (const k of countries) {
    const i = k.index;
    ctx.fillStyle = `rgb(${i},${(i * 37 + 11) & 255},${(i * 101 + 53) & 255})`;
    ctx.beginPath();
    path(k.feature as GeoPermissibleObjects);
    ctx.fill();
  }
  const img = ctx.getImageData(0, 0, W, H).data;
  // flip rows so row 0 == south (DataTexture convention, v = 0)
  const ids = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const src = y * W * 4;
    const dst = (H - 1 - y) * W;
    for (let x = 0; x < W; x++) {
      const o = src + x * 4;
      const r = img[o];
      if (r === 0) continue;
      if (img[o + 1] === ((r * 37 + 11) & 255) && img[o + 2] === ((r * 101 + 53) & 255)) ids[dst + x] = r;
    }
  }
  c.width = 1;
  c.height = 1;
  return { ids, W, H };
}

// ───────────────────────── overlay: R = borders, G = coast, B = graticule ─────────────────────────
export function buildOverlay(borders: MultiLineString, coast: MultiLineString, W: number) {
  const H = W / 2;
  const s = W / 8192;
  const { c, ctx } = makeCanvas(W, H);
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H);
  ctx.globalCompositeOperation = "lighter";
  ctx.lineJoin = "round";
  ctx.lineCap = "round";
  const path = geoPath(projection(W), ctx);

  // graticule every 10°
  ctx.strokeStyle = "rgb(0,0,120)";
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  path(geoGraticule().step([10, 10]).extentMajor([[-180, -90], [180, 90]]).extentMinor([[-180, -80], [180, 80]])() as GeoPermissibleObjects);
  ctx.stroke();
  // equator, tropics, polar circles, prime meridian
  ctx.strokeStyle = "rgb(0,0,255)";
  ctx.lineWidth = 2.6 * s;
  const special = [0, 23.4366, -23.4366, 66.5634, -66.5634];
  for (const la of special) {
    ctx.setLineDash(la === 0 ? [] : [14 * s, 10 * s]);
    ctx.beginPath();
    ctx.moveTo(0, xy(W, la, 0)[1]);
    ctx.lineTo(W, xy(W, la, 0)[1]);
    ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(W / 2, 0);
  ctx.lineTo(W / 2, H);
  ctx.stroke();

  ctx.strokeStyle = "rgb(0,255,0)";
  ctx.lineWidth = 1.9 * s;
  ctx.beginPath();
  path(coast as GeoPermissibleObjects);
  ctx.stroke();

  ctx.strokeStyle = "rgb(255,0,0)";
  ctx.lineWidth = 2.6 * s;
  ctx.beginPath();
  path(borders as GeoPermissibleObjects);
  ctx.stroke();
  return c;
}

// ───────────────────────── hillshade from the SRTM-derived topology ─────────────────────────
function hillshade(topo: HTMLImageElement) {
  const w = topo.naturalWidth;
  const h = topo.naturalHeight;
  const { c, ctx } = makeCanvas(w, h);
  ctx.drawImage(topo, 0, 0);
  const src = ctx.getImageData(0, 0, w, h);
  const d = src.data;
  const out = ctx.createImageData(w, h);
  const o = out.data;
  const g = (x: number, y: number) => d[(Math.min(h - 1, Math.max(0, y)) * w + ((x + w) % w)) * 4];
  for (let y = 0; y < h; y++) {
    const lat = (0.5 - (y + 0.5) / h) * Math.PI;
    const k = 1 / Math.max(0.15, Math.cos(lat));
    for (let x = 0; x < w; x++) {
      const dx = (g(x + 1, y) - g(x - 1, y)) * k;
      const dy = g(x, y + 1) - g(x, y - 1);
      // light from the north-west, 45° altitude
      let v = 128 + (-dx - dy) * 1.6;
      v = Math.max(0, Math.min(255, v));
      const i = (y * w + x) * 4;
      o[i] = o[i + 1] = o[i + 2] = v;
      o[i + 3] = 255;
    }
  }
  ctx.putImageData(out, 0, 0);
  return c;
}

function noiseTile(size: number, seed: number, blur: number) {
  const rnd = mulberry32(seed);
  const { c, ctx } = makeCanvas(size, size);
  const img = ctx.createImageData(size, size);
  for (let i = 0; i < size * size; i++) {
    const v = 110 + rnd() * 145;
    img.data[i * 4] = v;
    img.data[i * 4 + 1] = v * 0.97;
    img.data[i * 4 + 2] = v * 0.9;
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  if (blur > 0) {
    const t = makeCanvas(size, size);
    t.ctx.filter = `blur(${blur}px)`;
    t.ctx.drawImage(c, 0, 0);
    return t.c;
  }
  return c;
}

function drawSpaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => {
    ctx.fillText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = align;
  return total;
}

function strokeSpaced(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, spacing: number) {
  const chars = [...text];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const total = widths.reduce((a, b) => a + b, 0) + spacing * (chars.length - 1);
  let cx = x - total / 2;
  const align = ctx.textAlign;
  ctx.textAlign = "left";
  chars.forEach((ch, i) => {
    ctx.strokeText(ch, cx, y);
    cx += widths[i] + spacing;
  });
  ctx.textAlign = align;
}

/** run fn in a local frame at (lat, lon) that pre-stretches horizontally so it looks undistorted on the sphere */
function atGeo(ctx: CanvasRenderingContext2D, W: number, lat: number, lon: number, fn: () => void) {
  const [x, y] = xy(W, lat, lon);
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1 / Math.max(0.2, Math.cos((lat * Math.PI) / 180)), 1);
  fn();
  ctx.restore();
}

const PALETTE = ["#e9cf9f", "#dcb9a6", "#cbd2a0", "#d6c1d6", "#f0dd9a", "#b9cfae", "#e5b7a0"];
const PALETTE_EDGE = ["#b98a4c", "#a8705c", "#7f8f4a", "#8f6f93", "#c1a243", "#6e8f62", "#b06a52"];

// ───────────────────────── antique, hand-coloured terrestrial globe print ─────────────────────────
export function buildVintage(
  countries: Country[],
  adjacency: number[][],
  borders: MultiLineString,
  coast: MultiLineString,
  topoImg: HTMLImageElement,
  W: number
) {
  const H = W / 2;
  const s = W / 8192;
  const rnd = mulberry32(20260101);
  const { c, ctx } = makeCanvas(W, H);
  const proj = projection(W);
  const path = geoPath(proj, ctx);
  ctx.lineJoin = "round";
  ctx.lineCap = "round";

  // ── ocean base with soft latitudinal tone
  const og = ctx.createLinearGradient(0, 0, 0, H);
  og.addColorStop(0, "#b7c8b6");
  og.addColorStop(0.25, "#a9c3b9");
  og.addColorStop(0.5, "#a4c2bd");
  og.addColorStop(0.75, "#a9c3b9");
  og.addColorStop(1, "#b9c8b3");
  ctx.fillStyle = og;
  ctx.fillRect(0, 0, W, H);

  // ── water-lining: engraved concentric ripples along every coastline
  const rings = 7;
  const gap = 7 * s;
  for (let k = rings; k >= 1; k--) {
    const w = k * gap * 2;
    ctx.globalAlpha = 0.5 * (1 - (k - 1) / rings) + 0.08;
    ctx.strokeStyle = "#4f7a78";
    ctx.lineWidth = w + 1.4 * s;
    ctx.beginPath();
    path(coast as GeoPermissibleObjects);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = "#a6c3bb";
    ctx.lineWidth = w - 0.2 * s;
    ctx.beginPath();
    path(coast as GeoPermissibleObjects);
    ctx.stroke();
  }
  ctx.globalAlpha = 1;

  // ── countries: 7-colour greedy map colouring so neighbours differ
  const order = countries.map((_, i) => i).sort((a, b) => adjacency[b].length - adjacency[a].length);
  const colorOf = new Array<number>(countries.length).fill(-1);
  for (const i of order) {
    const used = new Set(adjacency[i].map((j) => colorOf[j]));
    const start = (countries[i].iso ?? i) % PALETTE.length;
    for (let t = 0; t < PALETTE.length; t++) {
      const cidx = (start + t) % PALETTE.length;
      if (!used.has(cidx)) {
        colorOf[i] = cidx;
        break;
      }
    }
    if (colorOf[i] < 0) colorOf[i] = start;
  }
  countries.forEach((k, i) => {
    const isAnt = k.iso === 10;
    ctx.fillStyle = isAnt ? "#efeadb" : PALETTE[colorOf[i]];
    ctx.beginPath();
    path(k.feature as GeoPermissibleObjects);
    ctx.fill();
  });
  // hand-tinted inner border bands (classic 18th–19th c. colouring)
  countries.forEach((k, i) => {
    if (k.iso === 10) return;
    ctx.save();
    ctx.beginPath();
    path(k.feature as GeoPermissibleObjects);
    ctx.clip();
    ctx.strokeStyle = PALETTE_EDGE[colorOf[i]];
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 16 * s;
    ctx.beginPath();
    path(k.feature as GeoPermissibleObjects);
    ctx.stroke();
    ctx.globalAlpha = 0.35;
    ctx.lineWidth = 34 * s;
    ctx.stroke();
    ctx.restore();
  });

  // ── relief shading, land only
  const hs = hillshade(topoImg);
  ctx.save();
  ctx.beginPath();
  countries.forEach((k) => path(k.feature as GeoPermissibleObjects));
  ctx.clip();
  ctx.globalCompositeOperation = "overlay";
  ctx.globalAlpha = 0.75;
  ctx.imageSmoothingQuality = "high";
  ctx.drawImage(hs, 0, 0, W, H);
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.25;
  ctx.drawImage(hs, 0, 0, W, H);
  ctx.restore();

  // ── coast and borders in sepia ink
  ctx.strokeStyle = "#3d2a1a";
  ctx.lineWidth = 2.8 * s;
  ctx.beginPath();
  path(coast as GeoPermissibleObjects);
  ctx.stroke();
  ctx.strokeStyle = "#5a3a22";
  ctx.lineWidth = 2.2 * s;
  ctx.setLineDash([9 * s, 4 * s, 2 * s, 4 * s]);
  ctx.beginPath();
  path(borders as GeoPermissibleObjects);
  ctx.stroke();
  ctx.setLineDash([]);

  // ── graticule every 15°
  ctx.strokeStyle = "rgba(70,45,25,0.55)";
  ctx.lineWidth = 1.5 * s;
  ctx.beginPath();
  path(geoGraticule().step([15, 15]).extentMajor([[-180, -90], [180, 90]]).extentMinor([[-180, -75], [180, 75]])() as GeoPermissibleObjects);
  ctx.stroke();

  // ── equator: chequered degree scale
  const eqY = H / 2;
  const px1 = W / 360;
  ctx.fillStyle = "#2a1b10";
  ctx.fillRect(0, eqY - 6 * s, W, 12 * s);
  ctx.fillStyle = "#f3e7c8";
  for (let d = 0; d < 360; d += 2) ctx.fillRect(d * px1, eqY - 4 * s, px1, 8 * s);
  // prime meridian scale
  ctx.fillStyle = "#2a1b10";
  ctx.fillRect(W / 2 - 5 * s, 0, 10 * s, H);
  ctx.fillStyle = "#f3e7c8";
  for (let d = 0; d < 180; d += 2) ctx.fillRect(W / 2 - 3 * s, d * px1, 6 * s, px1);

  // ── tropics & polar circles
  const circles: [number, string, string][] = [
    [23.4366, "北 回 归 线", "TROPIC OF CANCER"],
    [-23.4366, "南 回 归 线", "TROPIC OF CAPRICORN"],
    [66.5634, "北 极 圈", "ARCTIC CIRCLE"],
    [-66.5634, "南 极 圈", "ANTARCTIC CIRCLE"],
  ];
  for (const [la] of circles) {
    const y = xy(W, la, 0)[1];
    ctx.strokeStyle = "#8a2b1c";
    ctx.lineWidth = 3 * s;
    ctx.setLineDash([22 * s, 10 * s]);
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.setLineDash([]);

  // ── ecliptic band
  const eps = (23.4366 * Math.PI) / 180;
  ctx.strokeStyle = "rgba(138,43,28,0.85)";
  ctx.lineWidth = 3.2 * s;
  ctx.beginPath();
  for (let lon = -180; lon <= 180; lon += 0.5) {
    const lat = (Math.atan(Math.tan(eps) * Math.sin((lon * Math.PI) / 180)) * 180) / Math.PI;
    const [x, y] = xy(W, lat, lon);
    if (lon === -180) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.lineWidth = 2 * s;
  for (let lon = -180; lon < 180; lon += 5) {
    const lat = (Math.atan(Math.tan(eps) * Math.sin((lon * Math.PI) / 180)) * 180) / Math.PI;
    const [x, y] = xy(W, lat, lon);
    const big = lon % 30 === 0;
    ctx.beginPath();
    ctx.moveTo(x, y - (big ? 12 : 6) * s);
    ctx.lineTo(x, y + (big ? 12 : 6) * s);
    ctx.stroke();
  }

  // ── gore seams (12 printed gores + polar calottes) – subtle paper joins
  for (let lon = -180; lon < 180; lon += 30) {
    const x = xy(W, 0, lon)[0];
    ctx.fillStyle = "rgba(255,250,235,0.28)";
    ctx.fillRect(x - 1.5 * s, xy(W, 70, 0)[1], 3 * s, xy(W, -70, 0)[1] - xy(W, 70, 0)[1]);
    ctx.fillStyle = "rgba(60,40,20,0.18)";
    ctx.fillRect(x + 1.5 * s, xy(W, 70, 0)[1], 1.2 * s, xy(W, -70, 0)[1] - xy(W, 70, 0)[1]);
  }
  for (const la of [70, -70]) {
    const y = xy(W, la, 0)[1];
    ctx.fillStyle = "rgba(255,250,235,0.3)";
    ctx.fillRect(0, y - 1.5 * s, W, 3 * s);
    ctx.fillStyle = "rgba(60,40,20,0.2)";
    ctx.fillRect(0, y + 1.5 * s, W, 1.2 * s);
  }

  // ── labels: oceans
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  for (const o of OCEANS) {
    atGeo(ctx, W, o.lat, o.lon, () => {
      ctx.fillStyle = "rgba(38,62,66,0.82)";
      ctx.font = `${Math.round(74 * o.size * s)}px ${SERIF_ZH}`;
      drawSpaced(ctx, o.zh, 0, 0, 26 * o.size * s);
      ctx.font = `italic ${Math.round(30 * o.size * s)}px ${SERIF_EN}`;
      drawSpaced(ctx, o.en, 0, 70 * o.size * s, 9 * o.size * s);
    });
  }
  // circle labels
  for (const [la, zh, en] of circles) {
    for (const lon of [-160, -25, 70, 160]) {
      atGeo(ctx, W, la, lon, () => {
        ctx.fillStyle = "#7a2416";
        ctx.font = `${Math.round(24 * s)}px ${SERIF_ZH}`;
        drawSpaced(ctx, zh, 0, -22 * s, 6 * s);
        ctx.font = `italic ${Math.round(17 * s)}px ${SERIF_EN}`;
        drawSpaced(ctx, en, 0, 22 * s, 4 * s);
      });
    }
  }
  for (const lon of [-120, 40, 150]) {
    atGeo(ctx, W, 0, lon, () => {
      ctx.fillStyle = "#2a1b10";
      ctx.font = `${Math.round(24 * s)}px ${SERIF_ZH}`;
      drawSpaced(ctx, "赤 道", 0, -26 * s, 8 * s);
      ctx.font = `italic ${Math.round(18 * s)}px ${SERIF_EN}`;
      drawSpaced(ctx, "EQUATOR", 0, 26 * s, 6 * s);
    });
  }
  atGeo(ctx, W, 14, -100, () => {
    ctx.fillStyle = "#7a2416";
    ctx.font = `italic ${Math.round(20 * s)}px ${SERIF_EN}`;
    ctx.rotate(-0.12);
    drawSpaced(ctx, "黄道 · ECLIPTIC", 0, 0, 4 * s);
  });

  // degree numerals along equator & prime meridian
  ctx.fillStyle = "#2a1b10";
  ctx.font = `${Math.round(18 * s)}px ${SERIF_EN}`;
  for (let lon = -165; lon <= 180; lon += 15) {
    const [x, y] = xy(W, 0, lon);
    ctx.fillText(`${Math.abs(lon)}`, x + 16 * s, y + 20 * s);
  }
  for (let lat = -75; lat <= 75; lat += 15) {
    if (lat === 0) continue;
    atGeo(ctx, W, lat, 0, () => {
      ctx.fillText(`${Math.abs(lat)}`, 22 * s, -12 * s);
    });
  }

  // ── country names
  const placed: [number, number, number, number][] = [];
  const sorted = [...countries].sort((a, b) => b.areaKm2 - a.areaKm2);
  for (const k of sorted) {
    if (k.areaKm2 < 95000 || k.iso === 10) continue;
    const [lon, lat] = k.centroid;
    const fs = Math.max(15, Math.min(118, Math.sqrt(k.areaKm2) * 0.027)) * s;
    const name = k.nameZh;
    const stretch = 1 / Math.max(0.2, Math.cos((lat * Math.PI) / 180));
    ctx.font = `${Math.round(fs)}px ${SERIF_ZH}`;
    const sp = fs * (k.areaKm2 > 2e6 ? 0.55 : 0.18);
    const tw = ([...name].reduce((a, ch) => a + ctx.measureText(ch).width, 0) + sp * (name.length - 1)) * stretch;
    const [x, y] = xy(W, lat, lon);
    const box: [number, number, number, number] = [x - tw / 2, y - fs * 0.7, x + tw / 2, y + fs * 0.7];
    if (placed.some((p) => !(box[2] < p[0] || box[0] > p[2] || box[3] < p[1] || box[1] > p[3]))) continue;
    placed.push(box);
    atGeo(ctx, W, lat, lon, () => {
      ctx.font = `${Math.round(fs)}px ${SERIF_ZH}`;
      ctx.lineWidth = fs * 0.16;
      ctx.strokeStyle = "rgba(250,240,215,0.55)";
      strokeSpaced(ctx, name, 0, 0, sp);
      ctx.fillStyle = "#3a2414";
      drawSpaced(ctx, name, 0, 0, sp);
    });
  }
  atGeo(ctx, W, -80, 20, () => {
    ctx.fillStyle = "#4b3a2a";
    ctx.font = `${Math.round(64 * s)}px ${SERIF_ZH}`;
    drawSpaced(ctx, "南 极 洲", 0, 0, 30 * s);
  });

  // ── cities
  for (const ct of CITIES) {
    atGeo(ctx, W, ct.lat, ct.lon, () => {
      ctx.fillStyle = "#8a2b1c";
      ctx.strokeStyle = "#2a1b10";
      ctx.lineWidth = 2 * s;
      ctx.beginPath();
      ctx.arc(0, 0, (ct.capital ? 8 : 6) * s, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      if (ct.capital) {
        ctx.beginPath();
        ctx.arc(0, 0, 13 * s, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.fillStyle = "#24160c";
      ctx.font = `${Math.round(21 * s)}px ${SERIF_ZH}`;
      ctx.textAlign = "left";
      ctx.lineWidth = 4 * s;
      ctx.strokeStyle = "rgba(250,240,215,0.6)";
      ctx.strokeText(ct.zh, 17 * s, 0);
      ctx.fillText(ct.zh, 17 * s, 0);
      ctx.textAlign = "center";
    });
  }

  // ── compass rose (South Pacific)
  atGeo(ctx, W, -46, -150, () => {
    const R = 150 * s;
    ctx.strokeStyle = "#3a2414";
    ctx.lineWidth = 2.4 * s;
    for (const rr of [R * 1.08, R * 1.0, R * 0.42]) {
      ctx.beginPath();
      ctx.arc(0, 0, rr, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 64; i++) {
      const a = (i / 64) * Math.PI * 2;
      const l = i % 4 === 0 ? 0.88 : 0.94;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * R * l, Math.sin(a) * R * l);
      ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      ctx.stroke();
    }
    const star = (n: number, r1: number, r2: number, rot: number, c1: string, c2: string) => {
      for (let i = 0; i < n; i++) {
        const a = rot + (i / n) * Math.PI * 2;
        const al = a - Math.PI / n;
        const ar = a + Math.PI / n;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(al) * r2, Math.sin(al) * r2);
        ctx.closePath();
        ctx.fillStyle = c1;
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
        ctx.lineTo(Math.cos(ar) * r2, Math.sin(ar) * r2);
        ctx.closePath();
        ctx.fillStyle = c2;
        ctx.fill();
      }
    };
    star(16, R * 0.62, R * 0.12, Math.PI / 16 - Math.PI / 2, "#c9a46a", "#7a5530");
    star(8, R * 0.78, R * 0.16, Math.PI / 8 - Math.PI / 2, "#e8d3a6", "#8a2b1c");
    star(4, R * 0.98, R * 0.2, -Math.PI / 2, "#f3e7c8", "#2a1b10");
    ctx.fillStyle = "#2a1b10";
    ctx.beginPath();
    ctx.arc(0, 0, 8 * s, 0, Math.PI * 2);
    ctx.fill();
    ctx.font = `${Math.round(40 * s)}px ${SERIF_ZH}`;
    ctx.fillText("北", 0, -R * 1.28);
    ctx.fillText("南", 0, R * 1.28);
    ctx.fillText("东", R * 1.28, 0);
    ctx.fillText("西", -R * 1.28, 0);
  });

  // ── cartouche
  atGeo(ctx, W, -27, -104, () => {
    const w = 560 * s;
    const h = 300 * s;
    ctx.fillStyle = "rgba(244,232,202,0.92)";
    ctx.strokeStyle = "#3a2414";
    ctx.lineWidth = 5 * s;
    const rr = 26 * s;
    const rect = (x0: number, y0: number, x1: number, y1: number, r: number) => {
      ctx.beginPath();
      ctx.moveTo(x0 + r, y0);
      ctx.arcTo(x1, y0, x1, y1, r);
      ctx.arcTo(x1, y1, x0, y1, r);
      ctx.arcTo(x0, y1, x0, y0, r);
      ctx.arcTo(x0, y0, x1, y0, r);
      ctx.closePath();
    };
    rect(-w / 2, -h / 2, w / 2, h / 2, rr);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 1.6 * s;
    rect(-w / 2 + 14 * s, -h / 2 + 14 * s, w / 2 - 14 * s, h / 2 - 14 * s, rr * 0.6);
    ctx.stroke();
    // corner flourishes
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      ctx.beginPath();
      ctx.arc((sx * w) / 2, (sy * h) / 2, 22 * s, 0, Math.PI * 2);
      ctx.fillStyle = "#8a2b1c";
      ctx.fill();
      ctx.stroke();
    }
    ctx.fillStyle = "#2a1b10";
    ctx.font = `${Math.round(86 * s)}px ${SERIF_ZH}`;
    drawSpaced(ctx, "寰宇全图", 0, -62 * s, 26 * s);
    ctx.font = `italic ${Math.round(30 * s)}px ${SERIF_EN}`;
    drawSpaced(ctx, "GLOBUS TERRESTRIS", 0, 8 * s, 10 * s);
    ctx.strokeStyle = "#8a2b1c";
    ctx.lineWidth = 2 * s;
    ctx.beginPath();
    ctx.moveTo(-180 * s, 38 * s);
    ctx.lineTo(180 * s, 38 * s);
    ctx.stroke();
    ctx.font = `${Math.round(21 * s)}px ${SERIF_ZH}`;
    drawSpaced(ctx, "据 Natural Earth 1:50m 疆界 · NASA 地形数据精绘", 0, 70 * s, 2 * s);
    ctx.font = `italic ${Math.round(22 * s)}px ${SERIF_EN}`;
    drawSpaced(ctx, "Anno MMXXVI", 0, 108 * s, 6 * s);
  });

  // ── aged paper: grain, mottling, foxing stains and varnish
  const grain = noiseTile(512, 7, 0.6);
  const mottle = noiseTile(256, 11, 6);
  ctx.save();
  ctx.globalCompositeOperation = "multiply";
  ctx.globalAlpha = 0.22;
  ctx.fillStyle = ctx.createPattern(grain, "repeat")!;
  ctx.fillRect(0, 0, W, H);
  ctx.globalAlpha = 0.28;
  ctx.drawImage(mottle, 0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = rnd() * W;
    const y = H * (0.1 + rnd() * 0.8);
    const r = (30 + rnd() * 260) * s;
    const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r);
    const a = 0.05 + rnd() * 0.12;
    g.addColorStop(0, `rgba(160,110,50,${a * 0.4})`);
    g.addColorStop(0.85, `rgba(150,95,40,${a})`);
    g.addColorStop(1, "rgba(150,95,40,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  // varnish yellowing, stronger toward the poles (handled most)
  const vg = ctx.createLinearGradient(0, 0, 0, H);
  vg.addColorStop(0, "rgba(196,150,80,0.55)");
  vg.addColorStop(0.22, "rgba(214,178,110,0.28)");
  vg.addColorStop(0.5, "rgba(222,192,128,0.22)");
  vg.addColorStop(0.78, "rgba(214,178,110,0.28)");
  vg.addColorStop(1, "rgba(196,150,80,0.55)");
  ctx.globalAlpha = 1;
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();

  return c;
}
