export type P = [number, number]

export const clamp = (x: number, a = 0, b = 1) => (x < a ? a : x > b ? b : x)
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a))
export const smooth = (x: number) => x * x * (3 - 2 * x)
export const easeOut = (x: number) => 1 - Math.pow(1 - x, 3)
export const easeIn = (x: number) => x * x * x
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2)
export const backOut = (x: number) => {
  const c = 1.70158
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2)
}
export const elastic = (x: number) =>
  x <= 0 ? 0 : x >= 1 ? 1 : Math.pow(2, -10 * x) * Math.sin(((x * 10 - 0.75) * (2 * Math.PI)) / 3) + 1
export const win = (t: number, a: number, b: number, c: number, d: number) => seg(t, a, b) * (1 - seg(t, c, d))

export const rng = (seed: number) => {
  let s = seed | 0
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = Math.imul(s ^ (s >>> 15), 1 | s)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
export const h1 = (n: number) => rng(Math.floor(n * 7919) + 13)()

/* ------------------------------------------------------------------ */
/*  Doodle drawing on Canvas2D                                         */
/* ------------------------------------------------------------------ */
let ctx: CanvasRenderingContext2D
let boil = 0
export let INK = '#2e2438'
export const setCtx = (c: CanvasRenderingContext2D) => (ctx = c)
export const getCtx = () => ctx
export const setBoil = (b: number) => (boil = b)
export const setInk = (c: string) => (INK = c)

export interface DO {
  closed?: boolean
  fill?: string | CanvasGradient | null
  stroke?: string | null
  lw?: number
  amp?: number
  step?: number
  alpha?: number
  draw?: number
}

function jitter(pts: P[], closed: boolean, amp: number, step: number): P[] {
  const last = pts[pts.length - 1]
  const mid = pts[pts.length >> 1]
  const sig =
    Math.round(last[0] - pts[0][0]) * 31 + Math.round(last[1] - pts[0][1]) * 17 +
    Math.round(mid[0] - pts[0][0]) * 13 + Math.round(mid[1] - pts[0][1]) * 7 + pts.length * 131
  const r = rng(sig + boil * 977)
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
  if (!closed) out.push([pts[n - 1][0], pts[n - 1][1]])
  return out
}

function trace(p: P[], closed: boolean) {
  ctx.beginPath()
  const n = p.length
  if (n < 2) return
  if (closed) {
    const m0: P = [(p[n - 1][0] + p[0][0]) / 2, (p[n - 1][1] + p[0][1]) / 2]
    ctx.moveTo(m0[0], m0[1])
    for (let i = 0; i < n; i++) {
      const c = p[i]
      const nx = p[(i + 1) % n]
      ctx.quadraticCurveTo(c[0], c[1], (c[0] + nx[0]) / 2, (c[1] + nx[1]) / 2)
    }
    ctx.closePath()
  } else {
    ctx.moveTo(p[0][0], p[0][1])
    for (let i = 1; i < n - 1; i++) {
      const c = p[i]
      const nx = p[i + 1]
      ctx.quadraticCurveTo(c[0], c[1], (c[0] + nx[0]) / 2, (c[1] + nx[1]) / 2)
    }
    ctx.lineTo(p[n - 1][0], p[n - 1][1])
  }
}

/** core doodle primitive: wobbly polyline / polygon */
export function wob(pts: P[], o: DO = {}) {
  const closed = o.closed ?? false
  const lw = o.lw ?? 5
  const draw = o.draw ?? 1
  if (draw <= 0.001 || pts.length < 2) return
  const p = jitter(pts, closed, o.amp ?? 1.6, o.step ?? 34)
  ctx.save()
  if (o.alpha !== undefined) ctx.globalAlpha *= o.alpha
  trace(p, closed)
  if (o.fill && closed) {
    ctx.globalAlpha *= clamp((draw - 0.4) / 0.6)
    ctx.fillStyle = o.fill
    ctx.fill()
    ctx.globalAlpha /= Math.max(0.001, clamp((draw - 0.4) / 0.6))
  }
  if (o.stroke !== null && lw > 0) {
    ctx.strokeStyle = o.stroke ?? INK
    ctx.lineWidth = lw
    ctx.lineCap = 'round'
    ctx.lineJoin = 'round'
    if (draw < 1) {
      // approximate length
      let L = 0
      for (let i = 1; i < p.length; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1])
      if (closed) L += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1])
      ctx.setLineDash([L * draw, L * 2])
    }
    ctx.stroke()
  }
  ctx.restore()
}

