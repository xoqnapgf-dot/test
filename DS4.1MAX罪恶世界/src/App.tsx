import { AnimatePresence, motion } from "motion/react";
import { StoreProvider, useDossier } from "@/lib/store";
import { Cover } from "@/components/Cover";
import { Reader } from "@/components/Reader";
import { AboutPanel } from "@/components/Panels";
import { Toaster } from "@/components/Toaster";

function Shell() {
  const { currentId, settings, panel, setPanel } = useDossier();
  const reader = currentId !== null;

  return (
    <>
      <AnimatePresence mode="wait" initial={false}>
        {!reader ? (
          <motion.div
            key="cover"
            initial={{ opacity: 1 }}
            exit={{
              opacity: 0,
              scale: settings.motion ? 1.015 : 1,
              filter: settings.motion ? "blur(6px)" : "none",
            }}
            transition={{ duration: settings.motion ? 0.58 : 0.01, ease: [0.22, 1, 0.36, 1] }}
          >
            <Cover />
          </motion.div>
        ) : (
          <motion.div
            key="reader"
            initial={{ opacity: 0, y: settings.motion ? 16 : 0 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: settings.motion ? 0.52 : 0.01, delay: settings.motion ? 0.08 : 0, ease: [0.22, 1, 0.36, 1] }}
          >
            <Reader />
          </motion.div>
        )}
      </AnimatePresence>
      {panel === "about" && (
        <div onKeyDown={(event) => event.key === "Escape" && setPanel(null)}>
          <AboutPanel />
        </div>
      )}
      {!reader && <Toaster />}
    </>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}
