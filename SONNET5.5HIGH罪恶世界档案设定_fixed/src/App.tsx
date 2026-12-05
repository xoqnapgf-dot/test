import { useCallback, useMemo, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { Ctx } from "./ctx";
import Nav from "./components/Nav";
import Hero from "./components/Hero";
import Overview from "./components/Overview";
import World from "./components/World";
import Cast from "./components/Cast";
import Board from "./components/Board";
import House from "./components/House";
import Volume from "./components/Volume";
import Timeline from "./components/Timeline";
import Series from "./components/Series";
import Reference from "./components/Reference";
import Download from "./components/Download";
import Dossier from "./components/Dossier";

export default function App() {
  const [spoiler, setSpoiler] = useState(false);
  const [sel, setSel] = useState<{ id: string; shared: boolean } | null>(null);
  const open = useCallback((id: string, shared = false) => setSel({ id, shared }), []);
  const close = useCallback(() => setSel(null), []);
  const value = useMemo(() => ({ spoiler, setSpoiler, open }), [spoiler, open]);

  return (
    <Ctx.Provider value={value}>
      {/* 图章边缘的“洇墨”滤镜 */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <defs>
          <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
            <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="3" seed="3" result="n" />
            <feDisplacementMap in="SourceGraphic" in2="n" scale="2.6" xChannelSelector="R" yChannelSelector="G" result="d" />
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="8" result="s" />
            <feColorMatrix in="s" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.2 1.5" result="m" />
            <feComposite in="d" in2="m" operator="in" />
          </filter>
        </defs>
      </svg>

      <Nav />
      <main>
        <Hero />
        <Overview />
        <World />
        <Cast />
        <Board />
        <House />
        <Volume />
        <Timeline />
        <Series />
        <Reference />
      </main>
      <Download />

      <div className="grain" aria-hidden />
      <div className="vignette" aria-hidden />

      <AnimatePresence>{sel && <Dossier key="dossier" rootId={sel.id} shared={sel.shared} onClose={close} />}</AnimatePresence>
    </Ctx.Provider>
  );
}
