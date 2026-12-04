import { wob, ell, circ, rect, rrect, line, dot, push, pop, star4, getCtx, INK, clamp } from './util'
import type { P } from './util'

export interface CarState {
  t: number
  scroll: number
  arms: number // 0..1 driver raises arms
  look: number // -1 look back .. 1 look forward/up
  dogJoy: number
  sleepy: number
  hands: number // 1 = hands on wheel, 0 = autonomous
  glow: number
  leaf: number
}

const SKIN = '#ffd6b0'
const CHEEK = '#ff9db5'

/* ------------------------------------------------------------ wheels */
export function wheel(x: number, y: number, r: number, ang: number, kind: 'spoke' | 'wood' | 'tire' | 'aero', rim = '#c98d5a') {
  push(x, y)
  if (kind === 'tire' || kind === 'aero') {
    circ(0, 0, r, { fill: '#3a3044', lw: 4.5 })
    circ(0, 0, r * 0.58, { fill: kind === 'aero' ? '#e8f4ff' : '#d9d4e4', lw: 3.5 })
    const c = getCtx()
    c.save()
    c.rotate(ang)
    if (kind === 'aero') {
      for (let i = 0; i < 3; i++) {
        c.rotate((Math.PI * 2) / 3)
        line([[0, 0], [r * 0.5, r * 0.15]], { lw: 3, stroke: '#7ab8e8', amp: 0.2 })
      }
    } else {
      for (let i = 0; i < 5; i++) {
        c.rotate((Math.PI * 2) / 5)
        dot(r * 0.34, 0, r * 0.07, INK)
      }
    }
    c.restore()
    circ(0, 0, r * 0.14, { fill: '#fff8ec', lw: 2.5 })
  } else {
    circ(0, 0, r, { fill: kind === 'wood' ? rim : 'rgba(0,0,0,0)', lw: kind === 'wood' ? 6 : 5 })
    circ(0, 0, r - 5, { fill: null, lw: 2.5, alpha: 0.6 })
    const c = getCtx()
    const n = kind === 'wood' ? 8 : 12
    c.save()
    c.rotate(ang)
    c.strokeStyle = INK
    c.lineWidth = kind === 'wood' ? 4.5 : 2.6
    c.lineCap = 'round'
    c.beginPath()
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2
      c.moveTo(Math.cos(a) * r * 0.16, Math.sin(a) * r * 0.16)
      c.lineTo(Math.cos(a) * (r - 4), Math.sin(a) * (r - 4))
    }
    c.stroke()
    c.restore()
    circ(0, 0, r * 0.18, { fill: rim, lw: 3 })
  }
  pop()
}

