import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { meshSDF, opRoundIntersect, sdRoundRect2 } from "../core/sdf";
import {
  T, useTimeline, seg, invLerp, lerp, easeOutBack, easeOutCubic, easeInOutCubic, easeOutQuint, smoothstep, clamp,
} from "../core/timeline";
import {
  coverGloss, coverMatte, stripeMat, coreMat, coreInner, blackMatte, blackGloss, portMetal, chrome, copper,
  aluminium, darkPlastic, ledWhite, pcbMat,
} from "./materials";

/* --------------------------------------------------------------- */
/*  Dimensions (1 unit = 100 mm) – PS5 Pro: 388 × 89 × 216 mm       */
/* --------------------------------------------------------------- */
export const H = 3.88;
export const D = 2.16;
export const W = 0.89;
const CORE_HALF = 0.275; // half width of the black core
const COVER_T = 0.17;
const SPLIT_LO = 1.86;
const SPLIT_HI = 2.22;
export const STAND_H = 0.11;
const FIN_Y = [1.92, 2.04, 2.16];

/* -------------------------- geometry ---------------------------- */
function coverSDF(yMin: number, yMax: number, rTop: number, rBot: number) {
  const cy = (yMin + yMax) / 2, hy = (yMax - yMin) / 2, hz = D / 2;
  return (x: number, y: number, z: number) => {
    const yn = (y - H / 2) / (H / 2);
    // gentle concave sweep on the front edge
    const zz = z > 0 ? z + 0.035 * (1 - yn * yn) : z;
    const d2 = sdRoundRect2(zz, y - cy, hz, hy, rTop, rBot, rTop, rBot);
    const xi = x - CORE_HALF;
    const zn = z / hz;
    // pillow: bulges outward towards the middle, flares slightly at the ends
    const xo = COVER_T + 0.034 * (1 - zn * zn) + 0.022 * yn * yn;
    const d1 = Math.max(-xi, xi - xo);
    return opRoundIntersect(d1, d2, 0.055);
  };
}

function silhouette(z0: number, z1: number, y0: number, y1: number, rT: number, rB: number) {
  const s = new THREE.Shape();
  s.moveTo(z0 + rB, y0);
  s.lineTo(z1 - rB, y0);
  s.quadraticCurveTo(z1, y0, z1, y0 + rB);
  s.lineTo(z1, y1 - rT);
  s.quadraticCurveTo(z1, y1, z1 - rT, y1);
  s.lineTo(z0 + rT, y1);
  s.quadraticCurveTo(z0, y1, z0, y1 - rT);
  s.lineTo(z0, y0 + rB);
  s.quadraticCurveTo(z0, y0, z0 + rB, y0);
  return s;
}

/** shape is built in (z,y); extrude along +x (thickness) */
function extrudeX(shape: THREE.Shape, depth: number, x0: number, bevel = 0) {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 3,
    curveSegments: 18,
  });
  // shape (z,y) → world: x = extrusion, y = y, z = shape.x
  const m = new THREE.Matrix4().set(0, 0, 1, x0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1);
  g.applyMatrix4(m);
  // matrix has det −1 → flip winding back
  const idx = g.index;
  if (idx) {
    for (let i = 0; i < idx.count; i += 3) {
      const a = idx.getX(i + 1);
      idx.setX(i + 1, idx.getX(i + 2));
      idx.setX(i + 2, a);
    }
  } else {
    const p = g.attributes.position as THREE.BufferAttribute;
    const n = g.attributes.normal as THREE.BufferAttribute;
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < p.count; i += 3) {
      for (const attr of [p, n, uv]) {
        const sz = attr.itemSize;
        for (let c = 0; c < sz; c++) {
          const a = attr.array[(i + 1) * sz + c];
          (attr.array as Float32Array)[(i + 1) * sz + c] = attr.array[(i + 2) * sz + c];
          (attr.array as Float32Array)[(i + 2) * sz + c] = a;
        }
      }
    }
  }
  return g;
}