export const ellPts = (cx: number, cy: number, rx: number, ry: number, n?: number, a0 = -Math.PI / 2): P[] => {
  const k = n ?? clamp(Math.round((rx + ry) / 7), 10, 30)
  const out: P[] = []
  for (let i = 0; i < k; i++) {
    const a = a0 + (i / k) * Math.PI * 2
    out.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry])
  }
  return out
}
export const ell = (cx: number, cy: number, rx: number, ry: number, o: DO = {}) =>
  wob(ellPts(cx, cy, rx, ry), { amp: Math.min(1.6, Math.min(rx, ry) * 0.1), ...o, closed: true })
export const circ = (cx: number, cy: number, r: number, o: DO = {}) => ell(cx, cy, r, r, o)
export const rect = (x: number, y: number, w: number, h: number, o: DO = {}) =>
  wob([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], { ...o, closed: true })
export const rrect = (x: number, y: number, w: number, h: number, r: number, o: DO = {}) => {
  const pts: P[] = []
  const c = (cx: number, cy: number, a0: number) => {
    for (let i = 0; i <= 3; i++) {
      const a = a0 + (i / 3) * (Math.PI / 2)
      pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r])
    }
  }
  c(x + w - r, y + r, -Math.PI / 2)
  c(x + w - r, y + h - r, 0)
  c(x + r, y + h - r, Math.PI / 2)
  c(x + r, y + r, Math.PI)
  wob(pts, { ...o, closed: true })
}
export const line = (pts: P[], o: DO = {}) => wob(pts, { ...o, closed: false })

/** plain (non wobbly) helpers for tiny/fast details */
export function dot(x: number, y: number, r: number, fill: string, alpha = 1) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}
export function star4(x: number, y: number, r: number, fill: string, rot = 0, alpha = 1) {
  if (r <= 0.2) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(0, -r)
  ctx.quadraticCurveTo(r * 0.12, -r * 0.12, r, 0)
  ctx.quadraticCurveTo(r * 0.12, r * 0.12, 0, r)
  ctx.quadraticCurveTo(-r * 0.12, r * 0.12, -r, 0)
  ctx.quadraticCurveTo(-r * 0.12, -r * 0.12, 0, -r)
  ctx.fill()
  ctx.restore()
}
export function heart(x: number, y: number, s: number, fill: string, alpha = 1) {
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.scale(s, s)
  ctx.beginPath()
  ctx.moveTo(0, 16)
  ctx.bezierCurveTo(-22, 2, -14, -16, 0, -6)
  ctx.bezierCurveTo(14, -16, 22, 2, 0, 16)
  ctx.fillStyle = fill
  ctx.fill()
  ctx.lineWidth = 3
  ctx.strokeStyle = INK
  ctx.stroke()
  ctx.restore()
}

export const FONT =
  '"Segoe Print","Bradley Hand","Chalkboard SE","Comic Sans MS","Marker Felt","PingFang SC","Microsoft YaHei",sans-serif'

export function label(str: string, x: number, y: number, size: number, color: string, alpha = 1, rot = 0) {
  if (alpha <= 0.01) return
  ctx.save()
  ctx.globalAlpha *= alpha
  ctx.translate(x, y)
  ctx.rotate(rot)
  ctx.font = `700 ${size}px ${FONT}`
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  ctx.lineWidth = size * 0.16
  ctx.strokeStyle = 'rgba(255,250,240,0.9)'
  ctx.strokeText(str, 0, 0)
  ctx.fillStyle = color
  ctx.fillText(str, 0, 0)
  ctx.restore()
}

export function push(x: number, y: number, s = 1, r = 0) {
  ctx.save()
  ctx.translate(x, y)
  if (r) ctx.rotate(r)
  if (s !== 1) ctx.scale(s, s)
}
export function pop() {
  ctx.restore()
}

/** puffy cloud / smoke */
export function puff(x: number, y: number, r: number, fill: string, alpha = 1, lw = 3) {
  if (alpha <= 0.01 || r <= 0.5) return
  ctx.save()
  ctx.globalAlpha *= alpha
  const pts: P[] = []
  const k = 9
  for (let i = 0; i < k; i++) {
    const a = (i / k) * Math.PI * 2
    const rr = r * (0.85 + 0.25 * ((i * 37) % 7) / 7)
    pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * 0.8])
  }
  wob(pts, { closed: true, fill, lw, amp: r * 0.06, step: r * 0.5 })
  ctx.restore()
}
