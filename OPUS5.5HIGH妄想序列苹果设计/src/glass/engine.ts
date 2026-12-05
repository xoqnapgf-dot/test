import Lenis from "lenis";
import { BG_FRAG, COMP_FRAG, MAXG, VERT } from "./shaders";

export type GlassOptions = {
  radius: number; // 圆角 (css px)
  bezel: number; // 倒角宽度 (css px)
  refraction: number; // 折射位移 (css px)
  frost: number; // 磨砂 mip LOD
  opacity: number;
  spec: number;
  tint: [number, number, number, number];
  merge: number; // 平滑融合半径 (css px)
  order: number;
};

export const GLASS_DEFAULT: GlassOptions = {
  radius: 28,
  bezel: 20,
  refraction: 40,
  frost: 2.4,
  opacity: 1,
  spec: 1,
  tint: [0.05, 0.06, 0.11, 0.2],
  merge: 0.5,
  order: 0,
};

export const LIGHT_TINT: [number, number, number, number] = [0.98, 0.98, 1.0, 0.3];

type Entry = { el: HTMLElement; o: GlassOptions; id: number };

export type Quality = "high" | "medium" | "low";

export type FrameInfo = {
  time: number;
  dt: number;
  scroll: number;
  scrollMax: number;
  scene: number;
  ladder: number;
  vw: number;
  vh: number;
  pointer: { x: number; y: number; active: boolean };
};

class GlassEngine {
  canvas: HTMLCanvasElement | null = null;
  gl: WebGL2RenderingContext | null = null;
  supported = true;
  private progBg: WebGLProgram | null = null;
  private progComp: WebGLProgram | null = null;
  private vao: WebGLVertexArrayObject | null = null;
  private fbo: WebGLFramebuffer | null = null;
  private bgTex: WebGLTexture | null = null;
  private txtTex: WebGLTexture | null = null;
  private uBg: Record<string, WebGLUniformLocation | null> = {};
  private uC: Record<string, WebGLUniformLocation | null> = {};
  private entries: Entry[] = [];
  private nextId = 1;
  raf = 0;
  private t0 = performance.now();
  private last = performance.now();
  private W = 1;
  private H = 1;
  private BW = 1;
  private BH = 1;
  dpr = 1;
  vw = 1;
  vh = 1;
  lenis: Lenis | null = null;

  settings = { quality: "high" as Quality, refraction: 1, irid: 1, motion: 1, followLight: true };
  pointer = { x: -9999, y: -9999, active: false, sx: 0, sy: 0 };
  scene = 0;
  ladder = 0;
  focus = -1;
  private focusS = -1;
  impact = { x: 0, y: 0, t: -100 };

  textEl: HTMLElement | null = null;
  textOpacity = 1;
  private textDirty = true;
  private textBlur = 10;
  private textSize = { w: 0, h: 0 };

  private listeners = new Set<(f: FrameInfo) => void>();
  private sections: HTMLElement[] = [];
  private ladderEl: HTMLElement | null = null;
  private frameTimes: number[] = [];
  private autoChecked = false;

  // 数据缓冲
  private aR = new Float32Array(MAXG * 4);
  private aS = new Float32Array(MAXG * 4);
  private aM = new Float32Array(MAXG * 4);
  private aT = new Float32Array(MAXG * 4);

  register(el: HTMLElement, o: Partial<GlassOptions>): Entry {
    const e: Entry = { el, o: { ...GLASS_DEFAULT, ...o, tint: (o.tint ?? GLASS_DEFAULT.tint).slice() as GlassOptions["tint"] }, id: this.nextId++ };
    this.entries.push(e);
    this.entries.sort((a, b) => a.o.order - b.o.order || a.id - b.id);
    return e;
  }
  unregister(e: Entry) {
    this.entries = this.entries.filter((x) => x !== e);
  }
  onFrame(fn: (f: FrameInfo) => void) {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  }
  refreshSections() {
    this.sections = Array.from(document.querySelectorAll<HTMLElement>("[data-scene]"));
    this.ladderEl = document.querySelector<HTMLElement>("[data-ladder]");
  }
  markTextDirty() {
    this.textDirty = true;
  }
  scrollTo(target: string | number | HTMLElement, offset = 0) {
    if (this.lenis) this.lenis.scrollTo(target as never, { offset, duration: 1.6 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      el?.scrollIntoView({ behavior: "smooth" });
    }
  }

  start(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) this.settings.motion = 0.25;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse || window.innerWidth < 760) this.settings.quality = "medium";

