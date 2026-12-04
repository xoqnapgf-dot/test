import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

/**
 * Gill shell: a thrown stoneware petal. Parametrised by height v∈[0,1] and lateral u∈[-1,1].
 * Built as a closed solid (outer skin with radiator ribs, inner skin, four edge strips) so it has
 * real thickness when it unfurls. Local frame: hinge at origin, shell rising along +Y, outward = +X.
 */
export function makeShellGeometry(opts: { height: number; baseR: number; bellyR: number; topR: number; halfAngle: number; thickness: number; ribs: number; segV?: number; segU?: number }) {
  const { height, baseR, bellyR, topR, halfAngle, thickness, ribs } = opts;
  const segV = opts.segV ?? 64;
  const segU = opts.segU ?? 48;

  const profileR = (v: number) => {
    // urn profile: base → belly (at v≈0.42) → top, smooth
    const a = Math.sin(Math.PI * Math.min(v / 0.84, 1)) ** 0.7;
    const r = baseR + (bellyR - baseR) * a;
    const taper = THREE.MathUtils.smoothstep(v, 0.6, 1);
    return r * (1 - taper) + topR * taper;
  };
  const widthAt = (v: number) => halfAngle * (0.55 + 0.45 * Math.sin(Math.PI * v) ** 0.5) * (1 - 0.35 * THREE.MathUtils.smoothstep(v, 0.8, 1));

  const surf = (inner: boolean) => {
    const pos: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    for (let i = 0; i <= segV; i++) {
      const v = i / segV;
      let r = profileR(v) - baseR; // relative to hinge radius
      const w = widthAt(v);
      for (let j = 0; j <= segU; j++) {
        const u = (j / segU) * 2 - 1;
        const th = u * w;
        let rr = r;
        if (!inner) {
          // radiator ribs along height, fading at tips; fin cross-section = soft triangle
          const fin = Math.abs(((u * ribs) % 2 + 2) % 2 - 1); // 0..1 triangle wave
          const fade = Math.sin(Math.PI * v) ** 0.6;
          rr += (1 - fin) * thickness * 0.9 * fade;
        } else {
          rr -= thickness;
        }
        // edge lip: bulge at lateral edges for a thrown rim
        const lip = THREE.MathUtils.smoothstep(Math.abs(u), 0.86, 1) * thickness * (inner ? 0 : 0.35);
        rr += lip;
        const x = (rr + baseR) * Math.cos(th) - baseR;
        const z = (rr + baseR) * Math.sin(th);
        pos.push(x, v * height, z);
        uv.push(u * 0.5 + 0.5, v);
      }
    }
    for (let i = 0; i < segV; i++)
      for (let j = 0; j < segU; j++) {
        const a = i * (segU + 1) + j;
        const b = a + segU + 1;
        if (inner) idx.push(a, a + 1, b, a + 1, b + 1, b);
        else idx.push(a, b, a + 1, a + 1, b, b + 1);
      }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };

  const outer = surf(false);
  const inner = surf(true);
  const strips: THREE.BufferGeometry[] = [];
  const oP = outer.getAttribute("position") as THREE.BufferAttribute;
  const iP = inner.getAttribute("position") as THREE.BufferAttribute;
  const stripFrom = (indices: number[], flip: boolean) => {
    const pos: number[] = [];
    const idx: number[] = [];
    indices.forEach((k) => {
      pos.push(oP.getX(k), oP.getY(k), oP.getZ(k));
      pos.push(iP.getX(k), iP.getY(k), iP.getZ(k));
    });
    for (let n = 0; n < indices.length - 1; n++) {
      const a = n * 2;
      if (flip) idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
      else idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(new Array((pos.length / 3) * 2).fill(0), 2));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  };
  const left: number[] = [], right: number[] = [], bottom: number[] = [], top: number[] = [];
  for (let i = 0; i <= segV; i++) { left.push(i * (segU + 1)); right.push(i * (segU + 1) + segU); }
  for (let j = 0; j <= segU; j++) { bottom.push(j); top.push(segV * (segU + 1) + j); }
  strips.push(stripFrom(left, false), stripFrom(right, true), stripFrom(bottom, true), stripFrom(top, false));
  const merged = mergeGeometries([outer, inner, ...strips], false)!;
  merged.computeBoundingSphere();
  return merged;
}

