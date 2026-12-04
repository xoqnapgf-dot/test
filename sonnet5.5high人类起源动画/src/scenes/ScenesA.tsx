import { Circ, Ell, Ln, Poly, Rect, Sk, Spk, Label, C, INK, backOut, easeOut, h1, seg, win, lerp } from '../lib/core'
import type { P } from '../lib/core'

const G = 704

export function Butterfly({ x, y, t, c = C.pink, s = 1 }: { x: number; y: number; t: number; c?: string; s?: number }) {
  const f = Math.abs(Math.cos(t * 12))
  return (
    <g transform={`translate(${x} ${y}) scale(${s}) rotate(${Math.sin(t * 2) * 12})`}>
      <ellipse cx={-9 * f - 1} cy={-4} rx={Math.max(1, 10 * f)} ry={12} fill={c} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={9 * f + 1} cy={-4} rx={Math.max(1, 10 * f)} ry={12} fill={c} stroke={INK} strokeWidth={2.2} />
      <ellipse cx={0} cy={0} rx={2.6} ry={10} fill={INK} />
    </g>
  )
}

export function Puffs({ x, y, t, n = 6, rise = 230, drift = 60, grow = 30, speed = 0.3, color = '#f4effa' }: { x: number; y: number; t: number; n?: number; rise?: number; drift?: number; grow?: number; speed?: number; color?: string }) {
  return (
    <g>
      {Array.from({ length: n }, (_, k) => {
        const u = (t * speed + k / n) % 1
        return (
          <circle
            key={k}
            cx={x + u * drift + Math.sin(u * 7 + k) * 8}
            cy={y - u * rise}
            r={12 + u * grow}
            fill={color}
            opacity={(1 - u) * Math.min(1, u * 6) * 0.9}
            stroke={INK}
            strokeOpacity={0.25}
            strokeWidth={2}
          />
        )
      })}
    </g>
  )
}

/* ---------------- 0 : dawn of humankind ---------------- */
export function Scene0({ t }: { t: number }) {
  const stem = seg(t, 1.2, 2.6)
  const leaves = seg(t, 2.0, 2.9)
  const moundP = seg(t, 1.4, 2.2)
  const flash = win(t, 3.5, 3.75, 3.8, 4.4)
  return (
    <g>
      {/* mound where the first human rises */}
      <Poly pts={[[404, 706], [432, 690], [480, 683], [528, 690], [558, 706]]} fill="#a9825f" sw={4} draw={moundP} />
      {Array.from({ length: 7 }, (_, k) => {
        const u = seg(t, 2.0 + k * 0.05, 3.5)
        return (
          <circle
            key={k}
            cx={480 + (k - 3) * 24 + Math.sin(k * 3) * 6}
            cy={690 - u * 46 - (k % 2) * 12}
            r={7 + u * 9}
            fill="#f1e6d2"
            opacity={(1 - u) * Math.min(1, u * 8) * 0.9}
            stroke={INK}
            strokeOpacity={0.3}
            strokeWidth={2}
          />
        )
      })}
      {/* sprout & flower */}
      <Ln pts={[[980, 706], [974, 650], [985, 596], [980, 566]]} sw={6} stroke={INK} draw={stem} />
      <Poly pts={[[976, 662], [945, 632], [916, 643], [930, 670]]} fill={C.leaf} sw={4} draw={leaves} />
      <Poly pts={[[982, 626], [1017, 596], [1046, 609], [1032, 636]]} fill={C.leaf} sw={4} draw={seg(t, 2.2, 3.1)} />
      {Array.from({ length: 7 }, (_, i) => {
        const a = (i / 7) * Math.PI * 2 - Math.PI / 2
        const p = backOut(seg(t, 2.7 + i * 0.07, 3.3 + i * 0.07))
        if (p <= 0) return null
        return (
          <g key={i} transform={`translate(${FLOWER_X + Math.cos(a) * 27 * p} ${540 + Math.sin(a) * 27 * p}) scale(${p})`}>
            <Circ cx={0} cy={0} r={17} fill={i % 2 ? C.pink : C.coral} sw={4} />
          </g>
        )
      })}
      {seg(t, 2.9, 3.4) > 0 && <Circ cx={FLOWER_X} cy={540} r={17 * backOut(seg(t, 2.9, 3.4))} fill={C.butter} sw={4} />}
      {flash > 0 && <circle cx={FLOWER_X} cy={540} r={20 + 70 * flash} fill="url(#glowGrad)" opacity={flash} />}
      {/* butterflies & birds */}
      <Butterfly x={1200 + Math.sin(t * 1.3) * 70} y={400 + Math.cos(t * 1.7) * 32} t={t} c={C.pink} />
      <Butterfly x={1330 + Math.sin(t * 1.1 + 2) * 60} y={470 + Math.cos(t * 1.5) * 28} t={t + 1} c={C.sky} s={0.8} />
      <Label x={800} y={170} text="−300 000" p={seg(t, 4.0, 5.2)} />
    </g>
  )
}
const FLOWER_X = 980

