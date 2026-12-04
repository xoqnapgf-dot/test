import { useEffect, useRef, useState } from "react";
import { useReveal } from "../hooks/useScroll";
import { sfxBeep, sfxScrape } from "../lib/audio";

const TIMELINE = [
  {
    t: "1993-██-██",
    h: "回收",
    b: "项目于 ██████████ 的一间艺术工作室内被发现。回收小组在 11 分钟内损失两名队员，随后改用镜面与轮换凝视协议完成转运。",
    tag: "回收记录 173-01",
  },
  {
    t: "1994-03-██",
    h: "首次收容失效",
    b: "值班人员在交接时同时低头签署表单。SCP-173 在 0.8 秒内移动 4.2 米。自此确立「三人在场、两人凝视」的硬性规定。",
    tag: "事故 173-A",
  },
  {
    t: "199█-06-██",
    h: "事故 173-B",
    b: "照明回路短路引发连锁失效。三名 D 级人员全部死亡。本站点自此为所有 Euclid 级收容间加装独立应急照明与红外冗余监控。",
    tag: "事故 173-B · 已重建影像",
    accent: true,
  },
  {
    t: "199█-11-██",
    h: "清理协议修订",
    b: "地面积聚的红棕色混合物被证实会随时间增加，与项目是否进食无关。分析部门的结论被划归 4 级权限。",
    tag: "附录 173-C",
  },
  {
    t: "现行",
    h: "长期收容",
    b: "SCP-173 仍被收容于 Site-19。它从未停止发出石材摩擦的声响。没有任何一份报告能解释它为什么要发出声音。",
    tag: "状态：稳定",
  },
];

