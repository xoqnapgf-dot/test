import { useEffect } from "react";
import Rail from "./components/Rail";
import { Fade, BG } from "./ui";
import { Hero, Prelude, Juan1, Juan2, Juan3 } from "./sections/Lower";
import { Juan4, Juan5 } from "./sections/Middle";
import { Juan6, Juan7 } from "./sections/Summit";
import { Juan8, Juan9, Ba } from "./sections/Desk";

export default function App() {
  // 页面由脚本渲染，浏览器自带的锚点跳转发生在内容出现之前；这里在渲染后补跳一次
  useEffect(() => {
    const id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    const jump = () => document.getElementById(id)?.scrollIntoView({ block: "start" });
    jump();
    const t = window.setTimeout(jump, 120);
    document.fonts?.ready.then(jump).catch(() => {});
    return () => window.clearTimeout(t);
  }, []);
  return (
    <div className="relative">
      <a href="#xu" className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 btn-seal" style={{ background: "#f3ecdd" }}>跳到正文</a>
      <Rail />
      <main>
        <Hero />
        <Prelude />
        <Juan1 />
        <Juan2 />
        <Juan3 />
        <Fade from={BG.paper} to={BG.dusk} h={140} />
        <Juan4 />
        <Fade from={BG.dusk} to={BG.dim} h={220} />
        <Juan5 />
        <Fade from={BG.dim} to={BG.night} h={160} />
        <Juan6 />
        <Juan7 />
        <Fade from={BG.night} to={BG.paper} h={260} />
        <Juan8 />
        <Juan9 />
        <Ba />
      </main>
    </div>
  );
}
