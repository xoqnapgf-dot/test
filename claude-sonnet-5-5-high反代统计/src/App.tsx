import { useEffect } from "react";
import { ScenarioProvider } from "./lib/hooks";
import Hero from "./components/Hero";
import Flow from "./components/Flow";
import Prices from "./components/Prices";
import Invoice from "./components/Invoice";
import Cache from "./components/Cache";
import Channels from "./components/Channels";
import Stability from "./components/Stability";
import Reconcile from "./components/Reconcile";
import Method from "./components/Method";
import { Dock, IndexTabs } from "./components/Dock";

/** 一块只生成一次的纸纤维噪点，当作全站纸张底纹 */
function usePaper() {
  useEffect(() => {
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 220;
      const g = c.getContext("2d")!;
      const img = g.createImageData(220, 220);
      for (let i = 0; i < img.data.length; i += 4) {
        const v = 90 + Math.random() * 120;
        img.data[i] = 120;
        img.data[i + 1] = 98;
        img.data[i + 2] = 60;
        img.data[i + 3] = (v - 90) * 0.1;
      }
      g.putImageData(img, 0, 0);
      document.documentElement.style.setProperty("--noise", `url(${c.toDataURL("image/png")})`);
    } catch {
      /* 无 canvas 时保持纯色 */
    }
  }, []);
}

export default function App() {
  usePaper();
  useEffect(() => {
    // 带 hash 打开时，等布局稳定后再跳（图表尺寸是异步量出来的）
    const h = location.hash.slice(1);
    if (!h) return;
    const t = window.setTimeout(() => document.getElementById(h)?.scrollIntoView(), 350);
    return () => window.clearTimeout(t);
  }, []);
  return (
    <ScenarioProvider>
      <IndexTabs />
      <main>
        <Hero />
        <Flow />
        <Prices />
        <Invoice />
        <Cache />
        <Channels />
        <Stability />
        <Reconcile />
        <Method />
      </main>
      <Dock />
    </ScenarioProvider>
  );
}
