import { useCallback, useEffect, useState } from "react";
import { AmbientBackdrop, ScrollProgress } from "./components/Ambient";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Prologue } from "./components/Prologue";
import { Atlas } from "./components/Atlas";
import { Chronicle } from "./components/Chronicle";
import { Triad } from "./components/Triad";
import { Archive } from "./components/Archive";
import { Finale } from "./components/Finale";
import { Notes } from "./components/Notes";
import { Interlude } from "./components/Interlude";
import { Gallery } from "./components/Gallery";
import { Lexicon } from "./components/Lexicon";
import { BackToTop } from "./components/BackToTop";
import { EntryModal } from "./components/EntryModal";
import { CommandPalette } from "./components/Palette";
import { entries, type WorldEntry } from "./data/world";

export default function App() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [openEntryId, setOpenEntryId] = useState<string | null>(null);

  const openEntry = useCallback((entry: WorldEntry) => {
    setMenuOpen(false);
    setPaletteOpen(false);
    setOpenEntryId(entry.id);
  }, []);

  const activeEntry = openEntryId
    ? entries.find((entry) => entry.id === openEntryId) ?? null
    : null;

  const navigate = useCallback((id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  useEffect(() => {
    const anyOverlay = Boolean(activeEntry || paletteOpen || menuOpen);
    document.body.classList.toggle("is-locked", anyOverlay);
    return () => document.body.classList.remove("is-locked");
  }, [activeEntry, paletteOpen, menuOpen]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.tagName === "SELECT" ||
        target?.isContentEditable;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPaletteOpen((open) => !open);
        return;
      }
      if (
        event.key === "/" &&
        !typing &&
        !activeEntry &&
        !paletteOpen &&
        !menuOpen
      ) {
        event.preventDefault();
        setPaletteOpen(true);
      }
      if (event.key === "Escape") {
        if (paletteOpen) setPaletteOpen(false);
        if (menuOpen) setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeEntry, paletteOpen, menuOpen]);

  return (
    <>
      <a className="skip-link" href="#main">
        跳到主要内容
      </a>
      <AmbientBackdrop />
      <div className="vignette" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <ScrollProgress />
      <Nav menuOpen={menuOpen} setMenuOpen={setMenuOpen} onOpenPalette={() => setPaletteOpen(true)} />
      <div className="shell">
        <main id="main">
          <Hero onEnterMap={() => navigate("atlas")} onEnterChronicle={() => navigate("chronicle")} />
          <Prologue />
          <Atlas onOpenEntry={openEntry} />
          <Chronicle onOpenEntry={openEntry} />
          <Interlude onNavigate={navigate} />
          <Triad onOpenEntry={openEntry} />
          <Gallery onOpenEntry={openEntry} />
          <Archive onOpenEntry={openEntry} />
          <Lexicon />
          <Finale onOpenEntry={openEntry} onNavigate={navigate} />
          <Notes onNavigate={navigate} />
        </main>
      </div>
      <BackToTop />
      <EntryModal entry={activeEntry} onClose={() => setOpenEntryId(null)} onSelect={openEntry} />
      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        onSelect={(entry) => {
          setPaletteOpen(false);
          openEntry(entry);
        }}
      />
    </>
  );
}
