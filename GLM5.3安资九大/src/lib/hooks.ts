import { useEffect, useRef, useState } from "react";

/** 量容器实际宽度，让 SVG 里的字保持真实像素大小。 */
export function useWidth<T extends HTMLElement>(min = 280) {
  const ref = useRef<T | null>(null);
  const [w, setW] = useState(min);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const ro = new ResizeObserver((entries) => {
      const cw = entries[0]?.contentRect.width ?? min;
      setW(Math.max(min, Math.floor(cw)));
    });
    ro.observe(el);
    setW(Math.max(min, Math.floor(el.getBoundingClientRect().width)));
    return () => ro.disconnect();
  }, [min]);
  return [ref, w] as const;
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
