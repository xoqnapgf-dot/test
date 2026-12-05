import { useEffect, useState } from "react";
import Sky from "./components/Sky";
import Nav from "./components/Nav";
import { Hero, Zong, Shijie, Liu } from "./sections/PartA";
import { Dijun, Yuanxing } from "./sections/PartB";
import { Jian, Bu, Dusk, Jie } from "./sections/PartC";

export default function App() {
  const [still, setStill] = useState(false);
  const [skyOk, setSkyOk] = useState(true);

  // 带着 #锚点 打开（或被别的页面嵌进框里）时，内容是脚本渲染出来的，浏览器第一次找不到目标，这里补跳一次
  useEffect(() => {
    const go = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (!id) return;
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "auto", block: "start" });
    };
    const t1 = requestAnimationFrame(go);
    // 字体与图片就位后高度会变，再对一次
    const t2 = window.setTimeout(go, 350);
    return () => {
      cancelAnimationFrame(t1);
      window.clearTimeout(t2);
    };
  }, []);

  return (
    <>
      <Sky still={still} onState={setSkyOk} />
      <Nav still={still} setStill={setStill} skyOk={skyOk} />
      <main>
        <Hero />
        <Zong />
        <Shijie />
        <Liu />
        <Dijun />
        <Yuanxing />
        <Jian />
        <Bu />
        <Dusk />
        <Jie />
      </main>
    </>
  );
}
