import {
  setCtx, setBoil, setInk, getCtx, wob, ell, circ, rect, rrect, line, dot, star4, heart, label, push, pop, puff,
  clamp, lerp, seg, easeOut, easeInOut, backOut, win, h1, INK,
} from './util'
import type { P } from './util'
import { B, YEARS, scrollAt, speedAt } from './timeline'
import { CARS, modelT, trafficCar, driver, dog, wheel } from './cars'
import type { CarState } from './cars'

export const H = 900
export const GY = 724

/* ------------------------------------------------------------ helpers */
function sky(W: number, top: string, bot: string, gy = GY) {
  const c = getCtx()
  const g = c.createLinearGradient(0, 0, 0, gy)
  g.addColorStop(0, top)
  g.addColorStop(1, bot)
  c.fillStyle = g
  c.fillRect(-W, -H, W * 3, H * 3)
}
function ground(W: number, col: string, gy = GY, edge = true) {
  const pts: P[] = []
  for (let x = -60; x <= W + 60; x += 80) pts.push([x, gy + Math.sin(x * 0.01) * 2])
  pts.push([W + 60, H + 400], [-60, H + 400])
  wob(pts, { closed: true, fill: col, lw: edge ? 5 : 0, step: 60, amp: 1.2 })
}
/** repeating layer: calls fn(screenX, index) for each tile */
function tiles(W: number, scroll: number, par: number, spacing: number, fn: (x: number, i: number) => void, off = 0) {
  const s = scroll * par + off
  const i0 = Math.floor((s - 300) / spacing)
  const i1 = Math.floor((s + W + 300) / spacing)
  for (let i = i0; i <= i1; i++) fn(i * spacing - s, i)
}
function hills(W: number, scroll: number, par: number, base: number, amp: number, col: string, seed: number, lw = 4) {
  const pts: P[] = []
  for (let x = -80; x <= W + 80; x += 70) {
    const wx = x + scroll * par
    pts.push([x, base + Math.sin(wx * 0.004 + seed) * amp + Math.sin(wx * 0.011 + seed * 2) * amp * 0.35])
  }
  pts.push([W + 80, H + 300], [-80, H + 300])
  wob(pts, { closed: true, fill: col, lw, step: 70, amp: 1.5 })
}
function tree(x: number, y: number, s: number, leaf: string, t: number, kind = 0) {
  push(x, y, s)
  line([[0, 0], [2, -70]], { lw: 9 })
  line([[0, 0], [2, -70]], { lw: 4, stroke: '#a8744a' })
  const sw = Math.sin(t * 1.4 + x * 0.01) * 3
  if (kind === 0) {
    circ(-24 + sw, -96, 34, { fill: leaf, lw: 4 })
    circ(26 + sw, -100, 32, { fill: leaf, lw: 4 })
    circ(sw, -132, 38, { fill: leaf, lw: 4 })
  } else {
    wob([[-46 + sw, -60], [sw, -190], [46 + sw, -60]], { closed: true, fill: leaf, lw: 4 })
  }
  pop()
}
function bird(x: number, y: number, t: number, s = 1) {
  const f = Math.sin(t * 8 + x) * 7
  line([[x - 14 * s, y], [x - 6 * s, y - 6 * s - f * s], [x, y]], { lw: 3.5, amp: 0.3 })
  line([[x, y], [x + 6 * s, y - 6 * s - f * s], [x + 14 * s, y]], { lw: 3.5, amp: 0.3 })
}
function sun(x: number, y: number, r: number, col: string, t: number, face = true) {
  const c = getCtx()
  c.save()
  c.strokeStyle = col
  c.lineWidth = 9
  c.lineCap = 'round'
  c.beginPath()
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + t * 0.15
    const r2 = r + 22 + (i % 2) * 14
    c.moveTo(x + Math.cos(a) * (r + 12), y + Math.sin(a) * (r + 12))
    c.lineTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2)
  }
  c.stroke()
  c.restore()
  circ(x, y, r, { fill: col, lw: 5 })
  if (face) {
    dot(x - r * 0.3, y - 4, 4.5, INK)
    dot(x + r * 0.3, y - 4, 4.5, INK)
    line([[x - 12, y + 14], [x, y + 22], [x + 12, y + 14]], { lw: 4, amp: 0.4 })
  }
}
function stars(W: number, t: number, n: number, alpha: number, col = '#fff6dc') {
  if (alpha <= 0.01) return
  for (let i = 0; i < n; i++) {
    const x = h1(i * 3.1) * W
    const y = h1(i * 5.7) * 520
    const tw = 0.5 + 0.5 * Math.sin(t * (1 + h1(i) * 2) + i)
    if (i % 5 === 0) star4(x, y, 8 + tw * 4, col, 0, alpha * tw)
    else dot(x, y, 1.6 + h1(i * 9) * 2.2, col, alpha * (0.4 + 0.6 * tw))
  }
}

