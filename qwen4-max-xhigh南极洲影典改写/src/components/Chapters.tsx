import { useEffect, useMemo, useState } from 'react'
import { chapters, volumes, worldById, charById, chapterMarkdown, type Chapter } from '../data'
import { Chip, Icon, Reveal, SectionHead } from './ui'

function TensionBar({ v, hue }: { v: number; hue: string }) {
  return (
    <span className="inline-flex items-end gap-[2px]" title={`叙事张力 ${v}/10`} aria-label={`叙事张力 ${v}/10`}>
      {Array.from({ length: 5 }, (_, i) => (
        <span
          key={i}
          className="w-[3px] rounded-sm"
          style={{
            height: 4 + i * 2.4,
            background: i < Math.round(v / 2) ? hue : '#2a323d',
          }}
        />
      ))}
    </span>
  )
}

export function ChapterList({
  onOpen,
  bookmarks,
  toggle,
}: {
  onOpen: (id: string) => void
  bookmarks: string[]
  toggle: (id: string) => void
}) {
  const [vol, setVol] = useState(0)
  const [q, setQ] = useState('')
  const [onlyMark, setOnlyMark] = useState(false)
  const [onlyInter, setOnlyInter] = useState(false)

  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    return chapters.filter((c) => {
      if (vol && c.vol !== vol) return false
      if (onlyMark && !bookmarks.includes(c.id)) return false
      if (onlyInter && !c.interlude) return false
      if (!s) return true
      return (
        c.zh.toLowerCase().includes(s) ||
        c.it.toLowerCase().includes(s) ||
        c.theme.toLowerCase().includes(s) ||
        c.synopsis.toLowerCase().includes(s) ||
        String(c.n) === s ||
        c.beats.some((b) => (b.t + b.d).toLowerCase().includes(s))
      )
    })
  }, [vol, q, onlyMark, onlyInter, bookmarks])

  return (
    <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
      <SectionHead
        id="chapters"
        kicker="Il romanzo"
        title="卷与章 · 五十章细纲"
        latin="Cinquanta capitoli, cinque libri"
        desc="每章一个主旨、一个不可撤销的决定、一组分场细纲，并注明它由哪几条设定驱动、埋了什么、回收了原稿的哪一段。点开任意一章查看完整细纲。"
        hue="#e8b44a"
        right={
          <div className="flex items-center gap-2 text-[12px] text-dim">
            <span className="tnum">{list.length}</span>
            <span>／ {chapters.length} 章</span>
          </div>
        }
      />

      <div className="sticky top-[62px] z-20 -mx-5 mt-6 bg-ink/88 px-5 py-3 backdrop-blur-md sm:-mx-8 sm:px-8">
        <div className="flex flex-wrap items-center gap-2">
          <Chip hue="#97a4ba" active={vol === 0} onClick={() => setVol(0)}>
            全卷
          </Chip>
          {volumes.map((v) => (
            <Chip key={v.n} hue={v.hue} active={vol === v.n} onClick={() => setVol(v.n)}>
              {`卷${v.n} ${v.zh}`}
            </Chip>
          ))}
          <span className="mx-1 hidden h-4 w-px bg-line sm:block" />
          <Chip hue="#b57bff" active={onlyInter} onClick={() => setOnlyInter((x) => !x)}>
            间章
          </Chip>
          <Chip hue="#4fd8c4" active={onlyMark} onClick={() => setOnlyMark((x) => !x)}>
            书签 {bookmarks.length > 0 && <span className="tnum">{bookmarks.length}</span>}
          </Chip>
          <label className="ml-auto flex min-w-0 flex-1 items-center gap-2 rounded-full border border-line bg-ink2 px-3 py-1.5 sm:max-w-[260px] sm:flex-none">
            <span className="text-dim">
              <Icon n="search" className="h-3.5 w-3.5" />
            </span>
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="在细纲里搜索…"
              className="w-full min-w-0 bg-transparent text-[13px] text-bone placeholder:text-dim focus:outline-none"
            />
            {q && (
              <button className="text-dim hover:text-bone focusable" onClick={() => setQ('')} aria-label="清除">
                <Icon n="close" className="h-3.5 w-3.5" />
              </button>
            )}
          </label>
        </div>
      </div>

      {list.length === 0 && (
        <div className="panel mt-8 rounded-xl p-10 text-center">
          <p className="song text-lg text-mist">没有匹配的章节</p>
          <p className="mt-2 text-[13px] text-dim">试试清空筛选，或者搜索"洪水""硬币""普赛克"。</p>
          <button
            className="chip focusable mt-5 cursor-pointer text-spore"
            onClick={() => {
              setQ('')
              setVol(0)
              setOnlyMark(false)
              setOnlyInter(false)
            }}
          >
            重置筛选
          </button>
        </div>
      )}

      <div className="mt-6 space-y-9">
        {volumes
          .filter((v) => !vol || v.n === vol)
          .map((v) => {
            const items = list.filter((c) => c.vol === v.n)
            if (!items.length) return null
            return (
              <div key={v.n}>
                <div className="mb-3 flex items-baseline gap-3">
                  <span className="song text-[15px]" style={{ color: v.hue }}>
                    卷{v.n}·{v.zh}
                  </span>
                  <span className="lat text-[13px] text-dim">{v.it}</span>
                  <span className="h-px flex-1" style={{ background: `linear-gradient(90deg, ${v.hue}44, transparent)` }} />
                  <span className="text-[11px] text-dim">{v.span}</span>
                </div>
                <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                  {items.map((c, i) => (
                    <Reveal key={c.id} delay={Math.min(i, 6) * 40}>
                      <ChapterCard c={c} hue={v.hue} onOpen={onOpen} marked={bookmarks.includes(c.id)} toggle={toggle} />
                    </Reveal>
                  ))}
                </div>
              </div>
            )
          })}
      </div>
    </section>
  )
}

