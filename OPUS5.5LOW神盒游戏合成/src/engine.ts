import { CONCEPTS, ERAS, combine, hash } from './data';

export interface Orb {
  uid: number; id: string; x: number; z: number; vx: number; vz: number;
  y: number; born: number; scale: number; drag: boolean; sel: boolean;
  merging?: { tx: number; tz: number; t0: number; partner: number; result: string; isNew: boolean };
  dead?: boolean; fail: number; phase: number; anchored?: boolean; ax?: number; az?: number;
  glow?: number;
}
interface P { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; max: number; hue: number; size: number; spark?: boolean }
interface Ring { x: number; z: number; t0: number; hue: number; dur: number; max: number; bad?: boolean }
interface Column { x: number; z: number; t0: number; hue: number; dur: number; h: number }
interface Trail { x: number; z: number; y: number; t0: number; hue: number }

export interface BoardEvents {
  onFuse: (a: string, b: string, r: string, x1: number, z1: number, x2: number, z2: number) => void;
  onFail: (a: string, b: string) => void;
  onInspect: (id: string) => void;
  onCount: (n: number) => void;
}

const ORB_R = 34, SPR = 256;

/** 安全创建径向渐变：半径非法时退化为 0，避免抛错中断整帧渲染 */
function rg(c: CanvasRenderingContext2D, x0: number, y0: number, r0: number, x1: number, y1: number, r1: number) {
  let a = isFinite(r0) ? Math.max(0, r0) : 0, b = isFinite(r1) ? Math.max(0, r1) : 0;
  if (b <= a) b = a + 0.5;
  return c.createRadialGradient(x0, y0, a, x1, y1, b);
}

export class Board {
  cv: HTMLCanvasElement; g: CanvasRenderingContext2D; dpr = 1; W = 0; H = 0;
  cam = { tx: 0, tz: 0, R: 1150, pitch: 0.92, tR: 1150, goal: null as null | { x: number; z: number } };
  orbs: Orb[] = []; parts: P[] = []; rings: Ring[] = []; dust: P[] = []; cols: Column[] = []; trails: Trail[] = [];
  imgs: HTMLImageElement[] = []; era = 0; prevEra = 0; eraT = 0;
  sprites = new Map<string, HTMLCanvasElement>();
  shadowSpr: HTMLCanvasElement; uid = 1; t = 0; last = 0; raf = 0;
  ev: BoardEvents; prefix = ''; roundHue = 0;
  pointers = new Map<number, { x: number; y: number }>();
  drag: null | { kind: 'orb' | 'pan' | 'pinch'; orb?: Orb; ox?: number; oz?: number; sx: number; sy: number; moved: boolean; gx?: number; gz?: number; ctx?: number; ctz?: number; d0?: number; R0?: number; t0: number } = null;
  lastTap = { uid: 0, t: 0 };
  longTimer = 0; flash = 0; flashHue = 0; implodeT = -1; implodeCb: (() => void) | null = null;
  hoverTarget: Orb | null = null; shake = 0;
  viewX = 0; tex?: HTMLImageElement; grain?: HTMLCanvasElement; grainPat?: CanvasPattern | null;
  glowCv: HTMLCanvasElement; glowCtx: CanvasRenderingContext2D; bloomOk = true;
  cubes: { x: number; y: number; z: number; s: number; rot: number; hue: number; v: number }[] = [];
  warp = 0; implodeReal = 0; fps = 60; frames = 0; fpsT = 0; quality: 'high' | 'mid' | 'low' = 'high'; web: { x1: number; z1: number; x2: number; z2: number; hue: number; t0: number }[] = []; beams: { a: Orb; b: Orb; t0: number; dur: number; ok: boolean }[] = [];

  constructor(cv: HTMLCanvasElement, ev: BoardEvents) {
    this.cv = cv; this.g = cv.getContext('2d')!; this.ev = ev;
    ERAS.forEach((e, i) => { const im = new Image(); im.src = e.img; im.onload = () => this.sprites.clear(); this.imgs[i] = im; });
    const tx = new Image(); tx.src = 'img/texture.jpg'; this.tex = tx; tx.onload = () => this.sprites.clear();
    this.glowCv = document.createElement('canvas');
    this.glowCtx = this.glowCv.getContext('2d')!;
    const hh = hash('cubes');
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * 6.283 + (hh % 100) / 400;
      const r = 420 + ((hh >> (i % 12)) % 900);
      this.cubes.push({ x: Math.cos(a) * r, y: 90 + ((hh >> (i % 7)) % 300), z: Math.sin(a) * r, s: 26 + ((hh >> (i % 5)) % 90), rot: (i * 0.7) % 6.28, hue: (i * 47) % 360, v: 0.1 + (i % 4) * 0.06 });
    }
    const gc = document.createElement('canvas'); gc.width = gc.height = 128;
    const gg = gc.getContext('2d')!, id = gg.createImageData(128, 128);
    for (let i = 0; i < id.data.length; i += 4) { const v = Math.random() * 255; id.data[i] = id.data[i + 1] = id.data[i + 2] = v; id.data[i + 3] = 255; }
    gg.putImageData(id, 0, 0); this.grain = gc;
    this.shadowSpr = document.createElement('canvas'); this.shadowSpr.width = this.shadowSpr.height = 128;
    const s = this.shadowSpr.getContext('2d')!, gr = rg(s, 64, 64, 0, 64, 64, 64);
    gr.addColorStop(0, 'rgba(0,0,0,0.75)'); gr.addColorStop(0.5, 'rgba(0,0,0,0.35)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    s.fillStyle = gr; s.fillRect(0, 0, 128, 128);
    for (let i = 0; i < 120; i++) this.dust.push(this.newDust(true));
    this.resize();
    this.bind();
    this.last = performance.now();
    const loop = () => {
      this.raf = requestAnimationFrame(loop);
      // 统一用 performance.now()，避免 rAF 时间戳与真实时钟不一致导致 dt 为负
      const now2 = performance.now();
      const raw = Math.max(0, (now2 - this.last) / 1000); this.last = now2;
      const dt = Math.min(0.07, raw); this.update(dt); this.draw();
      // 自适应画质：低帧率时逐步关闭泛光等重���效果
      this.frames++; this.fpsT += raw;
      if (this.fpsT >= 1) {
        this.fps = this.frames / this.fpsT; this.frames = 0; this.fpsT = 0;
        if (this.fps < 26 && this.quality !== 'low') { this.quality = 'low'; this.sprites.clear(); }
        else if (this.fps < 45 && this.quality === 'high') { this.quality = 'mid'; this.sprites.clear(); }
        else if (this.fps > 55 && this.quality === 'low') { this.quality = 'mid'; }
        else if (this.fps > 58 && this.quality === 'mid') { this.quality = 'high'; this.sprites.clear(); }
      }
    };
    this.raf = requestAnimationFrame(loop);
  }

  destroy() { cancelAnimationFrame(this.raf); this.unbind(); }

