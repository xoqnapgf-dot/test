import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  EffectComposer, Bloom, DepthOfField, N8AO, ToneMapping, Vignette, Noise, ChromaticAberration, SMAA,
} from "@react-three/postprocessing";
import { BlendFunction, ToneMappingMode, DepthOfFieldEffect } from "postprocessing";
import * as THREE from "three";
import { camShared } from "./CameraRig";
import { useTimeline } from "../core/timeline";

function HighFX() {
  const dof = useRef<DepthOfFieldEffect>(null);
  useFrame((_, dt) => {
    const d = dof.current;
    if (!d) return;
    if (d.target) d.target.lerp(camShared.focus, Math.min(1, dt * 6));
    // tighter focus range on close‑ups → stronger, more photographic bokeh
    const range = THREE.MathUtils.clamp(camShared.focusDist * 0.42, 1.4, 6);
    d.cocMaterial.worldFocusRange = range;
    const free = useTimeline.getState().free;
    d.bokehScale = free ? 1.5 : 2.6;
  });
  return (
    <EffectComposer multisampling={4} enableNormalPass={false}>
      <N8AO halfRes aoRadius={0.55} distanceFalloff={0.6} intensity={2.4} quality="medium" />
      <DepthOfField ref={dof} target={[0, 2, 0]} worldFocusRange={3} bokehScale={2.6} resolutionScale={0.6} />
      <Bloom mipmapBlur intensity={0.6} luminanceThreshold={1.2} luminanceSmoothing={0.25} radius={0.75} />
      <ChromaticAberration
        offset={new THREE.Vector2(0.00055, 0.00055)}
        radialModulation
        modulationOffset={0.35}
      />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.22} darkness={0.72} />
      <Noise premultiply blendFunction={BlendFunction.SOFT_LIGHT} opacity={0.2} />
    </EffectComposer>
  );
}

function LowFX() {
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      <Bloom mipmapBlur intensity={0.7} luminanceThreshold={1.05} luminanceSmoothing={0.25} radius={0.7} />
      <ToneMapping mode={ToneMappingMode.AGX} />
      <Vignette offset={0.22} darkness={0.7} />
      <SMAA />
    </EffectComposer>
  );
}

export function Effects({ quality }: { quality: "high" | "low" }) {
  return quality === "high" ? <HighFX /> : <LowFX />;
}
