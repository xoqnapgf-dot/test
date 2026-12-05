import { useEffect } from "react";
import { ArchiveProvider, useArchive } from "./lib/archive-context";
import { useArchiveRoute } from "./lib/hooks";
import { Chrome } from "./components/Chrome";
import { Home } from "./components/Home";
import { Palette } from "./components/Palette";
import { DossierHost } from "./dossiers/DossierHost";
import { ConceptSheet } from "./components/ConceptSheet";
import { LocationSheet } from "./components/LocationSheet";

function ArchiveApp({ route }: { route: ReturnType<typeof useArchiveRoute>["route"] }) {
  const { openPalette } = useArchive();
  const overlayOpen = route.kind !== "home";

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openPalette]);

  useEffect(() => {
    if (!overlayOpen) {
      document.title = "花园档案 · THE GARDEN DOSSIER";
    }
  }, [overlayOpen]);

  return (
    <>
      <div
        className={`site ${overlayOpen ? "is-hidden-behind-overlay" : ""}`}
        inert={overlayOpen ? true : undefined}
      >
        <Chrome />
        <Home />
      </div>

      {route.kind === "dossier" && <DossierHost key={route.id} id={route.id} />}
      {route.kind === "concept" && <ConceptSheet key={route.id} id={route.id} />}
      {route.kind === "location" && <LocationSheet key={route.id} id={route.id} />}

      <Palette />
    </>
  );
}

export default function App() {
  const { route, navigate } = useArchiveRoute();

  return (
    <ArchiveProvider route={route} navigate={navigate}>
      <ArchiveApp route={route} />
    </ArchiveProvider>
  );
}
