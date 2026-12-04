import {
  EXTRAS_CROP,
  MAN_CROP,
  OBJECT_PORTAL,
  WHALE_CROP,
  type ExtraKey,
  type LandscapeKey,
  type LoadedImages,
} from "./assets";
import { BAR_SEC, LOOP_SEC, STAGES, stageAt, type Stage } from "./stages";

export interface LayerToggles {
  background: boolean;
  parallax: boolean;
  portal: boolean;
  extras: boolean;
  characters: boolean;
  grain: boolean;
  vignette: boolean;
  flicker: boolean;
}

export const DEFAULT_TOGGLES: LayerToggles = {
  background: true,
  parallax: true,
  portal: true,
  extras: true,
  characters: true,
  grain: true,
  vignette: true,
  flicker: true,
};

const READY_WIDTH_FRACTION = 0.5; // object display width at "ready" pose, as a fraction of canvas width
const Z_FAR = 0.45;
const Z_MID = 0.8;
const Z_NEAR = 1.22;

function easeOutCubic(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return 1 - Math.pow(1 - p, 3);
}
function easeInOutSine(t: number) {
  const p = Math.min(1, Math.max(0, t));
  return -(Math.cos(Math.PI * p) - 1) / 2;
}
function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}
function hash(n: number) {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}
// trapezoid envelope: 0 at t=0 and t=1, 1 in the middle, smooth ramps
function trapezoid(t: number, rampIn: number, rampOut: number) {
  if (t < rampIn) return easeInOutSine(t / rampIn);
  if (t > 1 - rampOut) return easeInOutSine((1 - t) / rampOut);
  return 1;
}

type ParallaxSet = { far: HTMLCanvasElement; mid: HTMLCanvasElement; near: HTMLCanvasElement };

export class ZoomRenderer {
  private ctx: CanvasRenderingContext2D;
  private parallaxCache = new Map<LandscapeKey, ParallaxSet>();
  private noiseFrames: HTMLCanvasElement[] = [];
  private vignetteCache: { w: number; h: number; canvas: HTMLCanvasElement } | null = null;

  constructor(
    private canvas: HTMLCanvasElement,
    private images: LoadedImages
  ) {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("2D canvas context unavailable");
    this.ctx = ctx;
    this.buildNoiseFrames();
  }

  private buildNoiseFrames(count = 10, size = 220) {
    for (let f = 0; f < count; f++) {
      const c = document.createElement("canvas");
      c.width = size;
      c.height = size;
      const cx = c.getContext("2d")!;
      const imgData = cx.createImageData(size, size);
      // deterministic pseudo-random grain seeded per frame, so the loop is repeatable
      for (let i = 0; i < imgData.data.length; i += 4) {
        const v = Math.floor(hash(i * 0.5 + f * 991.17) * 255);
        imgData.data[i] = v;
        imgData.data[i + 1] = v;
        imgData.data[i + 2] = v;
        imgData.data[i + 3] = 255;
      }
      cx.putImageData(imgData, 0, 0);
      this.noiseFrames.push(c);
    }
  }

