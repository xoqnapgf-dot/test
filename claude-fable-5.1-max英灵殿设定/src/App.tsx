import { useActive } from "@/hooks/useActive";
import { Hero } from "@/components/Hero";
import { Mingji } from "@/components/Mingji";
import { Jitian } from "@/components/Jitian";
import { Liubu, Mailuo } from "@/components/Mailuo";
import { Xingtai } from "@/components/Xingtai";
import { Qiwu } from "@/components/Qiwu";
import { Bashi } from "@/components/Bashi";
import { Jizhi } from "@/components/Jizhi";
import { Guanxi, Juanwei, Pozhan, Yan } from "@/components/Tail";
import { MobileIndex, ProgressHair, SlipRail } from "@/components/Nav";

export default function App() {
  const active = useActive("[data-section]", 0.38) || "shou";

  return (
    <div className="min-h-screen bg-desk">
      <ProgressHair />
      <SlipRail active={active} />
      <MobileIndex active={active} />

      <div className="sheet mx-auto" style={{ maxWidth: "var(--sheet-max)" }}>
        {/* 宽屏时给左侧的简束留出位置 */}
        <main className="xl:pl-[4.2rem]">
          <Hero />
          <Mingji />
          <Jitian />
          <Mailuo />
          <Liubu />
          <Xingtai />
          <Qiwu />
          <Bashi />
          <Jizhi />
          <Pozhan />
          <Guanxi />
          <Yan />
          <Juanwei />
        </main>
      </div>
    </div>
  );
}
