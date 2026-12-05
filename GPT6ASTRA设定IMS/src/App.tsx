import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'motion/react';
import {
  ArrowDownToLine, ArrowLeft, ArrowRight, ArrowUp, BookOpen, Bookmark,
  Check, ChevronDown, ChevronRight, CircleHelp, Compass, FileText, Fingerprint,
  History, Link2, LoaderCircle, Menu, Moon, Network, Printer, Scale,
  Search, Shield, Sun, Tags, Telescope, TreePine, Workflow, X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { chapters, documentGroups, sectionText } from './content';
import type { Block, Chapter, Section } from './content';
import { Glossary, Headquarters, Hero, Identifier, IMSMark, Mandate, Modal, Organization, Risk, Workflow as WorkflowWidget } from './components';
import { copyText, exportHandbook, readPreference, savePreference } from './lib';

const chapterIcons: Record<string, LucideIcon> = {
  overview: BookOpen, principles: Compass, organization: Network,
  authority: Scale, access: Fingerprint, research: Telescope,
  classification: Tags, procedure: Workflow, headquarters: TreePine,
  terminology: FileText, revisions: History,
};

interface Route { chapter: string; section: string }
function readRoute(): Route {
  let raw = '';
  try { raw = decodeURIComponent(window.location.hash.slice(1)); } catch { raw = ''; }
  const [id, section = ''] = raw.split('/');
  const chapter = chapters.find(item => item.id === id) || chapters[0];
  return { chapter: chapter.id, section: chapter.sections.some(item => item.id === section) ? section : '' };
}

function Highlight({ text, query }: { text: string; query: string }) {
  if (!query) return <>{text}</>;
  const position = text.toLowerCase().indexOf(query.toLowerCase());
  if (position < 0) return <>{text}</>;
  return <>{text.slice(0, position)}<mark>{text.slice(position, position + query.length)}</mark>{text.slice(position + query.length)}</>;
}

function Sidebar({ current, onNavigate, onModal, mobile = false, close }: {
  current: string;
  onNavigate: (chapter: string, section?: string) => void;
  onModal: (modal: 'bookmarks' | 'help') => void;
  mobile?: boolean;
  close?: () => void;
}) {
  return <div className="sidebar-inner">
    <a className="sidebar-brand" href="#overview" aria-label="IMS 机构总览" onClick={event => { event.preventDefault(); onNavigate('overview'); }}>
      <IMSMark className="brand-mark" /><div><span className="brand-wordmark">IMS<span className="brand-period">.</span></span><span className="brand-subtitle">超自然现象监察研究所</span></div>
    </a>
    {mobile && <button className="icon-button drawer-close" aria-label="关闭目录" onClick={close}><X size={20} /></button>}
    <div className="sidebar-edition"><span className="mono">INSTITUTIONAL HANDBOOK</span><span className="edition-line" /></div>
    <nav className="document-navigation" aria-label="基础手册章节">
      {documentGroups.map((group, groupIndex) => <div className="nav-group" key={group}>
        <div className="nav-group-title">{group}<span className="mono">0{groupIndex + 1}</span></div>
        {chapters.filter(chapter => chapter.group === group).map(chapter => {
          const Icon = chapterIcons[chapter.id];
          return <a href={`#${chapter.id}`} key={chapter.id} aria-current={current === chapter.id ? 'page' : undefined} className={`nav-link ${current === chapter.id ? 'active' : ''}`} onClick={event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault(); onNavigate(chapter.id);
          }}><Icon size={17} strokeWidth={1.65} /><span>{chapter.title}</span>{current === chapter.id && <ChevronRight className="nav-chevron" size={13} />}</a>;
        })}
      </div>)}
    </nav>
    <div className="sidebar-bottom">
      <div className="sidebar-tools"><button onClick={() => onModal('bookmarks')}><Bookmark size={15} />我的书签</button><button className="icon-button" title="阅览器说明" aria-label="阅览器说明" onClick={() => onModal('help')}><CircleHelp size={16} /></button></div>
      <a className="clearance" href="#access" onClick={event => { event.preventDefault(); onNavigate('access'); }}><span className="clearance-icon"><Shield size={16} /></span><span><strong>L1 <span>内部阅览</span></strong><small>仅限授权范围内分发</small></span><span className="status-dot" /></a>
      <div className="sidebar-version mono"><span>IMS INTERNAL DOCUMENTS</span><span>v1.0</span></div>
    </div>
  </div>;
}

