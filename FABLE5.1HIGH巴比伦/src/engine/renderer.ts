import { Item, Region, Stroke, W, H } from "./core";
import { buildBabylon, BuiltScene, cam, PALETTE } from "./babylon";
import { schedule, cameraAt, PHASE, actById, TOTAL } from "./director";
import { makePaper, makeGraphitePattern, drawStrokePart, drawRegionLayers, pointAt, PAPER_RGB } from "./paint";
import { P, RGB, RNG, clamp, clamp01, easeInOut, easeOut, lerp, rgba, smoothstep } from "./math";

export interface ToolState {
  type: "none" | "pencil" | "brush";
  x: number;
  y: number;
  drawing: boolean;
  speed: number; // world px / s
  color: RGB;
  ink: boolean;
}

interface Layer {
  c: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
}


export class Renderer {
  scene: BuiltScene;
  items: Item[];
  progress: Float64Array;
  cursor = 0;
  lastT = -1;
  k = 1; // world → layer pixel scale
  Dw = 1;
  Dh = 1;
  paper!: HTMLCanvasElement;
  wc!: Layer;
  pencil!: Layer;
  cons!: Layer;
  ink!: Layer;
  graphite!: CanvasPattern;
  tool: ToolState = { type: "none", x: 0, y: 0, drawing: false, speed: 0, color: [0, 0, 0], ink: false };
  private lastToolPos: P | null = null;
  private sparkles: { p: P; ph: number; s: number }[] = [];
  private ctx: CanvasRenderingContext2D;
  frameCount = 0;

  constructor(public canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext("2d", { alpha: false })!;
    this.scene = buildBabylon();
    this.items = schedule(this.scene.builder.groups);
    this.progress = new Float64Array(this.items.length);
    const r = new RNG(515);
    for (let i = 0; i < 70; i++) {
      const x = r.range(-330, 330),
        z = r.range(84, 146);
      this.sparkles.push({ p: cam.project(x, 0, z), ph: r.range(0, 6.28), s: r.range(0.18, 0.45) * cam.scale(z) });
    }
  }

  get strokeCount() {
    return this.items.filter((i) => i.kind === "stroke").length;
  }
  get regionCount() {
    return this.items.filter((i) => i.kind === "region").length;
  }

  // ---------------- layers ----------------
  resize(cssW: number, cssH: number, dpr: number) {
    const Dw = Math.max(2, Math.round(cssW * dpr)),
      Dh = Math.max(2, Math.round(cssH * dpr));
    if (Dw === this.Dw && Dh === this.Dh && this.wc) return;
    this.Dw = Dw;
    this.Dh = Dh;
    this.canvas.width = Dw;
    this.canvas.height = Dh;
    // internal scale: enough for 1.5× zoom at device resolution, capped for memory
    const fit = Math.min(Dw / W, Dh / H);
    let k = clamp(fit * 1.5, 0.7, 2.0);
    if (W * k * H * k > 9.5e6) k = Math.sqrt(9.5e6 / (W * H));
    this.k = k;
    const mk = (): Layer => {
      const c = document.createElement("canvas");
      c.width = Math.round(W * k);
      c.height = Math.round(H * k);
      const ctx = c.getContext("2d")!;
      return { c, ctx };
    };
    this.wc = mk();
    this.pencil = mk();
    this.cons = mk();
    this.ink = mk();
    this.paper = makePaper(Math.round(W * k), Math.round(H * k));
    this.graphite = makeGraphitePattern(this.pencil.ctx, k);
    this.rebuild(Math.max(0, this.lastT));
  }

  private clearLayers() {
    for (const l of [this.wc, this.pencil, this.cons, this.ink]) l.ctx.clearRect(0, 0, l.c.width, l.c.height);
    this.progress.fill(0);
    this.cursor = 0;
  }

  rebuild(t: number) {
    this.clearLayers();
    this.lastT = -1;
    this.advance(t);
    this.lastT = t;
  }

