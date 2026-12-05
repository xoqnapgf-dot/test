import { useEffect, useMemo, useRef, useState } from "react";
import { units, unitName, unitNo, originalChars, outsideTimeline } from "./content";
import {
  meta,
  readerNote,
  judgment,
  core,
  spine,
  volumes,
  cast,
  rules,
  tolls,
  mysteries,
  cheap,
  craft,
  seeds,
} from "./content/front";
import { rhythm, unused, pairs, extension, relations, bible, rejected } from "./content/extra";
import { summary, turns, payoffs, retention, secrets } from "./content/addendum";
import { Loop } from "./components/Loop";
import { Curve } from "./components/Curve";
import { Sill } from "./components/Sill";
import { UnitCard } from "./components/UnitCard";
import { Rail } from "./components/Rail";
import { Staff } from "./components/Staff";

const CN = ["一", "二", "三", "四", "五", "六"];

function refLabel(code: string) {
  if (code.startsWith("I")) return `间章${CN[parseInt(code.slice(1), 10) - 1]}`;
  return `第 ${code} 章`;
}

function H2({ id, no, children }: { id: string; no: string; children: React.ReactNode }) {
  return (
    <div className="mb-8">
      <p className="font-mono text-xs tracking-[0.3em] text-tide mb-2">{no}</p>
      <h2 id={id} data-track={id} className="scroll-mt-20 text-[1.9rem] sm:text-[2.3rem] font-bold leading-tight text-ink">
        {children}
      </h2>
    </div>
  );
}