/** smoke / exhaust particles emitted from the car, drifting back with the world */
function exhaust(t: number, ex: number, ey: number, period: number, life: number, r0: number, r1: number, col: string, rise: number, alpha = 1, t0 = -99, t1 = 999) {
  const sNow = scrollAt(t)
  const k0 = Math.ceil(Math.max(t0, t - life) / period)
  const k1 = Math.floor(Math.min(t1, t) / period)
  for (let k = k0; k <= k1; k++) {
    const te = k * period
    const u = (t - te) / life
    if (u < 0 || u > 1) continue
    const dx = sNow - scrollAt(te)
    const x = ex - dx - (t - te) * 14 + Math.sin(k * 1.7 + u * 4) * 10
    const y = ey - u * rise
    puff(x, y, lerp(r0, r1, u), col, alpha * (1 - u) * Math.min(1, u * 8), 2.5)
  }
}

export interface Frame {
  W: number
  t: number
  era: number
}

/* ------------------------------------------------------------ main */
export function drawScene(c: CanvasRenderingContext2D, era: number, t: number, W: number, pr: number) {
  setCtx(c)
  setBoil(Math.floor(t * 8) % 4)
  setInk(era === 5 || era === 7 ? '#1a1430' : '#2e2438')
  c.setTransform(pr, 0, 0, pr, 0, 0)
  c.globalAlpha = 1
  c.clearRect(0, 0, W, H)

  const lt = t - B[era]
  const scroll = scrollAt(t)
  const CX = W * 0.5 - 40

  // camera zoom (finale pull back)
  const zoom = era === 7 ? 1 - 0.38 * easeInOut(seg(t, 101.5, 107)) : era === 6 ? 1 + 0.06 * easeInOut(seg(lt, 6, 9)) - 0.06 * easeInOut(seg(lt, 11, 15)) : 1
  const px = CX + (era === 7 ? 160 : 0)
  const py = GY - 120
  c.save()
  c.translate(px, py)
  c.scale(zoom, zoom)
  c.translate(-px, -py)
  const Wv = W / zoom + W
  const left = -(W / zoom - W) / 2 - 40

  const st: CarState = {
    t,
    scroll,
    arms: 0,
    look: 0.6,
    dogJoy: 0,
    sleepy: 0,
    hands: 1,
    glow: 0,
    leaf: 0,
  }

  c.save()
  c.translate(left, 0)
  const cx = CX - left
  const v = (W / zoom) + 80
  switch (era) {
    case 0:
      era0(v, t, lt, scroll, cx, st)
      break
    case 1:
      era1(v, t, lt, scroll, cx, st)
      break
    case 2:
      era2(v, t, lt, scroll, cx, st)
      break
    case 3:
      era3(v, t, lt, scroll, cx, st)
      break
    case 4:
      era4(v, t, lt, scroll, cx, st)
      break
    case 5:
      era5(v, t, lt, scroll, cx, st)
      break
    case 6:
      era6(v, t, lt, scroll, cx, st)
      break
    default:
      era7(v, t, lt, scroll, cx, st)
  }
  c.restore()
  c.restore()
  void Wv

  // year label (screen space)
  const y = YEARS[era]
  if (y) {
    const p = win(lt, 0.9, 1.6, 5.2, 6.2)
    if (p > 0) {
      const s = 0.7 + 0.3 * backOut(seg(lt, 0.9, 1.6))
      const col = era === 5 ? '#ff6bd6' : era === 6 ? '#3d6fd9' : era === 2 ? '#2a1d14' : '#2e2438'
      label(y, Math.max(170, W * 0.17), 128, 92 * s, col, p, -0.05)
      line([[Math.max(170, W * 0.17) - 110, 176], [Math.max(170, W * 0.17) + 110, 184]], { lw: 6, stroke: era === 5 ? '#33e1ff' : '#ff7a59', draw: seg(lt, 1.3, 2.2), alpha: p })
    }
  }
}

