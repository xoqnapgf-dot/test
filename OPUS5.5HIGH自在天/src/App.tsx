import { useEffect, useMemo, useRef, useState } from 'react';
import { marked } from 'marked';
import reportMd from './report.generated.md?raw';

const FILE_NAME = '【10.25】犄角生物（自在天）衡天定级.md';
const RELATIVE_MD = '犄角生物（自在天）衡天定级_相对路径版.md';

type Heading = { id: string; text: string; level: number };

const LADDER: { name: string; grade: string; floor: string; tone: string; top?: boolean }[] = [
  { name: '犄角生物', grade: '天·下 · 层级式〔下〕', floor: '外·一〔下〕', tone: '#3a2d4f', top: true },
  { name: '岛', grade: '天·下 · 结构位置〔下〕', floor: '外·一〔下〕', tone: '#4a3b63' },
  { name: '大胖球', grade: '外·二 · 掌控式〔实〕', floor: '外·三〔实〕', tone: '#335c5a' },
  { name: '金身罗汉（道人）', grade: '外·门 · 掌控式〔下〕', floor: '外·门〔实〕', tone: '#7a6a3a' },
  { name: '考察队', grade: '外·门 · 结构位置〔实〕', floor: '外·门〔实〕', tone: '#7a6a3a' },
  { name: '小圆球', grade: '外·门 · 结构位置〔实〕', floor: '外·门〔实〕', tone: '#7a6a3a' },
];

