import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { PELICAN as P, rig } from "../state";
import { mats } from "./materials";
import { boneGeometry, buildTube, orientBone, solveIK, webbedFootGeometry } from "./geometry";

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);
const UP = new THREE.Vector3(0, 1, 0);
const { clamp, damp, lerp } = THREE.MathUtils;
const smooth = (t: number) => {
  t = clamp(t, 0, 1);
  return t * t * (3 - 2 * t);
};

/* ------------------------------------------------------------------ */
/*  Feather helper (length +X, width along Y, thickness along Z)       */
/* ------------------------------------------------------------------ */
function Feather({
  len,
  width,
  thick = 0.007,
  material,
  position,
  rotation,
  order = "YZX",
}: {
  len: number;
  width: number;
  thick?: number;
  material: THREE.Material;
  position?: [number, number, number];
  rotation: [number, number, number];
  order?: THREE.EulerOrder;
}) {
  const geo = useMemo(() => {
    const g = new THREE.SphereGeometry(1, 18, 10);
    g.scale(len / 2, width / 2, thick / 2);
    g.translate(len / 2, 0, 0);
    return g;
  }, [len, width, thick]);
  return <mesh geometry={geo} material={material} position={position} rotation={new THREE.Euler(rotation[0], rotation[1], rotation[2], order)} castShadow receiveShadow />;
}

