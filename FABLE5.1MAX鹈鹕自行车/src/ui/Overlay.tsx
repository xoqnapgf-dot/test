import { useEffect, useState } from "react";
import { cn } from "../utils/cn";
import { rig, useApp, type Look, type Quality } from "../state";
import { PRESETS, SHOTS } from "../three/CameraRig";
import { exportSvg } from "../three/svgExport";

const PROMPT = "Generate an SVG of a pelican riding a bicycle";

/** Shared export path for the button and the keyboard shortcut. */
function runExport() {
  const st = useApp.getState();
  if (st.svgBusy) return;
  useApp.setState({ svgBusy: true });
  setTimeout(() => {
    try {
      const prev = useApp.getState().svg;
      const r = exportSvg();
      if (prev) URL.revokeObjectURL(prev.url);
      useApp.setState({ svg: r, svgOpen: true, svgBusy: false });
    } catch (e) {
      console.error(e);
      useApp.setState({ svgBusy: false });
    }
  }, 40);
}

/* ------------------------------------------------------------------ */
/*  Small primitives                                                   */
/* ------------------------------------------------------------------ */
function Panel({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("pointer-events-auto rounded-2xl border border-white/10 bg-[#0d1117]/70 shadow-[0_10px_40px_-10px_rgba(0,0,0,0.6)] backdrop-blur-xl", className)}>
      {children}
    </div>
  );
}