function SearchDialog({ onClose, onNavigate }: { onClose: () => void; onNavigate: (chapter: string, section?: string) => void }) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const needle = query.trim();
  const results = useMemo(() => {
    if (!needle) return chapters.slice(0, 7).map(chapter => ({ chapter, section: undefined as Section | undefined, snippet: chapter.description, score: 0 }));
    const lower = needle.toLowerCase();
    return chapters.flatMap(chapter => chapter.sections.flatMap(section => {
      const body = sectionText(section);
      const heading = `${chapter.title} ${chapter.english} ${section.title}`;
      const position = body.toLowerCase().indexOf(lower);
      if (!heading.toLowerCase().includes(lower) && position < 0) return [];
      const start = Math.max(0, position - 24);
      const snippet = (start > 0 ? '…' : '') + body.slice(start, start + 100) + (body.length > start + 100 ? '…' : '');
      return [{ chapter, section, snippet, score: section.title.toLowerCase().includes(lower) ? 3 : chapter.title.toLowerCase().includes(lower) ? 2 : 1 }];
    })).sort((a, b) => b.score - a.score).slice(0, 24);
  }, [needle]);
  useEffect(() => { setSelected(0); }, [query]);
  useEffect(() => { resultRef.current?.querySelector('[data-selected="true"]')?.scrollIntoView({ block: 'nearest' }); }, [selected]);
  const open = (index: number) => {
    const result = results[index];
    if (!result) return;
    onClose();
    onNavigate(result.chapter.id, result.section?.id);
  };
  return <Modal title="检索基础手册" onClose={onClose} className="search-modal">
    <div className="search-input-wrap"><Search size={21} /><input autoFocus type="search" value={query} placeholder="搜索机构、编号、权限或研究方法…" aria-label="搜索全部文档" aria-controls="search-results" onChange={event => setQuery(event.target.value)} onKeyDown={event => {
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        if (results.length) setSelected(value => (value + (event.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length);
      }
      if (event.key === 'Enter') { event.preventDefault(); open(selected); }
    }} /><kbd>ESC</kbd></div>
    <div className="search-meta"><span>{needle ? '全文检索结果' : '快速前往'}</span><span>{needle ? `${results.length}${results.length === 24 ? '+' : ''} 条匹配` : '11 份基础文档'}</span></div>
    <div className="search-results" id="search-results" ref={resultRef} aria-live="polite">
      {results.length ? results.map((result, index) => {
        const Icon = chapterIcons[result.chapter.id];
        return <button key={`${result.chapter.id}-${result.section?.id || 'chapter'}`} className={`search-result ${selected === index ? 'selected' : ''}`} data-selected={selected === index} onMouseEnter={() => setSelected(index)} onClick={() => open(index)}>
          <Icon size={18} /><div><strong><Highlight text={result.section?.title || result.chapter.title} query={needle} /></strong><span className="search-result-path">{result.chapter.number} / {result.chapter.title}</span><p><Highlight text={result.snippet} query={needle} /></p></div><ArrowRight size={15} />
        </button>;
      }) : <div className="empty-state"><Search size={28} strokeWidth={1.2} /><h3>没有找到相关内容</h3><p>尝试更短的关键词，如「权限」「石环」或「编号」。</p><button className="text-button" onClick={() => setQuery('')}>清除搜索 <ArrowRight size={14} /></button></div>}
    </div>
    <div className="search-footer"><span><kbd>↑</kbd><kbd>↓</kbd> 选择</span><span><kbd>Enter</kbd> 前往文档</span><span>本地检索，不发送查询记录</span></div>
  </Modal>;
}

