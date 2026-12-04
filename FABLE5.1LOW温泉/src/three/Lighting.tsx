import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, DepthOfField, Vignette, SMAA, ChromaticAberration, ToneMapping, N8AO } from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode } from "postprocessing";
import { sim } from "./sim";
import { useStore, type Quality } from "../store";

const SHADOW_SIZE: Record<Quality, number> = { ultra: 4096, high: 2048, medium: 1024 };

const DAY = { key: new THREE.Color(1.0, 0.93, 0.8), keyI: 3.2, sky: new THREE.Color(0.55, 0.68, 0.85), ground: new THREE.Color(0.75, 0.62, 0.45), hemiI: 0.9, fog: new THREE.Color(0.88, 0.80, 0.66), fogD: 0.0022, envI: 1.0 };
const NIGHT = { key: new THREE.Color(0.62, 0.72, 0.95), keyI: 0.75, sky: new THREE.Color(0.08, 0.1, 0.16), ground: new THREE.Color(0.05, 0.045, 0.04), hemiI: 0.35, fog: new THREE.Color(0.06, 0.07, 0.09), fogD: 0.0038, envI: 0.35 };

export function Lighting() {
  const { scene, gl } = useThree();
  const quality = useStore((s) => s.quality);
  const markReady = useStore((s) => s.markReady);
  const key = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const fog = useMemo(() => new THREE.FogExp2(DAY.fog.getHex(), DAY.fogD), []);

  useEffect(() => {
    scene.fog = fog;
    gl.localClippingEnabled = true;
    markReady("lighting");
    return () => { scene.fog = null; };
  }, [scene, fog, gl, markReady]);

  useFrame(() => {
    const d = sim.day;
    const k = key.current;
    if (k) {
      k.position.copy(sim.keyDir).multiplyScalar(140);
      k.color.copy(NIGHT.key).lerp(DAY.key, d);
      k.intensity = THREE.MathUtils.lerp(NIGHT.keyI, DAY.keyI, d);
      k.target.position.set(0, 8, 0);
      k.target.updateMatrixWorld();
    }
    const h = hemi.current;
    if (h) {
      h.color.copy(NIGHT.sky).lerp(DAY.sky, d);
      h.groundColor.copy(NIGHT.ground).lerp(DAY.ground, d);
      h.intensity = THREE.MathUtils.lerp(NIGHT.hemiI, DAY.hemiI, d);
    }
    fog.color.copy(NIGHT.fog).lerp(DAY.fog, d);
    fog.density = THREE.MathUtils.lerp(NIGHT.fogD, DAY.fogD, d) + sim.flow * (1 - d) * 0.0012;
    scene.environmentIntensity = THREE.MathUtils.lerp(NIGHT.envI, DAY.envI, d);
  });

  const sz = SHADOW_SIZE[quality];
  return (
    <>
      <directionalLight
        key={quality}
        ref={key}
        castShadow
        position={[80, 90, 60]}
        shadow-mapSize={[sz, sz]}
        shadow-bias={-0.00012}
        shadow-normalBias={0.03}
        shadow-radius={quality === "ultra" ? 6 : 3}
        shadow-camera-near={20}
        shadow-camera-far={320}
        shadow-camera-left={-48}
        shadow-camera-right={48}
        shadow-camera-top={48}
        shadow-camera-bottom={-48}
      />
      <hemisphereLight ref={hemi} intensity={0.9} />
      {/* Offline image-based lighting: a procedural studio of area emitters matching the sky split (no HDR files) */}
      <Environment frames={1} resolution={256} background={false}>
        <EnvSky />
      </Environment>
    </>
  );
}

/** Procedural environment: warm-bleached dome, horizon band, sun card, cool ground bounce */
function EnvSky() {
  return (
    <>
      <mesh scale={100}>
        <sphereGeometry args={[1, 32, 16]} />
        <meshBasicMaterial side={THREE.BackSide} color={new THREE.Color(0.42, 0.52, 0.62)} />
      </mesh>
      <Lightformer form="ring" intensity={2.2} color="#f2e3c6" scale={[60, 60, 1]} position={[0, -2, 0]} rotation={[Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={6} color="#fff1dc" scale={[14, 14, 1]} position={[40, 45, 30]} target={[0, 0, 0]} />
      <Lightformer form="rect" intensity={0.9} color="#b8a98f" scale={[80, 30, 1]} position={[0, -30, 0]} rotation={[-Math.PI / 2, 0, 0]} />
      <Lightformer form="rect" intensity={0.6} color="#c9d6e6" scale={[30, 30, 1]} position={[-50, 20, -40]} target={[0, 0, 0]} />
    </>
  );
}

export function Effects() {
  const quality = useStore((s) => s.quality);
  const focusRef = useRef<THREE.Vector3>(new THREE.Vector3(0, 12, 0));
  const dof = useRef<any>(null);
  const { camera } = useThree();
  const maxBokeh = quality === "ultra" ? 2.0 : 1.3;

  useFrame(() => {
    // keep focus on the current look target; the Director writes it into sim via camera userData
    const t = (camera.userData.lookTarget as THREE.Vector3 | undefined);
    if (t) focusRef.current.lerp(t, 0.12);
    if (dof.current) {
      dof.current.target = focusRef.current;
      const dist = Math.max(0.5, camera.position.distanceTo(focusRef.current));
      // focusRange is in WORLD UNITS: the depth window that stays sharp around the focal point.
      // It must scale with shot distance, never be a tiny fraction of a metre, or the whole frame blurs.
      dof.current.focusRange = THREE.MathUtils.clamp(dist * 0.6, 4, 40);
      // bokeh strength: gentle, and only noticeable on close subjects — never a full-frame wash
      dof.current.bokehScale = THREE.MathUtils.clamp(maxBokeh * (1 - dist / 90), 0.15, maxBokeh);
    }
  });

  if (quality === "medium") {
    return (
      <EffectComposer multisampling={0}>
        <SMAA />
        <Bloom luminanceThreshold={1.1} intensity={0.35} mipmapBlur radius={0.6} />
        <Vignette eskil={false} offset={0.25} darkness={0.55} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      </EffectComposer>
    );
  }
  return (
    <EffectComposer multisampling={quality === "ultra" ? 8 : 4}>
      <N8AO aoRadius={2.2} intensity={quality === "ultra" ? 2.2 : 1.5} distanceFalloff={1.2} quality={quality === "ultra" ? "high" : "medium"} halfRes={quality !== "ultra"} />
      <DepthOfField ref={dof} focusDistance={0} focusRange={10} bokehScale={1} height={quality === "ultra" ? 720 : 480} />
      <Bloom luminanceThreshold={1.05} luminanceSmoothing={0.3} intensity={0.42} mipmapBlur radius={0.65} />
      <ChromaticAberration blendFunction={BlendFunction.NORMAL} offset={new THREE.Vector2(0.00035, 0.00035)} radialModulation modulationOffset={0.4} />
      <Vignette eskil={false} offset={0.22} darkness={0.6} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    </EffectComposer>
  );
}