    try {
      this.lenis = new Lenis({ autoRaf: false, duration: 1.15, smoothWheel: true, wheelMultiplier: 0.95 });
    } catch {
      this.lenis = null;
    }

    const gl = canvas.getContext("webgl2", { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: "high-performance" });
    if (!gl) {
      this.fail();
    } else {
      this.gl = gl;
      try {
        this.initGL();
      } catch (err) {
        console.warn("[glass] init failed", err);
        this.fail();
      }
    }

    window.addEventListener("resize", this.onResize, { passive: true });
    window.visualViewport?.addEventListener("resize", this.onResize);
    window.visualViewport?.addEventListener("scroll", this.onResize);
    window.addEventListener("pointermove", this.onPointer, { passive: true });
    window.addEventListener("pointerdown", this.onPointer, { passive: true });
    document.documentElement.addEventListener("pointerleave", () => (this.pointer.active = false));
    canvas.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
      this.fail();
    });
    this.refreshSections();
    this.onResize();
    const loop = (now: number) => {
      this.raf = requestAnimationFrame(loop);
      this.frame(now);
    };
    this.raf = requestAnimationFrame(loop);
  }

  private fail() {
    this.supported = false;
    this.gl = null;
    document.documentElement.classList.add("no-webgl");
  }

  private compile(type: number, src: string) {
    const gl = this.gl!;
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      const log = gl.getShaderInfoLog(s);
      gl.deleteShader(s);
      throw new Error("shader: " + log);
    }
    return s;
  }
  private program(fs: string) {
    const gl = this.gl!;
    const p = gl.createProgram()!;
    gl.attachShader(p, this.compile(gl.VERTEX_SHADER, VERT));
    gl.attachShader(p, this.compile(gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, "aPos");
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("link: " + gl.getProgramInfoLog(p));
    return p;
  }

  private initGL() {
    const gl = this.gl!;
    this.progBg = this.program(BG_FRAG);
    this.progComp = this.program(COMP_FRAG);
    const names = (p: WebGLProgram, list: string[]) => Object.fromEntries(list.map((n) => [n, gl.getUniformLocation(p, n)]));
    this.uBg = names(this.progBg, ["uRes", "uTime", "uScene", "uLadder", "uFocus", "uImpact", "uPointer", "uPointerOn"]);
    this.uC = names(this.progComp, [
      "uBg", "uTxt", "uRes", "uDpr", "uTime", "uCount", "uR", "uS", "uM", "uT", "uTxtRect", "uTxtMat", "uLight", "uIrid", "uRefrMul",
    ]);
    this.vao = gl.createVertexArray();
    gl.bindVertexArray(this.vao);
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

    this.bgTex = gl.createTexture();
    this.fbo = gl.createFramebuffer();
    this.txtTex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, this.txtTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }

  private qualityParams() {
    const q = this.settings.quality;
    const raw = window.devicePixelRatio || 1;
    if (q === "high") return { dpr: Math.min(raw, 1.75), bg: 0.5 };
    if (q === "medium") return { dpr: Math.min(raw, 1.3), bg: 0.42 };
    return { dpr: Math.min(raw, 1), bg: 0.34 };
  }

  setQuality(q: Quality) {
    this.settings.quality = q;
    this.onResize();
  }

  private onResize = () => {
    const c = this.canvas;
    // 用画布的 CSS 像素对齐 DOM，避免 100vw/滚动条/地址栏造成玻璃错位
    this.vw = c?.clientWidth || window.innerWidth;
    this.vh = c?.clientHeight || window.innerHeight;
    const { dpr, bg } = this.qualityParams();
    this.dpr = dpr;
    this.W = Math.max(1, Math.round(this.vw * dpr));
    this.H = Math.max(1, Math.round(this.vh * dpr));
    this.BW = Math.max(1, Math.round(this.W * bg));
    this.BH = Math.max(1, Math.round(this.H * bg));
    this.textDirty = true;
    this.refreshSections();
    if (!c) return;
    c.width = this.W;
    c.height = this.H;
    const gl = this.gl;
    if (!gl) return;
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, this.BW, this.BH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.bgTex, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  private onPointer = (e: PointerEvent) => {
    this.pointer.x = e.clientX;
    this.pointer.y = e.clientY;
    this.pointer.active = true;
  };

  /* ---------- 文字遮罩：清晰 R / 小模糊 G / 大模糊 B ---------- */
  private buildText() {
    this.textDirty = false;
    const el = this.textEl;
    const gl = this.gl;
    if (!el || !gl) return;
    const r = el.getBoundingClientRect();
    if (r.width < 4 || r.height < 4) return;
    const cs = getComputedStyle(el);
    const fs = parseFloat(cs.fontSize);
    const scale = Math.min(this.dpr, 2048 / r.width);
    const pad = 0;
    const w = Math.round(r.width * scale) + pad * 2;
    const h = Math.round(r.height * scale) + pad * 2;
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    if (!ctx) return;
    const text = (el.getAttribute("data-glass-text") || el.textContent || "").trim();
    const font = `${cs.fontWeight} ${fs * scale}px ${cs.fontFamily}`;
    ctx.font = font;
    const ls = (parseFloat(cs.letterSpacing) || 0) * scale;
    const chars = Array.from(text);
    const widths = chars.map((c) => ctx.measureText(c).width);
    const total = widths.reduce((a, b) => a + b, 0) + ls * (chars.length - 1);
    const m = ctx.measureText(text);
    const asc = m.actualBoundingBoxAscent || fs * scale * 0.8;
    const desc = m.actualBoundingBoxDescent || fs * scale * 0.1;
    let x = (w - total) / 2;
    const y = h / 2 + (asc - desc) / 2;
    ctx.fillStyle = "#fff";
    ctx.textBaseline = "alphabetic";
    chars.forEach((c, i) => {
      ctx.fillText(c, x, y);
      x += widths[i] + ls;
    });
    const img = ctx.getImageData(0, 0, w, h);
    const n = w * h;
    const a = new Float32Array(n);
    for (let i = 0; i < n; i++) a[i] = img.data[i * 4 + 3] / 255;
    const r1 = Math.max(2, Math.round(fs * scale * 0.05));
    const r2 = Math.max(4, Math.round(fs * scale * 0.11));
    const g1 = blur(a, w, h, r1);
    const g2 = blur(a, w, h, r2);
    const out = new Uint8Array(n * 4);
    for (let i = 0; i < n; i++) {
      out[i * 4] = a[i] * 255;
      out[i * 4 + 1] = Math.min(1, g1[i] * 1.0) * 255;
      out[i * 4 + 2] = g2[i] * 255;
      out[i * 4 + 3] = 255;
    }
    gl.bindTexture(gl.TEXTURE_2D, this.txtTex);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, out);
    this.textBlur = r1;
    this.textSize = { w, h };
  }

  /* ---------- 每帧 ---------- */
  private frame(now: number) {
    const dt = Math.min(0.1, (now - this.last) / 1000);
    this.last = now;
    if (this.lenis) this.lenis.raf(now);
    const time = ((now - this.t0) / 1000) * this.settings.motion;
    const vw = this.vw;
    const vh = this.vh;

    // 光标平滑
    const pk = 1 - Math.pow(0.0001, dt);
    if (this.pointer.active) {
      this.pointer.sx += (this.pointer.x - this.pointer.sx) * pk;
      this.pointer.sy += (this.pointer.y - this.pointer.sy) * pk;
    }

    // 章节 → 场景值
    const c = vh * 0.5;
    const band = vh * 0.42;
    let scene = this.scene;
    for (const s of this.sections) {
      const r = s.getBoundingClientRect();
      if (c >= r.top && c < r.bottom) {
        const i = Number(s.dataset.scene || 0);
        const toBottom = r.bottom - c;
        const fromTop = c - r.top;
        scene = i;
        if (toBottom < band) scene = i + 0.5 * (1 - toBottom / band);
        else if (fromTop < band && i > 0) scene = i - 0.5 * (1 - fromTop / band);
        break;
      }
    }
    this.scene = scene;
    if (this.ladderEl) {
      const r = this.ladderEl.getBoundingClientRect();
      this.ladder = clamp(-r.top / Math.max(1, r.height - vh), 0, 1);
    }
    this.focusS += (this.focus - this.focusS) * (1 - Math.pow(0.002, dt));

    const info: FrameInfo = {
      time,
      dt,
      scroll: this.lenis ? this.lenis.scroll : window.scrollY,
      scrollMax: this.lenis ? this.lenis.limit : document.documentElement.scrollHeight - vh,
      scene,
      ladder: this.ladder,
      vw,
      vh,
      pointer: { x: this.pointer.sx, y: this.pointer.sy, active: this.pointer.active },
    };
    this.listeners.forEach((fn) => fn(info));

    const gl = this.gl;
    if (!gl || !this.progBg || !this.progComp) return;

    if (this.textDirty) this.buildText();

    // —— pass 1 ——
    gl.bindVertexArray(this.vao);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo);
    gl.viewport(0, 0, this.BW, this.BH);
    gl.useProgram(this.progBg);
    const u = this.uBg;
    gl.uniform2f(u.uRes, this.BW, this.BH);
    gl.uniform1f(u.uTime, time);
    gl.uniform1f(u.uScene, scene);
    gl.uniform1f(u.uLadder, this.ladder);
    gl.uniform1f(u.uFocus, this.focusS);
    const aspect = vw / vh;
    const ix = ((this.impact.x / vw) - 0.5) * aspect;
    const iy = 0.5 - this.impact.y / vh;
    gl.uniform3f(u.uImpact, ix, iy, (now - this.impact.t) / 1000);
    gl.uniform2f(u.uPointer, this.pointer.sx / vw, 1 - this.pointer.sy / vh);
    gl.uniform1f(u.uPointerOn, this.pointer.active && this.settings.followLight ? 1 : 0);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.generateMipmap(gl.TEXTURE_2D);

    // —— 收集玻璃 ——
    // 全部换算到画布本地坐标：避免 100vw、滚动条、Lenis transform 把玻璃和 DOM 错开
    const canvasRect = this.canvas!.getBoundingClientRect();
    const sx = this.W / Math.max(1, canvasRect.width);
    const sy = this.H / Math.max(1, canvasRect.height);
    const dpr = this.dpr;
    let n = 0;
    for (const e of this.entries) {
      if (n >= MAXG) break;
      const o = e.o;
      if (o.opacity <= 0.002) continue;
      const r = e.el.getBoundingClientRect();
      if (r.width < 1 || r.bottom < canvasRect.top - 40 || r.top > canvasRect.bottom + 40 || r.right < canvasRect.left - 40 || r.left > canvasRect.right + 40) continue;
      const cx = r.left - canvasRect.left + r.width / 2;
      const cy = r.top - canvasRect.top + r.height / 2;
      const hw = (r.width / 2) * sx;
      const hh = (r.height / 2) * sy;
      const k = n * 4;
      this.aR[k] = cx * sx;
      this.aR[k + 1] = (canvasRect.height - cy) * sy;
      this.aR[k + 2] = hw;
      this.aR[k + 3] = hh;
      this.aS[k] = Math.min(o.radius * dpr, Math.min(hw, hh));
      this.aS[k + 1] = Math.min(o.bezel * dpr, Math.min(hw, hh));
      this.aS[k + 2] = 0;
      this.aS[k + 3] = o.merge * dpr;
      this.aM[k] = o.refraction * dpr;
      this.aM[k + 1] = o.frost;
      this.aM[k + 2] = o.opacity;
      this.aM[k + 3] = o.spec;
      this.aT[k] = o.tint[0];
      this.aT[k + 1] = o.tint[1];
      this.aT[k + 2] = o.tint[2];
      this.aT[k + 3] = o.tint[3];
      n++;
    }

    // —— pass 2 ——
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, this.W, this.H);
    gl.useProgram(this.progComp);
    const v = this.uC;
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, this.bgTex);
    gl.uniform1i(v.uBg, 0);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, this.txtTex);
    gl.uniform1i(v.uTxt, 1);
    gl.uniform2f(v.uRes, this.W, this.H);
    gl.uniform1f(v.uDpr, dpr);
    gl.uniform1f(v.uTime, time);
    gl.uniform1i(v.uCount, n);
    gl.uniform4fv(v.uR, this.aR);
    gl.uniform4fv(v.uS, this.aS);
    gl.uniform4fv(v.uM, this.aM);
    gl.uniform4fv(v.uT, this.aT);

    // 光源：指针 或 缓慢环绕
    let lx: number, ly: number;
    if (this.pointer.active && this.settings.followLight) {
      lx = this.pointer.sx;
      ly = this.pointer.sy;
    } else {
      lx = vw * (0.3 + 0.25 * Math.sin(time * 0.15));
      ly = -vh * 0.25 + vh * 0.1 * Math.cos(time * 0.2);
    }
    gl.uniform2f(v.uLight, (lx - canvasRect.left) * sx, (canvasRect.height - (ly - canvasRect.top)) * sy);
    gl.uniform1f(v.uIrid, this.settings.irid);
    gl.uniform1f(v.uRefrMul, this.settings.refraction);

    const te = this.textEl;
    if (te && this.textSize.w > 0) {
      const r = te.getBoundingClientRect();
      if (r.bottom > canvasRect.top && r.top < canvasRect.bottom) {
        const tcx = r.left - canvasRect.left + r.width / 2;
        const tcy = r.top - canvasRect.top + r.height / 2;
        gl.uniform4f(v.uTxtRect, tcx * sx, (canvasRect.height - tcy) * sy, (r.width / 2) * sx, (r.height / 2) * sy);
      } else gl.uniform4f(v.uTxtRect, 0, 0, 0, 0);
      gl.uniform4f(v.uTxtMat, 34, this.textOpacity, this.textBlur, 1.1);
    } else {
      gl.uniform4f(v.uTxtRect, 0, 0, 0, 0);
      gl.uniform4f(v.uTxtMat, 0, 0, 1, 0);
    }
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // 自动降级
    if (!this.autoChecked && now - this.t0 > 1500) {
      this.frameTimes.push(dt);
      if (this.frameTimes.length > 90) {
        this.autoChecked = true;
        const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
        if (avg > 0.028 && this.settings.quality !== "low") {
          this.setQuality(this.settings.quality === "high" ? "medium" : "low");
          this.listeners.forEach(() => void 0);
          window.dispatchEvent(new CustomEvent("glass-quality", { detail: this.settings.quality }));
        }
      }
    }
  }
}