/* ------------------------------------------------------------------ */
/*  Head (bill, pouch, eyes, crest)                                    */
/* ------------------------------------------------------------------ */
function Head({
  headRef,
  pouchRef,
  blinkRefs,
  crestRef,
}: {
  headRef: React.RefObject<THREE.Group | null>;
  pouchRef: React.RefObject<THREE.Group | null>;
  blinkRefs: React.RefObject<(THREE.Group | null)[]>;
  crestRef: React.RefObject<THREE.Group | null>;
}) {
  const m = mats();
  const geo = useMemo(() => {
    // --- upper mandible centreline
    const bill = new THREE.CatmullRomCurve3([V(0.055, 0.014), V(0.2, 0.013), V(0.36, 0.002), V(0.475, -0.03)], false, "catmullrom", 0.5);
    const w = (t: number) => 0.05 - 0.035 * Math.pow(t, 0.9);
    const h = (t: number) => 0.03 - 0.022 * t;
    const hb = (t: number) => 0.03 - 0.024 * Math.pow(t, 0.8);
    const upper = buildTube(bill, {
      segments: 40,
      radial: 22,
      up: V(0, 0, -1),
      capStart: true,
      capEnd: true,
      section: (t, a) => {
        const sa = Math.sin(a);
        const dome = sa >= 0 ? h(t) * Math.pow(sa, 0.85) : hb(t) * sa;
        return [Math.cos(a) * w(t), dome];
      },
    });
    // --- nail / hook at the tip
    const hook = buildTube(new THREE.QuadraticBezierCurve3(V(0.45, -0.026), V(0.5, -0.04), V(0.508, -0.082)), {
      segments: 10,
      radial: 10,
      up: V(0, 0, -1),
      capEnd: true,
      section: (t, a) => [Math.cos(a) * (0.013 - 0.011 * t), Math.sin(a) * (0.012 - 0.0105 * t)],
    });
    // --- pouch + lower mandible rails
    const pTop: THREE.Vector3[] = [];
    const railR: THREE.Vector3[] = [];
    const railL: THREE.Vector3[] = [];
    const yTop = -0.028;
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const p = bill.getPointAt(t);
      const y = p.y - hb(t) + 0.004;
      pTop.push(V(p.x, y - yTop));
      railR.push(V(p.x, y + 0.001, w(t) * 0.97));
      railL.push(V(p.x, y + 0.001, -w(t) * 0.97));
    }
    const pouchCurve = new THREE.CatmullRomCurve3(pTop, false, "catmullrom", 0.5);
    const sag = (t: number) => (0.17 * Math.sin(Math.PI * Math.pow(t, 0.72)) + 0.004) * (1 + 0.04 * Math.sin(t * 9));
    const pouch = buildTube(pouchCurve, {
      segments: 36,
      radial: 24,
      up: V(0, 0, -1),
      capStart: true,
      capEnd: true,
      section: (t, a) => {
        const sa = Math.sin(a);
        return [Math.cos(a) * w(t) * 0.95, sa >= 0 ? 0.0015 * sa : sag(t) * sa];
      },
    });
    const rail = (pts: THREE.Vector3[]) =>
      buildTube(new THREE.CatmullRomCurve3(pts, false, "catmullrom", 0.5), {
        segments: 24,
        radial: 8,
        up: V(0, 0, -1),
        capStart: true,
        capEnd: true,
        section: (t, a) => [Math.cos(a) * (0.0062 - 0.003 * t), Math.sin(a) * (0.0062 - 0.003 * t)],
      });
    // --- eyes: on the head ellipsoid surface
    const rad = V(P.headRadius * 1.12, P.headRadius, P.headRadius * 0.92);
    const ex = 0.042;
    const ey = 0.022;
    const ez = rad.z * Math.sqrt(1 - (ex / rad.x) ** 2 - (ey / rad.y) ** 2);
    const eyeN = V(ex / rad.x ** 2, ey / rad.y ** 2, ez / rad.z ** 2).normalize();
    const eyeP = V(ex, ey, ez);
    return { upper, hook, pouch, railR: rail(railR), railL: rail(railL), yTop, eyeN, eyeP, rad };
  }, []);

  const eyeQuat = (side: number) => {
    const n = geo.eyeN.clone();
    n.z *= side;
    return new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), n);
  };

  return (
    <group ref={headRef}>
      {/* skull */}
      <mesh material={m.feather} scale={[geo.rad.x, geo.rad.y, geo.rad.z]} castShadow receiveShadow>
        <sphereGeometry args={[1, 56, 40]} />
      </mesh>
      {/* nape / chin volume */}
      <mesh material={m.feather} position={[-0.03, -0.035, 0]} scale={[0.09, 0.075, 0.08]} castShadow receiveShadow>
        <sphereGeometry args={[1, 32, 20]} />
      </mesh>
      {/* crest */}
      <group ref={crestRef} position={[-0.06, 0.055, 0]}>
        {[0, 1, 2, 3, 4].map((i) => (
          <Feather key={i} len={0.1 + 0.03 * Math.sin((i / 4) * Math.PI)} width={0.03} thick={0.005} material={m.featherSoft} rotation={[Math.PI / 2, (i - 2) * 0.2, Math.PI - 0.55 + Math.abs(i - 2) * 0.1]} />
        ))}
      </group>
      {/* bill */}
      <mesh geometry={geo.upper} material={m.beak} castShadow receiveShadow />
      <mesh geometry={geo.hook} material={m.beak} castShadow />
      <mesh geometry={geo.railR} material={m.beak} castShadow />
      <mesh geometry={geo.railL} material={m.beak} castShadow />
      <group ref={pouchRef} position={[0, geo.yTop, 0]}>
        <mesh geometry={geo.pouch} material={m.pouch} castShadow receiveShadow />
      </group>
      {/* eyes */}
      {[1, -1].map((side, i) => {
        const n = geo.eyeN.clone();
        n.z *= side;
        const p = geo.eyeP.clone();
        p.z *= side;
        const q = eyeQuat(side);
        return (
          <group key={side}>
            <mesh position={p.clone().addScaledVector(n, -0.005)} quaternion={q} material={m.eyeSkin} scale={[0.036, 0.029, 0.012]} castShadow>
              <sphereGeometry args={[1, 24, 14]} />
            </mesh>
            <group
              position={p.clone().addScaledVector(n, 0.0035)}
              ref={(o) => {
                if (blinkRefs.current) blinkRefs.current[i] = o;
              }}
            >
              <mesh material={m.eyeWhite} castShadow>
                <sphereGeometry args={[0.0145, 24, 16]} />
              </mesh>
              <mesh position={n.clone().multiplyScalar(0.0075)} material={m.pupil}>
                <sphereGeometry args={[0.0088, 20, 14]} />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}

/* ------------------------------------------------------------------ */
/*  Limb: two bones + joint + end effector                             */
/* ------------------------------------------------------------------ */
interface LimbRefs {
  upper: THREE.Group | null;
  lower: THREE.Group | null;
  joint: THREE.Mesh | null;
  end: THREE.Group | null;
}

function Wing({ side, refs }: { side: number; refs: LimbRefs }) {
  const m = mats();
  const g = useMemo(
    () => ({
      upper: boneGeometry(P.upperWing, 0.075, 0.036, 0.052, 0.022, 22, 12, 0.04),
      lower: boneGeometry(P.hand, 0.05, 0.02, 0.03, 0.012, 18, 10),
    }),
    []
  );
  const curl = -side;
  return (
    <>
      <group ref={(o) => (refs.upper = o)}>
        <mesh geometry={g.upper} material={m.feather} castShadow receiveShadow />
        {/* shoulder volume */}
        <mesh material={m.feather} scale={[0.07, 0.06, 0.05]} castShadow>
          <sphereGeometry args={[1, 24, 16]} />
        </mesh>
        {/* coverts on the outer face */}
        <group rotation-z={Math.PI / 2}>
          {[0.04, 0.09, 0.14].map((y, i) => (
            <Feather key={i} len={0.12} width={0.06 - i * 0.008} thick={0.006} material={m.featherSoft} position={[y, 0, 0.036 - i * 0.004]} rotation={[0, -0.08, curl * 0.1 * (i + 1)]} order="ZYX" />
          ))}
        </group>
      </group>
      <mesh ref={(o) => (refs.joint = o)} material={m.feather} castShadow>
        <sphereGeometry args={[0.038, 24, 16]} />
      </mesh>
      <group ref={(o) => (refs.lower = o)}>
        <mesh geometry={g.lower} material={m.feather} castShadow receiveShadow />
        {/* secondaries along the hand */}
        <group rotation-z={Math.PI / 2}>
          {[0.02, 0.07, 0.12].map((y, i) => (
            <Feather key={i} len={0.13} width={0.04} thick={0.006} material={m.featherDark} position={[y, 0, 0.004]} rotation={[0, side * 0.05, curl * (0.55 + i * 0.1)]} order="ZYX" />
          ))}
          {/* primaries fan around the grip */}
          <group position={[P.hand, 0, 0]}>
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Feather
                key={i}
                len={0.15 - i * 0.012}
                width={0.036}
                thick={0.006}
                material={m.featherDark}
                position={[0, 0, (i - 2.5) * 0.0035]}
                rotation={[0, side * (i - 2.5) * 0.1, curl * (0.15 + i * 0.26)]}
                order="ZYX"
              />
            ))}
          </group>
        </group>
      </group>
      <group ref={(o) => (refs.end = o)} />
    </>
  );
}

function Leg({ side, refs }: { side: number; refs: LimbRefs }) {
  const m = mats();
  const g = useMemo(() => {
    const foot = webbedFootGeometry(1.15);
    foot.translate(0, -0.012, 0);
    return {
      thigh: boneGeometry(P.thigh, 0.075, 0.07, 0.032, 0.03, 18, 10, 0.1),
      shank: boneGeometry(P.shank, 0.024, 0.024, 0.016, 0.016, 12, 6),
      foot,
    };
  }, []);
  return (
    <>
      <group ref={(o) => (refs.upper = o)}>
        <mesh geometry={g.thigh} material={m.feather} castShadow receiveShadow />
      </group>
      <mesh ref={(o) => (refs.joint = o)} material={m.feather} scale={[1, 1, 0.85]} castShadow>
        <sphereGeometry args={[0.036, 24, 16]} />
      </mesh>
      <group ref={(o) => (refs.lower = o)}>
        <mesh geometry={g.shank} material={m.legSkin} castShadow receiveShadow />
        {/* scaly rings on the tarsus */}
        {[0.08, 0.16, 0.24].map((y) => (
          <mesh key={y} position-y={y} rotation-x={Math.PI / 2} material={m.legSkin}>
            <torusGeometry args={[0.021 - y * 0.015, 0.0035, 6, 16]} />
          </mesh>
        ))}
      </group>
      <group ref={(o) => (refs.end = o)}>
        <mesh geometry={g.foot} material={m.legSkin} rotation-y={side * 0.12} castShadow receiveShadow />
        <mesh position-y={0.006} material={m.legSkin} castShadow>
          <sphereGeometry args={[0.019, 18, 12]} />
        </mesh>
      </group>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  The pelican                                                        */
/* ------------------------------------------------------------------ */
export function Pelican() {
  const m = mats();
  const root = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const head = useRef<THREE.Group>(null);
  const pouch = useRef<THREE.Group>(null);
  const crest = useRef<THREE.Group>(null);
  const tail = useRef<THREE.Group>(null);
  const neckMesh = useRef<THREE.Mesh>(null);
  const blinkRefs = useRef<(THREE.Group | null)[]>([]);
  const wingR = useRef<LimbRefs>({ upper: null, lower: null, joint: null, end: null }).current;
  const wingL = useRef<LimbRefs>({ upper: null, lower: null, joint: null, end: null }).current;
  const legR = useRef<LimbRefs>({ upper: null, lower: null, joint: null, end: null }).current;
  const legL = useRef<LimbRefs>({ upper: null, lower: null, joint: null, end: null }).current;

  const neck = useMemo(() => {
    const pts = [V(0, 0), V(0, 0.2), V(0, 0.4), V(0, 0.6)];
    const curve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const r = (t: number) => (t < 0.45 ? lerp(0.1, 0.06, smooth(t / 0.45)) : lerp(0.06, 0.072, smooth((t - 0.45) / 0.55)));
    const opts = {
      segments: 26,
      radial: 18,
      up: V(0, 0, 1),
      uniform: false,
      section: (t: number, a: number) => [Math.cos(a) * r(t), Math.sin(a) * r(t) * 1.05] as [number, number],
    };
    const geo = buildTube(curve, opts);
    return { pts, curve, opts, geo };
  }, []);

  // scratch state
  const S = useRef({
    tmp: new THREE.Vector3(),
    tmp2: new THREE.Vector3(),
    neckBase: new THREE.Vector3(),
    headPos: new THREE.Vector3(),
    shoulder: [new THREE.Vector3(), new THREE.Vector3()],
    hip: [new THREE.Vector3(), new THREE.Vector3()],
    joint: new THREE.Vector3(),
    end: new THREE.Vector3(),
    target: new THREE.Vector3(),
    pole: new THREE.Vector3(),
    hint: new THREE.Vector3(),
    camLocal: new THREE.Vector3(),
    yaw: 0,
    pitch: 0,
    yawT: 0,
    pitchT: 0,
    lookActive: false,
    lookNext: 3.5,
    lookUntil: 0,
    blinkNext: 2,
    blinkStart: -1,
    seed: Math.random() * 100,
  }).current;

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05);
    if (!body.current || !head.current || !root.current) return;
    const t = rig.time;
    const s = clamp(rig.speed / 4, 0, 1);
    const ca = rig.crankAngle;

    /* ---------- body ---------- */
    const bob = 0.013 * (0.5 - 0.5 * Math.cos(2 * ca + 0.4)) * s + 0.0025 * Math.sin(t * 1.4);
    rig.bob = bob;
    const b = body.current;
    b.position.set(P.bodyCenter.x, P.bodyCenter.y + bob, 0.005 * Math.sin(ca) * s);
    b.rotation.set(0.04 * Math.sin(ca) * s, 0.012 * Math.sin(ca + 0.3) * s, P.bodyTilt + 0.02 * Math.sin(2 * ca + 0.6) * s, "XYZ");
    b.updateMatrix();

    S.neckBase.copy(P.neckBaseLocal).applyMatrix4(b.matrix);
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      S.shoulder[i].copy(P.shoulderLocal).setZ(P.shoulderLocal.z * side).applyMatrix4(b.matrix);
      S.hip[i].copy(P.hipLocal).setZ(P.hipLocal.z * side).applyMatrix4(b.matrix);
    }

    /* ---------- head: stabilised, occasionally looks at the camera ---------- */
    S.camLocal.copy(state.camera.position);
    root.current.worldToLocal(S.camLocal);
    const hp = S.headPos;
    hp.set(P.headRest.x, P.headRest.y + bob * 0.18 + 0.004 * Math.sin(t * 2.1 + 1), 0.006 * Math.sin(ca) * s);

    if (!S.lookActive && t > S.lookNext) {
      S.tmp.subVectors(S.camLocal, hp);
      const yaw = Math.atan2(-S.tmp.z, S.tmp.x);
      if (Math.abs(yaw) < 1.3 && S.tmp.length() < 7) {
        S.lookActive = true;
        S.lookUntil = t + 2.2 + Math.random() * 1.6;
      } else {
        S.lookNext = t + 1.5;
      }
    }
    if (S.lookActive) {
      S.tmp.subVectors(S.camLocal, hp);
      S.yawT = clamp(Math.atan2(-S.tmp.z, S.tmp.x), -1.25, 1.25);
      S.pitchT = clamp(Math.atan2(S.tmp.y, Math.hypot(S.tmp.x, S.tmp.z)), -0.5, 0.35);
      if (t > S.lookUntil) {
        S.lookActive = false;
        S.lookNext = t + 5 + Math.random() * 7;
      }
    } else {
      S.yawT = 0.1 * Math.sin(t * 0.55 + S.seed) + 0.04 * Math.sin(t * 1.7);
      S.pitchT = -0.06 + 0.04 * Math.sin(t * 0.8 + S.seed) + 0.02 * Math.sin(2 * ca) * s;
    }
    S.yaw = damp(S.yaw, S.yawT, 3.2, dt);
    S.pitch = damp(S.pitch, S.pitchT, 3.2, dt);
    // lean slightly toward where it looks
    hp.x += 0.02 * Math.abs(S.yaw);
    const h = head.current;
    h.position.copy(hp);
    h.rotation.set(0.05 * Math.sin(ca) * s - S.yaw * 0.12, S.yaw, S.pitch, "YZX");
    rig.headWorld.copy(hp);

    /* ---------- neck ---------- */
    const pts = neck.pts;
    // gentle backward bow then forward into the skull – a resting pelican "S"
    pts[0].copy(S.neckBase).add(S.tmp.set(-0.05, -0.03, 0));
    pts[1].copy(S.neckBase).add(S.tmp.set(-0.01, 0.15, 0));
    S.tmp.set(-0.16, -0.15, 0).applyAxisAngle(UP, S.yaw * 0.45);
    pts[2].copy(hp).add(S.tmp);
    S.tmp.set(-0.04, -0.045, 0).applyAxisAngle(UP, S.yaw);
    pts[3].copy(hp).add(S.tmp);
    buildTube(neck.curve, neck.opts, neck.geo);

    /* ---------- wings ---------- */
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const w = i === 0 ? wingR : wingL;
      if (!w.upper || !w.lower || !w.joint || !w.end) continue;
      const grip = i === 0 ? rig.gripR : rig.gripL;
      S.target.copy(grip).add(S.tmp.set(0.0, 0.035, side * 0.0));
      S.pole.set(-0.25, 0.85, side * 0.95);
      solveIK(S.shoulder[i], S.target, P.upperWing, P.hand, S.pole, S.joint, S.end);
      S.hint.set(0, 0, side);
      orientBone(w.upper, S.shoulder[i], S.joint, S.hint);
      orientBone(w.lower, S.joint, S.end, S.hint);
      w.joint.position.copy(S.joint);
      w.end.position.copy(S.end);
    }

    /* ---------- legs ---------- */
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? 1 : -1;
      const l = i === 0 ? legR : legL;
      if (!l.upper || !l.lower || !l.joint || !l.end) continue;
      const pedal = i === 0 ? rig.pedalR : rig.pedalL;
      S.target.copy(pedal).add(S.tmp.set(-0.03, 0.023, side * -0.01));
      S.pole.set(1, 0.35, side * 0.15);
      solveIK(S.hip[i], S.target, P.thigh, P.shank, S.pole, S.joint, S.end);
      S.hint.set(0, 0, side);
      orientBone(l.upper, S.hip[i], S.joint, S.hint);
      orientBone(l.lower, S.joint, S.end, S.hint);
      l.joint.position.copy(S.joint);
      l.end.position.copy(S.end);
      const phase = ca + (i === 0 ? 0 : Math.PI);
      l.end.rotation.set(0, 0, -0.08 + 0.22 * Math.sin(phase) * s);
    }

    /* ---------- life ---------- */
    if (pouch.current) {
      const jig = 1 + (0.07 * Math.sin(2 * ca + 1.2) + 0.015 * Math.sin(t * 5.3)) * s;
      pouch.current.scale.set(1, jig, 1 + 0.02 * Math.sin(2 * ca) * s);
      pouch.current.rotation.x = 0.05 * Math.sin(ca + 0.8) * s;
    }
    if (crest.current) crest.current.rotation.z = 0.08 * Math.sin(t * 9 + 1) * (0.3 + s) + 0.04 * Math.sin(t * 2.3);
    if (tail.current) tail.current.rotation.z = 0.05 * Math.sin(t * 7) * (0.3 + s);
    if (neckMesh.current) neckMesh.current.frustumCulled = false;

    // blink
    if (S.blinkStart < 0 && t > S.blinkNext) S.blinkStart = t;
    if (S.blinkStart >= 0) {
      const p = (t - S.blinkStart) / 0.17;
      const sc = p >= 1 ? 1 : 1 - Math.sin(Math.PI * p) * 0.94;
      for (const g of blinkRefs.current) if (g) g.scale.y = sc;
      if (p >= 1) {
        S.blinkStart = -1;
        S.blinkNext = t + 2.5 + Math.random() * 4.5;
      }
    }
  });

  const R = P.bodyRadii;
  return (
    <group ref={root}>
      {/* ----- body ----- */}
      <group ref={body}>
        <mesh material={m.feather} scale={[R.x, R.y, R.z]} castShadow receiveShadow>
          <sphereGeometry args={[1, 72, 48]} />
        </mesh>
        {/* breast */}
        <mesh material={m.feather} position={[0.17, -0.07, 0]} scale={[0.26, 0.2, 0.2]} castShadow receiveShadow>
          <sphereGeometry args={[1, 40, 28]} />
        </mesh>
        {/* rump */}
        <mesh material={m.feather} position={[-0.3, 0.03, 0]} scale={[0.15, 0.12, 0.14]} castShadow receiveShadow>
          <sphereGeometry args={[1, 32, 20]} />
        </mesh>
        {/* tail */}
        <group ref={tail} position={[-0.36, 0.055, 0]}>
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <Feather
              key={i}
              len={0.2 + 0.05 * Math.sin((i / 6) * Math.PI)}
              width={0.052}
              thick={0.008}
              material={m.featherSoft}
              position={[0, 0.002 * Math.abs(i - 3), 0]}
              rotation={[Math.PI / 2, (i - 3) * 0.14, Math.PI - 0.5 + Math.abs(i - 3) * 0.04]}
            />
          ))}
        </group>
      </group>

      {/* ----- neck ----- */}
      <mesh ref={neckMesh} geometry={neck.geo} material={m.feather} castShadow receiveShadow frustumCulled={false} />

      {/* ----- head ----- */}
      <Head headRef={head} pouchRef={pouch} blinkRefs={blinkRefs} crestRef={crest} />

      {/* ----- limbs ----- */}
      <Wing side={1} refs={wingR} />
      <Wing side={-1} refs={wingL} />
      <Leg side={1} refs={legR} />
      <Leg side={-1} refs={legL} />
    </group>
  );
}
