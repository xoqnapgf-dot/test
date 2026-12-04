import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

export type P = [number, number]

export const INK = '#3b2f4a'
export const PAPER = '#fff6e5'
export const FONT =
  '"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS","Marker Felt","PingFang SC","Microsoft YaHei","Noto Sans",system-ui,sans-serif'

export const C = {
  coral: '#ff8a7a',
  butter: '#ffd56b',
  mint: '#8fd6b0',
  sky: '#8ecdf0',
  lav: '#b9a6f0',
  peach: '#ffc2a1',
  pink: '#ff9fbf',
  clay: '#e9b98a',
  wood: '#b98a63',
  stone: '#bdb7cf',
  cream: '#fff3dc',
  leaf: '#7cc47f',
  fire: '#ff7a45',
  white: '#fffaf0',
  navy: '#3d3f7a',
}

/* ---------- math ---------- */
export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
export const easeIn = (x: number) => x * x * x
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const backOut = (x: number) => {
  const c1 = 1.70158
  const c3 = c1 + 1
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2)
}
export const elastic = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin(((x * 10 - 0.75) * (2 * Math.PI)) / 3) + 1
/** trapezoid window: ramps up a..b, down c..d */
export const win = (t: number, a: number, b: number, c: number, d: number) => seg(t, a, b) * (1 - seg(t, c, d))

/* ---------- colors ---------- */
const hexRe = (c: string): [number, number, number] => {
  const h = c.replace('#', '')
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]
}
export const mix = (a: string, b: string, t: number) => {
  const x = hexRe(a)
  const y = hexRe(b)
  const r = (i: number) => Math.round(x[i] + (y[i] - x[i]) * t)
  return `rgb(${r(0)},${r(1)},${r(2)})`
}
const toRgb = (c: string): [number, number, number] => {
  if (c.startsWith('rgb')) {
    const m = c.match(/\d+/g)!
    return [+m[0], +m[1], +m[2]]
  }
  return hexRe(c)
}
export const mixAny = (a: string, b: string, t: number) => {
  const x = toRgb(a)
  const y = toRgb(b)
  const r = (i: number) => Math.round(x[i] + (y[i] - x[i]) * t)
  return `rgb(${r(0)},${r(1)},${r(2)})`
}
export const mixArr = (arr: string[], f: number) => {
  const i = clamp(Math.floor(f), 0, arr.length - 1)
  const j = Math.min(arr.length - 1, i + 1)
  return mix(arr[i], arr[j], smooth(clamp(f - i)))
}
export const numArr = (arr: number[], f: number) => {
  const i = clamp(Math.floor(f), 0, arr.length - 1)
  const j = Math.min(arr.length - 1, i + 1)
  return lerp(arr[i], arr[j], smooth(clamp(f - i)))
}

