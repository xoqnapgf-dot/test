import { Canvas } from "@react-three/fiber";
import { useEffect, useState } from "react";
import { useApp } from "./state";
import { Lights } from "./three/Lights";
import { World } from "./three/World";
import { Rider } from "./three/Rider";
import { CameraRig } from "./three/CameraRig";
import { Effects } from "./three/Effects";
import { registerCamera } from "./three/svgExport";
import { Overlay } from "./ui/Overlay";

export default function App() {
  const set = useApp((s) => s.set);
  const [dpr, setDpr] = useState<[number, number]>([1, 1.75]);

  useEffect(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    if (coarse || window.innerWidth < 768) {
      setDpr([1, 1.5]);
      // phones: lighter post stack by default
      useApp.setState({ quality: "high" });
    } else if ((navigator.hardwareConcurrency ?? 4) >= 8) {
      useApp.setState({ quality: "ultra" });
    }
  }, []);

  return (
    <div className="fixed inset-0 overflow-hidden bg-[#0b0d12] text-white">
      <Canvas
        shadows="soft"
        dpr={dpr}
        camera={{ position: [-0.7, 0.95, 3.7], fov: 38, near: 0.05, far: 2000 }}
        gl={{ antialias: true, powerPreference: "high-performance", stencil: false }}
        onCreated={({ camera }) => {
          registerCamera(camera);
          requestAnimationFrame(() => set({ ready: true }));
        }}
      >
        <color attach="background" args={["#f3c9a1"]} />
        <fog attach="fog" args={["#ffd9b5", 25, 170]} />
        <Lights />
        <World />
        <Rider />
        <CameraRig />
        <Effects />
      </Canvas>
      <Overlay />
    </div>
  );
}
