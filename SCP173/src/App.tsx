import { useEffect, useState } from "react";
import Boot from "./components/Boot";
import Hero, { SCPLogo } from "./components/Hero";
import Dossier from "./components/Dossier";
import Cinematic from "./components/Cinematic";
import BlinkSim from "./components/BlinkSim";
import Addenda from "./components/Addenda";
import { CRTOverlay, FilmGrain, ProgressRail } from "./components/Overlays";
import { usePageProgress } from "./hooks/useScroll";
import { setAudio, sfxBeep } from "./lib/audio";

const NAV = [
  { id: "file", label: "档案" },
  { id: "incident", label: "事故 173-B" },
  { id: "sim", label: "训练" },
  { id: "addenda", label: "附录" },
];

function Marquee() {
  const text =
    "⚠ 警告 · 与 SCP-173 的视线接触必须在任何时刻维持 · WARNING · DO NOT BLINK · 收容失效将导致人员死亡 · SECURE. CONTAIN. PROTECT. ";
  return (
    <div className="relative overflow-hidden border-y border-blood/40 bg-blood/[0.08] py-2">
      <div className="flex w-max" style={{ animation: "marquee 38s linear infinite" }}>
        {[0, 1].map((k) => (
          <span key={k} className="whitespace-nowrap px-4 font-mono text-[10px] uppercase tracking-[0.4em] text-blood-bright">
            {text.repeat(3)}
          </span>
        ))}
      </div>
    </div>
  );
}

function Nav({ audio, toggle }: { audio: boolean; toggle: () => void }) {
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    const s = () => setSolid(window.scrollY > 120);
    s();
    window.addEventListener("scroll", s, { passive: true });
    return () => window.removeEventListener("scroll", s);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[90] transition-colors duration-500 ${
        solid ? "border-b border-ash-700/80 bg-ash-900/85 backdrop-blur-md" : "bg-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3 sm:px-8">
        <a href="#top" className="flex items-center gap-3">
          <SCPLogo className="h-7 w-7 opacity-85" />
          <span className="font-mono text-[11px] uppercase tracking-[0.35em] text-ash-200">scp-173</span>
        </a>
        <nav className="ml-auto hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              className="px-3 py-2 font-mono text-[10px] uppercase tracking-[0.3em] text-ash-400 transition hover:text-blood-bright"
            >
              {n.label}
            </a>
          ))}
        </nav>
        <button
          onClick={toggle}
          className={`ml-auto flex items-center gap-2 border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.3em] transition md:ml-3 ${
            audio ? "border-term/50 text-term" : "border-ash-600 text-ash-400 hover:text-ash-100"
          }`}
          aria-pressed={audio}
        >
          <span className="flex h-3 items-end gap-[2px]">
            {[0, 1, 2].map((i) => (
              <span
                key={i}
                className={audio ? "w-[2px] bg-term" : "w-[2px] bg-ash-500"}
                style={{
                  height: audio ? undefined : 4 + i * 2,
                  animation: audio ? `softFlicker ${0.5 + i * 0.22}s infinite` : undefined,
                  ...(audio ? { height: 4 + i * 4 } : null),
                }}
              />
            ))}
          </span>
          {audio ? "音频 开" : "音频 关"}
        </button>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-ash-700 bg-[#070706] py-16">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-4">
            <SCPLogo className="h-12 w-12 opacity-70" />
            <div>
              <div className="font-mono text-[11px] uppercase tracking-[0.4em] text-ash-300">
                the scp foundation
              </div>
              <div className="font-stamp text-lg tracking-[0.2em] text-ash-500">
                Secure · Contain · Protect
              </div>
            </div>
          </div>
          <p className="mt-6 max-w-md text-[13px] leading-[1.9] text-ash-400">
            本页为 <strong className="text-ash-200">SCP-173「雕塑」</strong> 的档案与事故 173-B
            的动画化重建。全部影像、走廊与雕塑均为实时矢量与程序化渲染，未使用任何位图素材。
          </p>
        </div>

        <div className="font-mono text-[11px] leading-loose text-ash-500">
          <div className="mb-3 uppercase tracking-[0.35em] text-ash-300">章节</div>
          {NAV.map((n) => (
            <a key={n.id} href={`#${n.id}`} className="block transition hover:text-blood-bright">
              → {n.label}
            </a>
          ))}
        </div>

        <div className="font-mono text-[11px] leading-loose text-ash-500">
          <div className="mb-3 uppercase tracking-[0.35em] text-ash-300">授权</div>
          <p>
            SCP-173 由 <span className="text-ash-300">Moto42</span> 创作，源自 SCP 基金会 Wiki，
            依 <span className="text-ash-300">CC BY-SA 3.0</span> 授权。
          </p>
          <p className="mt-3">本页为非商业性质的粉丝改编作品，同样以 CC BY-SA 3.0 发布。</p>
          <p className="mt-3 text-ash-600">
            原始雕塑照片版权归 Izumi Kato 所有 —— 本页未使用该照片，形象为原创矢量绘制。
          </p>
        </div>
      </div>

      <div className="mx-auto mt-12 max-w-6xl border-t border-ash-800 px-5 pt-6 font-mono text-[10px] uppercase tracking-[0.3em] text-ash-600 sm:px-8">
        item #: scp-173 · object class: euclid · rev.14 · 若你读到这里 —— 请眨一下眼。
      </div>
    </footer>
  );
}

export default function App() {
  const [entered, setEntered] = useState(false);
  const [audio, setAudioOn] = useState(false);
  const progress = usePageProgress();

  const toggle = () => {
    const next = !audio;
    setAudioOn(next);
    setAudio(next);
    if (next) sfxBeep(760, 0.07, 0.08);
  };

  const enter = () => {
    setEntered(true);
    setAudioOn(true);
    setAudio(true);
    window.scrollTo({ top: 0 });
  };

  useEffect(() => {
    document.body.style.overflow = entered ? "" : "hidden";
  }, [entered]);

  return (
    <div id="top" className="relative min-h-screen bg-ash-900">
      {!entered && <Boot onEnter={enter} />}

      <ProgressRail p={progress} />
      <Nav audio={audio} toggle={toggle} />

      <main className={`transition-opacity duration-700 ${entered ? "opacity-100" : "opacity-0"}`}>
        <Hero />
        <Marquee />
        <Dossier />
        <Cinematic />
        <Marquee />
        <BlinkSim />
        <Addenda />
        <Footer />
      </main>

      <CRTOverlay intensity={0.85} />
      <FilmGrain opacity={0.13} />
    </div>
  );
}
