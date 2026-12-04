import * as THREE from "three";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { BIKE, rig } from "../state";
import { mats } from "./materials";
import { buildTube, chainCurve, cylinderTransform, gearGeometry, saddleGeometry, spokesGeometry } from "./geometry";

const V = (x: number, y: number, z = 0) => new THREE.Vector3(x, y, z);

/* ---------- tiny building blocks ---------- */

function Tube({
  a,
  b,
  r,
  r2,
  material,
  seg = 14,
}: {
  a: THREE.Vector3;
  b: THREE.Vector3;
  r: number;
  r2?: number;
  material: THREE.Material;
  seg?: number;
}) {
  const t = useMemo(() => cylinderTransform(a, b), [a, b]);
  return (
    <mesh position={t.position} quaternion={t.quaternion} material={material} castShadow receiveShadow>
      <cylinderGeometry args={[r2 ?? r, r, t.length, seg]} />
    </mesh>
  );
}

function Ball({ p, r, material, scale }: { p: THREE.Vector3; r: number; material: THREE.Material; scale?: [number, number, number] }) {
  return (
    <mesh position={p} material={material} scale={scale} castShadow receiveShadow>
      <sphereGeometry args={[r, 20, 14]} />
    </mesh>
  );
}

/* ---------- wheel ---------- */

function Wheel({ position, rear, wheelRef }: { position: THREE.Vector3; rear?: boolean; wheelRef: React.RefObject<THREE.Group | null> }) {
  const m = mats();
  const spokes = useMemo(() => spokesGeometry(32, 0.024, 0.032, BIKE.rimR - 0.003), []);
  const tire = useMemo(() => new THREE.TorusGeometry(BIKE.R - BIKE.tireTube, BIKE.tireTube, 20, 80), []);
  const rim = useMemo(() => new THREE.TorusGeometry(BIKE.rimR, 0.0105, 10, 80), []);
  const cog = useMemo(() => gearGeometry(BIKE.cogTeeth, BIKE.cogR + 0.004, BIKE.cogR - 0.003, 0.004, 0.016), []);
  return (
    <group position={position} ref={wheelRef}>
      <mesh geometry={tire} material={m.rubber} castShadow receiveShadow />
      <mesh geometry={rim} material={m.chrome} castShadow receiveShadow />
      <mesh geometry={spokes} material={m.chromeDull} castShadow />
      {/* hub */}
      <mesh rotation-x={Math.PI / 2} material={m.chrome} castShadow>
        <cylinderGeometry args={[0.018, 0.018, 0.1, 18]} />
      </mesh>
      {[0.032, -0.032].map((z) => (
        <mesh key={z} position-z={z} rotation-x={Math.PI / 2} material={m.chrome} castShadow>
          <cylinderGeometry args={[0.03, 0.03, 0.006, 20]} />
        </mesh>
      ))}
      {[0.07, -0.07].map((z) => (
        <mesh key={z} position-z={z} rotation-x={Math.PI / 2} material={m.darkMetal}>
          <cylinderGeometry args={[0.011, 0.011, 0.012, 8]} />
        </mesh>
      ))}
      {/* valve stem – a visible cue that the wheel is spinning */}
      <mesh position={[0, BIKE.rimR - 0.018, 0.012]} material={m.chrome}>
        <cylinderGeometry args={[0.004, 0.004, 0.03, 8]} />
      </mesh>
      {rear && <mesh geometry={cog} material={m.darkMetal} position-z={BIKE.chainZ} castShadow />}
    </group>
  );
}

/* ---------- the bicycle ---------- */

