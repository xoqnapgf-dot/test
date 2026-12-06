import { useEffect } from "react";
import { ChapterView } from "./components/ChapterView";
import { Cover } from "./components/Cover";
import { DepthRail } from "./components/DepthRail";
import { Elevator } from "./components/Elevator";
import { Facts } from "./components/Facts";
import { PartTwo } from "./components/PartTwo";
import { Playbill } from "./components/Playbill";
import { chapters, PART1_COUNT } from "./content/story";
import { enableHashSync, instantScroll, prefersReducedMotion, remeasure, rememberScroll, restoreScroll, savedScroll, sectionAt } from "./lib/depth";

function useReveal() {
  useEffect(() => {
    const root = document.documentElement;
    if (prefersReducedMotion() || !("IntersectionObserver" in window)) return;
    root.classList.add("js");
    const els = Array.from(document.querySelectorAll<HTMLElement>(".reveal"));
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    els.forEach((el) => io.observe(el));
    // 保险：无论如何 1.8 秒后全部显形（iframe、中段刷新、跳转都不会把内容藏住）
    const t = window.setTimeout(() => els.forEach((el) => el.classList.add("in")), 1800);
    return () => {
      io.disconnect();
      window.clearTimeout(t);
    };
  }, []);
}

function useHashJump() {
  useEffect(() => {
    const stop = rememberScroll();
    const id = decodeURIComponent(location.hash.replace(/^#/, ""));
    const el = id ? document.getElementById(id) : null;
    const saved = savedScroll();
    const resumeHere = el && saved != null && sectionAt(saved) === id;
    if (resumeHere) {
      // 上次就读到这一章中段：回原处，并去掉 hash，免得 load 之后浏览器再跳一次锚点
      try {
        if (history.replaceState) history.replaceState(null, "", location.pathname + location.search);
      } catch {
        /* ignore */
      }
      restoreScroll();
      window.setTimeout(remeasure, 400);
    } else if (el) {
      // 目录跳转 / 外部链接直达：瞬时定位，版式稳定后再对一次
      // （若上次就读到这一章的中段，上面已优先恢复到原处）
      const go = () => instantScroll(() => el.scrollIntoView({ block: "start" }));
      go();
      window.setTimeout(() => {
        go();
        remeasure();
      }, 350);
    } else if (!el) {
      // 中段刷新：回到上次读到的地方
      if (restoreScroll()) window.setTimeout(remeasure, 400);
    }
    // 初次定位完成之后，再让地址栏的 # 跟着阅读位置走
    const t = window.setTimeout(enableHashSync, 900);
    return () => {
      window.clearTimeout(t);
      stop();
    };
  }, []);
}

export default function App() {
  useReveal();
  useHashJump();
  return (
    <div className="grain min-h-screen">
      <a
        href="#ch1"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:bg-ink focus:text-paper focus:px-4 focus:py-2 font-hei"
      >
        跳到正文
      </a>
      <Cover />
      <Playbill />
      <main>
        {chapters.slice(0, PART1_COUNT).map((ch) => (
          <ChapterView ch={ch} key={ch.id} />
        ))}
        <PartTwo />
        {chapters.slice(PART1_COUNT).map((ch) => (
          <ChapterView ch={ch} key={ch.id} />
        ))}
      </main>
      <Facts />
      <DepthRail />
      <Elevator />
    </div>
  );
}
