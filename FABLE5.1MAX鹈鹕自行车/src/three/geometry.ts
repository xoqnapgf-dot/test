import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/* ------------------------------------------------------------------ */
/*  Tapered / profiled tube along an arbitrary curve                   */
/* ------------------------------------------------------------------ */

/** Returns the 2D section offset (u along frame-normal, v along frame-binormal) for arc parameter t and angle a. */
export type Section = (t: number, a: number) => [number, number];

export const ellipse =
  (rx: (t: number) => number, ry: (t: number) => number): Section =>
  (t, a) =>
    [Math.cos(a) * rx(t), Math.sin(a) * ry(t)];

export interface TubeOptions {
  segments: number;
  radial: number;
  section: Section;
  /** frame hint: the frame normal N is `up` made perpendicular to the tangent, B = T x N */
  up?: THREE.Vector3;
  capStart?: boolean;
  capEnd?: boolean;
  /** use arc-length parametrisation (slower). default true */
  uniform?: boolean;
}

const _P = new THREE.Vector3();
const _T = new THREE.Vector3();
const _N = new THREE.Vector3();
const _B = new THREE.Vector3();
const _R = new THREE.Vector3();
const _n = new THREE.Vector3();
const _tmp = new THREE.Vector3();

/**
 * Builds (or updates in place) a tube with arbitrary section profile.
 * Normals are analytic (profile + taper aware) so the seam is invisible.
 */