let cached: ReturnType<typeof build> | null = null;
function build() {
  const step = 0.0135;
  const upper = meshSDF(coverSDF(SPLIT_HI, H, 0.34, 0.025), [0.24, SPLIT_HI - 0.06, -1.16], [0.55, H + 0.06, 1.16], step);
  const lower = meshSDF(coverSDF(0, SPLIT_LO, 0.025, 0.16), [0.24, -0.06, -1.16], [0.55, SPLIT_LO + 0.06, 1.16], step);

  const outer = silhouette(-1.055, 1.055, 0.03, H - 0.03, 0.24, 0.14);
  const wall = extrudeX(outer, 0.03, CORE_HALF - 0.03, 0);
  const rimShape = silhouette(-1.055, 1.055, 0.03, H - 0.03, 0.24, 0.14);
  rimShape.holes.push(silhouette(-1.0, 1.0, 0.09, H - 0.09, 0.19, 0.09));
  const rim = extrudeX(rimShape, CORE_HALF - 0.03, 0.0, 0);

  const fin = new RoundedBoxGeometry(0.17, 0.08, 1.98, 3, 0.03);
  const bezel = new RoundedBoxGeometry(0.5, 3.72, 0.03, 3, 0.012);

  // stand – lathe profile with a soft rolled edge
  const prof: THREE.Vector2[] = [];
  const R = 0.82;
  prof.push(new THREE.Vector2(0, -STAND_H));
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 + (i / 12) * Math.PI;
    prof.push(new THREE.Vector2(R - 0.05 + Math.cos(a) * 0.05, -STAND_H / 2 + Math.sin(a) * (STAND_H / 2)));
  }
  prof.push(new THREE.Vector2(0.62, 0));
  prof.push(new THREE.Vector2(0.6, -0.012));
  prof.push(new THREE.Vector2(0, -0.012));
  const stand = new THREE.LatheGeometry(prof, 96);

  return { upper, lower, wall, rim, fin, bezel, stand };
}
export const consoleGeo = () => (cached ??= build());

/* --------------------------- internals -------------------------- */
function Internals({ groupRef }: { groupRef: React.RefObject<Record<string, THREE.Object3D | null>> }) {
  const finGeo = useMemo(() => new THREE.BoxGeometry(0.34, 0.6, 0.008), []);
  const bladeGeo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(0, -0.02);
    s.quadraticCurveTo(0.16, -0.05, 0.31, 0.02);
    s.lineTo(0.3, 0.06);
    s.quadraticCurveTo(0.15, 0.02, 0, 0.03);
    s.closePath();
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: false });
    g.translate(0.13, 0, -0.1);
    // radial → +y, axial → +x, camber → +z (cyclic permutation, det +1)
    g.applyMatrix4(new THREE.Matrix4().set(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
    return g;
  }, []);
  const pipes = useMemo(() => {
    return [0, 1, 2, 3].map((i) => {
      const zo = -0.12 + i * 0.09;
      const c = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-0.08, 2.05, 0.2 + zo * 0.6),
        new THREE.Vector3(-0.05, 2.5, 0.1 + zo),
        new THREE.Vector3(-0.02, 3.0, -0.2 + zo),
        new THREE.Vector3(0.0, 3.15, -0.55 + zo * 2.2),
        new THREE.Vector3(0.02, 3.18, -0.95 + zo * 1.2),
      ]);
      return new THREE.TubeGeometry(c, 64, 0.022, 10, false);
    });
  }, []);
  const set = (k: string) => (o: THREE.Object3D | null) => {
    groupRef.current[k] = o;
  };
  return (
    <group>
      <group ref={set("board")}>
        <mesh material={pcbMat()} position={[-0.19, 2.0, 0]} castShadow>
          <boxGeometry args={[0.025, 3.3, 1.86]} />
        </mesh>
        {/* memory chips */}
        {[
          [1.68, -0.18], [1.68, 0.48], [2.62, -0.18], [2.62, 0.48],
          [1.95, -0.26], [2.35, -0.26], [1.95, 0.56], [2.35, 0.56],
        ].map(([y, z], i) => (
          <mesh key={i} material={darkPlastic} position={[-0.165, y, z]}>
            <boxGeometry args={[0.022, 0.13, 0.17]} />
          </mesh>
        ))}
        {/* SSD module */}
        <mesh material={darkPlastic} position={[-0.165, 0.7, 0.35]}>
          <boxGeometry args={[0.02, 0.14, 0.8]} />
        </mesh>
        <mesh material={portMetal} position={[-0.152, 0.7, 0.0]}>
          <boxGeometry args={[0.006, 0.1, 0.2]} />
        </mesh>
      </group>
      <group ref={set("apu")}>
        <mesh material={chrome} position={[-0.155, 2.15, 0.15]}>
          <boxGeometry args={[0.03, 0.46, 0.46]} />
        </mesh>
        <mesh material={darkPlastic} position={[-0.165, 2.15, 0.15]}>
          <boxGeometry args={[0.02, 0.56, 0.56]} />
        </mesh>
      </group>
      <group ref={set("sink")}>
        <mesh material={copper} position={[-0.11, 2.15, 0.15]} castShadow>
          <boxGeometry args={[0.06, 0.52, 0.52]} />
        </mesh>
        {pipes.map((g, i) => (
          <mesh key={i} geometry={g} material={copper} castShadow />
        ))}
        <instancedMesh
          args={[finGeo, aluminium, 46]}
          castShadow
          ref={(m) => {
            if (!m) return;
            const o = new THREE.Object3D();
            for (let i = 0; i < 46; i++) {
              o.position.set(0.03, 3.18, -1.0 + i * 0.021);
              o.updateMatrix();
              m.setMatrixAt(i, o.matrix);
            }
            m.instanceMatrix.needsUpdate = true;
          }}
        />
      </group>
      <group ref={set("fan")} position={[0.02, 0.98, 0.42]}>
        <mesh material={darkPlastic} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.56, 0.56, 0.3, 64, 1, true]} />
        </mesh>
        <mesh material={darkPlastic} rotation={[0, 0, Math.PI / 2]} position={[-0.15, 0, 0]}>
          <circleGeometry args={[0.56, 64]} />
        </mesh>
        <group ref={set("rotor")}>
          <mesh material={blackGloss} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.13, 0.13, 0.24, 48]} />
          </mesh>
          <mesh material={chrome} rotation={[0, 0, Math.PI / 2]} position={[0.121, 0, 0]}>
            <cylinderGeometry args={[0.06, 0.06, 0.01, 32]} />
          </mesh>
          {Array.from({ length: 34 }).map((_, i) => (
            <mesh
              key={i}
              geometry={bladeGeo}
              material={darkPlastic}
              rotation={[(i / 34) * Math.PI * 2, 0, 0]}
            />
          ))}
        </group>
      </group>
      <group ref={set("psu")}>
        <mesh material={darkPlastic} position={[0.0, 0.62, -0.58]} castShadow>
          <boxGeometry args={[0.4, 0.86, 0.8]} />
        </mesh>
        <mesh material={aluminium} position={[0.205, 0.62, -0.58]}>
          <boxGeometry args={[0.006, 0.6, 0.55]} />
        </mesh>
      </group>
    </group>
  );
}

