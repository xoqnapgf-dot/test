import type { Action, BrushState, Chapter, Pt, Script } from "./types";
import {
  BrushKit,
  drawStamps,
  makeRuntime,
  strokeEase,
  type StrokeRuntime,
} from "./brush";
import {
  P,
  TAU,
  bbox,
  clamp,
  dist,
  easeInOut,
  easeOut,
  lerp,
  pointInPoly,
} from "./geometry";
import { gauss, mulberry32 } from "./rng";
import { REST } from "./logo";

interface Dot {
  x: number;
  y: number;
  r: number;
  a: number;
  rot: number;
  elong: number;
}

interface Item {
  a: Action;
  idx: number;
  chapterIndex: number;
  tStart: number;
  start: number;
  end: number;
  dur: number;
  from: Pt;
  to: Pt;
  endPos: Pt;
  liftScale: number;
  rt?: StrokeRuntime;
  dots?: Dot[];
  drawn: number;
  committed: boolean;
}

export interface TimelineState {
  chapterIndex: number;
  itemIndex: number;
  brush: BrushState;
  seal?: { x: number; y: number; size: number; p: number };
}

export interface ChapterRange {
  chapter: Chapter;
  start: number;
  end: number;
}

const isRest = (p: Pt) => Math.abs(p.x - REST.x) < 1 && Math.abs(p.y - REST.y) < 1;

export class Timeline {
  readonly items: Item[] = [];
  readonly total: number;
  readonly chapters: Chapter[];
  readonly chapterRanges: ChapterRange[];
  private cursor = 0;
  private lastT = -1;
  onSealImpact?: () => void;

  constructor(
    script: Script,
    private ink: HTMLCanvasElement,
    private ctx: CanvasRenderingContext2D,
    private scale: number,
    private kit: BrushKit,
    private sealImg: HTMLCanvasElement,
  ) {
    this.chapters = script.chapters;
    let t = 0;
    let prev: Pt = REST;
    let prevChapter = -1;
    let prevRest = true;
    let prevDip = false;

    script.actions.forEach((a, idx) => {
      const chapterIndex = Math.max(
        0,
        script.chapters.findIndex((c) => c.id === a.chapter),
      );
      const item: Item = {
        a,
        idx,
        chapterIndex,
        tStart: 0,
        start: 0,
        end: 0,
        dur: 0,
        from: prev,
        to: prev,
        endPos: prev,
        liftScale: 1,
        drawn: 0,
        committed: false,
      };
      let pos0 = prev,
        pos1 = prev;
      switch (a.kind) {
        case "stroke": {
          item.rt = makeRuntime(a);
          pos0 = a.pts[0];
          pos1 = a.pts[a.pts.length - 1];
          item.dur = clamp(item.rt.sampler.total / a.speed, 0.08, 7);
          break;
        }
        case "splatter": {
          item.dots = makeSplatter(a.origin, a.dir, a.count, a.spread, a.reach, a.size, a.seed);
          pos0 = a.origin;
          pos1 = P(a.origin.x + a.dir.x * a.reach * 0.35, a.origin.y + a.dir.y * a.reach * 0.35);
          item.dur = a.dur;
          break;
        }
        case "stipple": {
          item.dots = makeStipple(a.poly, a.count, a.size, a.alpha, a.seed, a.mode === "erase", a.falloff);
          if (item.dots.length) {
            pos0 = item.dots[0];
            pos1 = item.dots[item.dots.length - 1];
          }
          item.dur = a.dur;
          break;
        }
        case "seal": {
          pos0 = REST;
          pos1 = REST;
          item.dur = a.dur;
          break;
        }
        case "hold": {
          pos0 = a.at ?? prev;
          pos1 = pos0;
          item.dur = a.dur;
          break;
        }
      }
      const d = dist(prev, pos0);
      let travel: number;
      if (a.kind === "hold" && a.at) travel = clamp(d / 900, 0.3, 1.2);
      else if (prevRest || prevDip) travel = clamp(d / 900, 0.45, 1.4);
      else travel = clamp(d / 1600, 0.06, 0.45);
      if (chapterIndex !== prevChapter && idx > 0 && !prevRest && !prevDip) travel += 0.5;
      if (d < 0.5) travel = a.kind === "hold" ? 0 : Math.min(travel, 0.08);

      item.from = prev;
      item.to = pos0;
      item.endPos = pos1;
      item.liftScale = clamp(d / 260, 0.3, 1);
      item.tStart = t;
      item.start = t + travel;
      item.end = item.start + item.dur;
      t = item.end;
      prev = pos1;
      prevChapter = chapterIndex;
      prevRest = isRest(pos1);
      prevDip = a.kind === "hold" && !!a.at && !prevRest;
      this.items.push(item);
    });
    this.total = t;

    this.chapterRanges = script.chapters.map((chapter, ci) => {
      const its = this.items.filter((it) => it.chapterIndex === ci);
      return {
        chapter,
        start: its.length ? its[0].tStart : 0,
        end: its.length ? its[its.length - 1].end : 0,
      };
    });
  }