export function buildTube(
  curve: THREE.Curve<THREE.Vector3>,
  opts: TubeOptions,
  target?: THREE.BufferGeometry
): THREE.BufferGeometry {
  const { segments, radial, section } = opts;
  const up = opts.up ?? new THREE.Vector3(0, 0, 1);
  const uniform = opts.uniform !== false;
  const capStart = !!opts.capStart;
  const capEnd = !!opts.capEnd;
  const vpr = radial + 1;
  const ringVerts = (segments + 1) * vpr;
  const nVerts = ringVerts + (capStart ? 1 : 0) + (capEnd ? 1 : 0);

  let geo = target;
  let positions: Float32Array;
  let normals: Float32Array;
  let uvs: Float32Array;
  const fresh = !geo || geo.getAttribute("position")?.count !== nVerts;
  if (fresh) {
    geo = new THREE.BufferGeometry();
    positions = new Float32Array(nVerts * 3);
    normals = new Float32Array(nVerts * 3);
    uvs = new Float32Array(nVerts * 2);
    const index: number[] = [];
    for (let i = 0; i < segments; i++) {
      for (let j = 0; j < radial; j++) {
        const a = i * vpr + j;
        const b = a + vpr;
        const c = b + 1;
        const d = a + 1;
        index.push(a, d, b, b, d, c);
      }
    }
    let capIdx = ringVerts;
    if (capStart) {
      for (let j = 0; j < radial; j++) index.push(capIdx, j + 1, j);
      capIdx++;
    }
    if (capEnd) {
      const base = segments * vpr;
      for (let j = 0; j < radial; j++) index.push(capIdx, base + j, base + j + 1);
    }
    geo.setIndex(index);
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geo.setAttribute("normal", new THREE.BufferAttribute(normals, 3));
    geo.setAttribute("uv", new THREE.BufferAttribute(uvs, 2));
  } else {
    positions = (geo!.getAttribute("position") as THREE.BufferAttribute).array as Float32Array;
    normals = (geo!.getAttribute("normal") as THREE.BufferAttribute).array as Float32Array;
    uvs = (geo!.getAttribute("uv") as THREE.BufferAttribute).array as Float32Array;
  }

  const L = uniform ? curve.getLength() : 1;
  const eps = 1 / (segments * 4);
  const da = 1e-3;
  const startT = new THREE.Vector3();
  const endT = new THREE.Vector3();

  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    if (uniform) {
      curve.getPointAt(t, _P);
      curve.getTangentAt(t, _T);
    } else {
      curve.getPoint(t, _P);
      curve.getTangent(t, _T);
    }
    if (i === 0) startT.copy(_T);
    if (i === segments) endT.copy(_T);
    _N.copy(up).addScaledVector(_T, -_T.dot(up));
    if (_N.lengthSq() < 1e-8) {
      _N.set(1, 0, 0).addScaledVector(_T, -_T.x);
      if (_N.lengthSq() < 1e-8) _N.set(0, 1, 0).addScaledVector(_T, -_T.y);
    }
    _N.normalize();
    _B.crossVectors(_T, _N);

    const t0 = Math.max(0, t - eps);
    const t1 = Math.min(1, t + eps);
    const ds = (t1 - t0) * L;

    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const [u, v] = section(t, a);
      const vi = i * vpr + j;
      positions[vi * 3] = _P.x + _N.x * u + _B.x * v;
      positions[vi * 3 + 1] = _P.y + _N.y * u + _B.y * v;
      positions[vi * 3 + 2] = _P.z + _N.z * u + _B.z * v;

      // ring tangent
      const [u2, v2] = section(t, a + da);
      const du = (u2 - u) / da;
      const dv = (v2 - v) / da;
      _R.set(0, 0, 0).addScaledVector(_N, du).addScaledVector(_B, dv);
      _n.crossVectors(_R, _T);
      if (_n.lengthSq() < 1e-12) {
        _n.copy(_N).multiplyScalar(Math.cos(a)).addScaledVector(_B, Math.sin(a));
      }
      _n.normalize();
      // taper slope
      const [ua, va] = section(t0, a);
      const [ub, vb] = section(t1, a);
      const ra = Math.hypot(ua, va);
      const rb = Math.hypot(ub, vb);
      const slope = ds > 1e-9 ? (rb - ra) / ds : 0;
      _n.addScaledVector(_T, -slope).normalize();
      normals[vi * 3] = _n.x;
      normals[vi * 3 + 1] = _n.y;
      normals[vi * 3 + 2] = _n.z;
      uvs[vi * 2] = t;
      uvs[vi * 2 + 1] = j / radial;
    }
  }
  let capIdx = ringVerts;
  if (capStart) {
    uniform ? curve.getPointAt(0, _tmp) : curve.getPoint(0, _tmp);
    positions.set([_tmp.x, _tmp.y, _tmp.z], capIdx * 3);
    normals.set([-startT.x, -startT.y, -startT.z], capIdx * 3);
    uvs.set([0, 0.5], capIdx * 2);
    capIdx++;
  }
  if (capEnd) {
    uniform ? curve.getPointAt(1, _tmp) : curve.getPoint(1, _tmp);
    positions.set([_tmp.x, _tmp.y, _tmp.z], capIdx * 3);
    normals.set([endT.x, endT.y, endT.z], capIdx * 3);
    uvs.set([1, 0.5], capIdx * 2);
  }
  (geo!.getAttribute("position") as THREE.BufferAttribute).needsUpdate = true;
  (geo!.getAttribute("normal") as THREE.BufferAttribute).needsUpdate = true;
  if (fresh) {
    geo!.computeBoundingSphere();
    geo!.computeBoundingBox();
  }
  return geo!;
}

/** Straight bone geometry along +Y from 0 to `length`, with elliptical taper. */
export function boneGeometry(
  length: number,
  rx0: number,
  ry0: number,
  rx1: number,
  ry1: number,
  radial = 16,
  segments = 10,
  bulge = 0
): THREE.BufferGeometry {
  const curve = new THREE.LineCurve3(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0, length, 0));
  const smooth = (t: number) => t * t * (3 - 2 * t);
  const b = (t: number) => 1 + bulge * Math.sin(Math.PI * t);
  return buildTube(curve, {
    segments,
    radial,
    up: new THREE.Vector3(1, 0, 0),
    capStart: true,
    capEnd: true,
    uniform: false,
    section: (t, a) => {
      const s = smooth(t);
      const rx = (rx0 + (rx1 - rx0) * s) * b(t);
      const ry = (ry0 + (ry1 - ry0) * s) * b(t);
      return [Math.cos(a) * rx, Math.sin(a) * ry];
    },
  });
}