function ContentBlock({ block, notify }: { block: Block; notify: (message: string) => void }) {
  if (block.type === 'text') return <p>{block.text}</p>;
  if (block.type === 'note') return <aside className="document-note"><div className="note-symbol"><Shield size={16} strokeWidth={1.5} /></div><div><strong>{block.title}</strong><p>{block.text}</p></div></aside>;
  if (block.type === 'list') return <dl className="definition-list">{block.items.map((item, index) => <div key={item.title}><dt><span className="list-index mono">{String(index + 1).padStart(2, '0')}</span>{item.title}</dt><dd>{item.text}</dd></div>)}</dl>;
  if (block.type === 'table') return <div className="table-scroll" tabIndex={0} role="region" aria-label={`${block.headers.join('、')}表格`}><table><thead><tr>{block.headers.map(header => <th key={header} scope="col">{header}</th>)}</tr></thead><tbody>{block.rows.map((row, index) => <tr key={index}>{row.map((value, cell) => cell === 0 ? <th scope="row" key={cell}>{value}</th> : <td key={cell}>{value}</td>)}</tr>)}</tbody></table></div>;
  switch (block.name) {
    case 'mandate': return <Mandate />;
    case 'organization': return <Organization />;
    case 'identifier': return <Identifier notify={notify} />;
    case 'risk': return <Risk />;
    case 'workflow': return <WorkflowWidget />;
    case 'headquarters': return <Headquarters />;
    case 'glossary': return <Glossary />;
  }
}

function DocumentOutline({ chapter, active, progress }: { chapter: Chapter; active: string; progress: number }) {
  return <aside className="document-outline" aria-label="本文目录">
    <div className="outline-title"><span />本文目录</div>
    <nav>{chapter.sections.map((section, index) => <a href={`#${chapter.id}/${section.id}`} key={section.id} className={active === section.id ? 'current' : ''} aria-current={active === section.id ? 'location' : undefined}><span className="mono">{String(index + 1).padStart(2, '0')}</span>{section.title}</a>)}</nav>
    <div className="outline-meta"><span className="mono micro">DOCUMENT INFORMATION</span><dl><div><dt>文件编号</dt><dd className="mono">IMS-GD-{chapter.number.padStart(3, '0')}</dd></div><div><dt>访问级别</dt><dd><span className="inline-dot" />L1 / 内部</dd></div><div><dt>维护部门</dt><dd>文献与登记部</dd></div><div><dt>生效日期</dt><dd className="mono">2026.04.01</dd></div></dl></div>
    <div className="reading-progress"><div><span>本章阅读进度</span><span className="mono">{Math.round(progress)}%</span></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
    <a className="outline-revision" href="#revisions">版本 1.0 · 查看修订记录 <ArrowRight size={12} /></a>
  </aside>;
}