/* ------------------------------------------------------------ era 0 : 1769 */
function era0(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  sky(W, '#f3e3c3', '#fbf1dc')
  sun(W * 0.78, 200 + (1 - easeOut(seg(t, 0, 4))) * 120, 58, '#f6c26b', t, true)
  tiles(W, scroll, 0.05, 520, (x, i) => {
    puff(x + 120, 120 + (i % 3) * 30, 34, '#ffffff', 0.85)
    puff(x + 160, 110 + (i % 3) * 30, 26, '#ffffff', 0.85)
  }, -t * 6)
  hills(W, scroll, 0.15, 560, 40, '#d9cba4', 1)
  // village
  tiles(W, scroll, 0.35, 260, (x, i) => {
    const h = 90 + h1(i) * 70
    const y0 = 640
    if (i % 5 === 2) {
      // windmill
      rect(x + 60, y0 - 170, 60, 170, { fill: '#e8d7b0', lw: 4 })
      wob([[x + 50, y0 - 170], [x + 90, y0 - 220], [x + 130, y0 - 170]], { closed: true, fill: '#a06a4a', lw: 4 })
      const c = getCtx()
      c.save()
      c.translate(x + 90, y0 - 180)
      c.rotate(t * 0.8)
      for (let k = 0; k < 4; k++) {
        c.rotate(Math.PI / 2)
        rect(6, -10, 90, 20, { fill: '#fff6e0', lw: 3 })
      }
      c.restore()
      return
    }
    rect(x + 40, y0 - h, 110, h, { fill: '#efe0bd', lw: 4 })
    wob([[x + 30, y0 - h], [x + 95, y0 - h - 60], [x + 160, y0 - h]], { closed: true, fill: '#b5694a', lw: 4 })
    rect(x + 80, y0 - 50, 28, 50, { fill: '#8a5a3c', lw: 3 })
    rect(x + 58, y0 - h + 26, 22, 22, { fill: '#fff1b8', lw: 3 })
  })
  ground(W, '#cfd99b')
  // dirt road
  wob([[-60, GY + 30], [W + 60, GY + 26], [W + 60, GY + 70], [-60, GY + 74]], { closed: true, fill: '#d9bf8e', lw: 3, amp: 2 })
  // fence posts
  tiles(W, scroll, 1, 140, (x) => {
    line([[x, GY + 4], [x, GY - 50]], { lw: 6 })
  })
  line([[-60, GY - 34], [W + 60, GY - 30]], { lw: 4, alpha: 0.7 })

  // the stone wall (gentle bump at 11.6s)
  const wallX = CX + 250 + (scrollAt(11.6) - scroll)
  if (wallX < W + 200) {
    for (let r = 0; r < 4; r++)
      for (let k = 0; k < 3; k++) rrect(wallX + k * 44 + (r % 2) * 22, GY - 40 - r * 34, 44, 34, 8, { fill: '#c9c1b0', lw: 3.5 })
  }
  // intro: ground line drawn, car pops in
  const pop0 = backOut(seg(t, 1.0, 2.2))
  const bump = t > 11.6 && t < 12.6 ? Math.sin((t - 11.6) * 18) * 6 * (1 - (t - 11.6)) : 0
  exhaust(t, CX + 140, GY - 250, 0.32, 3.2, 16, 52, '#ffffff', 220, 1, 2.6, 11.6)
  exhaust(t, CX + 140, GY - 250, 0.12, 1.4, 14, 34, '#ffffff', 120, 1, 11.6, 12.2)
  if (pop0 > 0) {
    push(CX + bump, GY, pop0)
    st.look = t > 11.7 ? 0.9 : 0.4
    st.dogJoy = lt > 3 && lt < 6 ? 1 : 0
    CARS[0](0, 0, st)
    pop()
  }
  // dizzy stars after the bump
  if (t > 11.7 && t < 14) {
    for (let k = 0; k < 3; k++) {
      const a = t * 5 + (k * Math.PI * 2) / 3
      star4(CX - 5 + Math.cos(a) * 34, GY - 240 + Math.sin(a) * 10, 9, '#f6c26b', t * 3)
    }
  }
  tiles(W, scroll, 1.3, 210, (x, i) => {
    if (i % 2) return
    const sw = Math.sin(t * 2 + i) * 4
    line([[x, GY + 170], [x - 6 + sw, GY + 130]], { lw: 4 })
    line([[x, GY + 170], [x + 8 + sw, GY + 126]], { lw: 4 })
  })
}

/* ------------------------------------------------------------ era 1 : 1886 */
function era1(W: number, t: number, _lt: number, scroll: number, CX: number, st: CarState) {
  sky(W, '#a9d8f0', '#fdf3df')
  sun(W * 0.82, 170, 54, '#ffd36b', t)
  tiles(W, scroll, 0.06, 600, (x, i) => {
    puff(x + 140, 130 + (i % 2) * 50, 40, '#ffffff', 0.95)
    puff(x + 190, 122 + (i % 2) * 50, 30, '#ffffff', 0.95)
  }, -t * 8)
  hills(W, scroll, 0.12, 520, 50, '#9fcf9a', 2)
  hills(W, scroll, 0.3, 610, 36, '#82c27f', 4)
  tiles(W, scroll, 0.3, 380, (x, i) => {
    if (i % 3 === 0) {
      rect(x + 60, 520, 90, 70, { fill: '#fff4e0', lw: 4 })
      wob([[x + 50, 522], [x + 105, 476], [x + 160, 522]], { closed: true, fill: '#d97a5a', lw: 4 })
      line([[x + 130, 500], [x + 130, 470]], { lw: 8 })
    } else tree(x + 80, 600, 0.7, '#6fb86a', t)
  })
  ground(W, '#a4d68a')
  wob([[-60, GY + 34], [W + 60, GY + 30], [W + 60, GY + 78], [-60, GY + 80]], { closed: true, fill: '#e6cf9c', lw: 3 })
  // poppies
  tiles(W, scroll, 1, 90, (x, i) => {
    const y = GY + 100 + h1(i) * 60
    line([[x, y + 20], [x + 2, y]], { lw: 3 })
    dot(x + 2, y - 4, 8, i % 3 ? '#ff6f61' : '#ffd36b')
    dot(x + 2, y - 4, 3, INK)
  })
  // horse that startles
  const horseX = CX + 520 + (scrollAt(B[1] + 5.5) - scroll)
  if (horseX > -200 && horseX < W + 300) {
    const near = clamp(1 - Math.abs(horseX - CX - 80) / 260)
    const jump = Math.abs(Math.sin(t * 8)) * 26 * near
    push(horseX, GY - jump)
    // body
    ell(0, -100, 70, 38, { fill: '#c98d5a', lw: 4.5 })
    line([[-46, -72], [-50, 0]], { lw: 8 })
    line([[-26, -72], [-22, 0]], { lw: 8 })
    line([[30, -72], [26, 0]], { lw: 8 })
    line([[50, -72], [54, 0]], { lw: 8 })
    // neck/head (turns towards the car)
    wob([[44, -120], [70, -180], [96, -186], [104, -166], [80, -152], [66, -104]], { closed: true, fill: '#c98d5a', lw: 4.5 })
    dot(86, -172, 4 + near * 3, INK)
    if (near > 0.3) {
      label('!', 96, -226, 56, '#ff6f61', near)
    }
    line([[-66, -110], [-96, -80 + Math.sin(t * 6) * 8]], { lw: 8, stroke: '#6b4a3a' })
    pop()
  }
  exhaust(t, CX - 140, GY - 90, 0.25, 1.6, 8, 24, '#e6e3ee', 50, 0.9)
  st.look = 0.7
  st.dogJoy = 0.6
  CARS[1](CX, GY, st)
  // flying ribbon of the passenger + butterflies
  for (let k = 0; k < 3; k++) bird(W * 0.3 + k * 60 + Math.sin(t + k) * 30, 220 + k * 18, t + k, 1)
}

