import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CONCEPT_INDEX,
  ESSAY_HEADER,
  MOVEMENTS,
  MovementId,
  PARAGRAPHS,
} from './data/essayData';
import {
  CivilizationSlopeDiagram,
  CritiqueFractureDiagram,
  DualDisciplineDiagram,
  LexicalClarificationPlate,
  OriginBoundaryDiagram,
} from './components/Diagrams';
import { TopNavAndDrawer } from './components/TopNavAndDrawer';
import {
  ClassicalAnnotatedRow,
  MarginalNoteCard,
  VerbatimInlineText,
} from './components/VerbatimParagraph';

export function App() {
  const [studyMode, setStudyMode] = useState<boolean>(true);
  const [fontSizeScale, setFontSizeScale] = useState<'sm' | 'md' | 'lg'>('md');
  const [drawerOpen, setDrawerOpen] = useState<boolean>(false);
  const [activeMovement, setActiveMovement] = useState<MovementId>('prologue');
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [returnTarget, setReturnTarget] = useState<{ id: string; label: string } | null>(null);

  const paragraphMap = useMemo(() => {
    const map = new Map<string, (typeof PARAGRAPHS)[number]>();
    PARAGRAPHS.forEach((p) => map.set(p.id, p));
    return map;
  }, []);

  const bodySizeClass =
    fontSizeScale === 'sm'
      ? 'text-[16.5px] sm:text-[17px] leading-[1.95]'
      : fontSizeScale === 'lg'
      ? 'text-[19px] sm:text-[20.5px] leading-[2.05]'
      : 'text-[17.5px] sm:text-[18.5px] leading-[2.0]';

  // Track scroll progress & active movement
  useEffect(() => {
    const handleScroll = () => {
      const docEl = document.documentElement;
      const totalScrollable = docEl.scrollHeight - window.innerHeight;
      const ratio = totalScrollable > 0 ? window.scrollY / totalScrollable : 0;
      setScrollProgress(ratio);

      const threshold = window.innerHeight * 0.36;
      let current: MovementId = 'prologue';
      for (const m of MOVEMENTS) {
        const el = document.getElementById(`movement-${m.id}`);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top <= threshold) {
            current = m.id;
          }
        }
      }
      setActiveMovement(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const jumpToParagraph = useCallback(
    (targetId: string, fromId?: string, fromLabel?: string) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      if (fromId && fromLabel) {
        setReturnTarget({ id: fromId, label: fromLabel });
      }
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(targetId);
      window.setTimeout(() => {
        setHighlightedId((prev) => (prev === targetId ? null : prev));
      }, 2800);
    },
    []
  );

  const handleReturnJump = useCallback(() => {
    if (!returnTarget) return;
    const target = returnTarget;
    setReturnTarget(null);
    const el = document.getElementById(target.id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(target.id);
      window.setTimeout(() => {
        setHighlightedId((prev) => (prev === target.id ? null : prev));
      }, 2200);
    }
  }, [returnTarget]);

  const scrollToMovement = useCallback((id: MovementId) => {
    const el = document.getElementById(`movement-${id}`);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  // Group paragraphs cleanly
  const p01 = paragraphMap.get('sec-01')!;
  const p02 = paragraphMap.get('sec-02')!;
  const originParagraphs = PARAGRAPHS.filter((p) => p.movementId === 'origin');
  const p08 = paragraphMap.get('sec-08')!;
  const p09 = paragraphMap.get('sec-09')!;
  const p10 = paragraphMap.get('sec-10')!;
  const p11 = paragraphMap.get('sec-11')!;
  const p12 = paragraphMap.get('sec-12')!;
  const p13 = paragraphMap.get('sec-13')!;
  const p14 = paragraphMap.get('sec-14')!;
  const p15 = paragraphMap.get('sec-15')!;
  const p16 = paragraphMap.get('sec-16')!;
  const p17 = paragraphMap.get('sec-17')!;
  const p18 = paragraphMap.get('sec-18')!;
  const p19 = paragraphMap.get('sec-19')!;
  const p20 = paragraphMap.get('sec-20')!;
  const p21 = paragraphMap.get('sec-21')!;
  const p22 = paragraphMap.get('sec-22')!;
  const p23 = paragraphMap.get('sec-23')!;

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#F2EFE9] text-[#181715] selection:bg-[#B84A27]/20 selection:text-[#181715]">
      <TopNavAndDrawer
        activeMovement={activeMovement}
        scrollProgress={scrollProgress}
        studyMode={studyMode}
        onToggleStudyMode={() => setStudyMode((v) => !v)}
        fontSizeScale={fontSizeScale}
        onChangeFontSize={setFontSizeScale}
        drawerOpen={drawerOpen}
        onToggleDrawer={() => setDrawerOpen((v) => !v)}
        onSelectMovement={scrollToMovement}
        onJumpToParagraph={(id) => jumpToParagraph(id)}
        returnTarget={returnTarget}
        onReturnJump={handleReturnJump}
      />

      <main>
        {/* =====================================================================
            MOVEMENT 00 · PROLOGUE & FRONTISPIECE (Obsidian Basalt Surface)
           ===================================================================== */}
        <section
          id="movement-prologue"
          className="scroll-mt-16 bg-[#141413] text-[#EDE9E0] border-b border-[#2C2A26] relative"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-12 pb-14 sm:pb-20">
            {/* Editorial Rubric Strip */}
            <div className="flex flex-wrap items-center justify-between gap-2 pb-5 border-b border-[#292723] font-mono text-[11px] tracking-[0.12em] text-[#9C9588]">
              <div className="flex items-center gap-2.5">
                <span className="px-2 py-0.5 bg-[#D96B43]/15 border border-[#D96B43]/50 text-[#E6825C]">
                  {ESSAY_HEADER.collection}
                </span>
                <span>政治哲学与自由本体论专论</span>
              </div>
              <div className="flex items-center gap-4">
                <span>物理实然边界 × 后天抽象构念批判</span>
                <span className="hidden sm:inline text-[#6E685D]">全本逐字原典</span>
              </div>
            </div>

            {/* Hero Split Monument */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center pt-7 sm:pt-12">
              {/* Left: Title, Attribution & Orientation */}
              <div className="lg:col-span-6 space-y-5 sm:space-y-6">
                <div className="font-mono text-xs tracking-[0.22em] text-[#D96B43] uppercase">
                  00 · AXIOMATIC MANIFESTO
                </div>

                <h1
                  data-verbatim="title"
                  data-source-line={1}
                  className="font-serif-display text-[21.5px] min-[390px]:text-[23.5px] sm:text-[38px] xl:text-[42px] font-bold leading-[1.26] tracking-tight text-[#FAF7F0]"
                >
                  {ESSAY_HEADER.title}
                </h1>

                <div className="flex items-center gap-4 pt-0.5">
                  <span className="w-12 h-px bg-[#D96B43]" aria-hidden="true" />
                  <p
                    data-verbatim="author"
                    data-source-line={3}
                    className="font-serif-essay text-lg sm:text-xl tracking-[0.18em] text-[#D6CFC2]"
                  >
                    {ESSAY_HEADER.author}
                  </p>
                </div>

                {/* Structural Orientation Compass (Editorial Preview) */}
                {studyMode && (
                  <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-2.5 border-t border-[#292723] text-xs">
                    <div className="p-3 bg-[#1B1A18] border border-[#292723]">
                      <div className="font-mono text-[10px] text-[#D96B43] mb-1">01 · 本体尺度</div>
                      <div className="text-[#D6CFC2] leading-snug">自由边界等同于自身物理能力边界</div>
                    </div>
                    <div className="p-3 bg-[#1B1A18] border border-[#292723]">
                      <div className="font-mono text-[10px] text-[#7BA3B8] mb-1">02 · 现代规训</div>
                      <div className="text-[#D6CFC2] leading-snug">动机阉割与规则断路的双重抹杀</div>
                    </div>
                    <div className="p-3 bg-[#1B1A18] border border-[#292723]">
                      <div className="font-mono text-[10px] text-[#D96B43] mb-1">03 · 终极立场</div>
                      <div className="text-[#D6CFC2] leading-snug">不是“追求”赐予，而是“恢复”实然</div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right: Conceptual Sculpture Monolith Visual */}
              <div className="lg:col-span-6">
                <div className="relative border border-[#33302B] bg-[#0F0F0E] p-2 sm:p-3">
                  <img
                    src="./images/stratum-monolith.jpg"
                    alt="深色玄武岩原石冲破精密冰冷的金属几何坐标网格，象征物理实然与后天抽象构念的对峙"
                    width={1586}
                    height={992}
                    className="w-full h-auto block object-cover aspect-[16/10]"
                  />
                  {/* Architectural Corner Hairlines */}
                  <span className="absolute top-0 left-0 w-3 h-3 border-t-2 border-l-2 border-[#D96B43]" />
                  <span className="absolute top-0 right-0 w-3 h-3 border-t-2 border-r-2 border-[#D96B43]" />
                  <span className="absolute bottom-0 left-0 w-3 h-3 border-b-2 border-l-2 border-[#D96B43]" />
                  <span className="absolute bottom-0 right-0 w-3 h-3 border-b-2 border-r-2 border-[#D96B43]" />
                </div>
              </div>
            </div>

            {/* Opening Axiom & Manifesto Lead (§01 & §02) Directly Visible Below Hero */}
            <div className="mt-10 sm:mt-16 pt-8 sm:pt-10 border-t border-[#2E2B26] grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* §01 Epigraph */}
              <div
                id={p01.id}
                className={`lg:col-span-5 scroll-mt-28 p-4 sm:p-6 border-l-4 border-[#D96B43] bg-[#1B1A18] transition-all duration-700 ${
                  highlightedId === p01.id ? 'ring-2 ring-[#D96B43]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9C9588] mb-3">
                  <span>{p01.sectionNum} · 开篇总纲母命题</span>
                  {studyMode && p01.marginalNote?.crossRef && (
                    <button
                      type="button"
                      onClick={() =>
                        jumpToParagraph(
                          p01.marginalNote!.crossRef!.targetId,
                          p01.id,
                          p01.sectionNum
                        )
                      }
                      className="text-[#E6825C] hover:underline cursor-pointer"
                    >
                      ⇄ 直达 {p01.marginalNote.crossRef.targetLabel}
                    </button>
                  )}
                </div>
                <p
                  data-verbatim="paragraph"
                  data-verbatim-id={p01.id}
                  data-source-line={p01.sourceLine}
                  className="font-serif-display text-[18.5px] sm:text-[25px] font-bold leading-snug text-[#FAF7F0]"
                >
                  {p01.text}
                </p>
              </div>

              {/* §02 Manifesto Lead */}
              <div
                id={p02.id}
                className={`lg:col-span-7 scroll-mt-28 space-y-4 transition-all duration-700 ${
                  highlightedId === p02.id ? 'bg-[#D96B43]/15 ring-1 ring-[#D96B43] p-4 -m-4' : ''
                }`}
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                  <span
                    aria-hidden="true"
                    className="font-mono text-[11px] text-[#857F74] shrink-0 select-none"
                  >
                    {p02.sectionNum}
                  </span>
                  <p
                    data-verbatim="paragraph"
                    data-verbatim-id={p02.id}
                    data-source-line={p02.sourceLine}
                    className={`font-serif-essay text-[#EAE5DC] ${
                      fontSizeScale === 'lg'
                        ? 'text-xl sm:text-[21px] leading-[2.0]'
                        : 'text-[17.5px] sm:text-[19.5px] leading-[1.98]'
                    }`}
                  >
                    <VerbatimInlineText
                      text={p02.text}
                      keyPhrases={p02.keyPhrases}
                      enableHighlight={studyMode}
                      darkSurface
                    />
                  </p>
                </div>

                {studyMode && p02.marginalNote && (
                  <div className="pl-0 sm:pl-9">
                    <MarginalNoteCard
                      note={p02.marginalNote}
                      sectionNum={p02.sectionNum}
                      darkSurface
                      onJump={jumpToParagraph}
                      fromId={p02.id}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            MOVEMENT I · ORIGIN / STATE OF NATURE (Limestone Classical 3-Column)
           ===================================================================== */}
        <section
          id="movement-origin"
          className="scroll-mt-16 bg-[#F2EFE9] text-[#181715] border-b border-[#D8D2C5]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Sticky Architectural Plumb Rail */}
              <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-4 pb-4 lg:pb-0 border-b lg:border-b-0 border-[#D8D2C5]">
                <div className="flex items-center gap-2.5">
                  <span className="font-serif-display text-3xl font-bold text-[#B84A27]">I</span>
                  <span className="font-mono text-xs tracking-[0.18em] text-[#6E6A63]">
                    PHYSIS · 本源考掘
                  </span>
                </div>
                <h2 className="font-serif-display text-xl sm:text-2xl font-bold leading-snug text-[#181715]">
                  {MOVEMENTS[1].editorialTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[#57534E]">
                  {MOVEMENTS[1].editorialSubtitle}
                </p>
                <div className="pt-2 hidden lg:block">
                  <div className="p-3.5 bg-[#E9E4DA] border-l-2 border-[#B84A27] font-mono text-xs text-[#292524] space-y-1">
                    <div className="text-[10px] text-[#6E6A63] uppercase">Ontological Identity</div>
                    <div className="font-semibold">自由边界 ≡ 物理能力边界</div>
                    <div className="text-[11px] text-[#57534E]">§03 – §07 · 原始自然状态</div>
                  </div>
                </div>
              </div>

              {/* Center + Right Classical Scholarly Columns */}
              <div className="lg:col-span-9 space-y-8">
                {originParagraphs.map((para) => (
                  <ClassicalAnnotatedRow
                    key={para.id}
                    paragraph={para}
                    studyMode={studyMode}
                    fontSizeScale={fontSizeScale}
                    isHighlighted={highlightedId === para.id}
                    onJump={jumpToParagraph}
                  />
                ))}

                {studyMode && (
                  <OriginBoundaryDiagram
                    onJumpToParagraph={(id) => jumpToParagraph(id)}
                  />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            MOVEMENT II · POST-FREEDOM ERA (Prussian Slate Coordinate Grid + Stepped Gates)
           ===================================================================== */}
        <section
          id="movement-post-freedom"
          className="scroll-mt-16 bg-[#EAEFF2] text-[#181715] border-b border-[#C5CFD6] bg-construct-grid"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-24 space-y-12">
            {/* Top Split: Section Header + §08 & §09 + Conceptual Sculpture Plate */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              <div className="lg:col-span-7 space-y-6">
                <div className="space-y-2 border-b border-[#C5CFD6] pb-5">
                  <div className="flex items-center gap-3">
                    <span className="font-serif-display text-3xl font-bold text-[#2E4A5B]">II</span>
                    <span className="font-mono text-xs tracking-[0.18em] text-[#2E4A5B] uppercase">
                      NOMOS · 现代规训解剖
                    </span>
                  </div>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#181715]">
                    {MOVEMENTS[2].editorialTitle}
                  </h2>
                </div>

                {/* §08 */}
                <div
                  id={p08.id}
                  className={`scroll-mt-28 space-y-3 transition-all duration-700 ${
                    highlightedId === p08.id
                      ? 'bg-[#2E4A5B]/10 ring-1 ring-[#2E4A5B] p-4 -mx-4'
                      : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                    <span className="font-mono text-[11px] text-[#57646E] shrink-0 select-none">
                      {p08.sectionNum}
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p08.id}
                      data-source-line={p08.sourceLine}
                      className={`font-serif-essay ${bodySizeClass}`}
                    >
                      <VerbatimInlineText
                        text={p08.text}
                        keyPhrases={p08.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                  {studyMode && p08.marginalNote && (
                    <div className="pl-0 sm:pl-9">
                      <MarginalNoteCard
                        note={p08.marginalNote}
                        sectionNum={p08.sectionNum}
                        onJump={jumpToParagraph}
                        fromId={p08.id}
                      />
                    </div>
                  )}
                </div>

                {/* §09 Bridge Thesis */}
                <div
                  id={p09.id}
                  className={`scroll-mt-28 p-4 sm:p-5 bg-white/85 border-l-4 border-[#2E4A5B] transition-all duration-700 ${
                    highlightedId === p09.id ? 'ring-2 ring-[#2E4A5B]' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3">
                    <span className="font-mono text-[11px] text-[#2E4A5B] font-semibold shrink-0 select-none">
                      {p09.sectionNum}
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p09.id}
                      data-source-line={p09.sourceLine}
                      className={`font-serif-essay font-medium ${bodySizeClass}`}
                    >
                      <VerbatimInlineText
                        text={p09.text}
                        keyPhrases={p09.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                </div>
              </div>

              {/* Right Visual Plate: Grafted Steel Cage */}
              <div className="lg:col-span-5">
                <div className="border border-[#B0BEC7] bg-white p-2 sm:p-2.5 shadow-xs">
                  <img
                    src="./images/grafted-cage.jpg"
                    alt="粗重原铁石块被紧绷的冷蓝色几何钢索与刚性框架强行捆缚固定，象征后天抽象构念嫁接于物理世界"
                    width={1280}
                    height={720}
                    loading="lazy"
                    className="w-full h-auto block object-cover aspect-[16/9]"
                  />
                </div>
              </div>
            </div>

            {/* Stepped Dual-Gate Diptych: §10 (Motive Pre-check) & §11 (Capacity Severance) */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Gate I: §10 */}
              <div
                id={p10.id}
                className={`lg:col-span-6 scroll-mt-28 bg-[#F9FAFB] border-t-4 border-[#2E4A5B] border-x border-b border-x-[#C5CFD6] border-b-[#C5CFD6] p-4 sm:p-8 space-y-4 sm:space-y-5 transition-all duration-700 ${
                  highlightedId === p10.id ? 'ring-2 ring-[#B84A27]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8EE]">
                  <span className="font-mono text-xs font-semibold text-[#2E4A5B] tracking-wider">
                    {p10.sectionNum} · 维度一：动机产生的起点
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 bg-[#2E4A5B]/10 text-[#2E4A5B]">
                    内部心理预检
                  </span>
                </div>
                <p
                  data-verbatim="paragraph"
                  data-verbatim-id={p10.id}
                  data-source-line={p10.sourceLine}
                  className={`font-serif-essay ${bodySizeClass}`}
                >
                  <VerbatimInlineText
                    text={p10.text}
                    keyPhrases={p10.keyPhrases}
                    enableHighlight={studyMode}
                  />
                </p>
                {studyMode && p10.marginalNote && (
                  <MarginalNoteCard
                    note={p10.marginalNote}
                    sectionNum={p10.sectionNum}
                    onJump={jumpToParagraph}
                    fromId={p10.id}
                  />
                )}
              </div>

              {/* Gate II: §11 (Stepped downward on large screens to embody sequential interception) */}
              <div
                id={p11.id}
                className={`lg:col-span-6 lg:mt-10 scroll-mt-28 bg-[#F9FAFB] border-t-4 border-[#8E3519] border-x border-b border-x-[#C5CFD6] border-b-[#C5CFD6] p-4 sm:p-8 space-y-4 sm:space-y-5 transition-all duration-700 ${
                  highlightedId === p11.id ? 'ring-2 ring-[#B84A27]' : ''
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#E2E8EE]">
                  <span className="font-mono text-xs font-semibold text-[#8E3519] tracking-wider">
                    {p11.sectionNum} · 维度二：能力施展的环节
                  </span>
                  <span className="font-mono text-[11px] px-2 py-0.5 bg-[#B84A27]/10 text-[#8E3519]">
                    外部规则断路
                  </span>
                </div>
                <p
                  data-verbatim="paragraph"
                  data-verbatim-id={p11.id}
                  data-source-line={p11.sourceLine}
                  className={`font-serif-essay ${bodySizeClass}`}
                >
                  <VerbatimInlineText
                    text={p11.text}
                    keyPhrases={p11.keyPhrases}
                    enableHighlight={studyMode}
                  />
                </p>
                {studyMode && p11.marginalNote && (
                  <MarginalNoteCard
                    note={p11.marginalNote}
                    sectionNum={p11.sectionNum}
                    onJump={jumpToParagraph}
                    fromId={p11.id}
                  />
                )}
              </div>
            </div>

            {/* Ontological Indictment Chamber (§12) */}
            <div
              id={p12.id}
              className={`scroll-mt-28 bg-[#1A2126] text-[#EDF1F4] p-4 sm:p-10 border-l-4 border-[#D96B43] grid grid-cols-1 xl:grid-cols-12 gap-6 items-start transition-all duration-700 ${
                highlightedId === p12.id ? 'ring-2 ring-[#D96B43]' : ''
              }`}
            >
              <div className="xl:col-span-8 space-y-3">
                <div className="font-mono text-xs text-[#8FB4C9] tracking-wider">
                  {p12.sectionNum} · 本体论总批判：抽象构念的物理执行体嫁接与理性侵蚀
                </div>
                <p
                  data-verbatim="paragraph"
                  data-verbatim-id={p12.id}
                  data-source-line={p12.sourceLine}
                  className={`font-serif-essay text-[#F2EFE9] ${bodySizeClass}`}
                >
                  <VerbatimInlineText
                    text={p12.text}
                    keyPhrases={p12.keyPhrases}
                    enableHighlight={studyMode}
                    darkSurface
                  />
                </p>
              </div>
              <div className="xl:col-span-4">
                {studyMode && p12.marginalNote && (
                  <MarginalNoteCard
                    note={p12.marginalNote}
                    sectionNum={p12.sectionNum}
                    darkSurface
                    onJump={jumpToParagraph}
                    fromId={p12.id}
                  />
                )}
              </div>
            </div>

            {studyMode && (
              <DualDisciplineDiagram onJumpToParagraph={(id) => jumpToParagraph(id)} />
            )}
          </div>
        </section>

        {/* =====================================================================
            MOVEMENT III · CIVILIZATIONAL ENTROPY (Warm Parchment Counterpoint)
           ===================================================================== */}
        <section
          id="movement-history"
          className="scroll-mt-16 bg-[#E8E2D5] text-[#181715] border-b border-[#CFC7B6]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-24">
            {/* Section Top Bar */}
            <div className="flex flex-wrap items-baseline justify-between gap-4 pb-6 mb-10 border-b border-[#C7BFAEE6]">
              <div className="flex items-baseline gap-3">
                <span className="font-serif-display text-3xl font-bold text-[#B84A27]">III</span>
                <h2 className="font-serif-display text-2xl sm:text-3xl font-bold">
                  {MOVEMENTS[3].editorialTitle}
                </h2>
              </div>
              <span className="font-mono text-xs text-[#6E6A63]">
                ENTROPY · 宏观历史演化视角（§13 – §15）
              </span>
            </div>

            {/* Asymmetric Historical Counterpoint: §13 Display Lead vs §14-§15 Analytical Progression */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Monumental Thesis (§13) */}
              <div
                id={p13.id}
                className={`lg:col-span-5 scroll-mt-28 p-5 sm:p-8 bg-[#F7F4EC] border-t-4 border-[#181715] space-y-4 transition-all duration-700 ${
                  highlightedId === p13.id ? 'ring-2 ring-[#B84A27]' : ''
                }`}
              >
                <div className="font-mono text-xs text-[#B84A27] font-semibold">
                  {p13.sectionNum} · 文明史逆命题
                </div>
                <p
                  data-verbatim="paragraph"
                  data-verbatim-id={p13.id}
                  data-source-line={p13.sourceLine}
                  className="font-serif-display text-xl sm:text-[22px] leading-[1.85] font-semibold text-[#181715]"
                >
                  <VerbatimInlineText
                    text={p13.text}
                    keyPhrases={p13.keyPhrases}
                    enableHighlight={studyMode}
                  />
                </p>
                {studyMode && p13.marginalNote && (
                  <div className="pt-2">
                    <MarginalNoteCard
                      note={p13.marginalNote}
                      sectionNum={p13.sectionNum}
                      onJump={jumpToParagraph}
                      fromId={p13.id}
                    />
                  </div>
                )}
              </div>

              {/* Right Analytical Progression (§14 & §15) */}
              <div className="lg:col-span-7 space-y-8">
                <div
                  id={p14.id}
                  className={`scroll-mt-28 space-y-3 transition-all duration-700 ${
                    highlightedId === p14.id
                      ? 'bg-[#B84A27]/10 ring-1 ring-[#B84A27] p-4 -mx-4'
                      : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                    <span className="font-mono text-[11px] text-[#6E6A63] shrink-0 select-none">
                      {p14.sectionNum}
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p14.id}
                      data-source-line={p14.sourceLine}
                      className={`font-serif-essay ${bodySizeClass}`}
                    >
                      <VerbatimInlineText
                        text={p14.text}
                        keyPhrases={p14.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                  {studyMode && p14.marginalNote && (
                    <div className="pl-0 sm:pl-9">
                      <MarginalNoteCard
                        note={p14.marginalNote}
                        sectionNum={p14.sectionNum}
                        onJump={jumpToParagraph}
                        fromId={p14.id}
                      />
                    </div>
                  )}
                </div>

                <div
                  id={p15.id}
                  className={`scroll-mt-28 p-4 sm:p-6 bg-[#EFECE4] border-l-4 border-[#B84A27] transition-all duration-700 ${
                    highlightedId === p15.id ? 'ring-2 ring-[#B84A27]' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
                    <span className="font-mono text-[11px] text-[#B84A27] font-semibold shrink-0 select-none">
                      {p15.sectionNum}
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p15.id}
                      data-source-line={p15.sourceLine}
                      className={`font-serif-essay font-medium ${bodySizeClass}`}
                    >
                      <VerbatimInlineText
                        text={p15.text}
                        keyPhrases={p15.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {studyMode && <CivilizationSlopeDiagram />}
          </div>
        </section>

        {/* =====================================================================
            MOVEMENT IV · THEORETICAL FRACTURE & CRITIQUE (Forensic Ivory Dialectics)
           ===================================================================== */}
        <section
          id="movement-critique"
          className="scroll-mt-16 bg-[#F7F5F0] text-[#181715] border-b border-[#D8D2C5]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-24">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Sticky Architectural Plumb Rail */}
              <div className="lg:col-span-3 lg:sticky lg:top-24 space-y-4 pb-4 lg:pb-0 border-b lg:border-b-0 border-[#D8D2C5]">
                <div className="flex items-center gap-2.5">
                  <span className="font-serif-display text-3xl font-bold text-[#B84A27]">IV</span>
                  <span className="font-mono text-xs tracking-[0.18em] text-[#6E6A63]">
                    FRACTURE · 批判
                  </span>
                </div>
                <h2 className="font-serif-display text-xl sm:text-2xl font-bold leading-snug">
                  {MOVEMENTS[4].editorialTitle}
                </h2>
                <p className="text-xs leading-relaxed text-[#57534E]">
                  {MOVEMENTS[4].editorialSubtitle}
                </p>
                <div className="pt-2 hidden lg:block">
                  <div className="p-3.5 bg-[#ECE8DE] border-l-2 border-[#181715] font-mono text-xs text-[#292524] space-y-1">
                    <div className="text-[10px] text-[#6E6A63] uppercase">Critical Target</div>
                    <div className="font-semibold">物理接触的一致界定</div>
                    <div className="text-[11px] text-[#57534E]">奥派 / 安资“互不侵犯”断裂</div>
                  </div>
                </div>
              </div>

              {/* Right Forensic Dialectics Column */}
              <div className="lg:col-span-9 space-y-9">
                <div className="space-y-8">
                  <ClassicalAnnotatedRow
                    paragraph={p16}
                    studyMode={studyMode}
                    fontSizeScale={fontSizeScale}
                    isHighlighted={highlightedId === p16.id}
                    onJump={jumpToParagraph}
                  />
                  <ClassicalAnnotatedRow
                    paragraph={p17}
                    studyMode={studyMode}
                    fontSizeScale={fontSizeScale}
                    isHighlighted={highlightedId === p17.id}
                    onJump={jumpToParagraph}
                  />
                </div>

                {/* Central Theoretical Fulcrum (§18) */}
                <div
                  id={p18.id}
                  className={`scroll-mt-28 py-6 px-4 sm:px-6 border-y-2 border-[#181715] bg-[#EFECE4] transition-all duration-700 ${
                    highlightedId === p18.id ? 'ring-2 ring-[#B84A27]' : ''
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-5">
                    <span className="font-mono text-xs px-2.5 py-1 bg-[#181715] text-[#F7F5F0] shrink-0 self-start">
                      {p18.sectionNum} · 底层理论铁律
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p18.id}
                      data-source-line={p18.sourceLine}
                      className="font-serif-display text-lg sm:text-xl font-bold leading-relaxed text-[#181715]"
                    >
                      <VerbatimInlineText
                        text={p18.text}
                        keyPhrases={p18.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                </div>

                {/* Focal Camp Critique Dossier (§19: Austrian School & Anarcho-Capitalism) */}
                <div
                  id={p19.id}
                  className={`scroll-mt-28 border border-[#C8C2B4] border-l-4 border-l-[#B84A27] bg-white p-4 sm:p-8 grid grid-cols-1 xl:grid-cols-12 gap-6 items-start transition-all duration-700 ${
                    highlightedId === p19.id ? 'ring-2 ring-[#B84A27]' : ''
                  }`}
                >
                  <div className="xl:col-span-8 space-y-3">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-xs text-[#B84A27]">
                      <span>{p19.sectionNum} · 锋芒所向</span>
                      <span className="text-[#8C8578]">|</span>
                      <span className="text-[#2E4A5B]">
                        奥地利经济学派 × 安那其资本主义 × “互不侵犯原则”检视
                      </span>
                    </div>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p19.id}
                      data-source-line={p19.sourceLine}
                      className={`font-serif-essay ${bodySizeClass}`}
                    >
                      <VerbatimInlineText
                        text={p19.text}
                        keyPhrases={p19.keyPhrases}
                        enableHighlight={studyMode}
                      />
                    </p>
                  </div>
                  <div className="xl:col-span-4">
                    {studyMode && p19.marginalNote && (
                      <MarginalNoteCard
                        note={p19.marginalNote}
                        sectionNum={p19.sectionNum}
                        onJump={jumpToParagraph}
                        fromId={p19.id}
                      />
                    )}
                  </div>
                </div>

                {studyMode && (
                  <CritiqueFractureDiagram onJumpToParagraph={(id) => jumpToParagraph(id)} />
                )}
              </div>
            </div>
          </div>
        </section>

        {/* =====================================================================
            MOVEMENT V · RESTORATION & RESOLVE (Return to Obsidian Basalt Fissure)
           ===================================================================== */}
        <section
          id="movement-restoration"
          className="scroll-mt-16 bg-[#141413] text-[#EDE9E0]"
        >
          <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-24 space-y-12 sm:space-y-16">
            {/* Wide Architectural Fissure Plate */}
            <div className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-4 border-b border-[#2C2A26] pb-5">
                <div className="flex items-baseline gap-3">
                  <span className="font-serif-display text-3xl font-bold text-[#D96B43]">V</span>
                  <h2 className="font-serif-display text-2xl sm:text-3xl font-bold text-[#FAF7F0]">
                    {MOVEMENTS[5].editorialTitle}
                  </h2>
                </div>
                <span className="font-mono text-xs text-[#9C9588]">
                  ANAMNESIS · 终章决断与复归（§20 – §23）
                </span>
              </div>

              <div className="border border-[#33302B] bg-[#0D0D0C] p-2 sm:p-3">
                <img
                  src="./images/fissure-restoration.jpg"
                  alt="压抑严整的铁灰色几何高墙夹缝底部，原始玄武岩断层向上撕裂地面，金赭色自然天光穿透裂缝"
                  width={1440}
                  height={617}
                  loading="lazy"
                  className="w-full h-auto block object-cover aspect-[21/9]"
                />
              </div>
            </div>

            {/* 12-Col Architectural Grid for Widescreen Balance */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Left Sticky Ring-Closure Plumb Rail */}
              <div className="hidden lg:block lg:col-span-3 lg:sticky lg:top-24 space-y-4">
                <div className="p-4 border border-[#2C2A26] bg-[#1A1917] space-y-2">
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#D96B43] uppercase">
                    Ring Composition · 首尾闭环
                  </div>
                  <div className="text-sm font-semibold text-[#FAF7F0]">
                    从“源头实然”回到“撕裂樊笼”
                  </div>
                  <p className="text-xs text-[#9C9588] leading-relaxed">
                    拒绝承认奴役先在性的“追求”，以最原始物理逻辑一步步恢复本就属于个体的绝对自由。
                  </p>
                </div>
              </div>

              {/* Main Restoration Chambers */}
              <div className="lg:col-span-9 space-y-10">
                <div
                  id={p20.id}
                  className={`scroll-mt-28 p-4 sm:p-8 border border-[#3A352F] border-l-4 border-l-[#D96B43] bg-[#1B1A18] flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all duration-700 ${
                    highlightedId === p20.id ? 'ring-2 ring-[#D96B43]' : ''
                  }`}
                >
                  <div>
                    <span className="font-mono text-xs text-[#9C9588] block mb-2">
                      {p20.sectionNum} · 母命题首尾回环重申
                    </span>
                    <p
                      data-verbatim="paragraph"
                      data-verbatim-id={p20.id}
                      data-source-line={p20.sourceLine}
                      className="font-serif-display text-[18.5px] sm:text-3xl font-bold text-[#FAF7F0]"
                    >
                      {p20.text}
                    </p>
                  </div>
                  {studyMode && p20.marginalNote?.crossRef && (
                    <button
                      type="button"
                      onClick={() =>
                        jumpToParagraph(
                          p20.marginalNote!.crossRef!.targetId,
                          p20.id,
                          p20.sectionNum
                        )
                      }
                      className="shrink-0 self-start sm:self-center px-3 py-1.5 border border-[#D96B43]/60 text-xs font-mono text-[#E6825C] hover:bg-[#D96B43]/15 cursor-pointer"
                    >
                      ↖ {p20.marginalNote.crossRef.targetLabel}
                    </button>
                  )}
                </div>

                {/* §21 */}
                <div
                  id={p21.id}
                  className={`scroll-mt-28 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4 max-w-[68ch] transition-all duration-700 ${
                    highlightedId === p21.id
                      ? 'bg-[#D96B43]/15 ring-1 ring-[#D96B43] p-4 -mx-4'
                      : ''
                  }`}
                >
                  <span className="font-mono text-[11px] text-[#857F74] shrink-0 select-none">
                    {p21.sectionNum}
                  </span>
                  <p
                    data-verbatim="paragraph"
                    data-verbatim-id={p21.id}
                    data-source-line={p21.sourceLine}
                    className={`font-serif-essay text-[#EAE5DC] ${bodySizeClass}`}
                  >
                    <VerbatimInlineText
                      text={p21.text}
                      keyPhrases={p21.keyPhrases}
                      enableHighlight={studyMode}
                      darkSurface
                    />
                  </p>
                </div>

                {/* §22 Lexical Clarification */}
                <ClassicalAnnotatedRow
                  paragraph={p22}
                  studyMode={studyMode}
                  fontSizeScale={fontSizeScale}
                  isHighlighted={highlightedId === p22.id}
                  darkSurface
                  onJump={jumpToParagraph}
                />

                {studyMode && <LexicalClarificationPlate />}

                {/* §23 Final Existential Resolve */}
                <div
                  id={p23.id}
                  className={`scroll-mt-28 p-5 sm:p-10 border-2 border-[#D96B43]/70 bg-[#1B1917] space-y-4 transition-all duration-700 ${
                    highlightedId === p23.id ? 'ring-2 ring-[#FAF7F0]' : ''
                  }`}
                >
                  <div className="flex items-center justify-between font-mono text-xs text-[#D96B43]">
                    <span>{p23.sectionNum} · 终章结语与立场决断</span>
                    <span className="text-[#857F74]">全文收束</span>
                  </div>
                  <p
                    data-verbatim="paragraph"
                    data-verbatim-id={p23.id}
                    data-source-line={p23.sourceLine}
                    className={`font-serif-essay text-[#FAF7F0] max-w-[68ch] ${
                      fontSizeScale === 'lg'
                        ? 'text-xl sm:text-[21.5px] leading-[2.05]'
                        : 'text-[17.5px] sm:text-[19.5px] leading-[2.02]'
                    }`}
                  >
                    <VerbatimInlineText
                      text={p23.text}
                      keyPhrases={p23.keyPhrases}
                      enableHighlight={studyMode}
                      darkSurface
                    />
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* =====================================================================
          SCHOLARLY COLOPHON & CONCEPT CONCORDANCE FOOTER
         ===================================================================== */}
      <footer className="bg-[#0E0E0D] text-[#A8A195] border-t border-[#292723]">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-14 space-y-10">
          <div className="flex flex-wrap items-end justify-between gap-4 pb-5 border-b border-[#24221F]">
            <div>
              <div className="font-mono text-[11px] tracking-[0.2em] text-[#D96B43] uppercase">
                CONCORDANCE & COLOPHON · 核心概念索引与版本校勘记
              </div>
              <h3 className="font-serif-display text-xl text-[#EDE9E0] font-semibold mt-1">
                适之选集 · 《自由不绝对，即绝对不自由》全本概念定位矩阵
              </h3>
            </div>
            <button
              type="button"
              onClick={() => scrollToMovement('prologue')}
              className="font-mono text-xs px-3 py-1.5 border border-[#33302B] text-[#D6CFC2] hover:border-[#D96B43] cursor-pointer"
            >
              ↑ 返回卷首总纲
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {CONCEPT_INDEX.map((entry) => (
              <div
                key={entry.id}
                className="p-4 border border-[#24221F] bg-[#151412] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="text-sm font-semibold text-[#EDE9E0] mb-1">{entry.term}</div>
                  <p className="text-xs text-[#8F887B] leading-relaxed">{entry.definition}</p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-[#22201D]">
                  <span className="font-mono text-[10px] text-[#6E685D] mr-1">段落：</span>
                  {entry.paragraphIds.map((pid) => (
                    <button
                      key={pid}
                      type="button"
                      onClick={() => jumpToParagraph(pid)}
                      className="px-2 py-0.5 font-mono text-[11px] bg-[#1F1E1B] border border-[#33302B] text-[#E6825C] hover:border-[#D96B43] cursor-pointer"
                    >
                      {pid.replace('sec-', '§')}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#1F1E1B] flex flex-col sm:flex-row sm:items-center justify-between gap-2 font-mono text-xs text-[#6E685D]">
            <span>文本核验状态：原典标题、署名及 23 个自然段（共 3,580 字符）逐字完整呈现，零删改</span>
            <span>离线单文件自包含排印本 · 适之选集</span>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
