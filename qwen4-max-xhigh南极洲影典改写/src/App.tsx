import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  chapters,
  volumes,
  world,
  characters,
  stats,
  diagnoses,
  mappings,
  motifs,
  references,
  suspensions,
  craft,
  futureArc,
  chapterMarkdown,
  ruleUsage,
} from './data'
import { ChapterDrawer, ChapterList } from './components/Chapters'
import { Spine } from './components/Spine'
import { Codex } from './components/Codex'
import { Notes } from './components/Notes'
import { Chip, Icon, Reveal, SectionHead, Spores, Toast, useLocal } from './components/ui'

const NAV = [
  { id: 'brief', label: '总纲' },
  { id: 'spine', label: '因果链' },
  { id: 'chapters', label: '卷与章' },
  { id: 'world', label: '世界规约' },
  { id: 'cast', label: '人物' },
  { id: 'notes', label: '改稿对照' },
]

function Mark({ className = 'h-7 w-7' }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} fill="none" aria-hidden="true">
      <path d="M20 4 L33.8 28 H6.2 Z" stroke="#b4657a" strokeWidth="1.3" />
      <path d="M20 12 L27.6 25.4 H12.4 Z" stroke="#e8b44a" strokeWidth="1" opacity=".85" />
      <circle cx="20" cy="21.4" r="3.1" stroke="#4fd8c4" strokeWidth="1.2" />
      <path d="M20 24.5 V36" stroke="#4fd8c4" strokeWidth="1" opacity=".6" />
    </svg>
  )
}

function buildMarkdown() {
  const L: string[] = []
  L.push('# 南极洲 · 重铸本')
  L.push('*Antartide · Riforgiato — 故事大纲与分章细纲*')
  L.push('')
  L.push(`> 五十章 · 五卷 · ${stats.beats} 场 · ${stats.rules} 条世界规约 · ${stats.cast} 则人物卷宗`)
  L.push('')
  L.push('---')
  L.push('')
  L.push('## 一、总纲')
  L.push('')
  L.push('一个被老人误听成宣言的婴儿，用一生去证明那句误听是对的；而他证明的方式，是把身边的人一个个编进自己的神话。')
  L.push('')
  volumes.forEach((v) => {
    L.push(`### 卷${v.n} ${v.zh} · ${v.it}`)
    L.push(`- 跨度：${v.span}`)
    L.push(`- 提问：${v.question}`)
    L.push(`- 回答：${v.answer}`)
    L.push('')
    L.push(v.summary)
    L.push('')
  })
  L.push('---')
  L.push('')
  L.push('## 二、世界规约')
  L.push('')
  world.forEach((w) => {
    L.push(`### ${w.name}（${w.kind}）`)
    L.push(`- 规则：${w.rule}`)
    L.push(`- 日常经验：${w.common}`)
    L.push(`- 空子：${w.loophole}`)
    L.push(`- 剧情用途：${w.drives}`)
    L.push(`- 出现章节：${ruleUsage[w.id].join('、')}`)
    L.push('')
  })
  L.push('---')
  L.push('')
  L.push('## 三、分章细纲')
  L.push('')
  volumes.forEach((v) => {
    L.push(`# 卷${v.n} ${v.zh}`)
    L.push('')
    chapters.filter((c) => c.vol === v.n).forEach((c) => L.push(chapterMarkdown(c), ''))
  })
  L.push('---')
  L.push('')
  L.push('## 四、人物卷宗')
  L.push('')
  characters.forEach((c) => {
    L.push(`### ${c.name} · ${c.latin}`)
    L.push(`- 定位：${c.role}（${c.camp}）`)
    L.push(`- 表象：${c.surface}`)
    L.push(`- 以为要的：${c.want}`)
    L.push(`- 真正需要的：${c.need}`)
    L.push(`- 秘密：${c.secret}`)
    L.push(`- 弧光：${c.arc}`)
    L.push(`- 标志动作：${c.tell}`)
    L.push('')
  })
  L.push('---')
  L.push('')
  L.push('## 五、改稿对照')
  L.push('')
  diagnoses.forEach((d, i) => {
    L.push(`### ${i + 1}. ${d.title}`)
    L.push(`- 症状：${d.symptom}`)
    L.push(`- 成因：${d.cause}`)
    L.push(`- 处方：${d.cure}`)
    L.push(`- 落点：${d.where}`)
    L.push('')
  })
  L.push('### 原稿去向')
  mappings.forEach((m) => L.push(`- **${m.from}**（${m.size}）→ ${m.to}：${m.note}`))
  L.push('')
  L.push('### 写作守则')
  craft.forEach((c) => L.push(`- **${c.t}**：${c.d}`))
  L.push('')
  L.push('### 母题')
  motifs.forEach((m) => {
    L.push(`- **${m.name}**：${m.meaning}`)
    m.stops.forEach((s) => L.push(`  - 第${s.ch}章：${s.text}`))
  })
  L.push('')
  L.push('### 方法参考')
  references.forEach((r) => L.push(`- 《${r.work}》（${r.author}）：${r.use}`))
  L.push('')
  L.push('### 悬置清单')
  suspensions.forEach((s) => L.push(`- **${s.q}**：${s.why}`))
  L.push('')
  L.push(`### ${futureArc.title}`)
  L.push(futureArc.intro)
  futureArc.items.forEach((i) => L.push(`- **${i.t}**：${i.d}`))
  L.push('')
  return L.join('\n')
}

