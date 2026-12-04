import { useEffect, useState } from "react";
import { Footer, Header, SearchPalette } from "./components/Chrome";
import { Hero } from "./components/Hero";
import { CreationSection, DossierSection, NamesSection } from "./components/StorySections";
import { PowersSection } from "./components/PowersSection";
import { CosmologySection, PantheonSection } from "./components/WorldSections";
import { ErratumSection, ScalingSection, SourcesSection } from "./components/ClosingSections";

type Theme = "dark" | "light";

function initialTheme(): Theme {
  try {
    const stored = window.localStorage.getItem("unnameable-theme");
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* no-op: a blocked storage must not break the page */
  }
  return "dark";
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(initialTheme);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "dark" ? "#0a0907" : "#f2ebdd");
    try {
      window.localStorage.setItem("unnameable-theme", theme);
    } catch {
      /* storage is optional */
    }
  }, [theme]);

  useEffect(() => {
    const nodes = Array.from(document.querySelectorAll<HTMLElement>("[data-reveal]"));
    if (!nodes.length) return;
    if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.06, rootMargin: "0px 0px -6% 0px" },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target;
      const isTyping =
        target instanceof HTMLElement &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (!isTyping && event.key === "/") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="min-h-screen">
      <a
        href="#dossier"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[110] focus:border focus:border-gold focus:bg-bg focus:px-4 focus:py-2 focus:text-sm focus:text-gold"
      >
        跳至档案正文
      </a>
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((value) => (value === "dark" ? "light" : "dark"))}
        onOpenSearch={() => setSearchOpen(true)}
      />
      <main>
        <Hero theme={theme} />
        <DossierSection />
        <NamesSection />
        <CreationSection />
        <PowersSection />
        <CosmologySection />
        <PantheonSection />
        <ScalingSection />
        <ErratumSection />
        <SourcesSection />
      </main>
      <Footer />
      <SearchPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  );
}