/* ------------------------------------------------------------ driver */
export function driver(x: number, y: number, era: number, st: CarState, s = 1) {
  const { t, arms, look } = st
  const bob = Math.sin(t * 9) * 1.2
  push(x, y + bob, s)
  // body
  const shirt = ['#7d6b9e', '#c9708a', '#6b7fa6', '#ff8f6b', '#f2c14e', '#33b6c9', '#ffffff', '#ffffff'][era]
  wob([[-18, 0], [-15, -40], [15, -40], [18, 0]], { closed: true, fill: shirt, lw: 4 })
  // arms
  const wave = Math.sin(t * 10) * 0.35
  const armA = (side: number) => {
    const up = arms
    const hx = side * (18 + 18 * up) + (1 - up) * 26 * (1 - (1 - st.hands) * 1.0)
    const hy = -30 - up * (44 + wave * 10 * side) + (1 - up) * 8
    return [hx, hy] as P
  }
  const hl = armA(-1)
  const hr = armA(1)
  line([[-12, -34], [(hl[0] - 12) / 2, (hl[1] - 30) / 2 + 4], hl], { lw: 6.5, amp: 0.5 })
  line([[12, -34], [(hr[0] + 12) / 2, (hr[1] - 30) / 2 + 4], hr], { lw: 6.5, amp: 0.5 })
  dot(hl[0], hl[1], 5.5, SKIN)
  dot(hr[0], hr[1], 5.5, SKIN)
  // head
  const hy = -64
  const tilt = look * -0.12
  const c = getCtx()
  c.save()
  c.translate(0, hy)
  c.rotate(tilt)
  circ(0, 0, 21, { fill: SKIN, lw: 4 })
  // hair
  const hair = era >= 6 ? '#b48cf0' : '#5b3b2e'
  wob([[-21, -2], [-19, -15], [-6, -23], [10, -22], [20, -12], [21, -3], [10, -10], [-6, -12]], { closed: true, fill: hair, lw: 3.5, amp: 0.6 })
  // eyes
  const ex = look < 0 ? -4 : 3
  const sleepy = st.sleepy
  if (sleepy > 0.5) {
    line([[-10 + ex, 0], [-4 + ex, 1]], { lw: 3, amp: 0.2 })
    line([[5 + ex, 0], [11 + ex, 1]], { lw: 3, amp: 0.2 })
  } else {
    const bl = (t * 0.37) % 1 > 0.95 ? 0.15 : 1
    c.fillStyle = INK
    c.beginPath()
    c.ellipse(-7 + ex, -1, 3.2, 4.2 * bl, 0, 0, Math.PI * 2)
    c.ellipse(8 + ex, -1, 3.2, 4.2 * bl, 0, 0, Math.PI * 2)
    c.fill()
  }
  dot(-13 + ex, 7, 4.5, CHEEK, 0.7)
  dot(14 + ex, 7, 4.5, CHEEK, 0.7)
  if (arms > 0.5) {
    c.fillStyle = '#8a3b4e'
    c.beginPath()
    c.ellipse(ex + 0.5, 9, 5, 4.5, 0, 0, Math.PI)
    c.fill()
  } else {
    line([[ex - 4, 9], [ex, 11.5], [ex + 4, 9]], { lw: 2.6, amp: 0.2 })
  }
  // hats per era
  switch (era) {
    case 0: // tricorne
      wob([[-30, -12], [0, -36], [30, -12], [16, -18], [0, -14], [-16, -18]], { closed: true, fill: '#3b3046', lw: 3.5 })
      break
    case 1: // bonnet with ribbon
      wob([[-24, -4], [-22, -22], [0, -32], [22, -22], [24, -4], [14, -14], [-14, -14]], { closed: true, fill: '#f4d2e4', lw: 3.5 })
      line([[-20, -6], [-26, 14 + Math.sin(t * 6) * 3]], { lw: 3.5, stroke: '#c9708a' })
      dot(-2, -26, 5, '#ff8fab')
      break
    case 2: // flat cap + goggles
      wob([[-22, -10], [-18, -24], [10, -26], [22, -16], [34, -12], [20, -8]], { closed: true, fill: '#6e6152', lw: 3.5 })
      circ(-6, -9, 5.5, { fill: '#bfe6f5', lw: 2.6 })
      circ(8, -9, 5.5, { fill: '#bfe6f5', lw: 2.6 })
      break
    case 3: // sunglasses + quiff
      wob([[-6, -20], [6, -34], [18, -22]], { closed: true, fill: '#5b3b2e', lw: 3 })
      rrect(-15, -6, 12, 9, 3, { fill: '#2e2438', lw: 2 })
      rrect(2, -6, 12, 9, 3, { fill: '#2e2438', lw: 2 })
      break
    case 4: // headband + flower
      line([[-21, -10], [21, -10]], { lw: 6, stroke: '#ff6b8a' })
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2 + t
        dot(18 + Math.cos(a) * 6, -14 + Math.sin(a) * 6, 4.5, '#ffd65e')
      }
      dot(18, -14, 3.5, '#ff8f6b')
      break
    case 5: // headphones
      wob([[-22, -2], [-18, -20], [0, -27], [18, -20], [22, -2]], { closed: false, lw: 5, stroke: '#2e2438' })
      rrect(-27, -6, 9, 14, 3, { fill: '#33b6c9', lw: 2.5 })
      rrect(18, -6, 9, 14, 3, { fill: '#33b6c9', lw: 2.5 })
      break
    default:
      star4(14, -24, 6 + Math.sin(t * 4) * 1.5, '#ffe28a', t)
  }
  c.restore()
  pop()
}

