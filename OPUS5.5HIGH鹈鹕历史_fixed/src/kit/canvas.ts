// 画布与缓存工具
export type Ctx = CanvasRenderingContext2D;

export function makeCanvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w));
  c.height = Math.max(1, Math.round(h));
  return c;
}

const store = new Map<string, unknown>();
export function memo<T>(key: string, fn: () => T): T {
  if (store.has(key)) return store.get(key) as T;
  const v = fn();
  store.set(key, v);
  return v;
}

export function ctx2d(c: HTMLCanvasElement) {
  return c.getContext('2d') as Ctx;
}

// 逐像素生成纹理
export function pixelTex(key: string, w: number, h: number, f: (x: number, y: number) => [number, number, number, number?]) {
  return memo(key, () => {
    const c = makeCanvas(w, h);
    const g = ctx2d(c);
    const img = g.createImageData(w, h);
    const d = img.data;
    let i = 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const p = f(x, y);
        d[i] = p[0];
        d[i + 1] = p[1];
        d[i + 2] = p[2];
        d[i + 3] = p[3] === undefined ? 255 : p[3];
        i += 4;
      }
    }
    g.putImageData(img, 0, 0);
    return c;
  });
}

// 在 (x,y,w,h) 区域横向平铺纹理，scroll 为单位空间位移
export function tile(g: Ctx, tex: HTMLCanvasElement, x: number, y: number, w: number, h: number, scroll = 0, alpha = 1, op: GlobalCompositeOperation = 'source-over') {
  const sc = h / tex.height;
  const tw = tex.width * sc;
  let ox = -(((scroll % tw) + tw) % tw);
  g.save();
  g.globalAlpha = alpha;
  g.globalCompositeOperation = op;
  g.beginPath();
  g.rect(x, y, w, h);
  g.clip();
  for (; ox < w; ox += tw) g.drawImage(tex, x + ox, y, tw + 0.5, h);
  g.restore();
}

export function poly(g: Ctx, pts: [number, number][], close = true) {
  if (!pts.length) return;
  g.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]);
  if (close) g.closePath();
}

export function circle(g: Ctx, x: number, y: number, r: number) {
  g.moveTo(x + r, y);
  g.arc(x, y, Math.max(0.01, r), 0, Math.PI * 2);
}

export function rgba(hex: string, a: number) {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.split('').map((c) => c + c).join('') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}