  reset() {
    const c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalCompositeOperation = "source-over";
    c.globalAlpha = 1;
    c.clearRect(0, 0, this.ink.width, this.ink.height);
    for (const it of this.items) {
      if (it.rt) it.rt.nextIndex = 0;
      it.drawn = 0;
      it.committed = false;
    }
    this.cursor = 0;
    this.lastT = -1;
  }

  /** 把墨层推进（或回退重绘）到时刻 t */
  renderTo(t: number) {
    if (t < this.lastT) this.reset();
    for (let i = this.cursor; i < this.items.length; i++) {
      const it = this.items[i];
      if (it.start > t) break;
      const p = it.dur > 0 ? clamp((t - it.start) / it.dur, 0, 1) : 1;
      this.drawItem(it, p);
      if (p >= 1) this.cursor = i + 1;
      else break;
    }
    this.lastT = t;
  }

  private drawItem(it: Item, p: number) {
    const a = it.a;
    const c = this.ctx;
    const k = this.scale;
    if (a.kind === "stroke" && it.rt) {
      const total = it.rt.sampler.total;
      const target = p >= 1 ? total + it.rt.spacing * 2 : total * strokeEase(a.profile, p);
      if (a.clip) {
        c.save();
        c.setTransform(k, 0, 0, k, 0, 0);
        c.beginPath();
        for (const poly of a.clip) {
          poly.forEach((pt, i) => (i ? c.lineTo(pt.x, pt.y) : c.moveTo(pt.x, pt.y)));
          c.closePath();
        }
        c.clip();
        drawStamps(c, k, this.kit, a, it.rt, target);
        c.restore();
      } else {
        drawStamps(c, k, this.kit, a, it.rt, target);
      }
    } else if ((a.kind === "stipple" || a.kind === "splatter") && it.dots) {
      const n = p >= 1 ? it.dots.length : Math.floor(p * it.dots.length);
      if (n > it.drawn) {
        const erase = a.kind === "stipple" && a.mode === "erase";
        c.setTransform(k, 0, 0, k, 0, 0);
        c.globalCompositeOperation = erase ? "destination-out" : "source-over";
        for (let j = it.drawn; j < n; j++) {
          const d = it.dots[j];
          c.fillStyle = `rgba(16,14,12,${d.a})`;
          c.beginPath();
          if (d.elong > 1.05) c.ellipse(d.x, d.y, d.r * d.elong, d.r, d.rot, 0, TAU);
          else c.arc(d.x, d.y, d.r, 0, TAU);
          c.fill();
        }
        c.globalCompositeOperation = "source-over";
        it.drawn = n;
      }
    } else if (a.kind === "seal") {
      if (p >= 0.45 && !it.committed) {
        c.setTransform(k, 0, 0, k, 0, 0);
        c.globalAlpha = 0.96;
        c.drawImage(this.sealImg, a.x - a.size / 2, a.y - a.size / 2, a.size, a.size);
        c.globalAlpha = 1;
        it.committed = true;
        this.onSealImpact?.();
      }
    }
  }

  private findItem(t: number): number {
    const items = this.items;
    let lo = 0,
      hi = items.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (items[mid].tStart <= t) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }

  state(t: number): TimelineState {
    const i = this.findItem(t);
    const it = this.items[i];
    const a = it.a;
    const brush: BrushState = {
      x: it.to.x,
      y: it.to.y,
      painting: false,
      lift: 0,
      speed: 0,
      width: a.kind === "stroke" ? a.width : 6,
      mode: a.kind === "stroke" ? a.mode : "ink",
      resting: false,
      hidden: false,
      angle: 0,
    };
    const st: TimelineState = { chapterIndex: it.chapterIndex, itemIndex: i, brush };

    if (t < it.start) {
      // 移笔
      const span = it.start - it.tStart;
      const u = span > 0 ? clamp((t - it.tStart) / span, 0, 1) : 1;
      const e = easeInOut(u);
      brush.x = lerp(it.from.x, it.to.x, e);
      brush.y = lerp(it.from.y, it.to.y, e);
      let lift = Math.sin(Math.PI * u) * it.liftScale;
      if (isRest(it.to)) lift = Math.max(lift, u);
      if (isRest(it.from)) lift = Math.max(lift, 1 - u);
      brush.lift = lift;
      brush.angle = Math.atan2(it.to.y - it.from.y, it.to.x - it.from.x);
      brush.speed = span > 0 ? dist(it.from, it.to) / span : 0;
      brush.resting = isRest(it.to) && u > 0.97;
      return st;
    }

    const p = it.dur > 0 ? clamp((t - it.start) / it.dur, 0, 1) : 1;
    switch (a.kind) {
      case "stroke": {
        const rt = it.rt!;
        const total = rt.sampler.total;
        const e = strokeEase(a.profile, p);
        const pt = rt.sampler.at(total * e);
        brush.x = pt.x;
        brush.y = pt.y;
        brush.angle = pt.angle;
        brush.painting = p < 1;
        const e2 = strokeEase(a.profile, Math.max(0, p - 0.02));
        brush.speed = (total * (e - e2)) / (0.02 * it.dur);
        break;
      }
      case "splatter": {
        const q = Math.min(1, p * 2.5);
        const eo = easeOut(q);
        brush.x = a.origin.x + a.dir.x * a.reach * 0.35 * eo;
        brush.y = a.origin.y + a.dir.y * a.reach * 0.35 * eo;
        brush.painting = q < 1;
        brush.lift = q < 1 ? 0.12 : 0.5;
        brush.speed = q < 1 ? 1800 * (1 - q) : 0;
        brush.width = a.size * 2;
        brush.angle = Math.atan2(a.dir.y, a.dir.x);
        break;
      }
      case "stipple": {
        const dots = it.dots!;
        if (dots.length) {
          const idx = Math.min(dots.length - 1, Math.floor(p * dots.length));
          const d = dots[idx];
          brush.x = d.x;
          brush.y = d.y;
          brush.painting = p < 1;
          brush.lift = 0.22 * Math.abs(Math.sin(p * dots.length * 0.5));
          brush.speed = 400;
          brush.width = a.size * 3;
          brush.mode = a.mode;
        }
        break;
      }
      case "seal": {
        brush.x = REST.x;
        brush.y = REST.y;
        brush.resting = true;
        brush.lift = 1;
        st.seal = { x: a.x, y: a.y, size: a.size, p };
        break;
      }
      case "hold": {
        const at = a.at ?? it.from;
        brush.resting = isRest(at);
        if (brush.resting) {
          brush.x = at.x;
          brush.y = at.y;
          brush.lift = 1;
        } else {
          // 蘸墨：笔尖在墨池里轻转两下
          const w = p * Math.PI * 2;
          brush.x = at.x + Math.sin(w * 1.5) * 9;
          brush.y = at.y + Math.cos(w) * 5;
          brush.lift = 0.05 + 0.2 * Math.abs(Math.sin(w));
          brush.angle = w;
        }
        break;
      }
    }
    return st;
  }
}

function makeStipple(
  poly: Pt[],
  count: number,
  size: number,
  alpha: number,
  seed: number,
  erase: boolean,
  falloff?: { from: Pt; to: Pt },
): Dot[] {
  const rng = mulberry32(seed);
  const bb = bbox(poly);
  const out: (Dot & { k: number })[] = [];
  let tries = 0;
  let fx = 0,
    fy = 0,
    fl = 1;
  if (falloff) {
    fx = falloff.to.x - falloff.from.x;
    fy = falloff.to.y - falloff.from.y;
    fl = fx * fx + fy * fy || 1;
  }
  while (out.length < count && tries < count * 40) {
    tries++;
    const x = bb.minX + rng() * (bb.maxX - bb.minX);
    const y = bb.minY + rng() * (bb.maxY - bb.minY);
    if (!pointInPoly(P(x, y), poly)) continue;
    if (falloff) {
      const proj = ((x - falloff.from.x) * fx + (y - falloff.from.y) * fy) / fl;
      const w = 1 - clamp(proj, 0, 1);
      if (rng() > w * w * 0.92 + 0.04) continue;
    }
    out.push({
      x,
      y,
      r: size * (0.45 + rng() * 0.9),
      a: erase ? 1 : alpha * (0.45 + rng() * 0.65),
      rot: 0,
      elong: 1,
      k: x + 0.35 * y + (rng() - 0.5) * 34,
    });
  }
  out.sort((u, v) => u.k - v.k);
  return out;
}

function makeSplatter(
  origin: Pt,
  dir: Pt,
  count: number,
  spread: number,
  reach: number,
  size: number,
  seed: number,
): Dot[] {
  const rng = mulberry32(seed);
  const dl = Math.hypot(dir.x, dir.y) || 1;
  const dx = dir.x / dl,
    dy = dir.y / dl;
  const out: (Dot & { k: number })[] = [];
  for (let i = 0; i < count; i++) {
    const t = Math.pow(rng(), 1.6);
    const d = t * reach;
    const lateral = gauss(rng) * spread * (0.25 + t * 0.75);
    const x = origin.x + dx * d - dy * lateral;
    const y = origin.y + dy * d + dx * lateral;
    const elong = rng() < 0.3 ? 1.6 + rng() * 1.6 : 1;
    out.push({
      x,
      y,
      r: Math.max(0.5, size * (0.22 + rng() * 0.78) * (1 - t * 0.55)),
      a: 0.8 + rng() * 0.2,
      rot: Math.atan2(dy, dx) + (rng() - 0.5) * 0.5,
      elong,
      k: d + (rng() - 0.5) * 20,
    });
  }
  // 几滴大墨点落在起点附近
  for (let i = 0; i < 3; i++) {
    out.push({
      x: origin.x + (rng() - 0.5) * 16 + dx * 8,
      y: origin.y + (rng() - 0.5) * 16 + dy * 8,
      r: size * (0.9 + rng() * 0.5),
      a: 0.95,
      rot: 0,
      elong: 1,
      k: -5,
    });
  }
  out.sort((u, v) => u.k - v.k);
  return out;
}