/* ------------------------------------------------------------ era 2 : 1908 woodcut + assembly line */
function era2(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  sky(W, '#e8d6b4', '#f6ead2')
  sun(W * 0.8, 180, 50, '#ffcf7a', t, false)
  // factory skyline
  tiles(W, scroll, 0.2, 420, (x, i) => {
    const h = 200 + h1(i) * 80
    wob([[x, 640], [x, 640 - h], [x + 70, 640 - h + 40], [x + 70, 640 - h], [x + 140, 640 - h + 40], [x + 140, 640 - h], [x + 260, 640 - h], [x + 260, 640]], { closed: true, fill: '#c7a884', lw: 4 })
    rect(x + 180, 640 - h - 120, 34, 120, { fill: '#a3826a', lw: 4 })
    for (let k = 0; k < 5; k++) {
      const u = (t * 0.25 + k / 5 + i * 0.3) % 1
      puff(x + 197 + u * 60, 640 - h - 130 - u * 200, 18 + u * 30, '#efe6da', (1 - u) * 0.9)
    }
    for (let k = 0; k < 3; k++) rect(x + 20 + k * 70, 640 - h + 70, 34, 40, { fill: '#ffe6a3', lw: 3 })
  })
  // big rotating gears
  tiles(W, scroll, 0.45, 640, (x, i) => {
    const r = 70 + (i % 2) * 30
    const c = getCtx()
    c.save()
    c.translate(x + 200, 560)
    c.rotate((i % 2 ? -1 : 1) * t * 0.6)
    const pts: P[] = []
    for (let k = 0; k < 24; k++) {
      const a = (k / 24) * Math.PI * 2
      const rr = k % 2 ? r : r + 16
      pts.push([Math.cos(a) * rr, Math.sin(a) * rr])
    }
    wob(pts, { closed: true, fill: '#b9956c', lw: 4, amp: 0.6 })
    circ(0, 0, r * 0.35, { fill: '#e8d6b4', lw: 4 })
    c.restore()
  })
  ground(W, '#a88d6a')
  // conveyor rollers
  rect(-60, GY + 2, W + 120, 30, { fill: '#6e5a48', lw: 4 })
  tiles(W, scroll, 1, 60, (x) => {
    const c = getCtx()
    c.save()
    c.translate(x, GY + 17)
    c.rotate(scroll / 12)
    circ(0, 0, 11, { fill: '#c9b08a', lw: 3 })
    line([[-9, 0], [9, 0]], { lw: 2.5 })
    c.restore()
  })
  // the line of identical cars multiplying behind us (1913 moving line)
  const n = Math.floor(clamp((lt - 2.2) / 0.9, 0, 6))
  for (let k = 6; k >= 1; k--) {
    const p = backOut(seg(lt, 2.2 + (k - 1) * 0.9, 2.8 + (k - 1) * 0.9))
    if (p <= 0) continue
    push(CX - k * 360, GY, 0.95 * p)
    modelT(0, 0, { ...st, t: t + k * 0.3 }, false)
    pop()
    // little worker with wrench
    if (k <= n) {
      const wx = CX - k * 360 + 180
      push(wx, GY + 4, 0.7)
      wob([[-14, 0], [-12, -40], [12, -40], [14, 0]], { closed: true, fill: '#6b7fa6', lw: 4 })
      circ(0, -58, 17, { fill: '#ffd6b0', lw: 4 })
      wob([[-18, -64], [0, -80], [18, -64]], { closed: true, fill: '#6e6152', lw: 3 })
      const a = Math.sin(t * 8 + k) * 0.6
      line([[10, -30], [30, -50 + a * 20]], { lw: 6 })
      pop()
    }
  }
  exhaust(t, CX - 160, GY - 60, 0.22, 1.8, 10, 30, '#efe6da', 60, 0.9)
  st.look = lt > 3 && lt < 7 ? -1 : 0.6
  st.dogJoy = lt > 3 && lt < 7 ? 1 : 0.3
  CARS[2](CX, GY, st)
  // ah-oo-ga horn rings
  const hk = win(lt, 8.2, 8.4, 9.2, 9.6)
  if (hk > 0) for (let k = 0; k < 3; k++) line([[CX + 190 + k * 18, GY - 150 - k * 6], [CX + 200 + k * 18, GY - 120], [CX + 190 + k * 18, GY - 90 + k * 6]], { lw: 5, alpha: hk })
}

