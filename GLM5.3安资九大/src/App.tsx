import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { SECTIONS, NAV_ITEMS } from "./data/sections";
import { ARTICLES, SOURCES_RAW } from "./data/article";
import { parse } from "./lib/parse";
import { prefersReducedMotion } from "./lib/hooks";
import { Hero } from "./components/Hero";
import { Nav } from "./components/Nav";
import { Section } from "./components/Section";
import { Sources } from "./components/Sources";
import { Attachment, Plate } from "./components/Figures";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { Lottery } from "./components/interactives/Lottery";
import { Inflation } from "./components/interactives/Inflation";
import { Condorcet } from "./components/interactives/Condorcet";
import { DraftByYear, Passport, Medallion } from "./components/interactives/Charts";

export default function App() {
  const blocksBy = useMemo(() => Object.fromEntries(SECTIONS.map((s) => [s.id, parse(ARTICLES[s.id] ?? "")])), []);
  const [active, setActive] = useState("intro");
  const [progress, setProgress] = useState(0);
  const [showNow, setShowNow] = useState(false);
  const refs = useMemo(() => ({ current: {} as Record<string, HTMLElement | null> }), []);
  const sectionRef = useCallback(
    (id: string) => (el: HTMLElement | null) => {
      refs.current[id] = el;
    },
    [refs],
  );

  // 目录高亮 + 印章动画（只加类，不隐藏内容）
  useEffect(() => {
    const els = SECTIONS.map((s) => refs.current[s.id]).filter((e): e is HTMLElement => !!e);
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            const id = (e.target as HTMLElement).dataset.section;
            if (id) setActive(id);
          }
        });
      },
      { rootMargin: "-30% 0px -60% 0px", threshold: 0 },
    );
    const io2 = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io2.unobserve(e.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    els.forEach((el) => {
      io.observe(el);
      io2.observe(el);
    });
    const src = document.getElementById("s-sources");
    if (src) io.observe(src);
    return () => {
      io.disconnect();
      io2.disconnect();
    };
  }, [refs]);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const h = document.documentElement;
        const max = h.scrollHeight - h.clientHeight;
        setProgress(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
        const cover = document.querySelector(".cover") as HTMLElement | null;
        setShowNow(!!cover && h.scrollTop > cover.offsetHeight - 160);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  // 刷新或带 #s-xxx 打开时，等内容渲染后定位到那一节
  useEffect(() => {
    const m = window.location.hash.match(/^#s-([a-z]+)$/);
    if (!m) return;
    const t = window.setTimeout(() => {
      const el = m[1] === "sources" ? document.getElementById("s-sources") : refs.current[m[1]];
      el?.scrollIntoView({ block: "start" });
    }, 60);
    return () => window.clearTimeout(t);
  }, [refs]);

  const jump = useCallback(
    (id: string) => {
      const el = id === "sources" ? document.getElementById("s-sources") : refs.current[id];
      if (!el) return;
      el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      window.history.replaceState(null, "", `#s-${id}`);
    },
    [refs],
  );

  const renderFig = useCallback((id: string): ReactNode => {
    const plate = (slot: string) => {
      const def = SECTIONS.find((s) => s.image?.slot === slot);
      return def?.image ? <Plate image={def.image} /> : null;
    };
    switch (id) {
      case "inflation":
        return (
          <Attachment code="B" title="一百块钱能撑多少年">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="2% 通胀下 35 年购买力减半：100 元剩 50 元；5% 下约 14 年减半。">
              <Inflation />
            </ErrorBoundary>
          </Attachment>
        );
      case "condorcet":
        return (
          <Attachment code="C" title="三个人，三个方案">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="路胜医院（甲、丙），医院胜减税（甲、乙），减税胜路（乙、丙）——三场都是多数，合起来是一个环。">
              <Condorcet />
            </ErrorBoundary>
          </Attachment>
        );
      case "medallion":
        return (
          <Attachment code="D" title="一块铁皮的三个价格">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="1937 年 10 美元；2013 年 130 万美元；2024 年低于 25 万美元。">
              <Medallion />
            </ErrorBoundary>
          </Attachment>
        );
      case "lottery":
        return (
          <Attachment code="A" title="查一查你的生日">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="12 月出生的人平均号码 121.5，1 月出生的人 201.2；1970 年实际征召到 195 号。">
              <Lottery />
            </ErrorBoundary>
          </Attachment>
        );
      case "draftbyyear":
        return (
          <Attachment code="E" title="越南战争各年征召人数">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="1964 年 112,386 人；1966 年 382,010 人；1973 年 646 人。">
              <DraftByYear />
            </ErrorBoundary>
          </Attachment>
        );
      case "passport":
        return (
          <Attachment code="F" title="一把量出生地的尺子">
            <ErrorBoundary label="交互不可用 · 静态说明" fallback="新加坡 195，日本 193，法德西意 192；阿富汗 26，叙利亚 27，伊拉克 31。">
              <Passport />
            </ErrorBoundary>
          </Attachment>
        );
      case "prison":
      case "death":
      case "wall":
        return plate(id);
      default:
        return null;
    }
  }, []);

  return (
    <ErrorBoundary label="页面出错" fallback="请刷新重试。">
      <Hero onBegin={() => jump("intro")} />
      <main className="sheet paper">
        <div className="sheet-inner">
          {SECTIONS.map((def) => (
            <Section key={def.id} def={def} blocks={blocksBy[def.id] ?? []} renderFig={renderFig} sectionRef={sectionRef(def.id)} />
          ))}
          <Sources raw={SOURCES_RAW} sectionRef={sectionRef("sources")} />
        </div>
      </main>
      <Nav items={NAV_ITEMS} active={active} progress={progress} showNow={showNow} onJump={jump} />
    </ErrorBoundary>
  );
}
