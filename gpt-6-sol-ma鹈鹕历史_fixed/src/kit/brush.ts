import p5 from 'p5';
import * as brush from 'p5.brush';
import { dryStroke } from './draw';

let texture: HTMLCanvasElement | null = null;
let initialization: Promise<void> | null = null;

export function inkTexture() { return texture; }

function fallback() {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    for (let i = 0; i < 94; i++) {
      const x = (i * 97) % 512;
      const y = (i * 137) % 512;
      dryStroke(ctx, [x - 45, y + 13, x, y, x + 67, y + 9], '#424440', i % 4 === 0 ? 5 : 2, 91 + i, 0.23);
    }
  }
  texture = canvas;
}

export function initializeInkBrush(): Promise<void> {
  if (initialization) return initialization;
  initialization = new Promise<void>((resolve) => {
    if (typeof document === 'undefined') { resolve(); return; }
    const holder = document.createElement('div');
    holder.style.cssText = 'position:fixed;left:-2000px;top:-2000px;width:512px;height:512px;pointer-events:none;';
    document.body.appendChild(holder);
    let finished = false;
    let instance: p5 | null = null;
    const finish = (source?: HTMLCanvasElement) => {
      if (finished) return;
      finished = true;
      if (source) {
        const stable = document.createElement('canvas');
        stable.width = 512; stable.height = 512;
        try { stable.getContext('2d')?.drawImage(source, 0, 0); texture = stable; }
        catch { fallback(); }
      } else fallback();
      requestAnimationFrame(() => { instance?.remove(); holder.remove(); });
      resolve();
    };
    const timeout = window.setTimeout(() => finish(), 2800);
    try {
      instance = new p5((p) => {
        brush.instance(p);
        p.setup = () => {
          p.pixelDensity(1);
          p.createCanvas(512, 512, p.WEBGL);
          p.noLoop();
        };
        p.draw = () => {
          try {
            p.clear();
            p.randomSeed(162);
            brush.scaleBrushes(2.2);
            brush.set('HB', '#303934', 1.4);
            for (let i = 0; i < 72; i++) {
              const x = ((i * 97) % 512) - 256;
              const y = ((i * 131) % 512) - 256;
              brush.line(x - 24, y + 6, x + 55, y - 8);
            }
            // p5.brush flushes at the end of draw; copy in the next animation frame.
            requestAnimationFrame(() => {
              window.clearTimeout(timeout);
              finish(holder.querySelector('canvas') ?? undefined);
            });
          } catch {
            window.clearTimeout(timeout);
            finish();
          }
        };
      }, holder);
    } catch {
      window.clearTimeout(timeout);
      finish();
    }
  });
  return initialization;
}