function downloadReport() {
  const blob = new Blob([reportMd], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = FILE_NAME;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function DownloadButton({ compact = false }: { compact?: boolean }) {
  return (
    <button
      onClick={downloadReport}
      className={`group inline-flex shrink-0 items-center gap-2 whitespace-nowrap rounded-full bg-[#8a5a1c] text-[#fbf6ea] shadow-[0_6px_20px_-8px_rgba(138,90,28,.8)] transition hover:bg-[#6f4813] active:scale-[.98] ${
        compact ? 'px-4 py-2 text-sm' : 'px-6 py-3 text-base'
      }`}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </svg>
      {compact ? (
        <>
          <span className="sm:hidden">下载</span>
          <span className="hidden sm:inline">下载 Markdown 报告</span>
        </>
      ) : (
        '下载 Markdown 报告'
      )}
    </button>
  );
}

export default function App() {
  const html = useMemo(() => marked.parse(reportMd, { gfm: true, async: false }) as string, []);
  const articleRef = useRef<HTMLElement>(null);
  const [headings, setHeadings] = useState<Heading[]>([]);
  const [active, setActive] = useState('');
  const [progress, setProgress] = useState(0);
  const [tocOpen, setTocOpen] = useState(false);

  useEffect(() => {
    const el = articleRef.current;
    if (!el) return;
    const list: Heading[] = [];
    el.querySelectorAll('h2, h3').forEach((h, i) => {
      const id = `sec-${i}`;
      h.id = id;
      list.push({ id, text: h.textContent || '', level: h.tagName === 'H2' ? 2 : 3 });
    });
    el.querySelectorAll('a[href^="http"]').forEach((a) => {
      a.setAttribute('target', '_blank');
      a.setAttribute('rel', 'noopener noreferrer');
    });
    el.querySelectorAll('img').forEach((img) => {
      img.setAttribute('loading', 'lazy');
      img.setAttribute('decoding', 'async');
    });
    el.querySelectorAll('table').forEach((t) => {
      if (t.parentElement?.classList.contains('table-wrap')) return;
      const wrap = document.createElement('div');
      wrap.className = 'table-wrap';
      t.parentNode?.insertBefore(wrap, t);
      wrap.appendChild(t);
    });
    setHeadings(list);
  }, [html]);

  useEffect(() => {
    const onScroll = () => {
      const el = articleRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const total = el.offsetHeight - window.innerHeight;
      setProgress(Math.min(1, Math.max(0, -rect.top / Math.max(1, total))));
      let cur = '';
      for (const h of headings) {
        const node = document.getElementById(h.id);
        if (node && node.getBoundingClientRect().top < 120) cur = h.id;
      }
      setActive(cur);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [headings]);

  const jump = (id: string) => {
    const node = document.getElementById(id);
    if (node) window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - 76, behavior: 'smooth' });
    setTocOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#f3eee3] text-[#1f2433]">
      {/* 顶栏 */}
      <div className="fixed inset-x-0 top-0 z-40 border-b border-[#d9ceb5]/70 bg-[#f6f1e6]/85 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-[1320px] items-center justify-between gap-3 px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[#8a5a1c]/60 text-[#8a5a1c]">⊙</span>
            <span className="truncate font-serif text-[15px] tracking-wide">衡天定级 · 犄角生物（《自在天》）</span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setTocOpen((v) => !v)} className="shrink-0 whitespace-nowrap rounded-full border border-[#c9b993] px-3 py-1.5 text-sm lg:hidden">
              目录
            </button>
            <DownloadButton compact />
          </div>
        </div>
        <div className="h-[2px] bg-[#8a5a1c] transition-[width] duration-150" style={{ width: `${progress * 100}%` }} />
      </div>

      {/* 封面 */}
      <header className="relative overflow-hidden pt-14">
        <div className="absolute inset-0">
          <img src="images/zzt_creature_islands.jpg" alt="" className="h-full w-full object-cover opacity-[.55] hero-drift" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#f3eee3]/30 via-[#f3eee3]/60 to-[#f3eee3]" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#f3eee3] via-[#f3eee3]/70 to-transparent" />
        </div>
        <div className="relative mx-auto grid max-w-[1320px] gap-10 px-4 pb-14 pt-16 md:px-8 md:pt-24 lg:grid-cols-[1.15fr_1fr]">
          <div className="fade-up">
            <p className="mb-4 text-sm tracking-[.35em] text-[#8a5a1c]">衡天⊙定级条目 · 第五版</p>
            <h1 className="font-serif text-4xl leading-tight md:text-6xl">
              犄角生物
              <span className="mt-2 block text-2xl text-[#5b5f6b] md:text-3xl">《自在天》</span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-8 text-[#3d4252]">
              “真的将我们这些岛当作台阶，一级一级踏着走了上去。”——全篇只有这一句写它登阶，但这一句之下，岛、大胖球、小圆球已经把整条无限层级逐级铺好。
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <DownloadButton />
              <a href={RELATIVE_MD} download className="rounded-full border border-[#c9b993] bg-[#fbf7ee]/80 px-5 py-3 text-sm text-[#3d4252] transition hover:border-[#8a5a1c]">
                相对路径版（配合 images 文件夹）
              </a>
            </div>
            <p className="mt-3 text-xs text-[#6b6f7a]">下载文件 UTF-8 编码，三张图已以 base64 内联，离线与任意平台均可显示。</p>
          </div>

          <div className="fade-up grid content-start gap-4 [animation-delay:.12s]">
            <div className="rounded-2xl border border-[#3a2d4f]/30 bg-[#fffaf0]/90 p-6 shadow-[0_20px_50px_-30px_rgba(31,36,51,.5)]">
              <p className="text-xs tracking-[.3em] text-[#6b6f7a]">综合量级</p>
              <p className="mt-2 font-serif text-3xl text-[#3a2d4f]">⊙天·下 · 层级式 · 〔下〕</p>
              <p className="mt-2 text-sm leading-7 text-[#3d4252]">论天下：不可达基数起至拉姆齐。越过多座彼此不可抵达的岛（每座岛均对幂集迭代与坍缩汇总封闭）。</p>
              <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div className="rounded-xl bg-[#f3eee3] p-3">
                  <p className="text-xs text-[#6b6f7a]">保底</p>
                  <p className="mt-1 font-serif text-lg text-[#2f4a5c]">⊙外·一〔下〕</p>
                </div>
                <div className="rounded-xl bg-[#f3eee3] p-3">
                  <p className="text-xs text-[#6b6f7a]">有表现维度</p>
                  <p className="mt-1 font-serif text-lg">域〔下〕· 性</p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-[#d9ceb5] bg-[#fffaf0]/80 p-5">
              <p className="mb-3 text-xs tracking-[.3em] text-[#6b6f7a]">全员定级（主档 / 保底）</p>
              <ol className="space-y-2">
                {LADDER.map((r, i) => (
                  <li key={r.name} className="flex items-center gap-3 text-sm">
                    <span className="h-7 w-1.5 shrink-0 rounded-full" style={{ background: r.tone, opacity: 1 - i * 0.1 }} />
                    <span className={`w-28 shrink-0 ${r.top ? 'font-bold text-[#3a2d4f]' : ''}`}>{r.name}</span>
                    <span className="flex-1 text-[#3d4252]">{r.grade}</span>
                    <span className="hidden text-xs text-[#6b6f7a] sm:inline">{r.floor}</span>
                  </li>
                ))}
              </ol>
              <p className="mt-3 text-xs leading-6 text-[#6b6f7a]">白发老头、自在天（世界本体）、学院校长不定战力级，理由见第六节。</p>
            </div>
          </div>
        </div>
      </header>

      {/* 正文 */}
      <div className="mx-auto grid max-w-[1320px] gap-10 px-4 pb-24 md:px-8 lg:grid-cols-[250px_minmax(0,1fr)]">
        <aside
          className={`${
            tocOpen ? 'fixed inset-x-4 top-20 z-30 max-h-[70vh] overflow-auto rounded-2xl border border-[#d9ceb5] bg-[#fbf7ee] p-4 shadow-2xl' : 'hidden'
          } lg:sticky lg:top-20 lg:block lg:max-h-[calc(100vh-6rem)] lg:overflow-auto lg:self-start lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none`}
        >
          <p className="mb-3 text-xs tracking-[.3em] text-[#6b6f7a]">目录</p>
          <nav className="space-y-0.5 border-l border-[#d9ceb5]">
            {headings.map((h) => (
              <button
                key={h.id}
                onClick={() => jump(h.id)}
                className={`block w-full -ml-px border-l-2 py-1 text-left text-[13px] leading-5 transition ${h.level === 3 ? 'pl-6 text-[12.5px]' : 'pl-3'} ${
                  active === h.id ? 'border-[#8a5a1c] text-[#8a5a1c]' : 'border-transparent text-[#5b5f6b] hover:text-[#1f2433]'
                }`}
              >
                {h.text}
              </button>
            ))}
          </nav>
          <div className="mt-6 lg:block">
            <DownloadButton compact />
          </div>
        </aside>

        <main className="min-w-0">
          <article ref={articleRef} className="report rounded-3xl border border-[#e2d8c2] bg-[#fffcf5] px-5 py-8 shadow-[0_30px_80px_-50px_rgba(31,36,51,.45)] md:px-12 md:py-12" dangerouslySetInnerHTML={{ __html: html }} />
          <div className="mt-8 flex flex-col items-center gap-3 text-center">
            <DownloadButton />
            <p className="text-xs text-[#6b6f7a]">页面所示内容即下载文件全文：{FILE_NAME}</p>
          </div>
        </main>
      </div>
    </div>
  );
}
