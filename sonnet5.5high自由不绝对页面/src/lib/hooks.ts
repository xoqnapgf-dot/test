import { useCallback, useEffect, useRef, useState } from "react";
import { cage, clamp, lerp, smooth } from "./store";

/* ───────── 主题 ───────── */
export type Theme = "light" | "dark";

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.getAttribute("data-theme") === "dark" ? "dark" : "light"
  );
  const toggle = useCallback(() => {
    const next: Theme = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    const root = document.documentElement;
    root.classList.add("theme-anim");
    root.setAttribute("data-theme", next);
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", next === "dark" ? "#0c0e12" : "#efe8da");
    try {
      localStorage.setItem("zy-theme", next);
    } catch {
      /* ignore */
    }
    setTheme(next);
    window.setTimeout(() => root.classList.remove("theme-anim"), 650);
  }, []);
  return { theme, toggle };
}

/* ───────── 字号缩放 ───────── */
export const SCALE_MIN = 0.8;
export const SCALE_MAX = 1.6;

export function useScale() {
  const [scale, setScaleState] = useState<number>(() => {
    const v = parseFloat(document.documentElement.style.getPropertyValue("--zoom"));
    return v >= SCALE_MIN && v <= SCALE_MAX ? v : 1;
  });
  const setScale = useCallback((v: number) => {
    const n = Math.round(clamp(v, SCALE_MIN, SCALE_MAX) * 100) / 100;
    document.documentElement.style.setProperty("--zoom", String(n));
    try {
      localStorage.setItem("zy-scale", String(n));
    } catch {
      /* ignore */
    }
    setScaleState(n);
  }, []);
  return { scale, setScale };
}

/* ───────── 进入视口一次 ───────── */
export function useInView<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T | null>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setSeen(true);
      return;
    }
    const io = new IntersectionObserver(
      (es) => {
        if (es.some((e) => e.isIntersecting)) {
          setSeen(true);
          io.disconnect();
        }
      },
      { threshold }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return [ref, seen] as const;
}

/* ───────── 全局：揭示动画 + 滚动驱动 ───────── */
function parsePair(s: string | undefined, fb: [number, number]): [number, number] {
  if (!s) return fb;
  const [a, b] = s.split(",").map(parseFloat);
  return [Number.isFinite(a) ? a : fb[0], Number.isFinite(b) ? b : fb[1]];
}

export function useScrollEngine(onActive: (id: string) => void) {
  const cb = useRef(onActive);
  cb.current = onActive;

  useEffect(() => {
    const root = document.documentElement;

    /* 揭示 */
    const rvs = Array.from(document.querySelectorAll<HTMLElement>(".rv"));
    let io: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== "undefined") {
      io = new IntersectionObserver(
        (es) =>
          es.forEach((e) => {
            if (e.isIntersecting) {
              e.target.classList.add("in");
              io?.unobserve(e.target);
            }
          }),
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" }
      );
      rvs.forEach((el) => io!.observe(el));
    } else {
      rvs.forEach((el) => el.classList.add("in"));
    }

    /* 滚动 */
    const secs = Array.from(document.querySelectorAll<HTMLElement>("[data-sec]"));
    let ticking = false;
    let lastId = "";

    const update = () => {
      ticking = false;
      const vh = window.innerHeight;
      const max = Math.max(1, root.scrollHeight - vh);
      root.style.setProperty("--read", String(clamp(window.scrollY / max)));

      const mid = vh * 0.5;
      let active: HTMLElement | null = null;
      for (const s of secs) {
        const r = s.getBoundingClientRect();
        if (r.top <= mid && r.bottom > mid) {
          active = s;
          const p = clamp((mid - r.top) / Math.max(1, r.height));
          const [c0, c1] = parsePair(s.dataset.c, [0, 0]);
          const [b0, b1] = parsePair(s.dataset.broken, [0, 0]);
          cage.c = lerp(c0, c1, p);
          cage.broken = b1 > b0 ? smooth(0.3, 0.85, p) * (b1 - b0) + b0 : b0;
          break;
        }
      }
      if (!active && secs.length) {
        // 页面尽头：保持最后一节的终值
        const last = secs[secs.length - 1];
        if (last.getBoundingClientRect().bottom <= mid) {
          const [, c1] = parsePair(last.dataset.c, [0, 0]);
          const [, b1] = parsePair(last.dataset.broken, [0, 0]);
          cage.c = c1;
          cage.broken = b1;
        }
      }
      const id = active?.dataset.sec ?? lastId;
      if (id && id !== lastId) {
        lastId = id;
        cb.current(id);
      }
    };
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // 字体/图片加载后布局会变化
    const t = window.setTimeout(update, 600);
    const t2 = window.setTimeout(update, 2000);
    return () => {
      io?.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.clearTimeout(t);
      window.clearTimeout(t2);
    };
  }, []);
}
