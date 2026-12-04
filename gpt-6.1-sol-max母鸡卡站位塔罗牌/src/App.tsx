import { useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, FormEvent, ReactNode } from 'react';
import { BrandMark, Icon, TarotArt } from './components/Illustrations';
import {
  getPersonCard, people, reasoning, searchEntries, solveSequence,
  sources, toRoman, verificationTasks, wings,
} from './data/research';
import type { Deck, PersonId } from './data/research';

interface Notebook {
  saved: PersonId[];
  text: string;
  tasks: boolean[];
  frameCaption: string;
}

const emptyNotebook: Notebook = { saved: [], text: '', tasks: [false, false, false, false], frameCaption: '' };
const storageKey = 'mujica-research-notebook-v1';

function loadNotebook(): Notebook {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (!saved || typeof saved !== 'object') return emptyNotebook;
    const data = saved as Partial<Notebook>;
    return {
      saved: Array.isArray(data.saved) ? [...new Set(data.saved.filter((id) => people.some((person) => person.id === id)))] : [],
      text: typeof data.text === 'string' ? data.text : '',
      tasks: verificationTasks.map((_, index) => Array.isArray(data.tasks) && data.tasks[index] === true),
      frameCaption: typeof data.frameCaption === 'string' ? data.frameCaption : '',
    };
  } catch {
    return emptyNotebook;
  }
}

function scrollToSection(id: string) {
  window.setTimeout(() => {
    const target = document.getElementById(id);
    target?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
    if (target instanceof HTMLAnchorElement) target.focus({ preventScroll: true });
  }, 30);
}

function Modal({ open, onClose, title, children, className = '' }: {
  open: boolean; onClose: () => void; title: string; children: ReactNode; className?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const headingId = useId();
  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);
  return <dialog
    ref={ref} className={`modal ${className}`} aria-labelledby={headingId}
    onCancel={(event) => { event.preventDefault(); onClose(); }} onClose={onClose}
    onClick={(event) => {
      if (event.target !== event.currentTarget) return;
      const rect = event.currentTarget.getBoundingClientRect();
      if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) onClose();
    }}
  >
    <div className="modal-heading">
      <div><span className="eyebrow">MUJICA / RESEARCH ARCHIVE</span><h2 id={headingId}>{title}</h2></div>
      <button className="icon-button" onClick={onClose} aria-label="关闭对话框"><Icon name="close" /></button>
    </div>
    <div className="modal-content">{children}</div>
  </dialog>;
}

function SectionLabel({ number, english }: { number: string; english: string }) {
  return <div className="section-label"><span>{number}</span><i /><span>{english}</span></div>;
}

function SourceRefs({ ids, onNavigate }: { ids: number[]; onNavigate: (id: number) => void }) {
  return <span className="source-refs">{ids.map((id) => <a href={`#source-${id}`} key={id}
    title={sources.find((source) => source.id === id)?.title} aria-label={`查看来源 ${id}`}
    onClick={(event) => { event.preventDefault(); onNavigate(id); }}
  >[{id}]</a>)}</span>;
}

const navItems = [
  { id: 'top', label: '研究首页' }, { id: 'positions', label: '站位实验' },
  { id: 'characters', label: '人物解读' }, { id: 'sources', label: '资料索引' },
];