/* ------------------------------------------------------------ era 3 : 1950s pop */
function era3(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  sky(W, '#5ec8f2', '#fff0c9')
  sun(W * 0.8, 170, 70, '#ffd84a', t)
  // sea
  wob([[-60, 560], [W + 60, 556], [W + 60, 660], [-60, 664]], { closed: true, fill: '#3fb6e0', lw: 4 })
  tiles(W, scroll, 0.15, 120, (x, i) => {
    const y = 590 + (i % 3) * 22
    line([[x, y], [x + 20, y - 8 + Math.sin(t * 2 + i) * 3], [x + 40, y]], { lw: 4, stroke: '#ffffff' })
  })
  // sailboat
  const bx = ((W * 0.65 - scroll * 0.15 + 3000) % (W + 400)) - 200
  wob([[bx - 40, 590], [bx + 40, 590], [bx + 28, 606], [bx - 28, 606]], { closed: true, fill: '#ff6f61', lw: 3.5 })
  wob([[bx, 588], [bx, 520], [bx + 34, 584]], { closed: true, fill: '#ffffff', lw: 3.5 })
  // sand
  hills(W, scroll, 0.4, 650, 12, '#ffe0a3', 5)
  tiles(W, scroll, 0.6, 420, (x, i) => {
    // palm
    const sw = Math.sin(t * 1.5 + i) * 6
    line([[x + 80, 690], [x + 90 + sw * 0.4, 560], [x + 100 + sw, 460]], { lw: 12 })
    line([[x + 80, 690], [x + 90 + sw * 0.4, 560], [x + 100 + sw, 460]], { lw: 6, stroke: '#c98d5a' })
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI + (k / 4) * Math.PI + sw * 0.01
      wob([[x + 100 + sw, 460], [x + 100 + sw + Math.cos(a) * 60, 450 + Math.sin(a) * 30 - 10], [x + 100 + sw + Math.cos(a) * 110, 470 + Math.sin(a) * 30 + 20]], { closed: true, fill: '#3ec07a', lw: 3.5 })
    }
    if (i % 2 === 0) {
      // diner sign with a burger icon
      line([[x + 260, 690], [x + 260, 560]], { lw: 8 })
      rrect(x + 210, 470, 100, 90, 20, { fill: '#ff6fa6', lw: 4 })
      ell(x + 260, 505, 30, 12, { fill: '#f2b04a', lw: 3 })
      rect(x + 232, 514, 56, 8, { fill: '#6e3b2a', lw: 2.5 })
      ell(x + 260, 530, 30, 8, { fill: '#f2b04a', lw: 3 })
    }
  })
  ground(W, '#5a5866')
  // road dashes
  tiles(W, scroll, 1, 160, (x) => rect(x, GY + 60, 80, 12, { fill: '#ffe35e', lw: 2.5 }))
  // music notes from the radio
  for (let k = 0; k < 5; k++) {
    const u = (t * 0.45 + k / 5) % 1
    const x = CX - 20 - u * 260 + Math.sin(u * 8 + k) * 16
    const y = GY - 200 - u * 200
    const c = getCtx()
    c.save()
    c.globalAlpha = (1 - u) * Math.min(1, u * 6)
    line([[x + 9, y], [x + 9, y - 30], [x + 22, y - 24]], { lw: 4 })
    ell(x, y, 10, 7, { fill: ['#ff6fa6', '#ffd84a', '#3fb6e0'][k % 3], lw: 3 })
    c.restore()
  }
  // seagulls
  for (let k = 0; k < 3; k++) bird(W * 0.25 + k * 80 + Math.sin(t * 0.7 + k) * 40, 230 + k * 22, t + k, 1.2)
  st.look = 0.8
  st.dogJoy = 1
  st.arms = win(lt, 6, 6.5, 8.5, 9) * 0.8
  CARS[3](CX, GY, st)
}

