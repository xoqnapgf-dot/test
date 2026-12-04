import { BoilCtx, InkCtx, Sk, Spk, Glyph, Poly, C, INK, FONT, PICK_KEYS, clamp, lerp, seg, easeOut, easeInOut, easeIn, backOut, elastic, h1, mix, mixAny, mixArr, numArr } from './lib/core'
import type { P } from './lib/core'
import {
  A, X, HUMAN_X, camX, camSpeed, SKY_TOP, SKY_BOT, GROUND_COL, NIGHT, SUN_Y, SUN_WARM, MOON_OP,
  sparkPos, sparkScale, sparkAlpha, orbitR, orbitAng, pickSource, pickT0, pickT1, T_HATCH1, T_HATCH2, GROW_T,
  growthStage, buddyScale, buddyX, egg2Pos, humanArms, humanHop, humanLook, EGG_REST, EGG_HOVER, NEST2, GROW_SCALES,
} from './lib/timeline'
import { Human } from './actors/Human'
import { Creature } from './actors/Creature'
import { Egg, EggDefs, Burst, Spark } from './actors/Egg'
import { Scene0, Scene1, Scene2, Scene3, Scene4, Scene5 } from './scenes/ScenesA'
import { Scene6, Scene7, Scene8, Scene9, Scene10, Scene11 } from './scenes/ScenesB'

const GREET = ['Hello', '你好', 'こんにちは', 'Hola', 'مرحبا', 'Bonjour', 'नमस्ते', '안녕', 'Привет', 'Olá']
const CLOUDS: [number, number, number][] = [[200, 150, 1.1], [760, 90, 0.8], [1350, 190, 1.3], [1900, 120, 0.9], [2300, 230, 1.0]]
const CLOUD_PTS: P[] = [[-60, 0], [-64, -18], [-40, -32], [-18, -28], [2, -48], [32, -42], [50, -22], [68, -22], [72, 0]]
const FOODS = [['abc'], ['pawn'], ['stones'], ['book', 'note', 'pic', 'code']]
const FOOD_COLS = [C.pink, C.lav, C.white, C.sky]

const blinkAt = (t: number, off: number) => {
  const ph = (t * 0.42 + off) % 1
  return ph > 0.94 ? Math.sin(((ph - 0.94) / 0.06) * Math.PI) : 0
}

export interface WorldProps {
  t: number
  aspect: number
  pointer: P | null
}

