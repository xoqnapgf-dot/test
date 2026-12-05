import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MotionConfig, motion } from 'motion/react';
import { ArrowDown, ArrowDownToLine, ArrowRight, ArrowUp, ArrowUpRight, BookOpen, Check, ChevronDown, CircleHelp, FileText, Leaf, Menu, Pause, Play, X } from 'lucide-react';
import { heroImage } from './generated/assets';
import { chapters, completeResearchNote, settingRules, sources } from './data/research';
import { downloadText } from './lib/download';
import { BrandMark, Cite, Modal, ReadingContext, Reveal, SectionHeading } from './components/Shared';
import MemoryExplorer from './components/MemoryExplorer';
import ScenarioLab from './components/ScenarioLab';
import SourceLibrary, { SourceDialog } from './components/SourceLibrary';
import WorldTimeline from './components/WorldTimeline';

function initialMotion() {
  try {
    const stored = localStorage.getItem('aftermind-motion');
    return !window.matchMedia('(prefers-reduced-motion: reduce)').matches && stored !== 'off';
  } catch { return !window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
}

export default function App() {
  const [motionEnabled, setMotionEnabled] = useState(initialMotion);
  const [activeChapter, setActiveChapter] = useState('answer');
  const [sourceId, setSourceId] = useState<number | null>(null);
  const [guideOpen, setGuideOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [downloaded, setDownloaded] = useState(false);
  const chapterNavRef = useRef<HTMLElement>(null);
  const openSource = useCallback((id: number) => setSourceId(id), []);
  const context = useMemo(() => ({ openSource, motionEnabled }), [openSource, motionEnabled]);
  const selectedSource = sources.find((source) => source.id === sourceId);

  useEffect(() => {
    const closeMenu = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', closeMenu);
    return () => window.removeEventListener('keydown', closeMenu);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle('still', !motionEnabled);
    try { localStorage.setItem('aftermind-motion', motionEnabled ? 'on' : 'off'); } catch { /* Reading works when browser storage is unavailable. */ }
  }, [motionEnabled]);

  useEffect(() => {
    if (window.innerWidth >= 700) return;
    const nav = chapterNavRef.current;
    const link = nav?.querySelector<HTMLElement>('a.active');
    if (!nav || !link) return;
    const bounds = link.getBoundingClientRect();
    if (bounds.left < 22 || bounds.right > nav.clientWidth - 22) {
      nav.scrollTo({ left: nav.scrollLeft + bounds.left - nav.clientWidth / 2 + bounds.width / 2, behavior: motionEnabled ? 'smooth' : 'auto' });
    }
  }, [activeChapter, motionEnabled]);

  useEffect(() => {
    const updateChapter = () => {
      const marker = window.innerWidth < 700 ? 180 : 215;
      let current = chapters[0].id;
      for (const chapter of chapters) {
        const element = document.getElementById(chapter.id);
        if (element && element.getBoundingClientRect().top <= marker) current = chapter.id;
      }
      setActiveChapter(current);
    };
    window.addEventListener('scroll', updateChapter, { passive: true });
    window.addEventListener('resize', updateChapter);
    updateChapter();
    return () => { window.removeEventListener('scroll', updateChapter); window.removeEventListener('resize', updateChapter); };
  }, []);

  const saveResearch = () => { downloadText('余识-研究与参考资料.txt', completeResearchNote()); setDownloaded(true); };

  return (
    <ReadingContext.Provider value={context}>
      <MotionConfig reducedMotion={motionEnabled ? 'user' : 'always'}>
        <a className="skip-link" href="#answer">跳到正文</a>
        <header className="site-header" id="top">
          <div className="header-inner">
            <a className="brand" href="#top" aria-label="余识，回到开头"><BrandMark /><span className="brand-name">余识<span>AFTERMIND</span></span></a>
            <span className="brand-descriptor">在科学与想象的边界</span>
            <nav className="desktop-nav" aria-label="主导航"><a href="#science">科学边界</a><a href="#memory">记忆与自我</a><a href="#experiment">设定推演</a><a href="#sources">参考资料</a></nav>
            <button className="guide-button" type="button" onClick={() => setGuideOpen(true)}><BookOpen size={15} /><span>阅读指南</span><ArrowUpRight size={14} /></button>
            <button className="mobile-menu-button icon-button" type="button" aria-label={menuOpen ? '关闭导航' : '打开导航'} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>{menuOpen ? <X size={22} /> : <Menu size={22} />}</button>
          </div>
          {menuOpen && <nav className="mobile-nav" aria-label="移动导航">{chapters.map((chapter, index) => <a key={chapter.id} href={`#${chapter.id}`} onClick={() => setMenuOpen(false)}><span>0{index + 1}</span>{chapter.title}<ArrowUpRight size={15} /></a>)}</nav>}
        </header>

        <main>
          <section className="hero" aria-labelledby="hero-title">
            <div className="hero-art"><img src={heroImage} alt="由细密神经纤维与树根般分支构成的大脑概念插画" fetchPriority="high" width="1672" height="940" /></div>
            <div className="hero-atmosphere" aria-hidden="true" />
            <div className="page-container hero-inner">
              <motion.div className="hero-copy" initial={motionEnabled ? { y: 22, opacity: 0 } : false} animate={{ y: 0, opacity: 1 }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}>
                <div className="hero-eyebrow"><span className="tiny-line" />关于复生、记忆与「我」的思想实验</div>
                <div className="hero-brand"><span>余识</span><span className="hero-brand-english">AFTER<br />CONSCIOUSNESS</span></div>
                <h1 id="hero-title">当大脑再次亮起，<br /><span>归来的还是你吗？</span></h1>
                <p className="hero-description">如果神经能够重启，记忆能够重现，<br className="desktop-break" />那个曾经说「我」的人，会一起回来吗？</p>
                <div className="hero-actions"><a className="primary-button" href="#experiment">进入思想实验<ArrowUpRight size={18} /></a><a className="hero-secondary" href="#answer"><span>先读核心结论</span><span className="arrow-circle"><ArrowDown size={15} /></span></a></div>
              </motion.div>
            </div>
          </section>

          <nav ref={chapterNavRef} className="chapter-nav" aria-label="章节导航"><div className="page-container chapter-inner">{chapters.map((chapter, index) => <a href={`#${chapter.id}`} className={activeChapter === chapter.id ? 'active' : ''} aria-current={activeChapter === chapter.id ? 'location' : undefined} key={chapter.id}><span>0{index + 1}</span>{chapter.title}{index === chapters.length - 1 && <ArrowUpRight size={13} />}</a>)}</div></nav>

          <section id="answer" className="page-container content-section answer-section">
            <SectionHeading number="01" english="THE SHORT ANSWER" title={<>一场复生，<br className="mobile-break" />三个不同的问题。</>} description="先把“会活动”“有记忆”和“是本人”分开。" />
            <div className="answer-grid">
              <Reveal className="answer-column"><span className="evidence-label"><span className="label-dot" />现实证据</span><h3>大脑能重新工作吗？</h3><p>部分细胞功能有实验先例；但输血、刺激和心脏启动，<strong>不足以让死者恢复为完整的认知个体。</strong><Cite id={1} /><Cite id={2} /></p><a href="#science" className="inline-link">看现实走到了哪里<ArrowUpRight size={15} /></a></Reveal>
              <Reveal className="answer-column" delay={0.08}><span className="evidence-label conditional"><span className="label-dot" />条件性推测</span><h3>旧记忆会再次出现吗？</h3><p>如果关键微结构与功能条件仍在，<strong>部分记忆可能被重新提取。</strong>但形状完整不等于信息完整，刺激也不能补回已毁的经历。<Cite id={3} /><Cite id={4} /></p><a href="#memory" className="inline-link">沿着记忆路径深入<ArrowUpRight size={15} /></a></Reveal>
              <Reveal className="answer-column" delay={0.16}><span className="evidence-label fictional"><span className="label-dot" />哲学与设定</span><h3>归来的还是原来的人吗？</h3><p>“原主体已死，醒来的是新人”<strong>可以是你的世界观公理，不能说成科学定论。</strong>记得过去与是同一个主体，并不等价。<Cite id={7} /></p><a href="#identity" className="inline-link">讨论那个说「我」的人<ArrowUpRight size={15} /></a></Reveal>
            </div>
            <div className="reading-notice"><CircleHelp size={17} /><p><strong>这不是一项已存在的复活技术。</strong> 下文把已知研究、条件性推测与超自然规则分别标明；思想实验不提供医疗建议或实际操作方案。</p></div>
          </section>

          <section id="science" className="science-section section-tint">
            <div className="page-container content-section">
              <SectionHeading number="02" english="WHERE SCIENCE STANDS" title={<>细胞再次活动，<br className="mobile-break" />不等于一个人再次醒来。</>} description="现实最接近你的想法的研究，恰好也标出了它的边界。" />
              <div className="science-layout">
                <div className="study-timeline">
                  <Reveal className="study-row"><div className="study-year">2019<span>01 / BrainEx</span></div><div><h3>让死后猪脑的部分细胞功能恢复</h3><p>在死亡后 4 小时开始，研究人员对离体猪脑灌流 6 小时，恢复了微循环、代谢和部分神经细胞功能。<Cite id={1} /></p><p className="study-limit">没有证明：完整脑功能、旧记忆、人格或意识恢复。</p><button type="button" className="inline-link" onClick={() => openSource(1)}>阅读证据与限制<ArrowUpRight size={15} /></button></div></Reveal>
                  <Reveal className="study-row"><div className="study-year">2022<span>02 / OrganEx</span></div><div><h3>将恢复能力扩展到全身部分器官</h3><p>猪经历 1 小时温缺血后接受 6 小时灌流，多个器官的部分细胞过程恢复，循环得到改善。<Cite id={2} /></p><p className="study-limit">没有证明：动物作为完整个体恢复，或大脑重新产生正常整合活动。</p><button type="button" className="inline-link" onClick={() => openSource(2)}>阅读证据与限制<ArrowUpRight size={15} /></button></div></Reveal>
                </div>
                <Reveal className="science-boundary"><span className="micro-label">一个不能跳过的区分</span><h3>电流是信号，<br />不是生命支持。</h3><p>神经放电需要功能性的细胞膜、离子梯度、能量与代谢。持续电刺激不能代替这些条件，也不等于持续思考。</p><div className="boundary-levels"><div><Check size={15} /><span>部分细胞活性恢复</span><span>已有证据</span></div><div><span className="open-circle" /><span>整合的思维与旧记忆</span><span>未获证明</span></div><div><span className="open-circle" /><span>原来主体的回归</span><span>无法据此裁决</span></div></div></Reveal>
              </div>
              <details className="editorial-detail"><summary>为什么心脏重启、脑电活动与脑死亡不能混为一谈？<ChevronDown size={18} /></summary><div><p>心搏骤停首先描述循环停止，并不意味着脑的全部组织已经不可挽救；相反，规范判定的脑死亡涉及永久性全脑整体功能丧失，不能用一个细胞是否还能代谢来推翻。临床判定需要严格评估并排除混杂因素，不是“没反应”或“看不到一次脑电”就能判断。<Cite id={5} /></p><p>BrainEx 未观察到有组织的全局电活动，但实验条件包含神经活动抑制成分；OrganEx 也在麻醉条件下研究。准确的说法是“这些实验没有证明意识恢复”，而不是“它们证明意识永远不能恢复”。</p></div></details>
            </div>
          </section>

          <section id="memory" className="page-container content-section memory-section">
            <SectionHeading number="03" english="THE TRACES WE LEAVE" title={<>记忆不在褶皱里，<br className="mobile-break" />而在连接的差异里。</>} description="你抓住了“痕迹能留下”这一点，但需要把观察尺度再缩小。" />
            <div className="memory-layout">
              <div className="memory-prose"><Reveal><div className="prose-point"><span>01</span><div><h3>脑的轮廓，不是人生的底片。</h3><p>脑回、脑沟是宏观结构；具体记忆更依赖分布式细胞群、突触连接与效能，以及相关分子状态。外形仍在，不说明里面的“字”仍能被读出。<Cite id={3} /><Cite id={8} /></p></div></div><div className="prose-point"><span>02</span><div><h3>重新唤起，与从零重建不同。</h3><p>如果“路还在，只是入口堵住”，旧活动可能再次被引出。如果承载信息的细节已经丢失，给系统更多刺激也不会凭空知道那个人的童年。<Cite id={4} /></p></div></div><div className="prose-point"><span>03</span><div><h3>损坏的位置，比剩下的比例更重要。</h3><p>缺血、腐败与断裂并非均匀删除记忆。保留很多外周神经，也不能补偿关键脑网络缺失；语言、技能、熟悉感与自传记忆也可能出现不同程度的损伤。</p></div></div></Reveal></div>
              <Reveal className="memory-interactive"><MemoryExplorer /></Reveal>
            </div>
            <details className="editorial-detail"><summary>他会有原主人的性格、口头禅和思维习惯吗？<ChevronDown size={18} /></summary><div><p>在关键网络与功能状态得到足够保留的假设下，出现部分相似倾向是合理的条件性推测，但并非只由“神经路径图”决定。身体反馈、激素环境、损伤和醒来后的经历都可能改变情绪与行为。长期记忆究竟需要保存到哪些细胞与分子细节，仍没有一个完整、已验证的最小清单。<Cite id={3} /></p><p>所以更可信的写法不是“按损坏比例保留百分之几的人格”，而是具体规定：他认得某个人，却想不起共同经历；保有某项技能，却不记得何时学会。它们可以是故事中的个案，但不能冒充医学上必然出现的组合。</p></div></details>
          </section>

          <section className="identity-section" id="identity">
            <div className="page-container identity-layout">
              <Reveal className="identity-metaphor"><span className="micro-label">THE SAND & THE SELF / 你的比喻</span><h2>沙上的画能够重现，<br />画画的手，<br /><em>就一定离开了吗？</em></h2><svg viewBox="0 0 400 68" fill="none" aria-hidden="true"><path d="M1 45C55 12 57 62 105 37S155 8 176 27s-17 30-24 12 42-37 76-9 50 27 79 9 43-5 91-18" stroke="currentColor" strokeWidth="1" /><path d="M1 51c47-24 60 13 103-7s55-24 72-13-10 22-17 9 34-23 64-6 49 28 80 11 45-8 94-20" stroke="currentColor" strokeWidth=".5" opacity=".5" /></svg></Reveal>
              <Reveal className="identity-prose"><div><span>科学能够讨论的</span><p>“沙画”很适合比喻留下的记忆痕迹。但把自我比作一根独立于大脑的手指，已经额外引入了一种身心关系。现有证据<strong>既没有证实独立灵魂，也不能证明意识一旦中断就一定换了主体。</strong><Cite id={7} /></p></div><div><span>作者可以规定的</span><p>你完全可以设定：原来的第一人称已经终止，法阵只让残存结构产生一个新的体验主体。只是要明确，<strong>“没有原来的意识”不等于“没有任何意识”。</strong>新人也可能说「我」、受苦、学习，并拒绝被当作死者的替身。</p></div><p className="identity-bottom">记忆的连续性，是身份讨论的证据；它不是灵魂检测器。</p></Reveal>
            </div>
          </section>

          <section id="experiment" className="page-container content-section experiment-section">
            <SectionHeading number="04" english="MAKE THE PREMISE YOURS" title={<>如果规则由你来定，<br className="mobile-break" />故事会走向哪里？</>} description="不是计算复活概率，而是检查：你的前提能否支撑你的结论。" />
            <Reveal><ScenarioLab /></Reveal>
            <div className="rules-heading"><span className="micro-label">WORLD-BUILDING NOTES</span><h3>让这个设定站得住的五条补丁。</h3></div>
            <div className="setting-rules">{settingRules.map((rule, index) => <details className="editorial-detail" key={rule.title}><summary><span className="rule-number">0{index + 1}</span><span>{rule.title}</span><ChevronDown size={18} /></summary><div><p>{rule.text}{index === 3 && <Cite id={6} />}{index === 4 && <Cite id={7} />}</p></div></details>)}</div>
          </section>

          <section id="world" className="section-tint world-section"><div className="page-container content-section"><SectionHeading number="05" english="A WORLD AFTER RETURN" title={<>当复生只掌握在<br className="mobile-break" />一个人手里。</>} description="社会最先面对的，可能不是永生，而是稀缺、依赖与新人的权利。" /><WorldTimeline /><div className="world-principle"><Leaf size={19} /><p><strong>他不是一份重新开机的遗产。</strong> 若有新的感受主体出现，保护他的意愿与福利，不应以先解决“他到底是谁”为前提。</p></div></div></section>

          <section id="sources" className="page-container content-section sources-section"><SectionHeading number="06" english="FOLLOW THE EVIDENCE" title={<>想象可以越界，<br className="mobile-break" />证据不能。</>} description="八项核心资料，以及每一项结论能走到的地方。" /><SourceLibrary /></section>

          <section className="closing-section"><div className="page-container closing-inner"><Reveal><span className="eyebrow">留给这个世界的最后一个问题</span><h2>如果他能够感受，<br />他就不只是遗物。</h2><p>复生的边界，也许最终是我们如何对待一个新生命。</p><button className="primary-button" type="button" onClick={saveResearch}>{downloaded ? <Check size={16} /> : <ArrowDownToLine size={16} />}{downloaded ? '研究已导出，再次保存' : '保存这份研究笔记'}</button></Reveal><div className="closing-emblem" aria-hidden="true"><BrandMark /></div></div></section>
        </main>

        <footer className="site-footer page-container"><div className="footer-top"><a className="brand" href="#top"><BrandMark /><span className="brand-name">余识<span>AFTERMIND</span></span></a><p>保持好奇，也保留不确定。</p><a className="back-top" href="#top">回到开头<ArrowUp size={15} /></a></div><div className="footer-bottom"><span>科学资料分析 × 虚构世界构建<br className="mobile-break" /><span className="footer-dot"> · </span>主视觉为概念插画，不是医学解剖图</span><button type="button" onClick={() => setMotionEnabled(!motionEnabled)} aria-pressed={!motionEnabled} className="motion-toggle">{motionEnabled ? <Pause size={12} /> : <Play size={12} />}{motionEnabled ? '暂停动态' : '启用动态'}</button></div></footer>

        {selectedSource && <SourceDialog source={selectedSource} onClose={() => setSourceId(null)} />}
        {guideOpen && <Modal title={<>从好奇出发，<br className="mobile-break" />带着边界阅读。</>} eyebrow="余识 / READER'S GUIDE" onClose={() => setGuideOpen(false)}><p className="guide-intro">这是对你提出的复生设定的完整回应。我们先讨论现实，再进入虚构；不会把细胞活动包装成意识归来。</p><div className="guide-chapters">{chapters.map((chapter, index) => <a href={`#${chapter.id}`} key={chapter.id} onClick={() => setGuideOpen(false)}><span>0{index + 1}</span><div>{chapter.title}<small>{chapter.en}</small></div><ArrowRight size={16} /></a>)}</div><div className="guide-legend"><p><span className="label-dot" />现实证据：来自论文或专业资料。</p><p><span className="label-dot amber" />条件性推测：在明确前提下才成立。</p><p><span className="label-dot gray" />世界观公理：由作者规定，不冒充实证。</p></div><p className="dialog-note">全站正文、插画、字体与交互均可离线使用。只有主动打开外部原文需要联网。无账号、无追踪、无后台上传。</p><button type="button" className="primary-button" onClick={saveResearch}><FileText size={16} />下载研究与参考资料<ArrowDownToLine size={15} /></button></Modal>}
      </MotionConfig>
    </ReadingContext.Provider>
  );
}