/* ------------------------------------------------------------ era 4 : 1970s crayon, more cars, smog */
function era4(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  const smog = seg(lt, 4, 10)
  sky(W, mixHex('#ff9a6b', '#9a8f8a', smog), mixHex('#ffd9a0', '#c9c0b0', smog))
  sun(W * 0.78, 300 + smog * 80, 80, mixHex('#ff6b4a', '#d9a08a', smog), t, smog < 0.5)
  // skyline rising
  tiles(W, scroll, 0.25, 160, (x, i) => {
    const h = (120 + h1(i) * 220) * easeOut(seg(lt, -1 + h1(i * 3) * 4, 1 + h1(i * 3) * 4))
    if (h < 2) return
    rect(x, 650 - h, 120, h, { fill: ['#8a6fb0', '#b0708a', '#6f8ab0'][i % 3], lw: 4 })
    for (let k = 0; k < Math.floor(h / 40); k++) rect(x + 20, 640 - h + 16 + k * 40, 26, 18, { fill: '#ffe08a', lw: 2.5 })
  })
  ground(W, '#57535f')
  // two lanes
  line([[-60, GY + 50], [W + 60, GY + 50]], { lw: 5, stroke: '#ffd25e' })
  // other lane cars (behind) – more and more
  const nCars = Math.floor(2 + lt * 0.9)
  for (let k = 0; k < nCars; k++) {
    const xk = ((k * 290 - scroll * 0.35 + t * 40 + 4000) % (W + 400)) - 200
    push(xk, GY - 20, 0.6)
    trafficCar(0, 0, ['#ff8f6b', '#7fd6c2', '#f2c14e', '#b08af0', '#ff6b8a'][k % 5], t, scroll, k % 2, 1 - smog)
    pop()
    if (smog > 0.2) exhaust(t, xk - 70, GY - 30, 0.4, 1.5, 6, 18, '#8d8a96', 30, smog * 0.8)
  }
  // smog clouds
  for (let k = 0; k < 9; k++) {
    const x = ((k * 230 - t * 20 + 3000) % (W + 400)) - 200
    puff(x, 200 + (k % 3) * 70, 60 + (k % 2) * 30, '#8d8a96', smog * 0.75, 3)
  }
  exhaust(t, CX - 170, GY - 50, 0.2, 1.8, 10, 34, smog > 0.4 ? '#8d8a96' : '#e9e4ee', 60, 0.9)
  // birds that start coughing
  for (let k = 0; k < 2; k++) {
    const x = W * 0.3 + k * 90 + Math.sin(t + k) * 20
    bird(x, 260 + k * 30 + smog * 40 * Math.sin(t * 6 + k), t, 1)
  }
  st.look = smog > 0.5 ? 0.2 : 0.7
  st.dogJoy = 1 - smog
  st.sleepy = 0
  CARS[4](CX, GY, st)
}

/* ------------------------------------------------------------ era 5 : 1997 pixel night jam -> leaf */
function era5(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  const tLeaf = 69.6 - B[5]
  const free = seg(lt, tLeaf + 1.2, tLeaf + 2.6)
  sky(W, '#140b33', '#5a2a7a')
  stars(W, t, 50, 0.5 + 0.5 * free)
  // moon
  circ(W * 0.8, 160, 46, { fill: '#fff2c4', lw: 4 })
  // skyline
  tiles(W, scroll, 0.2, 140, (x, i) => {
    const h = 180 + h1(i) * 260
    rect(x, 660 - h, 110, h, { fill: '#2c1f5e', lw: 4 })
    for (let r = 0; r < Math.floor(h / 36); r++)
      for (let q = 0; q < 3; q++) {
        const on = h1(i * 11 + r * 3 + q) > 0.45
        if (on) rect(x + 12 + q * 32, 676 - h + r * 36, 20, 16, { fill: h1(i + r) > 0.5 ? '#ffcf5a' : '#5ae0ff', lw: 0, stroke: null })
      }
    if (i % 4 === 1) {
      // neon sign: heart
      heart(x + 55, 660 - h - 40, 1.6, '#ff4fd8')
    }
  })
  ground(W, '#241a40')
  tiles(W, scroll, 1, 160, (x) => rect(x, GY + 60, 80, 10, { fill: '#5ae0ff', lw: 0, stroke: null }))
  // rain
  const c = getCtx()
  c.save()
  c.strokeStyle = `rgba(150,220,255,${0.55 * (1 - free * 0.8)})`
  c.lineWidth = 2.5
  c.beginPath()
  for (let k = 0; k < 90; k++) {
    const x = ((h1(k) * W + t * 120) % W)
    const y = ((h1(k + 50) * 900 + t * 900) % 900)
    c.moveTo(x, y)
    c.lineTo(x - 8, y + 26)
  }
  c.stroke()
  c.restore()
  // jam cars ahead & behind (move with us, then drive away)
  const away = Math.pow(free, 1.6) * 900
  const jamCols = ['#ff5a6e', '#ffcf5a', '#5ae0ff', '#b08af0']
  const jam: number[] = [-760, -400, 420, 780, 1140]
  jam.forEach((dx, k) => {
    const x = CX + dx + (dx > 0 ? away : -away * 0.2)
    push(x, GY, 0.95)
    trafficCar(0, 0, free > 0.5 ? '#5fd38a' : jamCols[k % 4], t, scroll, k % 2, free)
    pop()
    // honk bubbles
    const hon = (1 - free) * win(lt, 1 + k * 0.6, 1.2 + k * 0.6, 4.4, 5)
    if (hon > 0 && Math.sin(t * 5 + k * 2) > 0) {
      rrect(x - 10, GY - 210, 50, 44, 14, { fill: '#fff6dc', lw: 3.5, alpha: hon })
      label('!', x + 15, GY - 188, 34, '#ff4fd8', hon)
    }
  })
  // exhaust while jammed
  exhaust(t, CX - 170, GY - 40, 0.3, 2, 10, 30, '#6b5a8a', 50, 0.9, -99, 69.8)
  // leaf drifting down
  const lp = seg(lt, tLeaf - 3.2, tLeaf)
  if (lp > 0 && lp < 1) {
    const x = CX - 40 + Math.sin(lp * 10) * 70 * (1 - lp)
    const y = lerp(-60, GY - 90, easeInOut(lp))
    push(x, y, 1.5, Math.sin(lp * 9) * 0.8)
    wob([[-24, 0], [-6, -18], [22, -16], [24, 0], [6, 14]], { closed: true, fill: '#2fbf71', lw: 3.5 })
    pop()
    c.save()
    const g = c.createRadialGradient(x, y, 2, x, y, 80)
    g.addColorStop(0, 'rgba(120,255,170,0.6)')
    g.addColorStop(1, 'rgba(120,255,170,0)')
    c.fillStyle = g
    c.fillRect(x - 80, y - 80, 160, 160)
    c.restore()
  }
  // green ripple when it lands
  const rp = seg(lt, tLeaf, tLeaf + 1.4)
  if (rp > 0 && rp < 1) circ(CX, GY - 90, 60 + rp * 600, { fill: null, lw: 8 * (1 - rp), stroke: '#5fffa0' })
  st.leaf = seg(lt, tLeaf, tLeaf + 0.5)
  st.sleepy = lt > 2.5 && lt < tLeaf ? 1 : 0
  st.look = lt > tLeaf - 3 && lt < tLeaf ? -0.2 : 0.6
  st.arms = win(lt, tLeaf + 0.6, tLeaf + 1, tLeaf + 3, tLeaf + 3.5)
  st.dogJoy = st.arms
  CARS[5](CX, GY, st)
  if (st.sleepy > 0.5) label('z', CX + 40 + Math.sin(t * 2) * 6, GY - 230 - ((t * 20) % 30), 34, '#5ae0ff', 0.9)
}