export function Bicycle() {
  const m = mats();
  const B = BIKE;
  const front = useRef<THREE.Group>(null);
  const rear = useRef<THREE.Group>(null);
  const steer = useRef<THREE.Group>(null);
  const crank = useRef<THREE.Group>(null);
  const pedalR = useRef<THREE.Group>(null);
  const pedalL = useRef<THREE.Group>(null);
  const chainMat = m.chain;

  const geo = useMemo(() => {
    const chainring = gearGeometry(B.chainringTeeth, B.chainringR + 0.005, B.chainringR - 0.004, 0.0035, 0.024, 5, 0.052, 0.014);
    const saddle = saddleGeometry();
    const chainPath = chainCurve(B.bb, B.chainringR, B.rearAxle, B.cogR, B.chainZ);
    const chain = new THREE.TubeGeometry(chainPath, 260, 0.0058, 7, true);
    const forkBlade = (side: number) =>
      buildTube(
        new THREE.QuadraticBezierCurve3(
          V(B.headBottom.x - 0.005, B.headBottom.y - 0.03, side * 0.04),
          V(0.565, 0.43, side * 0.048),
          V(B.frontAxle.x, B.frontAxle.y, side * 0.052)
        ),
        { segments: 14, radial: 12, section: (t, a) => [Math.cos(a) * (0.013 - 0.004 * t), Math.sin(a) * (0.011 - 0.003 * t)], up: V(0, 0, 1), capStart: true, capEnd: true }
      );
    // cruiser handlebar: mirrored sweep
    const half = [
      V(B.barClamp.x, B.barClamp.y, 0),
      V(B.barClamp.x + 0.005, B.barClamp.y + 0.004, 0.11),
      V(B.barClamp.x - 0.035, B.barClamp.y + 0.03, 0.235),
      B.gripA.clone(),
      B.gripB.clone(),
    ];
    const pts = [...half.slice(1).reverse().map((p) => V(p.x, p.y, -p.z)), ...half];
    const barCurve = new THREE.CatmullRomCurve3(pts, false, "centripetal", 0.5);
    const bar = new THREE.TubeGeometry(barCurve, 80, 0.0115, 12, false);
    return { chainring, saddle, chain, forkR: forkBlade(1), forkL: forkBlade(-1), bar };
  }, [B]);

  useFrame(() => {
    if (front.current) front.current.rotation.z = -rig.wheelAngle;
    if (rear.current) rear.current.rotation.z = -rig.wheelAngle;
    if (crank.current) crank.current.rotation.z = rig.crankAngle;
    if (steer.current) steer.current.quaternion.copy(rig.steerQuat);
    if (pedalR.current) pedalR.current.position.copy(rig.pedalR);
    if (pedalL.current) pedalL.current.position.copy(rig.pedalL);
    // chain: offset in texture units (one link = 1 unit)
    const map = chainMat.map!;
    const chainLen = 2 * B.bb.distanceTo(B.rearAxle) + Math.PI * (B.chainringR + B.cogR);
    const linksPerMetre = map.repeat.x / chainLen;
    map.offset.x = ((rig.crankAngle * B.chainringR * linksPerMetre) % 1 + 1) % 1;
  });

  const z = (p: THREE.Vector3, zz: number) => V(p.x, p.y, zz);
  const headBottomExt = B.headBottom.clone().addScaledVector(B.steerAxis, -0.018);
  const headTopExt = B.headTop.clone().addScaledVector(B.steerAxis, 0.02);

  return (
    <group>
      {/* ---- frame ---- */}
      <Tube a={B.seatCluster} b={B.headTop} r={0.016} material={m.paint} />
      <Tube a={B.bb} b={B.headBottom} r={0.02} r2={0.017} material={m.paint} />
      <Tube a={B.bb} b={B.seatCluster} r={0.016} material={m.paint} />
      <Tube a={headBottomExt} b={headTopExt} r={0.023} material={m.paint} />
      {[1, -1].map((s) => (
        <group key={s}>
          <Tube a={z(B.bb, s * 0.03)} b={z(B.rearAxle, s * 0.05)} r={0.011} r2={0.008} material={m.paint} />
          <Tube a={z(B.seatCluster, s * 0.018)} b={z(B.rearAxle, s * 0.05)} r={0.0095} r2={0.007} material={m.paint} />
          {/* dropout */}
          <mesh position={z(B.rearAxle, s * 0.052)} material={m.paint} castShadow>
            <boxGeometry args={[0.05, 0.034, 0.006]} />
          </mesh>
        </group>
      ))}
      <Ball p={B.seatCluster} r={0.021} material={m.paint} />
      <Ball p={B.headTop} r={0.024} material={m.paint} />
      <Ball p={B.headBottom} r={0.024} material={m.paint} />
      {/* bottom bracket shell */}
      <mesh position={B.bb} rotation-x={Math.PI / 2} material={m.paint} castShadow receiveShadow>
        <cylinderGeometry args={[0.03, 0.03, 0.075, 20]} />
      </mesh>
      {/* head badge */}
      <mesh position={B.headBottom.clone().lerp(B.headTop, 0.5).add(V(0.021, 0.004))} rotation-z={-0.27} material={m.paintCream}>
        <boxGeometry args={[0.006, 0.05, 0.024]} />
      </mesh>

      {/* ---- saddle & post ---- */}
      <Tube a={B.seatCluster} b={B.saddle} r={0.0135} material={m.chrome} />
      <mesh geometry={geo.saddle} material={m.leather} position={[B.saddle.x - 0.015, B.saddle.y - 0.005, 0]} rotation-z={0.03} castShadow receiveShadow />
      {/* saddle springs */}
      {[1, -1].map((s) => (
        <mesh key={s} position={[B.saddle.x - 0.1, B.saddle.y - 0.01, s * 0.04]} material={m.chrome} castShadow>
          <torusGeometry args={[0.014, 0.004, 6, 14]} />
        </mesh>
      ))}

      {/* ---- rear wheel + drivetrain ---- */}
      <Wheel position={B.rearAxle} rear wheelRef={rear} />
      <mesh geometry={geo.chain} material={m.chain} castShadow />
      <group position={B.bb} ref={crank}>
        <mesh geometry={geo.chainring} material={m.darkMetal} position-z={B.chainZ} castShadow />
        {/* spindle */}
        <mesh rotation-x={Math.PI / 2} material={m.chrome}>
          <cylinderGeometry args={[0.011, 0.011, B.crankZ * 2 + 0.02, 10]} />
        </mesh>
        {/* crank arms */}
        <mesh position={[B.crank / 2, 0, B.crankZ]} material={m.chrome} castShadow>
          <boxGeometry args={[B.crank + 0.035, 0.024, 0.013]} />
        </mesh>
        <mesh position={[-B.crank / 2, 0, -B.crankZ]} material={m.chrome} castShadow>
          <boxGeometry args={[B.crank + 0.035, 0.024, 0.013]} />
        </mesh>
        <Ball p={V(B.crank, 0, B.crankZ)} r={0.015} material={m.chrome} />
        <Ball p={V(-B.crank, 0, -B.crankZ)} r={0.015} material={m.chrome} />
      </group>
      {/* pedals stay level – positioned from the rig */}
      {[pedalR, pedalL].map((ref, i) => {
        const s = i === 0 ? 1 : -1;
        return (
          <group key={i} ref={ref}>
            <mesh material={m.darkMetal} castShadow receiveShadow>
              <boxGeometry args={[0.1, 0.018, 0.068]} />
            </mesh>
            <mesh material={m.rubber} position-y={0.0095}>
              <boxGeometry args={[0.096, 0.002, 0.064]} />
            </mesh>
            <mesh rotation-x={Math.PI / 2} position-z={-s * (B.pedalZ - B.crankZ) * 0.5} material={m.chrome}>
              <cylinderGeometry args={[0.006, 0.006, B.pedalZ - B.crankZ + 0.03, 8]} />
            </mesh>
          </group>
        );
      })}

      {/* ---- steering assembly (rotates about the head tube axis) ---- */}
      <group position={B.headBottom} ref={steer}>
        <group position={B.headBottom.clone().negate()}>
          <Tube a={B.headBottom.clone().addScaledVector(B.steerAxis, -0.04)} b={B.stemTop} r={0.014} material={m.chrome} />
          <Ball p={B.stemTop} r={0.02} material={m.chrome} />
          <Tube a={B.stemTop} b={B.barClamp} r={0.014} material={m.chrome} />
          <Ball p={B.barClamp} r={0.021} material={m.chrome} />
          <mesh geometry={geo.bar} material={m.chrome} castShadow receiveShadow />
          {/* grips */}
          {[1, -1].map((s) => (
            <group key={s}>
              <Tube a={z(B.gripA, s * B.gripA.z)} b={z(B.gripB, s * B.gripB.z)} r={0.019} material={m.cork} seg={16} />
              <Ball p={z(B.gripB, s * B.gripB.z)} r={0.019} material={m.leather} scale={[0.6, 1, 1]} />
            </group>
          ))}
          {/* bell */}
          <mesh position={[B.barClamp.x - 0.02, B.barClamp.y + 0.03, -0.085]} material={m.chrome} castShadow>
            <sphereGeometry args={[0.022, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          </mesh>
          {/* fork crown & blades */}
          <mesh position={[B.headBottom.x - 0.002, B.headBottom.y - 0.035, 0]} rotation-z={-0.27} material={m.paint} castShadow>
            <boxGeometry args={[0.04, 0.03, 0.1]} />
          </mesh>
          <mesh geometry={geo.forkR} material={m.paint} castShadow receiveShadow />
          <mesh geometry={geo.forkL} material={m.paint} castShadow receiveShadow />
          <Wheel position={B.frontAxle} wheelRef={front} />
          {/* basket with the pelican's lunch */}
          <Basket />
        </group>
      </group>
    </group>
  );
}

function Basket() {
  const m = mats();
  const B = BIKE;
  const cx = B.barClamp.x + 0.19;
  const cy = B.barClamp.y - 0.1;
  const w = 0.3;
  const d = 0.22;
  const h = 0.17;
  const bars = useMemo(() => {
    const list: { a: THREE.Vector3; b: THREE.Vector3 }[] = [];
    const corners = [
      [cx - d / 2, -w / 2],
      [cx + d / 2, -w / 2],
      [cx + d / 2, w / 2],
      [cx - d / 2, w / 2],
    ];
    for (let lvl = 0; lvl <= 2; lvl++) {
      const y = cy + (h * lvl) / 2;
      for (let i = 0; i < 4; i++) {
        const a = corners[i];
        const b = corners[(i + 1) % 4];
        list.push({ a: V(a[0], y, a[1]), b: V(b[0], y, b[1]) });
      }
    }
    for (let i = 0; i < 4; i++) {
      const c = corners[i];
      list.push({ a: V(c[0], cy, c[1]), b: V(c[0], cy + h, c[1]) });
    }
    for (let i = 1; i < 6; i++) {
      const zz = -w / 2 + (w * i) / 6;
      list.push({ a: V(cx - d / 2, cy, zz), b: V(cx - d / 2, cy + h, zz) });
      list.push({ a: V(cx + d / 2, cy, zz), b: V(cx + d / 2, cy + h, zz) });
    }
    for (let i = 1; i < 4; i++) {
      const xx = cx - d / 2 + (d * i) / 4;
      list.push({ a: V(xx, cy, -w / 2), b: V(xx, cy + h, -w / 2) });
      list.push({ a: V(xx, cy, w / 2), b: V(xx, cy + h, w / 2) });
    }
    return list;
  }, [cx, cy]);
  return (
    <group>
      {bars.map((b, i) => (
        <Tube key={i} a={b.a} b={b.b} r={0.0035} material={m.chromeDull} seg={6} />
      ))}
      {/* floor */}
      <mesh position={[cx, cy + 0.002, 0]} rotation-x={-Math.PI / 2} material={m.darkMetal}>
        <planeGeometry args={[d, w]} />
      </mesh>
      {/* mounts to the bars */}
      <Tube a={V(cx - d / 2, cy + h, 0.08)} b={V(B.barClamp.x + 0.03, B.barClamp.y - 0.005, 0.1)} r={0.004} material={m.chromeDull} seg={6} />
      <Tube a={V(cx - d / 2, cy + h, -0.08)} b={V(B.barClamp.x + 0.03, B.barClamp.y - 0.005, -0.1)} r={0.004} material={m.chromeDull} seg={6} />
      {/* a fish (of course) */}
      <group position={[cx + 0.02, cy + 0.07, 0.02]} rotation={[0.4, 0.5, 0.25]}>
        <mesh material={m.chromeDull} castShadow scale={[1, 0.6, 0.35]}>
          <sphereGeometry args={[0.1, 24, 14]} />
        </mesh>
        <mesh position={[-0.11, 0, 0]} rotation-z={Math.PI / 2} material={m.chromeDull} scale={[0.35, 1, 1]} castShadow>
          <coneGeometry args={[0.045, 0.06, 3]} />
        </mesh>
        <mesh position={[0.06, 0.012, 0.03]} material={m.pupil}>
          <sphereGeometry args={[0.008, 10, 8]} />
        </mesh>
      </group>
    </group>
  );
}