/* ---------------- 1 : fire & cave ---------------- */
const flame = (t: number, s: number, h: number, w: number) => {
  const a = Math.sin(t * 9 + s) * w * 0.3
  const b = Math.sin(t * 7 + s * 2) * w * 0.4
  const c = Math.sin(t * 8 + s * 3) * w * 0.3
  return `M${-w} 0C${-w * 1.15} ${-h * 0.4} ${-w * 0.4 + a} ${-h * 0.7} ${b} ${-h}C${w * 0.5 + c} ${-h * 0.65} ${w * 1.15} ${-h * 0.4} ${w} 0Z`
}
export function Scene1({ lt, t }: { lt: number; t: number }) {
  const grow = easeOut(seg(lt, 0.2, 1.3))
  const rock = seg(lt, -1.2, 0.8)
  const hand = seg(lt, 0.7, 1.4)
  const deer: [P[], number][] = [
    [[[1370, 570], [1420, 568]], 0],
    [[[1375, 570], [1372, 596]], 1],
    [[[1385, 570], [1384, 596]], 2],
    [[[1410, 568], [1408, 594]], 3],
    [[[1420, 568], [1424, 594]], 4],
    [[[1420, 568], [1436, 545], [1448, 548]], 5],
    [[[1440, 545], [1436, 528], [1430, 520]], 6],
    [[[1440, 545], [1448, 530]], 7],
  ]
  return (
    <g>
      <circle cx={900} cy={620} r={280} fill="url(#warmGlow)" opacity={grow * (0.75 + 0.25 * Math.sin(t * 7))} />
      <Poly
        pts={[[1060, 706], [1090, 560], [1180, 470], [1320, 440], [1440, 500], [1500, 620], [1520, 706]]}
        fill="#b3a9c4"
        sw={5}
        draw={rock}
        step={60}
        amp={3}
      />
      <Poly pts={[[1230, 706], [1236, 612], [1290, 572], [1345, 612], [1352, 706]]} fill="#3a2f4f" sw={4} draw={seg(lt, -0.4, 0.8)} />
      {/* cave paintings */}
      <g>
        <Circ cx={1160} cy={600} r={20} fill="#d9654f" sw={0} draw={hand} amp={1.4} />
        {[-2, -1, 0, 1, 2].map((k) => (
          <Ln key={k} pts={[[1160 + k * 9, 590], [1160 + k * 12 + (k === -2 ? -6 : 0), 560 - (2 - Math.abs(k)) * 5]]} stroke="#d9654f" sw={8} draw={seg(lt, 0.8 + (k + 2) * 0.08, 1.4 + (k + 2) * 0.08)} />
        ))}
        {deer.map(([p, i]) => (
          <Ln key={i} pts={p} stroke="#d9654f" sw={5} draw={seg(lt, 1.2 + i * 0.16, 1.5 + i * 0.16)} />
        ))}
      </g>
      {/* logs */}
      {[[[858, 704], [944, 676]], [[858, 676], [944, 704]]].map((p, i) => (
        <g key={i}>
          <Ln pts={p as P[]} stroke={INK} sw={19} amp={0.5} draw={grow} />
          <Ln pts={p as P[]} stroke={C.wood} sw={11} amp={0.5} draw={grow} />
        </g>
      ))}
      {/* flame */}
      <g transform={`translate(900 692) scale(${grow})`}>
        <path d={flame(t, 0, 118, 44)} fill={C.fire} stroke={INK} strokeWidth={5} strokeLinejoin="round" />
        <path d={flame(t, 2, 84, 29)} fill={C.butter} />
        <path d={flame(t, 4, 48, 15)} fill="#fffbe8" />
      </g>
      {Array.from({ length: 7 }, (_, i) => {
        const u = (t * 0.55 + i / 7) % 1
        return <circle key={i} cx={900 + Math.sin(t * 3 + i * 2) * 30 + (i - 3) * 10} cy={640 - u * 220} r={3.5 * (1 - u) + 0.5} fill={C.butter} opacity={(1 - u) * grow} />
      })}
    </g>
  )
}

