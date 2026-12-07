// Offline relative-path image asset loader for Canvas 2D MV engine

export interface MVImageAssets {
  heroBright: HTMLImageElement | null;
  overdrivePrism: HTMLImageElement | null;
  verse2Candy: HTMLImageElement | null;
  bridgeDark: HTMLImageElement | null;
  finaleSky: HTMLImageElement | null;
  judgeDance: HTMLImageElement | null;
  perfectRing: HTMLImageElement | null;
  thousandNotes: HTMLImageElement | null;
  powerOff: HTMLImageElement | null;
  retryPixel: HTMLImageElement | null;
  loadedCount: number;
  totalCount: number;
}

const IMAGE_PATHS: Record<
  Exclude<keyof MVImageAssets, 'loadedCount' | 'totalCount'>,
  string
> = {
  heroBright: './images/hero-vocalist-bright.jpg',
  overdrivePrism: './images/overdrive-prism.jpg',
  verse2Candy: './images/verse2-pixel-candy.jpg',
  bridgeDark: './images/bridge-fingertip-dark.jpg',
  finaleSky: './images/finale-sky-prism.jpg',
  judgeDance: './images/judge-dance.jpg',
  perfectRing: './images/perfect-ring.jpg',
  thousandNotes: './images/thousand-notes.jpg',
  powerOff: './images/power-off.jpg',
  retryPixel: './images/retry-pixel.jpg',
};

export function loadMVImages(onProgress?: (assets: MVImageAssets) => void): Promise<MVImageAssets> {
  const keys = Object.keys(IMAGE_PATHS) as Array<keyof typeof IMAGE_PATHS>;
  const assets: MVImageAssets = {
    heroBright: null,
    overdrivePrism: null,
    verse2Candy: null,
    bridgeDark: null,
    finaleSky: null,
    judgeDance: null,
    perfectRing: null,
    thousandNotes: null,
    powerOff: null,
    retryPixel: null,
    loadedCount: 0,
    totalCount: keys.length,
  };

  return new Promise((resolve) => {
    let settled = 0;
    const doneOne = () => {
      settled++;
      assets.loadedCount = settled;
      onProgress?.({ ...assets });
      if (settled >= keys.length) resolve(assets);
    };

    for (const key of keys) {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        assets[key] = img;
        doneOne();
      };
      img.onerror = () => {
        doneOne();
      };
      img.src = IMAGE_PATHS[key];
    }
  });
}

// Helper: draw image covering destination rect with focal point & zoom
export function drawCoverImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement | null,
  w: number,
  h: number,
  zoom = 1,
  panX = 0,
  panY = 0,
  alpha = 1
): void {
  if (!img || !img.complete || img.naturalWidth === 0 || alpha <= 0.002) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const canvasRatio = w / h;
  let drawW = w;
  let drawH = h;
  if (canvasRatio > imgRatio) {
    drawW = w * zoom;
    drawH = (w / imgRatio) * zoom;
  } else {
    drawH = h * zoom;
    drawW = h * imgRatio * zoom;
  }
  const dx = (w - drawW) * 0.5 + panX * w;
  const dy = (h - drawH) * 0.5 + panY * h;
  ctx.drawImage(img, dx, dy, drawW, drawH);
  ctx.restore();
}
