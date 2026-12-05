import { useEffect, useState, useSyncExternalStore } from "react";

/* ── 跳转与“返回原处” ── */
let back: number | null = null;
const subs = new Set<() => void>();
const emit = () => subs.forEach((f) => f());
const subscribe = (f: () => void) => {
  subs.add(f);
  return () => {
    subs.delete(f);
  };
};
export const useBack = () => useSyncExternalStore(subscribe, () => back);
export const clearBack = () => {
  back = null;
  emit();
};
export const goBack = () => {
  if (back !== null) window.scrollTo({ top: back });
  clearBack();
};

const barH = () => (document.querySelector(".topbar") as HTMLElement | null)?.offsetHeight ?? 56;

export function jumpTo(id: string, remember = false) {
  const el = id === "top" ? document.body : document.getElementById(id);
  if (!el) return;
  if (remember) {
    back = window.scrollY;
    emit();
  }
  const y = id === "top" ? 0 : el.getBoundingClientRect().top + window.scrollY - barH() - 18;
  const far = Math.abs(y - window.scrollY) > window.innerHeight * 2.5;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: y, behavior: far || reduce ? "auto" : "smooth" });
  try {
    history.replaceState(null, "", id === "top" ? location.pathname + location.search : "#" + id);
  } catch {
    /* file:// 下个别浏览器不允许改写历史，忽略 */
  }
  if (id !== "top") {
    el.classList.remove("flash");
    void el.offsetWidth;
    el.classList.add("flash");
  }
}

/* ── 当前位置 ── */
export interface Spy {
  sec: string;
  part: string;
  unit: string;
  top: boolean;
}
export function useSpy(): Spy {
  const [s, set] = useState<Spy>({ sec: "", part: "", unit: "", top: true });
  useEffect(() => {
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-spy]"));
    let raf = 0;
    const run = () => {
      raf = 0;
      const th = Math.min(window.innerHeight * 0.32, 280);
      let sec = "";
      let part = "";
      let unit = "";
      for (const el of els) {
        const r = el.getBoundingClientRect();
        const k = el.dataset.spy;
        if (r.top > th) {
          if (k === "sec") break;
          continue;
        }
        if (k === "sec") {
          sec = el.id;
          part = "";
          unit = "";
        } else if (k === "part") {
          part = el.id;
          unit = "";
        } else if (r.bottom > th) unit = el.id;
      }
      const top = window.scrollY < window.innerHeight * 0.5;
      set((p) => (p.sec === sec && p.part === part && p.unit === unit && p.top === top ? p : { sec, part, unit, top }));
    };
    const on = () => {
      if (!raf) raf = requestAnimationFrame(run);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    run();
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);
  return s;
}

/* ── 字号 ── */
const ZOOM = [0.92, 1, 1.12];
export function useZoom(): [number, (k: number) => void] {
  const [k, setK] = useState(1);
  useEffect(() => {
    try {
      const v = localStorage.getItem("ak-zoom");
      if (v === "0" || v === "2") setK(Number(v));
    } catch {
      /* 忽略 */
    }
  }, []);
  useEffect(() => {
    document.documentElement.style.setProperty("--z", String(ZOOM[k]));
    try {
      localStorage.setItem("ak-zoom", String(k));
    } catch {
      /* 忽略 */
    }
  }, [k]);
  return [k, setK];
}