/* ---------------- 2 : farming ---------------- */
export function Scene2({ lt, t }: { lt: number; t: number }) {
  const hut = seg(lt, -0.8, 1.2)
  return (
    <g>
      {/* furrows */}
      {[0, 1, 2].map((r) => (
        <Ln key={r} pts={[[700 + r * 8, 716 + r * 22], [1140 + r * 8, 716 + r * 22]]} stroke="#8f7b57" sw={4} draw={seg(lt, -0.4 + r * 0.2, 0.7 + r * 0.2)} />
      ))}
      {/* wheat */}
      {Array.from({ length: 12 }, (_, i) => {
        const x = 722 + i * 36
        const hh = 74 + h1(i * 3) * 26
        const g = easeOut(seg(lt, 0.1 + i * 0.1, 0.9 + i * 0.1))
        if (g <= 0) return null
        const sw = Math.sin(t * 2 + i * 0.7) * 5 * g
        const topX = x + sw
        const topY = G - hh * g
        return (
          <g key={i}>
            <path d={`M${x} ${G}Q${x + sw * 0.4} ${G - hh * g * 0.5} ${topX} ${topY}`} stroke={INK} strokeWidth={4} fill="none" strokeLinecap="round" />
            {[0, 1, 2].map((k) => (
              <g key={k}>
                <ellipse cx={topX - 7} cy={topY + k * 14 + 6} rx={5.5} ry={10} fill={C.butter} stroke={INK} strokeWidth={2.4} transform={`rotate(-28 ${topX - 7} ${topY + k * 14 + 6})`} />
                <ellipse cx={topX + 7} cy={topY + k * 14 + 6} rx={5.5} ry={10} fill={C.butter} stroke={INK} strokeWidth={2.4} transform={`rotate(28 ${topX + 7} ${topY + k * 14 + 6})`} />
              </g>
            ))}
            <ellipse cx={topX} cy={topY - 8} rx={5.5} ry={11} fill={C.butter} stroke={INK} strokeWidth={2.4} />
          </g>
        )
      })}
      {/* hut */}
      <Rect x={1250} y={592} w={170} h={112} fill="#f1c9a0" sw={5} draw={hut} />
      <Poly pts={[[1226, 598], [1335, 500], [1444, 598]]} fill="#d9a05b" sw={5} draw={seg(lt, -0.4, 1.4)} />
      {[0, 1, 2, 3].map((k) => (
        <Ln key={k} pts={[[1285 + k * 18, 570 - k * 6 + (k > 1 ? (k - 1) * 12 : 0)], [1270 + k * 26, 594]]} stroke={INK} sw={2.5} draw={seg(lt, 0.8, 1.6)} opacity={0.5} />
      ))}
      <Rect x={1310} y={636} w={50} h={68} fill={C.wood} sw={4} draw={seg(lt, 0.4, 1.4)} />
      <Circ cx={1396} cy={636} r={10} fill={C.sky} sw={3.5} draw={seg(lt, 0.9, 1.6)} />
      {/* sheep */}
      <Sheep x={640} t={t} p={backOut(seg(lt, 0.6, 1.5))} />
      <Label x={800} y={170} text="−10 000" p={seg(lt, 1.0, 2.2)} />
    </g>
  )
}

function Sheep({ x, t, p }: { x: number; t: number; p: number }) {
  if (p <= 0.01) return null
  return (
    <g transform={`translate(${x} ${G}) scale(${p})`}>
      <Ln pts={[[-16, -12], [-16, 0]]} sw={6} />
      <Ln pts={[[14, -12], [14, 0]]} sw={6} />
      <Ell cx={0} cy={-34} rx={36} ry={25} fill={C.white} sw={4.5} amp={4} step={20} />
      <g transform={`rotate(${Math.sin(t * 3) * 12} 28 -38)`}>
        <Ell cx={42} cy={-36} rx={13} ry={12} fill="#5a4a66" sw={4} />
        <circle cx={46} cy={-39} r={2.5} fill="#fff" />
        <Poly pts={[[34, -46], [26, -52], [32, -38]]} fill="#5a4a66" sw={3} />
      </g>
    </g>
  )
}