  /** incremental drawing of everything that should be visible at time t */
  advance(t: number) {
    const items = this.items;
    const sc = { ctx: this.pencil.ctx, scale: this.k, graphite: this.graphite };
    const scCons = { ctx: this.cons.ctx, scale: this.k, graphite: this.graphite };
    const scInk = { ctx: this.ink.ctx, scale: this.k, graphite: this.graphite };
    const rc = { ctx: this.wc.ctx, scale: this.k };
    let i = this.cursor;
    let cursorAdvanced = true;
    for (; i < items.length; i++) {
      const it = items[i];
      if (it.t0 > t) break;
      const dur = it.t1 - it.t0 || 1e-3;
      const u = clamp01((t - it.t0) / dur);
      if (it.kind === "stroke") {
        const target = u >= 1 ? it.len : it.len * u;
        const from = this.progress[i];
        if (target > from) {
          const ctxSel = it.style === "construction" ? scCons : it.style === "ink" || it.style === "inkLight" ? scInk : sc;
          drawStrokePart(ctxSel, it, from, target);
          this.progress[i] = target;
        }
        if (target < it.len) cursorAdvanced = false;
      } else {
        const target = u >= 1 ? it.layers : Math.floor(it.layers * easeOut(u));
        const from = this.progress[i];
        if (target > from) {
          drawRegionLayers(rc, it, from, target);
          this.progress[i] = target;
        }
        if (target < it.layers) cursorAdvanced = false;
      }
      if (cursorAdvanced) this.cursor = i + 1;
    }
  }

  setTime(t: number) {
    if (t < this.lastT - 0.001) this.rebuild(t);
    else this.advance(t);
    this.updateTool(t);
    this.lastT = t;
  }

  // ---------------- tool tracking ----------------
  private updateTool(t: number) {
    const items = this.items;
    // find current item (binary search on t0)
    let lo = 0,
      hi = items.length - 1,
      idx = -1;
    while (lo <= hi) {
      const mid = (lo + hi) >> 1;
      if (items[mid].t0 <= t) {
        idx = mid;
        lo = mid + 1;
      } else hi = mid - 1;
    }
    const prevPos = this.lastToolPos;
    let pos: P | null = null;
    let drawing = false;
    let type: ToolState["type"] = "none";
    let color: RGB = [60, 60, 60];
    let ink = false;
    const posOf = (it: Item, u: number): P => {
      if (it.kind === "stroke") return pointAt(it, it.len * u);
      // brush zigzag over the region bbox
      const r = it as Region;
      const bw = r.bb.x1 - r.bb.x0,
        bh = r.bb.y1 - r.bb.y0;
      const lines = clamp(Math.round(bh / 26), 1, 14);
      const v = u * lines;
      const row = Math.floor(v),
        f = v - row;
      const x = r.bb.x0 + bw * (row % 2 === 0 ? f : 1 - f);
      const y = r.bb.y0 + (bh * (row + f)) / lines;
      return [x, y];
    };
    if (idx >= 0) {
      const it = items[idx];
      type = it.kind === "stroke" ? ((it as Stroke).style === "ink" || (it as Stroke).style === "inkLight" ? "brush" : "pencil") : "brush";
      if (it.kind === "stroke") {
        ink = (it as Stroke).style === "ink" || (it as Stroke).style === "inkLight";
        color = (it as Stroke).color ?? [60, 50, 60];
      } else color = (it as Region).color;
      if (t <= it.t1) {
        pos = posOf(it, clamp01((t - it.t0) / (it.t1 - it.t0 || 1e-3)));
        drawing = true;
      } else {
        // travelling to the next item
        const next = items[idx + 1];
        const endP = posOf(it, 1);
        if (next && next.t0 - it.t1 < 3) {
          const u = easeInOut((t - it.t1) / (next.t0 - it.t1 || 1e-3));
          const sp = posOf(next, 0);
          pos = [lerp(endP[0], sp[0], u), lerp(endP[1], sp[1], u)];
          type = next.kind === "stroke" ? ((next as Stroke).style === "ink" || (next as Stroke).style === "inkLight" ? "brush" : "pencil") : "brush";
        } else {
          // hand leaves after a moment
          const u = clamp01((t - it.t1) / 1.2);
          pos = [endP[0] + 260 * easeInOut(u), endP[1] + 420 * easeInOut(u)];
          if (u >= 1) type = "none";
        }
      }
    }
    if (t < 1.2) type = "none";
    // the pencil comes in from the lower right at the start
    if (type !== "none" && t < 2.6 && pos) {
      const u = easeOut(clamp01((t - 1.2) / 1.4));
      pos = [lerp(pos[0] + 500, pos[0], u), lerp(pos[1] + 500, pos[1], u)];
    }
    // during transition act the pencil is put down and the brush picked up
    const tr = actById("transition");
    if (t > tr.t0 && t < tr.t1) {
      const u = (t - tr.t0) / (tr.t1 - tr.t0);
      if (u < 0.45) {
        type = "pencil";
        const e = easeInOut(u / 0.45);
        pos = [lerp(prevPos?.[0] ?? 1500, 1750, e), lerp(prevPos?.[1] ?? 900, 1150, e)];
      } else {
        type = "none";
      }
    }
    let speed = 0;
    if (pos && prevPos && drawing) {
      const d = Math.hypot(pos[0] - prevPos[0], pos[1] - prevPos[1]);
      speed = d / Math.max(1 / 240, t - this.lastT || 1 / 60);
    }
    this.tool = { type, x: pos?.[0] ?? 0, y: pos?.[1] ?? 0, drawing: drawing && type !== "none", speed: Math.min(speed, 6000), color, ink };
    this.lastToolPos = pos;
  }

