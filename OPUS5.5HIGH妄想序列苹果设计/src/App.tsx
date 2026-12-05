import { useEffect, useRef } from "react";
import { engine } from "./glass/engine";
import { Nav } from "./components/Nav";
import { Cursor, Hud } from "./components/Overlay";
import { Hero } from "./components/Hero";
import { Record } from "./components/Record";
import { Realms } from "./components/Realms";
import { Ladder } from "./components/Ladder";
import { Rank } from "./components/Rank";
import { MathSeq } from "./components/MathSeq";
import { Visions } from "./components/Visions";
import { Shore } from "./components/Shore";


export default function App() {
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (canvas.current && !engine.canvas) engine.start(canvas.current);
    const t = window.setTimeout(() => engine.refreshSections(), 300);
    return () => clearTimeout(t);
  }, []);
  return (
    <>
      <canvas id="gl" ref={canvas} aria-hidden />
      <Nav />
      <main className="relative z-10">
        <Hero />
        <Record />
        <Realms />
        <Ladder />
        <Rank />
        <MathSeq />
        <Visions />
        <Shore />
      </main>
      <Hud />
      <Cursor />
    </>
  );
}
