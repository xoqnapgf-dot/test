import { useEffect, useRef, useState } from "react";
import { Painter, type Snapshot } from "./engine/painter";
import Controls, { chapterOrdinal, numeral } from "./components/Controls";
import { cn } from "./utils/cn";

const INITIAL: Snapshot = {
  time: 0,
  total: 1,
  playing: false,
  ended: false,
  started: false,
  speed: 1,
  sound: true,
  chapterIndex: 0,
  follow: true,
};

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const painterRef = useRef<Painter | null>(null);
  const [snap, setSnap] = useState<Snapshot>(INITIAL);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const p = new Painter(canvas);
    painterRef.current = p;
    const unsub = p.subscribe(setSnap);
    p.mount();
    setReady(true);

    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      switch (e.key) {
        case " ":
          e.preventDefault();
          p.toggle();
          break;
        case "r":
        case "R":
          p.restart();
          break;
        case "ArrowLeft":
          p.seekBy(-5);
          break;
        case "ArrowRight":
          p.seekBy(5);
          break;
        case "m":
        case "M":
          p.setSound(!p.sound);
          break;
        case "e":
        case "E":
          p.finish();
          break;
        case "c":
        case "C":
          p.setFollow(!p.follow);
          break;
        case "1":
          p.setSpeed(0.5);
          break;
        case "2":
          p.setSpeed(1);
          break;
        case "3":
          p.setSpeed(2);
          break;
        case "4":
          p.setSpeed(4);
          break;
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      unsub();
      p.destroy();
      painterRef.current = null;
    };
  }, []);

  const painter = painterRef.current;
  const chapter = painter?.chapters[snap.chapterIndex];

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#120e0b] text-stone-100">
      <canvas ref={canvasRef} className="absolute inset-0 block" />
      <div className="grain pointer-events-none absolute inset-0 opacity-[0.07] mix-blend-overlay" />

      {/* 标题 */}
      <header className="pointer-events-none absolute left-4 top-4 z-10 sm:left-7 sm:top-6">
        <div className="font-en text-[10px] uppercase tracking-[0.42em] text-stone-400 sm:text-[11px]">
          Ink Pagoda · Painting Process
        </div>
        <h1 className="font-kai mt-1 text-2xl leading-none text-stone-100 sm:text-[2rem]">
          墨塔
          <span className="mx-2 text-stone-500">·</span>
          <span className="text-stone-300">一笔一画</span>
        </h1>
        <div className="font-song mt-1.5 text-[11px] tracking-[0.3em] text-stone-500 sm:text-xs">
          水墨塔标 · 绘制过程实时演示
        </div>
      </header>

      {/* 章节题签 */}
      {snap.started && chapter && (
        <aside
          key={chapter.id}
          className="animate-fadeUp pointer-events-none absolute right-4 top-4 z-10 flex items-start gap-2 sm:right-7 sm:top-6 sm:gap-3"
        >
          <div className="hidden flex-col items-end pt-1 sm:flex">
            <div className="font-en text-[10px] uppercase tracking-[0.3em] text-stone-500">
              {chapter.minor
                ? "Interlude"
                : `Chapter ${
                    (painter?.chapters.slice(0, snap.chapterIndex + 1).filter((c) => !c.minor).length ?? 0)
                  } / ${painter?.chapters.filter((c) => !c.minor).length ?? 0}`}
            </div>
            <div className="font-en mt-0.5 max-w-[160px] text-right text-[11px] italic leading-snug text-stone-400 sm:text-xs">
              {chapter.sub}
            </div>
          </div>
          <div
            className={cn(
              "flex items-start gap-1.5 rounded-sm px-2 py-3 shadow-[0_6px_30px_rgba(0,0,0,0.45)] ring-1 ring-black/20",
              chapter.minor ? "bg-[#2a211b] text-[#e8dcc8]" : "bg-[#f3eee3] text-[#1a1410]",
            )}
          >
            {!chapter.minor && (
              <div className="writing-vertical font-song text-[11px] tracking-[0.25em] text-stone-500">
                其{chapterOrdinal(painter?.chapters ?? [], snap.chapterIndex)}
              </div>
            )}
            <div className="writing-vertical font-kai text-2xl leading-none tracking-[0.15em] sm:text-3xl">
              {chapter.title.replace(/\s*·\s*/g, "")}
            </div>
          </div>
        </aside>
      )}

      {/* 完成提示 */}
      {snap.ended && (
        <div className="animate-fadeUp pointer-events-none absolute inset-x-0 bottom-28 z-10 flex justify-center sm:bottom-32">
          <div className="pointer-events-auto flex items-center gap-4 rounded-full bg-[#0c0907]/75 py-2 pl-5 pr-2 ring-1 ring-white/10 backdrop-blur-md">
            <span className="font-kai text-sm text-stone-200">
              绘制完成 <span className="mx-1 text-stone-500">·</span> 钤「墨塔之印」
            </span>
            <button
              onClick={() => painter?.restart()}
              className="font-kai rounded-full bg-[#b8321c] px-4 py-1.5 text-sm text-[#f7eee6] shadow-[0_0_0_1px_rgba(255,255,255,0.08)_inset] transition-colors hover:bg-[#cf4028]"
            >
              再看一遍
            </button>
          </div>
        </div>
      )}

      {painter && <Controls painter={painter} snap={snap} />}

      {/* 开场 */}
      {!snap.started && (
        <Intro
          ready={ready}
          chapters={painter?.chapters.filter((c) => !c.minor).map((c) => c.title) ?? []}
          onStart={() => painter?.start()}
        />
      )}
    </div>
  );
}

