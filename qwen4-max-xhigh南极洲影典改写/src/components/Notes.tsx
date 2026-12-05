import { useState } from 'react'
import { diagnoses, mappings, motifs, references, suspensions, craft, futureArc, chapters, byNum } from '../data'
import { Chip, Icon, Reveal, SectionHead } from './ui'

export function Notes({ onOpen }: { onOpen: (id: string) => void }) {
  const [tab, setTab] = useState<'diag' | 'map' | 'craft'>('diag')
  return (
    <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
      <SectionHead
        id="notes"
        kicker="Revisione"
        title="改稿对照 · 问题与处方"
        latin="Che cosa non funzionava, e perché"
        desc="原稿十三篇、约二十五万字，世界观密度极高，问题不在设定而在承重结构。下面逐条列出症状、成因、处方与落点，并给出原稿每一篇在新结构中的去向。"
        hue="#ff6b4a"
        right={
          <div className="flex gap-1.5">
            <Chip hue="#ff6b4a" active={tab === 'diag'} onClick={() => setTab('diag')}>
              十条诊断
            </Chip>
            <Chip hue="#e8b44a" active={tab === 'map'} onClick={() => setTab('map')}>
              原稿去向
            </Chip>
            <Chip hue="#4fd8c4" active={tab === 'craft'} onClick={() => setTab('craft')}>
              写作守则
            </Chip>
          </div>
        }
      />

      {tab === 'diag' && (
        <div className="mt-8 grid gap-3 lg:grid-cols-2">
          {diagnoses.map((d, i) => (
            <Reveal key={d.id} delay={Math.min(i, 6) * 35}>
              <article className="panel h-full rounded-xl p-5">
                <div className="flex items-baseline gap-2.5">
                  <span className="tnum song text-[22px] text-ember/70">{String(i + 1).padStart(2, '0')}</span>
                  <h3 className="song text-[17px] text-bone">{d.title}</h3>
                </div>
                <div className="mt-3.5 space-y-2.5">
                  <Line label="症状" hue="#ff6b4a" text={d.symptom} />
                  <Line label="成因" hue="#97a4ba" text={d.cause} />
                  <Line label="处方" hue="#4fd8c4" text={d.cure} />
                </div>
                <div className="mt-3.5 flex items-center gap-1.5 border-t border-line pt-3 text-[11.5px] text-dim">
                  <Icon n="arrowR" className="h-3.5 w-3.5 text-coin" />
                  {d.where}
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      )}

      {tab === 'map' && (
        <div className="mt-8 space-y-2.5">
          {mappings.map((m, i) => (
            <Reveal key={m.from} delay={Math.min(i, 8) * 25}>
              <div className="panel grid gap-3 rounded-xl p-4 md:grid-cols-[minmax(0,260px)_minmax(0,1fr)] md:gap-5 md:p-5">
                <div>
                  <div className="song text-[15.5px] text-bone">{m.from}</div>
                  <div className="lat text-[12.5px] text-dim">{m.it}</div>
                  <div className="mt-1.5 text-[11.5px] text-dim">原篇幅 {m.size}</div>
                  <div className="mt-2 flex flex-wrap gap-1">
                    {m.to.split(/[、／]/).slice(0, 6).map((t, k) => (
                      <span key={k} className="chip" style={{ color: '#e8b44a', borderColor: '#e8b44a44', background: '#e8b44a10' }}>
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                </div>
                <p className="read-sm border-l-2 border-line pl-4 text-[13.5px] md:border-l">{m.note}</p>
              </div>
            </Reveal>
          ))}
          <p className="pt-3 text-[12px] leading-relaxed text-dim">
            原稿约 251,000 字。本大纲共 {chapters.length} 章、{chapters.reduce((a, c) => a + c.beats.length, 0)} 场，
            按每场 1,800–3,000 字成文估算，对应正文体量约 45 万至 75 万字，覆盖并超出原稿的时间跨度与事件密度。
          </p>
        </div>
      )}

      {tab === 'craft' && (
        <div className="mt-8 grid gap-3 md:grid-cols-2">
          {craft.map((c, i) => (
            <Reveal key={c.t} delay={Math.min(i, 6) * 35}>
              <div className="panel h-full rounded-xl p-5">
                <div className="flex items-center gap-2 text-spore">
                  <Icon n="check" className="h-4 w-4" />
                  <h3 className="song text-[16px] text-bone">{c.t}</h3>
                </div>
                <p className="read-sm mt-2.5">{c.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      )}

      {/* 母题 */}
      <div className="mt-24">
        <SectionHead
          id="motifs"
          kicker="Motivi"
          title="母题与回响"
          latin="Le cose che ritornano"
          desc="七组物件贯穿五十章。它们不是装饰，是记账：每一次出现都必须比上一次多欠一点或多还一点。点击轨道上的节点，查看它在那一章做了什么。"
          hue="#e8b44a"
        />
        <div className="mt-8 space-y-3">
          {motifs.map((m) => (
            <MotifRow key={m.id} m={m} onOpen={onOpen} />
          ))}
        </div>
      </div>

      {/* 参考 */}
      <div className="mt-24">
        <SectionHead
          id="refs"
          kicker="Metodo"
          title="方法参考 · 只学结构"
          latin="Rubare il mestiere, non la trama"
          desc="以下作品只提供方法：视点分配、不可靠转述、表格作为暴力、不可理解之物不被人格化。没有一处情节、设定或句子被搬运。"
          hue="#6ea8ff"
        />
        <div className="mt-8 grid gap-2.5 md:grid-cols-2 xl:grid-cols-3">
          {references.map((r, i) => (
            <Reveal key={r.work} delay={Math.min(i, 8) * 25}>
              <div className="panel h-full rounded-xl p-4">
                <div className="song text-[15.5px] text-bone">《{r.work}》</div>
                <div className="mt-0.5 text-[11.5px] text-cryo">{r.author}</div>
                <p className="read-sm mt-2 text-[13px]">{r.use}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* 悬置清单 */}
      <div className="mt-24">
        <SectionHead
          id="open"
          kicker="Questioni sospese"
          title="悬置清单 · 现在故意不填的坑"
          latin="Ciò che non viene spiegato, di proposito"
          desc="不确定的东西要标明。以下五项在本次五十章内不给答案，并写明为什么现在给答案会毁掉它。"
          hue="#b57bff"
        />
        <div className="mt-8 space-y-2.5">
          {suspensions.map((s, i) => (
            <Reveal key={s.q} delay={i * 30}>
              <div className="panel rounded-xl p-5">
                <div className="flex items-start gap-3">
                  <span className="mt-1 text-neon">
                    <Icon n="spark" className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="song text-[16px] text-bone">{s.q}</h3>
                    <p className="read-sm mt-1.5">{s.why}</p>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
      </div>

      {/* 远期 */}
      <div className="mt-24">
        <SectionHead id="future" kicker="Archi futuri" title={futureArc.title} latin="Memoria strutturale, non trama" hue="#97a4ba" />
        <p className="read-sm mt-6 max-w-4xl border-l-2 border-coin/60 pl-4">{futureArc.intro}</p>
        <div className="mt-6 grid gap-3 md:grid-cols-2">
          {futureArc.items.map((it, i) => (
            <Reveal key={it.t} delay={Math.min(i, 6) * 35}>
              <div className="panel h-full rounded-xl p-5">
                <h3 className="song text-[16px] text-bone">{it.t}</h3>
                <p className="read-sm mt-2">{it.d}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Line({ label, hue, text }: { label: string; hue: string; text: string }) {
  return (
    <div className="flex gap-2.5">
      <span className="mt-[3px] shrink-0 text-[11px] leading-5" style={{ color: hue }}>
        {label}
      </span>
      <p className="read-sm flex-1 text-[13.5px]">{text}</p>
    </div>
  )
}

function MotifRow({ m, onOpen }: { m: (typeof motifs)[number]; onOpen: (id: string) => void }) {
  const [sel, setSel] = useState(0)
  const max = chapters.length - 1
  return (
    <div className="panel rounded-xl px-4 py-4 sm:px-5">
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <h3 className="song text-[16px]" style={{ color: m.hue }}>
          {m.name}
        </h3>
        <p className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-dim">{m.meaning}</p>
      </div>
      <div className="relative mt-5 h-9">
        <span className="absolute left-0 right-0 top-[7px] h-px" style={{ background: `linear-gradient(90deg, ${m.hue}55, ${m.hue}22)` }} />
        {m.stops.map((s, i) => {
          const left = (s.ch / max) * 100
          const on = sel === i
          return (
            <button
              key={i}
              className="focusable absolute -translate-x-1/2 rounded-full transition-transform hover:scale-125"
              style={{ left: `${left}%`, top: 0 }}
              onClick={() => setSel(i)}
              title={`第${s.ch}章 ${s.text}`}
              aria-label={`第${s.ch}章 ${s.text}`}
            >
              <span
                className="block h-[15px] w-[15px] rounded-full border-2"
                style={{
                  borderColor: m.hue,
                  background: on ? m.hue : '#0f131a',
                  boxShadow: on ? `0 0 14px ${m.hue}88` : 'none',
                }}
              />
              <span className="tnum mt-1 block text-[10px]" style={{ color: on ? m.hue : '#5c6779' }}>
                {s.ch}
              </span>
            </button>
          )
        })}
      </div>
      <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-line pt-3">
        <span className="text-[12.5px] text-mist">
          <span className="tnum" style={{ color: m.hue }}>
            第{m.stops[sel].ch}章
          </span>
          <span className="mx-1.5 text-dim">·</span>
          {m.stops[sel].text}
        </span>
        <button
          className="chip focusable ml-auto cursor-pointer text-mist hover:text-bone"
          onClick={() => onOpen(byNum.get(m.stops[sel].ch)!.id)}
        >
          打开该章
          <Icon n="arrowR" className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}
