import { BookOpen, Layers, GitBranch, Users, ScrollText, ArrowRight, MousePointer2 } from 'lucide-react';
import { CHAPTERS, NOVEL_META } from '../novel';

interface Props {
  savedChapter: number;
  onStart: () => void;
  onReadChapter: (i: number) => void;
  onNav: (v: string) => void;
}

function countChars() {
  let n = 0;
  for (const c of CHAPTERS) for (const p of c.paras) n += p.replace(/^[>§✉]\s/, '').length;
  return n;
}

export default function Cover({ savedChapter, onStart, onReadChapter, onNav }: Props) {
  const chars = countChars();
  return (
    <div>
      {/* ============ HERO ============ */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src="images/study.jpg" alt="" className="w-full h-full object-cover sepia-img" />
          <div className="absolute inset-0" style={{ background: 'linear-gradient(100deg, rgba(16,12,6,0.88) 30%, rgba(16,12,6,0.55) 62%, rgba(16,12,6,0.30))' }} />
          <div className="absolute inset-x-0 bottom-0 h-40" style={{ background: 'linear-gradient(to top, var(--bg), transparent)' }} />
        </div>

        <div className="hidden lg:block absolute right-10 top-24 z-10 vertical-rl text-[#e8dcc0]/85 text-lg font-bold select-none" style={{ textShadow: '0 2px 12px rgba(0,0,0,0.7)' }}>
          衡天量级体系 · 第六版 · 英文本
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-24 pb-28 sm:pb-36 text-[#f3ead2]">
          <div className="rise flex items-center gap-3 mb-8">
            <span className="seal inline-flex items-center justify-center w-11 h-11 rounded-[4px] font-hand text-xl leading-none pt-0.5">衡天</span>
            <div className="text-[11px] sm:text-xs leading-relaxed tracking-[0.25em] text-[#e8dcc0]/85">
              世界线模拟 · 中篇小说<br />WORLDLINE SIMULATION
            </div>
          </div>

          <h1 className="rise rise-1 text-[44px] leading-[1.08] sm:text-7xl lg:text-[86px] font-black tracking-[0.06em]" style={{ textShadow: '0 4px 30px rgba(0,0,0,0.65)' }}>
            绝对无限<br />的误投
          </h1>
          <p className="rise rise-2 mt-6 text-lg sm:text-2xl tracking-[0.35em] text-[#efe3c2]">{NOVEL_META.subtitle}</p>

          <p className="rise rise-3 mt-8 max-w-[620px] text-[15px] sm:text-base leading-loose text-[#e9dfc6]/92">
            {NOVEL_META.premise}
          </p>

          <div className="rise rise-4 mt-10 flex flex-wrap items-center gap-3">
            <button
              onClick={onStart}
              className="group inline-flex items-center gap-2.5 px-7 py-3.5 rounded-sm font-bold tracking-widest text-[#f8efdb] shadow-xl transition hover:-translate-y-0.5"
              style={{ background: 'var(--accent)' }}
            >
              <BookOpen size={18} />
              {savedChapter > 0 ? `继续阅读 · ${CHAPTERS[savedChapter].no}` : '开始阅读'}
              <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
            </button>
            <button
              onClick={() => onNav('ladder')}
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-sm font-bold tracking-widest text-[#f3ead2] transition hover:-translate-y-0.5"
              style={{ border: '1px solid rgba(243,234,210,0.55)', background: 'rgba(20,15,8,0.35)', backdropFilter: 'blur(4px)' }}
            >
              <Layers size={17} /> 先看量级长廊
            </button>
          </div>

          <div className="rise rise-4 mt-12 flex flex-wrap gap-x-8 gap-y-2 text-[12px] tracking-[0.25em] text-[#e8dcc0]/80">
            <span>全十三章</span>
            <span>正文约 {Math.round(chars / 100) / 10} 万字</span>
            <span>时间跨度 1900 — 2026</span>
            <span>分歧度 0.000… → 0</span>
          </div>
        </div>
      </section>

      {/* ============ 那份文本 ============ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <div className="flex items-end justify-between gap-6 flex-wrap">
          <div>
            <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>THE MANUSCRIPT</div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-wide">他收到的那份文本</h2>
          </div>
          <p className="max-w-[520px] text-sm leading-loose" style={{ color: 'var(--ink2)' }}>
            一套为「论战」而写的战力评定体系：先立证据规则，再给从昆虫到神明的万物逐一称重。
            它真实存在——2026 年发布的《衡天量级体系》第六版及其同批定级文稿。小说只是假设：它的完整英译本，提前在 1900 年送到了一切的源头。
          </p>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 mt-8">
          {[
            { t: '从一只昆虫量起', d: '第一档是昆虫，5×10⁻⁵ 焦耳；往上砖、城、国、行星、恒星、星系，一路算到可观测宇宙的 8.0×10⁷⁷ 焦耳。每一位数字，都必须能指回原文与参照物。' },
            { t: '在 ℵ₀ 处换轨', d: '焦耳数到此为止。跨过可数无限这道门槛，比较的不再是能量，而是计数基数与结构序数：ℶ 的幂集迭代、大基数的一致性强度，直到与选择公理不相容的莱因哈特基数。' },
            { t: '没有最高的一档', d: '体系白纸黑字写明：不设「超越一切档位」的位置。宣称超越一切的，只记为「宣称」；记录止于最后一个真正展示了结构的档位。康托尔读到这里，在页边写下了第一个问题。' },
          ].map((c, i) => (
            <div key={i} className="rounded-sm p-6 transition hover:-translate-y-1 duration-300" style={{ background: 'var(--panel)', border: '1px solid var(--line)', boxShadow: '0 10px 30px -18px var(--shadow)' }}>
              <div className="font-latin text-3xl mb-3" style={{ color: 'var(--accent)' }}>{['5×10⁻⁵ J', 'ℵ₀', '∅'][i]}</div>
              <h3 className="font-black tracking-widest mb-2">{c.t}</h3>
              <p className="text-[13.5px] leading-loose" style={{ color: 'var(--ink2)' }}>{c.d}</p>
            </div>
          ))}
        </div>

        <button
          onClick={() => onNav('ladder')}
          className="group mt-6 w-full rounded-sm px-6 py-5 flex items-center justify-between gap-4 text-left transition hover:-translate-y-0.5"
          style={{ background: 'var(--panel2)', border: '1px dashed var(--line2)' }}
        >
          <span className="text-sm sm:text-[15px] leading-relaxed">
            <b>量级长廊</b>
            <span style={{ color: 'var(--ink2)' }}>　从「虫（5×10⁻⁵ J）」到「天·最（莱因哈特、伯克利）」的完整阶梯，并附康托尔在每一档旁边的模拟批注——他同意的、存疑的，和让他停了很久笔的。</span>
          </span>
          <ArrowRight className="shrink-0 transition-transform group-hover:translate-x-1" style={{ color: 'var(--accent)' }} />
        </button>
      </section>

      {/* ============ 目录 ============ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>CONTENTS</div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-wide mb-8">章节目录</h2>
        <div className="grid md:grid-cols-2 gap-x-10">
          {CHAPTERS.map((c, i) => (
            <button
              key={c.id}
              onClick={() => onReadChapter(i)}
              className="group flex items-baseline gap-4 py-3.5 text-left transition"
              style={{ borderBottom: '1px solid var(--line)' }}
            >
              <span className="text-[11px] tracking-[0.2em] shrink-0 w-14" style={{ color: 'var(--ink3)' }}>{c.no}</span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold text-[16px] group-hover:translate-x-1 transition-transform" style={{ color: 'var(--ink)' }}>
                  {c.title}
                  {i === savedChapter && savedChapter > 0 && (
                    <span className="ml-2 align-middle text-[10px] tracking-[0.2em] px-1.5 py-0.5 rounded-sm" style={{ background: 'var(--accent)', color: '#f8efdb' }}>读到此处</span>
                  )}
                </span>
                <span className="block text-[12px] mt-0.5 truncate" style={{ color: 'var(--ink3)' }}>{c.date}</span>
              </span>
              <ArrowRight size={15} className="shrink-0 opacity-0 group-hover:opacity-100 transition" style={{ color: 'var(--accent)' }} />
            </button>
          ))}
        </div>
      </section>

      {/* ============ 档案入口 ============ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20">
        <div className="text-[11px] tracking-[0.5em] mb-2" style={{ color: 'var(--accent)' }}>DOSSIER</div>
        <h2 className="text-2xl sm:text-3xl font-black tracking-wide mb-8">档案</h2>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { v: 'ladder', img: 'images/stairs.jpg', icon: Layers, t: '量级长廊', d: '三十六档完整阶梯与康托尔的逐档批注' },
            { v: 'timeline', img: 'images/halle.jpg', icon: GitBranch, t: '双时间线', d: '记录的历史，与这条世界线，逐年对照' },
            { v: 'people', img: 'images/cantor.jpg', icon: Users, t: '人物小传', d: '康托尔、娃莉、戴德金、希尔伯特、克尼格…' },
            { v: 'facts', img: 'images/window.jpg', icon: ScrollText, t: '史实与虚构', d: '哪些有出处，哪些是模拟——逐条交代' },
          ].map((c) => (
            <button
              key={c.v}
              onClick={() => onNav(c.v)}
              className="group text-left rounded-sm overflow-hidden transition hover:-translate-y-1 duration-300"
              style={{ background: 'var(--panel)', border: '1px solid var(--line)', boxShadow: '0 14px 34px -20px var(--shadow)' }}
            >
              <div className="h-36 overflow-hidden">
                <img src={c.img} alt="" className="w-full h-full object-cover sepia-img transition duration-500 group-hover:scale-105" loading="lazy" />
              </div>
              <div className="p-5">
                <div className="flex items-center gap-2 font-black tracking-widest">
                  <c.icon size={16} style={{ color: 'var(--accent)' }} /> {c.t}
                </div>
                <p className="mt-1.5 text-[13px] leading-relaxed" style={{ color: 'var(--ink2)' }}>{c.d}</p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* ============ 模拟规则 ============ */}
      <section className="max-w-6xl mx-auto px-5 sm:px-8 pt-16 sm:pt-20 pb-20">
        <div className="rounded-sm p-7 sm:p-10" style={{ background: 'var(--panel)', border: '1px solid var(--line)' }}>
          <div className="flex items-center gap-2 text-[11px] tracking-[0.5em] mb-6" style={{ color: 'var(--accent)' }}>
            <MousePointer2 size={13} /> 本次模拟的规则（先说在前头）
          </div>
          <div className="grid md:grid-cols-3 gap-8 text-[14px] leading-loose" style={{ color: 'var(--ink2)' }}>
            <p><b style={{ color: 'var(--ink)' }}>一、来历不问。</b>包裹没有寄件人，文稿没有作者——这件事在小说里不会有答案，正如在真实的 1900 年，它也不需要答案。重要的是一个人怎样读它。</p>
            <p><b style={{ color: 'var(--ink)' }}>二、分歧只进私人领域。</b>批注、书信、未寄出的草稿，可以有；但 1900 年的巴黎、1904 年的海德堡、1918 年 1 月 6 日，一律按记录原样发生。</p>
            <p><b style={{ color: 'var(--ink)' }}>三、史实与虚构分开存档。</b>小说里每一个真实的日期、会议与信件，档案中都注了出处；每一处拟作，也都标明是拟作。不确定处，照那份文稿的规矩——记〔缺〕。</p>
          </div>
        </div>
        <div className="mt-10 text-center text-[12px] tracking-[0.3em]" style={{ color: 'var(--ink3)' }}>
          ℵ — 希伯来字母表的第一个字母 · 既是「一」，也是新的开始
        </div>
      </section>
    </div>
  );
}