/* --------------------------- console ---------------------------- */
// exploded "constellation" offsets for the prologue
const EX = {
  coreR: new THREE.Vector3(1.25, 0.0, 0),
  coreL: new THREE.Vector3(-1.25, 0.0, 0),
  finR: new THREE.Vector3(2.05, 0.0, 0),
  finL: new THREE.Vector3(-2.05, 0.0, 0),
  covR: new THREE.Vector3(2.85, 0.0, 0),
  covL: new THREE.Vector3(-2.85, 0.0, 0),
};

const tmp = new THREE.Vector3();

export function Console() {
  const g = consoleGeo();
  const root = useRef<THREE.Group>(null!);
  const stand = useRef<THREE.Group>(null!);
  const coreR = useRef<THREE.Group>(null!);
  const coreL = useRef<THREE.Group>(null!);
  const bezel = useRef<THREE.Group>(null!);
  const seam = useRef<THREE.Mesh>(null!);
  const fins = useRef<(THREE.Mesh | null)[]>([]);
  const covers = useRef<(THREE.Group | null)[]>([]);
  const parts = useRef<Record<string, THREE.Object3D | null>>({});
  const internals = useRef<THREE.Group>(null!);

  const seamMat = useMemo(
    () => new THREE.MeshBasicMaterial({ color: new THREE.Color(0, 0, 0), toneMapped: false, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }),
    [],
  );

  useFrame(() => {
    const t = useTimeline.getState().time;
    const drift = (k: number, amp = 1) => Math.sin(t * 0.7 + k * 1.7) * 0.04 * amp;

    /* whole console hovers until it lands on its stand */
    const land = seg(t, T.stand[0] + 0.9, T.stand[1] - 0.1, easeInOutCubic);
    const hover = 0.62 * (1 - land) + Math.sin(t * 0.9) * 0.025 * (1 - land);
    root.current.position.y = STAND_H + hover;
    root.current.rotation.y = (1 - seg(t, 0, T.stand[1], easeOutCubic)) * -0.35;

    /* stand rises out of the floor, spinning into place */
    const sp = seg(t, T.stand[0], T.stand[0] + 1.3, easeOutQuint);
    stand.current.position.y = STAND_H + lerp(-0.5, 0, sp);
    stand.current.rotation.y = (1 - sp) * 2.4;
    stand.current.visible = t > T.stand[0] - 0.01;
    stand.current.scale.setScalar(lerp(0.85, 1, sp));

    /* internals assemble */
    const P = parts.current;
    const place = (k: string, a: number, b: number, off: THREE.Vector3Like, rot = 0) => {
      const o = P[k];
      if (!o) return;
      const p = seg(t, a, b, easeOutQuint);
      const r = 1 - p;
      o.position.set(off.x * r + drift(a, r), off.y * r + drift(b, r), off.z * r);
      o.rotation.x = rot * r;
    };
    const I = T.internals[0];
    place("board", I + 0.1, I + 1.4, { x: -0.55, y: -0.2, z: 0 }, 0.2);
    place("psu", I + 0.5, I + 1.8, { x: 0.1, y: -0.55, z: -0.95 }, -0.3);
    place("apu", I + 0.9, I + 2.0, { x: 0.55, y: 0.35, z: 0.2 }, 0.5);
    place("sink", I + 1.5, I + 2.9, { x: 0.75, y: 0.75, z: -0.1 }, -0.15);
    if (P.fan) {
      const p = seg(t, I + 2.3, I + 3.7, easeOutQuint);
      const r = 1 - p;
      P.fan.position.set(0.02 + 0.9 * r, 0.98 - 0.3 * r + drift(5, r), 0.42 + 0.9 * r);
      P.fan.rotation.y = r * 0.9;
    }
    if (P.rotor) P.rotor.rotation.x = -t * (2 + 16 * smoothstep(I + 2.6, I + 4.2, t));
    // internals are hidden once the chassis closes (saves draw calls)
    internals.current.visible = t < T.chassis[1] + 0.1;

    /* chassis halves close like a clamshell */
    const cp = seg(t, T.chassis[0], T.chassis[0] + 1.35, easeOutQuint);
    const cr = 1 - cp;
    coreR.current.position.set(EX.coreR.x * cr + drift(1, cr), drift(2, cr), 0);
    coreL.current.position.set(EX.coreL.x * cr + drift(3, cr), drift(4, cr), 0);
    coreR.current.rotation.y = 0.18 * cr;
    coreL.current.rotation.y = -0.18 * cr;
    // seam glint at contact
    const glint = Math.exp(-Math.pow((t - (T.chassis[0] + 1.05)) / 0.12, 2));
    seamMat.color.setRGB(2.2 * glint, 2.4 * glint, 3.0 * glint);
    seam.current.visible = glint > 0.01;

    /* front bezel with ports slides on */
    const bp = seg(t, T.chassis[0] + 1.2, T.chassis[1] + 0.2, easeOutQuint);
    bezel.current.position.z = (1 - bp) * 0.9;
    bezel.current.visible = t > T.chassis[0] + 1.1;

    /* the three stripes – staggered per fin */
    fins.current.forEach((m, i) => {
      if (!m) return;
      const side = i < 3 ? 1 : -1;
      const k = i % 3;
      const a = T.stripes[0] + k * 0.22 + (side < 0 ? 0.11 : 0);
      const p = seg(t, a, a + 1.25, (x) => easeOutBack(x, 0.9));
      const r = 1 - p;
      const base = side * (CORE_HALF + 0.08);
      m.position.set(base + side * EX.finR.x * r, FIN_Y[k] + (k - 1) * 0.28 * r + drift(10 + i, r), 0);
      m.rotation.set(0, side * 0.25 * r, 0);
    });

    /* covers: lower pair, then upper pair */
    covers.current.forEach((c, i) => {
      if (!c) return;
      const side = i % 2 === 0 ? 1 : -1;
      const upper = i >= 2;
      const a = T.covers[0] + (upper ? 1.15 : 0) + (side < 0 ? 0.28 : 0);
      const p = seg(t, a, a + 1.9, (x) => easeOutBack(x, 0.55));
      const r = 1 - p;
      c.position.set(side * EX.covR.x * r + drift(20 + i, r), (upper ? 0.55 : -0.55) * r + drift(30 + i, r), 0);
      c.rotation.set(0, side * 0.32 * r, side * (upper ? -0.18 : 0.18) * r);
    });

    /* power LED light bars */
    const ledOn = smoothstep(T.led[0], T.led[0] + 0.25, t);
    const pulse = 1 + 1.6 * Math.exp(-Math.pow((t - (T.led[0] + 0.35)) / 0.18, 2));
    const breathe = 0.9 + 0.1 * Math.sin(t * 1.6);
    const l = ledOn * pulse * breathe;
    ledWhite.color.setRGB(2.4 * l, 2.6 * l, 3.4 * l);

    tmp.set(0, 0, 0);
  });

  return (
    <group>
      {/* stand */}
      <group ref={stand}>
        <mesh geometry={g.stand} material={blackMatte} castShadow receiveShadow />
        <mesh position={[0, -0.011, 0]} rotation={[-Math.PI / 2, 0, 0]} material={blackGloss}>
          <ringGeometry args={[0.3, 0.6, 96]} />
        </mesh>
      </group>

      <group ref={root}>
        <group ref={internals}>
          <Internals groupRef={parts} />
        </group>

        {/* chassis halves */}
        <group ref={coreR}>
          <mesh geometry={g.wall} material={coreMat} castShadow receiveShadow />
          <mesh geometry={g.rim} material={coreMat} castShadow receiveShadow />
          <mesh material={coreInner} position={[CORE_HALF - 0.036, H / 2, 0]}>
            <boxGeometry args={[0.006, H - 0.22, 1.98]} />
          </mesh>
        </group>
        <group ref={coreL} scale={[-1, 1, 1]}>
          <mesh geometry={g.wall} material={coreMat} castShadow receiveShadow />
          <mesh geometry={g.rim} material={coreMat} castShadow receiveShadow />
          <mesh material={coreInner} position={[CORE_HALF - 0.036, H / 2, 0]}>
            <boxGeometry args={[0.006, H - 0.22, 1.98]} />
          </mesh>
        </group>
        <mesh ref={seam} position={[0, H / 2, 1.07]} material={seamMat}>
          <planeGeometry args={[0.012, H - 0.2]} />
        </mesh>

        {/* front bezel: ports, power button, light bars */}
        <group ref={bezel}>
          <group position={[0, 0, 1.06]}>
            <mesh geometry={g.bezel} position={[0, H / 2, 0]} material={blackGloss} />
            {[1.16, 1.34].map((y) => (
              <group key={y} position={[0, y, 0.016]}>
                <mesh material={blackMatte}>
                  <boxGeometry args={[0.105, 0.04, 0.01]} />
                </mesh>
                <mesh material={portMetal} position={[0, 0, 0.003]}>
                  <boxGeometry args={[0.085, 0.022, 0.006]} />
                </mesh>
              </group>
            ))}
            <mesh material={blackGloss} position={[0, 1.66, 0.018]}>
              <boxGeometry args={[0.07, 0.16, 0.012]} />
            </mesh>
            <mesh material={ledWhite} position={[0, 1.66, 0.025]}>
              <boxGeometry args={[0.012, 0.11, 0.002]} />
            </mesh>
            {/* light bars at the core / cover junction */}
            {[-1, 1].map((s) => (
              <mesh key={s} material={ledWhite} position={[s * 0.252, 2.25, 0.012]}>
                <boxGeometry args={[0.007, 2.1, 0.006]} />
              </mesh>
            ))}
          </group>
          {/* rear I/O */}
          <group position={[0, 0, -1.062]}>
            {[
              [0.62, 0.16, 0.06], [0.84, 0.13, 0.05], [1.02, 0.1, 0.04], [1.18, 0.1, 0.04], [0.4, 0.12, 0.1],
            ].map(([y, w, h], i) => (
              <mesh key={i} material={portMetal} position={[0, y, -0.004]}>
                <boxGeometry args={[w, h, 0.01]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* the three stripes ×2 sides */}
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <mesh
            key={i}
            ref={(m) => {
              fins.current[i] = m;
            }}
            geometry={g.fin}
            material={stripeMat}
            castShadow
            receiveShadow
          />
        ))}

        {/* covers: [lowerR, lowerL, upperR, upperL] */}
        {[0, 1, 2, 3].map((i) => (
          <group
            key={i}
            ref={(c) => {
              covers.current[i] = c;
            }}
          >
            <group scale={[i % 2 === 0 ? 1 : -1, 1, 1]}>
              <mesh
                geometry={i >= 2 ? g.upper : g.lower}
                material={i >= 2 ? coverGloss : coverMatte}
                castShadow
                receiveShadow
              />
            </group>
          </group>
        ))}
      </group>
    </group>
  );
}

export const consoleHover = (t: number) => {
  const land = seg(t, T.stand[0] + 0.9, T.stand[1] - 0.1, easeInOutCubic);
  return STAND_H + 0.62 * (1 - land);
};
export const _unused = { invLerp, clamp };