export default function App() {
  const [deck, setDeck] = useState<Deck>('rws');
  const [useSequence, setUseSequence] = useState(true);
  const [mirrored, setMirrored] = useState(false);
  const [selectedId, setSelectedId] = useState<PersonId>('sakiko');
  const [activeNav, setActiveNav] = useState('top');
  const headerRef = useRef<HTMLElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notesOpen, setNotesOpen] = useState(false);
  const [wingsOpen, setWingsOpen] = useState(false);
  const [frameOpen, setFrameOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [notebook, setNotebook] = useState<Notebook>(loadNotebook);
  const [storageAvailable, setStorageAvailable] = useState(true);
  const [sourceFilter, setSourceFilter] = useState('all');
  const [openedReasons, setOpenedReasons] = useState(['difference']);
  const [testPerson, setTestPerson] = useState<PersonId>('umiri');
  const [testNumber, setTestNumber] = useState('14');
  const [testError, setTestError] = useState('');
  const [testResult, setTestResult] = useState<{ matches: boolean; expected: number; actual: number; name: string } | null>(null);
  const [wingIndex, setWingIndex] = useState(0);
  const [image, setImage] = useState<{ url: string; name: string } | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [toast, setToast] = useState('');
  const fileInput = useRef<HTMLInputElement>(null);
  const searchInput = useRef<HTMLInputElement>(null);

  const selected = people.find((person) => person.id === selectedId)!;
  const selectedCard = getPersonCard(selected, deck, useSequence);
  const displayPeople = mirrored ? [...people].reverse() : people;
  const savedSelected = notebook.saved.includes(selectedId);
  const query = search.trim().toLocaleLowerCase();
  const searchResults = searchEntries.filter((entry) => !query || `${entry.title} ${entry.keywords}`.toLocaleLowerCase().includes(query));
  const currentWing = wings[wingIndex];

  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(notebook));
      setStorageAvailable(true);
    } catch {
      setStorageAvailable(false);
    }
  }, [notebook]);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      const height = document.documentElement.scrollHeight - window.innerHeight;
      // Scroll decoration should not re-render every detailed SVG illustration.
      const progress = height > 0 ? Math.min(window.scrollY / height, 1) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;
      headerRef.current?.classList.toggle('is-scrolled', progress > 0.01);
      const current = [...navItems].reverse().find((item) => (document.getElementById(item.id)?.getBoundingClientRect().top ?? Infinity) <= 170);
      setActiveNav(current?.id || 'top');
      frame = 0;
    };
    const onScroll = () => { if (!frame) frame = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      elements.forEach((element) => element.classList.add('is-visible'));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.06 });
    elements.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const element = event.target as HTMLElement;
      const isTyping = ['INPUT', 'TEXTAREA', 'SELECT'].includes(element.tagName) || element.isContentEditable;
      if ((event.key === '/' && !isTyping) || (event.key.toLowerCase() === 'k' && (event.ctrlKey || event.metaKey))) {
        event.preventDefault();
        setNotesOpen(false); setWingsOpen(false); setFrameOpen(false); setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    if (searchOpen) window.setTimeout(() => searchInput.current?.focus(), 50);
  }, [searchOpen]);

  useEffect(() => {
    if (!(searchOpen || notesOpen || wingsOpen || frameOpen)) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = previous; };
  }, [searchOpen, notesOpen, wingsOpen, frameOpen]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(''), 3600);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function openSource(id: number) {
    setSourceFilter('all');
    scrollToSection(`source-${id}`);
  }

  function toggleSaved(id: PersonId) {
    const isSaved = notebook.saved.includes(id);
    setNotebook((previous) => ({ ...previous, saved: isSaved ? previous.saved.filter((item) => item !== id) : [...previous.saved, id] }));
    setToast(isSaved ? '已从研究笔记移除这条解读' : '已将这条解读加入研究笔记');
  }

  function validateAnchor(event: FormEvent) {
    event.preventDefault();
    const actual = Number(testNumber);
    if (testNumber.trim() === '' || !Number.isInteger(actual) || actual < 0 || actual > 21) {
      setTestError('请输入 0 至 21 之间的整数牌号。'); setTestResult(null); return;
    }
    const person = people.find((item) => item.id === testPerson)!;
    const expected = solveSequence()[person.index];
    setTestResult({ matches: actual === expected, expected, actual, name: person.shortName });
    setTestError('');
  }

  function addImage(file?: File) {
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 8 * 1024 * 1024) {
      setUploadError('请选择 JPG、PNG 或 WebP 图片，大小不超过 8MB。'); return;
    }
    setUploadError('');
    const reader = new FileReader();
    reader.onload = () => { if (typeof reader.result === 'string') setImage({ url: reader.result, name: file.name }); };
    reader.onerror = () => setUploadError('图片读取失败，请重新选择文件。');
    reader.readAsDataURL(file);
  }

  function makeSummary() {
    return `Ave Mujica / 站位与塔罗研究\n\n沿用题设：丰川祥子 XII 倒吊人、三角初华 X 命运之轮。\n若额外假设同一牌制、站位序号与牌号线性对应，则从左至右为：海铃 XVI 高塔、若麦 XIV 节制、祥子 XII 倒吊人、初华 X 命运之轮、睦 VIII ${deck === 'rws' ? '力量（韦特）' : '正义（马赛传统）'}。\n这是一条条件性映射，不是官方确证。两点可拟合规则，第三个独立锚点才能检验规则。\n围绕 XII 的局部对称不等于整副 0-21 大阿尔卡那的折叠。海铃双翼需要完整构图复核；X 交叉光与不确定的亮度不足以锁定数字编码。\n骑士称谓不等于正式授封：第13话海铃与若麦明确受封，但初华与睦也被称作骑士。\n未取得你描述的舞台原始帧；本页的插画与示意不作为证据。`;
  }

  function exportNotebook() {
    const savedText = notebook.saved.map((id) => {
      const person = people.find((item) => item.id === id)!;
      return `### ${person.name}\n${person.summary}\n\n支持：${person.support}\n\n限制：${person.limitation}\n\n候选：${person.alternatives}\n\n判断：${person.verdict}\n`;
    }).join('\n');
    const text = `# Ave Mujica 研究笔记\n\n${makeSummary()}\n\n## 当前实验设置\n牌制：${deck === 'rws' ? '韦特 RWS' : '马赛传统'}\n等差假设：${useSequence ? '开启' : '关闭，只保留题设锚点'}\n\n## 我的观察\n${notebook.text || '尚未记录'}\n\n## 收藏的解读\n${savedText || '尚未收藏'}\n\n## 个人复核进度\n${verificationTasks.map((task, index) => `- [${notebook.tasks[index] ? 'x' : ' '}] ${task}`).join('\n')}\n\n勾选为个人记录，不代表网页自动核实。\n原始帧备注：${notebook.frameCaption || '未记录'}\n截图仅在本次浏览会话中保留，未包含于此文件。\n\n## 来源\n${sources.map((source) => `${source.id}. ${source.title}\n${source.url}`).join('\n\n')}`;
    const url = URL.createObjectURL(new Blob([text], { type: 'text/markdown;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url; link.download = 'Ave-Mujica-研究笔记.md'; link.hidden = true;
    document.body.appendChild(link); link.click(); link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setToast('研究笔记已导出为 Markdown');
  }

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(makeSummary());
      setToast('已复制研究摘要与结论边界');
    } catch {
      setNotesOpen(true); setToast('此环境不支持剪贴板，可在笔记中导出研究摘要');
    }
  }

  return <>
    <a className="skip-link" href="#positions">跳转到站位实验</a>
    <header className="site-header" ref={headerRef}>
      <div className="reading-progress" ref={progressRef} style={{ transform: 'scaleX(0)' }} aria-hidden="true" />
      <div className="header-inner">
        <a className="wordmark" href="#top" aria-label="Mujica Archive 研究首页" onClick={() => setMobileMenu(false)}><BrandMark /><span><strong>Mujica<span className="wordmark-dot">.</span></strong><small>THE RESEARCH ARCHIVE</small></span></a>
        <nav className={mobileMenu ? 'main-nav is-open' : 'main-nav'} aria-label="主导航">{navItems.map((item) => <a key={item.id} className={activeNav === item.id ? 'active' : ''} href={`#${item.id}`} aria-current={activeNav === item.id ? 'location' : undefined} onClick={() => setMobileMenu(false)}>{item.label}</a>)}</nav>
        <div className="header-actions">
          <button className="search-trigger" onClick={() => { setSearch(''); setSearchOpen(true); }} aria-label="检索研究内容"><Icon name="search" size={17} /><span>检索</span><kbd>/</kbd></button>
          <span className="header-divider" />
          <button className="notes-trigger" onClick={() => setNotesOpen(true)}><Icon name="bookmark" size={17} /><span>我的笔记</span>{notebook.saved.length > 0 && <small>{notebook.saved.length}</small>}</button>
          <button className="menu-trigger icon-button" onClick={() => setMobileMenu(!mobileMenu)} aria-expanded={mobileMenu} aria-label={mobileMenu ? '收起导航' : '展开导航'}><Icon name={mobileMenu ? 'close' : 'menu'} /></button>
        </div>
      </div>
    </header>

    <main>
      <section className="hero" id="top" aria-labelledby="hero-title">
        <img className="hero-image" src="/images/mujica-theatre.jpg" alt="五位假面乐手与交叉灯光的哥特剧场概念插画，非原作截图" fetchPriority="high" />
        <div className="hero-shade" /><div className="hero-grain" />
        <div className="shell hero-inner"><div className="hero-copy">
          <p className="hero-eyebrow"><span />BEHIND THE MASQUERADE</p>
          <h1 id="hero-title">Ave Mujica</h1>
          <h2>光柱交汇处，<br />命运如何排列？</h2>
          <p className="hero-description">从五人的舞台站位出发，检验一条关于塔罗的假说。<br className="desktop-break" />让漂亮的联想，走向有依据的推理。</p>
          <div className="hero-actions"><a className="button button-primary" href="#positions">开启站位实验<Icon name="arrow" size={17} /></a><a className="hero-secondary" href="#analysis">阅读推理<Icon name="down" size={16} /></a></div>
        </div></div>
      </section>

      <div className="editorial-line shell"><span>AN ORIGINAL SERIES STUDY</span><p>关于站位、光柱，以及尚未被锁定的五张牌。</p><span className="editorial-note">原作研究 / 非官方推测</span></div>

      <section className="positions-section shell reveal" id="positions" aria-labelledby="positions-heading">
        <div className="section-topline"><div><SectionLabel number="01" english="THE POSITIONS" /><h2 id="positions-heading">五个站位，一条可能的牌序。</h2><p className="section-description">保留祥子 XII 与初华 X 两个锚点，看看其余三张牌需要什么额外假设。</p></div><div className="stage-options">
          <label className="deck-select"><span>牌制</span><select value={deck} onChange={(event) => setDeck(event.target.value as Deck)} aria-label="选择塔罗牌制"><option value="rws">韦特 RWS</option><option value="marseille">马赛传统</option></select><Icon name="chevron" size={13} /></label>
          <button className={`mirror-button ${mirrored ? 'is-active' : ''}`} onClick={() => setMirrored(!mirrored)} aria-pressed={mirrored} title="只改变观看方向，不改变人物与牌号的关系"><Icon name="mirror" size={17} /><span>镜像视角</span></button>
        </div></div>

        <div className="stage-scroll"><div className="stage">
          <svg className="beam-layer" viewBox="0 0 1120 390" preserveAspectRatio="none" fill="none" aria-hidden="true">
            <defs>{displayPeople.filter((person) => person.id !== 'sakiko').map((person) => <linearGradient key={person.id} id={`beam-${person.id}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={person.color} stopOpacity=".025" /><stop offset=".46" stopColor={person.color} stopOpacity=".18" /><stop offset="1" stopColor={person.color} stopOpacity="0" /></linearGradient>)}</defs>
            {displayPeople.map((person, index) => person.id !== 'sakiko' && <path key={person.id} d={`M${112 + index * 224 - 10} 0h20l34 340h-88Z`} fill={`url(#beam-${person.id})`} />)}
            <g className="cross-beams"><path d="M348 0 772 410M772 0 348 410" stroke="#cfb49a" strokeWidth="11" opacity=".07" /><path d="M348 0 772 410M772 0 348 410" stroke="#cfb49a" strokeWidth="1.2" opacity=".36" /></g>
            <path d="M25 348c200-22 358-12 535-9s353-14 535 9" stroke="#957c76" strokeWidth=".6" opacity=".35" />
          </svg>
          <ol className="stage-people">{displayPeople.map((person, index) => {
            const card = getPersonCard(person, deck, useSequence);
            return <li key={person.id} className={`stage-person ${selectedId === person.id ? 'is-selected' : ''}`} style={{ '--member-color': person.color, '--entrance-delay': `${index * 65}ms` } as CSSProperties}>
              <button className="tarot-choice" onClick={() => setSelectedId(person.id)} aria-pressed={selectedId === person.id} aria-label={`${person.name}：${card.roman} ${card.name}，查看推理`}>
                <span className="tarot-face"><span className="tarot-numeral">{card.roman}</span><TarotArt kind={card.art} /><span className="tarot-title">{card.name}</span><span className="tarot-english">{card.english}</span><span className="tarot-corner corner-tl" /><span className="tarot-corner corner-tr" /><span className="tarot-corner corner-bl" /><span className="tarot-corner corner-br" /></span>
                <span className="member-name"><i />{person.name}</span><span className="member-latin">{person.latin}</span><span className={`assignment-type ${person.anchor !== undefined ? 'is-anchor' : ''}`}>{person.anchor !== undefined ? '题设锚点' : useSequence ? '条件推导' : '保留未知'}</span>
              </button>
            </li>;
          })}</ol>
        </div></div>
        <div className="stage-caption"><span>{mirrored ? '镜像观看，人物与牌号的对应关系不变' : '从左至右，沿用你描述的舞台顺序'}</span><span>点击牌面，查看推理依据<Icon name="arrow" size={13} /></span></div>
        <div className="hypothesis-bar">
          <button className="hypothesis-switch" role="switch" aria-checked={useSequence} onClick={() => setUseSequence(!useSequence)}><span className={`switch-track ${useSequence ? 'is-on' : ''}`}><span /></span><span><strong>加入等差假设</strong><small>每相邻一位，牌号减 2</small></span></button>
          <div className="hypothesis-result" aria-live="polite"><span className="formula">{useSequence ? 'n(i) = 12 - 2(i - 2)' : 'XII + X, three open questions'}</span><span>{useSequence ? '规则成立时得到的候选，不是官方对应。' : '仅保留两个锚点，其余三人仍不可确定。'}</span></div>
          <div className="evidence-key"><span><i className="anchor-dot" />题设锚点</span><span><i className="candidate-dot" />条件推导</span></div>
        </div>
        <div className="selected-insight" key={`${selectedId}-${deck}-${useSequence}`}><div className="insight-label"><span className="insight-roman">{selectedCard.roman}</span><div><strong>{selected.name}</strong><span>{selected.anchor !== undefined ? '沿用题设，继续推演' : useSequence ? '由位置规则外推' : '不加入规则，保留未知'}</span></div></div><p>{selected.summary}</p><a href="#characters" className="text-link">展开解读<Icon name="arrow" size={15} /></a></div>
        <p className="visual-disclaimer">舞台与牌图均为示意，非原作截图。绿色暂归睦；原始光柱亮度尚未逐帧核实。</p>
      </section>

      <section className="analysis-section" id="analysis" aria-labelledby="analysis-heading"><div className="shell analysis-layout reveal">
        <aside className="analysis-aside"><SectionLabel number="02" english="THE REASONING" /><h2 id="analysis-heading">算得出来，<br />还不能算作答案。</h2><p>最简的数列模型值得保留。真正的下一步，是让它承担能被推翻的预测。</p><div className="aside-rule" /><p className="aside-quote">“数学上的唯一解，<br />不等于原作的唯一读法。”</p><span className="aside-footnote">结论边界 / 不用概率包装猜测</span></aside>
        <div className="reasoning-list">
          <div className="reasoning-intro"><span className="red-kicker">先说结论</span><p><strong>16 - 14 - 12 - 10 - 8 是自洽的条件模型。</strong><br />它的薄弱点不在计算，而在“站位为何必须按这条规则编码”。</p></div>
          {reasoning.map((item, index) => <details key={item.id} id={`reason-${item.id}`} className="reasoning-item" open={openedReasons.includes(item.id)} onToggle={(event) => {
            const isOpen = event.currentTarget.open;
            setOpenedReasons((previous) => isOpen === previous.includes(item.id) ? previous : isOpen ? [...previous, item.id] : previous.filter((id) => id !== item.id));
          }}>
            <summary><span className="reason-number">{String(index + 1).padStart(2, '0')}</span><div><span className="reason-category">{item.label}</span><h3>{item.title}</h3></div><Icon name="plus" size={18} className="details-icon" /></summary>
            <div className="reasoning-body">{item.paragraphs.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
              {item.id === 'difference' && <>
                <div className="sequence-proof" aria-label="在等差假设下，五人牌号为16、14、12、10、8">{solveSequence().map((number, i) => <div key={number} className={i === 2 || i === 3 ? 'known' : ''}><span>{number}</span><small>{people[i].shortName}</small>{i < 4 && <i>- 2</i>}</div>)}</div>
                <div className="anchor-test"><h4>用第三个锚点，检验这条规则。</h4><p>假如你从独立画面确认了另一张牌，它与模型相容吗？</p>
                  <form onSubmit={validateAnchor} className="anchor-form"><label><span>人物</span><select value={testPerson} onChange={(event) => { setTestPerson(event.target.value as PersonId); setTestResult(null); }}>{people.filter((person) => person.anchor === undefined).map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}</select></label><label><span>独立证据的牌号</span><input type="number" min="0" max="21" step="1" required value={testNumber} onChange={(event) => { setTestNumber(event.target.value); setTestResult(null); setTestError(''); }} aria-describedby="anchor-result" /></label><button type="submit" className="button button-outline">检验假设<Icon name="arrow" size={15} /></button></form>
                  <div id="anchor-result" aria-live="polite">{testError && <p className="test-result conflict">{testError}</p>}{testResult && <p className={`test-result ${testResult.matches ? 'compatible' : 'conflict'}`}><strong>{testResult.matches ? '相容，但不是确证。' : '与当前规则不相容。'}</strong>{testResult.matches ? `模型也预测${testResult.name}为 ${toRoman(testResult.expected)}（${testResult.expected}）；还需要检查这份证据是否真正独立。` : `模型预测${testResult.name}为 ${toRoman(testResult.expected)}（${testResult.expected}），而你输入的是 ${toRoman(testResult.actual)}（${testResult.actual}）。若后者被独立证实，应放弃整体等差分配，而不是再补一条折叠规则。`}</p>}</div>
                </div>
              </>}
              <div className="inline-citations">参照<SourceRefs onNavigate={openSource} ids={item.id === 'knights' ? [1, 2] : item.id === 'brightness' ? [6] : item.id === 'difference' ? [4, 5] : [4]} /></div>
            </div>
          </details>)}
        </div>
      </div></section>

      <section className="characters-section shell reveal" id="characters" aria-labelledby="characters-heading">
        <div className="section-topline"><div><SectionLabel number="03" english="THE CHARACTERS" /><h2 id="characters-heading">每个人，都需要独立的线索。</h2><p className="section-description">把位置外推、图像意象与原作叙事分开，再看它们是否真正指向同一张牌。</p></div><span className="section-side-note">五个角色 / 不强行定牌</span></div>
        <div className="character-tabs" role="tablist" aria-label="选择人物解读">{people.map((person, index) => <button key={person.id} id={`tab-${person.id}`} className={selectedId === person.id ? 'active' : ''} role="tab" aria-selected={selectedId === person.id} aria-controls="character-panel" tabIndex={selectedId === person.id ? 0 : -1} onClick={() => setSelectedId(person.id)} onKeyDown={(event) => {
          let nextIndex = index;
          if (event.key === 'ArrowRight') nextIndex = (index + 1) % people.length;
          else if (event.key === 'ArrowLeft') nextIndex = (index + people.length - 1) % people.length;
          else if (event.key === 'Home') nextIndex = 0;
          else if (event.key === 'End') nextIndex = people.length - 1;
          else return;
          event.preventDefault(); setSelectedId(people[nextIndex].id); document.getElementById(`tab-${people[nextIndex].id}`)?.focus();
        }}>{person.name}<small>{person.latin}</small>{notebook.saved.includes(person.id) && <Icon name="bookmark" size={12} />}</button>)}</div>
        <div className="character-panel" id="character-panel" role="tabpanel" aria-labelledby={`tab-${selectedId}`}>
          <div className="character-portrait" key={`${selectedId}-${deck}-${useSequence}`}><span className="profile-latin">{selected.latin}</span><h3>{selected.name}</h3><div className="profile-art"><span>{selectedCard.roman}</span><TarotArt kind={selectedCard.art} /></div><div className="profile-card-name">{selectedCard.name}<span>{selected.anchor !== undefined ? '题设锚点' : useSequence ? '站位候选' : '牌号未定'}</span></div><p className="profile-role">舞台关系：{selected.role}</p><button className={`button button-outline save-button ${savedSelected ? 'saved' : ''}`} onClick={() => toggleSaved(selectedId)} aria-pressed={savedSelected}><Icon name={savedSelected ? 'check' : 'bookmark'} size={16} />{savedSelected ? '已加入笔记' : '保存这条解读'}</button></div>
          <div className="character-reading" key={selectedId}><h4>{selected.headline}</h4><p className="character-lede">{selected.summary}</p>{selectedId === 'mutsumi' && deck === 'marseille' && <p className="deck-notice">当前选用马赛传统，VIII 为正义。下文的力量类比只适用于韦特牌序。</p>}
            <dl className="evidence-reading"><div><dt>能核对什么</dt><dd>{selected.evidence}</dd></div><div><dt>为何相容</dt><dd>{selected.support}</dd></div><div><dt>哪里不足</dt><dd>{selected.limitation}</dd></div><div><dt>竞争解释</dt><dd>{selected.alternatives}</dd></div></dl>
            <div className="profile-verdict"><span>暂定判断</span><p>{selected.verdict}</p></div><div className="profile-reading-footer"><span>材料参照<SourceRefs onNavigate={openSource} ids={selected.sources} /></span>{selectedId === 'umiri' && <button className="text-link" onClick={() => setWingsOpen(true)}>对照六种翼状图像<Icon name="external" size={14} /></button>}</div>
          </div>
        </div>
      </section>

      <section className="verification-section" id="verification" aria-labelledby="verification-heading"><div className="shell reveal">
        <SectionLabel number="04" english="THE NEXT FRAME" /><h2 id="verification-heading">下一帧，比下一条联想更重要。</h2><p className="section-description">把待验证的问题留下。勾选只记录你的复核进度，不代表网页已经确认。</p>
        <div className="verification-layout"><div className="verification-checklist">{verificationTasks.map((task, index) => <label key={task} className={notebook.tasks[index] ? 'task is-complete' : 'task'}><input type="checkbox" checked={notebook.tasks[index]} onChange={(event) => setNotebook((previous) => ({ ...previous, tasks: previous.tasks.map((checked, i) => i === index ? event.target.checked : checked) }))} /><span className="task-checkbox"><Icon name="check" size={13} /></span><span className="task-number">0{index + 1}</span><span>{task}</span></label>)}<button className="text-link checklist-note" onClick={() => setNotesOpen(true)}>在研究笔记里记下你的观察<Icon name="arrow" size={14} /></button></div>
          <div className="frame-upload" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addImage(event.dataTransfer.files[0]); }}>
            <input ref={fileInput} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="选择舞台原始截图" onChange={(event) => { addImage(event.target.files?.[0]); event.target.value = ''; }} />
            {image ? <><div className="frame-preview-heading"><span>本次会话的原始帧</span><button onClick={() => setImage(null)} className="text-link">移除</button></div><button className="frame-preview" onClick={() => setFrameOpen(true)} aria-label="放大查看上传的舞台截图"><img src={image.url} alt={notebook.frameCaption || `用户选择的舞台截图：${image.name}`} /><span>点击放大<Icon name="external" size={12} /></span></button><label className="frame-caption-input"><span>话数与时间点</span><input value={notebook.frameCaption} placeholder="例如：第 13 话 / 18:42（请自行核对）" onChange={(event) => setNotebook((previous) => ({ ...previous, frameCaption: event.target.value }))} /></label><p className="upload-privacy">图片未上传服务器，刷新后需重新选择。备注会存入笔记。</p></> : <div className="upload-empty"><Icon name="upload" size={25} /><h3>补一张舞台原始帧。</h3><p>手动比对构图，不自动识别或推断牌义。</p><button className="button button-outline" onClick={() => fileInput.current?.click()}>选择截图<Icon name="plus" size={14} /></button><span>也可拖入 / JPG、PNG、WebP / 最大 8MB</span></div>}
            {uploadError && <p className="upload-error" role="alert">{uploadError}</p>}
          </div>
        </div>
      </div></section>

      <section className="sources-section shell reveal" id="sources" aria-labelledby="sources-heading">
        <div className="section-topline"><div><SectionLabel number="05" english="THE SOURCE INDEX" /><h2 id="sources-heading">每一步推理，都应有迹可循。</h2><p className="section-description">剧情资料用于核对发生了什么，塔罗参照用于比对图像；两者都不替代创作意图的证据。</p></div></div>
        <div className="source-filters" role="group" aria-label="筛选资料类型">{[{ id: 'all', label: '全部资料' }, { id: 'story', label: '原作与主创' }, { id: 'tarot', label: '塔罗参照' }].map((filter) => <button key={filter.id} className={sourceFilter === filter.id ? 'active' : ''} aria-pressed={sourceFilter === filter.id} onClick={() => setSourceFilter(filter.id)}>{filter.label}</button>)}</div>
        <div className="source-list">{sources.filter((source) => sourceFilter === 'all' || source.category === sourceFilter).map((source) => <a key={source.id} className="source-row" id={`source-${source.id}`} href={source.url} target="_blank" rel="noreferrer"><span className="source-number">0{source.id}</span><span className="source-type">{source.type}</span><div><h3>{source.title}</h3><p>{source.description}</p><span className="source-author">{source.author}</span></div><Icon name="external" size={17} /></a>)}</div>
        <p className="source-boundary">总纲与逐话记录部分共享底稿，不算两份独立证据。本次未取得你描述的光柱原始帧，也未取得官方五人塔罗对应表。</p>
      </section>

      <section className="closing-section" aria-labelledby="closing-heading"><div className="shell closing-inner"><BrandMark /><div><span className="eyebrow">KEEP THE QUESTION OPEN</span><h2 id="closing-heading">保留漂亮的假说，也保留推翻它的余地。</h2><p>目前能够确定的是推导的条件，尚不能确定的是原作的完整对应。</p></div><div className="closing-actions"><a className="text-link" href="/research/ave-mujica-tarot.md" download="Ave-Mujica-塔罗推理分析.md"><Icon name="download" size={16} />下载完整分析</a><button className="text-link" onClick={copySummary}><Icon name="copy" size={16} />复制研究摘要</button></div></div></section>
    </main>

    <footer className="site-footer shell"><div><span className="footer-wordmark">Mujica Archive.</span><p>献给愿意再看一帧的人。</p></div><div className="footer-disclaimers"><p>非官方原作研究，包含 TV 动画剧情讨论；不引入跨界联动设定。</p><p>封面为 AI 概念插画，牌图与舞台均为自绘示意，不作为原作证据。</p></div><a href="#top" className="back-to-top" aria-label="返回页面顶部"><Icon name="down" size={16} /></a></footer>

    <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="检索研究内容" className="search-modal">
      <label className="search-field"><Icon name="search" /><input ref={searchInput} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="角色、牌名、光柱，或一个待验证的线索..." aria-label="搜索关键词" autoComplete="off" /><kbd>ESC</kbd></label><p className="search-meta">{query ? `找到 ${searchResults.length} 条相关内容` : '从一个人物，或一个问题开始'}</p>
      <div className="search-results">{searchResults.slice(0, query ? 12 : 7).map((entry) => <button key={entry.title} onClick={() => { if (entry.person) setSelectedId(entry.person); if (entry.target.startsWith('reason-')) setOpenedReasons((previous) => [...new Set([...previous, entry.target.replace('reason-', '')])]); setSearchOpen(false); scrollToSection(entry.target); }}><div><strong>{entry.title}</strong><p>{entry.description}</p></div><Icon name="arrow" size={16} /></button>)}{searchResults.length === 0 && <div className="empty-search"><h3>这条线索还没有收录。</h3><p>试试“翅膀”“骑士”“折叠”，或把新观察记入笔记。</p><button className="text-link" onClick={() => setSearch('')}>清空关键词</button></div>}</div>
    </Modal>

    <Modal open={notesOpen} onClose={() => setNotesOpen(false)} title="我的研究笔记" className="notes-modal">
      <div className="notebook-intro"><p>记下新的画面、反例与尚未解决的问题。</p><span>{storageAvailable ? '自动保存在当前浏览器' : '浏览器存储不可用，请及时导出'}</span></div><label className="notebook-field"><span>我的观察</span><textarea value={notebook.text} onChange={(event) => setNotebook((previous) => ({ ...previous, text: event.target.value }))} placeholder="例如：海铃的购物袋是否真的形成双翼？还有双杯、号角或其他独特物件吗？请记下话数和时间点。" rows={6} /></label>
      <div className="saved-reading"><h3>已保存的解读<span>{notebook.saved.length}</span></h3>{notebook.saved.length === 0 ? <p className="notebook-empty">在人物解读中点击“保存这条解读”，即可把它加入这里。</p> : notebook.saved.map((id) => { const person = people.find((item) => item.id === id)!; return <div key={id} className="saved-row"><button onClick={() => { setSelectedId(id); setNotesOpen(false); scrollToSection('characters'); }}><strong>{person.name}</strong><span>{person.headline}</span></button><button className="icon-button" onClick={() => toggleSaved(id)} aria-label={`从笔记移除${person.name}`}><Icon name="close" size={16} /></button></div>; })}</div>
      <div className="notebook-actions"><span>导出包含摘要、收藏解读、复核进度与来源。</span><button className="button button-primary" onClick={exportNotebook}><Icon name="download" size={16} />导出笔记 .md</button></div>
    </Modal>

    <Modal open={wingsOpen} onClose={() => setWingsOpen(false)} title="翅膀不是唯一识别码" className="wings-modal">
      <p className="wing-modal-intro">以下为牌面要素示意，非动画画面。请用翼型、物件与构图一起辨识。</p><div className="wing-tabs" role="tablist" aria-label="翼状图像候选">{wings.map((wing, index) => <button key={wing.roman} id={`wing-tab-${index}`} role="tab" aria-selected={wingIndex === index} aria-controls="wing-panel" tabIndex={wingIndex === index ? 0 : -1} className={wingIndex === index ? 'active' : ''} onClick={() => setWingIndex(index)} onKeyDown={(event) => {
        let nextIndex = index;
        if (event.key === 'ArrowRight') nextIndex = (index + 1) % wings.length;
        else if (event.key === 'ArrowLeft') nextIndex = (index + wings.length - 1) % wings.length;
        else if (event.key === 'Home') nextIndex = 0;
        else if (event.key === 'End') nextIndex = wings.length - 1;
        else return;
        event.preventDefault(); setWingIndex(nextIndex); document.getElementById(`wing-tab-${nextIndex}`)?.focus();
      }}>{wing.roman}<span>{wing.name}</span></button>)}</div>
      <div className="wing-comparison" id="wing-panel" role="tabpanel" aria-labelledby={`wing-tab-${wingIndex}`}><div className="wing-illustration"><span>{currentWing.roman}</span><TarotArt kind={currentWing.art} /></div><div><span className="red-kicker">识别要素</span><h3>{currentWing.name}</h3><p>{currentWing.clue}</p><div className="wing-limit"><span>仍需注意</span><p>{currentWing.limit}</p></div><a className="text-link" href={currentWing.url} target="_blank" rel="noreferrer">查看历史牌面与说明<Icon name="external" size={14} /></a></div></div><p className="wing-bottom-line">对比：韦特 XVI 高塔的主体没有双翼。如果双翼确实是牌面引用，应保留对等差模型的质疑。</p>
    </Modal>

    <Modal open={frameOpen && !!image} onClose={() => setFrameOpen(false)} title="原始帧 · 手动复核" className="frame-modal">{image && <><img className="full-frame" src={image.url} alt={notebook.frameCaption || image.name} /><p className="full-frame-caption">{notebook.frameCaption || image.name}</p><p className="upload-privacy">这是你选择的图片。网页未自动验证其出处、亮度或塔罗对应。</p></>}</Modal>
    {toast && <div className="toast" role="status"><Icon name="check" size={16} /><span>{toast}</span></div>}
  </>;
}
