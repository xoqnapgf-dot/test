import { useCallback, useMemo, useState } from "react";
import { SECTIONS, TITLE, AUTHOR } from "./content";
import { CHAPTERS } from "./lib/chapters";
import { NOTES } from "./lib/notes";
import { useActiveSection, useReadScale, useScrollProgress, useTheme } from "./lib/hooks";
import ShaderBackground from "./components/ShaderBackground";
import TopBar from "./components/TopBar";
import Hero from "./components/Hero";
import { TocSheet, NoteSheet, SideRail } from "./components/Overlays";
import { ChapterHeader, Plate, Prose, Para, Maxim, Reveal } from "./components/Blocks";
import type { Mark } from "./components/Rich";
import { NegationsGraphic, VennGraphic, RunnerGraphic, GateGraphic, StrataGraphic } from "./components/GraphicsA";
import { CurveGraphic, ChainsGraphic, ForkGraphic, CollapseGraphic, ScaleGraphic, RestoreGraphic, CageBreak } from "./components/GraphicsB";

// 图片已内联为 data URI：单文件成品在任何托管环境 / 本地双击都能显示。
import { IMG } from "./images";

const imgPrimordial = IMG.primordial;
const imgRunner = IMG.runner;
const imgCage = IMG.cage;
const imgKnife = IMG.knife;
const imgChains = IMG.chains;
const imgDawn = IMG.dawn;

const em = (t: string): Mark => ({ t, kind: "em" });
const term = (t: string, id: string): Mark => ({ t, kind: "term", id });

/** 每段的标记（只加强调/注释入口，不改原文） */
const MARKS: Mark[][][] = [
  [[], [em("一种不妥协的态度"), em("一种方向")]],
  [
    [term("社会契约", "contract"), term("自然状态", "nature"), em("其自由的边界完全等同于自身物理能力的边界")],
    [em("只要是个体的意愿所致，且其力量足以支撑这一意愿的达成")],
    [em("真正的“绝对自由”在远古时期不仅存在")],
    [em("结果导向的论调并不能在逻辑和事实上否定一个人是否具备绝对自由")],
    [em("绝对自由的核心在于“确实可以做到，并且也想要去做”")],
  ],
  [
    [em("法律秩序与内化在文明血脉中的道德的双重审判")],
    [em("“动机产生”与“能力施展”")],
    [em("后天构念完成了对个体的思想预检与自我阉割")],
    [em("抽象的秩序建构强行切断了物理能力与现实结果之间的联系")],
    [em("警察、法院、监狱"), em("这正是集体主义和人类建构中最具压迫性的一面")],
  ],
  [
    [em("人类的文明史实际上就是一部个体不断交出自由、不断失去自由的历史")],
    [term("自然法学说", "naturallaw"), em("用理性的逻辑兜圈子、创造新锁链")],
    [em("只是在放缓人类自由彻底消失的进度")],
  ],
  [
    [em("必须起始于客观的物理现实，建立在人类建构之上，并且在任何时候都具备绝对的普适性与一致性")],
    [em("这种逻辑的双向瓦解")],
    [em("做出清晰、一致界定")],
    [
      term("奥地利经济学派", "austrian"),
      term("安那其资本主义", "ancap"),
      term("互不侵犯原则", "nap"),
      term("自我所有权", "self"),
      em("逻辑断裂与不一致性"),
    ],
  ],
  [[], [em("非妥协性的方向与态度")], [em("我们仅仅是在“恢复”人类最初被夺走的绝对自由")], [em("一步一步恢复我们原本拥有的绝对自由")]],
];

