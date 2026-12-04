import { Suspense } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { PerformanceMonitor } from "@react-three/drei";
import * as THREE from "three";
import { DURATION, useTimeline, urlParams } from "../core/timeline";
import { Console } from "./Console";
import { Controller } from "./Controller";
import { TV } from "./TV";
import { Studio } from "./Studio";
import { CameraRig } from "./CameraRig";
import { Effects } from "./Effects";
import { useEffect, useState } from "react";

/** master clock: advances the timeline while playing */
function Clock() {
  useFrame((_, dt) => {
    const s = useTimeline.getState();
    if (!s.playing) return;
    const t = s.time + Math.min(dt, 1 / 20);
    if (t >= DURATION) {
      useTimeline.setState({ time: DURATION, playing: false, free: true });
    } else {
      useTimeline.setState({ time: t });
    }
  });
  return null;
}

/** deterministic frame capture for automated visual checks: ?shot=N */
const SHOT = urlParams.has("shot") ? parseInt(urlParams.get("shot") || "3", 10) : 0;
function ShotDriver() {
  const invalidate = useThree((s) => s.invalidate);
  useEffect(() => {
    let n = 0;
    let id = 0;
    const step = () => {
      if (n++ >= SHOT) {
        (window as unknown as Record<string, unknown>).__shotReady = true;
        return;
      }
      invalidate();
      id = window.setTimeout(step, 50);
    };
    id = window.setTimeout(step, 300);
    return () => clearTimeout(id);
  }, [invalidate]);
  return null;
}

export function Experience() {
  const quality = useTimeline((s) => s.quality);
  const [dpr, setDpr] = useState(quality === "high" ? 1.5 : 1);
  const maxDpr = quality === "high" ? 2 : 1.25;
  return (
    <Canvas
      shadows="soft"
      frameloop={SHOT ? "demand" : "always"}
      dpr={Math.min(dpr, maxDpr)}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false, alpha: false }}
      camera={{ fov: 28, near: 0.1, far: 140, position: [3.4, 3.6, 3.4] }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NoToneMapping;
        gl.outputColorSpace = THREE.SRGBColorSpace;
      }}
    >
      {!SHOT && <PerformanceMonitor
        bounds={() => [40, 70]}
        onDecline={() => setDpr((d) => Math.max(0.75, d - 0.25))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
      />}
      <Clock />
      {SHOT > 0 && <ShotDriver />}
      <Suspense fallback={null}>
        <Studio quality={quality} />
        <Console />
        <Controller />
        <TV />
        <CameraRig />
        <Effects quality={quality} />
      </Suspense>
    </Canvas>
  );
}
