import { Component, Suspense, useEffect, useRef, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { World } from "./World";
import { Artifact } from "./Artifact";
import { Lighting, Effects } from "./Lighting";
import { Director } from "./Director";
import { stepSim } from "./sim";
import { useStore } from "../store";

const DPR: Record<string, number> = { ultra: 2, high: 1.5, medium: 1 };

/** Drives the shared simulation, shader-compile readiness and screenshot capture */
function Driver() {
  const { gl } = useThree();
  const frames = useRef(0);
  const markReady = useStore((s) => s.markReady);
  const shot = useStore((s) => s.shotRequest);

  useFrame((_, dt) => {
    stepSim(Math.min(dt, 0.1));
    frames.current++;
    if (frames.current === 4) markReady("compiled");
  }, -10);

  useEffect(() => {
    if (!shot) return;
    const id = requestAnimationFrame(() => {
      try {
        const url = gl.domElement.toDataURL("image/png");
        const a = document.createElement("a");
        a.href = url; a.download = `aquifer-lung-${Date.now()}.png`; a.click();
      } catch (e) { console.warn("capture failed", e); }
    });
    return () => cancelAnimationFrame(id);
  }, [shot, gl]);
  return null;
}

class Boundary extends Component<{ children: ReactNode }, { err: string | null }> {
  state = { err: null as string | null };
  static getDerivedStateFromError(e: Error) { return { err: e.message }; }
  componentDidCatch(e: Error) { useStore.getState().setError(e.message || "Rendering failed"); }
  render() { return this.state.err ? null : this.props.children; }
}

export function Scene() {
  const quality = useStore((s) => s.quality);
  const setError = useStore((s) => s.setError);

  useEffect(() => {
    const c = document.createElement("canvas");
    const ok = !!(c.getContext("webgl2"));
    if (!ok) setError("This browser or device did not provide a WebGL 2 context.");
  }, [setError]);

  return (
    <Boundary>
      <Canvas
        shadows={{ type: THREE.PCFSoftShadowMap }}
        dpr={Math.min(window.devicePixelRatio || 1, DPR[quality])}
        camera={{ fov: 42, near: 0.1, far: 2500, position: [150, 7, 190] }}
        gl={{ antialias: false, powerPreference: "high-performance", preserveDrawingBuffer: true, logarithmicDepthBuffer: false, toneMapping: THREE.NoToneMapping, outputColorSpace: THREE.SRGBColorSpace }}
        onCreated={({ gl }) => {
          gl.shadowMap.enabled = true;
          gl.toneMappingExposure = 1.0;
          gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); useStore.getState().setError("The GPU context was lost. Reload to restart the Lung."); });
        }}
        style={{ position: "fixed", inset: 0, background: "#0b0a09" }}
      >
        <Suspense fallback={null}>
          <Driver />
          <Lighting />
          <World />
          <Artifact />
          <Director />
          <Effects />
        </Suspense>
      </Canvas>
    </Boundary>
  );
}