/* ------------------------------------------------------------ dog */
export function dog(x: number, y: number, st: CarState, s = 1, era = 0) {
  const { t, dogJoy } = st
  const hop = dogJoy > 0 ? Math.abs(Math.sin(t * 9)) * 7 * dogJoy : 0
  push(x, y - hop, s)
  const tail = Math.sin(t * (10 + dogJoy * 10)) * (0.5 + dogJoy * 0.4)
  const c = getCtx()
  c.save()
  c.translate(-20, -20)
  c.rotate(-0.7 + tail)
  line([[0, 0], [-6, -16]], { lw: 6, amp: 0.4 })
  c.restore()
  ell(0, -18, 22, 17, { fill: '#fff8ee', lw: 4 })
  // head
  circ(16, -40, 16, { fill: '#fff8ee', lw: 4 })
  wob([[4, -50], [-2, -30], [8, -34]], { closed: true, fill: '#b8784a', lw: 3 })
  const ear2 = Math.sin(t * 7) * 3
  wob([[24, -54], [34 + ear2, -38], [26, -40]], { closed: true, fill: '#b8784a', lw: 3 })
  if (st.sleepy > 0.5) {
    line([[14, -42], [19, -41]], { lw: 2.6, amp: 0.1 })
  } else {
    dot(18, -42, 3, INK)
  }
  dot(31, -36, 3.5, INK)
  if (dogJoy > 0.3) {
    c.fillStyle = '#ff7f9a'
    c.beginPath()
    c.ellipse(26, -27 + Math.sin(t * 14) * 1.5, 3.5, 6, 0.2, 0, Math.PI * 2)
    c.fill()
  }
  // era scarf
  const scarf = ['#c94f4f', '#ffb3c7', '#e0b34a', '#6bd0c4', '#ff8f6b', '#ff4fd8', '#8fd8ff', '#8fd8ff'][era]
  line([[6, -28], [24, -26]], { lw: 5, stroke: scarf })
  pop()
}

/* ------------------------------------------------------------ cars */
export interface CarDraw {
  (x: number, y: number, st: CarState): void
}

const vib = (t: number, a: number, f: number) => Math.sin(t * f) * a

/** 0 — Cugnot's steam dray (1769) */
function cugnot(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = vib(t, 1.6, 23)
  push(x, y)
  // rear wheels
  wheel(-110, -60, 60, scroll / 60, 'wood', '#c98d5a')
  // frame
  rect(-170, -112 + v, 250, 22, { fill: '#b07a4e', lw: 5 })
  line([[-165, -90 + v], [70, -90 + v]], { lw: 3, alpha: 0.5 })
  // cannon cargo
  wob([[-190, -132 + v], [-80, -142 + v], [-80, -120 + v], [-190, -114 + v]], { closed: true, fill: '#4a4152', lw: 4.5 })
  circ(-190, -123 + v, 11, { fill: '#2e2438', lw: 3 })
  // bench + driver
  rect(-30, -150 + v, 50, 38, { fill: '#c98d5a', lw: 4 })
  driver(-5, -146 + v, 0, st, 0.9)
  dog(-60, -142 + v, st, 0.7, 0)
  // boiler
  ell(140, -150 + v, 58, 64, { fill: '#d98a4f', lw: 5.5 })
  ell(140, -150 + v, 34, 40, { fill: null, lw: 2.5, alpha: 0.5 })
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    dot(140 + Math.cos(a) * 46, -150 + v + Math.sin(a) * 52, 3.4, INK)
  }
  rect(126, -238 + v, 26, 30, { fill: '#7b6e86', lw: 4 })
  // piston + front wheel
  line([[96, -112 + v], [140, -62]], { lw: 8 })
  line([[96, -112 + v], [140, -62]], { lw: 3, stroke: '#e0c27a' })
  wheel(140, -46, 46, scroll / 46, 'wood', '#c98d5a')
  pop()
}