  resize = () => {
    const r = this.cv.getBoundingClientRect();
    this.dpr = Math.min(this.quality === 'low' ? 1 : 1.75, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    this.cv.width = Math.round(r.width * this.dpr); this.cv.height = Math.round(r.height * this.dpr);
    const gs = this.quality === 'high' ? 2 : 3;
    this.glowCv.width = Math.max(2, Math.round(r.width / gs)); this.glowCv.height = Math.max(2, Math.round(r.height / gs));
    if (Math.min(this.W, this.H) < 600) this.cam.tR = this.cam.R = 780;
  };

  // ---------- 投影 ----------
  basis() {
    const { tx, tz, R, pitch } = this.cam, sp = Math.sin(pitch), cp = Math.cos(pitch);
    return { cx: tx, cy: R * sp, cz: tz + R * cp, sp, cp, f: Math.min(this.W, this.H * 1.25) * 1.05 };
  }
  project(x: number, y: number, z: number, b = this.basis()) {
    const vx = x - b.cx, vy = y - b.cy, vz = z - b.cz;
    const yc = vy * b.cp - vz * b.sp; const zc = -vy * b.sp - vz * b.cp;
    const k = b.f / Math.max(1, zc);
    return { x: this.W / 2 + this.viewX + vx * k, y: this.H * 0.56 - yc * k, k, d: zc };
  }
  ground(sx: number, sy: number, b = this.basis(), h = 0) {
    const px = (sx - this.W / 2 - this.viewX) / b.f, py = -(sy - this.H * 0.56) / b.f;
    const dx = px, dy = -b.sp + py * b.cp, dz = -b.cp - py * b.sp;
    if (dy > -1e-4) return null;
    const t = (h - b.cy) / dy;
    return { x: b.cx + dx * t, z: b.cz + dz * t };
  }

  // ---------- 球体材质 ----------
  sprite(id: string) {
    const key = id + '#' + this.roundHue;
    let c = this.sprites.get(key); if (c) return c;
    const con = CONCEPTS[id]; c = document.createElement('canvas'); c.width = c.height = SPR;
    const g = c.getContext('2d')!, R = SPR / 2, h = hash(id), hue = (con.hue + this.roundHue) % 360;
    const era = con.era;
    g.save(); g.beginPath(); g.arc(R, R, R - 2, 0, Math.PI * 2); g.clip();

    // 1) 球体基底
    let gr = rg(g, R * 0.92, R * 0.88, R * 0.05, R, R, R);
    gr.addColorStop(0, `hsl(${hue},55%,26%)`); gr.addColorStop(0.45, `hsl(${hue},50%,11%)`); gr.addColorStop(1, `hsl(${hue},55%,4%)`);
    g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);

    // 2) 内部景象（按概念做色相与裁切差异化，避免看起来都一样）
    const im = this.imgs[era];
    if (im && im.complete && im.naturalWidth) {
      const sc = 0.26 + (h % 100) / 220, sw = im.naturalWidth * sc, sh = sw;
      const ox = (h % 997) / 997 * Math.max(1, im.naturalWidth - sw), oy = ((h >> 10) % 991) / 991 * Math.max(1, im.naturalHeight - sh);
      const rot = ((h >> 3) % 100) / 100 * Math.PI * 2;
      const shift = (h % 360) * 0.9;
      g.save();
      g.translate(R, R); g.rotate(rot); g.translate(-R, -R);
      try { g.filter = `hue-rotate(${shift}deg) saturate(${1 + (h % 40) / 60}) contrast(${1 + (h % 30) / 50})`; } catch { /* 忽略 */ }
      g.globalAlpha = 0.92;
      g.drawImage(im, ox, oy, sw, sh, -R * 0.22, -R * 0.22, SPR * 1.22, SPR * 1.22);
      g.filter = 'none';
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45;
      g.drawImage(im, ox + sw * 0.28, oy + sh * 0.28, sw * 0.44, sh * 0.44, R * 0.42, R * 0.42, R * 1.2, R * 1.2);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.restore();
    }

    // 3) 材质纹理
    if (this.tex && this.tex.complete && this.tex.naturalWidth) {
      g.globalCompositeOperation = era >= 3 ? 'hard-light' : 'soft-light';
      g.globalAlpha = era >= 4 ? 0.5 : 0.3;
      const off = (h % 300) / 300 * 200;
      g.drawImage(this.tex, off, off * 0.6, 300, 300, -R * 0.3, -R * 0.3, SPR * 1.3, SPR * 1.3);
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }

    // 4) 时代色调
    g.globalCompositeOperation = 'color'; g.globalAlpha = era === 5 ? 0.3 : 0.55;
    g.fillStyle = `hsl(${hue},78%,52%)`; g.fillRect(0, 0, SPR, SPR);
    g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';

    // 5) 内部核心
    gr = rg(g, R * 1.12, R * 1.18, 0, R * 1.0, R * 1.05, R * 0.95);
    gr.addColorStop(0, `hsla(${(hue + 20) % 360},100%,88%,${era >= 4 ? 0.85 : 0.5})`);
    gr.addColorStop(0.35, `hsla(${hue},100%,60%,0.18)`); gr.addColorStop(1, 'hsla(0,0%,0%,0)');
    g.globalCompositeOperation = 'screen'; g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);
    g.globalCompositeOperation = 'source-over';

