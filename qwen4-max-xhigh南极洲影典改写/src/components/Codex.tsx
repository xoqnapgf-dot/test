import { useEffect, useMemo, useRef, useState } from 'react'
import { world, characters, ruleUsage, charUsage, byNum, worldKindColor, type WorldKind } from '../data'
import { Chip, Icon, Reveal, SectionHead } from './ui'

export function Codex({ focus, onOpen }: { focus: string | null; onOpen: (id: string) => void }) {
  const [kind, setKind] = useState<WorldKind | '全部'>('全部')
  const [open, setOpen] = useState<string | null>(null)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    if (!focus) return
    setKind('全部')
    setOpen(focus)
    const t = setTimeout(() => {
      refs.current[focus]?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }, 90)
    return () => clearTimeout(t)
  }, [focus])

  const list = useMemo(() => world.filter((w) => kind === '全部' || w.kind === kind), [kind])

  return (
    <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
      <SectionHead
        id="world"
        kicker="Regole del mondo"
        title="世界规约 · 二十条"
        latin="Venti regole, e le loro crepe"
        desc="每条设定都必须交出三样东西：一个孩子也懂的日常经验、一个被普遍钻的空子、一次它真的决定了胜负的时刻。做不到这三样的设定，退回设定集，不进正文。"
        hue="#6ea8ff"
        right={
          <div className="flex flex-wrap gap-1.5">
            {(['全部', '物理', '制度', '生态', '技术', '文化'] as const).map((k) => (
              <Chip key={k} hue={k === '全部' ? '#97a4ba' : worldKindColor[k]} active={kind === k} onClick={() => setKind(k)}>
                {k}
              </Chip>
            ))}
          </div>
        }
      />

      <div className="mt-8 space-y-2.5">
        {list.map((w, i) => {
          const isOpen = open === w.id
          return (
            <Reveal key={w.id} delay={Math.min(i, 8) * 30}>
              <div
                ref={(el) => {
                  refs.current[w.id] = el
                }}
                className="panel overflow-hidden rounded-xl transition-colors"
                style={{ borderColor: isOpen ? `${w.hue}66` : undefined }}
              >
                <button
                  className="focusable flex w-full items-center gap-3 px-4 py-3.5 text-left sm:px-5"
                  onClick={() => setOpen(isOpen ? null : w.id)}
                  aria-expanded={isOpen}
                >
                  <span className="h-8 w-[3px] shrink-0 rounded-full" style={{ background: w.hue, opacity: isOpen ? 1 : 0.55 }} />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-2">
                      <span className="song text-[17px] text-bone">{w.name}</span>
                      <span className="text-[11px]" style={{ color: worldKindColor[w.kind] }}>
                        {w.kind}
                      </span>
                      <span className="tnum text-[11px] text-dim">驱动 {ruleUsage[w.id].length} 章</span>
                    </span>
                    {!isOpen && <span className="clamp2 mt-1 block text-[12.5px] leading-relaxed text-dim">{w.rule}</span>}
                  </span>
                  <span className="shrink-0 text-dim transition-transform duration-300" style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }}>
                    <Icon n="chevron" className="h-4 w-4" />
                  </span>
                </button>
                {isOpen && (
                  <div className="fade-in border-t border-line px-4 pb-5 pt-4 sm:px-5">
                    <div className="grid gap-4 lg:grid-cols-2">
                      <Field label="规则" hue={w.hue} icon="globe" text={w.rule} />
                      <Field label="日常经验 · 街头图标" hue="#4fd8c4" icon="eye" text={w.common} />
                      <Field label="被钻的空子" hue="#e8b44a" icon="spark" text={w.loophole} />
                      <Field label="它在故事里做了什么" hue="#ff6b4a" icon="link" text={w.drives} />
                    </div>
                    <div className="mt-4 flex flex-wrap items-center gap-1.5">
                      <span className="mr-1 text-[11.5px] text-dim">出现在</span>
                      {ruleUsage[w.id].map((n) => {
                        const c = byNum.get(n)!
                        return (
                          <Chip key={n} hue={w.hue} onClick={() => onOpen(c.id)} title={c.zh}>
                            <span className="tnum">{n}</span> {c.zh}
                          </Chip>
                        )
                      })}
                    </div>
                  </div>
                )}
              </div>
            </Reveal>
          )
        })}
      </div>

      <div className="mt-24">
        <Cast onOpen={onOpen} />
      </div>
    </section>
  )
}

function Field({ label, hue, icon, text }: { label: string; hue: string; icon: string; text: string }) {
  return (
    <div className="rounded-lg border border-line/70 bg-ink2/60 p-3.5">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11.5px]" style={{ color: hue }}>
        <Icon n={icon} className="h-3.5 w-3.5" />
        {label}
      </div>
      <p className="read-sm text-[13.5px]">{text}</p>
    </div>
  )
}

