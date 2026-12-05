import { useEffect, useState } from "react";

/**
 * 根据滚动位置判断当前读到哪个元素（data-attr 命中的元素里，最后一个顶部越过视口 ratio 线的）。
 * 不依赖出场动画，锚点跳转、中段刷新、iframe 里都能正确给出结果。
 */
export function useActive(selector: string, ratio = 0.38) {
  const [active, setActive] = useState<string>("");

  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
      if (!els.length) return;
      const line = window.innerHeight * ratio;
      let current = els[0];
      for (const el of els) {
        const top = el.getBoundingClientRect().top;
        if (top <= line) current = el;
      }
      // 接近页尾时取最后一个
      const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (nearBottom) current = els[els.length - 1];
      const id = current.dataset.section || current.dataset.form || current.id;
      setActive((prev) => (prev === id ? prev : id));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("hashchange", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [selector, ratio]);

  return active;
}

export function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export function useScrollProgress() {
  const [p, setP] = useState(0);
  useEffect(() => {
    let raf = 0;
    const compute = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setP(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(compute);
    };
    compute();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return p;
}
