import { useMemo, useState } from 'react'
import { chapters, edges, volumes, world, ruleUsage, byNum } from '../data'
import { Icon, SectionHead, Chip } from './ui'

export function Spine({ onOpen, onRule }: { onOpen: (id: string) => void; onRule: (id: string) => void }) {
  const [hover, setHover] = useState<number | null>(null)
  const [curveHover, setCurveHover] = useState<number | null>(null)

  const layout = useMemo(() => {
    const pos = new Map<number, { x: number; y: number; hue: string }>()
    const colW = 200
    volumes.forEach((v, vi) => {
      const items = chapters.filter((c) => c.vol === v.n)
      items.forEach((c, ci) => {
        pos.set(c.n, { x: 70 + vi * colW, y: 44 + ci * 40, hue: v.hue })
      })
    })
    return pos
  }, [])

  const active = hover
  const related = useMemo(() => {
    if (active == null) return new Set<number>()
    const s = new Set<number>([active])
    edges.forEach((e) => {
      if (e.from === active) s.add(e.to)
      if (e.to === active) s.add(e.from)
    })
    return s
  }, [active])

  const W = 70 + 4 * 200 + 90
  const H = 44 + 11 * 40 + 20

  // 张力曲线
  const cw = 1000
  const chh = 190
  const pts = chapters.map((c, i) => ({
    x: 26 + (i / (chapters.length - 1)) * (cw - 52),
    y: chh - 22 - ((c.tension - 1) / 9) * (chh - 54),
    c,
  }))
  const line = pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')
  const area = `${line} L${pts[pts.length - 1].x.toFixed(1)},${chh - 18} L${pts[0].x.toFixed(1)},${chh - 18} Z`

  return (
    <section className="mx-auto w-full max-w-[1240px] px-5 py-20 sm:px-8">
      <SectionHead
        id="spine"
        kicker="Catena causale"
        title="因果链 · 为什么下一章必然发生"
        latin="Non prima e dopo, ma perché"
        desc="原稿的问题是事件之间只有时间先后，没有因果。下面这张图只画一件事：因为上一章发生了什么，所以下一章不得不发生。把指针放在任意节点上，它的上下游会亮起来。"
        hue="#4fd8c4"
      />

      {/* 因果图 —— 桌面 */}
      <div className="panel mt-8 hidden overflow-hidden rounded-xl md:block">
        <div className="flex items-center justify-between border-b border-line px-5 py-3">
          <div className="flex items-center gap-2 text-[12px] text-mist">
            <Icon n="link" className="h-3.5 w-3.5 text-spore" />
            {edges.length} 条因果边 · {chapters.length} 个节点
          </div>
          <div className="text-[11.5px] text-dim">{hover != null ? `第${hover}章 · ${byNum.get(hover)?.zh}` : '悬停查看上下游，点击打开细纲'}</div>
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} className="w-full" style={{ background: 'radial-gradient(120% 90% at 20% 0%, rgba(79,216,196,0.05), transparent 60%)' }}>
          <defs>
            <marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 1 L9 5 L0 9 z" fill="#4fd8c4" />
            </marker>
            <marker id="ahd" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
              <path d="M0 1 L9 5 L0 9 z" fill="#38424f" />
            </marker>
          </defs>
          {volumes.map((v, vi) => (
            <g key={v.n}>
              <text x={70 + vi * 200} y={22} textAnchor="middle" fontSize="12" fill={v.hue} opacity="0.9">
                卷{v.n} {v.zh}
              </text>
              <line x1={70 + vi * 200} y1={30} x2={70 + vi * 200} y2={H - 12} stroke={v.hue} strokeOpacity="0.1" strokeWidth="1" />
            </g>
          ))}
          {edges.map((e, i) => {
            const a = layout.get(e.from)
            const b = layout.get(e.to)
            if (!a || !b) return null
            const on = active != null && (e.from === active || e.to === active)
            const dim = active != null && !on
            const mx = (a.x + b.x) / 2
            const d = `M${a.x + 8},${a.y} C${mx},${a.y} ${mx},${b.y} ${b.x - 10},${b.y}`
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={on ? '#4fd8c4' : '#38424f'}
                strokeWidth={on ? 1.7 : 1}
                strokeOpacity={dim ? 0.16 : on ? 0.95 : 0.55}
                markerEnd={on ? 'url(#ah)' : 'url(#ahd)'}
                className={on ? 'edge-flow' : ''}
              />
            )
          })}
          {chapters.map((c) => {
            const p = layout.get(c.n)!
            const on = related.has(c.n)
            const dim = active != null && !on
            return (
              <g
                key={c.id}
                transform={`translate(${p.x},${p.y})`}
                onMouseEnter={() => setHover(c.n)}
                onMouseLeave={() => setHover(null)}
                onClick={() => onOpen(c.id)}
                style={{ cursor: 'pointer', opacity: dim ? 0.28 : 1 }}
              >
                <rect x={-9} y={-9} width={18} height={18} rx={5} fill={c.interlude ? '#151a22' : p.hue} fillOpacity={c.interlude ? 1 : 0.22} stroke={p.hue} strokeWidth={c.n === active ? 2 : 1.1} />
                {c.interlude && <circle cx={0} cy={0} r={3} fill={p.hue} />}
                <text x={0} y={3.6} textAnchor="middle" fontSize="9" fill={c.interlude ? p.hue : '#ece5d9'} className="tnum" style={{ pointerEvents: 'none' }}>
                  {c.interlude ? '' : c.n}
                </text>
                <text x={14} y={3.6} fontSize="10.5" fill={on ? '#ece5d9' : '#7b8798'} style={{ pointerEvents: 'none' }}>
                  {c.zh.length > 8 ? c.zh.slice(0, 8) + '…' : c.zh}
                </text>
              </g>
            )
          })}
        </svg>
        {active != null && (
          <div className="border-t border-line px-5 py-3">
            <div className="flex flex-wrap gap-2">
              {edges
                .filter((e) => e.from === active || e.to === active)
                .map((e, i) => (
                  <span key={i} className="text-[12px] text-mist">
                    <span className="tnum text-spore">{e.from}</span>
                    <span className="mx-1 text-dim">→</span>
                    <span className="tnum text-spore">{e.to}</span>
                    <span className="ml-1.5 text-dim">{e.label}</span>
                  </span>
                ))}
              {!edges.some((e) => e.from === active || e.to === active) && <span className="text-[12px] text-dim">本章在链条上承接气氛，不新增因果边。</span>}
            </div>
          </div>
        )}
      </div>

      {/* 因果边清单 —— 所有尺寸都可读 */}
      <div className="mt-4 grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
        {edges.map((e, i) => {
          const a = byNum.get(e.from)!
          const b = byNum.get(e.to)!
          const va = volumes.find((v) => v.n === a.vol)!
          return (
            <button
              key={i}
              className="panel focusable group flex items-start gap-3 rounded-lg px-3.5 py-3 text-left transition-colors hover:border-spore/50"
              onClick={() => onOpen(b.id)}
              onMouseEnter={() => setHover(e.to)}
              onMouseLeave={() => setHover(null)}
            >
              <span className="tnum mt-[3px] shrink-0 text-[11px]" style={{ color: va.hue }}>
                {String(e.from).padStart(2, '0')}→{String(e.to).padStart(2, '0')}
              </span>
              <span className="min-w-0 flex-1 text-[12.5px] leading-relaxed text-mist group-hover:text-bone">{e.label}</span>
            </button>
          )
        })}
      </div>

      {/* 张力曲线 */}
      <div className="panel mt-12 overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <div className="flex items-center gap-2 text-[12px] text-mist">
            <Icon n="wave" className="h-4 w-4 text-ember" />
            全书张力曲线
          </div>
          <div className="text-[11.5px] text-dim">
            {curveHover != null
              ? `第${curveHover}章 ${byNum.get(curveHover)?.zh} · 张力 ${byNum.get(curveHover)?.tension}/10`
              : '峰谷交替：每两到三章必有一次落点，避免连续三章同质'}
          </div>
        </div>
        <svg viewBox={`0 0 ${cw} ${chh}`} className="w-full" onMouseLeave={() => setCurveHover(null)}>
          <defs>
            <linearGradient id="tg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ff6b4a" stopOpacity="0.34" />
              <stop offset="55%" stopColor="#b4657a" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#4fd8c4" stopOpacity="0.02" />
            </linearGradient>
            <linearGradient id="tl" x1="0" y1="0" x2="1" y2="0">
              {volumes.map((v, i) => (
                <stop key={v.n} offset={`${(i / (volumes.length - 1)) * 100}%`} stopColor={v.hue} />
              ))}
            </linearGradient>
          </defs>
          {[2, 4, 6, 8, 10].map((g) => (
            <g key={g}>
              <line x1={20} x2={cw - 20} y1={chh - 22 - ((g - 1) / 9) * (chh - 54)} y2={chh - 22 - ((g - 1) / 9) * (chh - 54)} stroke="#232b35" strokeWidth="1" />
              <text x={4} y={chh - 18 - ((g - 1) / 9) * (chh - 54)} fontSize="9" fill="#4d586a">
                {g}
              </text>
            </g>
          ))}
          <path d={area} fill="url(#tg)" />
          <path d={line} fill="none" stroke="url(#tl)" strokeWidth="2" strokeLinejoin="round" />
          {pts.map((p) => (
            <g key={p.c.id}>
              <circle
                cx={p.x}
                cy={p.y}
                r={curveHover === p.c.n ? 5 : p.c.interlude ? 4 : 2.6}
                fill={p.c.interlude ? '#0f131a' : volumes.find((v) => v.n === p.c.vol)!.hue}
                stroke={volumes.find((v) => v.n === p.c.vol)!.hue}
                strokeWidth="1.4"
              />
              <rect
                x={p.x - 9}
                y={0}
                width={18}
                height={chh}
                fill="transparent"
                style={{ cursor: 'pointer' }}
                onMouseEnter={() => setCurveHover(p.c.n)}
                onClick={() => onOpen(p.c.id)}
              />
            </g>
          ))}
          {volumes.map((v) => {
            const items = pts.filter((p) => p.c.vol === v.n)
            const mid = items[Math.floor(items.length / 2)]
            return (
              <text key={v.n} x={mid.x} y={chh - 4} textAnchor="middle" fontSize="10" fill={v.hue} opacity="0.75">
                {v.zh}
              </text>
            )
          })}
        </svg>
      </div>

      {/* 设定 × 章节 矩阵 */}
      <div className="panel mt-12 overflow-hidden rounded-xl">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <div className="flex items-center gap-2 text-[12px] text-mist">
            <Icon n="layers" className="h-4 w-4 text-neon" />
            设定驱动矩阵 · 二十条规约 × 五十章
          </div>
          <div className="text-[11.5px] text-dim">亮点＝该章由这条设定推动，点击查看该章</div>
        </div>
        <div className="hidden px-5 py-4 lg:block">
          <div className="mb-1.5 flex pl-[132px] text-[9px] text-dim">
            {chapters.map((c) => (
              <span key={c.id} className="tnum flex-1 text-center">
                {c.n % 5 === 0 ? c.n : ''}
              </span>
            ))}
          </div>
          {world.map((w) => (
            <div key={w.id} className="group flex items-center py-[3px]">
              <button
                className="focusable w-[132px] shrink-0 truncate pr-3 text-left text-[11.5px] transition-colors"
                style={{ color: w.hue }}
                onClick={() => onRule(w.id)}
                title={w.rule}
              >
                {w.name}
                <span className="tnum ml-1 text-dim">{ruleUsage[w.id].length}</span>
              </button>
              <div className="flex flex-1 gap-[2px]">
                {chapters.map((c) => {
                  const on = c.drives.includes(w.id)
                  return (
                    <button
                      key={c.id}
                      className="focusable h-[13px] flex-1 rounded-[2px] transition-transform hover:scale-125"
                      style={{
                        background: on ? w.hue : '#1b212a',
                        opacity: on ? (c.interlude ? 0.65 : 1) : 1,
                      }}
                      title={on ? `第${c.n}章 ${c.zh}` : undefined}
                      onClick={() => on && onOpen(c.id)}
                      aria-label={on ? `第${c.n}章 ${c.zh}` : undefined}
                    />
                  )
                })}
              </div>
            </div>
          ))}
        </div>
        <div className="space-y-2.5 px-5 py-4 lg:hidden">
          {world.map((w) => (
            <div key={w.id}>
              <button className="focusable text-left text-[12.5px]" style={{ color: w.hue }} onClick={() => onRule(w.id)}>
                {w.name} <span className="tnum text-dim">{ruleUsage[w.id].length} 章</span>
              </button>
              <div className="mt-1 flex flex-wrap gap-1">
                {ruleUsage[w.id].map((n) => (
                  <Chip key={n} hue={w.hue} onClick={() => onOpen(byNum.get(n)!.id)}>
                    <span className="tnum">{n}</span>
                  </Chip>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
