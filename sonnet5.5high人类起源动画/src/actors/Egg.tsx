import { Ln, Spk, C, INK, clamp, easeOut, h1, seg, spline, GLYPH_COLORS } from '../lib/core'
import type { P } from '../lib/core'

/* egg outline, 224 high, centred at 0,0 */
const RX = 82
const RY = 112
const eggX = (th: number) => RX * Math.sin(th) * (1 - 0.15 * Math.cos(th))
const eggY = (th: number) => -RY * Math.cos(th)
const EGG_PTS: P[] = Array.from({ length: 30 }, (_, i) => {
  const th = (i / 30) * Math.PI * 2
  return [eggX(th), eggY(th)] as P
})
export const EGG_D = spline(EGG_PTS, true)

const CRACK: P[] = [[-84, -20], [-58, -4], [-36, -26], [-12, -2], [10, -28], [32, -6], [56, -26], [84, -10]]
const TOP_CLIP = 'M-120 -300L120 -300L120 -10' + CRACK.slice().reverse().map((p) => `L${p[0]} ${p[1]}`).join('') + 'L-120 -10Z'
const BOT_CLIP = 'M-120 300L120 300L120 -10' + CRACK.slice().reverse().map((p) => `L${p[0]} ${p[1]}`).join('') + 'L-120 -10Z'
// plain polyline for the break line
const BREAK_D = 'M' + CRACK.map((p) => `${p[0]} ${p[1]}`).join('L')

/** halftone dots that make the egg look like it is made of bits */
const DOTS: { x: number; y: number; r: number; c: number }[] = []
for (let gy = -104; gy <= 104; gy += 17) {
  for (let gx = -78; gx <= 78; gx += 17) {
    const x = gx + (Math.round((gy + 104) / 17) % 2) * 8
    const cosT = clamp(-gy / RY, -1, 1)
    const sinT = Math.sqrt(1 - cosT * cosT)
    const wAt = RX * sinT * (1 - 0.15 * cosT)
    if (Math.abs(x) < wAt - 8) {
      const k = Math.floor(h1(gx * 31 + gy * 7) * 100)
      DOTS.push({ x, y: gy, r: 2.2 + h1(gx * 13 + gy * 5) * 4.2, c: k })
    }
  }
}
const PAL1 = ['flame', 'wheat', 'tablet', 'book', 'gear', 'bulb', 'rocket', 'wifi'].map((k) => GLYPH_COLORS[k])
const PAL2 = [C.pink, C.sky, C.mint, C.lav, C.butter, C.peach]

export function EggDefs() {
  return (
    <defs>
      <clipPath id="eggTop">
        <path d={TOP_CLIP} />
      </clipPath>
      <clipPath id="eggBot">
        <path d={BOT_CLIP} />
      </clipPath>
      <radialGradient id="eggGrad" cx="0.38" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#fffdf4" />
        <stop offset="0.7" stopColor="#fff0d2" />
        <stop offset="1" stopColor="#ffdcb4" />
      </radialGradient>
    </defs>
  )
}

function Body({ pal, t, glow }: { pal: string[]; t: number; glow: number }) {
  return (
    <g>
      <path d={EGG_D} fill="url(#eggGrad)" />
      {DOTS.map((d, i) => (
        <circle
          key={i}
          cx={d.x}
          cy={d.y}
          r={d.r * (1 + glow * 0.25 * Math.sin(t * 5 + i))}
          fill={pal[d.c % pal.length]}
          opacity={0.85}
        />
      ))}
      <path d={EGG_D} fill="none" stroke={INK} strokeWidth={5} strokeLinejoin="round" />
    </g>
  )
}

export interface EggProps {
  cx: number
  cy: number
  scale: number
  rot?: number
  alpha?: number
  glow?: number
  /** 0..1 crack progress */
  crack?: number
  /** seconds since the shell broke (<0 = intact) */
  ts?: number
  kind?: 1 | 2
  t: number
}