export default function App() {
  const { theme, toggle } = useTheme();
  const rs = useReadScale();
  const progress = useScrollProgress();
  const ids = useMemo(() => CHAPTERS.map((c) => c.id), []);
  const active = useActiveSection(ids);
  const [toc, setToc] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const onTerm = useCallback((id: string) => setNote(id), []);
  const closeToc = useCallback(() => setToc(false), []);
  const closeNote = useCallback(() => setNote(null), []);

  const charCount = useMemo(() => SECTIONS.flat().join("").replace(/\s/g, "").length, []);
  const minutes = Math.max(1, Math.round(charCount / 400));

  const P = (s: number, i: number, drop = false) => (
    <Para key={`${s}-${i}`} text={SECTIONS[s][i]} marks={MARKS[s]?.[i]} onTerm={onTerm} drop={drop} />
  );

  return (
    <div className="grain relative min-h-screen">
      {/* 印章粗糙边缘滤镜 */}
      <svg width="0" height="0" className="absolute" aria-hidden>
        <filter id="seal-rough">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" />
          <feDisplacementMap in="SourceGraphic" scale="1.6" />
        </filter>
      </svg>

      <ShaderBackground theme={theme} />

      <TopBar
        theme={theme}
        onToggleTheme={toggle}
        scaleIdx={rs.idx}
        scaleMax={rs.max}
        scale={rs.scale}
        onInc={rs.inc}
        onDec={rs.dec}
        onReset={rs.reset}
        progress={progress}
        active={active}
        onOpenToc={() => setToc(true)}
      />
      <SideRail active={active} visible={!!active} />

      <main className="relative">
        <Hero charCount={charCount} minutes={minutes} />

        {/* ───── 序 ───── */}
        <section id="ch-0" className="relative">
          <ChapterHeader meta={CHAPTERS[0]} />
          <Maxim text={SECTIONS[0][0]} />
          <Prose className="mt-6">
            <Para text={SECTIONS[0][1]} marks={MARKS[0][1]} onTerm={onTerm} />
          </Prose>
          <NegationsGraphic />
        </section>

        {/* ───── 壹 ───── */}
        <section id="ch-1" className="relative">
          <ChapterHeader meta={CHAPTERS[1]} />
          <Plate
            src={imgPrimordial}
            ratio="3 / 2"
            wide
            alt="星空下，一个原始人站在岩石上高举火炬，俯瞰未被驯服的荒野（铜版画风格插图）"
            label="Plate I"
            caption="火炬与荒野——自由的边界即能力的边界"
          />
          <Prose className="mt-14 sm:mt-20">
            {P(1, 0, true)}
            {P(1, 1)}
          </Prose>
          <VennGraphic />
          <Prose>
            {P(1, 2)}
            {P(1, 3)}
            {P(1, 4)}
          </Prose>
          <Plate
            src={imgRunner}
            ratio="3 / 2"
            className="mt-16 sm:mt-24"
            alt="起跑瞬间的赛跑者，跑道延伸向远方（铜版画风格插图）"
            label="Plate II"
            caption="起跑的那一刻"
          />
          <RunnerGraphic />
        </section>

        {/* ───── 贰 ───── */}
        <section id="ch-2" className="relative">
          <ChapterHeader meta={CHAPTERS[2]} />
          <Plate
            src={imgCage}
            ratio="2 / 3"
            className="!max-w-[460px]"
            alt="一个人蜷坐在鸟笼中，笼栏由密密麻麻的条文构成，顶端悬挂天平，门上挂着挂锁（铜版画风格插图）"
            label="Plate III"
            caption="以条文为栏"
          />
          <Prose className="mt-14 sm:mt-20">
            {P(2, 0, true)}
            {P(2, 1)}
          </Prose>
          <GateGraphic />
          <Prose>{P(2, 2)}</Prose>

          <div className="mx-auto mt-[1.35em] grid max-w-[1120px] items-center gap-10 px-0 md:grid-cols-[minmax(0,1fr)_minmax(0,360px)] md:px-8">
            <div className="prose-cn mx-auto max-w-[42em] px-5 sm:px-8 md:px-0">{P(2, 3)}</div>
            <Plate
              src={imgKnife}
              ratio="1 / 1"
              className="w-full !max-w-[420px] md:!px-0"
              alt="一把普通菜刀被锁在缠着锁链的玻璃柜中，一只托着硬币的手够不到它（铜版画风格插图）"
              label="Plate IV"
              caption="一把买不到的菜刀"
            />
          </div>

          <Prose className="mt-[1.35em]">{P(2, 4)}</Prose>
          <StrataGraphic />
        </section>

        {/* ───── 叁 ───── */}
        <section id="ch-3" className="relative">
          <ChapterHeader meta={CHAPTERS[3]} />
          <Plate
            src={imgChains}
            ratio="2 / 1"
            wide
            alt="一条由卷轴、法典、石板、投票箱与契约组成的巨大锁链，从洞穴一路延伸到古典城市，众人拖拽着它（铜版画风格插图）"
            label="Plate V"
            caption="从洞穴到城邦的锁链"
          />
          <Prose className="mt-14 sm:mt-20">{P(3, 0, true)}</Prose>
          <CurveGraphic />
          <Prose>{P(3, 1)}</Prose>
          <ChainsGraphic />
          <Prose>{P(3, 2)}</Prose>
        </section>

        {/* ───── 肆 ───── */}
        <section id="ch-4" className="relative">
          <ChapterHeader meta={CHAPTERS[4]} />
          <Prose>{P(4, 0)}</Prose>
          <ForkGraphic />
          <Prose>{P(4, 1)}</Prose>
          <CollapseGraphic />
          <Prose>
            {P(4, 2)}
            {P(4, 3)}
          </Prose>
          <ScaleGraphic onTerm={onTerm} />
        </section>

        {/* ───── 伍 ───── */}
        <section id="ch-5" className="relative">
          <ChapterHeader meta={CHAPTERS[5]} />
          <Maxim text={SECTIONS[5][0]} size="xl" />
          <Prose className="mt-8">
            {P(5, 1)}
            {P(5, 2)}
          </Prose>
          <RestoreGraphic />
          <Prose>{P(5, 3)}</Prose>
        </section>

        {/* ───── 终 ───── */}
        <section id="finale" className="relative pb-10 pt-24 sm:pt-32">
          <CageBreak src={imgDawn} />
          <Reveal className="mx-auto mt-20 flex max-w-[900px] flex-col items-center px-5 text-center sm:mt-28">
            <p
              className="font-brush leading-[1.2] text-ink"
              style={{ fontSize: "clamp(2.2rem, 8vw, 5.6rem)", textShadow: "var(--glow)" }}
            >
              <span className="text-accent">自由</span>不绝对
              <br />
              即绝对不<span className="text-accent">自由</span>
            </p>
            <div className="mt-10 flex items-center gap-4">
              <span className="h-px w-12 bg-[var(--line-strong)]" />
              <span className="seal grid h-14 w-14 place-items-center text-[22px] leading-[1.05]" style={{ transform: "rotate(-4deg)" }}>
                适之
              </span>
              <span className="h-px w-12 bg-[var(--line-strong)]" />
            </div>
            <p className="mt-6 font-serif text-sm tracking-[0.6em] text-mute">全文完</p>
          </Reveal>
        </section>

        {/* ───── 编注 ───── */}
        <section id="notes" className="relative mx-auto max-w-[1100px] px-4 pb-16 pt-24 sm:px-8">
          <div className="mb-8 text-center">
            <p className="font-mono text-[10px] uppercase tracking-[0.36em] text-accent">Editor's Notes · 非原文</p>
            <h2 className="mt-3 font-serif text-2xl font-bold tracking-[0.15em] text-ink sm:text-3xl">编注</h2>
            <p className="mx-auto mt-3 max-w-[560px] t-xs leading-relaxed text-mute">
              以下注释由本页编者为阅读便利而加，仅提供背景，不代表原作者观点；原文正文逐字保留，未作任何删改。
            </p>
          </div>
          <ol className="grid gap-4 md:grid-cols-2">
            {NOTES.map((n, i) => (
              <Reveal as="div" key={n.id} delay={(i % 2) * 120} className="panel ruled p-5 sm:p-6">
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-xs text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="font-serif t-lg font-bold text-ink">{n.term}</h3>
                  <span className="truncate font-latin text-[15px] italic text-mute">{n.en}</span>
                </div>
                <div className="mt-3 space-y-2 t-sm leading-[1.9] text-ink2">
                  {n.body.map((b, j) => (
                    <p key={j}>{b}</p>
                  ))}
                </div>
              </Reveal>
            ))}
          </ol>
        </section>

        <footer className="relative border-t border-line px-5 py-12 text-center">
          <p className="font-serif text-sm tracking-[0.2em] text-ink2">
            {TITLE} <span className="text-mute">{AUTHOR}</span>
          </p>
          <p className="mx-auto mt-4 max-w-[640px] text-xs leading-relaxed text-mute">
            正文为原文全文，逐字呈现。章节标题、图解与编注为页面呈现所加。插图为 AI 生成的铜版画风格图像。字体：Noto Serif SC、Ma Shan Zheng、Cormorant
            Garamond、IBM Plex Mono（均为 SIL Open Font License）。
          </p>
          <a
            href="#top"
            className="mt-8 inline-flex items-center gap-2 rounded-full border border-line px-5 py-2.5 font-serif text-sm tracking-widest text-ink2 transition hover:border-[var(--accent)] hover:text-accent"
          >
            <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
              <path d="M12 19V5M6 11l6-6 6 6" />
            </svg>
            回到篇首
          </a>
        </footer>
      </main>

      <TocSheet open={toc} onClose={closeToc} active={active} />
      <NoteSheet id={note} onClose={closeNote} />
    </div>
  );
}