  private getParallax(key: LandscapeKey): ParallaxSet {
    const cached = this.parallaxCache.get(key);
    if (cached) return cached;
    const img = this.images.landscapes[key];
    const iw = img.naturalWidth;
    const ih = img.naturalHeight;

    const makeLayer = (stops: [number, string][]) => {
      const c = document.createElement("canvas");
      c.width = iw;
      c.height = ih;
      const cx = c.getContext("2d")!;
      cx.drawImage(img, 0, 0, iw, ih);
      cx.globalCompositeOperation = "destination-in";
      const grad = cx.createLinearGradient(0, 0, 0, ih);
      stops.forEach(([p, color]) => grad.addColorStop(p, color));
      cx.fillStyle = grad;
      cx.fillRect(0, 0, iw, ih);
      cx.globalCompositeOperation = "source-over";
      return c;
    };

    const far = makeLayer([
      [0, "rgba(0,0,0,1)"],
      [0.55, "rgba(0,0,0,1)"],
      [0.78, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    const mid = makeLayer([
      [0, "rgba(0,0,0,0)"],
      [0.15, "rgba(0,0,0,0)"],
      [0.38, "rgba(0,0,0,1)"],
      [0.62, "rgba(0,0,0,1)"],
      [0.85, "rgba(0,0,0,0)"],
      [1, "rgba(0,0,0,0)"],
    ]);
    const near = makeLayer([
      [0, "rgba(0,0,0,0)"],
      [0.42, "rgba(0,0,0,0)"],
      [0.62, "rgba(0,0,0,1)"],
      [1, "rgba(0,0,0,1)"],
    ]);
    const set = { far, mid, near };
    this.parallaxCache.set(key, set);
    return set;
  }

  private drawCover(layer: HTMLCanvasElement | HTMLImageElement, zBoost: number, kb: number, W: number, H: number) {
    const iw = "naturalWidth" in layer ? layer.naturalWidth : layer.width;
    const ih = "naturalHeight" in layer ? layer.naturalHeight : layer.height;
    const baseCover = Math.max(W / iw, H / ih);
    const scale = baseCover * Math.pow(kb, zBoost);
    const dw = iw * scale;
    const dh = ih * scale;
    const ctx = this.ctx;
    ctx.drawImage(layer, W / 2 - dw / 2, H / 2 - dh / 2, dw, dh);
  }

  private drawSticker(
    img: HTMLImageElement,
    sx: number,
    sy: number,
    sw: number,
    sh: number,
    x: number,
    y: number,
    displayW: number,
    rotationDeg: number,
    alpha: number,
    shadow = true
  ) {
    const ctx = this.ctx;
    const aspect = sh / sw;
    const displayH = displayW * aspect;
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.translate(x, y);
    ctx.rotate((rotationDeg * Math.PI) / 180);
    if (shadow) {
      ctx.shadowColor = "rgba(20,16,10,0.45)";
      ctx.shadowBlur = displayW * 0.06;
      ctx.shadowOffsetX = displayW * 0.015;
      ctx.shadowOffsetY = displayW * 0.025;
    }
    ctx.drawImage(img, sx, sy, sw, sh, -displayW / 2, -displayH / 2, displayW, displayH);
    ctx.restore();
  }

  // Object transform: shared "fixed point" logic for the world-entrance and
  // the portal zoom, so the handoff between stages is perfectly continuous.
  private objectTransform(stage: Stage, localT: number, W: number, H: number) {
    const portal = OBJECT_PORTAL[stage.object];
    const img = this.images.objects[stage.object];
    const readyDisplayW = READY_WIDTH_FRACTION * W;
    const readyScale = readyDisplayW / img.naturalWidth;
    const seed = stage.object.length * 13 + 7;

    if (stage.kind === "world") {
      const entryT = easeOutCubic(Math.min(1, localT / 0.7));
      const cornerSign = seed % 2 === 0 ? 1 : -1;
      const startX = W / 2 + cornerSign * W * 0.62;
      const startY = H / 2 - H * 0.32;
      const startScale = readyScale * 0.42;
      const startRot = cornerSign * -22;

      const x = lerp(startX, W / 2, entryT);
      const y = lerp(startY, H / 2, entryT);
      const scale = lerp(startScale, readyScale, entryT);
      const rot = lerp(startRot, 0, entryT);

      const env = trapezoid(localT, 0.32, 0.12);
      const swingAmp = portal.idle === "swing" ? 9 : 2.5;
      const cycles = portal.idle === "swing" ? 1.6 : 1.1;
      const swing = env * swingAmp * Math.sin(localT * Math.PI * 2 * cycles + seed);
      const bob = env * (portal.idle === "bob" ? readyScale * img.naturalWidth * 0.012 : 0) * Math.sin(localT * Math.PI * 2 * cycles * 1.3);

      return { x, y: y + bob, scale, rotationDeg: rot + swing, alpha: Math.min(1, entryT * 1.3 + 0.1), zoomFactor: 1, portal, img, readyScale };
    } else {
      const diag = Math.sqrt(W * W + H * H);
      const baseGlassRadiusPx = portal.r * readyScale * img.naturalWidth;
      const target = (diag / 2) * 1.08;
      const zoomEnd = Math.max(1.05, target / baseGlassRadiusPx);
      // t is linear in time, scale is exponential in t => constant perceived zoom speed
      const zoomFactor = Math.pow(zoomEnd, localT);
      // starts at exactly 0 (matching the world stage's settled rotation) and decays away
      const residualSwing = (1 - localT) * (portal.idle === "swing" ? 2.2 : 0.6) * Math.sin(localT * Math.PI * 2 * 2);
      return {
        x: W / 2,
        y: H / 2,
        scale: readyScale * zoomFactor,
        rotationDeg: residualSwing,
        alpha: 1,
        zoomFactor,
        portal,
        img,
        readyScale,
      };
    }
  }

  private getVignette(W: number, H: number) {
    if (this.vignetteCache && this.vignetteCache.w === W && this.vignetteCache.h === H) {
      return this.vignetteCache.canvas;
    }
    const c = document.createElement("canvas");
    c.width = W;
    c.height = H;
    const cx = c.getContext("2d")!;
    const grad = cx.createRadialGradient(W / 2, H / 2, Math.min(W, H) * 0.25, W / 2, H / 2, Math.max(W, H) * 0.72);
    grad.addColorStop(0, "rgba(10,8,4,0)");
    grad.addColorStop(0.6, "rgba(10,8,4,0.05)");
    grad.addColorStop(1, "rgba(5,3,1,0.72)");
    cx.fillStyle = grad;
    cx.fillRect(0, 0, W, H);
    this.vignetteCache = { w: W, h: H, canvas: c };
    return c;
  }

  draw(timeSec: number, toggles: LayerToggles = DEFAULT_TOGGLES) {
    const { canvas, ctx } = this;
    const W = canvas.width;
    const H = canvas.height;
    const { stage, localT } = stageAt(timeSec);
    const pairT = stage.kind === "world" ? localT * 0.5 : 0.5 + localT * 0.5;
    const kb = 1 + 0.1 * easeInOutSine(pairT);

    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = "#050302";
    ctx.fillRect(0, 0, W, H);

    // ---- 1. background landscape, fake 3-band depth parallax --------------
    if (toggles.background) {
      if (toggles.parallax) {
        const layers = this.getParallax(stage.landscape);
        this.drawCover(layers.far, Z_FAR, kb, W, H);
        this.drawCover(layers.mid, Z_MID, kb, W, H);
        this.drawCover(layers.near, Z_NEAR, kb, W, H);
      } else {
        this.drawCover(this.images.landscapes[stage.landscape], 1, kb, W, H);
      }
    }

    // ---- 2. characters: walking man / swimming whale -----------------------
    if (toggles.characters && (stage.man || stage.whale)) {
      const sheet = this.images.manWhaleSheet;
      const sw = sheet.naturalWidth;
      const sh = sheet.naturalHeight;
      const stepped = Math.floor(timeSec * 15) / 15; // 15fps "on twos" cutout motion

      if (stage.man) {
        const mx0 = MAN_CROP.x0 * sw;
        const mx1 = MAN_CROP.x1 * sw;
        const mw = mx1 - mx0;
        const px = lerp(-0.14 * W, 0.6 * W, pairT);
        const py = H * 0.76;
        const bob = Math.sin(stepped * Math.PI * 2 * 1.8) * H * 0.006;
        const fade = pairT < 0.05 ? pairT / 0.05 : pairT > 0.92 ? (1 - pairT) / 0.08 : 1;
        this.drawSticker(sheet, mx0, 0, mw, sh, px, py + bob, W * 0.11, 0, Math.min(1, Math.max(0, fade)));
      }
      if (stage.whale) {
        const wx0 = WHALE_CROP.x0 * sw;
        const wx1 = WHALE_CROP.x1 * sw;
        const ww = wx1 - wx0;
        const px = lerp(-0.22 * W, 1.18 * W, pairT);
        const py = H * 0.22 + Math.sin(stepped * Math.PI * 2 * 0.7) * H * 0.05;
        const rot = Math.sin(stepped * Math.PI * 2 * 0.7) * 6;
        const fade = pairT < 0.04 ? pairT / 0.04 : pairT > 0.95 ? (1 - pairT) / 0.05 : 1;
        this.drawSticker(sheet, wx0, 0, ww, sh, px, py, W * 0.26, rot, Math.min(1, Math.max(0, fade)) * 0.92);
      }
    }

    // ---- 3. floating extras (hat, phone, umbrella, gramophone, key) -------
    if (toggles.extras && stage.extra) {
      this.drawExtra(stage.extra, stage.index, pairT, W, H);
    }

    // ---- 4. the vintage object + its portal reveal into the next world ----
    if (toggles.portal) {
      const t = this.objectTransform(stage, localT, W, H);
      let portalRadius = 0;

      if (stage.kind === "portal") {
        // reveal circle grows exactly as the object's glass scales, both
        // anchored at the same fixed screen point => seamless "fly through".
        portalRadius = Math.max(1, t.portal.r * t.scale * t.img.naturalWidth);
        const fadeIn = Math.min(1, localT / 0.08);

        ctx.save();
        ctx.beginPath();
        ctx.arc(t.x, t.y, portalRadius, 0, Math.PI * 2);
        ctx.clip();
        ctx.globalAlpha = fadeIn;
        const nextKb = 1 + 0.1 * easeInOutSine(0);
        if (toggles.parallax) {
          const layers = this.getParallax(stage.nextLandscape);
          this.drawCover(layers.far, Z_FAR, nextKb, W, H);
          this.drawCover(layers.mid, Z_MID, nextKb, W, H);
          this.drawCover(layers.near, Z_NEAR, nextKb, W, H);
        } else {
          this.drawCover(this.images.landscapes[stage.nextLandscape], 1, nextKb, W, H);
        }
        ctx.restore();
      }

      // Draw the object artwork. During the portal stage it is clipped to the
      // area OUTSIDE the growing reveal circle (even-odd rule) so the huge
      // zoomed-in object texture never paints back over the next world --
      // the object visually "dissolves" into the portal as the circle grows,
      // and by the time the circle covers the frame, only the next world remains.
      const naturalAspect = t.img.naturalHeight / t.img.naturalWidth;
      const displayW = t.img.naturalWidth * t.scale;
      const displayH = displayW * naturalAspect;
      ctx.save();
      if (stage.kind === "portal") {
        ctx.beginPath();
        ctx.rect(0, 0, W, H);
        ctx.moveTo(t.x + portalRadius, t.y);
        ctx.arc(t.x, t.y, portalRadius, 0, Math.PI * 2, true);
        ctx.closePath();
        ctx.clip("evenodd");
      }
      ctx.globalAlpha = t.alpha;
      ctx.translate(t.x, t.y);
      ctx.rotate((t.rotationDeg * Math.PI) / 180);
      ctx.shadowColor = "rgba(10,8,4,0.5)";
      ctx.shadowBlur = Math.max(4, displayW * 0.05);
      ctx.shadowOffsetX = displayW * 0.015;
      ctx.shadowOffsetY = displayW * 0.03;
      ctx.drawImage(t.img, -displayW / 2, -displayH / 2, displayW, displayH);
      ctx.restore();

      if (stage.kind === "portal") {
        // soft inner rim light to sell the "glass" edge, drawn last so it
        // stays crisp against both the portal and the receding object frame
        ctx.save();
        ctx.beginPath();
        ctx.arc(t.x, t.y, portalRadius, 0, Math.PI * 2);
        ctx.lineWidth = Math.max(2, portalRadius * 0.045);
        ctx.strokeStyle = "rgba(255,248,230,0.35)";
        ctx.shadowColor = "rgba(255,245,220,0.6)";
        ctx.shadowBlur = portalRadius * 0.08;
        ctx.stroke();
        ctx.restore();
      }
    }

    // ---- 5. vignette --------------------------------------------------------
    if (toggles.vignette) {
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.drawImage(this.getVignette(W, H), 0, 0);
      ctx.restore();
    }

    // ---- 6. film grain (stepped, precomputed tiles, tiled across frame) ---
    if (toggles.grain) {
      const frame = this.noiseFrames[Math.floor(timeSec * 12) % this.noiseFrames.length];
      ctx.save();
      ctx.globalAlpha = 0.07;
      ctx.globalCompositeOperation = "overlay";
      const pattern = ctx.createPattern(frame, "repeat");
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, W, H);
      }
      ctx.restore();
    }

    // ---- 7. light flicker (periodic within the 20s loop => seamless) ------
    if (toggles.flicker) {
      const phase = (timeSec % LOOP_SEC) / LOOP_SEC;
      const flicker =
        0.028 * Math.sin(phase * Math.PI * 2 * 7) +
        0.016 * Math.sin(phase * Math.PI * 2 * 13 + 1.1) +
        0.012 * Math.sin(phase * Math.PI * 2 * 29 + 2.4);
      if (flicker > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.12, flicker);
        ctx.globalCompositeOperation = "overlay";
        ctx.fillStyle = "#fff6e4";
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      // a gentle warm sepia grade, baked in as a constant multiply tint
      ctx.save();
      ctx.globalCompositeOperation = "multiply";
      ctx.globalAlpha = 0.9;
      ctx.fillStyle = "rgba(255,244,222,1)";
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    }

    // film edge letterbox grain border for an authentic projector feel
    ctx.save();
    ctx.strokeStyle = "rgba(0,0,0,0.5)";
    ctx.lineWidth = Math.max(2, W * 0.004);
    ctx.strokeRect(ctx.lineWidth / 2, ctx.lineWidth / 2, W - ctx.lineWidth, H - ctx.lineWidth);
    ctx.restore();
  }

  private drawExtra(key: ExtraKey, stageIndex: number, pairT: number, W: number, H: number) {
    const sheet = this.images.extrasSheet;
    const sw = sheet.naturalWidth;
    const sh = sheet.naturalHeight;
    const crop = EXTRAS_CROP[key];
    const cx0 = crop.x0 * sw;
    const cx1 = crop.x1 * sw;
    const cw = cx1 - cx0;
    const seed = stageIndex * 31 + key.length * 17;
    const fromLeft = hash(seed) > 0.5;
    const startX = fromLeft ? -0.12 * W : 1.12 * W;
    const endX = fromLeft ? 1.12 * W : -0.12 * W;
    const baseY = H * (0.18 + 0.55 * hash(seed + 3));
    const amp = H * 0.05;
    const x = lerp(startX, endX, pairT);
    const y = baseY + Math.sin(pairT * Math.PI * (1.4 + hash(seed + 5))) * amp;
    const rot = Math.sin(pairT * Math.PI * 2 + seed) * 14;
    const fade = pairT < 0.08 ? pairT / 0.08 : pairT > 0.9 ? (1 - pairT) / 0.1 : 1;
    const displayW = W * (0.07 + 0.02 * hash(seed + 9));
    this.drawSticker(sheet, cx0, 0, cw, sh, x, y, displayW, rot, Math.min(1, Math.max(0, fade)) * 0.9);
  }
}

export { STAGES, stageAt, BAR_SEC, LOOP_SEC };