/* ---------------- 3 : writing & the wheel ---------------- */
export function Scene3({ lt, t }: { lt: number; t: number }) {
  const wx = lerp(560, 770, easeOut(seg(lt, -0.2, 1.5)))
  const rot = ((wx - 560) / 55) * (180 / Math.PI)
  const marks = 30
  const sp = [
    { x: 1200, y: 640, w: 340 },
    { x: 1250, y: 590, w: 240 },
    { x: 1300, y: 545, w: 140 },
    { x: 1345, y: 510, w: 50 },
  ]
  return (
    <g>
      {/* ziggurat */}
      {sp.map((s, i) => (
        <Rect key={i} x={s.x} y={s.y} w={s.w} h={i === 0 ? G - s.y : sp[i - 1].y - s.y + 2} fill="#e6c78a" sw={4.5} draw={seg(lt, -1 + i * 0.25, 0.4 + i * 0.25)} />
      ))}
      <Poly pts={[[1340, 706], [1400, 706], [1385, 548], [1355, 548]]} fill="#f3dcae" sw={3.5} draw={seg(lt, 0.2, 1.1)} />
      {/* wheel */}
      <g transform={`translate(${wx} ${G - 56})`}>
        <g transform={`rotate(${rot})`}>
          <Circ cx={0} cy={0} r={56} fill={C.wood} sw={6} />
          {Array.from({ length: 6 }, (_, k) => {
            const a = (k / 6) * Math.PI
            return <line key={k} x1={Math.cos(a) * 52} y1={Math.sin(a) * 52} x2={-Math.cos(a) * 52} y2={-Math.sin(a) * 52} stroke={INK} strokeWidth={5} strokeLinecap="round" />
          })}
          <Circ cx={0} cy={0} r={34} fill="none" sw={4} />
          <Circ cx={0} cy={0} r={12} fill={C.cream} sw={4} />
        </g>
      </g>
      {/* clay tablet */}
      <g transform="translate(940 704) rotate(-5)">
        <Rect x={-70} y={-250} w={140} h={250} fill={C.clay} sw={6} draw={seg(lt, 0.2, 1.1)} amp={2} />
        {Array.from({ length: marks }, (_, m) => {
          const row = Math.floor(m / 5)
          const col = m % 5
          const p = backOut(seg(lt, 1.0 + m * 0.045, 1.25 + m * 0.045))
          if (p <= 0) return null
          const x = -48 + col * 22
          const y = -216 + row * 34
          const dir = h1(m * 7) > 0.5
          return (
            <polygon key={m} points={dir ? '0,-9 14,0 0,9' : '-4,-10 12,4 -4,8'} transform={`translate(${x} ${y}) scale(${p})`} fill={INK} opacity={0.8} />
          )
        })}
      </g>
      <Label x={800} y={140} text="−3 200" p={seg(lt, 1.2, 2.4)} />
      <g opacity={0.7}>
        <Spk x={1100} y={430 + Math.sin(t * 2) * 6} r={12} fill={C.butter} rot={t * 50} op={seg(lt, 1.8, 2.4)} />
      </g>
    </g>
  )
}

