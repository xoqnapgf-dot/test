import { createContext, Fragment, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Icon, Mark } from './components/Icons'
import { Modal } from './components/Modal'
import { Calculator } from './components/Calculator'
import { ACCESS_DATE, coreRows } from './research/model'
import { assumptions, chapters, checks, summaryLead, summaryText, unitNote, type Block } from './research/report'
import { exportReport } from './research/export'
import sources from './research/sources.json'

const sections = [
  { id: 'summary', title: '结论摘要', en: 'EXECUTIVE SUMMARY' },
  { id: 'figures', title: '关键数字总览', en: 'KEY FIGURES' },
  { id: 'questions', title: '八项研究问题', en: 'RESEARCH ANALYSIS' },
  { id: 'assumptions', title: '假设与敏感性分析', en: 'ASSUMPTIONS' },
  { id: 'verification', title: '证据与数据核验', en: 'EVIDENCE AUDIT' },
  { id: 'references', title: '参考资料', en: 'REFERENCES' },
]
const CitationContext = createContext<(id: number) => void>(() => {})
const pad = (n: number) => String(n).padStart(2, '0')
function Rich({ text }: { text: string }) {
  const open = useContext(CitationContext)
  return <>{text.split(/(\[\d+\]|\*\*[^*]+\*\*)/g).map((v, i) => {
    if (/^\[\d+\]$/.test(v)) return <button key={i} className="citation" title={`来源 ${v} ${sources[Number(v.slice(1, -1)) - 1]?.title ?? ''}`} onClick={() => open(Number(v.slice(1, -1)))}>{v}</button>
    if (v.startsWith('**')) return <strong key={i}>{v.slice(2, -2)}</strong>
    return <Fragment key={i}>{v}</Fragment>
  })}</>
}
function Blocks({ blocks }: { blocks: Block[] }) {
  return <div className="research-prose">{blocks.map((b, i) => {
    if (b.type === 'table') return <figure className="data-figure" key={i}><div className="table-scroll" tabIndex={0} role="region" aria-label={b.caption ?? '研究数据表'}><table className="research-table"><thead><tr>{b.heads.map((v, j) => <th key={j} scope="col">{v}</th>)}</tr></thead><tbody>{b.rows.map((r, k) => <tr key={k}>{r.map((c, j) => j === 0 ? <th key={j} scope="row"><Rich text={c}/></th> : <td key={j}><Rich text={c}/></td>)}</tr>)}</tbody></table></div>{b.caption && <figcaption>{b.caption}</figcaption>}</figure>
    if (b.type === 'h') return <h4 key={i}>{b.text}</h4>
    if (b.type === 'formula') return <div className="formula-block" key={i}><span className="formula-label mono">CALCULATION</span><div><Rich text={b.text}/></div></div>
    if (b.type === 'note') return <aside className="research-note" key={i}><Icon name="info" size={16}/><div><Rich text={b.text}/></div></aside>
    return <p key={i}><Rich text={b.text}/></p>
  })}</div>
}
function SectionHeading({ index, action }: { index: number; action?: ReactNode }) {
  const section = sections[index]
  return <div className="section-heading"><div className="section-title"><span className="section-number mono">{pad(index + 1)}</span><h2>{section.title}</h2><span className="section-english mono">{section.en}</span></div>{action}</div>
}
function Evidence({ compact = false }: { compact?: boolean }) {
  return <div className={`evidence-key ${compact ? 'compact' : ''}`}>{[['fact', '已公开事实'], ['estimate', '工程推演'], ['hypothesis', '纯假设']].map(([cls, label]) => <span key={cls}><i className={`evidence-dot ${cls}`}/>{label}</span>)}</div>
}
type Dialog = { kind: 'export' | 'calculator' | 'contents' } | { kind: 'source'; id: number } | null

