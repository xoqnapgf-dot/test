import {
  useEffect,
  useRef,
  type RefObject,
} from "react";
import type { Polytope, SliceSegment } from "../lib/geometry";
import { slicePolytope } from "../lib/geometry";
import {
  clamp,
  normalizeAngles,
  projectVertex,
  projectWorldVertex,
  type PlaneTuple,
  type ProjectedPoint,
  type ProjectionOptions,
  type Vec4,
} from "../lib/math4d";

export interface HyperCanvasProps {
  polytope: Polytope;
  angles: PlaneTuple;
  autoOrbit: boolean;
  speed: number;
  eye4: number;
  zoom: number;
  flat4d: boolean;
  opacity: number;
  showFaces: boolean;
  showNodes: boolean;
  showDust: boolean;
  sliceEnabled: boolean;
  sliceCut: number;
  selectedVertex: number | null;
  viewResetToken?: number;
  onAnglesChange: (angles: PlaneTuple) => void;
  onSelectVertex: (index: number | null) => void;
  onZoomChange: (zoom: number) => void;
  onFps: (fps: number) => void;
  onUserInteract?: () => void;
  ariaLabel?: string;
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

type Rgba = [number, number, number];

const FACE_TINTS: Rgba[] = [
  [244, 201, 157],
  [161, 221, 211],
  [163, 191, 236],
  [216, 178, 232],
  [233, 164, 151],
  [203, 207, 176],
];

const DUST_TINTS: Rgba[] = [
  [179, 221, 210],
  [232, 205, 173],
  [169, 190, 222],
  [229, 222, 208],
];

const EDGE_FAR: Rgba = [107, 191, 189];
const EDGE_NEAR: Rgba = [250, 224, 188];

const rgba = (color: Rgba, alpha: number) =>
  `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;

const mixColor = (a: Rgba, b: Rgba, t: number): Rgba => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t, 0, 1), 3);

interface DustParticle {
  point: Vec4;
  radius: number;
  alpha: number;
  tint: number;
  speed: number;
  phase: number;
}

function mulberry32(seed: number) {
  let value = seed;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function createDust(count: number): DustParticle[] {
  const random = mulberry32(4444);
  const particles: DustParticle[] = [];
  for (let i = 0; i < count; i += 1) {
    const gaussian = () => {
      const u = Math.max(random(), 0.0001);
      const v = random();
      return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
    };
    const v: Vec4 = [gaussian(), gaussian(), gaussian(), gaussian()];
    const length = Math.hypot(...v) || 1;
    const radius = 1.35 + random() * 1.6;
    particles.push({
      point: v.map((n) => (n / length) * radius) as Vec4,
      radius: 0.35 + random() * 1.35,
      alpha: 0.06 + random() * 0.38,
      tint: Math.floor(random() * DUST_TINTS.length),
      speed: 0.08 + random() * 0.2,
      phase: random() * Math.PI * 2,
    });
  }
  return particles;
}

interface EngineCallbacks {
  onAngles: (angles: PlaneTuple) => void;
  onSelect: (index: number | null) => void;
  onZoom: (zoom: number) => void;
  onFps: (fps: number) => void;
}

interface DragState {
  lastX: number;
  lastY: number;
  startX: number;
  startY: number;
  moved: number;
  lastTime: number;
}

interface VertexScreen extends ProjectedPoint {
  index: number;
}

class HyperEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private getProps: () => HyperCanvasProps;
  private callbacks: EngineCallbacks;
  private angles: PlaneTuple;
  private velocity: PlaneTuple = [0, 0, 0, 0, 0, 0];
  private width = 0;
  private height = 0;
  private dpr = 1;
  private raf = 0;
  private lastFrame = 0;
  private startTime = 0;
  private observer: ResizeObserver;
  private dust: DustParticle[];
  private vertexScreens: VertexScreen[] = [];
  private hoverIndex: number | null = null;
  private selectedInternal: number | null = null;
  private drag: DragState | null = null;
  private lastEmit = 0;
  private fpsFrames = 0;
  private fpsTime = 0;
  private resizeObserver: ResizeObserver;
  private disposed = false;
  private fit = 0;
  private viewYaw = 0.44;
  private viewPitch = 0.23;
  private pointers = new Map<number, { x: number; y: number }>();
  private pinch: { startDistance: number; startZoom: number } | null = null;

  constructor(
    canvas: HTMLCanvasElement,
    getProps: () => HyperCanvasProps,
    callbacks: EngineCallbacks
  ) {
    this.canvas = canvas;
    const context = canvas.getContext("2d", { alpha: true });
    if (!context) throw new Error("Canvas 2D is unavailable.");
    this.ctx = context;
    this.getProps = getProps;
    this.callbacks = callbacks;
    this.angles = [...getProps().angles] as PlaneTuple;
    this.dust = createDust(window.innerWidth < 720 ? 72 : 138);
    this.selectedInternal = getProps().selectedVertex;
    this.startTime = performance.now();
    this.resizeObserver = new ResizeObserver(() => this.resize());
    this.observer = this.resizeObserver;
    this.resizeObserver.observe(canvas);
    this.resize();
    this.attachEvents();
    this.raf = requestAnimationFrame(this.frame);
  }

  private attachEvents() {
    this.canvas.addEventListener("pointerdown", this.onPointerDown);
    this.canvas.addEventListener("pointermove", this.onPointerMove);
    this.canvas.addEventListener("pointerup", this.onPointerUp);
    this.canvas.addEventListener("pointercancel", this.onPointerUp);
    this.canvas.addEventListener("pointerleave", this.onPointerLeave);
    this.canvas.addEventListener("wheel", this.onWheel, { passive: false });
    this.canvas.addEventListener("dblclick", this.onDoubleClick);
  }

  private detachEvents() {
    this.canvas.removeEventListener("pointerdown", this.onPointerDown);
    this.canvas.removeEventListener("pointermove", this.onPointerMove);
    this.canvas.removeEventListener("pointerup", this.onPointerUp);
    this.canvas.removeEventListener("pointercancel", this.onPointerUp);
    this.canvas.removeEventListener("pointerleave", this.onPointerLeave);
    this.canvas.removeEventListener("wheel", this.onWheel);
    this.canvas.removeEventListener("dblclick", this.onDoubleClick);
  }

  setCallbacks(callbacks: EngineCallbacks) {
    this.callbacks = callbacks;
  }

  setAngles(angles: PlaneTuple) {
    this.angles = [...angles] as PlaneTuple;
    this.velocity = [0, 0, 0, 0, 0, 0];
  }

  resetView() {
    this.viewYaw = 0.44;
    this.viewPitch = 0.23;
    this.velocity = [0, 0, 0, 0, 0, 0];
  }

  syncSelected(index: number | null) {
    this.selectedInternal = index;
  }

  emitAngles(force = false) {
    const now = performance.now();
    if (!force && now - this.lastEmit < 80) return;
    this.lastEmit = now;
    this.callbacks.onAngles(normalizeAngles(this.angles));
  }

  getAngles() {
    return [...this.angles] as PlaneTuple;
  }

  private resize() {
    const rect = this.canvas.getBoundingClientRect();
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(rect.width));
    const height = Math.max(1, Math.round(rect.height));
    this.width = width;
    this.height = height;
    const pixelWidth = Math.round(width * this.dpr);
    const pixelHeight = Math.round(height * this.dpr);
    if (
      this.canvas.width !== pixelWidth ||
      this.canvas.height !== pixelHeight
    ) {
      this.canvas.width = pixelWidth;
      this.canvas.height = pixelHeight;
    }
    this.draw(performance.now(), true);
  }

  private getOptions(introProgress: number): ProjectionOptions {
    const props = this.getProps();
    return {
      eye4: props.eye4,
      zoom: props.zoom * (0.9 + introProgress * 0.1),
      cameraDistance: 4.65,
      yaw: this.viewYaw,
      pitch: this.viewPitch,
      flat4d: props.flat4d,
      modelScale: props.polytope.modelScale,
    };
  }

  private frame = (now: number) => {
    if (this.disposed) return;
    const dt = Math.min(0.05, (now - this.lastFrame) / 1000 || 0.016);
    this.lastFrame = now;
    const props = this.getProps();

    if (props.autoOrbit && !this.drag) {
      const speed = props.speed;
      this.angles[0] += dt * 0.05 * speed;
      this.angles[1] += dt * 0.035 * speed;
      this.angles[2] += dt * 0.19 * speed;
      this.angles[3] += dt * 0.045 * speed;
      this.angles[4] += dt * 0.15 * speed;
      this.angles[5] += dt * 0.095 * speed;
      this.emitAngles();
    } else if (!this.drag) {
      const damp = Math.exp(-4.1 * dt);
      let moving = false;
      for (let i = 0; i < 6; i += 1) {
        if (Math.abs(this.velocity[i]) > 0.0002) {
          this.angles[i] += this.velocity[i] * dt;
          this.velocity[i] *= damp;
          moving = true;
        } else {
          this.velocity[i] = 0;
        }
      }
      if (moving) this.emitAngles();
    }

    if (props.selectedVertex !== this.selectedInternal) {
      this.selectedInternal = props.selectedVertex;
    }

    this.draw(now);
    this.fpsFrames += 1;
    if (now - this.fpsTime > 1000) {
      this.callbacks.onFps(
        Math.round((this.fpsFrames * 1000) / Math.max(1, now - this.fpsTime))
      );
      this.fpsFrames = 0;
      this.fpsTime = now;
    }
    this.raf = requestAnimationFrame(this.frame);
  };

  private pinchDistance() {
    const [a, b] = [...this.pointers.values()];
    if (!a || !b) return 0;
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  private onPointerDown = (event: PointerEvent) => {
    if (event.button !== 0 && event.pointerType === "mouse") return;
    try {
      this.canvas.setPointerCapture(event.pointerId);
    } catch {
      /* capture is an optimisation; synthetic or stale pointers may refuse it */
    }
    this.getProps().onUserInteract?.();
    this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    if (this.pointers.size >= 2) {
      // Second finger: switch from rotation to pinch-scaling.
      this.drag = null;
      this.velocity = [0, 0, 0, 0, 0, 0];
      this.pinch = {
        startDistance: Math.max(1, this.pinchDistance()),
        startZoom: this.getProps().zoom,
      };
      event.preventDefault();
      return;
    }
    this.drag = {
      lastX: event.clientX,
      lastY: event.clientY,
      startX: event.clientX,
      startY: event.clientY,
      moved: 0,
      lastTime: performance.now(),
    };
    this.velocity = [0, 0, 0, 0, 0, 0];
    this.canvas.style.cursor = "grabbing";
    event.preventDefault();
  };

  private rotateFromDrag(dx: number, dy: number, shift: boolean) {
    if (shift) {
      this.viewYaw += dx * 0.006;
      this.viewPitch = clamp(
        this.viewPitch + dy * 0.006,
        -1.3,
        1.3
      );
    } else {
      this.angles[4] += dx * 0.0064;
      this.angles[2] += dy * 0.0064;
    }
  }

  private onPointerMove = (event: PointerEvent) => {
    if (this.pointers.has(event.pointerId)) {
      this.pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    if (this.pinch) {
      if (this.pointers.size >= 2) {
        const ratio = this.pinchDistance() / this.pinch.startDistance;
        this.callbacks.onZoom(
          clamp(this.pinch.startZoom * ratio, 0.55, 1.85)
        );
      }
      return;
    }
    if (this.drag) {
      const now = performance.now();
      const dt = Math.max(0.01, (now - this.drag.lastTime) / 1000);
      const dx = event.clientX - this.drag.lastX;
      const dy = event.clientY - this.drag.lastY;
      this.drag.lastX = event.clientX;
      this.drag.lastY = event.clientY;
      this.drag.moved += Math.abs(dx) + Math.abs(dy);
      this.drag.lastTime = now;
      this.rotateFromDrag(dx, dy, event.shiftKey);
      if (event.shiftKey) {
        this.velocity = [0, 0, 0, 0, 0, 0];
      } else {
        this.velocity[4] = clamp((dx * 0.0064) / dt, -4, 4);
        this.velocity[2] = clamp((dy * 0.0064) / dt, -4, 4);
        this.emitAngles(true);
      }
      return;
    }

    const point = this.screenPosition(event.clientX, event.clientY);
    const hit = this.pick(point.x, point.y, 18);
    this.hoverIndex = hit;
    this.canvas.style.cursor = hit !== null ? "pointer" : "grab";
  };

  private onPointerUp = (event: PointerEvent) => {
    this.pointers.delete(event.pointerId);
    try {
      if (this.canvas.hasPointerCapture(event.pointerId)) {
        this.canvas.releasePointerCapture(event.pointerId);
      }
    } catch {
      /* ignore */
    }
    if (this.pinch) {
      if (this.pointers.size < 2) this.pinch = null;
      return;
    }
    if (!this.drag) return;
    const wasClick = this.drag.moved < 5;
    this.drag = null;
    this.canvas.style.cursor = this.hoverIndex !== null ? "pointer" : "grab";
    if (wasClick) {
      const point = this.screenPosition(event.clientX, event.clientY);
      const hit = this.pick(point.x, point.y, 22);
      this.selectedInternal = hit;
      this.callbacks.onSelect(hit);
      this.velocity = [0, 0, 0, 0, 0, 0];
    } else {
      this.emitAngles(true);
    }
  };

  private onPointerLeave = () => {
    if (!this.drag) {
      this.hoverIndex = null;
      this.canvas.style.cursor = "grab";
    }
  };

  private onWheel = (event: WheelEvent) => {
    event.preventDefault();
    const props = this.getProps();
    const factor = Math.exp(-event.deltaY * 0.0011);
    this.callbacks.onZoom(clamp(props.zoom * factor, 0.55, 1.85));
  };

  private onDoubleClick = () => {
    this.viewYaw = 0.44;
    this.viewPitch = 0.23;
  };

  private screenPosition(clientX: number, clientY: number) {
    const rect = this.canvas.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  }

  private pick(x: number, y: number, radius: number): number | null {
    let best: number | null = null;
    let bestDistance = radius;
    for (const point of this.vertexScreens) {
      if (!point.visible) continue;
      const distance = Math.hypot(point.screenX - x, point.screenY - y);
      if (distance < bestDistance) {
        best = point.index;
        bestDistance = distance;
      }
    }
    return best;
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    intro: number
  ) {
    const { width, height } = this;
    const cx = width / 2;
    const cy = height * 0.505;
    const radius = Math.min(width, height) * 0.64;
    ctx.clearRect(0, 0, width, height);

    const glow = ctx.createRadialGradient(
      cx,
      cy,
      radius * 0.05,
      cx,
      cy,
      radius
    );
    glow.addColorStop(0, `rgba(127, 160, 147, ${0.1 * intro})`);
    glow.addColorStop(0.42, `rgba(74, 104, 100, ${0.045 * intro})`);
    glow.addColorStop(0.75, "rgba(20, 33, 33, 0.012)");
    glow.addColorStop(1, "rgba(6, 8, 9, 0)");
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    // A barely-there measurement ellipse gives the projection a physical stage.
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy + radius * 0.58, radius * 0.72, radius * 0.14, 0, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(221, 217, 199, 0.045)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(
      cx,
      cy + radius * 0.58,
      radius * 0.44,
      radius * 0.084,
      0,
      0,
      Math.PI * 2
    );
    ctx.strokeStyle = "rgba(221, 217, 199, 0.025)";
    ctx.stroke();
    ctx.restore();
  }

  private drawDust(
    ctx: CanvasRenderingContext2D,
    now: number,
    intro: number
  ) {
    const props = this.getProps();
    if (!props.showDust) return;
    const time = (now - this.startTime) / 1000;
    const dustAngles: PlaneTuple = [
      time * 0.009,
      0.22 + time * 0.004,
      0.12 + time * 0.016,
      0.22 + time * 0.005,
      time * 0.012,
      0.16 + time * 0.006,
    ];
    const options: ProjectionOptions = {
      eye4: Math.max(4.5, props.eye4 + 2.2),
      zoom: props.zoom * 1.08,
      cameraDistance: 4.65,
      yaw: this.viewYaw,
      pitch: this.viewPitch,
      flat4d: false,
      modelScale: 1,
    };
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (const particle of this.dust) {
      const projected = projectVertex(particle.point, dustAngles, options, {
        width: this.width,
        height: this.height,
      });
      if (!projected.visible) continue;
      const x = projected.screenX;
      const y = projected.screenY;
      if (x < -20 || y < -20 || x > this.width + 20 || y > this.height + 20) {
        continue;
      }
      const depth = clamp(1 - (projected.depth + 3) / 6, 0, 1);
      const alpha =
        particle.alpha *
        intro *
        (0.25 + depth * 0.75) *
        (0.72 + Math.sin(time * particle.speed + particle.phase) * 0.28);
      ctx.fillStyle = rgba(DUST_TINTS[particle.tint], alpha);
      ctx.beginPath();
      ctx.arc(x, y, particle.radius * Math.min(1.35, this.dpr), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private draw(
    now: number,
    force = false
  ) {
    if (!this.width || !this.height) return;
    const ctx = this.ctx;
    const props = this.getProps();
    const intro = easeOut((now - this.startTime) / 1100);
    ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.drawBackground(ctx, intro);
    this.drawDust(ctx, now, intro);

    const polytope = props.polytope;
    const options = this.getOptions(intro);
    const layoutOptions = { ...options, zoom: 1 };
    const viewport = { width: this.width, height: this.height };
    const projected = polytope.vertices.map((vertex) =>
      projectVertex(vertex, this.angles, layoutOptions, viewport)
    );

    // Auto-fit the shadow without losing the true perspective variation. This
    // keeps every form legible at any DPR, and turns the 4D camera into a
    // composition tool rather than a source of accidental clipping.
    const rawCx = this.width / 2;
    const rawCy = this.height / 2;
    let maxX = 0;
    let maxY = 0;
    for (const point of projected) {
      if (!point.visible) continue;
      maxX = Math.max(maxX, Math.abs(point.screenX - rawCx));
      maxY = Math.max(maxY, Math.abs(point.screenY - rawCy));
    }
    if (maxX < 1 && maxY < 1) {
      maxX = 1;
      maxY = 1;
    }
    const targetFit = clamp(
      Math.min(
        (this.width * (this.width < 620 ? 0.358 : 0.338)) / Math.max(1, maxX),
        (this.height * 0.385) / Math.max(1, maxY)
      ),
      0.22,
      2.8
    );
    if (this.fit === 0) this.fit = targetFit;
    else this.fit += (targetFit - this.fit) * 0.085;
    const screenScale = this.fit * props.zoom * (0.9 + intro * 0.1);
    const fittedCx = rawCx + this.width * 0.012;
    const fittedCy = rawCy - this.height * 0.012;
    const applyFit = <T extends ProjectedPoint>(point: T): T => {
      point.screenX = fittedCx + (point.screenX - rawCx) * screenScale;
      point.screenY = fittedCy + (point.screenY - rawCy) * screenScale;
      return point;
    };
    projected.forEach(applyFit);

    this.vertexScreens = projected.map((point, index) => ({
      ...point,
      index,
    }));

    const visibleWeights = projected
      .filter((point) => point.visible)
      .map((point) => point.w);
    const minW = visibleWeights.length ? Math.min(...visibleWeights) : -1;
    const maxW = visibleWeights.length ? Math.max(...visibleWeights) : 1;
    const spanW = Math.max(0.001, maxW - minW);
    const normW = (w: number) => clamp((w - minW) / spanW, 0, 1);
    const dim = props.sliceEnabled ? 0.42 : 1;
    const faceAlpha = props.opacity * dim * (0.34 + intro * 0.66);
    const scale = Math.min(this.width, this.height) / 640;
    const countScale = clamp(24 / Math.max(1, polytope.faces.length), 0.5, 1);
    const edgeDim = props.sliceEnabled ? 0.24 : 1;

    if (props.showFaces && faceAlpha > 0.01) {
      const faces = polytope.faces
        .map((face, index) => {
          const points = face.map((vertexIndex) => projected[vertexIndex]);
          if (points.some((point) => !point.visible)) return null;
          const averageW =
            points.reduce((total, point) => total + point.w, 0) / points.length;
          const averageDepth =
            points.reduce((total, point) => total + point.depth, 0) /
            points.length;
          return { points, averageW, averageDepth, index };
        })
        .filter((face): face is NonNullable<typeof face> => Boolean(face))
        .sort((a, b) => a.averageDepth - b.averageDepth);

      for (const face of faces) {
        const tint = FACE_TINTS[polytope.faceGroups[face.index] % FACE_TINTS.length];
        const t = normW(face.averageW);
        const color = mixColor(tint, EDGE_NEAR, t * 0.22);
        const alpha = faceAlpha * countScale * (0.017 + t * 0.051);
        ctx.beginPath();
        face.points.forEach((point, index) => {
          if (index === 0) ctx.moveTo(point.screenX, point.screenY);
          else ctx.lineTo(point.screenX, point.screenY);
        });
        ctx.closePath();
        ctx.fillStyle = rgba(color, alpha);
        ctx.fill();
        if (props.opacity > 0.45) {
          ctx.strokeStyle = rgba(color, alpha * 0.8);
          ctx.lineWidth = 0.7;
          ctx.stroke();
        }
      }
    }

    const renderedEdges = polytope.edges
      .map(([a, b]) => {
        const from = projected[a];
        const to = projected[b];
        if (!from.visible || !to.visible) return null;
        return { from, to, w: (from.w + to.w) / 2, depth: (from.depth + to.depth) / 2 };
      })
      .filter((edge): edge is NonNullable<typeof edge> => Boolean(edge))
      .sort((a, b) => a.w - b.w);

    // Additive under-stroke makes the form feel illuminated rather than drawn.
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const edge of renderedEdges) {
      const t = normW(edge.w);
      const color = mixColor(EDGE_FAR, EDGE_NEAR, t);
      ctx.strokeStyle = rgba(color, faceAlpha * edgeDim * (0.035 + t * 0.08));
      ctx.lineWidth = (3.2 + t * 3.2) * scale;
      ctx.beginPath();
      ctx.moveTo(edge.from.screenX, edge.from.screenY);
      ctx.lineTo(edge.to.screenX, edge.to.screenY);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.lineCap = "round";
    ctx.globalCompositeOperation = "source-over";
    for (const edge of renderedEdges) {
      const t = normW(edge.w);
      const color = mixColor(EDGE_FAR, EDGE_NEAR, t);
      ctx.strokeStyle = rgba(color, (0.24 + t * 0.7) * (0.38 + faceAlpha * 0.62) * edgeDim);
      ctx.lineWidth = (0.72 + t * 0.68) * Math.max(0.85, scale);
      ctx.beginPath();
      ctx.moveTo(edge.from.screenX, edge.from.screenY);
      ctx.lineTo(edge.to.screenX, edge.to.screenY);
      ctx.stroke();
    }
    ctx.restore();

    if (props.selectedVertex !== null) {
      const connections = polytope.edges.filter(([a, b]) =>
        a === props.selectedVertex || b === props.selectedVertex
      );
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      for (const [a, b] of connections) {
        const from = projected[a];
        const to = projected[b];
        if (!from?.visible || !to?.visible) continue;
        ctx.strokeStyle = "rgba(255, 201, 143, 0.24)";
        ctx.lineWidth = 4.4 * Math.max(0.8, scale);
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(from.screenX, from.screenY);
        ctx.lineTo(to.screenX, to.screenY);
        ctx.stroke();
      }
      ctx.restore();
      ctx.save();
      for (const [a, b] of connections) {
        const from = projected[a];
        const to = projected[b];
        if (!from?.visible || !to?.visible) continue;
        ctx.strokeStyle = "rgba(255, 218, 174, 0.86)";
        ctx.lineWidth = 1.15 * Math.max(0.8, scale);
        ctx.beginPath();
        ctx.moveTo(from.screenX, from.screenY);
        ctx.lineTo(to.screenX, to.screenY);
        ctx.stroke();
      }
      ctx.restore();
    }

    if (props.selectedVertex !== null) {
      const selected = projected[props.selectedVertex];
      if (selected?.visible) {
        const from = selected;
        ctx.save();
        ctx.setLineDash([2, 5]);
        ctx.lineWidth = 0.8;
        ctx.strokeStyle = "rgba(255, 220, 177, 0.52)";
        ctx.beginPath();
        ctx.moveTo(this.width / 2, this.height / 2);
        ctx.lineTo(from.screenX, from.screenY);
        ctx.stroke();
        ctx.restore();
      }
    }

    if (props.showNodes) {
      for (const point of [...this.vertexScreens]
        .filter((vertex) => vertex.visible)
        .sort((a, b) => a.w - b.w)) {
        const t = normW(point.w);
        const color = mixColor(EDGE_FAR, EDGE_NEAR, Math.pow(t, 0.8));
        const selected = point.index === props.selectedVertex;
        const hovered = point.index === this.hoverIndex;
        const radius =
          (selected ? 3.2 : hovered ? 2.8 : 1.45 + t * 1.1) *
          Math.max(0.9, scale);
        ctx.save();
        if (selected || hovered || t > 0.78) {
          ctx.shadowBlur = selected ? 18 : 10;
          ctx.shadowColor = selected ? "rgba(255, 206, 153, 0.9)" : rgba(color, 0.8);
        }
        ctx.fillStyle = rgba(
          selected ? [255, 235, 207] : color,
          (0.42 + t * 0.58) * (0.45 + intro * 0.55)
        );
        ctx.beginPath();
        ctx.arc(point.screenX, point.screenY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();

        if (selected || hovered) {
          const pulse = (Math.sin((now - this.startTime) / 420) + 1) / 2;
          ctx.save();
          ctx.strokeStyle = rgba(
            selected ? [255, 219, 174] : [236, 238, 226],
            selected ? 0.62 : 0.3
          );
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.arc(
            point.screenX,
            point.screenY,
            radius + 5 + pulse * 2,
            0,
            Math.PI * 2
          );
          ctx.stroke();
          ctx.setLineDash([1, 4]);
          ctx.strokeStyle = "rgba(238, 236, 225, 0.22)";
          ctx.beginPath();
          ctx.arc(point.screenX, point.screenY, radius + 12, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (selected || hovered) {
          const label = `v${String(point.index).padStart(2, "0")}`;
          const px = point.screenX + 12;
          const py = point.screenY - 12;
          ctx.save();
          ctx.font = '500 9px "JetBrains Mono Variable", monospace';
          const textWidth = ctx.measureText(label).width;
          ctx.fillStyle = "rgba(8, 12, 12, 0.78)";
          ctx.beginPath();
          ctx.roundRect(px - 5, py - 11, textWidth + 10, 16, 3);
          ctx.fill();
          ctx.strokeStyle = "rgba(236, 233, 219, 0.14)";
          ctx.lineWidth = 0.7;
          ctx.stroke();
          ctx.fillStyle = selected ? "rgba(255, 221, 176, 0.95)" : "rgba(215, 226, 216, 0.8)";
          ctx.fillText(label, px, py);
          ctx.restore();
        }
      }
    }

    if (props.sliceEnabled) {
      this.drawSlice(ctx, props, layoutOptions, viewport, applyFit);
    }

    if (!force) {
      // Empty branch intentionally left for future measurement overlays.
    }
  }

  private drawSlice(
    ctx: CanvasRenderingContext2D,
    props: HyperCanvasProps,
    options: ProjectionOptions,
    viewport: { width: number; height: number },
    applyFit: <T extends ProjectedPoint>(point: T) => T
  ) {
    const slice = slicePolytope(props.polytope, this.angles, props.sliceCut);
    const rendered = slice.segments
      .map((segment: SliceSegment) => {
        const a = applyFit(projectWorldVertex(segment.a, options, viewport));
        const b = applyFit(projectWorldVertex(segment.b, options, viewport));
        if (!a.visible || !b.visible) return null;
        return {
          a,
          b,
          w: (a.w + b.w) / 2,
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => Boolean(entry))
      .sort((a, b) => a.w - b.w);

    if (!rendered.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    ctx.lineCap = "round";
    for (const segment of rendered) {
      ctx.strokeStyle = "rgba(255, 195, 131, 0.13)";
      ctx.lineWidth = 11;
      ctx.beginPath();
      ctx.moveTo(segment.a.screenX, segment.a.screenY);
      ctx.lineTo(segment.b.screenX, segment.b.screenY);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.shadowBlur = 15;
    ctx.shadowColor = "rgba(255, 186, 116, 0.8)";
    ctx.strokeStyle = "rgba(255, 225, 183, 0.97)";
    ctx.lineWidth = 1.55;
    ctx.lineCap = "round";
    for (const segment of rendered) {
      ctx.beginPath();
      ctx.moveTo(segment.a.screenX, segment.a.screenY);
      ctx.lineTo(segment.b.screenX, segment.b.screenY);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    const endpointKeys = new Set<string>();
    for (const segment of rendered) {
      for (const point of [segment.a, segment.b]) {
        const key = `${Math.round(point.screenX)},${Math.round(point.screenY)}`;
        if (endpointKeys.has(key)) continue;
        endpointKeys.add(key);
        ctx.fillStyle = "rgba(255, 228, 191, 0.92)";
        ctx.beginPath();
        ctx.arc(point.screenX, point.screenY, 2.15, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  destroy() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.resizeObserver.disconnect();
    this.observer.disconnect();
    this.detachEvents();
  }
}

export default function HyperCanvas({
  canvasRef,
  selectedVertex,
  onAnglesChange,
  onSelectVertex,
  onZoomChange,
  onFps,
  ...props
}: HyperCanvasProps) {
  const engineRef = useRef<HyperEngine | null>(null);
  const propsRef = useRef({ ...props, selectedVertex } as HyperCanvasProps);
  const callbacksRef = useRef({ onAnglesChange, onSelectVertex, onZoomChange, onFps, onUserInteract: props.onUserInteract });
  const lastEmitted = useRef<PlaneTuple | null>(null);
  const previousOrbit = useRef(props.autoOrbit);
  const localCanvasRef = useRef<HTMLCanvasElement | null>(null);

  propsRef.current = { ...props, selectedVertex } as HyperCanvasProps;
  callbacksRef.current = { onAnglesChange, onSelectVertex, onZoomChange, onFps, onUserInteract: props.onUserInteract };

  useEffect(() => {
    const canvas = localCanvasRef.current;
    if (!canvas) return;
    if (canvasRef) {
      (canvasRef as { current: HTMLCanvasElement | null }).current = canvas;
    }
    const engine = new HyperEngine(
      canvas,
      () => propsRef.current,
      {
        onAngles: (angles) => {
          lastEmitted.current = angles;
          callbacksRef.current.onAnglesChange(angles);
        },
        onSelect: (index) => callbacksRef.current.onSelectVertex(index),
        onZoom: (zoom) => callbacksRef.current.onZoomChange(zoom),
        onFps: (fps) => callbacksRef.current.onFps(fps),
      }
    );
    engineRef.current = engine;
    return () => {
      engine.destroy();
      engineRef.current = null;
      if (canvasRef) {
        (canvasRef as { current: HTMLCanvasElement | null }).current = null;
      }
    };
  }, [canvasRef]);

  useEffect(() => {
    const engine = engineRef.current;
    if (!engine) return;
    const last = lastEmitted.current;
    if (
      last &&
      props.angles.every((angle, index) => {
        const delta = Math.atan2(
          Math.sin(angle - last[index]),
          Math.cos(angle - last[index])
        );
        return Math.abs(delta) < 0.002;
      })
    ) {
      return;
    }
    engine.setAngles(props.angles);
  }, [props.angles]);

  useEffect(() => {
    engineRef.current?.syncSelected(selectedVertex);
  }, [selectedVertex]);

  useEffect(() => {
    if (props.viewResetToken === undefined) return;
    engineRef.current?.resetView();
  }, [props.viewResetToken]);

  useEffect(() => {
    if (previousOrbit.current && !props.autoOrbit) {
      engineRef.current?.emitAngles(true);
    }
    previousOrbit.current = props.autoOrbit;
  }, [props.autoOrbit]);

  return (
    <canvas
      ref={localCanvasRef}
      className="hyper-canvas"
      role="img"
      aria-label={
        props.ariaLabel ??
        "Interactive four-dimensional polytope projection. Drag to rotate in four dimensions."
      }
      data-hypercanvas
    />
  );
}