/* ---------------- 4 : sea, ships, books ---------------- */
export function Scene4({ lt, t }: { lt: number; t: number }) {
  const sea = easeOut(seg(lt, -1, 0.8))
  const wavePath = (y: number, amp: number, ph: number) => {
    let d = `M860 ${y}`
    for (let x = 860; x <= 1520; x += 20) d += `L${x} ${y + Math.sin(x * 0.03 + t * 2 + ph) * amp}`
    return d
  }
  const bx = 1060 + lt * 22
  const bob = Math.sin(t * 1.6) * 5
  const flip = ((t * 0.9) % 1) * Math.PI
  const fc = Math.cos(flip)
  return (
    <g>
      <g opacity={sea}>
        <path d={`${wavePath(704, 4, 0)}L1540 790L840 790Z`} fill="#7cc3dc" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
        <path d={wavePath(738, 3, 2)} fill="none" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
        <path d={wavePath(764, 3, 4)} fill="none" stroke="#fff" strokeWidth={3} strokeLinecap="round" opacity={0.5} />
      </g>
      {/* ship */}
      <g transform={`translate(${bx} ${G + bob}) rotate(${Math.sin(t * 1.4) * 3})`} opacity={sea}>
        <Ln pts={[[0, -26], [0, -190]]} stroke={INK} sw={13} />
        <Ln pts={[[0, -26], [0, -190]]} stroke={C.wood} sw={7} />
        <g transform={`scale(${1 + Math.sin(t * 2) * 0.03} 1)`}>
          <Poly pts={[[8, -182], [86, -76], [8, -52]]} fill={C.white} sw={4.5} />
          <Poly pts={[[-8, -172], [-70, -76], [-8, -56]]} fill={C.cream} sw={4.5} />
        </g>
        <path d={`M0 -190L${36 + Math.sin(t * 6) * 4} ${-180}L0 -170Z`} fill={C.coral} stroke={INK} strokeWidth={3} strokeLinejoin="round" />
        <Poly pts={[[-92, -34], [92, -34], [62, 14], [-62, 14]]} fill={C.wood} sw={5} amp={1.2} />
        <Ln pts={[[-78, -20], [78, -20]]} stroke={C.cream} sw={4} />
        {[-50, -16, 18, 52].map((x) => (
          <circle key={x} cx={x} cy={-4} r={4.5} fill={C.cream} stroke={INK} strokeWidth={2.5} />
        ))}
      </g>
      {/* gulls */}
      {[0, 1].map((i) => (
        <path
          key={i}
          d={`M${-14} 0Q${-7} ${-8 - Math.sin(t * 6 + i) * 6} 0 0Q7 ${-8 - Math.sin(t * 6 + i) * 6} 14 0`}
          transform={`translate(${1000 + i * 90 + Math.sin(t * 0.8 + i) * 30} ${250 + i * 40 + Math.cos(t + i) * 10})`}
          fill="none"
          stroke={INK}
          strokeWidth={3.5}
          strokeLinecap="round"
        />
      ))}
      {/* books */}
      <g transform={`translate(700 ${G})`}>
        <Rect x={-64} y={-26} w={128} h={26} fill={C.coral} sw={4.5} draw={seg(lt, 0.0, 0.7)} />
        <Rect x={-54} y={-52} w={108} h={26} fill={C.mint} sw={4.5} draw={seg(lt, 0.3, 1.0)} />
        <Rect x={-60} y={-78} w={120} h={26} fill={C.lav} sw={4.5} draw={seg(lt, 0.6, 1.3)} />
        <g transform="translate(0 -78)" opacity={seg(lt, 1.0, 1.4)}>
          <Poly pts={[[0, 0], [-62, -8], [-62, -56], [0, -46]]} fill={C.white} sw={4} />
          <Poly pts={[[0, 0], [62, -8], [62, -56], [0, -46]]} fill={C.cream} sw={4} />
          {[0, 1, 2].map((k) => (
            <Ln key={k} pts={[[-52, -16 - k * 11 + 0], [-10, -10 - k * 11 + 0]]} sw={2.4} opacity={0.5} amp={0.4} />
          ))}
          <g transform={`scale(${fc} 1)`}>
            <polygon points="0,0 62,-8 62,-56 0,-46" fill={fc > 0 ? C.cream : C.white} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
          </g>
        </g>
        {Array.from({ length: 7 }, (_, i) => {
          const a = -Math.PI / 2 + (i - 3) * 0.32
          const p = win(lt, 1.2, 1.5, 2.2, 3)
          return <line key={i} x1={Math.cos(a) * 90} y1={-124 + Math.sin(a) * 90} x2={Math.cos(a) * (96 + 30 * p)} y2={-124 + Math.sin(a) * (96 + 30 * p)} stroke={C.butter} strokeWidth={6} strokeLinecap="round" opacity={p} />
        })}
      </g>
      <Label x={800} y={140} text="1440" p={seg(lt, 1.2, 2.4)} />
    </g>
  )
}

