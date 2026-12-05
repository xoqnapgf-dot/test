import { useState } from "react";
import ActivationOverlay from "./components/ActivationOverlay";
import BootScreen from "./components/BootScreen";
import LuxControl from "./components/LuxControl";
import SectionNav from "./components/SectionNav";
import TopBar from "./components/TopBar";
import FeatherScene from "./gl/FeatherScene";
import Anomaly from "./sections/Anomaly";
import Appendix from "./sections/Appendix";
import Footer from "./sections/Footer";
import Hero from "./sections/Hero";
import History from "./sections/History";
import Overview from "./sections/Overview";
import Physical from "./sections/Physical";
import Protocols from "./sections/Protocols";

export default function App() {
  const [booted, setBooted] = useState(false);
  return (
    <>
      {!booted && <BootScreen onDone={() => setBooted(true)} />}
      <FeatherScene />
      <div className="dimmer" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />
      <div className="vignette-warn" aria-hidden="true" />
      <TopBar />
      <SectionNav />
      <LuxControl />
      <ActivationOverlay />

      <main className="relative md:pr-[140px] xl:pl-[150px]">
        <Hero />
        <Overview />
        <Protocols />
        <Physical />
        <Anomaly />
        <History />
        <Appendix />
        <Footer />
      </main>
    </>
  );
}
