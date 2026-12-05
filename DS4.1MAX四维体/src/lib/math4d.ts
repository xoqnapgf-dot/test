export type Vec4 = [number, number, number, number];
export type PlaneTuple = [number, number, number, number, number, number];

export const PLANES = [
  { id: "XY", a: 0, b: 1, axes: "XY", title: "Depth · vertical" },
  { id: "XZ", a: 0, b: 2, axes: "XZ", title: "Depth · horizontal" },
  { id: "XW", a: 0, b: 3, axes: "XW", title: "Inward · vertical" },
  { id: "YZ", a: 1, b: 2, axes: "YZ", title: "Screen plane" },
  { id: "YW", a: 1, b: 3, axes: "YW", title: "Inward · horizontal" },
  { id: "ZW", a: 2, b: 3, axes: "ZW", title: "Inward · depth" },
] as const;

export const AXIS_NAMES = ["X", "Y", "Z", "W"] as const;

export const TAU = Math.PI * 2;

export const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v));

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const normalizeAngle = (angle: number) => {
  let a = angle % TAU;
  if (a > Math.PI) a -= TAU;
  if (a < -Math.PI) a += TAU;
  return a;
};

export const normalizeAngles = (angles: PlaneTuple): PlaneTuple =>
  angles.map(normalizeAngle) as PlaneTuple;

export function applyRotation(v: Vec4, angles: PlaneTuple): Vec4 {
  let [x, y, z, w] = v;
  for (let i = 0; i < PLANES.length; i += 1) {
    const { a, b } = PLANES[i];
    const c = Math.cos(angles[i]);
    const s = Math.sin(angles[i]);
    const p = [x, y, z, w];
    const u = p[a];
    const q = p[b];
    p[a] = u * c - q * s;
    p[b] = u * s + q * c;
    x = p[0];
    y = p[1];
    z = p[2];
    w = p[3];
  }
  return [x, y, z, w];
}

export interface ProjectionOptions {
  eye4: number;
  zoom: number;
  cameraDistance: number;
  yaw: number;
  pitch: number;
  flat4d: boolean;
  modelScale?: number;
}

export interface ProjectedPoint {
  x: number;
  y: number;
  z: number;
  w: number;
  scale4: number;
  screenX: number;
  screenY: number;
  depth: number;
  visible: boolean;
}

export const DEFAULT_PROJECTION: ProjectionOptions = {
  eye4: 3.1,
  zoom: 1,
  cameraDistance: 4.6,
  yaw: 0.42,
  pitch: 0.24,
  flat4d: false,
};

/**
 * A two-stage, physically consistent projection:
 *   R^4 -> rotate in all six orthogonal planes
 *   -> perspective onto a hyperplane at w = eye4 (4-camera)
 *   -> rotate a 3-camera around the projected form
 *   -> perspective onto the screen plane.
 * The returned x/y are in units of the smaller viewport dimension so the
 * projection is invariant under resizing.
 */
export function projectVertex(
  input: Vec4,
  angles: PlaneTuple,
  options: ProjectionOptions,
  viewport: { width: number; height: number }
): ProjectedPoint {
  const scale = options.modelScale ?? 1;
  const rotated = applyRotation(
    [input[0] * scale, input[1] * scale, input[2] * scale, input[3] * scale],
    angles
  );
  return projectWorldVertex(rotated, options, viewport);
}

export function projectWorldVertex(
  world: Vec4,
  options: ProjectionOptions,
  viewport: { width: number; height: number }
): ProjectedPoint {
  const [x, y, z, w] = world;
  const eye4 = Math.max(2.05, options.eye4);
  const denom4 = eye4 - w;
  const safeDenom4 = Math.max(0.16, Math.abs(denom4)) * (denom4 < 0 ? -1 : 1);
  const scale4 = options.flat4d ? 1 : eye4 / safeDenom4;
  const p3x = x * scale4;
  const p3y = y * scale4;
  const p3z = z * scale4;

  const cy = Math.cos(options.yaw);
  const sy = Math.sin(options.yaw);
  const cp = Math.cos(options.pitch);
  const sp = Math.sin(options.pitch);
  const x1 = p3x * cy + p3z * sy;
  const z1 = -p3x * sy + p3z * cy;
  const y1 = p3y * cp - z1 * sp;
  const z2 = p3y * sp + z1 * cp;

  const denom3 = options.cameraDistance - z2;
  const visible = denom4 > 0.09 && denom3 > 0.32;
  const safeDenom3 = Math.max(0.32, denom3);
  const focal = Math.min(viewport.width, viewport.height) * 0.94 * options.zoom;
  const screenX =
    viewport.width / 2 + (x1 * focal) / safeDenom3;
  const screenY =
    viewport.height / 2 - (y1 * focal) / safeDenom3;

  return {
    x,
    y,
    z,
    w,
    scale4,
    screenX,
    screenY,
    depth: z2,
    visible,
  };
}

export const axisColor = (axis: number) =>
  ["#f0c08e", "#a9e5da", "#a8c6f2", "#ddb3ee"][axis] ?? "#f2efe7";

/** Cubic ease for preset transitions. */
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

export const toDegrees = (radians: number) => (radians * 180) / Math.PI;
export const toRadians = (degrees: number) => (degrees * Math.PI) / 180;

export const formatDegrees = (radians: number) => {
  const d = Math.round((toDegrees(normalizeAngle(radians)) + 360) % 360);
  return `${String(d).padStart(d >= 100 ? 3 : 2, "0")}°`;
};

export const formatSigned = (value: number, precision = 2) => {
  const text = Math.abs(value).toFixed(precision);
  return `${value < -0.0001 ? "−" : value > 0.0001 ? "+" : " "}${text}`;
};
