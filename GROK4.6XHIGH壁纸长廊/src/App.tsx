import { useEffect, useRef, useState } from "react";
import { Experience } from "./experience/Experience";
import type { WallpaperDef } from "./experience/catalog";
import { HUD, Joystick } from "./ui/HUD";
import { LoadingScreen } from "./ui/LoadingScreen";

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const expRef = useRef<Experience | null>(null);
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState("开启画廊");
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [hovered, setHovered] = useState<WallpaperDef | null>(null);
  const [fullscreen, setFullscreen] = useState<WallpaperDef | null>(null);
  const [locked, setLocked] = useState(false);
  const [phase, setPhase] = useState("loading");
  const [dip, setDip] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(/Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 820);
    const canvas = canvasRef.current;
    if (!canvas) return;
    const exp = new Experience(canvas, {
      onProgress: (p, l) => {
        setProgress(p);
        setLabel(l);
      },
      onReady: () => setReady(true),
      onHover: (wp) => setHovered(wp),
      onFullscreen: (wp) => setFullscreen(wp),
      onLock: (v) => setLocked(v),
      onPhase: (p) => setPhase(p),
      onDip: (v) => setDip(v),
    });
    expRef.current = exp;
    void exp.init().catch(() => {
      setLabel("无法启动 WebGL，请换用更新的浏览器");
    });
    return () => {
      exp.dispose();
      expRef.current = null;
    };
  }, []);

  const enter = () => {
    if (!ready) return;
    setStarted(true);
    expRef.current?.startIntro();
  };

  return (
    <div className="relative h-dvh w-full overflow-hidden bg-[#070709]">
      <canvas ref={canvasRef} className="block h-full w-full touch-none" />

      <div className="pointer-events-none absolute inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_45%,rgba(0,0,0,0.42)_100%)]" />
      <div
        className="pointer-events-none absolute inset-0 z-10 opacity-[0.07] mix-blend-overlay"
        style={{
          backgroundImage:
            "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='2' stitchTiles='stitch'/></filter><rect width='100%' height='100%' filter='url(%23n)' opacity='0.9'/></svg>\")",
        }}
      />

      {!started && (
        <LoadingScreen progress={progress} label={label} ready={ready} onEnter={enter} />
      )}

      <HUD
        visible={started && phase !== "entering"}
        hovered={hovered}
        locked={locked}
        isMobile={isMobile}
        phase={phase}
        fullscreen={fullscreen}
        onExit={() => expRef.current?.exitFullscreen()}
      />

      <Joystick
        visible={started && isMobile && !fullscreen && phase === "explore"}
        onChange={(x, y) => expRef.current?.setMoveVector(x, y)}
      />

      <div
        className="pointer-events-none absolute inset-0 z-40 bg-black transition-opacity duration-[260ms] ease-out"
        style={{ opacity: dip ? 1 : 0 }}
      />
    </div>
  );
}
