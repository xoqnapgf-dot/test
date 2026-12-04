import { Circ, Ell, Ln, Poly, Rect, Spk, Label, Glyph, Txt, C, INK, PICK_KEYS, backOut, easeOut, h1, seg, lerp, clamp } from '../lib/core'
import type { P } from '../lib/core'
import { rocketLift, GROW_T, GROW_SCALES, T_HATCH2, A } from '../lib/timeline'

const G = 704

export function Fireflies({ t, n = 9, x0 = 560, w = 900, y0 = 260, h = 330, op = 1 }: { t: number; n?: number; x0?: number; w?: number; y0?: number; h?: number; op?: number }) {
  return (
    <g>
      {Array.from({ length: n }, (_, i) => {
        const x = x0 + h1(i * 5) * w + Math.sin(t * 0.6 + i) * 34
        const y = y0 + h1(i * 5 + 1) * h + Math.cos(t * 0.8 + i * 1.7) * 26
        const o = (0.45 + 0.55 * Math.sin(t * 2.2 + i * 2)) * op
        return (
          <g key={i} opacity={Math.max(0, o)}>
            <circle cx={x} cy={y} r={14} fill="url(#glowGrad)" />
            <circle cx={x} cy={y} r={3} fill="#fffbd0" />
          </g>
        )
      })}
    </g>
  )
}

export function Nest({ x, p }: { x: number; p: number }) {
  return (
    <g>
      <Ell cx={x} cy={G - 2} rx={150} ry={22} fill="#d9b27c" sw={5} draw={p} amp={2} />
      {Array.from({ length: 11 }, (_, i) => {
        const dx = (i - 5) * 25
        return <Ln key={i} pts={[[x + dx - 10, G + 8], [x + dx + 16, G - 12 - (i % 3) * 3]]} stroke={C.wood} sw={4} draw={seg(p, 0.4 + i * 0.04, 0.9)} amp={0.8} />
      })}
      <Ln pts={[[x - 120, G - 12], [x - 70, G - 22], [x - 20, G - 14]]} stroke={INK} sw={3} draw={seg(p, 0.6, 1)} opacity={0.5} />
    </g>
  )
}

/* ---------------- 6 : electricity ---------------- */
export function Scene6({ lt, t }: { lt: number; t: number }) {
  const B: [number, number, number][] = [
    [900, 90, 180],
    [1000, 82, 262],
    [1092, 100, 214],
    [1204, 72, 330],
    [1286, 96, 190],
    [1394, 112, 252],
  ]
  const lamp = clamp((lt - 0.5) * 3) * (0.9 + 0.1 * Math.sin(t * 30) * (lt < 1.2 ? 1 : 0.2))
  return (
    <g>
      {B.map(([x, w, h], i) => {
        const p = seg(lt, -1 + i * 0.12, 0.5 + i * 0.12)
        const rows = Math.floor((h - 30) / 44)
        return (
          <g key={i}>
            <Rect x={x} y={G - h} w={w} h={h + 2} fill={C.navy} sw={4.5} draw={p} />
            {Array.from({ length: rows * 2 }, (_, k) => {
              const r = Math.floor(k / 2)
              const c = k % 2
              const wx = x + 16 + c * (w / 2 - 6)
              const wy = G - h + 18 + r * 44
              const on = lt > 0.9 + h1(i * 17 + k) * 2.2
              return (
                <g key={k} opacity={p}>
                  {on && <rect x={wx - 5} y={wy - 5} width={w / 2 - 14 + 10} height={34} rx={6} fill={C.butter} opacity={0.25} />}
                  <rect x={wx} y={wy} width={w / 2 - 14} height={24} rx={4} fill={on ? C.butter : '#565a9e'} stroke={INK} strokeWidth={2.5} />
                </g>
              )
            })}
          </g>
        )
      })}
      {/* street lamp */}
      <Ln pts={[[740, 706], [740, 474]]} sw={9} draw={seg(lt, -0.4, 0.5)} />
      <Ln pts={[[740, 474], [776, 470]]} sw={8} draw={seg(lt, 0.2, 0.6)} />
      <Poly pts={[[758, 466], [796, 466], [788, 486], [766, 486]]} fill={C.butter} sw={4} draw={seg(lt, 0.2, 0.7)} />
      <polygon points="768,488 786,488 860,704 696,704" fill={C.butter} opacity={0.22 * lamp} />
      <circle cx={777} cy={480} r={110} fill="url(#glowGrad)" opacity={lamp * 0.8} />
      {[0, 1, 2].map((k) => {
        const a = t * (2 + k * 0.7) + k * 2
        return <circle key={k} cx={777 + Math.cos(a) * (28 + k * 8)} cy={470 + Math.sin(a * 1.3) * 18} r={2.5} fill={INK} opacity={lamp} />
      })}
      <Label x={800} y={140} text="1879" p={seg(lt, 1.2, 2.4)} />
    </g>
  )
}