function Timeline() {
  const { ref, seen } = useReveal<HTMLDivElement>(0.1);
  return (
    <div ref={ref} className="relative">
      <div className="absolute bottom-0 left-[7px] top-2 w-px bg-gradient-to-b from-blood via-ash-600 to-transparent sm:left-[9px]" />
      <ol className="space-y-10">
        {TIMELINE.map((e, i) => (
          <li
            key={e.h}
            className="relative pl-8 transition-all duration-700 sm:pl-12"
            style={{
              opacity: seen ? 1 : 0,
              transform: seen ? "none" : "translateY(24px)",
              transitionDelay: `${i * 120}ms`,
            }}
          >
            <span
              className={`absolute left-0 top-1.5 h-4 w-4 border ${
                e.accent ? "border-blood-bright bg-blood" : "border-ash-500 bg-ash-800"
              }`}
              style={e.accent ? { animation: "pulseRed 2.4s infinite" } : undefined}
            />
            <div className="font-mono text-[10px] uppercase tracking-[0.35em] text-ash-500">
              {e.t} · {e.tag}
            </div>
            <h3 className={`mt-1 font-sans text-xl font-bold sm:text-2xl ${e.accent ? "text-blood-bright" : "text-ash-50"}`}>
              {e.h}
            </h3>
            <p className="mt-2 max-w-2xl text-[13.5px] leading-[1.9] text-ash-200/80 sm:text-[15px]">{e.b}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

const LOG: { s: string; who: string; text: string; red?: boolean }[] = [
  { s: "0:00", who: "D-9341", text: "灯又在闪了。这玩意儿……它刚才是不是动了？" },
  { s: "0:06", who: "D-8114", text: "别看别处。我盯着。你他妈的别看别处。" },
  { s: "0:11", who: "D-9341", text: "我眼睛疼。我需要眨一下眼。数到三，你盯着——" },
  { s: "0:15", who: "监控", text: "［主照明回路短路。画面丢失 0.4 秒。］", red: true },
  { s: "0:16", who: "D-8114", text: "它在哪——它刚才在门口——" },
  { s: "0:19", who: "D-9341", text: "别——" },
  { s: "0:19", who: "监控", text: "［石材摩擦声。颈椎断裂声 ×3。］", red: true },
  { s: "0:37", who: "ε-11", text: "视线已建立。目标静止。收容间封锁完成。" },
];

function AudioLog() {
  const [playing, setPlaying] = useState(false);
  const [idx, setIdx] = useState(-1);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    if (!playing) return;
    let i = 0;
    setIdx(0);
    sfxBeep(520, 0.06, 0.07);
    const step = () => {
      i += 1;
      if (i >= LOG.length) {
        setPlaying(false);
        setIdx(-1);
        return;
      }
      setIdx(i);
      if (LOG[i].red) sfxScrape(0.5);
      timer.current = window.setTimeout(step, 2100);
    };
    timer.current = window.setTimeout(step, 2100);
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, [playing]);

  return (
    <div className="border border-ash-700 bg-ash-800/50">
      <div className="flex items-center justify-between border-b border-ash-700 px-5 py-3">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[0.35em] text-blood-bright">
            recovered audio · 173-b
          </div>
          <div className="mt-1 font-mono text-[11px] text-ash-400">收容间 231 · 音频已降噪 · 00:41</div>
        </div>
        <button
          onClick={() => setPlaying((v) => !v)}
          className="flex h-11 w-11 items-center justify-center border border-ash-500 text-ash-100 transition hover:border-blood-bright hover:text-blood-bright"
          aria-label={playing ? "停止" : "播放"}
        >
          {playing ? "■" : "▶"}
        </button>
      </div>

      {/* 波形 */}
      <div className="flex h-16 items-center gap-[3px] border-b border-ash-700 px-5">
        {Array.from({ length: 64 }, (_, i) => {
          const base = 8 + Math.abs(Math.sin(i * 1.7)) * 26 + (i > 26 && i < 34 ? 22 : 0);
          return (
            <span
              key={i}
              className="w-full bg-ash-500"
              style={{
                height: playing ? undefined : base * 0.55,
                background: i > 26 && i < 36 ? "#8d1f14" : undefined,
                animation: playing ? `softFlicker ${0.4 + (i % 7) * 0.13}s ${-i * 0.03}s infinite` : undefined,
                ...(playing ? { height: base } : null),
                transition: "height 200ms",
              }}
            />
          );
        })}
      </div>

      <ol className="divide-y divide-ash-700/70">
        {LOG.map((l, i) => (
          <li
            key={i}
            className={`grid grid-cols-[46px_66px_1fr] gap-3 px-5 py-3 font-mono text-[12px] transition-colors duration-300 ${
              idx === i ? "bg-blood/15" : ""
            }`}
          >
            <span className="tabular-nums text-ash-500">{l.s}</span>
            <span className={l.who === "监控" ? "text-ash-500" : "text-amber-term"}>{l.who}</span>
            <span className={l.red ? "italic text-blood-bright" : idx === i ? "text-ash-50" : "text-ash-200/75"}>
              {l.text}
            </span>
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function Addenda() {
  return (
    <section id="addenda" className="relative bg-ash-900 py-24 sm:py-32">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <div className="mb-12 border-b border-ash-600 pb-6">
          <div className="font-mono text-[10px] uppercase tracking-[0.5em] text-ash-400">addenda 173</div>
          <h2 className="mt-2 font-sans text-4xl font-black tracking-tight text-ash-50 sm:text-6xl">
            附录与回收记录
          </h2>
        </div>

        <div className="grid gap-14 lg:grid-cols-[1.15fr_1fr]">
          <Timeline />
          <div className="space-y-8">
            <AudioLog />
            <div className="hatch border border-ash-700 p-6">
              <div className="font-mono text-[10px] uppercase tracking-[0.35em] text-amber-term">
                第 4 级权限备注
              </div>
              <p className="mt-3 text-[13.5px] leading-[1.95] text-ash-200/85">
                关于「SCP-173 是否具有意识」的争论持续了 <span className="redacted px-1">██</span> 年。
                目前唯一可确证的事实是：它<strong className="text-ash-50">知道</strong>你在看它。
                它会等。它比你更有耐心，因为它不需要眨眼。
              </p>
              <p className="mt-3 font-mono text-[11px] text-ash-500">—— 研究主管 <span className="redacted px-1">██████</span>，附于 Rev.14</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