/* ------------------------------------------------------------------ */
/*  Small helpers                                                      */
/* ------------------------------------------------------------------ */

const _up = new THREE.Vector3(0, 1, 0);
const _dir = new THREE.Vector3();

/** position + quaternion to place a +Y-aligned cylinder of `length` between a and b */
export function cylinderTransform(a: THREE.Vector3, b: THREE.Vector3) {
  _dir.subVectors(b, a);
  const length = _dir.length();
  _dir.normalize();
  const quaternion = new THREE.Quaternion().setFromUnitVectors(_up, _dir);
  const position = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
  return { position, quaternion, length };
}

const _X = new THREE.Vector3();
const _Y = new THREE.Vector3();
const _Z = new THREE.Vector3();
const _M = new THREE.Matrix4();

/**
 * Orients `obj` so that its local +Y points from `from` to `to`, and its local +Z is
 * as close as possible to `normalHint`. Sets obj.position = from.
 */
export function orientBone(obj: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, normalHint: THREE.Vector3) {
  _Y.subVectors(to, from).normalize();
  _Z.copy(normalHint).addScaledVector(_Y, -_Y.dot(normalHint));
  if (_Z.lengthSq() < 1e-8) _Z.set(0, 0, 1).addScaledVector(_Y, -_Y.z);
  _Z.normalize();
  _X.crossVectors(_Y, _Z).normalize();
  _M.makeBasis(_X, _Y, _Z);
  obj.quaternion.setFromRotationMatrix(_M);
  obj.position.copy(from);
}

const _d = new THREE.Vector3();
const _perp = new THREE.Vector3();

/**
 * Two-bone IK. Writes the joint position into `outJoint` and returns the (possibly clamped) end position in `outEnd`.
 */
export function solveIK(
  root: THREE.Vector3,
  target: THREE.Vector3,
  l1: number,
  l2: number,
  pole: THREE.Vector3,
  outJoint: THREE.Vector3,
  outEnd: THREE.Vector3
) {
  _d.subVectors(target, root);
  let dist = _d.length();
  const maxD = (l1 + l2) * 0.9995;
  const minD = Math.abs(l1 - l2) * 1.0005;
  if (dist > maxD) dist = maxD;
  if (dist < minD) dist = minD;
  _d.normalize();
  _perp.copy(pole).addScaledVector(_d, -_d.dot(pole));
  if (_perp.lengthSq() < 1e-8) _perp.set(0, 1, 0).addScaledVector(_d, -_d.y);
  _perp.normalize();
  const cosA = THREE.MathUtils.clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
  const sinA = Math.sqrt(1 - cosA * cosA);
  outJoint.copy(root).addScaledVector(_d, l1 * cosA).addScaledVector(_perp, l1 * sinA);
  outEnd.copy(root).addScaledVector(_d, dist);
}

/* ------------------------------------------------------------------ */
/*  Shapes                                                             */
/* ------------------------------------------------------------------ */