export function Egg({ cx, cy, scale, rot = 0, alpha = 1, glow = 0, crack = 0, ts = -1, kind = 1, t }: EggProps) {
  if (alpha <= 0.01 || scale <= 0.01) return null
  const pal = kind === 1 ? PAL1 : PAL2
  const broken = ts >= 0
  const k = clamp(ts / 0.93)
  const capX = 170 * easeOut(k)
  const capY = -520 * Math.min(ts, 0.93) + 750 * Math.min(ts, 0.93) * Math.min(ts, 0.93)
  const capR = 78 * easeOut(k)
  return (
    <g transform={`translate(${cx} ${cy}) rotate(${rot}) scale(${scale})`} opacity={alpha}>
      {glow > 0 && <circle cx={0} cy={0} r={190} fill="url(#glowGrad)" opacity={glow * (0.75 + 0.25 * Math.sin(t * 4))} />}
      {!broken ? (
        <>
          <Body pal={pal} t={t} glow={glow} />
          {crack > 0 && <Ln pts={CRACK} stroke={INK} sw={4.5} amp={0.8} step={30} draw={crack} />}
        </>
      ) : (
        <>
          <g clipPath="url(#eggBot)">
            <Body pal={pal} t={t} glow={0} />
          </g>
          <path d={BREAK_D} stroke={INK} strokeWidth={4.5} fill="none" strokeLinejoin="round" />
          <g transform={`translate(${capX} ${capY}) rotate(${capR})`}>
            <g clipPath="url(#eggTop)">
              <Body pal={pal} t={t} glow={0} />
            </g>
            <path d={BREAK_D} stroke={INK} strokeWidth={4.5} fill="none" strokeLinejoin="round" />
          </g>
        </>
      )}
    </g>
  )
}


/** sparkles, rays and paper confetti on hatching */
export function Burst({ cx, cy, ts }: { cx: number; cy: number; ts: number }) {
  if (ts < 0 || ts > 3.2) return null
  const rays = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * Math.PI * 2 + 0.2
    const len = 60 + 260 * easeOut(seg(ts, 0, 0.7))
    const o = 1 - seg(ts, 0.3, 1.1)
    return (
      <line
        key={i}
        x1={cx + Math.cos(a) * 70}
        y1={cy + Math.sin(a) * 70}
        x2={cx + Math.cos(a) * len}
        y2={cy + Math.sin(a) * len}
        stroke={i % 2 ? C.butter : C.pink}
        strokeWidth={7}
        strokeLinecap="round"
        opacity={o}
      />
    )
  })
  const stars = Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2 + h1(i) * 0.6
    const sp = 160 + h1(i + 40) * 240
    const u = easeOut(seg(ts, 0, 1.6))
    return (
      <Spk
        key={i}
        x={cx + Math.cos(a) * sp * u}
        y={cy + Math.sin(a) * sp * u * 0.8 + 90 * u * u * seg(ts, 1, 3)}
        r={(10 + h1(i + 9) * 14) * (1 - seg(ts, 1.4, 3))}
        fill={[C.butter, C.pink, C.sky, C.mint][i % 4]}
        rot={ts * 120 + i * 30}
      />
    )
  })
  const cols = [C.coral, C.butter, C.sky, C.mint, C.lav, C.pink]
  const confetti = Array.from({ length: 26 }, (_, i) => {
    const a = -Math.PI / 2 + (h1(i + 100) - 0.5) * 2.4
    const sp = 220 + h1(i + 200) * 360
    const u = Math.min(ts, 3)
    const x = cx + Math.cos(a) * sp * easeOut(seg(u, 0, 1.2)) + Math.sin(u * 3 + i) * 14
    const y = cy + Math.sin(a) * sp * easeOut(seg(u, 0, 1.2)) + 260 * u * u * 0.35
    const s = 9 + h1(i + 300) * 9
    return (
      <polygon
        key={i}
        points={`0,${-s} ${s},${s * 0.8} ${-s},${s * 0.8}`}
        fill={cols[i % 6]}
        stroke={INK}
        strokeWidth={2}
        strokeLinejoin="round"
        transform={`translate(${x} ${y}) rotate(${ts * 220 * (h1(i + 5) - 0.5) + i * 40}) scale(${1 - seg(ts, 2.2, 3.2)})`}
      />
    )
  })
  return (
    <g>
      {rays}
      {confetti}
      {stars}
    </g>
  )
}

export function Spark({ x, y, s, t, alpha = 1 }: { x: number; y: number; s: number; t: number; alpha?: number }) {
  if (s <= 0.01 || alpha <= 0.01) return null
  const pulse = 1 + Math.sin(t * 5) * 0.08
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} opacity={alpha}>
      <circle r={34 * pulse} fill="url(#glowGrad)" />
      <Spk x={0} y={0} r={19 * pulse} fill={C.butter} rot={t * 30} />
      <circle r={6} fill="#fffdf0" />
    </g>
  )
}
