import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { GlobalDefs, type PlateCtx } from "../art/prims";
import { PLATES, type Box } from "../plates";
import { PLACES, pathTo } from "../data/world";

export interface Insets { left: number; right: number; top: number; bottom: number }
export interface AtlasHandle {
  navigate: (id: string, opts?: { fast?: boolean }) => Promise<void>;
  zoom: (f: number) => void;
  refit: () => void;
}
interface Props {
  insets: Insets;
  talisman: boolean;
  onPlace: (id: string) => void;
  onBusy: (b: boolean) => void;
  onSpot: (n: string, d: string, x: number, y: number) => void;
  onHover: (id: string | null, x: number, y: number) => void;
}

type Cam = { k: number; tx: number; ty: number };
type Placement = { s: number; ox: number; oy: number };
type Scene = { base: string; overlay?: { id: string; mode: "down" | "up"; place: Placement } };

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const ramp = (t: number, a: number, b: number) => Math.max(0, Math.min(1, (t - a) / (b - a)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/* van Wijk & Nuij 平滑缩放 */
function interpolateZoom(p0: number[], p1: number[]) {
  const rho = Math.SQRT2, rho2 = 2, rho4 = 4;
  const [ux0, uy0, w0] = p0, [ux1, uy1, w1] = p1;
  const dx = ux1 - ux0, dy = uy1 - uy0, d2 = dx * dx + dy * dy;
  if (d2 < 1e-12) {
    const S = Math.log(w1 / w0) / rho;
    return { S: Math.abs(S), f: (t: number) => [ux0 + t * dx, uy0 + t * dy, w0 * Math.exp(rho * t * S)] };
  }
  const d1 = Math.sqrt(d2);
  const b0 = (w1 * w1 - w0 * w0 + rho4 * d2) / (2 * w0 * rho2 * d1);
  const b1 = (w1 * w1 - w0 * w0 - rho4 * d2) / (2 * w1 * rho2 * d1);
  const r0 = Math.log(Math.sqrt(b0 * b0 + 1) - b0);
  const r1 = Math.log(Math.sqrt(b1 * b1 + 1) - b1);
  const S = (r1 - r0) / rho;
  return {
    S: Math.abs(S),
    f: (t: number) => {
      const s = t * S, c0 = Math.cosh(r0);
      const u = (w0 / (rho2 * d1)) * (c0 * Math.tanh(rho * s + r0) - Math.sinh(r0));
      return [ux0 + u * dx, uy0 + u * dy, (w0 * c0) / Math.cosh(rho * s + r0)];
    },
  };
}

function placeIn(box: Box, W: number, H: number): Placement {
  const s = Math.min(box.w / W, box.h / H);
  return { s, ox: box.x + (box.w - W * s) / 2, oy: box.y + (box.h - H * s) / 2 };
}

const PlateView = React.memo(function PlateView({ id, ctx }: { id: string; ctx: PlateCtx }) {
  const P = PLATES[id];
  return <P.Render ctx={ctx} />;
});

export const Atlas = forwardRef<AtlasHandle, Props>(function Atlas({ insets, talisman, onPlace, onBusy, onSpot, onHover }, ref) {
  const svgRef = useRef<SVGSVGElement>(null);
  const worldRef = useRef<SVGGElement>(null);
  const baseRef = useRef<SVGGElement>(null);
  const ovRef = useRef<SVGGElement>(null);
  const maskCircleRef = useRef<SVGCircleElement>(null);
  const ringRef = useRef<SVGCircleElement>(null);
  const cam = useRef<Cam>({ k: 1, tx: 0, ty: 0 });
  const size = useRef({ w: window.innerWidth, h: window.innerHeight });
  const insetsRef = useRef(insets);
  insetsRef.current = insets;
  const busy = useRef(false);
  const cur = useRef("zhutian");
  const [scene, setScene] = useState<Scene>({ base: "zhutian" });
  const sceneResolve = useRef<(() => void) | null>(null);
  const lodRef = useRef<boolean | null>(null);
  const queued = useRef<string | null>(null);

  /* ── 相机 ── */
  const avail = useCallback(() => {
    const i = insetsRef.current, { w, h } = size.current;
    return { x: i.left, y: i.top, w: Math.max(80, w - i.left - i.right), h: Math.max(80, h - i.top - i.bottom) };
  }, []);
  const fitBox = useCallback((b: Box, pad = 0.94): Cam => {
    const a = avail();
    const k = Math.min(a.w / b.w, a.h / b.h) * pad;
    return { k, tx: a.x + (a.w - b.w * k) / 2 - b.x * k, ty: a.y + (a.h - b.h * k) / 2 - b.y * k };
  }, [avail]);
  const fitPlate = useCallback((id: string) => {
    const P = PLATES[id];
    return fitBox({ x: 0, y: 0, w: P.W, h: P.H }, size.current.w < 820 ? 1.02 : 0.95);
  }, [fitBox]);

  const apply = useCallback(() => {
    const c = cam.current;
    worldRef.current?.setAttribute("transform", `translate(${c.tx.toFixed(2)} ${c.ty.toFixed(2)}) scale(${c.k.toFixed(5)})`);
    const lod = c.k >= 0.86;
    if (lod !== lodRef.current) {
      lodRef.current = lod;
      svgRef.current?.classList.toggle("lod", lod);
    }
  }, []);

  const toView = (c: Cam) => {
    const a = avail();
    const fx = a.x + a.w / 2, fy = a.y + a.h / 2, m = Math.min(a.w, a.h);
    return [(fx - c.tx) / c.k, (fy - c.ty) / c.k, m / c.k];
  };
  const fromView = (v: number[]): Cam => {
    const a = avail();
    const fx = a.x + a.w / 2, fy = a.y + a.h / 2, m = Math.min(a.w, a.h);
    const k = m / v[2];
    return { k, tx: fx - v[0] * k, ty: fy - v[1] * k };
  };

  /* ── 渲染场景后等待 ── */
  const commitScene = useCallback((s: Scene) => new Promise<void>((res) => {
    sceneResolve.current = res;
    setScene(s);
  }), []);
  useLayoutEffect(() => {
    if (sceneResolve.current) {
      const r = sceneResolve.current;
      sceneResolve.current = null;
      r();
    }
  }, [scene]);

  const animate = useCallback((dur: number, step: (t: number) => void) => new Promise<void>((res) => {
    const t0 = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1, (now - t0) / dur);
      step(t);
      if (t < 1) requestAnimationFrame(tick);
      else res();
    };
    requestAnimationFrame(tick);
  }), []);

  const flyCam = useCallback((target: Cam, dur?: number, extra?: (t: number) => void) => {
    const z = interpolateZoom(toView(cam.current), toView(target));
    const d = dur ?? Math.max(700, Math.min(1500, 600 + z.S * 260));
    return animate(d, (t) => {
      const e = ease(t);
      cam.current = t >= 1 ? target : fromView(z.f(e));
      apply();
      extra?.(e);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [animate, apply]);

  /* ── 下潜 ── */
  const stepDown = useCallback(async (P: string, Cid: string, fast: boolean) => {
    const box = PLATES[P].regions[Cid];
    const CP = PLATES[Cid];
    if (!box || !CP) return;
    const place = placeIn(box, CP.W, CP.H);
    await commitScene({ base: P, overlay: { id: Cid, mode: "down", place } });
    const R = Math.hypot(CP.W, CP.H) * 0.62;
    const m = maskCircleRef.current, ring = ringRef.current, ov = ovRef.current, base = baseRef.current;
    if (m) m.setAttribute("r", "0");
    if (ov) ov.style.opacity = "0";
    const target = fitBox({ x: place.ox, y: place.oy, w: CP.W * place.s, h: CP.H * place.s });
    await flyCam(target, fast ? 760 : undefined, (t) => {
      const rv = smooth(ramp(t, 0.22, 0.92));
      m?.setAttribute("r", (R * rv).toFixed(1));
      if (ov) ov.style.opacity = smooth(ramp(t, 0.18, 0.6)).toFixed(3);
      if (base) base.style.opacity = (1 - smooth(ramp(t, 0.5, 1))).toFixed(3);
      if (ring) {
        const rt = ramp(t, 0.15, 0.75);
        ring.setAttribute("r", (R * 0.15 + R * 0.95 * smooth(rt)).toFixed(1));
        ring.style.opacity = (rt > 0 && rt < 1 ? Math.sin(rt * Math.PI) * 0.9 : 0).toFixed(3);
      }
    });
    // 换基：子图坐标
    const c = cam.current;
    cam.current = { k: c.k * place.s, tx: c.tx + c.k * place.ox, ty: c.ty + c.k * place.oy };
    cur.current = Cid;
    await commitScene({ base: Cid });
    if (baseRef.current) baseRef.current.style.opacity = "1";
    apply();
    onPlace(Cid);
  }, [apply, commitScene, fitBox, flyCam, onPlace]);

  /* ── 上溯 ── */
  const stepUp = useCallback(async (Cid: string, P: string, fast: boolean) => {
    const box = PLATES[P].regions[Cid];
    const CP = PLATES[Cid];
    if (!box) return;
    const place = placeIn(box, CP.W, CP.H);
    const c = cam.current;
    cam.current = { k: c.k / place.s, tx: c.tx - (c.k / place.s) * place.ox, ty: c.ty - (c.k / place.s) * place.oy };
    await commitScene({ base: P, overlay: { id: Cid, mode: "up", place } });
    const ov = ovRef.current, base = baseRef.current, m = maskCircleRef.current;
    if (m) m.setAttribute("r", String(Math.hypot(CP.W, CP.H)));
    if (ov) ov.style.opacity = "1";
    if (base) base.style.opacity = "0";
    apply();
    cur.current = P;
    onPlace(P);
    await flyCam(fitPlate(P), fast ? 720 : undefined, (t) => {
      if (ov) ov.style.opacity = (1 - smooth(ramp(t, 0.2, 0.75))).toFixed(3);
      if (base) base.style.opacity = smooth(ramp(t, 0.05, 0.6)).toFixed(3);
    });
    await commitScene({ base: P });
    if (baseRef.current) baseRef.current.style.opacity = "1";
  }, [apply, commitScene, fitPlate, flyCam, onPlace]);

  const navigate = useCallback(async (target: string, opts?: { fast?: boolean }) => {
    if (!PLACES[target]) return;
    if (!PLATES[target]) {
      // 无独立舆图的子项：前往其父
      const p = PLACES[target].parent;
      if (p) return navigate(p, opts);
      return;
    }
    if (busy.current) { queued.current = target; return; }
    if (target === cur.current) {
      busy.current = true; onBusy(true);
      await flyCam(fitPlate(target), 700);
      busy.current = false; onBusy(false);
      return;
    }
    busy.current = true; onBusy(true);
    const a = pathTo(cur.current), b = pathTo(target);
    let i = 0;
    while (i < a.length && i < b.length && a[i] === b[i]) i++;
    const ups = a.slice(i - 1).reverse(); // cur ... lca
    const downs = b.slice(i - 1); // lca ... target
    const hops = ups.length - 1 + downs.length - 1;
    const fast = !!opts?.fast || hops > 1;
    try {
      for (let u = 0; u < ups.length - 1; u++) await stepUp(ups[u], ups[u + 1], fast);
      for (let d = 0; d < downs.length - 1; d++) {
        if (d === 0 && ups.length > 1) {
          // 确保在父图全貌
        }
        await stepDown(downs[d], downs[d + 1], fast);
      }
      // 抵达后归正
      const fit = fitPlate(cur.current);
      if (Math.abs(fit.k - cam.current.k) / fit.k > 0.02) await flyCam(fit, 420);
    } finally {
      busy.current = false; onBusy(false);
    }
    if (queued.current) {
      const q = queued.current; queued.current = null;
      if (q !== cur.current) navigate(q, opts);
    }
  }, [fitPlate, flyCam, onBusy, stepDown, stepUp]);

  /* ── 尺寸 / 留白变化 ── */
  useEffect(() => {
    const onR = () => {
      size.current = { w: window.innerWidth, h: window.innerHeight };
      if (!busy.current) { cam.current = fitPlate(cur.current); apply(); }
    };
    window.addEventListener("resize", onR);
    cam.current = fitPlate(cur.current);
    apply();
    return () => window.removeEventListener("resize", onR);
  }, [apply, fitPlate]);
  const insetKey = `${insets.left}|${insets.right}|${insets.top}|${insets.bottom}`;
  const firstInset = useRef(true);
  useEffect(() => {
    if (firstInset.current) { firstInset.current = false; return; }
    if (busy.current) return;
    flyCam(fitPlate(cur.current), 520);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [insetKey]);

  /* ── 手势 ── */
  const ptrs = useRef(new Map<number, { x: number; y: number }>());
  const drag = useRef({ moved: false, sx: 0, sy: 0, pinchD: 0 });
  const wheelAcc = useRef({ v: 0, t: 0 });

  const clampCam = useCallback((c: Cam): Cam => {
    const P = PLATES[cur.current], fit = fitPlate(cur.current), a = avail();
    const k = Math.max(fit.k * 0.7, Math.min(fit.k * 6, c.k));
    const cx = a.x + a.w / 2, cy = a.y + a.h / 2;
    const tx = Math.min(cx, Math.max(cx - P.W * k, c.tx));
    const ty = Math.min(cy, Math.max(cy - P.H * k, c.ty));
    return { k, tx, ty };
  }, [avail, fitPlate]);

  const zoomAt = useCallback((f: number, px: number, py: number) => {
    const c = cam.current;
    const k = c.k * f;
    const n = clampCam({ k, tx: px - (px - c.tx) * (k / c.k), ty: py - (py - c.ty) * (k / c.k) });
    // 重新按实际k修正平移
    const kk = n.k;
    cam.current = clampCam({ k: kk, tx: px - (px - c.tx) * (kk / c.k), ty: py - (py - c.ty) * (kk / c.k) });
    apply();
  }, [apply, clampCam]);

  useImperativeHandle(ref, () => ({
    navigate,
    zoom: (f: number) => {
      if (busy.current) return;
      const a = avail();
      const from = cam.current;
      const px = a.x + a.w / 2, py = a.y + a.h / 2;
      const kk = clampCam({ ...from, k: from.k * f }).k;
      const target = clampCam({ k: kk, tx: px - (px - from.tx) * (kk / from.k), ty: py - (py - from.ty) * (kk / from.k) });
      busy.current = true;
      flyCam(target, 380).then(() => { busy.current = false; });
    },
    refit: () => { if (!busy.current) flyCam(fitPlate(cur.current), 600); },
  }), [avail, clampCam, fitPlate, flyCam, navigate]);

  useEffect(() => {
    const el = svgRef.current!;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (busy.current) return;
      const fit = fitPlate(cur.current);
      const c = cam.current;
      const dy = e.deltaMode === 1 ? e.deltaY * 30 : e.deltaY;
      const f = Math.exp(-dy * 0.0016);
      const atMax = c.k >= fit.k * 5.9, atMin = c.k <= fit.k * 0.71;
      const now = performance.now();
      if (now - wheelAcc.current.t > 400) wheelAcc.current.v = 0;
      wheelAcc.current.t = now;
      if (f > 1 && atMax) {
        const rg = (e.target as Element)?.closest?.("[data-region]")?.getAttribute("data-region");
        if (rg) { wheelAcc.current.v += dy; if (wheelAcc.current.v < -260) { wheelAcc.current.v = 0; navigate(rg); } }
        return;
      }
      if (f < 1 && atMin) {
        const p = PLACES[cur.current].parent;
        if (p) { wheelAcc.current.v += dy; if (wheelAcc.current.v > 260) { wheelAcc.current.v = 0; navigate(p); } }
        return;
      }
      zoomAt(f, e.clientX, e.clientY);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [fitPlate, navigate, zoomAt]);

  const onPointerDown = (e: React.PointerEvent) => {
    ptrs.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (ptrs.current.size === 1) drag.current = { moved: false, sx: e.clientX, sy: e.clientY, pinchD: 0 };
    if (ptrs.current.size === 2) {
      const [p1, p2] = [...ptrs.current.values()];
      drag.current.pinchD = Math.hypot(p1.x - p2.x, p1.y - p2.y);
    }
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const prev = ptrs.current.get(e.pointerId);
    if (!prev) {
      // 悬停
      if (e.pointerType === "mouse") {
        const rg = (e.target as Element)?.closest?.("[data-region]")?.getAttribute("data-region") ?? null;
        onHover(busy.current ? null : rg, e.clientX, e.clientY);
      }
      return;
    }
    const nxt = { x: e.clientX, y: e.clientY };
    ptrs.current.set(e.pointerId, nxt);
    if (busy.current) return;
    if (ptrs.current.size === 1) {
      if (!drag.current.moved && Math.hypot(nxt.x - drag.current.sx, nxt.y - drag.current.sy) > 6) {
        drag.current.moved = true;
        try { svgRef.current?.setPointerCapture(e.pointerId); } catch { /* */ }
        onHover(null, 0, 0);
      }
      if (drag.current.moved) {
        const c = cam.current;
        cam.current = clampCam({ k: c.k, tx: c.tx + nxt.x - prev.x, ty: c.ty + nxt.y - prev.y });
        apply();
      }
    } else if (ptrs.current.size === 2) {
      drag.current.moved = true;
      const [p1, p2] = [...ptrs.current.values()];
      const d = Math.hypot(p1.x - p2.x, p1.y - p2.y);
      if (drag.current.pinchD > 0) zoomAt(d / drag.current.pinchD, (p1.x + p2.x) / 2, (p1.y + p2.y) / 2);
      drag.current.pinchD = d;
    }
  };
  const onPointerUp = (e: React.PointerEvent) => {
    ptrs.current.delete(e.pointerId);
    if (ptrs.current.size < 2) drag.current.pinchD = 0;
  };
  const onClickCapture = (e: React.MouseEvent) => {
    if (drag.current.moved || busy.current) {
      e.stopPropagation();
      e.preventDefault();
      drag.current.moved = false;
    }
  };

  /* ── 上下文 ── */
  const ctx = useMemo<PlateCtx>(() => ({
    dive: (id: string) => { onHover(null, 0, 0); navigate(id); },
    spot: (e, n, d) => onSpot(n, d, e.clientX, e.clientY),
    talisman,
  }), [navigate, onHover, onSpot, talisman]);

  const ov = scene.overlay;
  return (
    <svg
      ref={svgRef}
      className="atlas"
      width="100%" height="100%"
      onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp}
      onPointerLeave={() => onHover(null, 0, 0)}
      onClickCapture={onClickCapture}
      onDoubleClick={(e) => { if (!busy.current) zoomAt(1.8, e.clientX, e.clientY); }}
    >
      <GlobalDefs />
      <g ref={worldRef}>
        <g ref={baseRef} className="plate-base">
          <PlateView key={scene.base} id={scene.base} ctx={ctx} />
        </g>
        {ov && (
          <g transform={`translate(${ov.place.ox} ${ov.place.oy}) scale(${ov.place.s})`}>
            <defs>
              <mask id="ov-mask" maskUnits="userSpaceOnUse" x={-PLATES[ov.id].W} y={-PLATES[ov.id].H} width={PLATES[ov.id].W * 3} height={PLATES[ov.id].H * 3}>
                <circle ref={maskCircleRef} cx={PLATES[ov.id].W / 2} cy={PLATES[ov.id].H / 2} r={ov.mode === "down" ? 0 : Math.hypot(PLATES[ov.id].W, PLATES[ov.id].H)} fill="url(#g-reveal)" />
              </mask>
            </defs>
            <g ref={ovRef} mask="url(#ov-mask)" style={{ opacity: ov.mode === "down" ? 0 : 1 }}>
              <PlateView id={ov.id} ctx={ctx} />
            </g>
            {ov.mode === "down" && (
              <circle ref={ringRef} cx={PLATES[ov.id].W / 2} cy={PLATES[ov.id].H / 2} r={0} fill="none" stroke="#f3dc9f" strokeWidth={2.5} style={{ opacity: 0 }} vectorEffect="non-scaling-stroke" />
            )}
          </g>
        )}
      </g>
    </svg>
  );
});