function clamp(x: number, a: number, b: number) {
  return Math.max(a, Math.min(b, x));
}

// 三次盒式模糊 ≈ 高斯
function blur(src: Float32Array, w: number, h: number, r: number) {
  let a = new Float32Array(src);
  let b = new Float32Array(src.length);
  for (let pass = 0; pass < 3; pass++) {
    boxH(a, b, w, h, r);
    boxV(b, a, w, h, r);
  }
  return a;
}
function boxH(s: Float32Array, d: Float32Array, w: number, h: number, r: number) {
  const iarr = 1 / (r + r + 1);
  for (let y = 0; y < h; y++) {
    const row = y * w;
    let acc = 0;
    for (let x = -r - 1; x < r; x++) acc += s[row + Math.min(w - 1, Math.max(0, x))];
    for (let x = 0; x < w; x++) {
      acc += s[row + Math.min(w - 1, x + r)] - s[row + Math.max(0, x - r - 1)];
      d[row + x] = acc * iarr;
    }
  }
}
function boxV(s: Float32Array, d: Float32Array, w: number, h: number, r: number) {
  const iarr = 1 / (r + r + 1);
  for (let x = 0; x < w; x++) {
    let acc = 0;
    for (let y = -r - 1; y < r; y++) acc += s[Math.min(h - 1, Math.max(0, y)) * w + x];
    for (let y = 0; y < h; y++) {
      acc += s[Math.min(h - 1, y + r) * w + x] - s[Math.max(0, y - r - 1) * w + x];
      d[y * w + x] = acc * iarr;
    }
  }
}

export const engine = new GlassEngine();
