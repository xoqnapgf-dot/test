import { useSyncExternalStore } from "react";
import { chapters, PART1_COUNT } from "../content/story";

/*
 * 全书的“深度”：上卷下行 0 → 50 m，下卷上行 50 → 0 m。
 * 章节是停靠站；阅读位置在两站之间按滚动比例换算成深度。
 */

export interface Stop {
  id: string;
  num: string;
  title: string;
  depth: number;
  /** 上行井（下卷） */
  up: boolean;
}

const part1 = chapters.slice(0, PART1_COUNT);
const part2 = chapters.slice(PART1_COUNT);

export const stops: Stop[] = [
  { id: "cover", num: "〇", title: "入口", depth: 0, up: false },
  ...part1.map((c) => ({ id: c.id, num: c.num, title: c.title, depth: c.depth, up: false })),
  { id: "part2", num: "卷", title: "下卷 · 上行", depth: 50, up: true },
  ...part2.map((c) => ({ id: c.id, num: c.num, title: c.title, depth: c.depth, up: true })),
  { id: "facts", num: "考", title: "出口 · 考据", depth: 0, up: true },
];

/** 井底那一段（第五章 → 下卷扉页）的起点下标：深度都是 50，车厢沿井底从下行井横移到上行井 */
export const BOTTOM_SEG = stops.findIndex((s) => s.id === "part2") - 1;

export interface Snapshot {
  depth: number; // 当前阅读位置换算的深度（米）
  currentId: string;
  seg: number; // 当前所在的区间下标（stops[seg] → stops[seg+1]）
  t: number; // 区间内进度 0—1
  up: boolean; // 是否已进入上行
}

let snap: Snapshot = { depth: 0, currentId: "cover", seg: 0, t: 0, up: false };
const listeners = new Set<() => void>();
let raf = 0;
let bound = false;
let hashSync = false;

/** 地址栏的 # 跟着读到的章节走：中途刷新、复制链接，都落在当前这一章 */
export function enableHashSync() {
  hashSync = true;
}

function syncHash(id: string) {
  if (!hashSync || !history.replaceState) return;
  const want = id === "cover" ? "" : `#${id}`;
  if (location.hash === want) return;
  try {
    history.replaceState(null, "", want || location.pathname + location.search);
  } catch {
    /* ignore */
  }
}

function measure(): Snapshot {
  const vh = window.innerHeight || 1;
  const line = window.scrollY + vh * 0.32; // 阅读线
  const anchors = stops
    .map((s, i) => {
      const el = document.getElementById(s.id);
      if (!el) return null;
      return { s, i, top: el.getBoundingClientRect().top + window.scrollY };
    })
    .filter((a): a is { s: Stop; i: number; top: number } => !!a);
  if (!anchors.length) return snap;

  const atBottom = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
  if (atBottom) {
    const last = anchors[anchors.length - 1];
    return { depth: last.s.depth, currentId: last.s.id, seg: last.i, t: 0, up: true };
  }
  let cur = anchors[0];
  let next: (typeof anchors)[number] | undefined = anchors[1];
  for (let k = 0; k < anchors.length; k++) {
    if (anchors[k].top <= line) {
      cur = anchors[k];
      next = anchors[k + 1];
    }
  }
  let t = 0;
  let depth = cur.s.depth;
  if (line >= cur.top && next) {
    t = Math.min(1, Math.max(0, (line - cur.top) / Math.max(1, next.top - cur.top)));
    depth = cur.s.depth + (next.s.depth - cur.s.depth) * t;
  }
  return {
    depth: Math.round(depth * 10) / 10,
    currentId: cur.s.id,
    seg: cur.i,
    t: Math.round(t * 100) / 100,
    up: cur.i > BOTTOM_SEG || (cur.i === BOTTOM_SEG && t > 0.5),
  };
}

function update() {
  raf = 0;
  const next = measure();
  if (
    next.depth !== snap.depth ||
    next.currentId !== snap.currentId ||
    next.t !== snap.t ||
    next.seg !== snap.seg ||
    next.up !== snap.up
  ) {
    if (next.currentId !== snap.currentId) syncHash(next.currentId);
    snap = next;
    listeners.forEach((l) => l());
  }
}

function schedule() {
  if (!raf) raf = window.requestAnimationFrame(update);
}

function bind() {
  if (bound || typeof window === "undefined") return;
  bound = true;
  window.addEventListener("scroll", schedule, { passive: true });
  window.addEventListener("resize", schedule);
  window.addEventListener("load", schedule);
  // 图片加载会改变文档高度
  window.setTimeout(schedule, 300);
  window.setTimeout(schedule, 1500);
  schedule();
}

function subscribe(l: () => void) {
  bind();
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export function useDepth(): Snapshot {
  return useSyncExternalStore(subscribe, () => snap, () => snap);
}

export function remeasure() {
  schedule();
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
  try {
    // 沙盒 iframe 里改地址栏可能被拒绝，不影响跳转本身
    if (history.replaceState) history.replaceState(null, "", `#${id}`);
  } catch {
    /* ignore */
  }
}

/** 瞬时定位（绕过 html 上的 scroll-behavior: smooth），用于 hash 直达与刷新后恢复 */
export function instantScroll(fn: () => void) {
  const root = document.documentElement;
  const prev = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  fn();
  // 下一帧再恢复，确保本次滚动不被平滑化
  window.requestAnimationFrame(() => {
    root.style.scrollBehavior = prev;
  });
}

const SCROLL_KEY = "dx50-scroll";

/** 记住阅读位置：中段刷新后回到原处，不依赖浏览器的恢复时机 */
export function rememberScroll() {
  if (typeof window === "undefined") return () => {};
  try {
    if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  } catch {
    /* ignore */
  }
  let t = 0;
  const save = () => {
    t = 0;
    try {
      sessionStorage.setItem(SCROLL_KEY, String(Math.round(window.scrollY)));
    } catch {
      /* ignore */
    }
  };
  const onScroll = () => {
    if (!t) t = window.setTimeout(save, 120);
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("pagehide", save);
  return () => {
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("pagehide", save);
  };
}

export function savedScroll(): number | null {
  try {
    const v = sessionStorage.getItem(SCROLL_KEY);
    const y = v == null ? NaN : Number(v);
    return Number.isFinite(y) && y >= 1 ? y : null;
  } catch {
    return null;
  }
}

/** 给定 scrollY，返回那时阅读线落在哪一节 */
export function sectionAt(y: number): string | null {
  const line = y + (window.innerHeight || 1) * 0.32;
  let id: string | null = null;
  for (const s of stops) {
    const el = document.getElementById(s.id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + window.scrollY;
    if (top <= line) id = s.id;
  }
  return id;
}

export function restoreScroll(): boolean {
  try {
    const y = savedScroll();
    if (y == null) return false;
    instantScroll(() => window.scrollTo(0, y));
    window.setTimeout(() => instantScroll(() => window.scrollTo(0, y)), 300);
    return true;
  } catch {
    return false;
  }
}

/** “↓ −17.1 m” / “↑ −32.0 m” */
export function fmtDepth(d: number, up = false) {
  const v = d < 0.05 ? "0.0" : `−${d.toFixed(1)}`;
  return `${up ? "↑" : "↓"} ${v} m`;
}