/** Accordion bellows body: lathe of a zigzag profile. Height 1, scale Y to animate. */
export function makeBellowsGeometry(radius: number, pleats: number, depth: number) {
  const pts: THREE.Vector2[] = [];
  const n = pleats * 2;
  for (let i = 0; i <= n; i++) {
    const y = i / n;
    const r = i % 2 === 0 ? radius : radius - depth;
    pts.push(new THREE.Vector2(r, y));
  }
  const g = new THREE.LatheGeometry(pts, 40);
  g.computeVertexNormals();
  return g;
}

/** Stepped circular terrace (lathe) used for the cistern basin */
export function makeTerraceGeometry(steps: { r: number; y: number }[], segments = 96) {
  const pts: THREE.Vector2[] = [];
  steps.forEach((s, i) => {
    if (i === 0) pts.push(new THREE.Vector2(0, s.y));
    pts.push(new THREE.Vector2(s.r, s.y));
    const next = steps[i + 1];
    if (next) pts.push(new THREE.Vector2(s.r, next.y));
  });
  const g = new THREE.LatheGeometry(pts, segments);
  g.computeVertexNormals();
  return g;
}

/** Thrown funnel / crown profile */
export function makeLatheFromProfile(profile: [number, number][], segments = 64) {
  const g = new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segments);
  g.computeVertexNormals();
  return g;
}

/** Glass vein: a tube along a sagging curve from the flue base to a cistern channel */
export function makeVeinCurve(angle: number, startR: number, startY: number, endR: number, endY: number) {
  const dir = new THREE.Vector3(Math.cos(angle), 0, Math.sin(angle));
  const p = (r: number, y: number) => dir.clone().multiplyScalar(r).setY(y);
  return new THREE.CatmullRomCurve3([
    p(startR, startY),
    p(startR + 1.5, startY - 0.4),
    p((startR + endR) * 0.45, startY * 0.55 + 0.8),
    p((startR + endR) * 0.75, endY + 1.8),
    p(endR - 0.6, endY + 0.6),
    p(endR, endY),
  ]);
}

/** Terrain: large disc with noise displacement — flat salt pan centre, mesas on the ring */
export function makeTerrainGeometry(radius: number, segs: number) {
  const g = new THREE.PlaneGeometry(radius * 2, radius * 2, segs, segs);
  g.rotateX(-Math.PI / 2);
  const pos = g.getAttribute("position") as THREE.BufferAttribute;
  const n2 = (x: number, z: number) => {
    let a = 0, f = 0.01, amp = 1;
    for (let i = 0; i < 5; i++) {
      a += amp * (Math.sin(x * f * 1.7 + Math.cos(z * f * 1.3)) * Math.cos(z * f * 2.1 + Math.sin(x * f * 0.7)));
      f *= 2.1; amp *= 0.5;
    }
    return a;
  };
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i), z = pos.getZ(i);
    const d = Math.hypot(x, z);
    // flat pan to 120, then rolling, then mesa ring 260-420
    const roll = THREE.MathUtils.smoothstep(d, 110, 220) * 6 * n2(x, z);
    const mesa = THREE.MathUtils.smoothstep(d, 240, 330) * (1 - THREE.MathUtils.smoothstep(d, 420, 600));
    const mesaH = mesa * (34 + 22 * n2(x * 0.5 + 100, z * 0.5)) * (0.6 + 0.4 * Math.max(0, Math.sin(Math.atan2(z, x) * 5 + n2(x, z))));
    const micro = (1 - THREE.MathUtils.smoothstep(d, 60, 120)) * 0.06 * n2(x * 25, z * 25);
    pos.setY(i, roll + mesaH + micro - 0.2);
  }
  g.computeVertexNormals();
  return g;
}

/** Simple segmented ring of rivet dummies around a band */
export function ringPoints(count: number, r: number, y: number) {
  const out: THREE.Vector3[] = [];
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    out.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
  }
  return out;
}