/* ---------------- 5 : industry ---------------- */
export function Scene5({ lt, t }: { lt: number; t: number }) {
  const fac = seg(lt, -1, 0.9)
  const tx = lerp(-440, 700, easeOut(seg(lt, -1.3, 1.9)))
  const wr = (tx * 1.9) % 360
  const teeth: P[] = []
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2
    const r = i % 2 ? 31 : 42
    teeth.push([Math.cos(a) * r, Math.sin(a) * r])
  }
  const wheel = (cx: number, r: number) => (
    <g transform={`translate(${cx} -${r + 2}) rotate(${wr * (24 / r)})`}>
      <circle r={r} fill="#4a3b55" stroke={INK} strokeWidth={4} />
      <circle r={r * 0.45} fill={C.cream} stroke={INK} strokeWidth={3} />
      <line x1={0} y1={-r * 0.9} x2={0} y2={r * 0.9} stroke={C.cream} strokeWidth={3} />
      <line x1={-r * 0.9} y1={0} x2={r * 0.9} y2={0} stroke={C.cream} strokeWidth={3} />
    </g>
  )
  return (
    <g>
      {/* rails */}
      <Ln pts={[[-100, G + 8], [1700, G + 8]]} sw={4} draw={seg(lt, -1.3, -0.2)} />
      {/* factory */}
      <Poly
        pts={[[1110, 704], [1110, 524], [1170, 564], [1170, 524], [1230, 564], [1230, 524], [1290, 564], [1290, 530], [1450, 530], [1450, 704]]}
        fill="#e89b86"
        sw={5}
        draw={fac}
        step={50}
      />
      <Rect x={1308} y={420} w={46} h={120} fill="#c97a6a" sw={5} draw={seg(lt, -0.4, 0.9)} />
      <Rect x={1376} y={466} w={38} h={74} fill="#c97a6a" sw={5} draw={seg(lt, -0.2, 1.0)} />
      {[1230, 1290, 1350, 1410].map((x, i) => (
        <rect key={i} x={x} y={600} width={34} height={34} rx={4} fill={lt > 0.6 + i * 0.15 ? C.butter : '#fff3dc'} stroke={INK} strokeWidth={3.5} opacity={fac} />
      ))}
      <g transform={`translate(1160 640) rotate(${t * 40}) scale(${fac})`}>
        <Sk pts={teeth} closed fill={C.lav} sw={4.5} amp={0.6} />
        <Circ cx={0} cy={0} r={11} fill={C.cream} sw={4} />
      </g>
      <Puffs x={1331} y={420} t={t} n={7} rise={250} drift={80} grow={36} />
      <Puffs x={1395} y={466} t={t + 0.4} n={6} rise={200} drift={70} grow={30} />
      {/* train */}
      <g transform={`translate(${tx} ${G + 8})`}>
        <Rect x={0} y={-88} w={140} h={66} fill={C.butter} sw={5} />
        <Ln pts={[[0, -66], [140, -66]]} sw={3.5} />
        {wheel(30, 20)}
        {wheel(110, 20)}
        <Ln pts={[[140, -34], [160, -34]]} sw={6} />
        <Rect x={186} y={-92} w={150} h={64} fill="#6c8ebf" sw={5} />
        <Rect x={160} y={-134} w={74} h={106} fill={C.coral} sw={5} />
        <Rect x={172} y={-118} w={36} h={34} fill={C.sky} sw={3.5} />
        <Rect x={152} y={-146} w={90} h={14} fill="#4a3b55" sw={4} />
        <Poly pts={[[298, -92], [296, -132], [326, -132], [324, -92]]} fill="#4a3b55" sw={4} />
        <Poly pts={[[290, -132], [334, -132], [324, -148], [300, -148]]} fill="#4a3b55" sw={4} />
        <Poly pts={[[336, -30], [366, 2], [336, 2]]} fill={C.stone} sw={4} />
        <circle cx={338} cy={-70} r={8} fill={C.butter} stroke={INK} strokeWidth={3} />
        {wheel(205, 26)}
        {wheel(268, 26)}
        {wheel(322, 18)}
      </g>
      <Puffs x={tx + 311} y={G - 150} t={t * 1.3} n={5} rise={150} drift={-80} grow={22} speed={0.6} />
      <Label x={800} y={140} text="1769" p={seg(lt, 1.2, 2.4)} />
    </g>
  )
}

