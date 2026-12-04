import * as THREE from "three";
import { useEffect, useMemo, useRef } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { SUN_DIR, skyMaterial } from "./World";

export function Lights() {
  const skyMat = useMemo(() => skyMaterial(), []);
  const sunPos = useMemo(() => SUN_DIR.clone().multiplyScalar(40), []);
  const formerPos = useMemo(() => SUN_DIR.clone().multiplyScalar(20).toArray() as [number, number, number], []);
  const sun = useRef<THREE.DirectionalLight>(null);
  useEffect(() => {
    const l = sun.current;
    if (!l) return;
    l.shadow.mapSize.set(2048, 2048);
    l.shadow.bias = -0.00025;
    l.shadow.normalBias = 0.03;
    const c = l.shadow.camera;
    c.near = 1;
    c.far = 120;
    c.left = -6.5;
    c.right = 6.5;
    c.top = 6.5;
    c.bottom = -6.5;
    c.updateProjectionMatrix();
    if (l.shadow.map) {
      l.shadow.map.dispose();
      l.shadow.map = null;
    }
  }, []);
  return (
    <>
      {/* key: low golden sun over the ocean */}
      <directionalLight ref={sun} position={sunPos} intensity={3.6} color="#ffd2a0" castShadow />
      {/* sky / sand bounce */}
      <hemisphereLight args={["#a3c8ff", "#c9a375", 0.6]} />
      {/* soft fill from the camera side so the face is readable against the backlight */}
      <directionalLight position={[3, 4, 7]} intensity={0.55} color="#ffe6d0" />
      {/* image based lighting – rendered once from procedural light formers, no external HDRI */}
      <Environment resolution={256} frames={1} environmentIntensity={0.85}>
        <mesh material={skyMat} scale={100}>
          <sphereGeometry args={[1, 32, 16]} />
        </mesh>
        <Lightformer form="circle" intensity={7} color="#ffd9a8" position={formerPos} scale={5} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={0.9} color="#bcd8ff" position={[0, 15, 0]} rotation-x={Math.PI / 2} scale={[40, 40, 1]} />
        <Lightformer form="rect" intensity={0.35} color="#e0b98a" position={[0, -15, 0]} rotation-x={-Math.PI / 2} scale={[40, 40, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#ffd0b0" position={[0, 4, 12]} rotation-y={Math.PI} scale={[20, 8, 1]} />
      </Environment>
      {/* keep the hemisphere slightly warm from below */}
      <ambientLight intensity={0.08} color="#ffd9b0" />
    </>
  );
}