function ChapterCard({
  c,
  hue,
  onOpen,
  marked,
  toggle,
}: {
  c: Chapter
  hue: string
  onOpen: (id: string) => void
  marked: boolean
  toggle: (id: string) => void
}) {
  return (
    <article
      className="panel group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-xl transition-all duration-300 hover:-translate-y-[3px]"
      onClick={() => onOpen(c.id)}
      style={{ boxShadow: '0 1px 0 rgba(255,255,255,0.03) inset' }}
    >
      <span className="absolute inset-x-0 top-0 h-[2px] opacity-70 transition-opacity group-hover:opacity-100" style={{ background: `linear-gradient(90deg, ${hue}, transparent)` }} />
      <div className="flex items-start gap-3 px-4 pt-4">
        <span className="song tnum mt-0.5 shrink-0 text-[26px] leading-none" style={{ color: hue, opacity: 0.85 }}>
          {String(c.n).padStart(2, '0')}
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="song truncate text-[17px] text-bone">{c.zh}</h3>
          <p className="lat truncate text-[12.5px] text-dim">{c.it}</p>
        </div>
        <button
          className="focusable -mr-1 -mt-1 rounded-md p-1.5 transition-colors"
          style={{ color: marked ? '#4fd8c4' : '#4d586a' }}
          onClick={(e) => {
            e.stopPropagation()
            toggle(c.id)
          }}
          aria-label={marked ? '取消书签' : '加入书签'}
          title={marked ? '取消书签' : '加入书签'}
        >
          <Icon n="bookmark" className="h-4 w-4" w={marked ? 2.2 : 1.5} />
        </button>
      </div>
      <p className="read-sm clamp3 px-4 pt-3 text-[13.5px] leading-[1.85]">{c.theme}</p>
      <p className="clamp2 px-4 pt-2 text-[12px] leading-relaxed text-dim">{c.hook}</p>
      <div className="mt-auto flex flex-wrap items-center gap-1.5 px-4 pb-4 pt-4">
        {c.interlude && <Chip hue="#b57bff">间章</Chip>}
        {c.drives.slice(0, 2).map((d) => (
          <Chip key={d} hue={worldById.get(d)?.hue ?? '#97a4ba'}>
            {worldById.get(d)?.name}
          </Chip>
        ))}
        {c.drives.length > 2 && <span className="text-[11px] text-dim">+{c.drives.length - 2}</span>}
        <span className="ml-auto flex items-center gap-2">
          <TensionBar v={c.tension} hue={hue} />
          <span className="text-dim transition-transform duration-300 group-hover:translate-x-1">
            <Icon n="arrowR" className="h-4 w-4" />
          </span>
        </span>
      </div>
    </article>
  )
}