    // 6) 体积暗角
    gr = rg(g, R * 0.8, R * 0.7, R * 0.2, R, R, R);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(0.68, 'rgba(0,0,0,0.22)'); gr.addColorStop(1, 'rgba(0,0,0,0.9)');
    g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);

    // 7) 印记字（浮雕）
    const glyph = id.replace(/[『』“”]/g, '').slice(0, 1);
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = `700 ${R * 0.92}px Shen, serif`;
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillText(glyph, R + 2, R * 1.05 + 3);
    g.globalCompositeOperation = 'overlay';
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillText(glyph, R, R * 1.05);
    g.globalCompositeOperation = 'source-over';

    // 8) 菲涅尔边缘光 + 底部反光
    g.globalCompositeOperation = 'screen';
    gr = rg(g, R, R, R * 0.84, R, R, R);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.75, `hsla(${hue},100%,82%,0.32)`); gr.addColorStop(1, `hsla(${(hue + 30) % 360},100%,92%,0.5)`);
    g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);
    gr = rg(g, R, R * 2.15, R * 0.55, R, R * 1.92, R * 1.3);
    gr.addColorStop(0, 'hsla(0,0%,0%,0)'); gr.addColorStop(0.72, 'hsla(0,0%,0%,0)'); gr.addColorStop(0.93, `hsla(${hue},100%,78%,0.5)`); gr.addColorStop(1, 'hsla(0,0%,0%,0)');
    g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);
    g.globalCompositeOperation = 'source-over';

    // 9) 高光 + 环境反射
    gr = rg(g, R * 0.6, R * 0.46, 0, R * 0.6, R * 0.46, R * 0.66);
    gr.addColorStop(0, 'rgba(255,255,255,0.8)'); gr.addColorStop(0.22, 'rgba(255,255,255,0.26)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.fillRect(0, 0, SPR, SPR);
    g.fillStyle = 'rgba(255,255,255,0.92)';
    g.beginPath(); g.ellipse(R * 0.58, R * 0.4, R * 0.14, R * 0.075, -0.6, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 0.16; g.fillStyle = '#fff';
    g.beginPath(); g.ellipse(R * 1.38, R * 0.5, R * 0.13, R * 0.045, 0.7, 0, Math.PI * 2); g.fill();
    g.globalAlpha = 1;

    // 10) 金属环带
    if (era >= 3) {
      g.save(); g.translate(R, R); g.rotate(-0.45 + (h % 100) / 260);
      const bw = R * (era >= 5 ? 1.9 : 1.5), bh = R * 0.2;
      const mg = g.createLinearGradient(0, -bh / 2, 0, bh / 2);
      mg.addColorStop(0, 'rgba(255,255,255,0.05)'); mg.addColorStop(0.35, `hsla(${hue},100%,86%,0.55)`);
      mg.addColorStop(0.6, `hsla(${hue},90%,55%,0.25)`); mg.addColorStop(1, 'rgba(255,255,255,0.04)');
      g.fillStyle = mg; g.beginPath(); g.ellipse(0, 0, bw / 2, bh / 2, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = `hsla(${(hue + 20) % 360},100%,88%,0.5)`; g.lineWidth = 1.2; g.stroke();
      g.restore();
    }
    g.restore();

    g.strokeStyle = `hsla(${hue},70%,88%,0.4)`; g.lineWidth = 2;
    g.beginPath(); g.arc(R, R, R - 2, 0, Math.PI * 2); g.stroke();
    this.sprites.set(key, c);
    return c;
  }

  // ---------- 公共 API ----------
  setEra(e: number) { if (e === this.era) return; this.prevEra = this.era; this.era = e; this.eraT = 0; this.warp = 1; }
  setRound(prefix: string, hueShift: number) { this.prefix = prefix; this.roundHue = hueShift; this.sprites.clear(); }
  moveTo(x: number, z: number) { this.cam.goal = { x, z }; }
  addWeb(x1: number, z1: number, x2: number, z2: number, hue: number) { this.web.push({ x1, z1, x2, z2, hue, t0: this.t }); if (this.web.length > 400) this.web.splice(0, this.web.length - 400); }
  link(a: Orb, b: Orb, dur = 1.0) { this.beams.push({ a, b, t0: this.t, dur, ok: !!combine(a.id, b.id) }); }
  fuseIds(a: string, b: string) {
    const A = this.orbs.find(o => o.id === a && !o.dead && !o.merging);
    const B = this.orbs.find(o => o.id === b && !o.dead && !o.merging && o !== A);
    if (A && B) this.fuse(A, B); return !!(A && B);
  }
  spawn(id: string, x?: number, z?: number, quiet = false) {
    if (x === undefined || z === undefined) {
      const a = Math.random() * Math.PI * 2, r = 60 + Math.random() * 160;
      x = this.cam.tx + Math.cos(a) * r; z = this.cam.tz + Math.sin(a) * r * 0.7;
    }
    const o: Orb = { uid: this.uid++, id, x, z, vx: 0, vz: 0, y: 0, born: this.t, scale: 0, drag: false, sel: false, fail: 0, phase: Math.random() * 6.28, glow: 0 };
    this.orbs.push(o);
    if (!quiet) this.burst(x, 46, z, CONCEPTS[id].hue, 16, 1.1);
    this.ev.onCount(this.liveCount());
    return o;
  }
  spawnAtScreen(id: string, sx: number, sy: number) {
    const r = this.cv.getBoundingClientRect(), p = this.ground(sx - r.left, sy - r.top);
    const o = this.spawn(id, p?.x, p?.z);
    this.tryDrop(o);
    return o;
  }
  liveCount() { return this.orbs.filter(o => !o.dead && !o.merging).length; }
  clear() { this.orbs.forEach(o => { if (!o.dead) this.burst(o.x, 40, o.z, CONCEPTS[o.id].hue, 6, 0.6); }); this.orbs = []; this.ev.onCount(0); }
  arrange() {
    const live = this.orbs.filter(o => !o.dead && !o.merging);
    live.sort((a, b) => CONCEPTS[a.id].era - CONCEPTS[b.id].era || a.id.localeCompare(b.id));
    const cols = Math.ceil(Math.sqrt(live.length * 1.6)), gap = Math.min(112, Math.max(62, 940 / cols));
    live.forEach((o, i) => {
      const c = i % cols, r = Math.floor(i / cols);
      o.ax = this.cam.tx + (c - (cols - 1) / 2) * gap; o.az = this.cam.tz + (r - (Math.ceil(live.length / cols) - 1) / 2) * gap;
      o.anchored = false;
    });
  }
  /** 螺旋星座布局：返回外接半径 */
  spiralLayout(list: Orb[]) {
    const n = list.length, ga = 2.399963;
    list.forEach((o, i) => {
      const r = 235 + 62 * Math.sqrt(i), a = i * ga;
      o.ax = this.cam.tx + Math.cos(a) * r; o.az = this.cam.tz + Math.sin(a) * r * 0.85;
      o.anchored = true;
    });
    return 235 + 62 * Math.sqrt(Math.max(0, n - 1));
  }
  removeOrb(o: Orb) { o.dead = true; this.ev.onCount(this.liveCount()); }
  implode(cb: () => void) { this.implodeT = 0; this.implodeReal = performance.now(); this.implodeCb = cb; }
  focusHome() { this.cam.goal = null; this.cam.tx = 0; this.cam.tz = 0; }
  zoomBy(f: number) { this.cam.tR = Math.max(520, Math.min(2600, this.cam.tR * f)); }

  // ---------- 粒子 ----------
  newDust(init = false): P {
    const a = Math.random() * 6.28, r = Math.random() * 1500;
    return { x: this.cam.tx + Math.cos(a) * r, y: Math.random() * 520 + (init ? 0 : -20), z: this.cam.tz + Math.sin(a) * r, vx: (Math.random() - 0.5) * 6, vy: 4 + Math.random() * 10, vz: (Math.random() - 0.5) * 6, life: 0, max: 8 + Math.random() * 10, hue: 40, size: Math.random() * 1.6 + 0.4 };
  }
  burst(x: number, y: number, z: number, hue: number, n: number, pow: number) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.28, b = Math.random() * 3.14, s = (60 + Math.random() * 220) * pow;
      this.parts.push({ x, y, z, vx: Math.cos(a) * Math.sin(b) * s, vy: Math.cos(b) * s * 0.8 + 60 * pow, vz: Math.sin(a) * Math.sin(b) * s, life: 0, max: 0.6 + Math.random() * 1.1, hue: (hue + this.roundHue + (Math.random() * 40 - 20)) % 360, size: 1 + Math.random() * 2.5 * pow, spark: Math.random() < 0.5 });
    }
  }

  // ---------- 交互 ----------
  pick(sx: number, sy: number) {
    const b = this.basis(); let best: Orb | null = null, bd = 1e9;
    for (const o of this.orbs) {
      if (o.dead || o.merging) continue;
      const p = this.project(o.x, o.y, o.z, b), r = ORB_R * p.k * Math.max(0.3, o.scale) * 1.15;
      const d = Math.hypot(sx - p.x, sy - p.y);
      if (d < r && p.d < bd) { bd = p.d; best = o; }
    }
    return best;
  }
  local(e: PointerEvent | WheelEvent) { const r = this.cv.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }

  down = (e: PointerEvent) => {
    this.cv.setPointerCapture(e.pointerId);
    const p = this.local(e); this.pointers.set(e.pointerId, p);
    if (this.pointers.size === 2) {
      clearTimeout(this.longTimer);
      if (this.drag?.orb) this.drag.orb.drag = false;
      const [a, b] = [...this.pointers.values()];
      this.drag = { kind: 'pinch', sx: 0, sy: 0, moved: true, d0: Math.hypot(a.x - b.x, a.y - b.y), R0: this.cam.tR, t0: this.t };
      return;
    }
    const o = this.pick(p.x, p.y);
    if (o) {
      const gp = this.ground(p.x, p.y) || { x: o.x, z: o.z };
      this.drag = { kind: 'orb', orb: o, ox: o.x - gp.x, oz: o.z - gp.z, sx: p.x, sy: p.y, moved: false, t0: this.t };
      o.drag = true; o.vx = o.vz = 0; o.anchored = false;
      this.longTimer = window.setTimeout(() => { if (this.drag && !this.drag.moved && this.drag.orb === o) { o.drag = false; this.drag = null; this.ev.onInspect(o.id); } }, 550);
    } else {
      const gp = this.ground(p.x, p.y);
      this.drag = { kind: 'pan', sx: p.x, sy: p.y, moved: false, gx: gp?.x, gz: gp?.z, ctx: this.cam.tx, ctz: this.cam.tz, t0: this.t };
    }
  };
  move = (e: PointerEvent) => {
    if (!this.pointers.has(e.pointerId)) return;
    const p = this.local(e); this.pointers.set(e.pointerId, p);
    const d = this.drag; if (!d) return;
    if (d.kind === 'pinch') {
      const [a, b] = [...this.pointers.values()]; if (!b) return;
      this.cam.tR = Math.max(520, Math.min(2600, d.R0! * d.d0! / Math.max(10, Math.hypot(a.x - b.x, a.y - b.y)))); return;
    }
    if (Math.hypot(p.x - d.sx, p.y - d.sy) > 6) { d.moved = true; clearTimeout(this.longTimer); }
    if (d.kind === 'orb' && d.orb) {
      const gp = this.ground(p.x, p.y); if (gp) { d.orb.x = gp.x + d.ox!; d.orb.z = gp.z + d.oz!; }
      this.hoverTarget = this.nearest(d.orb, 95);
    } else if (d.kind === 'pan' && d.gx !== undefined) {
      const save = { tx: this.cam.tx, tz: this.cam.tz };
      this.cam.goal = null; this.cam.tx = d.ctx!; this.cam.tz = d.ctz!;
      const gp = this.ground(p.x, p.y);
      if (gp) { this.cam.tx = d.ctx! - (gp.x - d.gx!); this.cam.tz = d.ctz! - (gp.z - d.gz!); } else { this.cam.tx = save.tx; this.cam.tz = save.tz; }
    }
  };
  up = (e: PointerEvent) => {
    this.pointers.delete(e.pointerId);
    clearTimeout(this.longTimer);
    const d = this.drag; if (!d) return;
    if (d.kind === 'pinch') { if (this.pointers.size === 0) this.drag = null; return; }
    this.drag = null;
    if (d.kind === 'orb' && d.orb) {
      const o = d.orb; o.drag = false; this.hoverTarget = null;
      if (d.moved) { this.tryDrop(o); return; }
      const now = this.t;
      if (this.lastTap.uid === o.uid && now - this.lastTap.t < 0.32) {
        this.lastTap.uid = 0; o.sel = false;
        this.spawn(o.id, o.x + 70, o.z + 30); return;
      }
      this.lastTap = { uid: o.uid, t: now };
      const sel = this.orbs.find(q => q.sel && !q.dead && q !== o);
      if (sel) { sel.sel = false; this.fuse(sel, o); }
      else o.sel = !o.sel;
    } else if (d.kind === 'pan' && !d.moved) {
      this.orbs.forEach(o => (o.sel = false));
    }
  };
  wheel = (e: WheelEvent) => { e.preventDefault(); this.zoomBy(Math.exp(e.deltaY * 0.0012)); };
  ctxmenu = (e: MouseEvent) => { e.preventDefault(); const r = this.cv.getBoundingClientRect(); const o = this.pick(e.clientX - r.left, e.clientY - r.top); if (o) { if (this.drag?.orb) this.drag.orb.drag = false; this.drag = null; this.ev.onInspect(o.id); } };
  bind() {
    this.cv.addEventListener('pointerdown', this.down); this.cv.addEventListener('pointermove', this.move);
    this.cv.addEventListener('pointerup', this.up); this.cv.addEventListener('pointercancel', this.up);
    this.cv.addEventListener('wheel', this.wheel, { passive: false }); this.cv.addEventListener('contextmenu', this.ctxmenu);
    window.addEventListener('resize', this.resize);
  }
  unbind() {
    this.cv.removeEventListener('pointerdown', this.down); this.cv.removeEventListener('pointermove', this.move);
    this.cv.removeEventListener('pointerup', this.up); this.cv.removeEventListener('pointercancel', this.up);
    this.cv.removeEventListener('wheel', this.wheel); this.cv.removeEventListener('contextmenu', this.ctxmenu);
    window.removeEventListener('resize', this.resize);
  }
  nearest(o: Orb, max: number) {
    let best: Orb | null = null, bd = max;
    for (const q of this.orbs) { if (q === o || q.dead || q.merging) continue; const d = Math.hypot(q.x - o.x, q.z - o.z); if (d < bd) { bd = d; best = q; } }
    return best;
  }
  tryDrop(o: Orb) { const t = this.nearest(o, 95); if (t) this.fuse(o, t); }
  fuse(a: Orb, b: Orb) {
    const r = combine(a.id, b.id);
    if (!r) {
      a.fail = b.fail = 1; this.shake = 0.25;
      const dx = a.x - b.x, dz = a.z - b.z, l = Math.hypot(dx, dz) || 1;
      a.vx = dx / l * 420; a.vz = dz / l * 420; b.vx = -dx / l * 200; b.vz = -dz / l * 200;
      this.rings.push({ x: (a.x + b.x) / 2, z: (a.z + b.z) / 2, t0: this.t, hue: 0, dur: 0.6, max: 90, bad: true });
      this.ev.onFail(a.id, b.id); return;
    }
    const mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2;
    a.merging = { tx: mx, tz: mz, t0: this.t, partner: b.uid, result: r, isNew: false };
    b.merging = { tx: mx, tz: mz, t0: this.t, partner: a.uid, result: '', isNew: false };
    a.sel = b.sel = false;
  }

  // ---------- 更新 ----------
  update(dt: number) {
    this.t += dt; this.eraT = Math.min(1, this.eraT + dt / 2.2);
    this.warp = Math.max(0, this.warp - dt * 0.8);
    const cam = this.cam; cam.R += (cam.tR - cam.R) * Math.min(1, dt * 6);
    if (cam.goal) {
      const k = Math.min(1, dt * 1.6);
      cam.tx += (cam.goal.x - cam.tx) * k; cam.tz += (cam.goal.z - cam.tz) * k;
      if (Math.hypot(cam.goal.x - cam.tx, cam.goal.z - cam.tz) < 6) cam.goal = null;
    }
    this.flash = Math.max(0, this.flash - dt * 1.6); this.shake = Math.max(0, this.shake - dt);
    if (this.implodeT >= 0) {
      // 内爆按真实时间推进，低帧率下也保持同样的节奏
      this.implodeT = (performance.now() - this.implodeReal) / 1000;
      for (const o of this.orbs) {
        const k = Math.min(1, dt * (1 + this.implodeT * 3));
        const ang = Math.atan2(o.z - cam.tz, o.x - cam.tx) + dt * 3, rr = Math.hypot(o.x - cam.tx, o.z - cam.tz) * (1 - k);
        o.x = cam.tx + Math.cos(ang) * rr; o.z = cam.tz + Math.sin(ang) * rr;
        if (Math.random() < 0.3) this.burst(o.x, 50, o.z, CONCEPTS[o.id].hue, 1, 0.5);
      }
      if (this.implodeT > 2.6 && this.implodeCb) {
        const cb = this.implodeCb; this.implodeCb = null; this.flash = 1.6; this.flashHue = 50;
        this.orbs = []; this.burst(cam.tx, 60, cam.tz, 50, 140, 2.6);
        this.rings.push({ x: cam.tx, z: cam.tz, t0: this.t, hue: 50, dur: 2.4, max: 1000 });
        this.cols.push({ x: cam.tx, z: cam.tz, t0: this.t, hue: 50, dur: 3.2, h: 900 });
        cb();
      }
      if (this.implodeT > 3.2) this.implodeT = -1;
    }
    for (const o of this.orbs) {
      if (o.dead) continue;
      o.scale = Math.max(0, Math.min(1, (this.t - o.born) / 0.55));
      o.fail = Math.max(0, o.fail - dt * 2);
      o.glow = Math.max(0, (o.glow ?? 0) - dt * 1.5);
      const targetY = o.drag ? 95 : 42 + Math.sin(this.t * 1.6 + o.phase) * 5 + (o.sel ? 14 : 0);
      o.y += (targetY - o.y) * Math.min(1, dt * 9);
      if (o.merging) {
        const m = o.merging, k = Math.min(1, (this.t - m.t0) / 0.42), e = k * k;
        o.x += (m.tx - o.x) * e; o.z += (m.tz - o.z) * e; o.y += 30 * dt;
        if (k > 0.3 && Math.random() < 0.6) this.burst(o.x, o.y, o.z, CONCEPTS[o.id].hue, 1, 0.4);
        if (k >= 1 && m.result) {
          const partner = this.orbs.find(q => q.uid === m.partner);
          this.ev.onFuse(o.id, partner?.id || o.id, m.result, o.x, o.z, partner?.x ?? o.x, partner?.z ?? o.z);
          o.dead = true; if (partner) partner.dead = true;
          const n = this.spawn(m.result, m.tx, m.tz, true); n.y = 80;
          const hue = CONCEPTS[m.result].hue;
          n.glow = 1.4;
          this.burst(m.tx, 60, m.tz, hue, 110, 2);
          this.rings.push({ x: m.tx, z: m.tz, t0: this.t, hue, dur: 1.2, max: 380 });
          this.cols.push({ x: m.tx, z: m.tz, t0: this.t, hue, dur: 1.8, h: 420 });
          this.rings.push({ x: m.tx, z: m.tz, t0: this.t + 0.15, hue, dur: 1.8, max: 650 });
          this.flash = 0.55; this.flashHue = hue; this.shake = 0.28;
          this.ev.onCount(this.liveCount());
        }
        continue;
      }
      if (!o.drag) {
        if (o.ax !== undefined) {
          o.x += (o.ax - o.x) * Math.min(1, dt * 3.2); o.z += ((o.az ?? o.z) - o.z) * Math.min(1, dt * 3.2);
          if (Math.abs((o.ax ?? 0) - o.x) < 0.6 && Math.abs((o.az ?? 0) - o.z) < 0.6) { delete o.ax; delete o.az; }
        }
        o.x += o.vx * dt; o.z += o.vz * dt; o.vx *= Math.pow(0.02, dt); o.vz *= Math.pow(0.02, dt);
        if (!o.anchored && Math.hypot(o.vx, o.vz) > 60 && this.trails.length < 260) this.trails.push({ x: o.x, y: o.y, z: o.z, t0: this.t, hue: CONCEPTS[o.id].hue });
      }
    }
    // 软分离（锚定的不动）
    const live = this.orbs.filter(o => !o.dead && !o.merging && !o.anchored);
    for (let i = 0; i < live.length; i++) for (let j = i + 1; j < live.length; j++) {
      const a = live[i], b = live[j]; if (a.drag || b.drag) continue;
      const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz), min = ORB_R * 2.3;
      if (d < min && d > 0.01) { const push = (min - d) * 0.5 * Math.min(1, dt * 8); a.x -= dx / d * push; a.z -= dz / d * push; b.x += dx / d * push; b.z += dz / d * push; }
    }
    this.orbs = this.orbs.filter(o => !o.dead);
    for (const p of this.parts) { p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.vy -= 120 * dt; p.vx *= 0.97; p.vz *= 0.97; if (p.y < 0) { p.y = 0; p.vy *= -0.4; } }
    this.parts = this.parts.filter(p => p.life < p.max);
    const cap = this.quality === 'low' ? 500 : this.quality === 'mid' ? 1000 : 1600;
    if (this.parts.length > cap) this.parts.splice(0, this.parts.length - cap);
    this.rings = this.rings.filter(r => this.t - r.t0 < r.dur);
    this.cols = this.cols.filter(c => this.t - c.t0 < c.dur);
    this.trails = this.trails.filter(t => this.t - t.t0 < 0.9);
    this.beams = this.beams.filter(x => this.t - x.t0 < x.dur);
    for (let i = 0; i < this.dust.length; i++) { const p = this.dust[i]; p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.life > p.max) this.dust[i] = this.newDust(); }
  }

  // ---------- 绘制 ----------
  drawBg(g: CanvasRenderingContext2D, im: HTMLImageElement, alpha: number) {
    if (!im || !im.complete || !im.naturalWidth || alpha <= 0) return;
    const W = this.W, H = this.H, s = Math.max(W / im.naturalWidth, H / im.naturalHeight) * 1.18;
    const w = im.naturalWidth * s, h = im.naturalHeight * s;
    const px = -this.cam.tx * 0.04, py = -this.cam.tz * 0.03 + (this.cam.R - 1150) * 0.02;
    g.globalAlpha = alpha;
    g.drawImage(im, (W - w) / 2 + Math.max(-w * 0.07, Math.min(w * 0.07, px)), (H - h) / 2 + Math.max(-h * 0.07, Math.min(h * 0.07, py)), w, h);
    g.globalAlpha = 1;
  }

  draw() {
    const g = this.g, W = this.W, H = this.H, b = this.basis(), t = this.t;
    const gc = this.glowCtx;
    g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    gc.setTransform(1, 0, 0, 1, 0, 0); gc.clearRect(0, 0, this.glowCv.width, this.glowCv.height);
    const gs = this.quality === 'high' ? 2 : 3;
    gc.setTransform(this.dpr / gs, 0, 0, this.dpr / gs, 0, 0);
    if (this.shake > 0) { const s = this.shake * 10; g.translate((Math.random() - 0.5) * s, (Math.random() - 0.5) * s); }
    g.fillStyle = '#05060a'; g.fillRect(-20, -20, W + 40, H + 40);
    if (this.eraT < 1) this.drawBg(g, this.imgs[this.prevEra], 1);
    this.drawBg(g, this.imgs[this.era], this.eraT);
    // 压暗背景，让球体成为焦点
    let scrim = rg(g, W / 2, H * 0.5, Math.min(W, H) * 0.1, W / 2, H * 0.5, Math.max(W, H) * 0.72);
    scrim.addColorStop(0, 'rgba(4,6,12,0.18)'); scrim.addColorStop(0.55, 'rgba(4,6,12,0.42)'); scrim.addColorStop(1, 'rgba(3,4,9,0.72)');
    g.fillStyle = scrim; g.fillRect(0, 0, W, H);
    const hue = (ERAS[this.era].hue + this.roundHue) % 360;

    // 谱系光网
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const w of this.web) {
      const age = Math.min(1, (this.t - w.t0) / 2.2), fade = 1 - age * 0.55;
      const mx = (w.x1 + w.x2) / 2, mz = (w.z1 + w.z2) / 2;
      const lift = 26;
      const p1 = this.project(w.x1, 6, w.z1, b), p2 = this.project(w.x2, 6, w.z2, b), pm = this.project(mx, lift, mz, b);
      const ch = (w.hue + this.roundHue) % 360;
      for (const c2 of [g, gc]) {
        c2.beginPath(); c2.moveTo(p1.x, p1.y); c2.quadraticCurveTo(pm.x, pm.y, p2.x, p2.y);
        c2.strokeStyle = `hsla(${ch},100%,78%,${0.16 * fade})`; c2.lineWidth = 1.2; c2.stroke();
      }
    }
    g.restore();

    // 漂浮方碑
    for (const c of this.cubes) {
      const cx = c.x + Math.sin(t * c.v) * 24, cy = c.y + Math.sin(t * 0.3 + c.rot) * 10, cz = c.z;
      const p = this.project(cx, cy, cz, b); if (p.d < 40) continue;
      const sc = c.s * p.k, rot = c.rot + t * c.v * 0.4, hh = (c.hue + this.roundHue) % 360;
      const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([x, y]) => { const rx = x * Math.cos(rot) - y * Math.sin(rot), ry = x * Math.sin(rot) + y * Math.cos(rot); return this.project(cx + rx * c.s, cy + ry * c.s * 0.5, cz, b); });
      g.beginPath(); corners.forEach((q, i) => i ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)); g.closePath();
      g.fillStyle = `hsla(${hh},50%,30%,${0.05 + 0.05 * this.eraT})`; g.fill();
      g.strokeStyle = `hsla(${hh},80%,75%,${0.12 + 0.1 * this.eraT})`; g.lineWidth = Math.max(0.6, sc * 0.02); g.stroke();
      g.fillStyle = `hsla(${hh},100%,85%,${0.5 + 0.5 * Math.sin(t * 1.2 + c.rot)})`;
      corners.forEach(q => { g.beginPath(); g.arc(q.x, q.y, Math.max(0.8, sc * 0.01 + 0.6), 0, 6.29); g.fill(); });
    }

    // 地面
    const hz = this.project(this.cam.tx, 0, this.cam.tz - 6000, b).y;
    let gr = g.createLinearGradient(0, Math.max(0, hz - 40), 0, H);
    gr.addColorStop(0, 'rgba(4,5,10,0)'); gr.addColorStop(0.12, 'rgba(4,5,10,0.45)'); gr.addColorStop(1, 'rgba(3,4,8,0.9)');
    g.fillStyle = gr; g.fillRect(0, hz - 40, W, H - hz + 60);
    // 网格
    const step = 120, cx = Math.round(this.cam.tx / step) * step, cz = Math.round(this.cam.tz / step) * step, N = 22;
    g.lineWidth = 1;
    for (let i = -N; i <= N; i++) {
      for (const axis of [0, 1]) {
        g.beginPath(); let started = false;
        for (let j = -N; j <= N; j += 2) {
          const x = axis ? cx + i * step : cx + j * step, z = axis ? cz + j * step : cz + i * step;
          const p = this.project(x, 0, z, b); if (p.d < 30) { started = false; continue; }
          started ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); started = true;
        }
        const fade = 1 - Math.abs(i) / N;
        g.strokeStyle = `hsla(${hue},60%,75%,${0.07 * fade})`; g.stroke();
      }
    }
    // 神盒印记
    g.save();
    for (let k = 0; k < 7; k++) {
      const s = 520 * Math.pow(0.62, k), rot = t * 0.05 * (k % 2 ? -1 : 1) + k * 0.4;
      g.beginPath();
      for (let c = 0; c <= 4; c++) { const a = rot + c * Math.PI / 2 + Math.PI / 4; const p = this.project(Math.cos(a) * s, 0, Math.sin(a) * s, b); c ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
      g.strokeStyle = `hsla(${hue},80%,75%,${0.16 - k * 0.015})`; g.lineWidth = k === 0 ? 1.6 : 1; g.stroke();
    }
    g.restore();

    // 冲击波环
    for (const r of this.rings) {
      const k = (t - r.t0) / r.dur; if (k < 0) continue; const e = 1 - Math.pow(1 - k, 3), rad = r.max * e;
      g.beginPath();
      for (let a = 0; a <= 48; a++) { const ang = a / 48 * Math.PI * 2; const p = this.project(r.x + Math.cos(ang) * rad, 0, r.z + Math.sin(ang) * rad, b); a ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y); }
      g.strokeStyle = r.bad ? `rgba(255,70,60,${(1 - k) * 0.8})` : `hsla(${(r.hue + this.roundHue) % 360},100%,78%,${(1 - k) * 0.9})`;
      g.lineWidth = 2.5 * (1 - k) + 0.5; g.shadowColor = g.strokeStyle as string; g.shadowBlur = 16; g.stroke(); g.shadowBlur = 0;
    }
    // 光柱
    for (const c of this.cols) {
      const k = (t - c.t0) / c.dur; if (k < 0 || k > 1) continue;
      const p = this.project(c.x, 0, c.z, b); if (p.d < 30) continue;
      const hgt = c.h * p.k * (0.4 + 0.6 * Math.sin(Math.min(1, k * 1.6) * Math.PI * 0.5)) * (1 - k * 0.4);
      const wdt = 26 * p.k * (1 - k * 0.35);
      const cg = g.createLinearGradient(p.x, p.y, p.x, p.y - hgt);
      cg.addColorStop(0, `hsla(${(c.hue + this.roundHue) % 360},100%,85%,${0.5 * (1 - k)})`);
      cg.addColorStop(0.5, `hsla(${(c.hue + this.roundHue) % 360},100%,70%,${0.18 * (1 - k)})`);
      cg.addColorStop(1, 'hsla(0,0%,0%,0)');
      const path = (c2: CanvasRenderingContext2D) => {
        c2.beginPath();
        c2.moveTo(p.x - wdt, p.y); c2.lineTo(p.x - wdt * 0.28, p.y - hgt); c2.lineTo(p.x + wdt * 0.28, p.y - hgt); c2.lineTo(p.x + wdt, p.y); c2.closePath();
      };
      g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = cg; path(g); g.fill(); g.restore();
      gc.save(); gc.globalCompositeOperation = 'lighter'; gc.fillStyle = cg; path(gc); gc.fill(); gc.restore();
    }
    // 拖影
    g.save(); g.globalCompositeOperation = 'lighter';
    for (const tr of this.trails) {
      const age = Math.max(0, Math.min(1, (t - tr.t0) / 0.9));
      const p = this.project(tr.x, tr.y, tr.z, b); if (p.d < 30) continue;
      g.fillStyle = `hsla(${(tr.hue + this.roundHue) % 360},100%,72%,${0.22 * (1 - age)})`;
      g.beginPath(); g.arc(p.x, p.y, 9 * p.k * (1 - age * 0.5), 0, 6.29); g.fill();
    }
    g.restore();

    // 尘埃
    g.globalCompositeOperation = 'lighter';
    for (const p of this.dust) {
      const q = this.project(p.x, p.y, p.z, b); if (q.d < 30) continue;
      const a = Math.sin(Math.min(1, p.life / p.max) * Math.PI) * 0.6;
      g.fillStyle = `hsla(${hue},70%,85%,${a})`; g.fillRect(q.x, q.y, p.size * q.k * 1.5, p.size * q.k * 1.5);
    }
    g.globalCompositeOperation = 'source-over';

    // 球体（远到近）
    const list = this.orbs.map(o => ({ o, p: this.project(o.x, o.y, o.z, b), gp: this.project(o.x, 0, o.z, b) })).filter(e => e.p.d > 30).sort((a, c) => c.p.d - a.p.d);
    for (const { o, p, gp } of list) {
      const r = ORB_R * gp.k * o.scale, lift = Math.max(0.3, 1 - (o.y - 40) / 140);
      g.globalAlpha = 0.85 * lift; g.drawImage(this.shadowSpr, gp.x - r * 1.5, gp.y - r * 0.45, r * 3, r * 0.9); g.globalAlpha = 1;
      const spr = this.sprite(o.id), rr = ORB_R * p.k * o.scale;
      g.save(); g.globalAlpha = 0.16 * lift; g.translate(gp.x, gp.y + (gp.y - p.y) * 0.9); g.scale(1, -0.55);
      g.drawImage(spr, -rr, -rr, rr * 2, rr * 2); g.restore();
    }

    // 演示光束
    for (const bm of this.beams) {
      const k = (t - bm.t0) / bm.dur; if (k < 0 || k > 1) continue;
      if (bm.a.dead || bm.b.dead) continue;
      const p1 = this.project(bm.a.x, bm.a.y, bm.a.z, b), p2 = this.project(bm.b.x, bm.b.y, bm.b.z, b);
      const mx = (p1.x + p2.x) / 2, my = Math.min(p1.y, p2.y) - 55;
      const fade = Math.sin(Math.min(1, k * 1.15) * Math.PI);
      const ch = (CONCEPTS[bm.a.id].hue + this.roundHue) % 360;
      const col = bm.ok ? `hsla(${ch},100%,78%,` : 'hsla(210,30%,80%,';
      for (const c2 of [g, gc]) {
        c2.save(); c2.globalCompositeOperation = 'lighter';
        for (const [w, al] of [[14, 0.08 * fade], [5, 0.28 * fade], [1.6, 0.85 * fade]] as const) {
          c2.beginPath(); c2.moveTo(p1.x, p1.y); c2.quadraticCurveTo(mx, my, p2.x, p2.y);
          c2.strokeStyle = col + al + ')'; c2.lineWidth = w; c2.stroke();
        }
        c2.setLineDash([3, 13]); c2.lineDashOffset = -t * 110; c2.lineWidth = 2.4; c2.strokeStyle = col + (0.9 * fade) + ')';
        c2.beginPath(); c2.moveTo(p1.x, p1.y); c2.quadraticCurveTo(mx, my, p2.x, p2.y); c2.stroke(); c2.setLineDash([]);
        c2.restore();
      }
      for (let i = 0; i < 4; i++) {
        const u = ((t * 0.85 + i / 4) % 1);
        const x = (1 - u) * (1 - u) * p1.x + 2 * (1 - u) * u * mx + u * u * p2.x;
        const y = (1 - u) * (1 - u) * p1.y + 2 * (1 - u) * u * my + u * u * p2.y;
        g.fillStyle = col + (0.95 * fade) + ')'; g.beginPath(); g.arc(x, y, 2.6, 0, 6.29); g.fill();
        gc.fillStyle = col + (0.9 * fade) + ')'; gc.beginPath(); gc.arc(x, y, 4, 0, 6.29); gc.fill();
      }
    }
    // 连结光束
    const dragOrb = this.drag?.kind === 'orb' ? this.drag.orb : undefined;
    const target = this.hoverTarget; const sel = this.orbs.find(o => o.sel);
    if (dragOrb && target) {
      const p1 = this.project(dragOrb.x, dragOrb.y, dragOrb.z, b), p2 = this.project(target.x, target.y, target.z, b);
      const mx = (p1.x + p2.x) / 2, my = Math.min(p1.y, p2.y) - 60;
      const ok = !!combine(dragOrb.id, target.id);
      const col = ok ? `hsla(${(CONCEPTS[dragOrb.id].hue + this.roundHue) % 360},100%,75%,` : 'hsla(210,30%,80%,';
      for (const c2 of [g, gc]) {
        c2.save(); c2.globalCompositeOperation = 'lighter';
        for (const [w, al] of [[12, 0.1], [4, 0.32], [1.5, 0.9]] as const) {
          c2.beginPath(); c2.moveTo(p1.x, p1.y); c2.quadraticCurveTo(mx, my, p2.x, p2.y);
          c2.strokeStyle = col + al + ')'; c2.lineWidth = w; c2.stroke();
        }
        c2.setLineDash([3, 14]); c2.lineDashOffset = -t * 90; c2.lineWidth = 3; c2.strokeStyle = col + '1)';
        c2.beginPath(); c2.moveTo(p1.x, p1.y); c2.quadraticCurveTo(mx, my, p2.x, p2.y); c2.stroke(); c2.setLineDash([]);
        c2.restore();
      }
      for (let i = 0; i < 3; i++) {
        const u = ((t * 0.6 + i / 3) % 1);
        const x = (1 - u) * (1 - u) * p1.x + 2 * (1 - u) * u * mx + u * u * p2.x;
        const y = (1 - u) * (1 - u) * p1.y + 2 * (1 - u) * u * my + u * u * p2.y;
        const cc = ok ? `hsla(${(CONCEPTS[dragOrb.id].hue + this.roundHue) % 360},100%,90%,0.9)` : 'rgba(200,220,255,0.5)';
        g.fillStyle = cc; g.beginPath(); g.arc(x, y, 2.4, 0, 6.29); g.fill();
        gc.fillStyle = cc; gc.beginPath(); gc.arc(x, y, 3.4, 0, 6.29); gc.fill();
      }
    }
    if (sel) {
      const p1 = this.project(sel.x, sel.y, sel.z, b);
      g.save(); g.globalCompositeOperation = 'lighter';
      for (const q of this.orbs) {
        if (q === sel || q.dead || q.merging) continue; const p2 = this.project(q.x, q.y, q.z, b);
        g.strokeStyle = `hsla(${hue},80%,80%,0.08)`; g.setLineDash([2, 8]); g.lineDashOffset = -t * 30; g.lineWidth = 1;
        g.beginPath(); g.moveTo(p1.x, p1.y); g.lineTo(p2.x, p2.y); g.stroke();
      }
      g.restore();
    }

    // 球体本体
    const labelBoxes: { x: number; y: number; w: number; h: number }[] = [];
    const labelCand: { x: number; y: number; fs: number; name: string; ch: number; k: number }[] = [];
    for (const { o, p } of list) {
      const s = o.scale, bounce = s < 1 ? 1 + Math.sin(s * Math.PI) * 0.25 : 1;
      const rr = Math.max(0, ORB_R * p.k * s * bounce * (o.merging ? 1 - Math.min(1, (t - o.merging.t0) / 0.42) * 0.6 : 1));
      const ch = (CONCEPTS[o.id].hue + this.roundHue) % 360;
      const gi = (o === target ? 0.5 : o.sel ? 0.4 : 0.16) + (CONCEPTS[o.id].era >= 4 ? 0.1 : 0) + (o.glow ?? 0) * 0.5;
      gc.save(); gc.globalCompositeOperation = 'lighter';
      const gg2 = rg(gc, p.x, p.y, rr * 0.55, p.x, p.y, rr * 2.3);
      gg2.addColorStop(0, `hsla(${ch},100%,65%,${Math.min(0.95, gi)})`); gg2.addColorStop(1, `hsla(${ch},100%,60%,0)`);
      gc.fillStyle = gg2; gc.fillRect(p.x - rr * 2.4, p.y - rr * 2.4, rr * 4.8, rr * 4.8);
      gc.restore();
      g.save(); g.globalCompositeOperation = 'lighter';
      const glow = rg(g, p.x, p.y, rr * 0.6, p.x, p.y, rr * 2.2);
      glow.addColorStop(0, `hsla(${ch},100%,65%,${gi})`); glow.addColorStop(1, `hsla(${ch},100%,60%,0)`);
      g.fillStyle = glow; g.fillRect(p.x - rr * 2.3, p.y - rr * 2.3, rr * 4.6, rr * 4.6);
      g.restore();
      g.drawImage(this.sprite(o.id), p.x - rr, p.y - rr, rr * 2, rr * 2);
      if (o.fail > 0) { g.fillStyle = `rgba(255,40,40,${o.fail * 0.4})`; g.beginPath(); g.arc(p.x, p.y, Math.max(0.1, rr), 0, 6.29); g.fill(); }
      if (o.sel || o === target) {
        g.strokeStyle = `hsla(${ch},100%,85%,0.9)`; g.lineWidth = 1.5; g.setLineDash([6, 6]); g.lineDashOffset = t * 20;
        g.beginPath(); g.arc(p.x, p.y, rr * 1.28, 0, 6.29); g.stroke(); g.setLineDash([]);
      }
      // 轨道环
      const era = CONCEPTS[o.id].era;
      if (era >= 3 && s > 0.35) {
        g.save(); g.globalCompositeOperation = 'lighter';
        const tiltR = era === 5 ? 0.5 : 0.75, rad = rr * 1.42;
        const pts: [number, number][] = [];
        for (let i = 0; i <= 40; i++) {
          const a = i / 40 * 6.283, wx = Math.cos(a) * rad, wy = Math.sin(a) * rad * tiltR;
          const ang = t * (era === 5 ? 0.6 : 0.25) + era;
          const rx = wx * Math.cos(ang) - wy * Math.sin(ang), ry = wx * Math.sin(ang) + wy * Math.cos(ang);
          pts.push([p.x + rx, p.y + ry]);
        }
        const drawRing = (c2: CanvasRenderingContext2D, mul: number) => {
          c2.beginPath(); pts.forEach((q, i) => i ? c2.lineTo(q[0], q[1]) : c2.moveTo(q[0], q[1])); c2.closePath();
          c2.strokeStyle = era === 5 ? `hsla(${(ch + 40) % 360},100%,88%,${0.75 * mul})` : `hsla(${ch},100%,80%,${0.42 * mul})`;
          c2.lineWidth = (era === 5 ? 1.8 : 1.1) * mul; c2.shadowColor = c2.strokeStyle as string; c2.shadowBlur = 12; c2.stroke(); c2.shadowBlur = 0;
        };
        drawRing(g, 1); drawRing(gc, 1.2);
        if (era >= 4) {
          const a = t * 1.4 + o.phase, mx = p.x + Math.cos(a) * rad, my = p.y + Math.sin(a) * rad * tiltR;
          g.fillStyle = `hsla(${(ch + 50) % 360},100%,92%,0.95)`; g.beginPath(); g.arc(mx, my, Math.max(1.2, rr * 0.06), 0, 6.29); g.fill();
          gc.fillStyle = `hsla(${(ch + 50) % 360},100%,92%,0.9)`; gc.beginPath(); gc.arc(mx, my, Math.max(2, rr * 0.1), 0, 6.29); gc.fill();
        }
        g.restore();
      }
      // 标签（先收集，稍后统一避让绘制）
      if (s > 0.5 && !o.merging && p.k > 0.42) {
        const fs = Math.max(10, Math.min(17, 13 * p.k * 1.2));
        const name = this.prefix + o.id;
        labelCand.push({ x: p.x, y: p.y + rr + fs * 0.95, fs, name, ch, k: p.k });
      }
    }

    // 标签绘制：按远近排序，限量并避让
    labelCand.sort((a, b) => b.k - a.k);
    const maxLabels = this.quality === 'low' ? 8 : 16;
    for (const L of labelCand) {
      if (labelBoxes.length >= maxLabels) break;
      g.font = `600 ${L.fs}px Shen, serif`;
      const tw = g.measureText(L.name).width, pw = tw + L.fs * 1.1, ph = L.fs * 1.5;
      const box = { x: L.x - pw / 2, y: L.y - ph / 2, w: pw, h: ph };
      const hit = labelBoxes.some(q => !(box.x > q.x + q.w + 2 || box.x + box.w + 2 < q.x || box.y > q.y + q.h + 2 || box.y + box.h + 2 < q.y));
      if (hit) continue;
      labelBoxes.push(box);
      g.fillStyle = 'rgba(6,8,14,0.66)';
      g.beginPath(); g.roundRect(box.x, box.y, pw, ph, ph / 2); g.fill();
      g.strokeStyle = `hsla(${L.ch},70%,75%,0.32)`; g.lineWidth = 1; g.stroke();
      g.fillStyle = '#f2ede2'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(L.name, L.x, L.y + 1);
    }

    // 粒子
    g.globalCompositeOperation = 'lighter'; gc.globalCompositeOperation = 'lighter';
    for (const pt of this.parts) {
      const q = this.project(pt.x, pt.y, pt.z, b); if (q.d < 30) continue;
      const a = Math.max(0, 1 - pt.life / pt.max), sz = Math.max(0.1, pt.size * q.k * (pt.spark ? 1 : 2.2));
      if (pt.spark) {
        const q2 = this.project(pt.x - pt.vx * 0.04, pt.y - pt.vy * 0.04, pt.z - pt.vz * 0.04, b);
        for (const [c2, mul] of [[g, 1] as const, [gc, 1.1] as const]) {
          c2.strokeStyle = `hsla(${pt.hue},100%,80%,${a * mul})`; c2.lineWidth = sz; c2.beginPath(); c2.moveTo(q.x, q.y); c2.lineTo(q2.x, q2.y); c2.stroke();
        }
      } else {
        g.fillStyle = `hsla(${pt.hue},100%,70%,${a * 0.5})`; g.beginPath(); g.arc(q.x, q.y, sz, 0, 6.29); g.fill();
        gc.fillStyle = `hsla(${pt.hue},100%,72%,${a * 0.7})`; gc.beginPath(); gc.arc(q.x, q.y, sz * 1.4, 0, 6.29); gc.fill();
      }
    }
    g.globalCompositeOperation = 'source-over'; gc.globalCompositeOperation = 'source-over';

    // 泛光合成
    if (this.bloomOk && this.quality !== 'low') {
      g.save(); g.globalCompositeOperation = 'lighter';
      try {
        if (this.quality === 'high') {
          g.filter = 'blur(15px)'; g.globalAlpha = 0.85; g.drawImage(this.glowCv, 0, 0, W, H);
          g.filter = 'blur(4px)'; g.globalAlpha = 0.5; g.drawImage(this.glowCv, 0, 0, W, H);
        } else {
          g.filter = 'blur(9px)'; g.globalAlpha = 0.9; g.drawImage(this.glowCv, 0, 0, W, H);
        }
        g.filter = 'none';
      } catch { this.bloomOk = false; }
      g.restore();
    }

    // 星芒
    if (this.flash > 0.02) {
      const c = this.project(this.cam.tx, 80, this.cam.tz, b), k = Math.min(1, this.flash);
      g.save(); g.globalCompositeOperation = 'lighter';
      const fh = (this.flashHue + this.roundHue) % 360;
      for (let i = 0; i < 6; i++) {
        const a = i / 6 * 6.283 + t * 0.12, len = Math.max(W, H) * 0.55 * k;
        const gr2 = g.createLinearGradient(c.x, c.y, c.x + Math.cos(a) * len, c.y + Math.sin(a) * len);
        gr2.addColorStop(0, `hsla(${fh},100%,92%,${0.5 * k})`); gr2.addColorStop(0.5, `hsla(${fh},100%,80%,${0.12 * k})`); gr2.addColorStop(1, 'hsla(0,0%,0%,0)');
        g.strokeStyle = gr2; g.lineWidth = i % 2 ? 1 : 2.2; g.beginPath(); g.moveTo(c.x, c.y); g.lineTo(c.x + Math.cos(a) * len, c.y + Math.sin(a) * len); g.stroke();
      }
      g.restore();
    }
    // 时代切换闪光
    if (this.warp > 0.01) {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = this.warp * 0.2;
      g.fillStyle = `hsl(${(ERAS[this.era].hue + this.roundHue) % 360},90%,60%)`;
      g.fillRect(0, 0, W, H); g.restore();
    }
    // 颗粒
    if (this.grain) {
      if (this.grainPat === undefined) this.grainPat = g.createPattern(this.grain, 'repeat');
      const pat = this.grainPat; if (pat) {
        g.save(); g.globalCompositeOperation = 'overlay'; g.globalAlpha = 0.07;
        g.translate(Math.floor(Math.random() * 128), Math.floor(Math.random() * 128));
        g.fillStyle = pat; g.fillRect(-128, -128, W + 256, H + 256); g.restore();
      }
    }
    // 暗角
    gr = rg(g, W / 2, H / 2, Math.min(W, H) * 0.35, W / 2, H / 2, Math.max(W, H) * 0.78);
    gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.72)');
    g.fillStyle = gr; g.fillRect(-20, -20, W + 40, H + 40);
  }
}