/* ------------------------------------------------------------ era 6 : 2008+ glass & light, then lift off */
function era6(W: number, t: number, lt: number, scroll: number, CX: number, st: CarState) {
  const lift = easeInOut(seg(lt, 9, 15.5))
  sky(W, mixHex('#9fe6ff', '#0b1446', lift), mixHex('#ffe7f2', '#3a2f7a', lift))
  stars(W, t, 80, lift)
  sun(W * 0.8, 180 + lift * 500, 54, '#fff1a8', t)
  const drop = lift * 700
  const c = getCtx()
  c.save()
  c.translate(0, drop)
  hills(W, scroll, 0.12, 560, 40, '#b8ecd8', 3)
  // wind turbines
  tiles(W, scroll, 0.25, 300, (x, i) => {
    const h = 240 + (i % 3) * 30
    line([[x + 100, 640], [x + 100, 640 - h]], { lw: 7 })
    line([[x + 100, 640], [x + 100, 640 - h]], { lw: 3, stroke: '#ffffff' })
    c.save()
    c.translate(x + 100, 640 - h)
    c.rotate(t * 1.2 + i)
    for (let k = 0; k < 3; k++) {
      c.rotate((Math.PI * 2) / 3)
      wob([[0, -4], [80, -2], [80, 4], [0, 6]], { closed: true, fill: '#ffffff', lw: 3 })
    }
    c.restore()
    circ(x + 100, 640 - h, 7, { fill: '#ffffff', lw: 3 })
  })
  // solar panels + trees
  tiles(W, scroll, 0.55, 360, (x, i) => {
    if (i % 2) tree(x + 100, 690, 0.8, '#7fdca4', t)
    else {
      for (let k = 0; k < 2; k++) {
        wob([[x + 40 + k * 100, 680], [x + 120 + k * 100, 650], [x + 130 + k * 100, 664], [x + 50 + k * 100, 694]], { closed: true, fill: '#5a8ae0', lw: 3.5 })
        line([[x + 85 + k * 100, 680], [x + 85 + k * 100, 700]], { lw: 4 })
      }
    }
  })
  ground(W, '#c9f0dd')
  // glowing road
  wob([[-60, GY + 36], [W + 60, GY + 34], [W + 60, GY + 76], [-60, GY + 78]], { closed: true, fill: '#e9f6ff', lw: 3 })
  tiles(W, scroll, 1, 120, (x) => line([[x, GY + 56], [x + 50, GY + 56]], { lw: 5, stroke: '#7fd8ff' }))
  c.restore()

  // sparkle trail instead of smoke
  for (let k = 0; k < 14; k++) {
    const u = (t * 0.9 + k / 14) % 1
    star4(CX - 180 - u * 360, GY - 60 - Math.sin(u * 6 + k) * 20 - lift * u * 80, 9 * (1 - u), k % 2 ? '#8fe0ff' : '#ffd0f0', t * 2, 1 - u)
  }
  // battery charging icon early on
  const bp = win(lt, 1.2, 1.6, 4.2, 4.8)
  if (bp > 0) {
    push(CX + 10, GY - 270, bp)
    rrect(-40, -22, 80, 44, 8, { fill: '#ffffff', lw: 4 })
    rect(40, -8, 8, 16, { fill: '#2e2438', lw: 0, stroke: null })
    rrect(-34, -16, 68 * seg(lt, 1.6, 3.8), 32, 5, { fill: '#5fd38a', lw: 0, stroke: null })
    wob([[4, -18], [-10, 2], [2, 2], [-4, 18], [12, -4], [0, -4]], { closed: true, fill: '#ffe35e', lw: 2.5 })
    pop()
  }
  // car rises with the road falling away
  st.hands = 1 - seg(lt, 5.5, 6.5)
  st.arms = win(lt, 6.4, 7, 9.5, 10.2)
  st.look = lt > 10 ? -0.6 : 0.6
  st.dogJoy = win(lt, 6.4, 7, 12, 13)
  st.glow = 0.4 + 0.6 * lift
  push(CX, GY - lift * 140 + Math.sin(t * 2) * 4 * lift, 1)
  CARS[6](0, 0, st)
  pop()
  // hearts drifting from the cabin
  if (st.dogJoy > 0.1) for (let k = 0; k < 3; k++) {
    const u = (t * 0.6 + k / 3) % 1
    heart(CX - 40 + Math.sin(u * 6 + k) * 20, GY - 220 - u * 160, 0.8, '#ff8fc8', st.dogJoy * (1 - u))
  }
}

