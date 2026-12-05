import { useEffect } from "react";
import { useRevealOnScroll } from "../lib/hooks";
import { Hero } from "./Hero";
import { Overture } from "./Overture";
import { DossierIndex } from "./DossierIndex";
import { Atlas } from "./Atlas";
import { ConceptWall } from "./ConceptWall";
import { Relations } from "./Relations";
import { Chronology } from "./Chronology";
import { Lab } from "./Lab";
import { SiteFooter } from "./SiteFooter";
import { GardenInterlude, CubeInterlude } from "./Interludes";

export function Home() {
  useRevealOnScroll();

  useEffect(() => {
    document.title = "花园档案 · THE GARDEN DOSSIER";
  }, []);

  return (
    <>
      <Hero />
      <main className="site-main">
        <Overture />
        <DossierIndex />
        <Atlas />
        <GardenInterlude />
        <ConceptWall />
        <Relations />
        <Chronology />
        <CubeInterlude />
        <Lab />
      </main>
      <SiteFooter />
    </>
  );
}