/** 1 — Benz Patent-Motorwagen (1886) */
function benz(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = vib(t, 1.2, 30)
  push(x, y)
  wheel(-80, -52, 52, scroll / 52, 'spoke', '#f2e6c9')
  // frame tubes
  line([[-120, -86 + v], [100, -70 + v], [126, -32]], { lw: 7 })
  line([[-120, -86 + v], [100, -70 + v]], { lw: 2.5, stroke: '#f6e7c8' })
  // seat
  wob([[-60, -100 + v], [30, -100 + v], [30, -130 + v], [10, -150 + v], [-60, -150 + v]], { closed: true, fill: '#3b2f4a', lw: 5 })
  rect(-56, -112 + v, 82, 14, { fill: '#8a4f3a', lw: 3 })
  driver(-14, -108 + v, 1, st, 0.95)
  dog(-80, -96 + v, st, 0.62, 1)
  // engine & big horizontal flywheel
  rect(-130, -120 + v, 52, 40, { fill: '#a8a0b3', lw: 4 })
  const fw = Math.sin(scroll / 10)
  ell(-104, -78 + v, 34, 8 + Math.abs(fw) * 4, { fill: '#c9c1d6', lw: 4 })
  // tiller
  line([[44, -78 + v], [34, -136 + v], [16, -140 + v]], { lw: 5 })
  dot(16, -140 + v, 5, '#3b2f4a')
  // front wheel
  wheel(126, -34, 34, scroll / 34, 'spoke', '#f2e6c9')
  pop()
}

/** 2 — Model T (1908) */
export function modelT(x: number, y: number, st: CarState, solo = true, tint = '#2e2a33') {
  const { t, scroll } = st
  const v = vib(t, 1, 26)
  push(x, y)
  wheel(-92, -38, 38, scroll / 38, 'spoke', '#e0b34a')
  // running board
  line([[-140, -48 + v], [130, -48 + v]], { lw: 7 })
  // body
  wob([[-150, -54 + v], [-150, -130 + v], [-40, -130 + v], [-30, -104 + v], [70, -100 + v], [140, -96 + v], [150, -54 + v]], { closed: true, fill: tint, lw: 5 })
  // roof
  wob([[-150, -130 + v], [-150, -200 + v], [-30, -200 + v], [-30, -130 + v]], { closed: false, lw: 5 })
  rect(-160, -212 + v, 140, 14, { fill: tint, lw: 4 })
  // windscreen
  wob([[-30, -196 + v], [-24, -112 + v]], { lw: 4, closed: false })
  rect(-28, -190 + v, 6, 70, { fill: '#bfe6f5', lw: 0, alpha: 0.6 })
  // radiator (brass)
  rect(130, -132 + v, 22, 80, { fill: '#e0b34a', lw: 4 })
  for (let i = 0; i < 4; i++) line([[134, -120 + v + i * 16], [148, -120 + v + i * 16]], { lw: 2, amp: 0.2 })
  circ(158, -98 + v, 10, { fill: '#fff4c2', lw: 3.5 })
  // hood louvres
  for (let i = 0; i < 4; i++) line([[40 + i * 18, -94 + v], [40 + i * 18, -66 + v]], { lw: 2.6, stroke: '#9b93a8', amp: 0.3 })
  if (solo) {
    driver(-80, -128 + v, 2, st, 0.95)
    dog(-130, -128 + v, st, 0.6, 2)
    // steering wheel
    line([[-50, -122 + v], [-38, -150 + v]], { lw: 4 })
    ell(-38, -152 + v, 12, 4, { fill: null, lw: 4 })
  }
  wheel(96, -38, 38, scroll / 38, 'spoke', '#e0b34a')
  pop()
}

