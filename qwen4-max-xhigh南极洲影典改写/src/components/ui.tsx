import { useEffect, useRef, useState, type ReactNode } from 'react'

const P: Record<string, ReactNode> = {
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-3.6-3.6" /></>,
  close: <><path d="M18 6 6 18M6 6l12 12" /></>,
  chevron: <path d="m9 6 6 6-6 6" />,
  down: <path d="m6 9 6 6 6-6" />,
  book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H19v15H6.5A2.5 2.5 0 0 0 4 20.5z" /><path d="M19 18v3H6.5A2.5 2.5 0 0 1 4 18.5" /></>,
  link: <><path d="M10 13a5 5 0 0 0 7 0l2-2a5 5 0 0 0-7-7l-1 1" /><path d="M14 11a5 5 0 0 0-7 0l-2 2a5 5 0 0 0 7 7l1-1" /></>,
  layers: <><path d="m12 3 9 5-9 5-9-5 9-5Z" /><path d="m3 13 9 5 9-5" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21c0-4 3.6-6 8-6s8 2 8 6" /></>,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.6 2.7 2.6 15.3 0 18M12 3c-2.6 2.7-2.6 15.3 0 18" /></>,
  note: <><path d="M5 3h9l5 5v13H5z" /><path d="M14 3v5h5M8 13h8M8 17h5" /></>,
  download: <><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M4 20h16" /></>,
  bookmark: <path d="M6 3h12v18l-6-4.5L6 21z" />,
  arrowR: <><path d="M4 12h15" /><path d="m13 6 6 6-6 6" /></>,
  arrowL: <><path d="M20 12H5" /><path d="m11 6-6 6 6 6" /></>,
  spark: <><path d="M12 3v6M12 15v6M3 12h6M15 12h6" /><circle cx="12" cy="12" r="2.4" /></>,
  filter: <path d="M3 5h18l-7 8v6l-4 2v-8z" />,
  check: <path d="m4 12 5 5L20 6" />,
  menu: <><path d="M4 7h16M4 12h16M4 17h16" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 0 1 2-2h8" /></>,
  wave: <path d="M2 12c2.5-6 5-6 7.5 0s5 6 7.5 0 5-6 5 0" />,
  eye: <><path d="M2 12s3.8-6 10-6 10 6 10 6-3.8 6-10 6-10-6-10-6Z" /><circle cx="12" cy="12" r="2.6" /></>,
  seed: <><path d="M12 21c0-6 3-10 8-11-1 6-4 9-8 11Z" /><path d="M12 21C12 14 9 10 4 9c1 6 4 9 8 12Z" /></>,
}

export function Icon({ n, className = 'h-4 w-4', w = 1.6 }: { n: keyof typeof P | string; className?: string; w?: number }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      {P[n] ?? null}
    </svg>
  )
}

export function Reveal({ children, delay = 0, className = '' }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      (es) => {
        es.forEach((e) => {
          if (e.isIntersecting) {
            setSeen(true)
            io.disconnect()
          }
        })
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.06 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])
  return (
    <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  )
}

export function SectionHead({
  id,
  kicker,
  title,
  latin,
  desc,
  hue = '#b4657a',
  right,
}: {
  id: string
  kicker: string
  title: string
  latin: string
  desc?: string
  hue?: string
  right?: ReactNode
}) {
  return (
    <div id={id} className="scroll-mt-24">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-2 flex items-center gap-2.5">
            <span className="h-px w-8" style={{ background: hue }} />
            <span className="text-[11px] tracking-[0.32em] uppercase" style={{ color: hue }}>
              {kicker}
            </span>
          </div>
          <h2 className="song text-[26px] leading-tight text-bone sm:text-[34px]">{title}</h2>
          <p className="lat mt-1 text-[15px] text-dim">{latin}</p>
        </div>
        {right}
      </div>
      {desc && <p className="read-sm mt-4 max-w-3xl">{desc}</p>}
      <div className="hairline mt-6" />
    </div>
  )
}

export function Chip({
  children,
  hue = '#97a4ba',
  onClick,
  active,
  title,
}: {
  children: ReactNode
  hue?: string
  onClick?: () => void
  active?: boolean
  title?: string
}) {
  const style = {
    color: active ? '#0a0d11' : hue,
    borderColor: active ? hue : `${hue}55`,
    background: active ? hue : `${hue}12`,
  }
  if (!onClick)
    return (
      <span className="chip" style={style} title={title}>
        {children}
      </span>
    )
  return (
    <button type="button" className="chip focusable cursor-pointer" style={style} onClick={onClick} title={title}>
      {children}
    </button>
  )
}

export function useLocal<T>(key: string, initial: T) {
  const [v, setV] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      return raw ? (JSON.parse(raw) as T) : initial
    } catch {
      return initial
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(v))
    } catch {
      /* 隐私模式下忽略 */
    }
  }, [key, v])
  return [v, setV] as const
}

export function Spores({ n = 14 }: { n?: number }) {
  const items = Array.from({ length: n }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280
    const r = seed / 233280
    return {
      left: `${(r * 100).toFixed(2)}%`,
      top: `${((i * 37) % 100).toFixed(2)}%`,
      size: 1 + ((i * 7) % 3),
      dur: 14 + ((i * 5) % 16),
      delay: -(i * 1.7),
      hue: i % 3 === 0 ? '#4fd8c4' : i % 3 === 1 ? '#b57bff' : '#e8b44a',
    }
  })
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {items.map((s, i) => (
        <span
          key={i}
          className="drift absolute rounded-full"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            background: s.hue,
            boxShadow: `0 0 ${s.size * 5}px ${s.hue}`,
            animationDuration: `${s.dur}s`,
            animationDelay: `${s.delay}s`,
          }}
        />
      ))}
    </div>
  )
}

export function Toast({ msg }: { msg: string | null }) {
  if (!msg) return null
  return (
    <div className="pop-in pointer-events-none fixed bottom-6 left-1/2 z-[90] -translate-x-1/2">
      <div className="panel flex items-center gap-2 rounded-full px-4 py-2 text-[13px] text-bone shadow-2xl shadow-black/60">
        <span className="text-spore">
          <Icon n="check" className="h-3.5 w-3.5" />
        </span>
        {msg}
      </div>
    </div>
  )
}