  // ---------------- composition ----------------
  render(t: number, wall: number) {
    const { ctx, Dw, Dh } = this;
    this.frameCount++;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#231d19";
    ctx.fillRect(0, 0, Dw, Dh);
    let fit = Math.min(Dw / W, Dh / H);
    // portrait screens: let the paper be larger than the viewport and pan inside it
    if (Dh > Dw) fit = Math.max(fit, (Dh * 0.6) / H);
    const c = cameraAt(t);
    // tiny breathing drift after the finale pull-out
    let z = c.z,
      cx = c.cx,
      cy = c.cy;
    if (t > 134) {
      const u = smoothstep(134, 152, t);
      z += 0.025 * u + Math.sin(wall * 0.11) * 0.004 * u;
      cx += Math.sin(wall * 0.07) * 6 * u;
      cy += Math.cos(wall * 0.05) * 4 * u;
    }
    const s = fit * z;
    // clamp camera so that the viewport stays inside the paper where possible
    const hw = Dw / 2 / s,
      hh = Dh / 2 / s;
    if (hw * 2 <= W) cx = clamp(cx, hw, W - hw);
    else cx = W / 2;
    if (hh * 2 <= H) cy = clamp(cy, hh, H - hh);
    else cy = H / 2;
    ctx.translate(Dw / 2, Dh / 2);
    ctx.scale(s, s);
    ctx.translate(-cx, -cy);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "medium";

    // paper with a soft shadow on the desk
    // cheap soft shadow: a few expanding translucent rects (no per-frame blur)
    for (let i = 6; i >= 1; i--) {
      const e = (i * 7) / z;
      ctx.fillStyle = `rgba(0,0,0,${0.06 + (6 - i) * 0.015})`;
      ctx.fillRect(-e, -e + 8 / z, W + 2 * e, H + 2 * e);
    }
    ctx.drawImage(this.paper, 0, 0, W, H);

    // pigment layers
    ctx.globalCompositeOperation = "multiply";
    ctx.drawImage(this.wc.c, 0, 0, W, H);
    // construction lines fade during the transition
    const tr = actById("transition");
    const consA = 1 - 0.72 * smoothstep(tr.t0 + 0.3, tr.t1 - 0.5, t);
    ctx.globalAlpha = consA;
    ctx.drawImage(this.cons.c, 0, 0, W, H);
    ctx.globalAlpha = 1 - 0.12 * smoothstep(PHASE.transitionEnd, PHASE.washEnd, t);
    ctx.drawImage(this.pencil.c, 0, 0, W, H);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    ctx.drawImage(this.ink.c, 0, 0, W, H);

    // living water sparkles after the highlights are in
    const sparkA = smoothstep(PHASE.detailEnd - 2, PHASE.detailEnd + 3, t);
    if (sparkA > 0) {
      for (const sp of this.sparkles) {
        const tw = 0.5 + 0.5 * Math.sin(wall * 1.7 * sp.s + sp.ph);
        const a = sparkA * Math.pow(tw, 3) * 0.75;
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(255,250,235,${a})`;
        ctx.beginPath();
        ctx.ellipse(sp.p[0], sp.p[1], sp.s * 1.6, sp.s * 0.3 + 0.4, 0, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    this.drawInscription(ctx, t);
    this.drawTool(ctx, t, wall);
  }

  private drawInscription(ctx: CanvasRenderingContext2D, t: number) {
    const start = 140.2;
    if (t < start) return;
    const chars = ["巴", "比", "倫"];
    const x = 1808,
      y0 = 96,
      size = 78;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `${size}px "Kaiti SC","STKaiti","KaiTi","BiauKai","Noto Serif CJK SC","Noto Serif SC","Songti SC","SimSun",serif`;
    chars.forEach((ch, i) => {
      const u = clamp01((t - start - i * 0.9) / 1.3);
      if (u <= 0) return;
      const e = easeOut(u);
      ctx.globalAlpha = e * 0.92;
      // ink bleed: blurred underlay then crisp
      ctx.shadowColor = rgba(PALETTE.INK, 0.5);
      ctx.shadowBlur = 6 * (1 - e) + 2;
      ctx.fillStyle = rgba(PALETTE.INK, 1);
      const sc = 1.12 - 0.12 * e;
      ctx.save();
      ctx.translate(x, y0 + i * (size + 10));
      ctx.scale(sc, sc);
      ctx.fillText(ch, 0, 0);
      ctx.restore();
    });
    // small vertical subtitle
    const u2 = clamp01((t - start - 3.4) / 1.6);
    if (u2 > 0) {
      ctx.shadowBlur = 0;
      ctx.globalAlpha = u2 * 0.8;
      ctx.font = `22px "Kaiti SC","STKaiti","KaiTi","Noto Serif CJK SC","Noto Serif SC","Songti SC",serif`;
      const sub = "尼布甲尼撒二世時  約前五七五年";
      const sx = x - 62;
      [...sub].forEach((ch, i) => {
        if (ch === " ") return;
        ctx.fillText(ch, sx, 70 + i * 23);
      });
      ctx.font = `15px "Georgia","Times New Roman",serif`;
      ctx.globalAlpha = u2 * 0.6;
      ctx.save();
      ctx.translate(x + 58, 70);
      ctx.rotate(Math.PI / 2);
      ctx.textAlign = "left";
      ctx.fillText("BABYLON · c. 575 BCE · drawn live in the browser", 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  private drawTool(ctx: CanvasRenderingContext2D, t: number, wall: number) {
    const tl = this.tool;
    if (tl.type === "none") return;
    const lift = tl.drawing ? 0 : 1;
    const ang = -0.95; // radians, tool body goes up-right
    const wob = tl.drawing ? Math.sin(wall * 37) * 0.6 : 0;
    ctx.save();
    ctx.translate(tl.x + wob, tl.y);
    // shadow
    ctx.save();
    ctx.translate(10 + lift * 10, 14 + lift * 16);
    ctx.rotate(ang);
    ctx.fillStyle = `rgba(40,30,20,${0.16 - lift * 0.07})`;
    ctx.beginPath();
    ctx.ellipse(90, 0, 100, 7 + lift * 3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.translate(0, -lift * 18);
    ctx.rotate(ang);
    if (tl.type === "pencil") {
      // graphite tip
      ctx.fillStyle = "#2b2730";
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(9, -2.6);
      ctx.lineTo(9, 2.6);
      ctx.closePath();
      ctx.fill();
      // wood cone
      const wg = ctx.createLinearGradient(0, -7, 0, 7);
      wg.addColorStop(0, "#e9cfa4");
      wg.addColorStop(0.5, "#d8b483");
      wg.addColorStop(1, "#b48c5a");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(8, -2.4);
      ctx.lineTo(30, -7);
      ctx.lineTo(30, 7);
      ctx.lineTo(8, 2.4);
      ctx.closePath();
      ctx.fill();
      // body (hexagonal: three visible facets)
      const bg = ctx.createLinearGradient(0, -7, 0, 7);
      bg.addColorStop(0, "#f2c75a");
      bg.addColorStop(0.34, "#e2ae35");
      bg.addColorStop(0.35, "#c9931f");
      bg.addColorStop(0.67, "#c9931f");
      bg.addColorStop(0.68, "#a8771a");
      bg.addColorStop(1, "#9a6c15");
      ctx.fillStyle = bg;
      ctx.fillRect(30, -7, 150, 14);
      ctx.fillStyle = "rgba(30,20,10,0.55)";
      ctx.font = "7px Georgia, serif";
      ctx.textBaseline = "middle";
      ctx.fillText("BABYLON  2B", 70, 0.5);
      // ferrule
      const fg = ctx.createLinearGradient(0, -7, 0, 7);
      fg.addColorStop(0, "#e8e8ea");
      fg.addColorStop(0.5, "#9a9ca3");
      fg.addColorStop(1, "#6b6d74");
      ctx.fillStyle = fg;
      ctx.fillRect(180, -7.4, 16, 14.8);
      ctx.fillStyle = "rgba(0,0,0,0.25)";
      ctx.fillRect(184, -7.4, 1.5, 14.8);
      ctx.fillRect(190, -7.4, 1.5, 14.8);
      // eraser
      ctx.fillStyle = "#e9a3a0";
      ctx.beginPath();
      ctx.roundRect(196, -6.6, 14, 13.2, 3);
      ctx.fill();
    } else {
      // brush: bristles → ferrule → handle
      const col = tl.ink ? "#2a2024" : rgba(tl.color, 1);
      const bg = ctx.createLinearGradient(0, 0, 34, 0);
      bg.addColorStop(0, col);
      bg.addColorStop(0.55, tl.ink ? "#3a2f2e" : rgba(tl.color, 0.85));
      bg.addColorStop(1, "#c9b48c");
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(14, -7, 34, -6.5);
      ctx.lineTo(34, 6.5);
      ctx.quadraticCurveTo(14, 7, 0, 0);
      ctx.closePath();
      ctx.fill();
      // wet sheen
      ctx.fillStyle = "rgba(255,255,255,0.18)";
      ctx.beginPath();
      ctx.moveTo(4, -1.5);
      ctx.quadraticCurveTo(16, -5, 30, -4.5);
      ctx.lineTo(30, -2.5);
      ctx.quadraticCurveTo(16, -3, 4, -0.5);
      ctx.fill();
      const fg = ctx.createLinearGradient(0, -7, 0, 7);
      fg.addColorStop(0, "#f0d79a");
      fg.addColorStop(0.5, "#b9892f");
      fg.addColorStop(1, "#7a5718");
      ctx.fillStyle = fg;
      ctx.fillRect(34, -7.5, 26, 15);
      const hg = ctx.createLinearGradient(0, -6, 0, 6);
      hg.addColorStop(0, "#7a4a2a");
      hg.addColorStop(0.5, "#4a2a16");
      hg.addColorStop(1, "#2e190c");
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.moveTo(60, -6.5);
      ctx.lineTo(230, -3.5);
      ctx.lineTo(230, 3.5);
      ctx.lineTo(60, 6.5);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
    void t;
  }
}

export { TOTAL, PAPER_RGB };