/* ---------- random ---------- */
export const hashStr = (s: string) => {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}
export const rng = (seed: number) => {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const h1 = (n: number) => rng(Math.floor(n) * 9973 + 17)()

/* ---------- path building ---------- */
const f1 = (n: number) => Math.round(n * 10) / 10

export function spline(pts: P[], closed: boolean): string {
  const n = pts.length
  if (n < 2) return ''
  const get = (i: number) => (closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))])
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`
  const end = closed ? n : n - 1
  for (let i = 0; i < end; i++) {
    const p0 = get(i - 1)
    const p1 = get(i)
    const p2 = get(i + 1)
    const p3 = get(i + 2)
    const c1x = p1[0] + (p2[0] - p0[0]) / 6
    const c1y = p1[1] + (p2[1] - p0[1]) / 6
    const c2x = p2[0] - (p3[0] - p1[0]) / 6
    const c2y = p2[1] - (p3[1] - p1[1]) / 6
    d += `C${f1(c1x)} ${f1(c1y)} ${f1(c2x)} ${f1(c2y)} ${f1(p2[0])} ${f1(p2[1])}`
  }
  return closed ? d + 'Z' : d
}

function sketch(pts: P[], closed: boolean, amp: number, step: number, seed: number): string {
  const r = rng(seed)
  const out: P[] = []
  const n = pts.length
  const segs = closed ? n : n - 1
  for (let i = 0; i < segs; i++) {
    const a = pts[i]
    const b = pts[(i + 1) % n]
    const dx = b[0] - a[0]
    const dy = b[1] - a[1]
    const len = Math.hypot(dx, dy) || 1
    const k = Math.max(1, Math.round(len / step))
    const nx = -dy / len
    const ny = dx / len
    for (let j = 0; j < k; j++) {
      const u = j / k
      const o = (r() - 0.5) * 2 * amp
      out.push([a[0] + dx * u + nx * o, a[1] + dy * u + ny * o])
    }
  }
  if (!closed) {
    const l = pts[n - 1]
    out.push([l[0] + (r() - 0.5) * amp, l[1] + (r() - 0.5) * amp])
  }
  return spline(out, closed)
}

/* ---------- contexts ---------- */
export const BoilCtx = createContext(0)
export const InkCtx = createContext(INK)

const cache = new Map<string, string>()

export interface SkProps {
  pts: P[]
  closed?: boolean
  fill?: string
  stroke?: string
  sw?: number
  draw?: number
  amp?: number
  step?: number
  opacity?: number
  off?: boolean
}

export function Sk({
  pts,
  closed = false,
  fill = 'none',
  stroke,
  sw = 5,
  draw = 1,
  amp = 1.5,
  step = 44,
  opacity = 1,
  off = true,
}: SkProps) {
  const boil = useContext(BoilCtx)
  const ink = useContext(InkCtx)
  if (draw <= 0.002 || opacity <= 0.002) return null
  let key = ''
  for (let i = 0; i < pts.length; i++) key += Math.round(pts[i][0] * 2) + ',' + Math.round(pts[i][1] * 2) + ';'
  const ck = key + (closed ? 'c' : 'o') + amp + '|' + step + '|' + boil
  let d = cache.get(ck)
  if (!d) {
    d = sketch(pts, closed, amp, step, hashStr(key) + boil * 7919)
    if (cache.size > 6000) cache.clear()
    cache.set(ck, d)
  }
  const s = stroke ?? ink
  const full = draw >= 0.999
  const fp = closed && fill !== 'none' ? clamp((draw - 0.5) / 0.5) : 0
  return (
    <g opacity={opacity}>
      {fp > 0 && <path d={d} fill={fill} opacity={fp} stroke="none" transform={off ? 'translate(2.5 3)' : undefined} />}
      {sw > 0 && s !== 'none' && (
        <path
          d={d}
          fill="none"
          stroke={s}
          strokeWidth={sw}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={full ? undefined : 1}
          strokeDasharray={full ? undefined : '1 1'}
          strokeDashoffset={full ? undefined : 1 - draw}
        />
      )}
    </g>
  )
}

type Rest = Omit<SkProps, 'pts' | 'closed'>

export const ellPts = (cx: number, cy: number, rx: number, ry: number, n?: number): P[] => {
  const k = n ?? clamp(Math.round((rx + ry) / 8), 9, 26)
  const out: P[] = []
  for (let i = 0; i < k; i++) {
    const a = -Math.PI / 2 + (i / k) * Math.PI * 2
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}
export const rectPts = (x: number, y: number, w: number, h: number): P[] => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
]

export function Ell({ cx, cy, rx, ry, amp, ...r }: { cx: number; cy: number; rx: number; ry: number } & Rest) {
  return <Sk {...r} pts={ellPts(cx, cy, rx, ry)} closed amp={amp ?? Math.min(1.5, Math.min(rx, ry) * 0.1)} />
}
export function Circ({ cx, cy, r, amp, ...rest }: { cx: number; cy: number; r: number } & Rest) {
  return <Sk {...rest} pts={ellPts(cx, cy, r, r)} closed amp={amp ?? Math.min(1.5, r * 0.1)} />
}
export function Rect({ x, y, w, h, ...r }: { x: number; y: number; w: number; h: number } & Rest) {
  return <Sk {...r} pts={rectPts(x, y, w, h)} closed step={r.step ?? 36} />
}
export function Poly({ pts, ...r }: { pts: P[] } & Rest) {
  return <Sk {...r} pts={pts} closed />
}
export function Ln({ pts, ...r }: { pts: P[] } & Rest) {
  return <Sk {...r} pts={pts} />
}

export function Spk({
  x,
  y,
  r,
  fill = C.butter,
  rot = 0,
  op = 1,
}: {
  x: number
  y: number
  r: number
  fill?: string
  rot?: number
  op?: number
}) {
  if (r <= 0.1 || op <= 0.01) return null
  const d = `M0 ${-r}Q${r * 0.12} ${-r * 0.12} ${r} 0Q${r * 0.12} ${r * 0.12} 0 ${r}Q${-r * 0.12} ${r * 0.12} ${-r} 0Q${-r * 0.12} ${-r * 0.12} 0 ${-r}Z`
  return (
    <path d={d} fill={fill} opacity={op} transform={`translate(${x} ${y}) rotate(${rot})`} />
  )
}

export function Txt({
  x,
  y,
  size = 40,
  children,
  fill,
  anchor = 'middle',
  opacity = 1,
  weight = 700,
}: {
  x: number
  y: number
  size?: number
  children: ReactNode
  fill?: string
  anchor?: 'start' | 'middle' | 'end'
  opacity?: number
  weight?: number
}) {
  const ink = useContext(InkCtx)
  return (
    <text
      x={x}
      y={y}
      fontFamily={FONT}
      fontSize={size}
      fontWeight={weight}
      fill={fill ?? ink}
      textAnchor={anchor}
      opacity={opacity}
      style={{ userSelect: 'none' }}
    >
      {children}
    </text>
  )
}

/** hand written year label with a scribble underline */
export function Label({ x, y, text, p }: { x: number; y: number; text: string; p: number }) {
  if (p <= 0.01) return null
  const pop = backOut(clamp(p))
  return (
    <g>
      <g transform={`translate(${x} ${y}) scale(${0.6 + 0.4 * pop})`} opacity={clamp(p * 2)}>
        <Txt x={0} y={0} size={58}>
          {text}
        </Txt>
      </g>
      <Ln
        pts={[
          [x - 120, y + 18],
          [x - 40, y + 26],
          [x + 40, y + 16],
          [x + 120, y + 24],
        ]}
        stroke={C.coral}
        sw={5}
        draw={seg(p, 0.3, 1)}
      />
    </g>
  )
}

/* ---------- little glyphs (about 40x40, centred) ---------- */
export const GLYPH_COLORS: Record<string, string> = {
  flame: C.fire,
  wheat: C.butter,
  tablet: C.clay,
  book: C.sky,
  gear: C.lav,
  bulb: C.butter,
  rocket: C.coral,
  wifi: C.mint,
  abc: C.pink,
  pawn: C.lav,
  stones: C.white,
  note: C.mint,
  pic: C.sky,
  code: C.butter,
  heart: C.pink,
}

export function Glyph({ k, s = 1, t = 0 }: { k: string; s?: number; t?: number }) {
  const body = (() => {
    switch (k) {
      case 'flame':
        return (
          <>
            <Poly
              pts={[[2, -22], [11, -8], [15, 6], [8, 18], [0, 22], [-9, 18], [-14, 6], [-8, -6], [-2, -10]]}
              fill={C.fire}
              sw={3}
              amp={0.8}
            />
            <Poly pts={[[0, 2], [6, 10], [0, 17], [-6, 10]]} fill={C.butter} sw={0} amp={0.5} />
          </>
        )
      case 'wheat':
        return (
          <>
            <Ln pts={[[0, 20], [0, -14]]} sw={3.5} amp={0.6} />
            {[-1, 1].map((d) => (
              <g key={d} transform={`rotate(${d * 32} ${d * 6} -2)`}>
                <Ell cx={d * 6} cy={-4} rx={4.5} ry={9} fill={C.butter} sw={2.5} amp={0.5} />
              </g>
            ))}
            <Ell cx={0} cy={-17} rx={4.5} ry={9} fill={C.butter} sw={2.5} amp={0.5} />
          </>
        )
      case 'tablet':
        return (
          <>
            <Rect x={-15} y={-19} w={30} h={38} fill={C.clay} sw={3} amp={0.6} />
            <Ln pts={[[-8, -9], [8, -9]]} sw={2.5} amp={0.4} />
            <Ln pts={[[-8, 0], [8, 0]]} sw={2.5} amp={0.4} />
            <Ln pts={[[-8, 9], [3, 9]]} sw={2.5} amp={0.4} />
          </>
        )
      case 'book':
        return (
          <>
            <Poly pts={[[-23, -11], [-23, 16], [0, 21], [23, 16], [23, -11]]} fill={C.sky} sw={3} amp={0.6} />
            <Poly pts={[[-19, -12], [0, -8], [0, 17], [-19, 13]]} fill={C.white} sw={2.5} amp={0.5} />
            <Poly pts={[[0, -8], [19, -12], [19, 13], [0, 17]]} fill={C.cream} sw={2.5} amp={0.5} />
            <Ln pts={[[-14, -4], [-5, -2]]} sw={2} amp={0.3} />
            <Ln pts={[[5, -2], [14, -4]]} sw={2} amp={0.3} />
          </>
        )
      case 'gear': {
        const pts: P[] = []
        for (let i = 0; i < 16; i++) {
          const a = (i / 16) * Math.PI * 2
          const r = i % 2 ? 14 : 20
          pts.push([Math.cos(a) * r, Math.sin(a) * r])
        }
        return (
          <g transform={`rotate(${t * 40})`}>
            <Poly pts={pts} fill={C.lav} sw={3} amp={0.4} />
            <Circ cx={0} cy={0} r={5.5} fill={C.cream} sw={2.5} amp={0.3} />
          </g>
        )
      }
      case 'bulb':
        return (
          <>
            <Rect x={-6} y={7} w={12} h={10} fill={C.stone} sw={2.5} amp={0.4} />
            <Circ cx={0} cy={-6} r={14} fill={C.butter} sw={3} amp={0.6} />
            <Ln pts={[[-4, 7], [-4, -2], [0, -6], [4, -2], [4, 7]]} sw={2} amp={0.3} />
          </>
        )
      case 'rocket':
        return (
          <>
            <Poly pts={[[-8, 2], [-17, 15], [-8, 10]]} fill={C.coral} sw={2.5} amp={0.4} />
            <Poly pts={[[8, 2], [17, 15], [8, 10]]} fill={C.coral} sw={2.5} amp={0.4} />
            <Poly pts={[[0, -23], [9, -10], [9, 12], [-9, 12], [-9, -10]]} fill={C.white} sw={3} amp={0.5} />
            <Poly pts={[[0, -23], [9, -10], [-9, -10]]} fill={C.coral} sw={2.5} amp={0.3} />
            <Circ cx={0} cy={0} r={4} fill={C.sky} sw={2} amp={0.2} />
          </>
        )
      case 'wifi':
        return (
          <>
            <path d="M-18 -4Q0 -22 18 -4" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <path d="M-11 3Q0 -9 11 3" fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" />
            <circle cx={0} cy={11} r={4} fill={C.mint} stroke={INK} strokeWidth={3} />
          </>
        )
      case 'abc':
        return (
          <>
            <Rect x={-16} y={-16} w={32} h={32} fill={C.pink} sw={3} amp={0.6} />
            <text x={0} y={9} fontFamily={FONT} fontWeight={800} fontSize={26} textAnchor="middle" fill={INK}>
              A
            </text>
          </>
        )
      case 'pawn':
        return (
          <>
            <Poly pts={[[-8, 18], [-5, 2], [5, 2], [8, 18]]} fill={C.lav} sw={3} amp={0.4} />
            <Circ cx={0} cy={-8} r={9} fill={C.lav} sw={3} amp={0.4} />
            <Ln pts={[[-13, 19], [13, 19]]} sw={4} amp={0.3} />
          </>
        )
      case 'stones':
        return (
          <>
            <Circ cx={-8} cy={6} r={11} fill={INK} sw={3} amp={0.3} stroke={INK} />
            <Circ cx={8} cy={-6} r={11} fill={C.white} sw={3} amp={0.3} />
          </>
        )
      case 'note':
        return (
          <>
            <Ln pts={[[6, 14], [6, -14], [16, -8]]} sw={3.5} amp={0.4} />
            <Ell cx={0} cy={14} rx={8} ry={6} fill={C.mint} sw={3} amp={0.3} />
          </>
        )
      case 'pic':
        return (
          <>
            <Rect x={-18} y={-14} w={36} h={28} fill={C.cream} sw={3} amp={0.5} />
            <Poly pts={[[-14, 10], [-5, -3], [2, 6], [8, -1], [14, 10]]} fill={C.leaf} sw={2} amp={0.3} />
            <Circ cx={8} cy={-6} r={3.5} fill={C.butter} sw={1.5} amp={0.2} />
          </>
        )
      case 'code':
        return (
          <>
            <Rect x={-20} y={-14} w={40} h={28} fill={C.butter} sw={3} amp={0.5} />
            <text x={0} y={6} fontFamily="monospace" fontWeight={800} fontSize={17} textAnchor="middle" fill={INK}>
              {'</>'}
            </text>
          </>
        )
      case 'heart':
        return (
          <path
            d="M0 16C-22 2-14 -16 0 -6C14 -16 22 2 0 16Z"
            fill={C.pink}
            stroke={INK}
            strokeWidth={3}
            strokeLinejoin="round"
          />
        )
      default:
        return null
    }
  })()
  return <g transform={`scale(${s})`}>{body}</g>
}

export const PICK_KEYS = ['flame', 'wheat', 'tablet', 'book', 'gear', 'bulb', 'rocket', 'wifi']
