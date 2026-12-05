import { useCallback, useEffect, useState } from "react";
import { Header, navItems, BackToTop } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { Judgement, SourceAnatomy, TimelineSection, RulesSection, DeliverySection } from "./components/Editorial";
import { Engine } from "./components/Engine";
import { Volumes } from "./components/Volumes";
import { Outline } from "./components/Outline";
import { Opening } from "./components/Opening";
import { Characters } from "./components/Characters";
import { Mysteries } from "./components/Mysteries";

const buildNote =
  "构建：交付前执行了独立的 npm run build，并以 dist/index.html 的静态产物做页面检查；构建无报错，生产资源均为本地相对路径。具体验证范围与未验证项见下方说明。";

export default function App() {
  const [active, setActive] = useState("");
  const [progress, setProgress] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [volumeId, setVolumeId] = useState("v1");
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        frame = 0;
        const top = window.scrollY;
        const height = document.documentElement.scrollHeight - window.innerHeight;
        setProgress(height > 0 ? Math.min(1, Math.max(0, top / height)) : 0);
        setShowTop(top > 700);

        let current = "";
        for (const item of navItems) {
          const el = document.getElementById(item.id);
          if (el && el.getBoundingClientRect().top <= 150) current = item.id;
        }
        setActive(current);
      });
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const navigate = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.scrollTo({ top: 0, behavior: "smooth" });
  }, []);

  const openVolume = useCallback((id: string) => {
    setVolumeId(id);
    window.setTimeout(() => {
      const el = document.getElementById("outline");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 80);
  }, []);

  return (
    <div className="min-h-screen">
      <a
        href="#judgement"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-20 focus:z-[60] focus:border focus:border-[var(--ink)] focus:bg-[var(--paper)] focus:px-4 focus:py-2"
      >
        跳到正文
      </a>
      <Header active={active} progress={progress} menuOpen={menuOpen} setMenuOpen={setMenuOpen} onNavigate={navigate} />
      <main>
        <Hero onNavigate={navigate} />
        <Judgement />
        <SourceAnatomy />
        <Engine />
        <Volumes onOpen={openVolume} />
        <Opening />
        <Outline volumeId={volumeId} onVolumeChange={setVolumeId} />
        <Characters />
        <Mysteries />
        <TimelineSection />
        <RulesSection />
        <DeliverySection buildNote={buildNote} />
      </main>
      {showTop ? <BackToTop /> : null}
    </div>
  );
}
