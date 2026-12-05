import { Nav, Hero } from "@/components/Hero";
import { Verdict } from "@/components/Verdict";
import { Dossiers } from "@/components/Dossiers";
import { Dimensions } from "@/components/Dimensions";
import { Vectors } from "@/components/Vectors";
import { ScenarioLab } from "@/components/ScenarioLab";
import { StrictVsClose, Caveats, Sources } from "@/components/Closing";

export default function App() {
  return (
    <div className="paper-grain min-h-screen bg-paper text-ink">
      <Nav />
      <main className="relative">
        <Hero />
        <div className="hairline" />
        <Verdict />
        <Dossiers />
        <Dimensions />
        <Vectors />
        <ScenarioLab />
        <StrictVsClose />
        <Caveats />
        <Sources />
      </main>
    </div>
  );
}