export default function App() {
  const [active, setActive] = useState("top");
  const [progress, setProgress] = useState(0);
  const [drawer, setDrawer] = useState(false);
  const [allRules, setAllRules] = useState(false);
  const raf = useRef(0);

  useEffect(() => {
    const tick = () => {
      raf.current = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0);
      const els = document.querySelectorAll<HTMLElement>("[data-track]");
      let cur = "top";
      els.forEach((el) => {
        if (el.getBoundingClientRect().top <= 140) cur = el.dataset.track || cur;
      });
      setActive(cur);
    };
    const on = () => {
      if (!raf.current) raf.current = requestAnimationFrame(tick);
    };
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    tick();
    return () => {
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = drawer ? "hidden" : "";
  }, [drawer]);

  const total = useMemo(() => originalChars(), []);
  const delta = progress > 0.992 ? 0 : 0.3187 * (1 - progress);
  const nCh = units.filter((u) => u.kind === "ch").length;
  const nInt = units.length - nCh;
  const shownRules = allRules ? rules : rules.slice(0, 9);

  return (
    <div className="min-h-screen">
      <header className="fixed top-0 inset-x-0 z-40 bg-paper/92 backdrop-blur-sm border-b border-rule">
        <div className="max-w-[1400px] mx-auto h-12 px-5 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              className="lg:hidden border border-ink/60 px-2.5 py-1 text-[0.8rem] rounded-[2px]"
              onClick={() => setDrawer(true)}
              aria-label="打开目录"
            >
              目录
            </button>
            <a href="#top" className="font-bold tracking-wide text-ink">
              闭合差
            </a>
            <span className="hidden sm:inline text-xs text-mute">《旧神盒世界》叙事大纲</span>
          </div>
          <div className="font-mono text-[0.78rem] text-ink flex items-center gap-2" aria-label="阅读进度，以闭合差表示">
            <span className="text-mute hidden sm:inline">闭合差</span>
            <span className={delta === 0 ? "text-red font-semibold" : ""}>
              Δ {delta === 0 ? "0.0000" : `+${delta.toFixed(4)}`}
            </span>
          </div>
        </div>
        <div className="h-[2px] bg-transparent">
          <div className="h-full bg-red" style={{ width: `${progress * 100}%` }} />
        </div>
      </header>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button className="absolute inset-0 bg-ink/40" aria-label="关闭目录" onClick={() => setDrawer(false)} />
          <div className="absolute left-0 top-0 bottom-0 w-[84%] max-w-[22rem] bg-paper overflow-y-auto p-5 border-r border-ink/70">
            <div className="flex justify-between items-center mb-4">
              <span className="font-bold">目录</span>
              <button onClick={() => setDrawer(false)} className="text-sm text-mute border border-rule px-2 py-0.5 rounded-[2px]">
                关闭
              </button>
            </div>
            <Rail active={active} onGo={() => setDrawer(false)} />
          </div>
        </div>
      )}

      <Staff active={active} />

      <div className="max-w-[1400px] mx-auto px-5 lg:px-8 lg:grid lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-x-12">
        <aside className="hidden lg:block sticky top-12 h-[calc(100vh-3rem)] overflow-y-auto py-10 pr-3 rail-scroll">
          <Rail active={active} onGo={() => {}} />
        </aside>

        <main className="min-w-0 pt-24 lg:pt-20 pb-40 max-w-[62rem]">
          {/* ───────── 开篇 ───────── */}
          <section id="top" data-track="top" className="scroll-mt-20 pb-16">
            <p className="font-mono text-[0.72rem] tracking-[0.28em] text-mute mb-4">长篇叙事大纲 · 细纲 · 供改写使用</p>
            <h1 className="text-[clamp(4.2rem,14vw,8.6rem)] leading-[0.95] font-bold tracking-tight text-ink">{meta.title}</h1>
            <p className="mt-4 text-[1.05rem] text-mute">{meta.sub}</p>
            <p className="mt-8 max-w-[40rem] text-[1.28rem] sm:text-[1.4rem] leading-[1.85] text-ink font-medium">{meta.logline}</p>

            <div className="mt-10 max-w-[44rem]">
              <Loop className="w-full h-auto" />
              <p className="text-[0.82rem] text-mute leading-relaxed mt-1">
                水准测量里，一条路线走回起点，读数之和应当为零，否则剩下的那一点差，叫闭合差。红色括号是程素父亲一辈子没能合上的那一点。滚动页面，右上角的读数会随着你读到的位置一点点归零。
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-x-6 gap-y-5 max-w-[44rem] border-t border-ink pt-5">
              {[
                [String(nCh), "章"],
                [String(nInt), "间章（家这一端）"],
                ["6", "卷"],
                [`≈ ${(Math.round(total / 100) * 100).toLocaleString("zh-CN")}`, `字，原创内容；原文 ${meta.sourceChars.toLocaleString("zh-CN")} 字`],
              ].map(([a, b]) => (
                <div key={b}>
                  <dt className="font-mono text-[1.7rem] leading-none text-ink tabular-nums">{a}</dt>
                  <dd className="text-[0.8rem] text-mute mt-1.5 leading-snug">{b}</dd>
                </div>
              ))}
            </dl>
          </section>

          {/* ───────── 先说清楚 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="notice" no="00 / 先说清楚">{readerNote.title}</H2>
            <div className="space-y-7 max-w-[44rem]">
              {readerNote.items.map((it, i) => (
                <div key={i} className="border-l-2 border-red pl-5">
                  <h3 className="font-bold text-[1.12rem] mb-2">{it.h}</h3>
                  <p className="text-[1.02rem] leading-[1.95] text-ink/90">{it.p}</p>
                </div>
              ))}
            </div>
            <p className="mt-8 max-w-[44rem] text-[0.92rem] leading-[1.85] text-mute">{judgment}</p>
          </section>

          {/* ───────── 总纲 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="core" no="01 / 总纲">{core.heading}</H2>
            <div className="max-w-[44rem] space-y-5 text-[1.06rem] leading-[2]">
              {core.paras.map((p, i) => (
                <p key={i}>{p}</p>
              ))}
            </div>
            <h3 className="mt-12 mb-4 font-bold text-[1.2rem]">贯穿全书的三条暗线</h3>
            <div className="grid md:grid-cols-3 gap-x-8 gap-y-8">
              {spine.map((s, i) => (
                <div key={s.h} className="border-t-2 border-ink pt-3">
                  <p className="font-mono text-xs text-tide mb-1">{String(i + 1).padStart(2, "0")}</p>
                  <h4 className="font-bold text-[1.12rem] mb-2">{s.h}</h4>
                  <p className="text-[0.95rem] leading-[1.9] text-ink/90">{s.p}</p>
                </div>
              ))}
            </div>

            <h3 className="mt-16 mb-2 font-bold text-[1.3rem]">{summary.heading}</h3>
            <p className="text-[0.92rem] text-mute mb-6">{summary.intro}</p>
            <ol className="max-w-[44rem] space-y-6">
              {summary.vols.map((t, i) => (
                <li key={i} className="grid grid-cols-[3.2rem_minmax(0,1fr)] gap-x-3">
                  <span className="font-bold text-tide text-[1rem] pt-0.5">卷{CN[i]}</span>
                  <p className="text-[1.0rem] leading-[1.95]">{t}</p>
                </li>
              ))}
            </ol>
          </section>

          {/* ───────── 人物 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="cast" no="02 / 人物">十三个人，十三种说话方式</H2>
            <p className="max-w-[44rem] text-[1.02rem] leading-[1.95] text-ink/90 mb-10">
              每个人都从原文里的一个“位置”长出来，但落在一个具体的职业、一道具体的伤口和一种具体的说话方式上。名字是占位的，位置不是。
            </p>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-10">
              {cast.map((p) => (
                <article key={p.name} className="border-t-2 border-ink pt-4">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[1.6rem] font-bold">{p.name}</h3>
                    <span className="font-mono text-sm text-mute">{p.age}</span>
                  </div>
                  <p className="text-[0.95rem] font-medium text-ink mt-0.5">{p.role}</p>
                  <p className="text-[0.8rem] text-tide mt-1 mb-3">原文位置 · {p.place}</p>
                  <dl className="space-y-2.5 text-[0.95rem] leading-[1.8]">
                    {[
                      ["想要", p.want],
                      ["缺口", p.lack],
                      ["说话", p.voice],
                      ["弧线", p.arc],
                      ["没说出口", secrets[p.name] ?? ""],
                    ].filter(([, v]) => v).map(([k, v]) => (
                      <div key={k} className="grid grid-cols-[4rem_minmax(0,1fr)] gap-2">
                        <dt className="text-mute text-[0.8rem] pt-[2px] tracking-widest">{k}</dt>
                        <dd className="text-ink/90">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">{pairs.heading}</h3>
            <ul className="max-w-[44rem] divide-y divide-rule border-y border-rule">
              {pairs.items.map(([a, b]) => (
                <li key={a} className="grid sm:grid-cols-[11rem_minmax(0,1fr)] gap-x-6 py-3 text-[0.96rem] leading-[1.8]">
                  <span className="font-semibold">{a}</span>
                  <span className="text-ink/85">{b}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="pb-14 -mt-4">
            <h3 className="mb-2 font-bold text-[1.2rem]">{relations.heading}</h3>
            <p className="max-w-[44rem] text-[0.94rem] text-mute leading-[1.85] mb-6">{relations.intro}</p>
            <div className="max-w-[44rem] space-y-7">
              {relations.items.map((r) => (
                <div key={r.h} className="border-l-2 border-tide pl-5">
                  <h4 className="font-bold mb-1.5">{r.h}</h4>
                  <p className="text-[0.97rem] leading-[1.95]">{r.p}</p>
                </div>
              ))}
            </div>
            <h3 className="mt-12 mb-3 font-bold text-[1.2rem]">{relations.after.h}</h3>
            <ul className="divide-y divide-rule border-y border-rule max-w-[50rem]">
              {relations.after.items.map(([a, b]) => (
                <li key={a} className="py-3 sm:grid sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-x-4 text-[0.95rem] leading-[1.85]">
                  <span className="font-semibold">{a}</span>
                  <span className="text-ink/90">{b}</span>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────── 设定如何成为情节 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="rules" no="03 / 设定如何成为情节">没有一条设定是拿来“展示”的</H2>
            <p className="max-w-[44rem] text-[1.02rem] leading-[1.95] text-ink/90 mb-8">
              下面每一行，左边是原文里的一条设定，右边是它在故事里被兑现成了什么、改变了什么。原则只有一个：设定出现的时候，必须是一笔账、一次失败、一个代价，不能是一段讲解。
            </p>
            <h3 className="mb-4 font-bold text-[1.2rem]">逐条对照</h3>
            <div className="hidden lg:grid grid-cols-[1.15fr_1.5fr_1fr_4.2rem] gap-x-6 pb-2 border-b border-ink text-[0.72rem] tracking-[0.18em] text-mute">
              <span>原文设定</span>
              <span>在故事里</span>
              <span>推动了什么</span>
              <span>章</span>
            </div>
            <ul>
              {shownRules.map((r, i) => (
                <li key={i} className="py-4 border-b border-rule lg:grid lg:grid-cols-[1.15fr_1.5fr_1fr_4.2rem] lg:gap-x-6 text-[0.95rem] leading-[1.8]">
                  <p className="font-medium text-ink mb-1 lg:mb-0">{r.src}</p>
                  <p className="text-ink/85 mb-1 lg:mb-0"><span className="lg:hidden text-tide text-xs mr-1.5">在故事里</span>{r.how}</p>
                  <p className="text-ink/85 mb-1 lg:mb-0"><span className="lg:hidden text-tide text-xs mr-1.5">推动</span>{r.drives}</p>
                  <p className="font-mono text-[0.8rem] text-tide"><span className="lg:hidden text-mute mr-1.5">章</span>{r.ch}</p>
                </li>
              ))}
            </ul>
            <button
              onClick={() => setAllRules((v) => !v)}
              className="mt-5 border border-ink px-4 py-2 text-sm hover:bg-ink hover:text-paper transition-colors rounded-[2px]"
            >
              {allRules ? "收起" : `展开全部 ${rules.length} 条`}
            </button>

            <h3 className="mt-16 mb-4 font-bold text-[1.2rem]">{bible.heading}</h3>
            <ol className="max-w-[46rem] divide-y divide-rule border-y border-rule">
              {bible.items.map(([a, b], i) => (
                <li key={a} className="py-3.5 sm:grid sm:grid-cols-[2.2rem_11rem_minmax(0,1fr)] sm:gap-x-3 text-[0.95rem] leading-[1.85]">
                  <span className="font-mono text-tide text-sm pt-0.5">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-semibold">{a}</span>
                  <span className="text-ink/90">{b}</span>
                </li>
              ))}
            </ol>
          </section>

          {/* ───────── 代价、窗台、三个廉价答案 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="tolls" no="04 / 代价与窗台">她一路付出的，会一块一块落回家</H2>
            <p className="max-w-[44rem] text-[1.02rem] leading-[1.95] text-ink/90 mb-8">
              每一个门槛收的不是钱，是一个概念。被丢弃的概念会落到最底层，也就是石埠，落在父亲的被角上。护士徐姐不知道那是什么，只是把它们一块块放到窗台上。
            </p>
            <div className="max-w-[46rem] mb-10">
              <Sill />
            </div>
            <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-6">
              {tolls.map((t) => (
                <li key={t.what} className="border-t border-ink pt-3">
                  <div className="flex items-baseline gap-3 mb-1">
                    <span className="text-[1.9rem] font-bold leading-none">{t.what}</span>
                    <span className="font-mono text-xs text-tide">第 {t.ch} 章</span>
                  </div>
                  <p className="text-[0.94rem] leading-[1.85] text-ink/90">{t.effect}</p>
                  <p className="text-[0.85rem] leading-[1.8] text-mute mt-1.5">取回 · {t.back}</p>
                </li>
              ))}
            </ul>

            <h3 className="mt-16 mb-2 font-bold text-[1.25rem]">三个廉价的答案，三次拒绝</h3>
            <p className="max-w-[44rem] text-[0.98rem] leading-[1.9] text-ink/85 mb-6">
              故事不让女主靠“找到一个更厉害的办法”解决问题。每一次出现的省事的办法，都是更便宜、更人道的，也都被放下了。越到后面，诱惑越大，拒绝的理由越小。
            </p>
            <ol className="grid md:grid-cols-3 gap-6">
              {cheap.map((c, i) => (
                <li key={c.name} className="border border-ink/70 p-4 rounded-[2px]">
                  <p className="font-mono text-xs text-tide mb-1">{i + 1} · 第 {c.ch} 章</p>
                  <h4 className="font-bold text-[1.1rem] mb-2">{c.name}</h4>
                  <p className="text-[0.92rem] leading-[1.85] text-ink/90">{c.what}</p>
                  <p className="text-[0.92rem] leading-[1.85] text-red mt-2">{c.why}</p>
                </li>
              ))}
            </ol>

            <h3 className="mt-16 mb-4 font-bold text-[1.25rem]">谜与揭示</h3>
            <ul className="divide-y divide-rule border-y border-rule">
              {mysteries.map((m) => (
                <li key={m.q} className="py-3.5 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] md:gap-x-8 text-[0.94rem] leading-[1.85]">
                  <div>
                    <p className="font-semibold">{m.q}</p>
                    <p className="text-xs text-mute mt-0.5">埋下 · {m.plant}</p>
                  </div>
                  <p className="text-ink/90 mt-1 md:mt-0">{m.reveal}</p>
                </li>
              ))}
            </ul>
          </section>

          {/* ───────── 结构与节奏 ───────── */}
          <section className="py-14 border-t border-ink">
            <H2 id="structure" no="05 / 结构与节奏">六卷，一条起伏的线</H2>
            <ol className="mb-12 divide-y divide-rule border-y border-rule">
              {volumes.map((v) => (
                <li key={v.n} className="py-4 md:grid md:grid-cols-[9rem_minmax(0,1fr)] md:gap-x-6">
                  <div>
                    <p className="font-bold text-[1.15rem]">卷{CN[v.n - 1]} · {v.name}</p>
                    <p className="font-mono text-[0.72rem] text-mute mt-0.5">{v.range}</p>
                  </div>
                  <div className="mt-1 md:mt-0">
                    <p className="text-[0.95rem] leading-[1.85] text-ink/90">{v.line}</p>
                    <p className="text-[0.8rem] text-tide mt-1">对应原文 · {v.stage}</p>
                  </div>
                </li>
              ))}
            </ol>

            <h3 className="font-bold text-[1.2rem] mb-3">各章张力</h3>
            <Curve />

            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">{rhythm.heading}</h3>
            <div className="grid md:grid-cols-2 gap-x-8 gap-y-6">
              {rhythm.points.map((p) => (
                <div key={p.h} className="border-t border-ink pt-3">
                  <h4 className="font-semibold mb-1">{p.h}</h4>
                  <p className="text-[0.94rem] leading-[1.9] text-ink/90">{p.p}</p>
                </div>
              ))}
            </div>

            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">{retention.heading}</h3>
            <ol className="max-w-[44rem] space-y-3 list-decimal pl-6 marker:text-tide marker:font-mono text-[0.96rem] leading-[1.9]">
              {retention.items.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ol>

            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">{turns.heading}</h3>
            <ul className="divide-y divide-rule border-y border-rule">
              {turns.items.map(([a, b]) => (
                <li key={a + b} className="py-2.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4 text-[0.94rem] leading-[1.8]">
                  <span className="font-mono text-[0.78rem] text-tide pt-0.5">{a}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">{payoffs.heading}</h3>
            <ul className="divide-y divide-rule border-y border-rule">
              {payoffs.items.map(([a, b]) => (
                <li key={a + b} className="py-2.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4 text-[0.94rem] leading-[1.8]">
                  <span className="font-mono text-[0.78rem] text-red pt-0.5">{a}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-14 mb-4 font-bold text-[1.2rem]">石埠这一边的时间</h3>
            <p className="text-[0.92rem] text-mute leading-[1.85] max-w-[44rem] mb-5">
              内外时间不成比例。程素在里面走了很久，外面只过去几十天。所以故事里有一个不会倒流的钟：石埠外日。
            </p>
            <ol className="relative max-w-[44rem] border-l border-ink/70 ml-3 space-y-4">
              {outsideTimeline.map((e) => (
                <li key={e.day + e.text} className="pl-5 relative">
                  <span className="absolute -left-[5px] top-[0.55rem] w-[9px] h-[9px] bg-paper border border-ink rounded-full" />
                  <p className="text-[0.95rem] leading-[1.8]">
                    <span className="font-mono text-tide mr-2">第 {e.day} 天</span>
                    {e.text}
                    <span className="text-mute text-xs ml-2">· {refLabel(e.ch.replace("–", "-").split("-")[0])}</span>
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* ───────── 细纲 ───────── */}
          <section className="pt-14">
            <H2 id="outline" no="06 / 细纲">35 章与 4 个间章</H2>
            <p className="max-w-[44rem] text-[1.0rem] leading-[1.9] text-ink/85">
              每一章的结构相同：原文摘句、本章主旨、细纲正文、场面速写、设定如何推动剧情、人物转折、钩子与爽点、保留与改动、上承下启。右侧红字是父亲在《引路手册》上留下的批注，它们会在故事里成为线索。
            </p>
            {volumes.map((v) => (
              <div key={v.n} className="mt-14">
                <div className="md:sticky top-12 z-10 bg-paper/95 backdrop-blur-sm border-y border-ink py-2.5 px-1 flex flex-wrap items-baseline gap-x-4">
                  <span className="font-bold text-[1.1rem]">卷{CN[v.n - 1]} · {v.name}</span>
                  <span className="text-[0.8rem] text-mute">{v.range} · 对应原文 {v.stage}</span>
                </div>
                {units
                  .filter((u) => u.vol === v.n)
                  .map((u) => (
                    <UnitCard key={u.id} u={u} />
                  ))}
              </div>
            ))}
          </section>

          {/* ───────── 附录 ───────── */}
          <section className="pt-20 mt-10 border-t-2 border-ink">
            <H2 id="appendix" no="07 / 附录">对照、伏笔、写法与不确定</H2>

            <h3 className="font-bold text-[1.2rem] mb-3">与原文的逐段对照</h3>
            <p className="max-w-[44rem] text-[0.94rem] leading-[1.85] text-mute mb-5">
              章节顺序没有动，原文每一段都落在了某一章上。左边是原文的段落，右边是它被改写成了哪一章。
            </p>
            <ul className="divide-y divide-rule border-y border-rule mb-14">
              {units
                .filter((u) => u.kind === "ch")
                .map((u) => (
                  <li key={u.id} className="py-2.5 md:grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-x-8 text-[0.9rem] leading-[1.75]">
                    <span className="text-ink/90">{u.orig}</span>
                    <button
                      className="text-left text-tide hover:underline mt-0.5 md:mt-0"
                      onClick={() => document.getElementById(`u-${u.id}`)?.scrollIntoView({ behavior: "smooth" })}
                    >
                      {unitNo(u)} · {unitName(u)}
                    </button>
                  </li>
                ))}
            </ul>

            <h3 className="font-bold text-[1.2rem] mb-3">伏笔与回收</h3>
            <ul className="divide-y divide-rule border-y border-rule mb-14">
              {seeds.map((s) => (
                <li key={s.plant} className="py-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_7.5rem] md:gap-x-6 text-[0.92rem] leading-[1.8]">
                  <p className="text-ink/90"><span className="text-mute text-xs mr-1.5">埋</span>{s.plant}</p>
                  <p className="text-ink/90 mt-1 md:mt-0"><span className="text-mute text-xs mr-1.5">收</span>{s.pay}</p>
                  <p className="font-mono text-[0.75rem] text-tide mt-1 md:mt-0">{refLabel(s.from)} → {refLabel(s.to)}</p>
                </li>
              ))}
            </ul>

            <div className="grid md:grid-cols-2 gap-x-10 gap-y-12 mb-14">
              <div>
                <h3 className="font-bold text-[1.2rem] mb-3">刻意避开的</h3>
                <ul className="space-y-3 text-[0.94rem] leading-[1.85] list-disc pl-5 marker:text-red">
                  {craft.avoided.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[1.2rem] mb-3">参考的作品（只学方法）</h3>
                <ul className="space-y-3 text-[0.94rem] leading-[1.85] list-disc pl-5 marker:text-tide">
                  {craft.refs.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            <h3 className="font-bold text-[1.2rem] mb-2">{unused.heading}</h3>
            <p className="max-w-[44rem] text-[0.94rem] leading-[1.85] text-mute mb-4">{unused.intro}</p>
            <ul className="divide-y divide-rule border-y border-rule mb-14">
              {unused.items.map(([a, b]) => (
                <li key={a} className="py-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-x-8 text-[0.92rem] leading-[1.8]">
                  <span className="font-medium">{a}</span>
                  <span className="text-ink/85 mt-0.5 md:mt-0">{b}</span>
                </li>
              ))}
            </ul>

            <h3 className="font-bold text-[1.2rem] mb-3">{rejected.heading}</h3>
            <ul className="divide-y divide-rule border-y border-rule mb-8">
              {rejected.items.map(([a, b]) => (
                <li key={a} className="py-3 md:grid md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] md:gap-x-8 text-[0.92rem] leading-[1.8]">
                  <span className="font-medium">{a}</span>
                  <span className="text-ink/85 mt-0.5 md:mt-0">{b}</span>
                </li>
              ))}
            </ul>
            <h3 className="font-bold text-[1.05rem] mb-3">每一卷的结尾钩子</h3>
            <ul className="divide-y divide-rule border-y border-rule mb-14">
              {rejected.hooks.map(([a, b]) => (
                <li key={a} className="py-2.5 sm:grid sm:grid-cols-[7rem_minmax(0,1fr)] sm:gap-x-4 text-[0.92rem] leading-[1.8]">
                  <span className="font-mono text-[0.78rem] text-tide pt-0.5">{a}</span>
                  <span>{b}</span>
                </li>
              ))}
            </ul>

            <div className="grid md:grid-cols-2 gap-x-10 gap-y-10 mb-14">
              <div>
                <h3 className="font-bold text-[1.2rem] mb-3">不确定的地方</h3>
                <ul className="space-y-3 text-[0.94rem] leading-[1.85] list-disc pl-5 marker:text-red">
                  {craft.uncertain.map((a) => (
                    <li key={a}>{a}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="font-bold text-[1.2rem] mb-3">{extension.heading}</h3>
                <p className="text-[0.94rem] leading-[1.9]">{extension.p}</p>
                <p className="text-[0.85rem] leading-[1.8] text-mute mt-4">
                  体量：本稿原创内容约 {total.toLocaleString("zh-CN")} 字（不含逐字摘录的原文和界面文字），原文 {meta.sourceChars.toLocaleString("zh-CN")} 字。
                </p>
              </div>
            </div>

            <div className="border-t-2 border-ink pt-10 text-center">
              <div className="max-w-[34rem] mx-auto">
                <Loop closed className="w-full h-auto" />
              </div>
              <p className="mt-3 text-[1.1rem] font-semibold">闭合差为零。</p>
              <p className="text-[0.85rem] text-mute mt-1">大概。</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

