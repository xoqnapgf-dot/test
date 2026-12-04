import { useEffect, useRef, useState } from "react";
import BackgroundFX from "./BackgroundFX";
import Overlays from "./Overlays";
import { SvgDefs } from "./Type";
import Hook from "../scenes/Hook";
import Title from "../scenes/Title";
import Heist from "../scenes/Heist";
import Cars from "../scenes/Cars";
import District from "../scenes/District";
import Quick from "../scenes/Quick";
import End from "../scenes/End";
import { BAR, beatPulse, noise1, shotAt } from "../lib/anim";

const CUTS = [0, BAR * 1, BAR * 3, BAR * 5, BAR * 7, BAR * 9, BAR * 11];

function Scene({ t }: { t: number }) {
  const s = shotAt(t);
  const lt = t - s.start;
  switch (s.id) {
    case "hook":
      return <Hook lt={lt} />;
    case "title":
      return <Title lt={lt} />;
    case "heist":
      return <Heist lt={lt} />;
    case "cars":
      return <Cars lt={lt} />;
    case "district":
      return <District lt={lt} />;
    case "quick":
      return <Quick lt={lt} />;
    default:
      return <End lt={lt} />;
  }
}

export default function Stage({ t }: { t: number }) {
  const box = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setScale(el.clientWidth / 1920));
    ro.observe(el);
    setScale(el.clientWidth / 1920);
    return () => ro.disconnect();
  }, []);

  // camera: impact shake on every cut + a tiny breathing bump on the beat
  let k = 0;
  for (const c of CUTS) if (t >= c) k = Math.max(k, Math.exp(-(t - c) * 16));
  const sx = noise1(t * 42) * 16 * k;
  const sy = noise1(t * 42 + 99) * 11 * k;
  const rot = noise1(t * 31 + 7) * 0.5 * k;
  const bump = 1 + 0.004 * beatPulse(t, 1, 9) + 0.02 * k;

  return (
    <div
      ref={box}
      className="relative w-full overflow-hidden bg-black"
      style={{ aspectRatio: "16 / 9" }}
    >
      <SvgDefs />
      <div
        className="absolute left-0 top-0 origin-top-left"
        style={{ width: 1920, height: 1080, transform: `scale(${scale})` }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${bump})`,
          }}
        >
          <BackgroundFX t={t} />
          <Scene t={t} />
        </div>
        <Overlays t={t} />
      </div>
    </div>
  );
}
