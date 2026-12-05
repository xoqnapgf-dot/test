import { createElement, forwardRef, useEffect, useImperativeHandle, useRef, type CSSProperties, type ReactNode, type HTMLAttributes } from "react";
import { engine, GLASS_DEFAULT, LIGHT_TINT, type FrameInfo, type GlassOptions } from "./engine";

export type GlassProps = HTMLAttributes<HTMLElement> & {
  as?: string;
  glass?: Partial<GlassOptions> & { light?: boolean };
  interactive?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
  href?: string;
  type?: string;
  disabled?: boolean;
};

export type GlassHandle = { el: HTMLElement | null; set: (o: Partial<GlassOptions>) => void };

/** 注册一个 DOM 元素为液态玻璃：几何来自 DOM，外观由 WebGL 合成。 */
export function useGlass(ref: React.RefObject<HTMLElement | null>, opts?: Partial<GlassOptions> & { light?: boolean }) {
  const entryRef = useRef<ReturnType<typeof engine.register> | null>(null);
  const key = JSON.stringify(opts ?? {});
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const { light, ...rest } = opts ?? {};
    const e = engine.register(el, { ...(light ? { tint: LIGHT_TINT } : {}), ...rest });
    entryRef.current = e;
    return () => {
      engine.unregister(e);
      entryRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const e = entryRef.current;
    if (!e) return;
    const { light, ...rest } = opts ?? {};
    Object.assign(e.o, rest);
    if (light !== undefined && !rest.tint) e.o.tint = (light ? LIGHT_TINT : GLASS_DEFAULT.tint).slice() as GlassOptions["tint"];
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return entryRef;
}

export const Glass = forwardRef<GlassHandle, GlassProps>(function Glass({ as = "div", glass, interactive, className = "", children, ...rest }, ref) {
  const el = useRef<HTMLElement | null>(null);
  const entry = useGlass(el, glass);
  useImperativeHandle(ref, () => ({
    get el() {
      return el.current;
    },
    set: (o) => entry.current && Object.assign(entry.current.o, o),
  }));

  const base = entry;
  const press = (down: boolean) => {
    const e = base.current;
    if (!e || !interactive) return;
    const spec0 = glass?.spec ?? 1;
    e.o.spec = down ? spec0 * 1.9 : spec0;
  };

  return createElement(
    as,
    {
      ref: el,
      className: `glass ${glass?.light ? "glass-light" : ""} ${interactive ? "glass-btn" : ""} ${className}`,
      onPointerDown: (ev: React.PointerEvent<HTMLElement>) => {
        press(true);
        rest.onPointerDown?.(ev);
      },
      onPointerUp: (ev: React.PointerEvent<HTMLElement>) => {
        press(false);
        rest.onPointerUp?.(ev);
      },
      onPointerLeave: (ev: React.PointerEvent<HTMLElement>) => {
        press(false);
        rest.onPointerLeave?.(ev);
      },
      ...Object.fromEntries(Object.entries(rest).filter(([k]) => !["onPointerDown", "onPointerUp", "onPointerLeave"].includes(k))),
    },
    children
  );
});

export function useFrame(fn: (f: FrameInfo) => void) {
  const ref = useRef(fn);
  ref.current = fn;
  useEffect(() => engine.onFrame((f) => ref.current(f)), []);
}

/** 临界阻尼弹簧，用于液态位置动画 */
export class Spring {
  x: number;
  v = 0;
  target: number;
  constructor(x: number, public k = 170, public c = 22) {
    this.x = x;
    this.target = x;
  }
  step(dt: number) {
    const steps = Math.ceil(dt / 0.008);
    const h = dt / steps;
    for (let i = 0; i < steps; i++) {
      const a = -this.k * (this.x - this.target) - this.c * this.v;
      this.v += a * h;
      this.x += this.v * h;
    }
    return this.x;
  }
}
