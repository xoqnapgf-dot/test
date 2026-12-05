import { useEffect, useRef } from "react";
import { Game } from "./game/Game";
import { setGame, getGame } from "./game/instance";
import { store } from "./game/store";
import { Loading, Title, Ending } from "./ui/Screens";
import { HUD, Toasts, Dialog, TouchControls } from "./ui/HUD";
import { Panels } from "./ui/Panels";

export default function App() {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (getGame() || !ref.current) return;
    const g = new Game(ref.current, store.get().settings.quality);
    setGame(g);
    (window as unknown as Record<string, unknown>).__game = g;
    (window as unknown as Record<string, unknown>).__store = store;
    g.init()
      .then(() => {
        g.setTiltShift(store.get().settings.tiltShift);
        store.set({ phase: "title" });
      })
      .catch((e) => {
        console.error(e);
        store.set({ loadText: "无法初始化 WebGL：" + (e?.message ?? e) + "（请尝试更换浏览器或开启硬件加速）" });
      });
  }, []);
  return (
    <div className="fixed inset-0 select-none overflow-hidden bg-[#05060d] text-white">
      <div ref={ref} className="absolute inset-0" />
      <HUD />
      <Toasts />
      <Dialog />
      <TouchControls />
      <Title />
      <Ending />
      <Panels />
      <Loading />
    </div>
  );
}