/** 3 — round 50s bug-car with surfboard */
function bug(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = vib(t, 0.8, 18) + Math.sin(t * 3.2) * 2
  push(x, y)
  // surfboard
  wob([[-130, -186 + v], [110, -196 + v], [150, -190 + v], [110, -180 + v], [-130, -172 + v]], { closed: true, fill: '#ff7f9a', lw: 4 })
  line([[-110, -180 + v], [120, -188 + v]], { lw: 3, stroke: '#fff4e0' })
  // body
  wob([[-160, -40 + v], [-158, -90 + v], [-120, -150 + v], [-40, -176 + v], [40, -172 + v], [100, -128 + v], [150, -100 + v], [166, -60 + v], [160, -40 + v]], { closed: true, fill: '#7fd6c2', lw: 5.5, step: 40 })
  // windows
  wob([[-110, -112 + v], [-60, -158 + v], [-14, -164 + v], [-14, -112 + v]], { closed: true, fill: '#d8f3ff', lw: 4 })
  wob([[0, -112 + v], [0, -164 + v], [36, -160 + v], [80, -118 + v]], { closed: true, fill: '#d8f3ff', lw: 4 })
  // people inside
  push(-46, -96 + v, 0.85)
  driver(0, 0, 3, st, 1)
  pop()
  dog(34, -100 + v, st, 0.55, 3)
  // chrome stripe + headlight
  line([[-150, -66 + v], [160, -66 + v]], { lw: 5, stroke: '#fff7e6' })
  circ(150, -92 + v, 14, { fill: '#fff4c2', lw: 4 })
  rect(-170, -58 + v, 30, 14, { fill: '#e8e6ee', lw: 3.5 })
  rect(150, -58 + v, 30, 14, { fill: '#e8e6ee', lw: 3.5 })
  wheel(-90, -34, 34, scroll / 34, 'tire')
  wheel(96, -34, 34, scroll / 34, 'tire')
  pop()
}

/** 4 — 70s boxy van with flower */
function van(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = vib(t, 0.9, 16)
  push(x, y)
  rrect(-170, -200 + v, 330, 158, 34, { fill: '#ffb347', lw: 5.5 })
  wob([[-170, -112 + v], [160, -112 + v], [160, -62 + v], [-170, -62 + v]], { closed: true, fill: '#fff1d6', lw: 4 })
  // windows
  for (let i = 0; i < 3; i++) rrect(-150 + i * 72, -186 + v, 60, 56, 10, { fill: '#d8f3ff', lw: 3.5 })
  rrect(70, -186 + v, 74, 60, 12, { fill: '#d8f3ff', lw: 3.5 })
  push(100, -132 + v, 0.8)
  driver(0, 0, 4, st, 1)
  pop()
  dog(30, -132 + v, st, 0.55, 4)
  // flower decal
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2
    circ(-80 + Math.cos(a) * 16, -86 + v + Math.sin(a) * 16, 10, { fill: '#ff6b8a', lw: 2.6 })
  }
  circ(-80, -86 + v, 9, { fill: '#ffe35e', lw: 2.6 })
  circ(156, -78 + v, 11, { fill: '#fff4c2', lw: 3.5 })
  wheel(-100, -36, 36, scroll / 36, 'tire')
  wheel(96, -36, 36, scroll / 36, 'tire')
  pop()
}

/** 5 — 90s wedge hatch (gets a leaf -> hybrid) */
function wedge(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = vib(t, 0.6, 20)
  const leaf = st.leaf
  const body = leaf > 0.5 ? '#5fd38a' : '#ff5a6e'
  push(x, y)
  wob([[-160, -40 + v], [-162, -110 + v], [-120, -160 + v], [10, -166 + v], [80, -118 + v], [170, -96 + v], [170, -40 + v]], { closed: true, fill: body, lw: 5 })
  wob([[-130, -116 + v], [-104, -150 + v], [0, -154 + v], [56, -116 + v]], { closed: true, fill: '#b8e6ff', lw: 4 })
  line([[-30, -152 + v], [-26, -116 + v]], { lw: 4 })
  push(10, -112 + v, 0.8)
  driver(0, 0, 5, st, 1)
  pop()
  dog(-80, -112 + v, st, 0.55, 5)
  rect(150, -96 + v, 24, 12, { fill: '#fff4c2', lw: 3 })
  line([[-160, -70 + v], [170, -66 + v]], { lw: 3, alpha: 0.5 })
  if (leaf > 0) {
    push(-40, -90 + v, leaf)
    wob([[-24, 0], [-6, -18], [22, -16], [24, 0], [6, 14]], { closed: true, fill: '#2fbf71', lw: 3.5 })
    line([[-20, 2], [20, -10]], { lw: 2.5 })
    pop()
  }
  wheel(-96, -32, 32, scroll / 32, 'tire')
  wheel(104, -32, 32, scroll / 32, 'tire')
  pop()
}

