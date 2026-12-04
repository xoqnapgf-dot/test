import { useEffect, useState } from "react";
import { motion, useScroll, useSpring } from "framer-motion";
import { HOUSE } from "@/data/house";
import Hero from "./components/Hero";
import ManuscriptSpread from "./components/ManuscriptSpread";
import PlanSection from "./components/PlanSection";
import ModelSection from "./components/ModelSection";
import RoomsSection from "./components/RoomsSection";
import NotesSection from "./components/NotesSection";
import { cn } from "@/utils/cn";

const NAV = [
  { id: "manuscript", label: "手稿", n: "01" },
  { id: "plan", label: "图纸", n: "02" },
  { id: "model", label: "三维", n: "03" },
  { id: "rooms", label: "清单", n: "04" },
  { id: "notes", label: "原注", n: "05" },
];

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [active, setActive] = useState<string>("");
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30, mass: 0.3 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const els = NAV.map((n) => document.getElementById(n.id)).filter(Boolean) as HTMLElement[];
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive(e.target.id);
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  return (
    <header className={cn("fixed inset-x-0 top-0 z-50 transition-all duration-500", scrolled ? "py-3" : "py-5")}>
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        <div
          className={cn(
            "flex items-center justify-between rounded-full border px-4 py-2 transition-all duration-500 md:px-5",
            scrolled ? "border-ink/10 bg-paper/80 shadow-paper backdrop-blur-xl" : "border-transparent bg-transparent"
          )}
        >
          <a href="#top" className="flex items-center gap-3">
            <span className="flex h-8 w-8 items-center justify-center rounded-md bg-seal font-serif text-[13px] font-bold text-paper shadow-sm">107</span>
            <span className="hidden flex-col leading-none sm:flex">
              <span className="font-serif text-[15px] font-semibold tracking-wide">{HOUSE.name}</span>
              <span className="mt-1 font-mono text-[9px] tracking-[0.3em] text-muted uppercase">Manuscript Restoration</span>
            </span>
          </a>
          <nav className="flex items-center gap-1">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={cn(
                  "group relative rounded-full px-3 py-1.5 text-[13px] font-medium transition-colors",
                  active === n.id ? "text-ink" : "text-ink-2 hover:text-ink"
                )}
              >
                <span className="mr-1 hidden font-mono text-[9px] text-seal md:inline">{n.n}</span>
                {n.label}
                {active === n.id && <motion.span layoutId="nav-dot" className="absolute -bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-seal" />}
              </a>
            ))}
          </nav>
        </div>
      </div>
      {/* 阅读进度 */}
      <motion.div style={{ scaleX: progress }} className="absolute left-0 top-0 h-[2px] w-full origin-left bg-seal/70" />
    </header>
  );
}

export default function App() {
  return (
    <div className="grain relative min-h-screen">
      <Nav />
      <main>
        <Hero />
        <ManuscriptSpread />
        <PlanSection />
        <ModelSection />
        <RoomsSection />
        <NotesSection />
      </main>
    </div>
  );
}