function Seg<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string }[]; onChange: (v: T) => void }) {
  return (
    <div className="flex rounded-lg bg-white/5 p-0.5 ring-1 ring-white/10">
      {options.map((o) => (
        <button
          key={o.v}
          onClick={() => onChange(o.v)}
          className={cn(
            "flex-1 rounded-md px-2 py-1 text-[11px] font-medium tracking-wide transition-all",
            value === o.v ? "bg-teal-400/90 text-[#06201e] shadow" : "text-white/60 hover:text-white"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Label({ children }: { children: React.ReactNode }) {
  return <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/40">{children}</div>;
}

/* ------------------------------------------------------------------ */
/*  Brand                                                              */
/* ------------------------------------------------------------------ */
function Brand() {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    navigator.clipboard?.writeText(PROMPT).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };
  return (
    <div className="pointer-events-none absolute left-4 top-4 max-w-[min(92vw,560px)] select-none md:left-7 md:top-6">
      <div className="mb-2 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-amber-200/80 md:text-[11px]">
        <span className="inline-block h-1.5 w-1.5 rounded-full bg-amber-300 shadow-[0_0_12px_2px_rgba(252,211,77,0.8)]" />
        LLM Benchmark · 3D Edition
      </div>
      <h1 className="font-serif text-[34px] leading-[0.95] tracking-tight text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.5)] md:text-[58px]">
        Pelican <em className="font-light italic text-amber-100">riding a</em>
        <br />
        Bicycle
      </h1>
      <div className="mt-2 text-[13px] text-white/75 md:mt-3 md:text-[15px]">
        鹈鹕骑自行车 · 实时 3D 最强版 <span className="mx-1.5 text-white/30">/</span> 程序化建模 · 双骨 IK · 物理材质
      </div>
      <button
        onClick={copy}
        className="pointer-events-auto mt-3 inline-flex max-w-full items-center gap-2 rounded-full border border-white/15 bg-black/35 px-3 py-1.5 font-mono text-[11px] text-teal-100/90 backdrop-blur-md transition hover:border-teal-300/50 hover:bg-black/50 md:text-[12px]"
        title="复制基准测试提示词"
      >
        <span className="text-teal-300">$</span>
        <span className="truncate">{PROMPT}</span>
        <span className="ml-1 shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[9px] uppercase tracking-wider text-white/60">{copied ? "copied" : "copy"}</span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Telemetry                                                          */
/* ------------------------------------------------------------------ */
function Telemetry() {
  const [v, setV] = useState({ kmh: 0, rpm: 0, dist: 0 });
  const mode = useApp((s) => s.cameraMode);
  const shotIndex = useApp((s) => s.shotIndex);
  useEffect(() => {
    const id = setInterval(() => setV({ kmh: rig.speed * 3.6, rpm: rig.cadence, dist: rig.distance }), 120);
    return () => clearInterval(id);
  }, []);
  const shot = SHOTS[((shotIndex % SHOTS.length) + SHOTS.length) % SHOTS.length];
  return (
    <div className="pointer-events-none absolute right-4 top-4 hidden select-none text-right md:block md:right-7 md:top-6">
      <div className="flex items-end justify-end gap-6 font-mono text-white/90">
        <Stat label="speed" value={v.kmh.toFixed(1)} unit="km/h" />
        <Stat label="cadence" value={v.rpm.toFixed(0)} unit="rpm" />
        <Stat label="distance" value={v.dist < 1000 ? v.dist.toFixed(0) : (v.dist / 1000).toFixed(2)} unit={v.dist < 1000 ? "m" : "km"} />
      </div>
      <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1 text-[11px] text-white/70 backdrop-blur-md">
        <span className={cn("h-1.5 w-1.5 rounded-full", mode === "cinematic" ? "animate-pulse bg-red-400" : "bg-teal-300")} />
        {mode === "cinematic" ? (
          <>
            <span className="uppercase tracking-[0.2em] text-white/40">rec</span>
            <span>{shot.zh}</span>
            <span className="text-white/35">· {shot.name}</span>
          </>
        ) : (
          <>
            <span className="uppercase tracking-[0.2em] text-white/40">free</span>
            <span>自由视角 · 拖拽 / 滚轮</span>
          </>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, unit }: { label: string; value: string; unit: string }) {
  return (
    <div>
      <div className="text-[9px] uppercase tracking-[0.25em] text-white/40">{label}</div>
      <div className="text-[26px] leading-none tabular-nums drop-shadow-[0_2px_10px_rgba(0,0,0,0.6)]">
        {value}
        <span className="ml-1 text-[11px] text-white/50">{unit}</span>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Info card                                                          */
/* ------------------------------------------------------------------ */
function InfoCard() {
  const show = useApp((s) => s.showInfo);
  const set = useApp((s) => s.set);
  if (!show)
    return (
      <button
        onClick={() => set({ showInfo: true })}
        className="pointer-events-auto absolute bottom-4 left-4 flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-black/40 font-serif text-lg italic text-white/80 backdrop-blur-md transition hover:bg-black/60 md:bottom-6 md:left-7"
        title="关于这个基准测试"
      >
        i
      </button>
    );
  return (
    <Panel className="absolute bottom-4 left-4 w-[min(92vw,400px)] p-4 text-[12.5px] leading-relaxed text-white/80 md:bottom-6 md:left-7 md:p-5 md:text-[13px]">
      <div className="mb-2 flex items-start justify-between gap-3">
        <div>
          <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200/80">About the benchmark</div>
          <div className="mt-0.5 font-serif text-[18px] text-white">这个测试在考什么？</div>
        </div>
        <button onClick={() => set({ showInfo: false })} className="rounded-md px-2 py-1 text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="close">
          ✕
        </button>
      </div>
      <p>
        2024 年 10 月 25 日，Simon Willison 发布了自己的 LLM 基准：让模型 <span className="text-teal-200">写 SVG 代码</span>画"一只骑自行车的鹈鹕"。他选它的理由只有两条——
        a) 他喜欢鹈鹕；b) 训练数据里几乎不可能有现成的"鹈鹕骑车"SVG，模型没法背答案。
      </p>
      <p className="mt-2">
        难点在于<span className="text-white">空间构图</span>：鹈鹕要坐在车座上、脚踩踏板、翅膀搭把手，还要用纯坐标把车轮、车架、长喙和喉囊写对。首批 16 个模型大多画出"两个圆加三角形"；
        到 2025 年 6 月，他在 AI Engineer World's Fair 以《过去六个月的 LLM，用骑车的鹈鹕来讲》做主题演讲，这只鹈鹕已经成了业界公认的梗。
      </p>
      <p className="mt-2 text-white/60">
        这个页面是对它的致敬：用程序化几何在浏览器里实时搭出一只真正能骑车的 3D 鹈鹕——然后，按右下角 <span className="text-amber-200">Export SVG</span>，它真的会交出一张 SVG。
      </p>
      <div className="mt-3 flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-white/45">
        <a className="underline decoration-white/20 underline-offset-2 hover:text-teal-200" href="https://simonwillison.net/2024/Oct/25/pelicans-on-a-bicycle/" target="_blank" rel="noreferrer">
          simonwillison.net · 2024-10-25
        </a>
        <a className="underline decoration-white/20 underline-offset-2 hover:text-teal-200" href="https://simonwillison.net/2025/Jun/6/six-months-in-llms/" target="_blank" rel="noreferrer">
          六个月回顾演讲 · 2025-06-06
        </a>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/*  Controls                                                           */
/* ------------------------------------------------------------------ */
function Controls() {
  const s = useApp();
  const open = s.showControls;
  const busy = s.svgBusy;
  const doExport = runExport;

  return (
    <div className="absolute bottom-4 right-4 flex flex-col items-end gap-2 md:bottom-6 md:right-7">
      {open && (
        <Panel className="w-[min(92vw,340px)] p-4">
          <div className="mb-3 flex items-center justify-between">
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-white/40">Controls</div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => s.set({ paused: !s.paused })}
                className={cn("rounded-md px-2 py-1 text-[11px] ring-1 ring-white/10 transition", s.paused ? "bg-amber-300 text-black" : "bg-white/5 text-white/70 hover:bg-white/10")}
              >
                {s.paused ? "▶ 继续" : "❚❚ 暂停"}
              </button>
              <button onClick={() => s.set({ showControls: false })} className="rounded-md px-2 py-1 text-white/40 transition hover:bg-white/10 hover:text-white" aria-label="collapse">
                ✕
              </button>
            </div>
          </div>

          <Label>
            骑行速度 <span className="ml-2 font-mono normal-case tracking-normal text-teal-200">{(s.speed * 3.6).toFixed(0)} km/h</span>
          </Label>
          <input
            type="range"
            min={0}
            max={12}
            step={0.1}
            value={s.speed}
            onChange={(e) => s.set({ speed: parseFloat(e.target.value) })}
            className="mb-3 h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10 accent-teal-300"
          />

          <Label>镜头</Label>
          <div className="mb-2 flex gap-1.5">
            <button
              onClick={() => s.set({ cameraMode: "cinematic" })}
              className={cn(
                "flex-1 rounded-lg px-2 py-1.5 text-[11px] font-medium ring-1 ring-white/10 transition",
                s.cameraMode === "cinematic" ? "bg-red-400/90 text-black" : "bg-white/5 text-white/70 hover:bg-white/10"
              )}
            >
              ● 电影模式
            </button>
            <button onClick={() => s.nextShot()} className="rounded-lg bg-white/5 px-3 py-1.5 text-[11px] text-white/70 ring-1 ring-white/10 transition hover:bg-white/10" title="下一个镜头 (C)">
              ⏭ 下一镜
            </button>
          </div>
          <div className="mb-3 grid grid-cols-6 gap-1">
            {PRESETS.map((p, i) => (
              <button
                key={p.key}
                onClick={() => s.fly(p.pos, p.target)}
                className="rounded-md bg-white/5 py-1 text-[10.5px] text-white/65 ring-1 ring-white/10 transition hover:bg-teal-400/20 hover:text-white"
                title={`快捷键 ${i + 1}`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="mb-3 grid grid-cols-2 gap-3">
            <div>
              <Label>外观</Label>
              <Seg<Look>
                value={s.look}
                onChange={(v) => s.set({ look: v })}
                options={[
                  { v: "realistic", label: "写实" },
                  { v: "clay", label: "黏土" },
                  { v: "wireframe", label: "线框" },
                ]}
              />
            </div>
            <div>
              <Label>画质</Label>
              <Seg<Quality>
                value={s.quality}
                onChange={(v) => s.set({ quality: v })}
                options={[
                  { v: "ultra", label: "Ultra" },
                  { v: "high", label: "High" },
                  { v: "low", label: "Low" },
                ]}
              />
            </div>
          </div>

          <button
            onClick={doExport}
            disabled={busy}
            className={cn(
              "group relative w-full overflow-hidden rounded-xl px-4 py-2.5 text-[13px] font-semibold tracking-wide text-[#2a1600] shadow-[0_8px_30px_-8px_rgba(251,191,36,0.8)] transition",
              busy ? "bg-amber-200/60" : "bg-gradient-to-r from-amber-300 via-orange-300 to-amber-200 hover:brightness-110"
            )}
          >
            {busy ? "正在把 3D 场景投影成 SVG…" : "Export SVG · 导出这只鹈鹕的 SVG"}
            <span className="absolute inset-y-0 right-3 flex items-center text-[10px] font-mono uppercase tracking-widest text-[#2a1600]/60">S</span>
          </button>
        </Panel>
      )}
      {!open && (
        <button
          onClick={() => s.set({ showControls: true })}
          className="pointer-events-auto rounded-full border border-white/15 bg-black/40 px-4 py-2 text-[12px] text-white/80 backdrop-blur-md transition hover:bg-black/60"
        >
          ⚙ 控制面板
        </button>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Hints                                                              */
/* ------------------------------------------------------------------ */
function Hints() {
  return (
    <div className="pointer-events-none absolute bottom-5 left-1/2 hidden -translate-x-1/2 select-none text-[11px] tracking-wide text-white/45 lg:block">
      拖拽旋转 · 滚轮缩放 · <kbd className="rounded bg-white/10 px-1 text-white/70">Space</kbd> 暂停 · <kbd className="rounded bg-white/10 px-1 text-white/70">C</kbd> 下一镜 ·{" "}
      <kbd className="rounded bg-white/10 px-1 text-white/70">1-6</kbd> 机位 · <kbd className="rounded bg-white/10 px-1 text-white/70">L</kbd> 外观 · <kbd className="rounded bg-white/10 px-1 text-white/70">S</kbd> 导出 SVG
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SVG modal                                                          */
/* ------------------------------------------------------------------ */
function SvgModal() {
  const open = useApp((s) => s.svgOpen);
  const svg = useApp((s) => s.svg);
  const set = useApp((s) => s.set);
  const [copied, setCopied] = useState(false);
  if (!open || !svg) return null;
  const kb = (svg.bytes / 1024).toFixed(0);
  const download = () => {
    const a = document.createElement("a");
    a.href = svg.url;
    a.download = "pelican-riding-a-bicycle.svg";
    a.click();
  };
  const copy = () => {
    navigator.clipboard?.writeText(svg.markup).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1400);
    });
  };
  return (
    <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm" onClick={() => set({ svgOpen: false })}>
      <div className="w-[min(96vw,980px)] overflow-hidden rounded-2xl border border-white/10 bg-[#0d1117] shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-3">
          <div>
            <div className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-200/80">Benchmark output</div>
            <div className="font-serif text-[18px] text-white">
              An SVG of a pelican riding a bicycle <span className="text-white/40">— 真的是 SVG</span>
            </div>
          </div>
          <button onClick={() => set({ svgOpen: false })} className="rounded-md px-2 py-1 text-white/50 transition hover:bg-white/10 hover:text-white">
            ✕
          </button>
        </div>
        <div className="bg-[#1a1f2a] p-3">
          <img src={svg.url} alt="pelican riding a bicycle (svg)" className="mx-auto max-h-[62vh] w-auto max-w-full rounded-lg bg-white/5" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 text-[12px] text-white/60">
          <div className="font-mono">
            {svg.faces.toLocaleString()} 个三角面 · {kb} KB · 投影耗时 {svg.ms.toFixed(0)} ms · 由当前镜头视角渲染
          </div>
          <div className="flex gap-2">
            <button onClick={copy} className="rounded-lg bg-white/5 px-3 py-1.5 text-white/80 ring-1 ring-white/10 transition hover:bg-white/10">
              {copied ? "已复制" : "复制 SVG 代码"}
            </button>
            <button onClick={download} className="rounded-lg bg-gradient-to-r from-amber-300 to-orange-300 px-4 py-1.5 font-semibold text-[#2a1600] transition hover:brightness-110">
              下载 .svg
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Loading                                                            */
/* ------------------------------------------------------------------ */
function Loading() {
  const ready = useApp((s) => s.ready);
  const [gone, setGone] = useState(false);
  useEffect(() => {
    if (ready) {
      const id = setTimeout(() => setGone(true), 900);
      return () => clearTimeout(id);
    }
  }, [ready]);
  if (gone) return null;
  return (
    <div className={cn("pointer-events-auto absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0b0d12] transition-opacity duration-700", ready ? "opacity-0" : "opacity-100")}>
      <svg width="88" height="88" viewBox="0 0 88 88" className="animate-[spin_2.4s_linear_infinite] text-teal-300">
        <circle cx="44" cy="44" r="38" fill="none" stroke="currentColor" strokeWidth="5" opacity="0.9" />
        <circle cx="44" cy="44" r="6" fill="currentColor" />
        {Array.from({ length: 12 }).map((_, i) => (
          <line key={i} x1="44" y1="44" x2={44 + 36 * Math.cos((i / 12) * Math.PI * 2)} y2={44 + 36 * Math.sin((i / 12) * Math.PI * 2)} stroke="currentColor" strokeWidth="1.2" opacity="0.6" />
        ))}
      </svg>
      <div className="mt-6 font-serif text-[22px] italic text-white/90">building a pelican…</div>
      <div className="mt-1 text-[12px] tracking-wide text-white/40">程序化生成几何、编译着色器、烘焙环境光</div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Keyboard                                                           */
/* ------------------------------------------------------------------ */
function useShortcuts() {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === "INPUT") return;
      const s = useApp.getState();
      switch (e.key) {
        case " ":
          e.preventDefault();
          s.set({ paused: !s.paused });
          break;
        case "c":
        case "C":
          s.nextShot();
          break;
        case "l":
        case "L": {
          const order: Look[] = ["realistic", "clay", "wireframe"];
          s.set({ look: order[(order.indexOf(s.look) + 1) % order.length] });
          break;
        }
        case "s":
        case "S":
          runExport();
          break;
        case "Escape":
          s.set({ svgOpen: false });
          break;
        default: {
          const n = parseInt(e.key, 10);
          if (n >= 1 && n <= PRESETS.length) {
            const p = PRESETS[n - 1];
            s.fly(p.pos, p.target);
          }
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
}

/* ------------------------------------------------------------------ */
export function Overlay() {
  useShortcuts();
  return (
    <div className="pointer-events-none absolute inset-0 z-10 font-sans">
      <Brand />
      <Telemetry />
      <InfoCard />
      <Controls />
      <Hints />
      <SvgModal />
      <Loading />
    </div>
  );
}