export default function App() {
  const [open, setOpen] = useState<string | null>(null)
  const [marks, setMarks] = useLocal<string[]>('antarctic.marks', [])
  const [read, setRead] = useLocal<number>('antarctic.read', 17)
  const [ruleFocus, setRuleFocus] = useState<string | null>(null)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [menu, setMenu] = useState(false)
  const [active, setActive] = useState('brief')
  const [progress, setProgress] = useState(0)
  const [toastMsg, setToastMsg] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const toast = useCallback((m: string) => {
    setToastMsg(m)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToastMsg(null), 2200)
  }, [])

  const toggle = useCallback(
    (id: string) => setMarks((m) => (m.includes(id) ? m.filter((x) => x !== id) : [...m, id])),
    [setMarks],
  )

  useEffect(() => {
    document.documentElement.style.setProperty('--read', `${read}px`)
  }, [read])

  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement.scrollHeight - window.innerHeight
      setProgress(h > 0 ? Math.min(1, window.scrollY / h) : 0)
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => {
        const vis = es.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)
        if (vis[0]) setActive(vis[0].target.id)
      },
      { rootMargin: '-72px 0px -62% 0px', threshold: [0.02, 0.2] },
    )
    NAV.forEach((n) => {
      const el = document.getElementById(n.id)
      if (el) io.observe(el)
    })
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setPaletteOpen((v) => !v)
      }
      if (e.key === 'Escape') setPaletteOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const goRule = useCallback((rid: string) => {
    setOpen(null)
    setRuleFocus(rid)
    setTimeout(() => document.getElementById('world')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
  }, [])

  const goChar = useCallback((cid: string) => {
    setOpen(null)
    setTimeout(() => {
      document.getElementById('cast')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
      window.dispatchEvent(new CustomEvent('focus-cast', { detail: cid }))
    }, 60)
  }, [])

  const download = useCallback(() => {
    const md = buildMarkdown()
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = '南极洲·重铸本-大纲细纲.md'
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 1500)
    toast(`已导出全稿 Markdown（约 ${Math.round(md.length / 1000)} 千字）`)
  }, [toast])

  return (
    <div className="relative min-h-screen bg-ink">
      {/* 顶栏 */}
      <header className="fixed inset-x-0 top-0 z-50 border-b border-line/80 bg-ink/85 backdrop-blur-xl">
        <div className="absolute inset-x-0 top-0 h-[2px] bg-line/40">
          <div className="h-full transition-[width] duration-150" style={{ width: `${progress * 100}%`, background: 'linear-gradient(90deg,#b4657a,#e8b44a,#4fd8c4)' }} />
        </div>
        <div className="mx-auto flex h-[60px] w-full max-w-[1240px] items-center gap-3 px-5 sm:px-8">
          <a href="#top" className="focusable flex shrink-0 items-center gap-2.5" aria-label="回到顶部">
            <Mark className="h-6 w-6" />
            <span className="song hidden text-[15px] tracking-wide text-bone sm:block">南极洲 · 重铸本</span>
          </a>
          <nav className="ml-2 hidden min-w-0 flex-1 items-center gap-0.5 lg:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className="focusable relative rounded-md px-2.5 py-1.5 text-[13px] transition-colors"
                style={{ color: active === n.id ? '#ece5d9' : '#7b8798' }}
              >
                {n.label}
                {active === n.id && <span className="absolute inset-x-2.5 -bottom-[1px] h-[2px] rounded-full bg-plum" />}
              </a>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-1.5">
            <button
              className="focusable flex items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 text-[12.5px] text-mist transition-colors hover:border-plum/60 hover:text-bone"
              onClick={() => setPaletteOpen(true)}
            >
              <Icon n="search" className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">检索全稿</span>
              <kbd className="hidden rounded border border-line px-1 text-[10px] text-dim md:inline">⌘K</kbd>
            </button>
            <div className="hidden items-center gap-1 rounded-lg border border-line px-1.5 py-1 sm:flex">
              <button className="focusable px-1 text-[12px] text-mist hover:text-bone" onClick={() => setRead((r) => Math.max(15, r - 1))} aria-label="减小字号">
                A−
              </button>
              <span className="tnum text-[10.5px] text-dim">{read}</span>
              <button className="focusable px-1 text-[14px] text-mist hover:text-bone" onClick={() => setRead((r) => Math.min(21, r + 1))} aria-label="增大字号">
                A+
              </button>
            </div>
            <button
              className="focusable hidden items-center gap-1.5 rounded-lg border border-coin/50 bg-coin/10 px-2.5 py-1.5 text-[12.5px] text-coin transition-colors hover:bg-coin/20 sm:flex"
              onClick={download}
            >
              <Icon n="download" className="h-3.5 w-3.5" />
              导出
            </button>
            <button className="focusable rounded-lg border border-line p-2 text-mist lg:hidden" onClick={() => setMenu((m) => !m)} aria-label="菜单">
              <Icon n={menu ? 'close' : 'menu'} className="h-4 w-4" />
            </button>
          </div>
        </div>
        {menu && (
          <div className="pop-in border-t border-line bg-ink2 px-5 py-3 lg:hidden">
            <div className="grid grid-cols-3 gap-2">
              {NAV.map((n) => (
                <a
                  key={n.id}
                  href={`#${n.id}`}
                  onClick={() => setMenu(false)}
                  className="focusable rounded-lg border border-line px-3 py-2 text-center text-[13px] text-mist"
                >
                  {n.label}
                </a>
              ))}
            </div>
            <div className="mt-2 flex gap-2">
              <button className="focusable flex-1 rounded-lg border border-coin/50 bg-coin/10 px-3 py-2 text-[13px] text-coin" onClick={download}>
                导出全稿 Markdown
              </button>
              <button className="focusable rounded-lg border border-line px-3 py-2 text-[13px] text-mist" onClick={() => setRead((r) => (r >= 20 ? 15 : r + 1))}>
                字号 {read}
              </button>
            </div>
          </div>
        )}
      </header>

      {/* 主视觉 */}
      <section id="top" className="grain relative isolate flex min-h-[92vh] items-end overflow-hidden pt-[60px]">
        <img src="./images/hall.jpg" alt="冰盖之下的巨菌石室与地门" className="absolute inset-0 -z-10 h-full w-full object-cover" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_50%_18%,rgba(10,13,17,0.15),rgba(10,13,17,0.86)_72%,#0a0d11_100%)]" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-ink via-ink/45 to-transparent" />
        <Spores n={18} />
        <div className="mx-auto w-full max-w-[1240px] px-5 pb-16 sm:px-8 sm:pb-20">
          <Reveal>
            <div className="mb-4 flex items-center gap-3">
              <span className="h-px w-10 bg-plum" />
              <span className="text-[11px] tracking-[0.36em] text-plum uppercase">Riforgiato</span>
            </div>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="song text-[40px] leading-[1.08] text-bone sm:text-[68px] lg:text-[86px]">
              南极洲<span className="mx-2 text-plum sm:mx-4">·</span>重铸本
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="lat mt-3 text-[18px] text-mist sm:text-[23px]">Antartide — cinquanta capitoli, cinque libri</p>
          </Reveal>
          <Reveal delay={240}>
            <p className="read mt-7 max-w-[640px] text-[16px] sm:text-[18px]">
              一个被老人误听成宣言的婴儿，用一生去证明那句误听是对的；
              <br className="hidden sm:block" />
              而他证明的方式，是把身边的人一个一个编进自己的神话。
            </p>
          </Reveal>
          <Reveal delay={320}>
            <div className="mt-8 flex flex-wrap items-center gap-2.5">
              <a
                href="#chapters"
                className="focusable group flex items-center gap-2 rounded-full bg-bone px-5 py-2.5 text-[13.5px] text-ink transition-transform hover:-translate-y-[2px]"
              >
                从第一章读起
                <span className="transition-transform group-hover:translate-x-1">
                  <Icon n="arrowR" className="h-4 w-4" />
                </span>
              </a>
              <a
                href="#spine"
                className="focusable rounded-full border border-line bg-ink/50 px-5 py-2.5 text-[13.5px] text-mist backdrop-blur transition-colors hover:border-spore/60 hover:text-bone"
              >
                先看因果链
              </a>
              <button
                className="focusable rounded-full border border-line bg-ink/50 px-5 py-2.5 text-[13.5px] text-mist backdrop-blur transition-colors hover:border-coin/60 hover:text-bone"
                onClick={download}
              >
                导出全稿 .md
              </button>
            </div>
          </Reveal>
          <Reveal delay={400}>
            <dl className="mt-12 grid max-w-[720px] grid-cols-2 gap-x-6 gap-y-4 border-t border-line/70 pt-6 sm:grid-cols-4">
              {[
                { k: '章', v: stats.chapters, c: '#e8b44a' },
                { k: '分场', v: stats.beats, c: '#4fd8c4' },
                { k: '世界规约', v: stats.rules, c: '#6ea8ff' },
                { k: '人物卷宗', v: stats.cast, c: '#b57bff' },
              ].map((s) => (
                <div key={s.k}>
                  <dt className="text-[11px] tracking-[0.2em] text-dim uppercase">{s.k}</dt>
                  <dd className="song tnum mt-1 text-[30px] leading-none" style={{ color: s.c }}>
                    {s.v}
                  </dd>
                </div>
              ))}
            </dl>
          </Reveal>
        </div>
      </section>

      {/* 总纲 */}
      <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
        <SectionHead
          id="brief"
          kicker="Il progetto"
          title="总纲 · 把碎料拧成绳"
          latin="Dai frammenti a una catena"
          desc="原稿十三章里几乎每一样好东西都在：菌毯街的铁锈味、灰果皮的苦、断角女孩那句「没什么原因，就是喜欢啊」、利维坦胃里的溟琴。问题从来不是素材，是它们之间没有拉力。本次重铸不新增世界、不替换人物，只做一件事：让每一章的结尾成为下一章无法回避的前提。"
          hue="#b4657a"
        />

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {[
            {
              t: '先给后果，再给原因',
              h: '#ff6b4a',
              d: '宫廷、战争、地表政治全部降为间章，插在读者已经亲眼见过它们的代价之后。热门牌由琥珀转灰的那一夜在前，抹掉像素的那只手在后。',
              n: '01',
            },
            {
              t: '设定必须能钻空子',
              h: '#4fd8c4',
              d: '换气反冲洗的三秒、清扫机的固定班次、表格只认格式不认痛苦、环面地球没有台风所以航线准点——每一条都先成为街头常识，再成为胜负手。',
              n: '02',
            },
            {
              t: '聪明必须计价',
              h: '#e8b44a',
              d: '他卖的图纸让全城黑了五分钟并死了人；他的每一次神谕都要付出水分、鼻血与最亮的那层灵感。天赋不是通行证，是账单。',
              n: '03',
            },
          ].map((p, i) => (
            <Reveal key={p.t} delay={i * 90}>
              <div className="panel relative h-full overflow-hidden rounded-xl p-6">
                <span className="song absolute -right-2 -top-4 text-[76px] leading-none opacity-[0.07]" style={{ color: p.h }}>
                  {p.n}
                </span>
                <span className="mb-4 block h-[3px] w-10 rounded-full" style={{ background: p.h }} />
                <h3 className="song text-[19px] text-bone">{p.t}</h3>
                <p className="read-sm mt-3">{p.d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <div className="mt-14 space-y-3">
          {volumes.map((v, i) => (
            <Reveal key={v.n} delay={i * 60}>
              <article
                className="panel group relative overflow-hidden rounded-xl p-5 transition-transform duration-300 hover:-translate-y-[2px] sm:p-7"
                style={{ background: `linear-gradient(105deg, ${v.hue}14, rgba(21,26,34,1) 46%)` }}
              >
                <span className="absolute inset-y-0 left-0 w-[3px]" style={{ background: v.hue }} />
                <div className="grid gap-5 lg:grid-cols-[minmax(0,300px)_minmax(0,1fr)]">
                  <div>
                    <div className="flex items-baseline gap-2.5">
                      <span className="song tnum text-[34px] leading-none" style={{ color: v.hue }}>
                        {v.n}
                      </span>
                      <div>
                        <h3 className="song text-[21px] text-bone">{v.zh}</h3>
                        <p className="lat text-[13.5px] text-dim">{v.it}</p>
                      </div>
                    </div>
                    <p className="mt-3 text-[11.5px] text-dim">{v.span}</p>
                    <p className="mt-1 text-[11.5px]" style={{ color: v.hue }}>
                      {chapters.filter((c) => c.vol === v.n).length} 章 ·{' '}
                      {chapters.filter((c) => c.vol === v.n).reduce((a, c) => a + c.beats.length, 0)} 场
                    </p>
                  </div>
                  <div>
                    <p className="song text-[16px] leading-relaxed text-bone">{v.question}</p>
                    <p className="mt-1.5 text-[14px]" style={{ color: v.hue }}>
                      —— {v.answer}
                    </p>
                    <p className="read-sm mt-3.5">{v.summary}</p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {chapters
                        .filter((c) => c.vol === v.n)
                        .map((c) => (
                          <Chip key={c.id} hue={v.hue} onClick={() => setOpen(c.id)} title={c.theme}>
                            <span className="tnum">{c.n}</span> {c.zh}
                          </Chip>
                        ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 视差引文带 */}
      <section className="grain relative isolate overflow-hidden border-y border-line">
        <img src="./images/rift.jpg" alt="维尤巴裂谷与热交换塔" className="absolute inset-0 -z-10 h-full w-full object-cover object-center" />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(90deg,rgba(10,13,17,0.94),rgba(10,13,17,0.6)_55%,rgba(10,13,17,0.9))]" />
        <div className="mx-auto w-full max-w-[1240px] px-5 py-24 sm:px-8 sm:py-32">
          <Reveal>
            <p className="lat text-[13px] tracking-[0.3em] text-coin uppercase">Vioba</p>
            <blockquote className="song mt-5 max-w-[760px] text-[24px] leading-[1.75] text-bone sm:text-[34px]">
              每根绳子都在拉，每座桥都在晃——
              <br />
              可正因为谁都拽着谁，反而谁都掉不下去。
            </blockquote>
            <p className="mt-5 max-w-[600px] text-[13.5px] leading-relaxed text-mist">
              卷二的题眼，出自一个六岁孩子对吊桥网络的观察。他还不知道自己说的是政治学；
              而这一整卷要证明的，就是这张没有权力的网确实撑得住人，以及它会在哪一根绳子上先断。
            </p>
          </Reveal>
        </div>
      </section>

      <Spine onOpen={setOpen} onRule={goRule} />
      <ChapterList onOpen={setOpen} bookmarks={marks} toggle={toggle} />
      <Codex focus={ruleFocus} onOpen={setOpen} />
      <Notes onOpen={setOpen} />

      <footer className="border-t border-line bg-ink2">
        <div className="mx-auto w-full max-w-[1240px] px-5 py-14 sm:px-8">
          <div className="flex flex-wrap items-start justify-between gap-8">
            <div className="max-w-[520px]">
              <div className="flex items-center gap-2.5">
                <Mark className="h-6 w-6" />
                <span className="song text-[16px] text-bone">南极洲 · 重铸本</span>
              </div>
              <p className="read-sm mt-4 text-[13px]">
                基于原稿十三篇（约 251,000 字）重构的故事大纲与分章细纲。世界观、人物与所有关键意象均出自原作；
                本次工作只调整承重结构、补足因果、为设定计价。文中未给出的答案已在"悬置清单"中逐条标明。
              </p>
            </div>
            <div className="grid grid-cols-2 gap-x-10 gap-y-2 text-[13px]">
              {NAV.map((n) => (
                <a key={n.id} href={`#${n.id}`} className="focusable text-mist transition-colors hover:text-bone">
                  {n.label}
                </a>
              ))}
              <a href="#motifs" className="focusable text-mist transition-colors hover:text-bone">
                母题
              </a>
              <a href="#future" className="focusable text-mist transition-colors hover:text-bone">
                远期备忘
              </a>
            </div>
          </div>
          <div className="hairline my-8" />
          <div className="flex flex-wrap items-center justify-between gap-4 text-[11.5px] text-dim">
            <span className="lat">Ma ora non sono io, sono solo un osservatore.</span>
            <button className="focusable flex items-center gap-1.5 text-mist transition-colors hover:text-coin" onClick={download}>
              <Icon n="download" className="h-3.5 w-3.5" />
              导出全稿 Markdown
            </button>
          </div>
        </div>
      </footer>

      <ChapterDrawer
        id={open}
        onClose={() => setOpen(null)}
        onOpen={setOpen}
        onRule={goRule}
        onChar={goChar}
        marked={open ? marks.includes(open) : false}
        toggle={toggle}
        toast={toast}
      />
      {paletteOpen && <Palette onClose={() => setPaletteOpen(false)} onOpen={(id) => { setPaletteOpen(false); setOpen(id) }} onRule={(r) => { setPaletteOpen(false); goRule(r) }} />}
      <Toast msg={toastMsg} />
    </div>
  )
}

function Palette({ onClose, onOpen, onRule }: { onClose: () => void; onOpen: (id: string) => void; onRule: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [idx, setIdx] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  useEffect(() => inputRef.current?.focus(), [])

  const results = useMemo(() => {
    const s = q.trim().toLowerCase()
    const chs = chapters
      .filter((c) => !s || (c.zh + c.it + c.theme + c.synopsis + c.beats.map((b) => b.t + b.d).join('')).toLowerCase().includes(s) || String(c.n) === s)
      .slice(0, 8)
      .map((c) => ({ kind: '章' as const, id: c.id, title: `第${c.n}章 ${c.zh}`, sub: c.theme, hue: volumes.find((v) => v.n === c.vol)!.hue }))
    const ws = world
      .filter((w) => s && (w.name + w.rule + w.common + w.loophole + w.drives).toLowerCase().includes(s))
      .slice(0, 4)
      .map((w) => ({ kind: '设定' as const, id: w.id, title: w.name, sub: w.rule, hue: w.hue }))
    const ps = characters
      .filter((p) => s && (p.name + p.latin + p.role + p.surface + p.arc).toLowerCase().includes(s))
      .slice(0, 4)
      .map((p) => ({ kind: '人物' as const, id: p.id, title: p.name, sub: p.role, hue: p.hue }))
    return [...chs, ...ws, ...ps]
  }, [q])

  useEffect(() => setIdx(0), [q])

  const pick = (i: number) => {
    const r = results[i]
    if (!r) return
    if (r.kind === '章') onOpen(r.id)
    else if (r.kind === '设定') onRule(r.id)
    else {
      onClose()
      setTimeout(() => {
        document.getElementById('cast')?.scrollIntoView({ behavior: 'smooth' })
        window.dispatchEvent(new CustomEvent('focus-cast', { detail: r.id }))
      }, 60)
    }
  }

  return (
    <div className="fixed inset-0 z-[80] flex items-start justify-center px-4 pt-[12vh]">
      <div className="fade-in absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={onClose} />
      <div className="pop-in panel relative w-full max-w-[640px] overflow-hidden rounded-2xl shadow-2xl shadow-black/70">
        <div className="flex items-center gap-3 border-b border-line px-4 py-3.5">
          <Icon n="search" className="h-4 w-4 text-dim" />
          <input
            ref={inputRef}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setIdx((i) => Math.min(results.length - 1, i + 1)) }
              if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)) }
              if (e.key === 'Enter') pick(idx)
            }}
            placeholder="搜索章节、细纲、设定、人物…"
            className="w-full bg-transparent text-[15px] text-bone placeholder:text-dim focus:outline-none"
          />
          <kbd className="rounded border border-line px-1.5 py-0.5 text-[10px] text-dim">ESC</kbd>
        </div>
        <div className="max-h-[52vh] overflow-y-auto p-2">
          {results.length === 0 && <p className="px-3 py-8 text-center text-[13px] text-dim">没有结果。试试"洪水""硬币""普赛克""手性"。</p>}
          {results.map((r, i) => (
            <button
              key={r.kind + r.id}
              className="focusable flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors"
              style={{ background: i === idx ? '#1c232d' : 'transparent' }}
              onMouseEnter={() => setIdx(i)}
              onClick={() => pick(i)}
            >
              <span className="mt-[2px] shrink-0 rounded border px-1.5 text-[10.5px]" style={{ color: r.hue, borderColor: `${r.hue}55` }}>
                {r.kind}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[14px] text-bone">{r.title}</span>
                <span className="clamp2 block text-[12px] leading-relaxed text-dim">{r.sub}</span>
              </span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4 border-t border-line px-4 py-2.5 text-[11px] text-dim">
          <span>↑↓ 选择</span>
          <span>↵ 打开</span>
          <span className="ml-auto">{chapters.length} 章 · {world.length} 设定 · {characters.length} 人物</span>
        </div>
      </div>
    </div>
  )
}