/** Chainring / cog: extruded along +Z, centred. */
export function gearGeometry(
  teeth: number,
  rOuter: number,
  rRoot: number,
  thickness: number,
  holeR: number,
  spiderHoles = 0,
  spiderR = 0,
  spiderHoleR = 0
) {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const pts: [number, number][] = [
      [a0, rRoot],
      [a0 + step * 0.18, rRoot],
      [a0 + step * 0.32, rOuter],
      [a0 + step * 0.5, rOuter],
      [a0 + step * 0.64, rRoot],
      [a0 + step * 0.82, rRoot],
    ];
    for (const [a, r] of pts) {
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0 && a === a0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
  }
  shape.closePath();
  const hole = new THREE.Path();
  hole.absarc(0, 0, holeR, 0, Math.PI * 2, true);
  shape.holes.push(hole);
  for (let i = 0; i < spiderHoles; i++) {
    const a = (i / spiderHoles) * Math.PI * 2 + Math.PI / spiderHoles;
    const h = new THREE.Path();
    h.absarc(Math.cos(a) * spiderR, Math.sin(a) * spiderR, spiderHoleR, 0, Math.PI * 2, true);
    shape.holes.push(h);
  }
  const geo = new THREE.ExtrudeGeometry(shape, { depth: thickness, bevelEnabled: false, curveSegments: 8 });
  geo.translate(0, 0, -thickness / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Webbed (totipalmate) pelican foot. Toes point +X, lies in the XZ plane, origin at the ankle. */
export function webbedFootGeometry(scale = 1) {
  const s = new THREE.Shape();
  const toes = [
    { ang: -0.62, len: 0.085 },
    { ang: -0.22, len: 0.115 },
    { ang: 0.2, len: 0.12 },
    { ang: 0.6, len: 0.09 },
  ];
  const tip = (t: { ang: number; len: number }) => [Math.cos(t.ang) * t.len, Math.sin(t.ang) * t.len] as const;
  // heel
  s.moveTo(-0.028, -0.018);
  // outer edge of first toe
  const t0 = tip(toes[0]);
  s.quadraticCurveTo(0.02, -0.055, t0[0], t0[1] - 0.006);
  s.lineTo(t0[0] + 0.012, t0[1] + 0.002); // claw
  for (let i = 0; i < toes.length - 1; i++) {
    const a = tip(toes[i]);
    const b = tip(toes[i + 1]);
    // webbing dips back toward the ankle between toe tips
    const cx = (a[0] + b[0]) * 0.5 * 0.62;
    const cy = (a[1] + b[1]) * 0.5 * 0.62;
    s.quadraticCurveTo(cx, cy, b[0], b[1] - 0.004);
    s.lineTo(b[0] + 0.012, b[1] + 0.004); // claw
    s.lineTo(b[0] + 0.001, b[1] + 0.009);
  }
  const t3 = tip(toes[3]);
  s.quadraticCurveTo(0.02, 0.058, -0.028, 0.018);
  s.quadraticCurveTo(-0.04, 0, -0.028, -0.018);
  void t3;
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.011,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 2,
    curveSegments: 10,
  });
  geo.rotateX(-Math.PI / 2); // shape XY -> XZ, extrude +Z -> +Y
  geo.translate(0, 0, 0);
  if (scale !== 1) geo.scale(scale, scale, scale);
  geo.computeVertexNormals();
  return geo;
}

/** Leather saddle, nose pointing +X, thickness along +Y, centred at origin on its base. */
export function saddleGeometry() {
  const s = new THREE.Shape();
  s.moveTo(0.15, 0);
  s.bezierCurveTo(0.1, 0.028, 0.0, 0.05, -0.06, 0.085);
  s.bezierCurveTo(-0.12, 0.1, -0.16, 0.06, -0.16, 0.0);
  s.bezierCurveTo(-0.16, -0.06, -0.12, -0.1, -0.06, -0.085);
  s.bezierCurveTo(0.0, -0.05, 0.1, -0.028, 0.15, 0);
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.03,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.012,
    bevelSegments: 4,
    curveSegments: 14,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeVertexNormals();
  return geo;
}

/** Feather: flattened ellipsoid pointing +X with its base at the origin. */
export function featherGeometry(length: number, width: number, thick: number) {
  const g = new THREE.SphereGeometry(1, 20, 10);
  g.scale(length / 2, thick / 2, width / 2);
  g.translate(length / 2, 0, 0);
  return g;
}