/* ------------------------------------------------------------ era 7 : night charcoal reunion */
function era7(W: number, t: number, _lt: number, scroll: number, CX: number, st: CarState) {
  sky(W, '#141a3a', '#3c3a6e')
  stars(W, t, 110, 1)
  // moon
  circ(W * 0.78, 170, 56, { fill: '#fff4d6', lw: 4 })
  circ(W * 0.78 + 26, 158, 50, { fill: '#1f2550', lw: 0, stroke: null })
  hills(W, scroll, 0.15, 600, 44, '#2a2d5a', 6)
  ground(W, '#3a4072')
  wob([[-60, GY + 30], [W + 60, GY + 26], [W + 60, GY + 70], [-60, GY + 74]], { closed: true, fill: '#4c4f86', lw: 3 })
  // grass silhouettes
  tiles(W, scroll, 1, 70, (x, i) => {
    const sw = Math.sin(t * 2 + i) * 4
    line([[x, GY + 8], [x - 4 + sw, GY - 22]], { lw: 3.5 })
  })

  // the very first car is waiting (ghost sketch)
  const stopS = scrollAt(99.5)
  const gx = CX + 470 + (stopS - scroll)
  const meet = seg(t, 99.5, 100.5)
  if (gx < W + 400) {
    const gs: CarState = { ...st, scroll: stopS, look: -0.9, arms: win(t, 100.3, 100.8, 104, 104.6), dogJoy: win(t, 100, 100.5, 108, 109) }
    const c = getCtx()
    c.save()
    c.globalAlpha = 0.95
    // mirror horizontally so it faces our car
    c.translate(gx + 120, GY)
    c.scale(-0.9, 0.9)
    CARS[0](0, 0, gs)
    c.restore()
  }
  // hearts between them
  if (meet > 0) {
    for (let k = 0; k < 6; k++) {
      const u = ((t - 100) * 0.5 + k / 6) % 1
      if (t < 100 + k * 0.3) continue
      heart(CX + 250 + Math.sin(u * 7 + k) * 30, GY - 230 - u * 220, 0.9 + 0.3 * (k % 2), k % 2 ? '#ff8fc8' : '#ffd36b', (1 - u) * meet)
    }
  }
  // the family photo: every car, waiting in a row, revealed on pull back
  const rev = seg(t, 102, 106)
  for (let k = 1; k <= 6; k++) {
    const p = backOut(seg(t, 102 + (6 - k) * 0.35, 102.8 + (6 - k) * 0.35))
    if (p <= 0) continue
    const x = CX - 250 - (6 - k + 1) * 205
    push(x, GY - 46, 0.46 * p)
    const gs2: CarState = { ...st, t: t + k, scroll: stopS, look: 0.5, arms: win(t, 104 + k * 0.1, 104.5, 107, 108), dogJoy: 0.6 }
    CARS[k](0, 0, gs2)
    pop()
  }
  void rev
  st.look = 0.9
  st.arms = win(t, 100.3, 100.8, 104, 104.6)
  st.dogJoy = win(t, 100, 100.5, 108, 109)
  st.glow = 0.5
  CARS[7](CX, GY, st)
  // headlights blink
  const blink = Math.sin(t * 6) > 0 && t > 99.6 && t < 101 ? 1 : 0
  if (blink) circ(CX + 182, GY - 92, 14, { fill: '#fff4c2', lw: 0, stroke: null })
  // final heart & 1769 -> ∞
  const fin = seg(t, 105.5, 107)
  if (fin > 0) {
    heart(CX + 260, GY - 470, 3.2 * backOut(fin), '#ff8fc8', fin)
    label('1769 → ∞', CX + 260, GY - 330, 64, '#fff4d6', seg(t, 106.2, 107.4))
  }
}

/* ------------------------------------------------------------ colours */
function mixHex(a: string, b: string, t: number) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16))
  const pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16))
  return `rgb(${pa.map((v, i) => Math.round(v + (pb[i] - v) * t)).join(',')})`
}

export { speedAt, driver, dog, wheel, rrect, ell }