function Intro({
  ready,
  chapters,
  onStart,
}: {
  ready: boolean;
  chapters: string[];
  onStart: () => void;
}) {
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#0b0806]/55 p-5 backdrop-blur-[3px]">
      <div className="animate-inkIn relative w-full max-w-xl overflow-hidden rounded-2xl bg-[#f3eee3] px-6 py-8 text-[#1a1410] shadow-[0_30px_90px_rgba(0,0,0,0.6)] sm:px-10 sm:py-10">
        <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-[#b8321c]/10 blur-2xl" />
        <div className="font-en text-[11px] uppercase tracking-[0.42em] text-stone-500">
          Ink Pagoda · Painting Process
        </div>
        <div className="mt-3 flex items-end gap-4">
          <h2 className="font-kai text-5xl leading-none tracking-[0.08em] sm:text-6xl">墨塔</h2>
          <div className="font-song pb-1 text-base text-stone-600 sm:text-lg">一笔一画 · 复刻水墨塔标</div>
        </div>
        <p className="font-song mt-5 text-[13.5px] leading-7 text-stone-700 sm:text-sm">
          一支笔、一张宣纸、一方朱印。先以一气呵成的圆相起笔，再自塔刹向下筑起四重飞檐与台基，
          以留白衬出云雾，继而点松写石、勾浪描云、挥洒飞鸟与枯枝泼墨，最后烘染收束、钤印落款。
          全程为浏览器实时运笔，镜头会随笔锋推近与拉远。
        </p>
        <div className="mt-5 flex flex-wrap gap-1.5">
          {chapters.map((t, i) => (
            <span
              key={t + i}
              className="font-song rounded-full border border-stone-400/40 px-2.5 py-0.5 text-[11px] text-stone-600"
            >
              {numeral(i)}·{t}
            </span>
          ))}
        </div>
        <div className="mt-7 flex flex-wrap items-center gap-4">
          <button
            onClick={onStart}
            disabled={!ready}
            className={cn(
              "font-kai group relative flex items-center gap-3 rounded-full bg-[#1a1410] px-7 py-3 text-lg text-[#f3eee3] transition-all hover:bg-[#2a211b] disabled:opacity-50",
            )}
          >
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[#c9442a] shadow-[0_0_14px_rgba(201,68,42,0.9)] transition-transform group-hover:scale-125" />
            起笔 · 开始绘制
          </button>
          <div className="font-en text-[11px] leading-5 text-stone-500">
            Space 播放/暂停 · ← → 快退/快进 · 1–4 速度 · C 镜头跟随/全景 · M 音效 · E 直达成品
          </div>
        </div>
      </div>
    </div>
  );
}
