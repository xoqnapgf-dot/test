import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Environment, Lightformer, MeshReflectorMaterial } from "@react-three/drei";
import * as THREE from "three";
import { T, useTimeline, invLerp, easeInOutCubic, smoothstep } from "../core/timeline";

/** light‑sweep windows: a hot strip glides across the glossy panels */
const SWEEPS: [number, number][] = [
  [0.6, 4.2],
  [T.covers[1] - 1.2, T.stand[1] + 0.2],
  [T.controller[0] + 3.4, T.controller[0] + 6.2],
  [T.hero[0] + 0.5, T.hero[0] + 4.5],
];
export function sweepX(t: number) {
  for (const [a, b] of SWEEPS) if (t >= a && t <= b) return -14 + 28 * easeInOutCubic(invLerp(a, b, t));
  return null;
}

function Sweep() {
  const ref = useRef<THREE.Mesh>(null!);
  useFrame(() => {
    const x = sweepX(useTimeline.getState().time);
    ref.current.visible = x !== null;
    if (x !== null) ref.current.position.x = x;
  });
  return (
    <Lightformer ref={ref} form="rect" intensity={9} color="#ffffff" scale={[1.1, 14, 1]} position={[0, 4, 7]} rotation={[0, Math.PI, 0.18]} />
  );
}

export function Studio({ quality }: { quality: "high" | "low" }) {
  const hi = quality === "high";
  const key = useRef<THREE.SpotLight>(null!);
  const rim = useRef<THREE.SpotLight>(null!);
  const cove = useMemo(() => new THREE.MeshBasicMaterial({ color: new THREE.Color(0.05, 0.12, 0.45), toneMapped: false }), []);

  const slats = useMemo(() => {
    const n = 82;
    const geo = new THREE.BoxGeometry(0.22, 11, 0.16);
    const mat = new THREE.MeshStandardMaterial({ color: "#14161a", roughness: 0.62, metalness: 0.15 });
    const m = new THREE.InstancedMesh(geo, mat, n);
    const o = new THREE.Object3D();
    for (let i = 0; i < n; i++) {
      o.position.set(-14.6 + i * 0.36, 5.5, -4.8);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
    }
    m.receiveShadow = true;
    return m;
  }, []);

  useFrame(() => {
    const t = useTimeline.getState().time;
    // key light dims a touch when the screen takes over, rim warms up for the hero
    const boot = smoothstep(T.boot[0] + 0.5, T.boot[0] + 3, t) * (1 - smoothstep(T.hero[0], T.hero[0] + 2, t));
    key.current.intensity = (hi ? 300 : 280) * (1 - 0.5 * boot);
    rim.current.intensity = 170 + 80 * smoothstep(T.hero[0], T.hero[1], t);
    cove.color.setRGB(0.04 + 0.05 * boot, 0.1 + 0.12 * boot, 0.38 + 0.5 * boot);
  });

  return (
    <>
      <color attach="background" args={["#040507"]} />
      <fog attach="fog" args={["#040507", 16, 46]} />
      <ambientLight intensity={0.06} />

      <spotLight
        ref={key}
        position={[-6.5, 10, 7.5]}
        angle={0.42}
        penumbra={1}
        decay={2}
        castShadow
        shadow-mapSize={hi ? [2048, 2048] : [1024, 1024]}
        shadow-bias={-0.0001}
        shadow-normalBias={0.02}
        shadow-radius={6}
        color="#fff6ec"
      />
      <spotLight ref={rim} position={[7, 7, -6]} angle={0.5} penumbra={1} decay={2} color="#b8ccff" />
      <spotLight position={[8, 3, 8]} angle={0.6} penumbra={1} decay={2} intensity={70} color="#ffe9d6" />
      <pointLight position={[-4, 1.2, 4]} intensity={2.4} decay={2} color="#f2f2f4" />

      <Environment frames={hi ? Infinity : 1} resolution={hi ? 256 : 128} background={false}>
        <color attach="background" args={["#0a0a0b"]} />
        <Lightformer form="rect" intensity={3.2} color="#fff8f0" scale={[14, 7, 1]} position={[0, 9, 1]} rotation={[Math.PI / 2, 0, 0]} />
        <Lightformer form="rect" intensity={2.6} scale={[0.9, 9, 1]} position={[-7, 3.5, 2]} rotation={[0, Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={2.2} scale={[0.7, 9, 1]} position={[7, 3.5, -1.5]} rotation={[0, -Math.PI / 2, 0]} />
        <Lightformer form="rect" intensity={1.0} color="#ffffff" scale={[10, 0.5, 1]} position={[0, 0.6, 9]} rotation={[0, Math.PI, 0]} />
        <Lightformer form="rect" intensity={1.6} scale={[3, 3, 1]} position={[5, 6, 6]} rotation={[0, -2.4, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#7f9dff" scale={[10, 6, 1]} position={[0, 4, -9]} />
        <Sweep />
      </Environment>

      {/* floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[60, 96]} />
        {hi ? (
          <MeshReflectorMaterial
            blur={[420, 120]}
            resolution={1024}
            mixBlur={1}
            mixStrength={1.1}
            mixContrast={1.1}
            roughness={1}
            depthScale={1.1}
            minDepthThreshold={0.35}
            maxDepthThreshold={1.4}
            color="#050506"
            metalness={0.65}
            envMapIntensity={0.12}
            mirror={0.85}
          />
        ) : (
          <meshStandardMaterial color="#040404" roughness={0.55} metalness={0.6} envMapIntensity={0.05} />
        )}
      </mesh>

      {/* fluted backdrop wall + cove light */}
      <primitive object={slats} />
      <mesh position={[0, 5.5, -4.95]}>
        <planeGeometry args={[40, 11]} />
        <meshStandardMaterial color="#050608" roughness={1} />
      </mesh>
      <mesh position={[0, 0.03, -4.68]} material={cove}>
        <boxGeometry args={[30, 0.02, 0.02]} />
      </mesh>
    </>
  );
}
