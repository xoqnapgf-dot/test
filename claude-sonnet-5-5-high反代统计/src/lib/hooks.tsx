import { createContext, useContext, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { compute, DEFAULT_SCENARIO, range, type Result, type Scenario } from "./engine";

/* ---------- 口径（全站共享） ---------- */
type Ctx = {
  sc: Scenario;
  set: (p: Partial<Scenario>) => void;
  reset: () => void;
  res: Result;
  rng: { lo: number; hi: number; worst: number };
  saved: number;
};
const ScenarioCtx = createContext<Ctx>(null as unknown as Ctx);
export const useScenario = () => useContext(ScenarioCtx);

export function ScenarioProvider({ children }: { children: ReactNode }) {
  const [sc, setSc] = useState<Scenario>(DEFAULT_SCENARIO);
  const res = useMemo(() => compute(sc), [sc]);
  const rng = useMemo(() => range(sc), [sc]);
  const value: Ctx = {
    sc,
    set: (p) => setSc((s) => ({ ...s, ...p })),
    reset: () => setSc(DEFAULT_SCENARIO),
    res,
    rng,
    saved: res.total - sc.paid,
  };
  return <ScenarioCtx.Provider value={value}>{children}</ScenarioCtx.Provider>;
}

/* ---------- 尺寸 ---------- */
export function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    setW(el.clientWidth);
    const ro = new ResizeObserver(() => setW(el.clientWidth));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, w] as const;
}

/* ---------- 进入视口 ---------- */
export function useInView<T extends HTMLElement>(margin = "0px 0px -8% 0px") {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || seen) return;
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
      { rootMargin: margin, threshold: 0.01 }
    );
    io.observe(el);
    // 兜底：被放进隐藏 iframe / 打印 / 观察器不触发时，3 秒后强制显示
    const t = window.setTimeout(() => setSeen(true), 3000);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, [seen, margin]);
  return [ref, seen] as const;
}

/** 出场：内容始终在 DOM 里，且不依赖 opacity:0 才可读（只有轻微位移+淡入，兜底 3s） */
export function Reveal({
  children,
  delay = 0,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  as?: "div" | "section" | "li" | "p";
}) {
  const [ref, seen] = useInView<HTMLElement>();
  const T = Tag as "div";
  return (
    <T
      ref={ref as React.RefObject<HTMLDivElement>}
      className={`reveal ${seen ? "in" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </T>
  );
}

/* ---------- 数字滚动 ---------- */
export function useCountUp(target: number, run = true, duration = 1200) {
  const [v, setV] = useState(0);
  const cur = useRef(0);
  useEffect(() => {
    if (!run) return;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      cur.current = target;
      setV(target);
      return;
    }
    const from = cur.current;
    const t0 = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - t0) / duration);
      const e = 1 - Math.pow(1 - p, 4);
      const val = from + (target - from) * e;
      cur.current = val;
      setV(val);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run, duration]);
  return v;
}

/* ---------- 滚动位置：当前章节 ---------- */
export const CHAPTERS = [
  { id: "zong", n: "壹", label: "总账" },
  { id: "liu", n: "贰", label: "流水" },
  { id: "jia", n: "叁", label: "价目" },
  { id: "dan", n: "肆", label: "明细单" },
  { id: "cun", n: "伍", label: "缓存" },
  { id: "qu", n: "陆", label: "渠道" },
  { id: "wen", n: "柒", label: "稳定" },
  { id: "dui", n: "捌", label: "对账" },
  { id: "fa", n: "玖", label: "口径与原始数据" },
] as const;

export function useActiveChapter() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const onScroll = () => {
      const mid = window.innerHeight * 0.38;
      let cur = 0;
      CHAPTERS.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top <= mid) cur = i;
      });
      setActive(cur);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);
  return active;
}

export function jumpTo(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  el.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  history.replaceState(null, "", "#" + id);
}