/** 6/7 — modern EV, glass canopy, light bar, can drive itself */
function ev(x: number, y: number, st: CarState) {
  const { t, scroll } = st
  const v = Math.sin(t * 2.6) * 1.5
  push(x, y)
  const c = getCtx()
  if (st.glow > 0) {
    const g = c.createRadialGradient(0, -90, 10, 0, -90, 260)
    g.addColorStop(0, `rgba(140,220,255,${0.45 * st.glow})`)
    g.addColorStop(1, 'rgba(140,220,255,0)')
    c.fillStyle = g
    c.fillRect(-280, -360, 560, 400)
  }
  wob([[-176, -44 + v], [-172, -92 + v], [-110, -150 + v], [10, -170 + v], [100, -140 + v], [180, -96 + v], [184, -48 + v]], { closed: true, fill: '#f6f8ff', lw: 5, step: 46 })
  wob([[-118, -108 + v], [-80, -146 + v], [10, -160 + v], [86, -126 + v], [96, -108 + v]], { closed: true, fill: 'rgba(160,215,255,0.85)', lw: 4 })
  // driver + steering wheel
  push(-6, -104 + v, 0.8)
  driver(0, 0, 6, st, 1)
  pop()
  const sw = (1 - st.hands) * Math.sin(t * 1.3) * 0.6
  c.save()
  c.translate(40, -128 + v)
  c.rotate(sw)
  ell(0, 0, 4, 14, { fill: null, lw: 4 })
  c.restore()
  dog(-70, -104 + v, st, 0.55, 6)
  // light bar
  const lb = 0.6 + 0.4 * Math.sin(t * 3)
  line([[120, -100 + v], [180, -86 + v]], { lw: 6, stroke: `rgba(120,230,255,${lb})` })
  line([[-176, -80 + v], [-140, -90 + v]], { lw: 5, stroke: '#ff6b8a' })
  line([[-170, -60 + v], [180, -60 + v]], { lw: 3, stroke: '#9ad6ff' })
  wheel(-104, -32, 32, scroll / 32, 'aero')
  wheel(112, -32, 32, scroll / 32, 'aero')
  pop()
}

export const CARS: CarDraw[] = [cugnot, benz, (x, y, s) => modelT(x, y, s), bug, van, wedge, ev, ev]
/** visual length (for parking etc.) */
export const CAR_HALF = [220, 150, 160, 170, 175, 175, 185, 185]

/** a generic little traffic car with face, used in jams */
export function trafficCar(x: number, y: number, col: string, t: number, scroll: number, kind = 0, mood = 0) {
  push(x, y)
  const v = Math.sin(t * 15 + x) * 0.8
  if (kind === 0) {
    wob([[-110, -30 + v], [-108, -80 + v], [-60, -122 + v], [40, -122 + v], [80, -80 + v], [116, -72 + v], [116, -30 + v]], { closed: true, fill: col, lw: 4.5 })
    wob([[-80, -82 + v], [-50, -112 + v], [30, -112 + v], [60, -82 + v]], { closed: true, fill: '#d8f3ff', lw: 3.5 })
  } else {
    rrect(-110, -140 + v, 220, 110, 20, { fill: col, lw: 4.5 })
    rrect(-90, -126 + v, 80, 42, 8, { fill: '#d8f3ff', lw: 3.5 })
    rrect(0, -126 + v, 90, 42, 8, { fill: '#d8f3ff', lw: 3.5 })
  }
  // face on the front
  const fx = 96
  const c = getCtx()
  c.fillStyle = INK
  c.beginPath()
  c.arc(fx - 8, -56 + v, 3.5, 0, Math.PI * 2)
  c.arc(fx + 8, -56 + v, 3.5, 0, Math.PI * 2)
  c.fill()
  if (mood > 0.5) line([[fx - 6, -42 + v], [fx, -46 + v], [fx + 6, -42 + v]], { lw: 2.6, amp: 0.2 })
  else line([[fx - 6, -45 + v], [fx, -41 + v], [fx + 6, -45 + v]], { lw: 2.6, amp: 0.2 })
  wheel(-66, -26, 26, scroll / 26, 'tire')
  wheel(70, -26, 26, scroll / 26, 'tire')
  pop()
}

export { clamp }