/* ---------------- 7 : the moon ---------------- */
export function Scene7({ lt, t }: { lt: number; t: number }) {
  const lift = rocketLift(lt)
  const shake = lt > 0.5 && lt < 1.5 ? Math.sin(t * 70) * 2.6 : 0
  const count = lt < 0 ? 0 : lt < 0.5 ? 3 : lt < 1.0 ? 2 : lt < 1.5 ? 1 : 0
  const cp = lt < 1.5 ? (lt % 0.5) / 0.5 : 0
  const fl = lt > 1.4 ? 1 : 0
  return (
    <g>
      {/* moon */}
      <g opacity={seg(lt, -1.5, 0.3)}>
        <circle cx={1330} cy={250} r={190} fill="url(#glowGrad)" opacity={0.5} />
        <Circ cx={1330} cy={250} r={118} fill="#fff6dc" sw={5} amp={1.8} />
        {[[1290, 220, 24], [1370, 290, 18], [1350, 195, 12], [1280, 295, 14]].map(([x, y, r], i) => (
          <Circ key={i} cx={x} cy={y} r={r} fill="#eadfbd" sw={3.5} amp={0.8} />
        ))}
      </g>
      {/* count down */}
      {count > 0 && (
        <g transform={`translate(790 300) scale(${0.7 + 0.5 * backOut(cp)})`} opacity={1 - cp * 0.6}>
          <Txt x={0} y={30} size={120} fill={C.butter}>
            {String(count)}
          </Txt>
        </g>
      )}
      {/* pad */}
      <Rect x={950} y={694} w={140} h={14} fill={C.stone} sw={4.5} draw={seg(lt, -0.6, 0.3)} />
      <Ln pts={[[974, 694], [960, 640]]} sw={5} draw={seg(lt, -0.2, 0.5)} />
      <Ln pts={[[1066, 694], [1080, 640]]} sw={5} draw={seg(lt, -0.2, 0.5)} />
      {/* smoke */}
      {Array.from({ length: 9 }, (_, i) => {
        const u = seg(lt, 1.2 + i * 0.06, 3.2 + i * 0.1)
        if (u <= 0) return null
        const dir = i % 2 ? 1 : -1
        return <circle key={i} cx={1020 + dir * (20 + u * (60 + i * 14))} cy={G - 24 - (i % 3) * 8} r={20 + u * 48} fill="#f4effa" opacity={(1 - u) * 0.95} stroke={INK} strokeOpacity={0.3} strokeWidth={2.5} />
      })}
      {/* rocket */}
      <g transform={`translate(${1020 + shake} ${696 - lift})`}>
        {fl > 0 && (
          <g>
            <path d={`M-22 -22Q0 ${60 + Math.sin(t * 40) * 14} 22 -22Z`} fill={C.fire} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M-11 -22Q0 ${30 + Math.sin(t * 33) * 10} 11 -22Z`} fill={C.butter} />
          </g>
        )}
        <Poly pts={[[-38, -62], [-76, 2], [-38, -22]]} fill={C.coral} sw={5} />
        <Poly pts={[[38, -62], [76, 2], [38, -22]]} fill={C.coral} sw={5} />
        <Poly pts={[[0, -232], [36, -172], [40, -20], [-40, -20], [-36, -172]]} fill={C.white} sw={5.5} />
        <Poly pts={[[0, -232], [36, -172], [-36, -172]]} fill={C.coral} sw={4.5} amp={0.6} />
        <Ln pts={[[-38, -52], [38, -52]]} stroke={C.coral} sw={8} />
        <Circ cx={0} cy={-128} r={17} fill={C.sky} sw={5} />
        <Spk x={6} y={-134} r={5} fill="#fff" />
      </g>
      <Label x={640} y={150} text="1969" p={seg(lt, 2.0, 3.2)} />
    </g>
  )
}

/* ---------------- 8 : the web ---------------- */
const PIX = [
  '.XX.XX.',
  'XXXXXXX',
  'XXXXXXX',
  '.XXXXX.',
  '..XXX..',
  '...X...',
]
const NODES: P[] = [[1220, 190], [1500, 170], [1520, 400], [1290, 420], [1180, 320]]
export function Scene8({ lt, t }: { lt: number; t: number }) {
  const mon = seg(lt, -0.8, 0.8)
  const globe = backOut(seg(lt, 0.2, 1.0))
  const hub: P = [1080, 452]
  const targets: P[] = [...NODES, [1400, 300]]
  return (
    <g>
      {/* network */}
      {targets.map((n, i) => {
        const p = seg(lt, 0.6 + i * 0.15, 1.2 + i * 0.15)
        return (
          <g key={i}>
            <Ln pts={[hub, [(hub[0] + n[0]) / 2 + (i % 2 ? 20 : -20), (hub[1] + n[1]) / 2 - 20], n]} sw={3} stroke={C.sky} draw={p} opacity={0.8} />
            {p >= 1 &&
              [0, 1].map((k) => {
                const u = (t * 0.45 + i * 0.17 + k * 0.5) % 1
                const x = lerp(hub[0], n[0], u)
                const y = lerp(hub[1], n[1], u) - Math.sin(Math.PI * u) * 20
                return <circle key={k} cx={x} cy={y} r={5} fill={C.butter} stroke={INK} strokeWidth={1.5} />
              })}
          </g>
        )
      })}
      {NODES.map((n, i) => (
        <g key={i} transform={`translate(${n[0]} ${n[1]}) scale(${backOut(seg(lt, 0.5 + i * 0.15, 1.1 + i * 0.15))})`}>
          <Circ cx={0} cy={0} r={13} fill={[C.pink, C.mint, C.butter, C.lav, C.coral][i]} sw={4} />
        </g>
      ))}
      <g transform={`translate(1400 300) scale(${globe})`}>
        <Circ cx={0} cy={0} r={72} fill={C.sky} sw={5} />
        <Poly pts={[[-40, -30], [-10, -48], [10, -20], [-8, 6], [-30, 0]]} fill={C.leaf} sw={3} off={false} />
        <Poly pts={[[16, 10], [44, 4], [40, 38], [20, 46]]} fill={C.leaf} sw={3} off={false} />
        <Ell cx={0} cy={0} rx={30} ry={72} fill="none" sw={2.5} />
        <Ln pts={[[-72, 0], [72, 0]]} sw={2.5} />
      </g>
      {/* desk + monitor */}
      <Rect x={920} y={692} w={320} h={14} fill={C.wood} sw={4.5} draw={mon} />
      <Rect x={960} y={470} w={240} h={158} fill="#34376c" sw={5.5} draw={mon} />
      <Rect x={974} y={484} w={212} h={130} fill="#c7ecff" sw={3.5} draw={mon} off={false} />
      <Ln pts={[[1080, 628], [1080, 676]]} sw={9} draw={mon} />
      <Ln pts={[[1030, 678], [1130, 678]]} sw={9} draw={mon} />
      {PIX.map((row, y) =>
        row.split('').map((c, x) => {
          if (c !== 'X') return null
          const p = seg(lt, 0.7 + (x + y * 7) * 0.035, 0.9 + (x + y * 7) * 0.035)
          if (p <= 0) return null
          const s = 15 * backOut(p)
          return <rect key={x + '-' + y} x={1080 - 52.5 + x * 15 + (15 - s) / 2} y={496 + y * 15 + (15 - s) / 2} width={s} height={s} fill={C.coral} />
        })
      )}
      {[0, 1, 2].map((k) => {
        const u = (t * 0.9 - k * 0.28) % 1.4
        const pp = u < 0 ? 0 : clamp(u / 0.7) * (1 - clamp((u - 0.7) / 0.7))
        const r = 36 + k * 30
        return (
          <path
            key={k}
            d={`M${hub[0] - r * 0.8} ${hub[1] - 4 - r * 0.2}Q${hub[0]} ${hub[1] - r * 1.45} ${hub[0] + r * 0.8} ${hub[1] - 4 - r * 0.2}`}
            fill="none"
            stroke={C.mint}
            strokeWidth={8}
            strokeLinecap="round"
            opacity={pp * mon}
          />
        )
      })}
      {[0, 1, 2].map((k) => {
        const u = (t * 0.35 + k / 3) % 1
        return <path key={k} transform={`translate(${860 + k * 70 + Math.sin(u * 6) * 8} ${620 - u * 320}) scale(${0.5 + 0.3 * k * 0.3})`} d="M0 16C-22 2-14 -16 0 -6C14 -16 22 2 0 16Z" fill={C.pink} stroke={INK} strokeWidth={3.5} opacity={(1 - u) * mon} />
      })}
      <Label x={780} y={160} text="1991" p={seg(lt, 1.4, 2.6)} />
    </g>
  )
}

/* ---------------- 9 : the egg ---------------- */
export function Scene9({ lt, t }: { lt: number; t: number }) {
  return (
    <g>
      <Nest x={900} p={seg(lt, -1.5, 0.8)} />
      <Fireflies t={t} n={11} op={seg(lt, 0, 2) } />
    </g>
  )
}

/* ---------------- 10 : growing up ---------------- */
const YEARS = ['1950', '1997', '2016', '2022']
export function Scene10({ lt, t }: { lt: number; t: number }) {
  const tNow = A[10] + lt
  return (
    <g>
      {/* aurora */}
      {[0, 1, 2].map((k) => {
        let top = ''
        let bot = ''
        for (let x = -200; x <= 1800; x += 50) {
          const y = 110 + k * 46 + Math.sin(x * 0.004 + t * 0.5 + k * 2) * 34
          top += (x === -200 ? 'M' : 'L') + x + ' ' + y
          bot = `L${x} ${y + 70 + Math.sin(x * 0.006 + t * 0.7 + k) * 16}` + bot
        }
        return <path key={k} d={top + bot + 'Z'} fill={[C.mint, C.lav, C.pink][k]} opacity={0.2 * seg(lt, -1.5, 0.5)} />
      })}
      {/* ruler */}
      <Rect x={1352} y={300} w={86} h={406} fill={C.wood} sw={5.5} draw={seg(lt, -0.8, 0.6)} />
      {Array.from({ length: 10 }, (_, i) => (
        <Ln key={i} pts={[[1352, 330 + i * 38], [1352 + (i % 2 ? 18 : 30), 330 + i * 38]]} sw={2.5} stroke={INK} draw={seg(lt, 0.2, 0.8)} opacity={0.4} amp={0.4} />
      ))}
      {GROW_T.map((gt, k) => {
        const y = G - 138 * GROW_SCALES[k]
        const p = seg(tNow, gt + 0.3, gt + 1.2)
        return (
          <g key={k}>
            <Ln pts={[[1330, y], [1440, y]]} stroke={C.coral} sw={6} draw={p} />
            <Txt x={1318} y={y + 9} size={30} anchor="end" opacity={clamp(p * 2)}>
              {YEARS[k]}
            </Txt>
          </g>
        )
      })}
      <Fireflies t={t} n={7} x0={400} w={800} y0={180} h={200} op={0.7} />
    </g>
  )
}

/* ---------------- 11 : you ---------------- */
export function Scene11({ lt, t }: { lt: number; t: number }) {
  const x0 = 640
  const x1 = 1560
  const pts: [number, number][] = Array.from({ length: 8 }, (_, i) => {
    const u = (i + 0.5) / 8
    return [lerp(x0, x1, u), 200 + 64 * Math.sin(Math.PI * u)]
  })
  let d = `M${x0 - 40} 170`
  for (let i = 0; i <= 24; i++) {
    const u = i / 24
    d += `L${lerp(x0 - 40, x1 + 40, u)} ${170 + 100 * Math.sin(Math.PI * u) }`
  }
  const bright = seg(lt, 1.2, 3.9)
  void bright
  return (
    <g>
      <Nest x={1180} p={seg(lt, -1.8, 0.2)} />
      {/* garland of everything humans made */}
      <path d={d} fill="none" stroke={INK} strokeWidth={4} strokeLinecap="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - easeOut(seg(lt, -1.6, 0.8))} />
      {pts.map(([x, y], i) => {
        const p = backOut(seg(lt, -1 + i * 0.2, -0.3 + i * 0.2))
        if (p <= 0) return null
        const y2 = 170 + 100 * Math.sin(Math.PI * ((x - (x0 - 40)) / (x1 - x0 + 80)))
        const sw = Math.sin(t * 1.6 + i) * 4
        void y
        return (
          <g key={i} transform={`translate(${x} ${y2}) rotate(${sw}) scale(${p})`}>
            <Poly pts={[[-40, 0], [40, 0], [0, 100]]} fill={[C.coral, C.butter, C.mint, C.sky, C.lav, C.pink, C.peach, C.leaf][i]} sw={4} amp={0.8} />
            <g transform="translate(0 36)">
              <Glyph k={PICK_KEYS[i]} s={0.8} t={t} />
            </g>
          </g>
        )
      })}
      <Fireflies t={t} n={12} x0={500} w={1000} y0={300} h={330} op={0.9} />
      {/* flowers */}
      {[560, 640, 1420, 1500, 1330].map((x, i) => {
        const p = backOut(seg(lt, -1 + i * 0.15, 0.2 + i * 0.15))
        if (p <= 0) return null
        const sway = Math.sin(t * 1.5 + i) * 3
        return (
          <g key={i} transform={`translate(${x} ${G + 10}) scale(${p})`}>
            <path d={`M0 0Q${sway} -30 ${sway * 1.5} -52`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            <g transform={`translate(${sway * 1.5} -56)`}>
              {[0, 1, 2, 3, 4].map((k) => (
                <circle key={k} cx={Math.cos((k / 5) * 6.28) * 10} cy={Math.sin((k / 5) * 6.28) * 10} r={8} fill={[C.pink, C.butter, C.sky, C.lav, C.coral][i]} stroke={INK} strokeWidth={2.5} />
              ))}
              <circle r={6} fill={C.cream} stroke={INK} strokeWidth={2.5} />
            </g>
          </g>
        )
      })}
      <circle cx={1180} cy={560} r={260} fill="url(#glowGrad)" opacity={0.35 * seg(lt, T_HATCH2 - A[11], T_HATCH2 - A[11] + 1)} />
    </g>
  )
}