/** Merged radial spokes for one wheel in the XY plane (axle along Z). */
export function spokesGeometry(count: number, hubR: number, hubHalfWidth: number, rimR: number, radius = 0.0018) {
  const parts: THREE.BufferGeometry[] = [];
  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * Math.PI * 2;
    const side = i % 2 === 0 ? 1 : -1;
    const cross = ((i % 4 < 2 ? 1 : -1) * Math.PI * 2) / count * 1.5; // slight crossing pattern
    a.set(Math.cos(ang) * hubR, Math.sin(ang) * hubR, side * hubHalfWidth);
    b.set(Math.cos(ang + cross) * rimR, Math.sin(ang + cross) * rimR, 0);
    const { position, quaternion, length } = cylinderTransform(a, b);
    const g = new THREE.CylinderGeometry(radius, radius, length, 5, 1);
    g.applyQuaternion(quaternion);
    g.translate(position.x, position.y, position.z);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false)!;
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Many straight rods merged into a single geometry (one draw call). */
export function rodsGeometry(rods: { a: THREE.Vector3; b: THREE.Vector3; r?: number }[], radius = 0.004, radial = 6) {
  const parts: THREE.BufferGeometry[] = [];
  for (const rod of rods) {
    const { position, quaternion, length } = cylinderTransform(rod.a, rod.b);
    const g = new THREE.CylinderGeometry(rod.r ?? radius, rod.r ?? radius, length, radial, 1);
    g.applyQuaternion(quaternion);
    g.translate(position.x, position.y, position.z);
    parts.push(g);
  }
  const merged = mergeGeometries(parts, false)!;
  parts.forEach((p) => p.dispose());
  return merged;
}

/** Closed chain path around two sprockets (centres in XY plane, same z). */
export function chainCurve(c1: THREE.Vector3, r1: number, c2: THREE.Vector3, r2: number, z: number) {
  const dx = c2.x - c1.x;
  const dy = c2.y - c1.y;
  const D = Math.hypot(dx, dy);
  const th = Math.atan2(dy, dx);
  const al = Math.acos((r1 - r2) / D);
  const pts: THREE.Vector3[] = [];
  const arc = (c: THREE.Vector3, r: number, a0: number, a1: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = a0 + ((a1 - a0) * i) / (n - 1);
      pts.push(new THREE.Vector3(c.x + Math.cos(a) * r, c.y + Math.sin(a) * r, z));
    }
  };
  const line = (a: THREE.Vector3, b: THREE.Vector3, n: number) => {
    for (let i = 1; i < n; i++) pts.push(a.clone().lerp(b, i / n));
  };
  // tangent points sit at angles th±al on both sprockets.
  // 1) around the FAR side of the big sprocket: from (th-al) decreasing through (th+PI) to (th+al-2PI)
  arc(c1, r1, th - al, th - al - (2 * Math.PI - 2 * al), 26);
  // 2) bottom run to the small sprocket at (th+al)
  const b1 = pts[pts.length - 1];
  const b2 = new THREE.Vector3(c2.x + Math.cos(th + al) * r2, c2.y + Math.sin(th + al) * r2, z);
  line(b1, b2, 8);
  // 3) around the far side of the small sprocket: (th+al) decreasing through th to (th-al)
  arc(c2, r2, th + al, th - al, 14);
  const t2 = pts[pts.length - 1];
  const t1 = pts[0];
  line(t2, t1, 8);
  const curve = new THREE.CatmullRomCurve3(pts, true, "centripetal", 0.5);
  return curve;
}

/** Sagging rope between two points (catenary-ish parabola). */
export function ropeCurve(a: THREE.Vector3, b: THREE.Vector3, sag: number) {
  const ctrl = a.clone().lerp(b, 0.5);
  ctrl.y -= sag * 2; // quadratic bezier midpoint = (a + 2c + b)/4  ->  dips by `sag`
  return new THREE.QuadraticBezierCurve3(a, ctrl, b);
}
