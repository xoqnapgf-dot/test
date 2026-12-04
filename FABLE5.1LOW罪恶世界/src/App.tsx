import { AnimatePresence, motion } from "framer-motion";
import { useCallback, useEffect, useState } from "react";
import Cover from "./components/Cover";
import Index from "./components/Index";
import Reader from "./components/Reader";
import { chapters } from "./lib/book";
import { useStore } from "./lib/store";

type View = { kind: "cover" } | { kind: "index" } | { kind: "read"; chapter: number; para: number };

function parseHash(): View | null {
  const m = /^#c(\d+)(?:-(\d+))?$/.exec(location.hash);
  if (m) {
    const c = Math.min(chapters.length - 1, Math.max(0, Number(m[1]) - 1));
    return { kind: "read", chapter: c, para: Number(m[2] ?? 0) };
  }
  if (location.hash === "#index") return { kind: "index" };
  return null;
}

export default function App() {
  const store = useStore();
  const { state } = store;
  const [view, setView] = useState<View>(() => parseHash() ?? { kind: "cover" });
  const [ready, setReady] = useState(false);

  // fonts
  useEffect(() => {
    let done = false;
    const finish = () => {
      if (!done) {
        done = true;
        setReady(true);
      }
    };
    const fonts = (document as Document & { fonts?: FontFaceSet }).fonts;
    if (fonts) {
      Promise.all([
        fonts.load('400 16px "DossierSerif"'),
        fonts.load('700 16px "DossierSerif"'),
        fonts.load('400 16px "DossierHand"'),
        fonts.load('400 16px "DossierType"'),
      ]).then(finish, finish);
    }
    const t = setTimeout(finish, 3500);
    return () => clearTimeout(t);
  }, []);

  // lamp follows pointer
  useEffect(() => {
    const el = document.documentElement;
    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      el.style.setProperty("--lx", `${(e.clientX / innerWidth) * 100}%`);
      el.style.setProperty("--ly", `${(e.clientY / innerHeight) * 100}%`);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => window.removeEventListener("pointermove", move);
  }, []);

  // hash sync
  useEffect(() => {
    const h = view.kind === "read" ? `#c${view.chapter + 1}` : view.kind === "index" ? "#index" : "";
    if (location.hash !== h) history.replaceState(null, "", h || location.pathname + location.search);
  }, [view]);
  useEffect(() => {
    const onHash = () => {
      const v = parseHash();
      if (v) setView(v);
      else setView({ kind: "cover" });
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  const goRead = useCallback(
    (chapter: number, para = 0) => {
      const c = Math.min(chapters.length - 1, Math.max(0, chapter));
      store.setLastChapter(c);
      setView({ kind: "read", chapter: c, para });
    },
    [store]
  );
  const goIndex = useCallback(() => {
    setView({ kind: "index" });
    window.scrollTo({ top: 0 });
  }, []);

  const themeGlow =
    state.settings.theme === "night" ? "rgba(140,120,200,0.10)" : state.settings.theme === "day" ? "rgba(255,240,220,0.30)" : "rgba(255,196,120,0.22)";

  return (
    <div className="desk desk-lamp min-h-screen" style={{ ["--desk-glow" as string]: themeGlow }}>
      <div className="noise-overlay" />
      <AnimatePresence>
        {!ready && (
          <motion.div
            key="loader"
            exit={{ opacity: 0, transition: { duration: 0.6 } }}
            className="fixed inset-0 z-[70] bg-[#120d09] flex flex-col items-center justify-center gap-4"
          >
            <div className="h-10 w-10 rounded-full border-2 border-[#8a7256]/40 border-t-[#e3c38f] animate-spin" />
            <div className="typewriter text-[11px] tracking-[0.4em] text-[#d9c7a6]/70">RETRIEVING CASE FILE</div>
            <div className="text-sm tracking-[0.5em] text-[#d9c7a6]/60">正在调取卷宗</div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence mode="wait">
        {view.kind === "cover" && (
          <motion.div key="cover" exit={{ opacity: 0, transition: { duration: 0.5 } }}>
            <Cover
              hasProgress={state.lastChapter != null}
              onOpen={() => {
                store.setOpened(true);
                goIndex();
              }}
            />
          </motion.div>
        )}
        {view.kind === "index" && (
          <motion.div key="index" exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}>
            <Index
              state={state}
              onRead={goRead}
              onClose={() => {
                setView({ kind: "cover" });
                window.scrollTo({ top: 0 });
              }}
              onRemoveBookmark={store.removeBookmark}
            />
          </motion.div>
        )}
        {view.kind === "read" && (
          <motion.div key="read" exit={{ opacity: 0, transition: { duration: 0.3 } }}>
            <Reader
              chapter={view.chapter}
              initialPara={view.para}
              state={state}
              onNavigate={goRead}
              onIndex={goIndex}
              onScroll={store.setScroll}
              onFinished={store.markFinished}
              onBookmark={(chapter, para, excerpt) => store.addBookmark({ chapter, para, excerpt, note: "", createdAt: Date.now() })}
              onRemoveBookmark={store.removeBookmark}
              setSettings={store.setSettings}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