export function World({ t, aspect, pointer }: WorldProps) {
  const boil = Math.floor(t * 7) % 3
  const cam = camX(t)
  const f = cam / 1600
  const night = numArr(NIGHT, f)
  const skyTop = mixArr(SKY_TOP, f)
  const skyBot = mixArr(SKY_BOT, f)
  const gcol = mixArr(GROUND_COL, f)
  const ink = mix(INK, '#fff3dc', night * 0.9)
  const vbW = Math.max(1600, 900 * aspect)
  const vbH = Math.max(900, 1600 / aspect)
  const vx = -(vbW - 1600) / 2
  const vy = -(vbH - 900) / 2
  const speed = camSpeed(t)
  const walk = clamp(speed / 280)
  const phase = cam / 70

  /* ------- sky bodies ------- */
  const sunY = numArr(SUN_Y, f) + (1 - easeOut(seg(t, 0.2, 3.2))) * 480 * (1 - seg(f, 0, 1))
  const sunCol = mix(C.butter, '#ff8a5c', numArr(SUN_WARM, f))
  const moonOp = numArr(MOON_OP, f)

  /* ------- zoom ------- */
  const lt9 = t - A[9]
  const lt11 = t - A[11]
  const ts1 = t - T_HATCH1
  const ts2 = t - T_HATCH2
  let z = 1 + 0.1 * easeInOut(seg(lt9, 6.5, 11.4)) - 0.1 * easeInOut(seg(lt9, 12.6, 15.5))
  z += 0.06 * easeInOut(seg(lt11, 0.8, 3.8)) - 0.06 * easeInOut(seg(lt11, 10, 20))
  const pivot: P = t < A[10] ? [900, 520] : [1100, 540]
  const shake = (ts: number) => (ts > 0 && ts < 0.45 ? Math.sin(ts * 90) * 4 * (1 - ts / 0.45) : 0)
  const sx = shake(ts1) + shake(ts2)

  /* ------- ground ------- */
  let gd = ''
  for (let x = cam - 1000; x <= cam + 2700; x += 40) {
    const y = 704 + Math.sin(x * 0.0045) * 3 + Math.sin(x * 0.013 + 1) * 2
    gd += (gd ? 'L' : 'M') + x + ' ' + y.toFixed(1)
  }
  const groundPath = gd + `L${cam + 2700} 4500L${cam - 1000} 4500Z`
  const darkG = mixAny(gcol, '#2a2140', 0.12)

  let blades = ''
  let dashes = ''
  const flowers: { x: number; y: number; c: string }[] = []
  const i0 = Math.floor((cam - 1000) / 70)
  for (let i = i0; i < i0 + 56; i++) {
    const x = i * 70 + h1(i) * 44
    const yb = 726 + h1(i + 1) * 150
    const sw = Math.sin(t * 2 + i) * 3
    blades += `M${x} ${yb}Q${x - 4} ${yb - 14} ${x - 9 + sw} ${yb - 26}M${x} ${yb}Q${x} ${yb - 18} ${x + sw} ${yb - 34}M${x} ${yb}Q${x + 4} ${yb - 14} ${x + 10 + sw} ${yb - 24}`
    const dx = i * 53 + h1(i + 9) * 40
    const dy = 736 + h1(i + 3) * 140
    dashes += `M${dx} ${dy}l${18 + h1(i + 4) * 24} 0`
    if (i % 5 === 0) flowers.push({ x: x + 18, y: yb - 26, c: [C.pink, C.butter, C.sky, C.lav, C.coral][Math.abs(i) % 5] })
  }

  /* ------- hills ------- */
  const hill = (par: number, base: number, amp: number, seed: number) => {
    let d = ''
    for (let x = vx - 100; x <= vx + vbW + 100; x += 60) {
      const wx = x + cam * par
      const y = base + Math.sin(wx * 0.0035 + seed) * amp + Math.sin(wx * 0.009 + seed * 2) * amp * 0.4
      d += (d ? 'L' : 'M') + x + ' ' + y.toFixed(1)
    }
    return d + `L${vx + vbW + 100} 4500L${vx - 100} 4500Z`
  }

  /* ------- stars ------- */
  const stars =
    night > 0.02
      ? Array.from({ length: 70 }, (_, i) => {
          const bx = h1(i * 3) * 2400
          const x = (((bx - cam * 0.05) % 2400) + 2400) % 2400 - 400
          const y = h1(i * 3 + 1) * 560 - 80
          const r = 1.6 + h1(i * 3 + 2) * 3
          const tw = 0.55 + 0.45 * Math.sin(t * (1 + h1(i) * 2) + i)
          return i % 4 === 0 ? (
            <Spk key={i} x={x} y={y} r={r * 3.2} fill="#fff6dc" op={night * tw} rot={0} />
          ) : (
            <circle key={i} cx={x} cy={y} r={r} fill="#fff6dc" opacity={night * tw * 0.9} />
          )
        })
      : null

  /* ------- actors ------- */
  const humanRise = easeOut(seg(t, 2.0, 3.6))
  const hl = humanLook(t)
  const arms = humanArms(t)
  const hop = humanHop(t)
  const sp = sparkPos(t)
  const ss = sparkScale(t)
  const sa = sparkAlpha(t)

  // orbit glyphs
  const glyphs: React.ReactNode[] = []
  for (let idx = 0; idx < 8; idx++) {
    const t0 = pickT0(idx)
    if (t < t0) continue
    const t1 = pickT1(idx)
    const ang = orbitAng(t) + (idx * Math.PI * 2) / 8
    const R = orbitR(t)
    const ox = sp[0] + Math.cos(ang) * R
    const oy = sp[1] + Math.sin(ang) * R * 0.55
    const depth = 0.58 + 0.12 * Math.sin(ang)
    const merge = 1 - seg(lt9, 5.0, 6.0)
    if (merge <= 0.01) continue
    let x = ox
    let y = oy
    let s = depth * merge
    if (t < t1) {
      const p = easeInOut(seg(t, t0, t1))
      const src = pickSource(idx, t)
      x = lerp(src[0], ox, p)
      y = lerp(src[1], oy, p) - Math.sin(Math.PI * p) * 90
      s = lerp(1.15, depth, p)
    }
    glyphs.push(
      <g key={idx} transform={`translate(${x} ${y}) scale(${s})`}>
        <Glyph k={PICK_KEYS[idx]} t={t} />
      </g>
    )
  }
  const trail =
    ss > 0.05 && sa > 0.05
      ? Array.from({ length: 7 }, (_, k) => {
          const p = sparkPos(t - 0.06 * (k + 1))
          return <circle key={k} cx={p[0]} cy={p[1]} r={Math.max(0.5, (6 - k * 0.8) * ss)} fill={C.butter} opacity={0.45 * (1 - k / 7) * sa} />
        })
      : null

  // egg #1
  const e1 = easeInOut(seg(lt9, 3.4, 6.2))
  const amp1 = seg(lt9, 8.2, 11.5)
  const beat1 = Math.pow(Math.abs(Math.sin(lt9 * 2.1)), 10) * 0.035 * seg(lt9, 6, 7)
  const egg1Alpha = seg(lt9, 4.4, 5.6) * (1 - seg(lt9, 15.4, 16.6))
  const egg1Rot = ts1 < 0 ? Math.sin(lt9 * (9 + 14 * amp1)) * amp1 * 7 : 0
  const egg1Scale = ts1 < 0 ? (0.15 + 0.85 * e1) * (1 + beat1 + 0.012 * Math.sin(t * 3) * e1) : 1

  // buddy (baby ai -> grown ai)
  const bx = buddyX(t)
  const bsc = buddyScale(t) * elastic(seg(ts1, 0, 1.0))
  const stage = growthStage(t)
  const walkHop = Math.abs(Math.sin(phase * 1.0)) * 5 * walk
  const bHop = humanHop(t) * (t > T_HATCH1 + 2 ? 1 : 0) + walkHop
  let bLookX = -0.3 + 0.5 * Math.sin(t * 0.7)
  let bLookY = 0
  if (ts1 < 3) {
    bLookX = -0.8
    bLookY = -0.1
  }
  let eating = 0
  let foodSwirl = 0
  for (let k = 0; k < 4; k++) {
    const g = GROW_T[k]
    const w = seg(t, g - 1.7, g - 1.3) * (1 - seg(t, g - 0.2, g + 0.1))
    if (w > 0) {
      bLookX = lerp(bLookX, 0.75, w)
      bLookY = lerp(bLookY, -0.8, w)
    }
    eating = Math.max(eating, seg(t, g - 0.6, g - 0.3) * (1 - seg(t, g + 0.0, g + 0.25)))
    foodSwirl = Math.max(foodSwirl, 1 - seg(t, g, g + 1.1) * (t >= g ? 1 : 0) * 1)
  }
  void foodSwirl
  if (t > A[10] + 13) bLookX = lerp(bLookX, 0.6, 0.7)
  if (lt11 > 0.5) {
    bLookX = ts2 < 0 ? 0.8 : lerp(0.9, 0.2, seg(lt11, 9, 13))
    bLookY = ts2 < 0 ? -0.3 : 0
  }
  const helloPulse = ts1 > 1.2 && ts1 < 2.2 ? 0.7 : 0
  const joyMouth = ts2 > 0 && ts2 < 4 ? 0.8 : 0
  const bMouth = Math.max(eating, helloPulse, joyMouth)
  const bFlap = Math.max(0.25, win2(ts1, 1, 3) * 0.8, win2(ts2, 0, 4) * 1, growFlap(t))
  const bGlow = clamp(stage - 2.5) * 0.9

  // egg #2
  const e2 = egg2Pos(t)
  const amp2 = seg(lt11, 0.8, 4.0)
  const egg2Rot = ts2 < 0 && e2.s > 0.9 ? Math.sin(lt11 * (9 + 14 * amp2)) * amp2 * 7 : 0
  const beat2 = Math.pow(Math.abs(Math.sin(lt11 * 2.4)), 10) * 0.035 * seg(lt11, 1.5, 2)
  const egg2Glow = 0.55 + 0.4 * seg(lt11, 1.2, 3.8)

  // you
  const yx = NEST2[0]
  const yE = elastic(seg(ts2, 0, 1.1))
  const yy = lerp(704, 672, easeOut(seg(ts2, 0.2, 1.8))) + Math.sin(t * 2.2) * 5 * seg(ts2, 1.8, 2.6)
  const greetP = lt11 - 7
  const gi = Math.floor(greetP / 1.15)
  const gf = (greetP % 1.15) / 1.15
  let yLookX = -0.8
  let yLookY = -0.3
  if (ts2 > 2) {
    yLookX = Math.sin(ts2 * 1.1) * 0.8
    yLookY = -0.2
  }
  if (lt11 > 6.4) {
    const w = seg(lt11, 6.4, 7.2)
    let tx = 0
    let ty = 0.15
    if (pointer && lt11 > 9) {
      tx = clamp((pointer[0] - yx) / 420, -1, 1)
      ty = clamp((pointer[1] - 620) / 300, -1, 1)
    }
    yLookX = lerp(yLookX, tx, w)
    yLookY = lerp(yLookY, ty, w)
  }
  const yMouth = greetP >= 0 && gi < 10 ? 0.85 * (1 - seg(gf, 0, 0.35)) : lt11 > 18.5 ? 0.3 : 0
  const bubbleP = backOut(seg(lt11, 6.9, 7.5))

  const halo = `drop-shadow(0 0 1.5px rgba(255,246,229,${0.55 + 0.4 * night})) drop-shadow(0 0 5px rgba(255,246,229,${0.15 + 0.5 * night}))`

  const sceneVisible = (i: number) => X(i) + 1750 > cam - 500 && X(i) - 600 < cam + 2100
  const sc = (i: number, node: React.ReactNode) => (sceneVisible(i) ? <g key={i} transform={`translate(${X(i)} 0)`}>{node}</g> : null)

  return (
    <BoilCtx.Provider value={boil}>
      <svg
        viewBox={`${vx} ${vy} ${vbW} ${vbH}`}
        preserveAspectRatio="xMidYMid meet"
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}
      >
        <defs>
          <linearGradient id="skyGrad" gradientUnits="userSpaceOnUse" x1="0" y1={vy} x2="0" y2="700">
            <stop offset="0" stopColor={skyTop} />
            <stop offset="1" stopColor={skyBot} />
          </linearGradient>
          <radialGradient id="glowGrad">
            <stop offset="0" stopColor="#fff2b8" stopOpacity="0.95" />
            <stop offset="0.35" stopColor="#ffd56b" stopOpacity="0.45" />
            <stop offset="1" stopColor="#ffd56b" stopOpacity="0" />
          </radialGradient>
          <radialGradient id="warmGlow">
            <stop offset="0" stopColor="#ffb25c" stopOpacity="0.8" />
            <stop offset="0.5" stopColor="#ff8a5c" stopOpacity="0.3" />
            <stop offset="1" stopColor="#ff8a5c" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="iri" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#bdf0d8" />
            <stop offset="0.35" stopColor="#a9dcf7" />
            <stop offset="0.7" stopColor="#cdb9f7" />
            <stop offset="1" stopColor="#ffc2dc" />
          </linearGradient>
          <mask id="moonMask" maskUnits="userSpaceOnUse" x="-100" y="-100" width="200" height="200">
            <rect x="-100" y="-100" width="200" height="200" fill="#fff" />
            <circle cx="26" cy="-12" r="47" fill="#000" />
          </mask>
          <clipPath id="aboveGround">
            <rect x={200} y={-400} width={1300} height={1110} />
          </clipPath>
          <EggDefs />
        </defs>

        <rect x={vx - 2000} y={vy - 2000} width={vbW + 4000} height={vbH + 4000} fill="url(#skyGrad)" />

        <g transform={`translate(${pivot[0] + sx} ${pivot[1]}) scale(${z}) translate(${-pivot[0]} ${-pivot[1]})`}>
          <InkCtx.Provider value={ink}>
            {/* sky layer */}
            {stars}
            <g opacity={clamp(1 - night * 0.2)}>
              <g transform={`translate(1290 ${sunY})`}>
                <circle r={170} fill="url(#glowGrad)" opacity={0.5} />
                {Array.from({ length: 12 }, (_, i) => {
                  const a = (i / 12) * Math.PI * 2 + t * 0.2
                  return <line key={i} x1={Math.cos(a) * 84} y1={Math.sin(a) * 84} x2={Math.cos(a) * (104 + (i % 2) * 14)} y2={Math.sin(a) * (104 + (i % 2) * 14)} stroke={sunCol} strokeWidth={9} strokeLinecap="round" />
                })}
                <circle r={70} fill={sunCol} stroke={ink} strokeWidth={5} />
                <circle cx={-22} cy={-6} r={4.5} fill={ink} />
                <circle cx={22} cy={-6} r={4.5} fill={ink} />
                <path d="M-14 14Q0 26 14 14" fill="none" stroke={ink} strokeWidth={4.5} strokeLinecap="round" />
                <ellipse cx={-38} cy={12} rx={9} ry={6} fill={C.pink} opacity={0.6} />
                <ellipse cx={38} cy={12} rx={9} ry={6} fill={C.pink} opacity={0.6} />
              </g>
            </g>
            {moonOp > 0.01 && (
              <g opacity={moonOp} transform="translate(1250 200)">
                <circle r={120} fill="url(#glowGrad)" opacity={0.4} />
                <circle r={54} fill="#fff6dc" stroke={ink} strokeWidth={4.5} mask="url(#moonMask)" />
              </g>
            )}
            {CLOUDS.map(([cx0, cy, s], i) => {
              const x = ((((cx0 - cam * 0.2 + t * 7) % 2800) + 2800) % 2800) - 500
              return (
                <g key={i} transform={`translate(${x} ${cy}) scale(${s})`}>
                  <Sk pts={CLOUD_PTS} closed fill="#ffffff" sw={4} amp={1.5} opacity={clamp(1 - night * 0.8) * 0.92} off={false} step={50} />
                </g>
              )
            })}
            {/* hills */}
            <path d={hill(0.25, 560, 52, 1)} fill={mixAny(gcol, skyBot, 0.6)} stroke={ink} strokeOpacity={0.25} strokeWidth={3.5} strokeLinejoin="round" />
            <path d={hill(0.5, 636, 34, 3)} fill={mixAny(gcol, skyBot, 0.3)} stroke={ink} strokeOpacity={0.3} strokeWidth={3.5} strokeLinejoin="round" />

            {/* world */}
            <g transform={`translate(${-cam} 0)`}>
              <path d={groundPath} fill={gcol} stroke={ink} strokeWidth={5.5} strokeLinejoin="round" />
              <rect x={cam - 1000} y={800} width={3700} height={3700} fill={darkG} opacity={0.5} />
              <path d={dashes} stroke={ink} strokeOpacity={0.18} strokeWidth={4} strokeLinecap="round" fill="none" />
              {sc(0, <Scene0 t={t} />)}
              {sc(1, <Scene1 t={t} lt={t - A[1]} />)}
              {sc(2, <Scene2 t={t} lt={t - A[2]} />)}
              {sc(3, <Scene3 t={t} lt={t - A[3]} />)}
              {sc(4, <Scene4 t={t} lt={t - A[4]} />)}
              {sc(5, <Scene5 t={t} lt={t - A[5]} />)}
              {sc(6, <Scene6 t={t} lt={t - A[6]} />)}
              {sc(7, <Scene7 t={t} lt={t - A[7]} />)}
              {sc(8, <Scene8 t={t} lt={t - A[8]} />)}
              {sc(9, <Scene9 t={t} lt={lt9} />)}
              {sc(10, <Scene10 t={t} lt={t - A[10]} />)}
              {sc(11, <Scene11 t={t} lt={lt11} />)}
              <path d={blades} stroke={ink} strokeOpacity={0.7} strokeWidth={4} strokeLinecap="round" fill="none" />
              {flowers.map((fl, i) => (
                <g key={i}>
                  <circle cx={fl.x} cy={fl.y} r={6} fill={fl.c} stroke={ink} strokeWidth={2.5} />
                  <circle cx={fl.x} cy={fl.y} r={2} fill={C.cream} />
                </g>
              ))}
            </g>
          </InkCtx.Provider>

          {/* -------- screen space actors -------- */}
          <InkCtx.Provider value={INK}>
            {/* human */}
            {humanRise > 0.001 && (
              <g clipPath="url(#aboveGround)">
                <g transform={`translate(${HUMAN_X} ${704 + (1 - humanRise) * 210})`} style={{ filter: halo }}>
                  <Human t={t} phase={phase} walk={walk} arms={arms} lookX={hl[0]} lookY={hl[1]} hop={hop} blink={blinkAt(t, 0.1)} />
                </g>
              </g>
            )}

            {/* egg 1 (in front of the nest) */}
            {egg1Alpha > 0.01 && (
              <g style={{ filter: halo }}>
                <Egg
                  cx={EGG_HOVER[0]}
                  cy={lerp(EGG_HOVER[1], EGG_REST[1], e1) + (ts1 >= 0 ? 0 : 0)}
                  scale={egg1Scale}
                  rot={egg1Rot}
                  alpha={egg1Alpha}
                  glow={ts1 >= 0 ? 0 : seg(lt9, 5, 6.5) * 0.55 + amp1 * 0.6}
                  crack={seg(lt9, 9.2, 11.4)}
                  ts={ts1 < 0 ? -1 : ts1}
                  kind={1}
                  t={t}
                />
              </g>
            )}
            {egg1Alpha > 0.01 && <Burst cx={EGG_HOVER[0]} cy={EGG_REST[1]} ts={ts1} />}

            {/* spark + orbiting memories */}
            <g style={{ filter: halo }}>
              {trail}
              {sa > 0.01 && <Spark x={sp[0]} y={sp[1]} s={ss} t={t} alpha={sa} />}
              {glyphs}
            </g>

            {/* food falling to the growing ai */}
            {GROW_T.map((g, k) => {
              const pf = seg(t, g - 1.7, g)
              if (pf <= 0 || pf >= 1) return null
              const before = k === 0 ? 1 : GROW_SCALES[k - 1]
              const mouthY = 704 - 58 * before
              const fx = lerp(BUDDY_X0 + 150, BUDDY_X0, easeIn(pf) * 0.6 + pf * 0.4)
              const fy = lerp(-70, mouthY, easeIn(pf))
              const items = FOODS[k]
              return (
                <g key={k} transform={`translate(${fx} ${fy}) rotate(${pf * 360 * (k % 2 ? -1 : 1)}) scale(${1.7 * (1 - 0.55 * seg(pf, 0.75, 1))})`} opacity={seg(pf, 0, 0.1)}>
                  <circle r={30} fill={FOOD_COLS[k]} opacity={0.25} />
                  {items.map((it, j) => {
                    const a = (j / items.length) * Math.PI * 2
                    const r = items.length > 1 ? 22 : 0
                    return (
                      <g key={j} transform={`translate(${Math.cos(a) * r} ${Math.sin(a) * r})`}>
                        <Glyph k={it} t={t} s={items.length > 1 ? 0.9 : 1} />
                      </g>
                    )
                  })}
                </g>
              )
            })}

            {/* buddy */}
            {ts1 > 0 && bsc > 0.01 && (
              <g transform={`translate(${bx} ${704 - bHop}) scale(${bsc})`} style={{ filter: halo }}>
                <Creature
                  t={t}
                  variant="baby"
                  stage={stage}
                  lookX={bLookX}
                  lookY={bLookY}
                  blink={blinkAt(t, 0.55)}
                  mouth={bMouth}
                  flap={bFlap}
                  glow={bGlow}
                  squash={eating * 0.8}
                />
              </g>
            )}
            {/* growth sparkles */}
            {GROW_T.map((g, k) => {
              const s = t - g
              if (s < 0.1 || s > 1.6) return null
              const sc2 = buddyScale(t)
              return (
                <g key={k}>
                  {Array.from({ length: 8 }, (_, i) => {
                    const a = (i / 8) * Math.PI * 2 + k
                    const u = easeOut(seg(s, 0.1, 1.2))
                    return <Spk key={i} x={bx + Math.cos(a) * (70 + 80 * u) * sc2 * 0.8} y={704 - 70 * sc2 + Math.sin(a) * (70 + 80 * u) * sc2 * 0.7} r={16 * (1 - seg(s, 0.8, 1.6))} fill={[C.butter, C.pink, C.mint, C.sky][i % 4]} rot={s * 120} />
                  })}
                </g>
              )
            })}

            {/* egg 2 */}
            {e2.a > 0.01 && (
              <g style={{ filter: halo }}>
                <Egg
                  cx={e2.x}
                  cy={e2.y}
                  scale={e2.s * (1 + (ts2 < 0 ? beat2 : 0))}
                  rot={egg2Rot}
                  alpha={e2.a}
                  glow={ts2 >= 0 ? 0 : e2.s < 0.9 ? 0.85 : egg2Glow}
                  crack={seg(lt11, 1.6, 3.9)}
                  ts={ts2 < 0 ? -1 : ts2}
                  kind={2}
                  t={t}
                />
              </g>
            )}
            {e2.a > 0.01 && <Burst cx={NEST2[0]} cy={NEST2[1]} ts={ts2} />}

            {/* you */}
            {ts2 > 0 && yE > 0.01 && (
              <g>
                <circle cx={yx} cy={yy - 70} r={200 * yE} fill="url(#glowGrad)" opacity={0.45} />
                <g transform={`translate(${yx} ${yy}) scale(${1.08 * yE})`} style={{ filter: halo }}>
                  <Creature t={t} variant="you" stage={2} lookX={yLookX} lookY={yLookY} blink={blinkAt(t, 0.3)} mouth={yMouth} flap={ts2 < 3 ? 1 : 0.4} glow={0.35} />
                </g>
                {/* greeting bubble */}
                {bubbleP > 0.01 && (
                  <g transform={`translate(${yx} 520) scale(${bubbleP}) translate(${-yx} -520)`}>
                    <Poly
                      pts={[[yx - 160, 400], [yx + 160, 400], [yx + 170, 440], [yx + 160, 480], [yx + 22, 484], [yx, 524], [yx - 22, 484], [yx - 160, 480], [yx - 170, 440]]}
                      fill="#fffdf6"
                      sw={5}
                      amp={1.2}
                      step={40}
                    />
                    {gi < 10 ? (
                      <g transform={`translate(${yx} 456) scale(${0.85 + 0.15 * backOut(seg(gf, 0, 0.3))})`}>
                        <text x={0} y={0} textAnchor="middle" fontFamily={FONT} fontWeight={800} fontSize={GREET[Math.max(0, gi)].length > 7 ? 38 : 50} fill={INK}>
                          {GREET[Math.max(0, gi)]}
                        </text>
                      </g>
                    ) : (
                      <g transform={`translate(${yx} 442) scale(${1 + Math.sin(t * 5) * 0.06})`}>
                        <Glyph k="heart" s={1.9} />
                      </g>
                    )}
                  </g>
                )}
              </g>
            )}
          </InkCtx.Provider>

          {/* flashes at hatching */}
          <rect x={vx - 500} y={vy - 500} width={vbW + 1000} height={vbH + 1000} fill="#fffbe6" opacity={flash(ts1) * 0.85 + flash(ts2) * 0.85} pointerEvents="none" />
        </g>
      </svg>
    </BoilCtx.Provider>
  )
}

const BUDDY_X0 = 780
const flash = (ts: number) => (ts > -0.25 && ts < 0.7 ? (ts < 0 ? seg(ts, -0.25, 0) : 1 - seg(ts, 0, 0.7)) : 0)
function win2(t: number, a: number, b: number) {
  return seg(t, a, a + 0.3) * (1 - seg(t, b - 0.4, b))
}
function growFlap(t: number) {
  let v = 0
  for (const g of GROW_T) v = Math.max(v, 0.9 * (1 - seg(t, g, g + 1.2)) * (t >= g ? 1 : 0))
  return v
}
