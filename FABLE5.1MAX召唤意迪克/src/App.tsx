import { useEffect } from "react";
import Hero from "./components/Hero";
import Nav from "./components/Nav";
import Define from "./sections/Define";
import Obey from "./sections/Obey";
import World from "./sections/World";
import Self from "./sections/Self";
import Utility from "./sections/Utility";
import Strategy from "./sections/Strategy";
import Protocol from "./sections/Protocol";
import Wish from "./sections/Wish";
import Ethics from "./sections/Ethics";
import End from "./sections/End";

function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;
    root.classList.add("reveal-ready");
    const els = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("is-visible");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    // safety net: anything still hidden after a while becomes visible
    const t = window.setTimeout(() => {
      els.forEach((el) => el.classList.add("is-visible"));
    }, 6000);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
      root.classList.remove("reveal-ready");
    };
  }, []);
}

export default function App() {
  useReveal();
  return (
    <div className="bg-ink text-bone relative min-h-screen">
      <div className="grain" aria-hidden="true" />
      <Nav />
      <main>
        <Hero />
        <Define />
        <Obey />
        <World />
        <Self />
        <Utility />
        <Strategy />
        <Protocol />
        <Wish />
        <Ethics />
        <End />
      </main>
      <footer className="hairline border-t">
        <div className="mx-auto flex max-w-[1120px] flex-col gap-3 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-10">
          <div className="serif text-bone-2 text-[0.95rem]">召唤者备忘录</div>
          <p className="text-mute max-w-[640px] text-[0.76rem] leading-[1.8]">
            本页是围绕一部小说设定的思想实验与推演，不构成任何法律、投资或医疗建议。引文版权归原作者狐尾的笔所有，仅作分析引用。
            所有资源已本地化，页面可离线打开。
          </p>
        </div>
      </footer>
    </div>
  );
}
