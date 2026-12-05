import TopBar from "@/components/TopBar";
import Hero from "@/components/Hero";
import Footer from "@/components/Footer";
import S0Prologue from "@/sections/S0Prologue";
import S1Tone from "@/sections/S1Tone";
import S2Stage from "@/sections/S2Stage";
import S3People from "@/sections/S3People";
import S4Truth from "@/sections/S4Truth";
import S5Layers from "@/sections/S5Layers";
import S6Clues from "@/sections/S6Clues";
import S7Chapters from "@/sections/S7Chapters";
import S8Hooks from "@/sections/S8Hooks";
import S9Rules from "@/sections/S9Rules";

export default function App() {
  return (
    <div className="grain min-h-screen bg-paper text-ink antialiased">
      <TopBar />
      <Hero />
      <main>
        <S0Prologue />
        <S1Tone />
        <S2Stage />
        <S3People />
        <S4Truth />
        <S5Layers />
        <S6Clues />
        <S7Chapters />
        <S8Hooks />
        <S9Rules />
      </main>
      <Footer />
    </div>
  );
}