export default function App() {
  const [active, setActive] = useState('summary')
  const [dialog, setDialog] = useState<Dialog>(null)
  const [contentsOpen, setContentsOpen] = useState(true)
  const [openChapters, setOpenChapters] = useState<string[]>(['q1'])
  const [showTop, setShowTop] = useState(false)
  const [sourceQuery, setSourceQuery] = useState('')
  const [sourceType, setSourceType] = useState('全部类型')
  const [allSources, setAllSources] = useState(false)
  const [toast, setToast] = useState('')
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const progress = useRef<HTMLDivElement>(null)
  const jump = useCallback((id: string, instant = false) => {
    setDialog(null)
    if (id === 'top') {
      window.history.pushState(null, '', window.location.pathname + window.location.search)
      window.scrollTo({ top: 0, behavior: instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
      return
    }
    if (/^q\d$/.test(id)) { setOpenChapters(prev => prev.includes(id) ? prev : [...prev, id]); setContentsOpen(true) }
    if (id.startsWith('source-')) { setAllSources(true); setSourceType('全部类型'); setSourceQuery('') }
    window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
      const target = document.getElementById(id)
      if (!target) return
      if (window.location.hash !== `#${id}`) window.history.pushState(null, '', `#${id}`)
      target.scrollIntoView({ behavior: instant || window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' })
    }))
  }, [])
  useEffect(() => {
    let af = 0
    const onScroll = () => {
      cancelAnimationFrame(af)
      af = requestAnimationFrame(() => {
        const candidates = document.querySelectorAll<HTMLElement>('[data-section]')
        let id = 'summary'
        candidates.forEach(el => { if (el.getBoundingClientRect().top <= (window.innerWidth < 800 ? 160 : 130)) id = el.id })
        setActive(id); setShowTop(window.scrollY > 800)
        const max = document.documentElement.scrollHeight - window.innerHeight
        if (progress.current) progress.current.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`
      })
    }
    const hashChanged = () => { const id = decodeURIComponent(window.location.hash.slice(1)); if (id) jump(id, true) }
    window.addEventListener('scroll', onScroll, { passive: true }); window.addEventListener('resize', onScroll); window.addEventListener('hashchange', hashChanged)
    document.fonts.ready.then(() => { hashChanged(); onScroll() })
    return () => { cancelAnimationFrame(af); window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); window.removeEventListener('hashchange', hashChanged); if (timer.current) clearTimeout(timer.current) }
  }, [jump])
  const notify = (message: string) => { setToast(message); if (timer.current) clearTimeout(timer.current); timer.current = setTimeout(() => setToast(''), 3200) }
  const download = (format: 'md' | 'csv' | 'json') => { exportReport(format); setDialog(null); notify('已生成文件，下载已开始。') }
  const navLink = (id: string, children: ReactNode, className = '', attrs: Record<string, string> = {}) => <a href={`#${id}`} onClick={e => { e.preventDefault(); jump(id) }} className={className} {...attrs}>{children}</a>
  const currentSection = /^q\d$/.test(active) ? 'questions' : active
  const activeNav = currentSection === 'references' ? 'references' : ['assumptions', 'verification'].includes(currentSection) ? 'assumptions' : currentSection === 'questions' ? 'questions' : 'summary'
  const filteredSources = useMemo(() => sources.filter(s => (sourceType === '全部类型' || s.type === sourceType) && `${s.id} ${s.title} ${s.publisher} ${s.note}`.toLowerCase().includes(sourceQuery.trim().toLowerCase())), [sourceQuery, sourceType])
  const visibleSources = allSources || sourceQuery || sourceType !== '全部类型' ? filteredSources : filteredSources.slice(0, 6)
  const viewedSource = dialog?.kind === 'source' ? sources.find(s => s.id === dialog.id) : null

  const contents = (mobile = false) => <nav className={mobile ? 'toc toc-mobile' : 'toc'} aria-label={mobile ? '移动端报告目录' : '报告目录'}>{sections.map((s, i) => <Fragment key={s.id}>
    <div className={`toc-row ${currentSection === s.id ? 'toc-active' : ''}`}>{navLink(s.id, <><span className="toc-no mono">{pad(i + 1)}</span>{s.title}</>, '', currentSection === s.id ? { 'aria-current': 'location' } : {})}{s.id === 'questions' && <button aria-label={contentsOpen ? '收起问题目录' : '展开问题目录'} aria-expanded={contentsOpen} onClick={() => setContentsOpen(v => !v)}><Icon name="chevron" size={13} className={contentsOpen ? '' : 'rotate-closed'}/></button>}</div>
    {s.id === 'questions' && contentsOpen && <div className="toc-sublist">{chapters.map((c, k) => <div key={c.id}>{navLink(c.id, <><span className="mono">Q{pad(k + 1)}</span>{c.short}</>, active === c.id ? 'sub-active' : '')}</div>)}</div>}
  </Fragment>)}</nav>

  return <CitationContext.Provider value={id => setDialog({ kind: 'source', id })}>
    <a className="skip-link" href="#summary">跳至研究正文</a>
    <header className="site-header"><div className="reading-progress" ref={progress}/><div className="site-width header-inner">
      {navLink('top', <><Mark/><span className="brand-type"><strong>边界研究</strong><small>BOUNDARY LAB</small></span></>, 'brand', { 'aria-label': '边界研究，回到报告首页' })}
      <nav className="top-nav" aria-label="主导航">{[['summary', '报告概览'], ['questions', '研究分析'], ['assumptions', '假设与方法'], ['references', '参考资料']].map(([id, title]) => <Fragment key={id}>{navLink(id, title, activeNav === id ? 'current' : '')}</Fragment>)}</nav>
      <div className="header-actions"><button className="export-button" onClick={() => setDialog({ kind: 'export' })}><Icon name="download" size={16}/><span>导出报告</span></button><button className="mobile-menu icon-button" onClick={() => setDialog({ kind: 'contents' })} aria-label="打开导航目录"><Icon name="menu"/></button></div>
    </div></header>

    <main id="top">
      <section className="hero" aria-labelledby="report-title"><div className="hero-grid"/><div className="site-width hero-inner">
        <div className="hero-copy"><div className="report-eyebrow"><span className="report-label"><span className="little-square"/>深度研究报告</span><span className="eyebrow-rule"/><span className="mono">RESEARCH REPORT &nbsp; 001</span></div>
          <h1 id="report-title">前沿 <span className="latin-ai">AI</span> 的工程边界</h1>
          <p className="hero-subtitle">从海量数据到自迭代闭环，<br className="mobile-line"/>第一代「完整初始体」的可行性研究。</p>
          <div className="hero-meta"><span><Icon name="calendar" size={15}/><time dateTime={ACCESS_DATE}>2026 年 11 月 18 日</time></span><i/><span><Icon name="book" size={15}/>8 项研究问题</span><i/><span><Icon name="archive" size={15}/>{sources.length} 项参考资料</span></div>
          <div className="hero-actions">{navLink('summary', <>阅读研究报告<Icon name="down" size={16}/></>, 'primary-button')}{navLink('figures', <>查看关键数字<Icon name="right" size={16}/></>, 'secondary-link')}</div>
        </div>
        <figure className="hero-illustration"><img src="/images/architecture.svg" alt="混合专家架构的等轴测分层示意图：输入层、路由层和激活的专家模块" width="620" height="356"/><figcaption><span className="mono">FIG. 01</span><i/>混合专家架构示意</figcaption></figure>
      </div><span className="hero-cross hero-cross-a" aria-hidden="true">+</span><span className="hero-cross hero-cross-b" aria-hidden="true">+</span></section>

      <div className="mobile-toc-bar"><button onClick={() => setDialog({ kind: 'contents' })}><span><Icon name="list" size={16}/>报告目录</span><span>{sections.find(s => s.id === currentSection)?.title}<Icon name="chevron" size={13}/></span></button></div>
      <div className="site-width reading-layout"><aside className="report-sidebar"><div className="sidebar-sticky"><div className="toc-heading"><span><Icon name="list" size={16}/>报告目录</span><small className="mono">CONTENTS</small></div>{contents()}
        <div className="sidebar-key"><span className="sidebar-key-heading">证据标记</span><Evidence/><p>事实、推演与假设，分开阅读。</p></div>
      </div></aside>
      <article className="report-body">
        <section id="summary" data-section className="report-section first-section"><SectionHeading index={0}/><div className="summary-callout"><div className="summary-kicker"><span/>核心判断</div><h3>{summaryLead}</h3><p>{summaryText}</p></div>
          <div className="reading-legend"><span className="legend-label">阅读标记</span><Evidence compact/>{navLink('verification', <>标记说明<Icon name="external" size={12}/></>, 'legend-help')}</div>
        </section>

        <section id="figures" data-section className="report-section figures-section"><SectionHeading index={1} action={<button className="small-action" onClick={() => setDialog({ kind: 'calculator' })}><Icon name="adjust" size={15}/>参数试算</button>}/>
          <p className="section-intro">同一研究目标，三档资源情景。以下为工程估算，非厂商披露的实际支出。</p>
          <p className="scroll-hint">横向滑动，查看完整对比表 <Icon name="right" size={12}/></p>
          <div className="table-scroll metrics-scroll" role="region" tabIndex={0} aria-label="三档工程情景核心估算"><table className="metrics-table"><thead><tr><th scope="col">核心指标<small className="mono">METRIC</small></th>{[['乐观情景', 'OPTIMISTIC'], ['中性情景', 'BASELINE'], ['悲观情景', 'CONSERVATIVE']].map(([name, en], i) => <th key={en} scope="col" className={i === 1 ? 'baseline-col' : ''}><span>{name}{i === 1 && <i className="base-marker"/>}</span><small className="mono">{en}</small></th>)}</tr></thead>
          <tbody>{coreRows.map(([label, ...values], i) => <tr key={label} className={i === 9 ? 'total-row' : ''}><th scope="row">{label}</th>{values.map((v, j) => <td key={j} className={j === 1 ? 'baseline-col' : ''}>{v}</td>)}</tr>)}</tbody></table></div>
          <p className="table-caption"><span className="mono">TABLE 01</span>{unitNote}</p>
          <div className="inline-note"><Icon name="info" size={15}/><span>最后两行为同类模型折扣预测，属于纯假设。{navLink('q5', '查看预测方法与边界')}。</span></div>
        </section>

        <section id="questions" data-section className="report-section"><SectionHeading index={2} action={<button className="small-action" onClick={() => setOpenChapters(openChapters.length === 8 ? [] : chapters.map(c => c.id))}>{openChapters.length === 8 ? '收起全部' : '展开全部'}<Icon name="chevron" size={13}/></button>}/>
          <p className="section-intro">沿着数据、规模、闭环与推理成本，逐项检查能力成立的条件。</p>
          <div className="chapters">{chapters.map((c, i) => { const expanded = openChapters.includes(c.id); return <section id={c.id} data-section className={`chapter ${expanded ? 'chapter-open' : ''}`} key={c.id}>
            <h3><button className="chapter-toggle" aria-expanded={expanded} aria-controls={`${c.id}-content`} onClick={() => setOpenChapters(prev => prev.includes(c.id) ? prev.filter(x => x !== c.id) : [...prev, c.id])}><span className="question-index mono">Q{pad(i + 1)}</span><span>{c.title}</span><span className="expand-icon">{expanded ? '−' : '+'}</span></button></h3>
            <div className="chapter-content" id={`${c.id}-content`}><p className="chapter-lead">{c.lead}</p><Blocks blocks={c.blocks}/></div>
          </section> })}</div>
        </section>

        <section id="assumptions" data-section className="report-section"><SectionHeading index={3}/><div className="section-tool"><div><span className="mono overline">INTERACTIVE MODEL</span><h3>把假设换成你的参数</h3><p>调整算力利用率、训练量与租价，观察预算如何变化。</p></div><button className="primary-button" onClick={() => setDialog({ kind: 'calculator' })}><Icon name="adjust" size={16}/>打开试算</button></div><Blocks blocks={assumptions}/></section>
        <section id="verification" data-section className="report-section"><SectionHeading index={4}/><p className="section-intro">保留不一致的数字。两篇转述同一估算的文章，不算两个独立来源。</p><Blocks blocks={checks}/><a className="text-button audit-download" href="/data/source-access.json" download="boundary-lab-source-access.json"><Icon name="download" size={15}/>下载访问记录与文档指纹</a></section>
        <section id="references" data-section className="report-section"><SectionHeading index={5}/><p className="section-intro">共 {sources.length} 项资料，访问于 2026 年 11 月 18 日。每项均注明阅读范围与支持的结论。</p>
          <div className="reference-controls"><label className="search-field"><Icon name="search" size={16}/><input type="search" value={sourceQuery} onChange={e => setSourceQuery(e.target.value)} placeholder="检索标题、机构或关键词" aria-label="检索参考资料"/></label><select value={sourceType} onChange={e => setSourceType(e.target.value)} aria-label="筛选来源类型">{['全部类型', '论文', '技术资料', '数据库', '媒体估算'].map(t => <option key={t}>{t}</option>)}</select></div>
          <div className="reference-list">{visibleSources.map(s => <div className="reference-row" id={`source-${s.id}`} key={s.id}><span className="ref-number mono">[{pad(s.id)}]</span><div><a className="ref-title" href={s.url} target="_blank" rel="noreferrer">{s.title}<Icon name="external" size={14}/></a><div className="ref-meta">{s.publisher}<i/> {s.date}<i/>{s.type}</div><p>{s.note}</p><small>阅读：{s.read} · 访问：{ACCESS_DATE}</small></div></div>)}</div>
          {visibleSources.length === 0 && <div className="empty-state"><Icon name="search" size={25}/><strong>没有匹配的资料</strong><p>请尝试其他关键词，或清除筛选条件。</p><button className="text-button" onClick={() => { setSourceQuery(''); setSourceType('全部类型') }}>清除筛选</button></div>}
          {!sourceQuery && sourceType === '全部类型' && <button className="show-sources" onClick={() => setAllSources(v => !v)}>{allSources ? '收起资料清单' : `展开全部 ${sources.length} 项参考资料`}<Icon name="chevron" size={15} className={allSources ? 'rotate-up' : ''}/></button>}
          <div className="print-references">{sources.map(s => <p key={s.id}>[{s.id}] {s.title} · {s.publisher} · {s.date}<br/>{s.url}<br/>访问 {ACCESS_DATE}；阅读：{s.read}。{s.note}</p>)}</div>
        </section>
        <div className="report-end"><span/><i/><span/></div><div className="end-meta mono">END OF REPORT &nbsp; / &nbsp; BL-001</div>
      </article></div>
    </main>
    <footer className="site-footer"><div className="site-width footer-inner"><div className="footer-brand"><Mark/><strong>边界研究</strong><span className="mono">BOUNDARY LAB</span></div><span>可追溯的证据，可复算的研究。</span>{navLink('top', <>返回顶部<Icon name="up" size={13}/></>, 'text-button')}</div></footer>
    {showTop && <button className="back-top" aria-label="返回报告顶部" onClick={() => jump('top')}><Icon name="up" size={16}/></button>}
    {toast && <div className="toast" role="status"><Icon name="check" size={15}/>{toast}</div>}

    {dialog?.kind === 'contents' && <Modal title="报告目录" label="CONTENTS / BL-001" onClose={() => setDialog(null)}>{contents(true)}</Modal>}
    {dialog?.kind === 'calculator' && <Modal title="工程参数试算" label="CALCULATION WORKSHEET" wide onClose={() => setDialog(null)}><Calculator/></Modal>}
    {dialog?.kind === 'export' && <Modal title="导出研究报告" label="REPORT EXPORT / BL-001" onClose={() => setDialog(null)}><p className="modal-description">保留完整论证、计算口径与来源，供离线阅读和复核。</p><div className="export-options">{[
      { icon: 'file', title: '完整研究报告', detail: 'Markdown · 全文、公式与参考资料', action: () => download('md') },
      { icon: 'table', title: '关键数字表', detail: 'CSV · 可在 Excel 或 Numbers 中打开', action: () => download('csv') },
      { icon: 'adjust', title: '假设与原始结果', detail: 'JSON · 三档输入与未舍入的计算值', action: () => download('json') },
      { icon: 'print', title: '打印或另存为 PDF', detail: '打印版 · 自动展开全部章节与资料', action: () => { setDialog(null); setTimeout(() => window.print(), 100) } },
    ].map(o => <button key={o.title} onClick={o.action}><div className="export-icon"><Icon name={o.icon} size={21}/></div><div><strong>{o.title}</strong><small>{o.detail}</small></div><Icon name="right" size={16}/></button>)}</div><div className="export-meta mono">VERSION 1.0 &nbsp; / &nbsp; 2026.11.18</div></Modal>}
    {viewedSource && <Modal title="来源核查" label={`SOURCE RECORD / ${pad(viewedSource.id)}`} onClose={() => setDialog(null)}><div className="source-detail"><span className="source-type"><i className="evidence-dot fact"/>{viewedSource.type}</span><h3>{viewedSource.title}</h3><p className="source-publisher">{viewedSource.publisher}</p><dl><div><dt>发表 / 更新</dt><dd>{viewedSource.date}</dd></div><div><dt>访问日期</dt><dd>{ACCESS_DATE}</dd></div><div><dt>阅读范围</dt><dd>{viewedSource.read}</dd></div></dl><h4>支持的结论</h4><p>{viewedSource.note}</p><a className="source-url" href={viewedSource.url} target="_blank" rel="noreferrer">{viewedSource.url}</a><div className="source-actions"><a className="primary-button" href={viewedSource.url} target="_blank" rel="noreferrer">打开原始资料<Icon name="external" size={15}/></a><button className="text-button" onClick={() => jump(`source-${viewedSource.id}`)}>在清单中查看<Icon name="right" size={14}/></button></div></div></Modal>}
  </CitationContext.Provider>
}