function Cast({ onOpen }: { onOpen: (id: string) => void }) {
  const [camp, setCamp] = useState('全部')
  const [open, setOpen] = useState<string | null>('vencair')
  const camps = useMemo(() => ['全部', ...Array.from(new Set(characters.map((c) => c.camp)))], [])
  const list = characters.filter((c) => camp === '全部' || c.camp === camp)
  const refs = useRef<Record<string, HTMLDivElement | null>>({})

  useEffect(() => {
    const handler = (e: Event) => {
      const id = (e as CustomEvent<string>).detail
      setCamp('全部')
      setOpen(id)
      setTimeout(() => refs.current[id]?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 90)
    }
    window.addEventListener('focus-cast', handler)
    return () => window.removeEventListener('focus-cast', handler)
  }, [])

  return (
    <>
      <SectionHead
        id="cast"
        kicker="Personaggi"
        title="人物卷宗 · 二十六则"
        latin="Ognuno vuole una cosa diversa"
        desc="区分人物的不是标签，是欲望的差额，以及一个只属于他、能被摄影机拍到的动作。所有档案都写明：别人眼里的他、他以为自己要的、真正推着他的、他不肯说的。"
        hue="#b57bff"
        right={
          <div className="flex flex-wrap gap-1.5">
            {camps.map((c) => (
              <Chip key={c} hue={c === '全部' ? '#97a4ba' : characters.find((x) => x.camp === c)!.hue} active={camp === c} onClick={() => setCamp(c)}>
                {c}
              </Chip>
            ))}
          </div>
        }
      />
      <div className="mt-8 grid gap-3 lg:grid-cols-2">
        {list.map((c, i) => {
          const isOpen = open === c.id
          return (
            <Reveal key={c.id} delay={Math.min(i, 6) * 35}>
              <div
                ref={(el) => {
                  refs.current[c.id] = el
                }}
                className="panel h-full overflow-hidden rounded-xl transition-colors"
                style={{ borderColor: isOpen ? `${c.hue}66` : undefined }}
              >
                <button className="focusable flex w-full items-start gap-3 p-4 text-left" onClick={() => setOpen(isOpen ? null : c.id)} aria-expanded={isOpen}>
                  <span
                    className="song mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[15px]"
                    style={{ background: `${c.hue}18`, color: c.hue, border: `1px solid ${c.hue}44` }}
                  >
                    {c.name.slice(0, 1)}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-2">
                      <span className="song text-[16.5px] text-bone">{c.name}</span>
                      {c.key && <span className="text-[10.5px] text-coin">核心</span>}
                    </span>
                    <span className="lat block truncate text-[12px] text-dim">{c.latin}</span>
                    <span className="mt-1 block text-[11.5px]" style={{ color: c.hue }}>
                      {c.role}
                    </span>
                  </span>
                  <span className="shrink-0 text-dim transition-transform duration-300" style={{ transform: isOpen ? 'rotate(90deg)' : 'none' }}>
                    <Icon n="chevron" className="h-4 w-4" />
                  </span>
                </button>
                <div className="px-4 pb-4">
                  <p className={`read-sm text-[13.5px] ${isOpen ? '' : 'clamp3'}`}>{c.surface}</p>
                  {isOpen && (
                    <div className="fade-in mt-4 space-y-3">
                      <Row label="他以为自己要的" hue="#4fd8c4" text={c.want} />
                      <Row label="真正推着他的" hue="#e8b44a" text={c.need} />
                      <Row label="他不肯说的" hue="#ff6b4a" text={c.secret} />
                      <Row label="五卷位移" hue="#6ea8ff" text={c.arc} />
                      <div className="rounded-lg border border-line/70 bg-ink2/60 p-3">
                        <div className="mb-1 text-[11.5px] text-neon">可被拍到的动作</div>
                        <p className="song text-[13.5px] leading-relaxed text-bone">{c.tell}</p>
                      </div>
                      {charUsage[c.id]?.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="mr-1 text-[11.5px] text-dim">出场</span>
                          {charUsage[c.id].map((n) => (
                            <Chip key={n} hue={c.hue} onClick={() => onOpen(byNum.get(n)!.id)} title={byNum.get(n)!.zh}>
                              <span className="tnum">{n}</span>
                            </Chip>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </Reveal>
          )
        })}
      </div>
    </>
  )
}

function Row({ label, hue, text }: { label: string; hue: string; text: string }) {
  return (
    <div className="border-l-2 pl-3" style={{ borderColor: `${hue}88` }}>
      <div className="text-[11.5px]" style={{ color: hue }}>
        {label}
      </div>
      <p className="read-sm mt-0.5 text-[13.5px]">{text}</p>
    </div>
  )
}