export default function App() {
  const [route, setRoute] = useState<Route>(readRoute);
  const [modal, setModal] = useState<'search' | 'bookmarks' | 'help' | null>(null);
  const [drawer, setDrawer] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>(() => readPreference<string>('theme', 'dark') === 'light' ? 'light' : 'dark');
  const [bookmarks, setBookmarks] = useState<string[]>(() => {
    const saved = readPreference<unknown>('bookmarks', []);
    return Array.isArray(saved) ? saved.filter((id): id is string => typeof id === 'string' && chapters.some(chapter => chapter.id === id)) : [];
  });
  const [activeSection, setActiveSection] = useState('identity');
  const [progress, setProgress] = useState(0);
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const reduced = useReducedMotion();
  const chapter = chapters.find(item => item.id === route.chapter) || chapters[0];
  const chapterIndex = chapters.indexOf(chapter);
  const saved = bookmarks.includes(chapter.id);

  const notify = useCallback((message: string) => setToast(message), []);
  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(''), 4600);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const navigate = useCallback((id: string, section = '') => {
    setDrawer(false);
    const hash = `#${id}${section ? `/${section}` : ''}`;
    if (window.location.hash === hash) {
      if (section) document.getElementById(section)?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    } else window.location.hash = hash;
  }, [reduced]);

  useEffect(() => {
    const onHash = () => setRoute(readRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    savePreference('theme', theme);
  }, [theme]);

  useEffect(() => {
    document.title = `${chapter.title} | IMS 机构基础手册`;
    setActiveSection(route.section || chapter.sections[0].id);
    const timer = window.setTimeout(() => {
      if (route.section) document.getElementById(route.section)?.scrollIntoView({ block: 'start', behavior: 'instant' });
      else window.scrollTo({ top: 0, behavior: 'instant' });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [chapter, route.section]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const sections = chapter.sections.map(section => document.getElementById(section.id)).filter((section): section is HTMLElement => Boolean(section));
      const visible = sections.filter(section => section.getBoundingClientRect().top <= 180);
      setActiveSection(visible[visible.length - 1]?.id || chapter.sections[0].id);
      const available = document.documentElement.scrollHeight - window.innerHeight;
      setProgress(available > 0 ? Math.min(100, Math.max(0, window.scrollY / available * 100)) : 100);
    };
    const scroll = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(update); };
    window.addEventListener('scroll', scroll, { passive: true });
    window.addEventListener('resize', scroll);
    const timeout = window.setTimeout(update, 200);
    return () => { window.removeEventListener('scroll', scroll); window.removeEventListener('resize', scroll); cancelAnimationFrame(frame); clearTimeout(timeout); };
  }, [chapter]);

  useEffect(() => {
    const shortcuts = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setDrawer(false); setModal(value => value === 'search' ? null : 'search'); return; }
      if (event.key === '/' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) && !target.isContentEditable && !modal && !drawer) { event.preventDefault(); setModal('search'); }
    };
    window.addEventListener('keydown', shortcuts);
    return () => window.removeEventListener('keydown', shortcuts);
  }, [modal, drawer]);

  const toggleBookmark = (id: string) => {
    const exists = bookmarks.includes(id);
    const next = exists ? bookmarks.filter(value => value !== id) : [...bookmarks, id];
    setBookmarks(next);
    const persisted = savePreference('bookmarks', next);
    notify(persisted ? exists ? '已移除本章书签。' : '已加入本机书签，可从左侧目录底部查看。' : '书签已更新；当前浏览器不允许持久保存，仅在本次阅览中有效。');
  };

  const download = async () => {
    if (exporting) return;
    setExporting(true);
    try {
      const result = await exportHandbook();
      if (result === 'saved') notify('完整手册已保存为单文件 HTML，可直接离线打开。');
      if (result === 'downloaded') notify('单文件手册已交给浏览器下载，请在下载目录中查看。');
      if (result === 'cancelled') notify('已取消保存，未导出文件。');
    } catch (error) {
      notify(error instanceof Error ? `导出未完成：${error.message}` : '导出未完成，请重试或检查浏览器保存权限。');
    } finally { setExporting(false); }
  };

  return <MotionConfig reducedMotion="user">
    <a className="skip-link" href="#main-content" onClick={event => { event.preventDefault(); document.getElementById('main-content')?.focus(); }}>跳转到正文</a>
    <aside className="sidebar"><Sidebar current={chapter.id} onNavigate={navigate} onModal={setModal} /></aside>
    <div className="site-main">
      <header className="topbar">
        <button className="icon-button menu-button" aria-label="打开章节目录" onClick={() => setDrawer(true)}><Menu size={21} /></button>
        <a className="mobile-wordmark" href="#overview">IMS<span>.</span></a>
        <div className="portal-title"><span className="portal-grid"><i /><i /><i /><i /></span><span>内部文档中心</span><span className="portal-slash">/</span><span className="mono">IMS INTRANET</span></div>
        <div className="topbar-actions">
          <button className="search-trigger" onClick={() => setModal('search')} aria-label="搜索基础文档"><Search size={16} /><span>搜索基础文档...</span><kbd>⌘ K</kbd></button>
          <button className="icon-button theme-toggle" title={theme === 'dark' ? '切换浅色阅读' : '切换深色阅读'} aria-label={theme === 'dark' ? '切换浅色阅读' : '切换深色阅读'} onClick={() => setTheme(value => value === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? <Sun size={17} /> : <Moon size={17} />}</button>
          <span className="topbar-divider" />
          <button className="export-button" onClick={download} disabled={exporting} title="导出完整单文件 HTML，含全部章节、图片、字体与交互">{exporting ? <LoaderCircle className="spin" size={15} /> : <ArrowDownToLine size={15} />}<span>{exporting ? '正在导出' : '导出手册'}</span></button>
        </div>
      </header>
      <div className="breadcrumb-bar"><nav aria-label="当前位置"><a href="#overview"><BookOpen size={14} /><span>基础手册</span></a><ChevronRight size={12} /><span>{chapter.group}</span><ChevronRight size={12} /><strong>{chapter.title}</strong></nav><div className="page-tools"><span className="document-state"><span className="status-dot" />现行文件</span><button className={`icon-button ${saved ? 'is-saved' : ''}`} aria-label={saved ? '取消本章书签' : '收藏本章'} title={saved ? '取消本章书签' : '收藏本章'} aria-pressed={saved} onClick={() => toggleBookmark(chapter.id)}><Bookmark size={16} fill={saved ? 'currentColor' : 'none'} /></button><button className="icon-button print-button" aria-label="打印当前章节" title="打印当前章节" onClick={() => window.print()}><Printer size={16} /></button><button className="icon-button citation-button" aria-label="复制文档引用" title="复制文档引用" onClick={async () => notify(await copyText(`IMS-GD-${chapter.number.padStart(3, '0')} / ${chapter.title} / v1.0`) ? '已复制本章的标准引用。' : '剪贴板不可用，请从文件信息中手动复制。')}><Link2 size={15} /></button></div></div>
      <main id="main-content" tabIndex={-1}>
        <motion.div key={chapter.id} className="document-page" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: reduced ? 0 : .3, ease: [.2, .7, .2, 1] }}>
          {chapter.id === 'overview' && <Hero />}
          <div className={`document-grid ${chapter.id === 'overview' ? 'is-overview' : ''}`}>
            <article className="document-body">
              <header className="document-header"><div className="document-eyebrow mono"><span>{chapter.number}</span><i />{chapter.english}</div>{chapter.id === 'overview' ? <h2>{chapter.title}<span className="heading-period">.</span></h2> : <h1>{chapter.title}<span className="heading-period">.</span></h1>}<p>{chapter.description}</p><div className="document-submeta"><span className="mono">IMS-GD-{chapter.number.padStart(3, '0')}</span><span className="meta-divider" /><span>机构基础规范</span><span className="mono">REV. 1.0</span></div></header>
              <details className="mobile-contents"><summary>本文目录 <ChevronDown size={15} /></summary><nav>{chapter.sections.map((section, index) => <a href={`#${chapter.id}/${section.id}`} key={section.id} onClick={event => event.currentTarget.closest('details')?.removeAttribute('open')}><span className="mono">0{index + 1}</span>{section.title}</a>)}</nav></details>
              {chapter.sections.map((section, index) => <section className="document-section" id={section.id} key={section.id}>
                <div className="section-heading"><span className="section-number mono">{chapter.number}.{index + 1}</span><h2>{section.title}</h2><a className="section-link" aria-label={`链接到${section.title}`} href={`#${chapter.id}/${section.id}`}><Link2 size={15} /></a></div>
                {section.blocks.map((block, blockIndex) => <ContentBlock key={blockIndex} block={block} notify={notify} />)}
              </section>)}
              <div className="document-end"><IMSMark /><span>OBSERVE. VERIFY. UNDERSTAND.</span><span className="mono">END OF DOCUMENT</span></div>
              <nav className="chapter-pagination" aria-label="前后章节">
                {chapterIndex > 0 ? <a href={`#${chapters[chapterIndex - 1].id}`}><ArrowLeft size={17} /><span><small>上一章</small><strong>{chapters[chapterIndex - 1].title}</strong></span></a> : <span className="pagination-start"><span className="mono">01 / 11</span><small>机构基础手册</small></span>}
                {chapterIndex < chapters.length - 1 ? <a className="next-chapter" href={`#${chapters[chapterIndex + 1].id}`}><span><small>继续阅读 / {chapters[chapterIndex + 1].number}</small><strong>{chapters[chapterIndex + 1].title}</strong></span><ArrowRight size={18} /></a> : <a className="next-chapter" href="#overview"><span><small>已到达手册末尾</small><strong>返回机构总览</strong></span><ArrowRight size={18} /></a>}
              </nav>
            </article>
            <DocumentOutline chapter={chapter} active={activeSection} progress={progress} />
          </div>
        </motion.div>
      </main>
      <footer className="site-footer"><span><span className="mono">IMS</span> 文献与登记部</span><span>内部资料 · 按授权范围分发</span><button onClick={() => window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' })}>返回顶部 <ArrowUp size={13} /></button></footer>
    </div>
    {drawer && <Modal title="基础手册目录" onClose={() => setDrawer(false)} className="drawer-modal"><Sidebar mobile current={chapter.id} onNavigate={navigate} close={() => setDrawer(false)} onModal={value => { setDrawer(false); setModal(value); }} /></Modal>}
    {modal === 'search' && <SearchDialog onClose={() => setModal(null)} onNavigate={navigate} />}
    {modal === 'bookmarks' && <Modal title="我的书签" onClose={() => setModal(null)} className="bookmarks-modal"><p className="modal-intro">保存在本机的阅读索引，不包含任何任务授权。</p>{bookmarks.length ? <div className="bookmark-list">{bookmarks.map(id => {
      const item = chapters.find(value => value.id === id)!;
      return <div className="bookmark-item" key={id}><button onClick={() => { setModal(null); navigate(id); }}><Bookmark size={18} /><span><small className="mono">IMS-GD-{item.number.padStart(3, '0')}</small><strong>{item.title}</strong></span><ArrowRight size={16} /></button><button className="icon-button" aria-label={`移除${item.title}书签`} onClick={() => toggleBookmark(id)}><X size={16} /></button></div>;
    })}</div> : <div className="empty-state"><Bookmark size={30} strokeWidth={1.2} /><h3>尚未收藏文档</h3><p>点击文档右上方的书签图标，保存常用章节。</p><button className="button button-accent" onClick={() => toggleBookmark(chapter.id)}>收藏当前章节 <span aria-hidden="true">+</span></button></div>}</Modal>}
    {modal === 'help' && <Modal title="阅览器说明" onClose={() => setModal(null)} className="help-modal"><div className="help-content"><div><span className="mono">01 / NAVIGATION</span><h3>章节与检索</h3><p>使用左侧目录切换章节，右侧目录定位段落。按 Ctrl / ⌘ + K 或 / 打开全文检索；浏览器前进、后退可恢复导航位置。</p></div><div><span className="mono">02 / OFFLINE COPY</span><h3>一键导出完整手册</h3><p>「导出手册」生成包含全部 11 章、图片、字体和交互的单文件 HTML。支持的浏览器可选择保存文件夹；其他浏览器使用默认下载方式。保存后可断网直接打开。</p></div><div><span className="mono">03 / LOCAL PREFERENCES</span><h3>本机偏好</h3><p>书签和阅读配色仅存储于当前浏览器，不随导出文件传递。浏览器禁用本地存储时，仍可阅读和导出，但偏好不会持久保留。</p></div><div className="help-note"><Shield size={17} /><p>L1 标记描述文件分发要求。本阅览器不执行人员认证，具体访问资格以机构授权记录为准。</p></div></div></Modal>}
    <AnimatePresence>{toast && <motion.div className="toast" role="status" aria-live="polite" data-ephemeral initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} transition={{ duration: .2 }}><Check size={17} /><span>{toast}</span><button aria-label="关闭提示" onClick={() => setToast('')}><X size={15} /></button></motion.div>}</AnimatePresence>
  </MotionConfig>;
}