export function ChapterDrawer({
  id,
  onClose,
  onOpen,
  onRule,
  onChar,
  marked,
  toggle,
  toast,
}: {
  id: string | null
  onClose: () => void
  onOpen: (id: string) => void
  onRule: (rid: string) => void
  onChar: (cid: string) => void
  marked: boolean
  toggle: (id: string) => void
  toast: (m: string) => void
}) {
  const c = chapters.find((x) => x.id === id) ?? null
  useEffect(() => {
    if (!c) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') {
        const i = chapters.findIndex((x) => x.id === c.id)
        if (i < chapters.length - 1) onOpen(chapters[i + 1].id)
      }
      if (e.key === 'ArrowLeft') {
        const i = chapters.findIndex((x) => x.id === c.id)
        if (i > 0) onOpen(chapters[i - 1].id)
      }
    }
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [c, onClose, onOpen])

  if (!c) return null
  const v = volumes.find((x) => x.n === c.vol)!
  const i = chapters.findIndex((x) => x.id === c.id)

  return (
    <div className="fixed inset-0 z-[70] flex justify-end">
      <div className="fade-in absolute inset-0 bg-black/72 backdrop-blur-[3px]" onClick={onClose} />
      <aside
        className="drawer-in relative flex h-full w-full max-w-[720px] flex-col border-l border-line bg-ink2 shadow-[-30px_0_80px_rgba(0,0,0,0.6)]"
        role="dialog"
        aria-modal="true"
        aria-label={`第${c.n}章 ${c.zh}`}
      >
        <header className="relative shrink-0 border-b border-line px-5 py-4 sm:px-8" style={{ background: `linear-gradient(120deg, ${v.hue}1f, transparent 62%)` }}>
          <div className="flex items-center gap-2 text-[11px] tracking-[0.2em] uppercase" style={{ color: v.hue }}>
            <span>Libro {c.vol}</span>
            <span className="text-dim">·</span>
            <span className="text-dim">{c.age}</span>
          </div>
          <div className="mt-1.5 flex items-start gap-3">
            <h3 className="song min-w-0 flex-1 text-[24px] leading-tight text-bone sm:text-[29px]">
              <span className="tnum mr-2 opacity-60" style={{ color: v.hue }}>
                {String(c.n).padStart(2, '0')}
              </span>
              {c.zh}
            </h3>
            <button className="focusable rounded-lg border border-line p-2 text-mist transition-colors hover:text-bone" onClick={onClose} aria-label="关闭">
              <Icon n="close" className="h-4 w-4" />
            </button>
          </div>
          <p className="lat mt-1 text-[15px] text-mist">{c.it}</p>
          <p className="read-sm mt-3 border-l-2 pl-3 text-[14px]" style={{ borderColor: v.hue }}>
            {c.theme}
          </p>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-28 pt-5 sm:px-8">
          <div className="panel rounded-lg p-4" style={{ background: `linear-gradient(180deg, ${v.hue}12, transparent)` }}>
            <p className="song text-[15.5px] leading-[1.95] text-bone">{c.hook}</p>
          </div>

          <Block title="梗概" n="Sintesi">
            <p className="read">{c.synopsis}</p>
          </Block>

          <Block title={`分场细纲 · ${c.beats.length} 场`} n="Scene">
            <ol className="space-y-3.5">
              {c.beats.map((b, k) => (
                <li key={k} className="relative pl-8">
                  <span
                    className="tnum absolute left-0 top-[3px] flex h-[22px] w-[22px] items-center justify-center rounded-md border text-[11px]"
                    style={{ borderColor: `${v.hue}66`, color: v.hue, background: `${v.hue}12` }}
                  >
                    {k + 1}
                  </span>
                  <h5 className="song text-[15px] text-bone">{b.t}</h5>
                  <p className="read-sm mt-1">{b.d}</p>
                </li>
              ))}
            </ol>
          </Block>

          <Block title="驱动本章的设定" n="Regole">
            <div className="flex flex-wrap gap-1.5">
              {c.drives.map((d) => {
                const w = worldById.get(d)
                return (
                  <Chip key={d} hue={w?.hue} onClick={() => onRule(d)} title="跳到世界规约">
                    {w?.name ?? d}
                    <Icon n="link" className="h-3 w-3 opacity-70" />
                  </Chip>
                )
              })}
            </div>
            <div className="mt-3 space-y-2">
              {c.drives.map((d) => {
                const w = worldById.get(d)
                if (!w) return null
                return (
                  <p key={d} className="text-[12.5px] leading-relaxed text-dim">
                    <span style={{ color: w.hue }}>{w.name}：</span>
                    {w.loophole}
                  </p>
                )
              })}
            </div>
          </Block>

          <Block title="出场" n="Personaggi">
            <div className="flex flex-wrap gap-1.5">
              {c.chars.map((p) => {
                const ch = charById.get(p)
                return (
                  <Chip key={p} hue={ch?.hue} onClick={() => onChar(p)} title="跳到人物卷宗">
                    {ch?.name ?? p}
                  </Chip>
                )
              })}
            </div>
          </Block>

          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            <div className="panel rounded-lg p-4">
              <div className="mb-2 flex items-center gap-2 text-[12px] text-spore">
                <Icon n="seed" className="h-3.5 w-3.5" />
                埋设
              </div>
              <ul className="space-y-1.5">
                {c.plant.map((p, k) => (
                  <li key={k} className="text-[12.5px] leading-relaxed text-mist">
                    {p}
                  </li>
                ))}
                {!c.plant.length && <li className="text-[12.5px] text-dim">本章不新增伏笔。</li>}
              </ul>
            </div>
            <div className="panel rounded-lg p-4">
              <div className="mb-2 flex items-center gap-2 text-[12px] text-coin">
                <Icon n="check" className="h-3.5 w-3.5" />
                回收
              </div>
              <ul className="space-y-1.5">
                {c.pay.map((p, k) => (
                  <li key={k} className="text-[12.5px] leading-relaxed text-mist">
                    {p}
                  </li>
                ))}
                {!c.pay.length && <li className="text-[12.5px] text-dim">本章不回收既有伏笔。</li>}
              </ul>
            </div>
          </div>

          <Block title="与原稿的关系" n="Revisione">
            <p className="text-[12.5px] text-dim">来源：{c.origin}</p>
            <p className="read-sm mt-2">{c.fix}</p>
          </Block>
        </div>

        <footer className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-line bg-ink2/95 px-5 py-3 backdrop-blur sm:px-8">
          <button
            className="focusable flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[12.5px] text-mist transition-colors hover:text-bone disabled:opacity-35"
            disabled={i === 0}
            onClick={() => onOpen(chapters[i - 1].id)}
          >
            <Icon n="arrowL" className="h-3.5 w-3.5" />
            上一章
          </button>
          <button
            className="focusable flex items-center gap-1.5 rounded-lg border border-line px-3 py-2 text-[12.5px] text-mist transition-colors hover:text-bone disabled:opacity-35"
            disabled={i === chapters.length - 1}
            onClick={() => onOpen(chapters[i + 1].id)}
          >
            下一章
            <Icon n="arrowR" className="h-3.5 w-3.5" />
          </button>
          <span className="ml-auto flex items-center gap-2">
            <button
              className="focusable rounded-lg border px-3 py-2 text-[12.5px] transition-colors"
              style={{ borderColor: marked ? '#4fd8c4' : '#29313d', color: marked ? '#4fd8c4' : '#97a4ba' }}
              onClick={() => toggle(c.id)}
            >
              <span className="flex items-center gap-1.5">
                <Icon n="bookmark" className="h-3.5 w-3.5" w={marked ? 2.2 : 1.5} />
                {marked ? '已标记' : '书签'}
              </span>
            </button>
            <button
              className="focusable rounded-lg border border-line px-3 py-2 text-[12.5px] text-mist transition-colors hover:text-bone"
              onClick={() => {
                navigator.clipboard?.writeText(chapterMarkdown(c)).then(
                  () => toast('本章细纲已复制为 Markdown'),
                  () => toast('复制失败，请手动选择文本'),
                )
              }}
            >
              <span className="flex items-center gap-1.5">
                <Icon n="copy" className="h-3.5 w-3.5" />
                复制
              </span>
            </button>
          </span>
        </footer>
      </aside>
    </div>
  )
}

function Block({ title, n, children }: { title: string; n: string; children: React.ReactNode }) {
  return (
    <div className="mt-7">
      <div className="mb-3 flex items-baseline gap-2.5">
        <h4 className="song text-[15px] text-bone">{title}</h4>
        <span className="lat text-[12px] text-dim">{n}</span>
        <span className="h-px flex-1 bg-line" />
      </div>
      {children}
    </div>
  )
}
