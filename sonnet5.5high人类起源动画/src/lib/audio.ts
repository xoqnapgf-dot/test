import { A, GROW_T, T_HATCH1, T_HATCH2, pickT1 } from './timeline'
import { rng } from './core'

type Kind = 'bell' | 'pad' | 'thump' | 'sweep' | 'tick' | 'noise' | 'pluck'
interface Ev {
  t: number
  k: Kind
  f: number
  d: number
  v: number
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const BAR = 3.2
const CH = [
  [60, 64, 67],
  [57, 60, 64],
  [53, 57, 60],
  [55, 59, 62],
]
const MEL: [number, number][][] = [
  [[0, 76], [1.5, 72], [2.5, 74]],
  [[0, 72], [1, 69], [2, 72], [3, 76]],
  [[0, 77], [1.5, 72], [2.5, 69]],
  [[0, 74], [1, 71], [2, 67], [3, 74]],
]
const PENT = [60, 62, 64, 67, 69, 72, 74, 76, 79, 81, 84]
const T_END = 104

function level(t: number): number {
  if (t < 7) return 0
  if (t < A[9]) return 1
  if (t < T_HATCH1 - 0.3) return 0.5
  if (t < A[10]) return 1.5
  if (t < A[11]) return 1.2
  if (t < T_HATCH2 - 0.3) return 0.5
  if (t < T_END - 1) return 2
  return 0
}

function build(): Ev[] {
  const ev: Ev[] = []
  const add = (t: number, k: Kind, f: number, d: number, v: number) => ev.push({ t, k, f, d, v })
  const r = rng(7)

  for (let b = 0; b * BAR < T_END; b++) {
    const tb = b * BAR
    const ch = CH[b % 4]
    const lv = level(tb + 0.01)
    // pad
    const padV = tb < 7 ? 0.5 : lv >= 2 ? 1.2 : 1
    if (tb >= 0.5) ch.forEach((m) => add(tb, 'pad', mtof(m), BAR + 0.9, 0.016 * padV))
    // bass
    if (tb >= 7 && lv > 0) add(tb, 'bell', mtof(ch[0] - 12), 2.6, 0.17)
    // melody
    const mel = MEL[b % 4]
    if (tb < 7) {
      if (b >= 1) add(tb + mel[0][0] * 0.8, 'bell', mtof(mel[0][1]), 2.4, 0.07)
    } else if (lv >= 1) {
      mel.forEach(([beat, m]) => {
        const tt = tb + beat * 0.8
        if (level(tt) >= 1) add(tt, 'bell', mtof(m), 2.2, 0.1)
      })
    } else if (lv > 0) {
      add(tb, 'bell', mtof(mel[0][1] - 12), 2.6, 0.06)
    }
    // arpeggio
    const step = lv >= 1.5 ? 0.4 : lv >= 1 ? 0.8 : lv > 0 ? 1.6 : 0
    if (step > 0) {
      const pat = [0, 1, 2, 1, 2, 1, 0, 1]
      for (let i = 0, tt = tb; tt < tb + BAR - 1e-6; i++, tt += step) {
        if (level(tt) === 0) continue
        const m = ch[pat[i % pat.length] % 3] + 12
        add(tt, 'bell', mtof(m), 1.4, lv >= 1.5 ? 0.06 : 0.05)
      }
    }
  }

  /* birth of the spark & flower */
  for (let i = 0; i < 7; i++) add(2.7 + i * 0.07, 'tick', mtof(PENT[3 + (i % 5)] + 12), 0.25, 0.05)
  add(2.0, 'thump', 90, 0.5, 0.25)
  add(3.7, 'bell', mtof(84), 2.4, 0.14)
  add(3.8, 'bell', mtof(91), 2.4, 0.1)

  /* station chimes + pickups */
  for (let i = 1; i <= 8; i++) {
    add(A[i], 'bell', mtof(PENT[(i + 2) % PENT.length] + 12), 1.8, 0.1)
    const p = pickT1(i - 1)
    add(p - 0.5, 'sweep', mtof(76), 0.5, 0.05)
    add(p, 'bell', mtof(PENT[2 + (i % 5)] + 24), 1.6, 0.11)
    add(p + 0.1, 'bell', mtof(PENT[4 + (i % 5)] + 12), 1.6, 0.08)
  }
  // rocket
  add(A[7], 'tick', 1000, 0.1, 0.12)
  add(A[7] + 0.5, 'tick', 1000, 0.1, 0.12)
  add(A[7] + 1.0, 'tick', 1000, 0.1, 0.12)
  add(A[7] + 1.4, 'noise', 500, 2.6, 0.2)
  // train chug + whistle
  for (let i = 0; i < 10; i++) add(A[5] - 1 + i * 0.28, 'thump', 140, 0.12, 0.07 * (1 - i / 11))
  add(A[5] + 1.5, 'bell', mtof(72), 0.8, 0.05)
  // lamp
  add(A[6] + 0.5, 'tick', 2200, 0.08, 0.06)
  // fire
  for (let i = 0; i < 6; i++) add(A[1] + 0.3 + i * 0.33, 'tick', 3000 + i * 90, 0.04, 0.025)

  /* the egg */
  const e0 = A[9]
  add(e0 + 1.0, 'sweep', 330, 2.4, 0.06)
  add(e0 + 3.4, 'sweep', 220, 2.8, 0.07)
  for (let tt = e0 + 6.2; tt < T_HATCH1 - 0.3; tt += 0.95) {
    const g = 0.18 + 0.2 * ((tt - e0 - 6.2) / 5)
    add(tt, 'thump', 62, 0.35, g)
    add(tt + 0.2, 'thump', 56, 0.3, g * 0.7)
  }
  for (let i = 0; i < 7; i++) add(e0 + 9.3 + i * 0.32, 'tick', 1800 + r() * 800, 0.06, 0.08)
  hatch(add, T_HATCH1, r, 0)
  // baby waves hello
  add(T_HATCH1 + 1.6, 'bell', mtof(79), 1.4, 0.1)
  add(T_HATCH1 + 1.9, 'bell', mtof(84), 1.8, 0.1)

  /* growth */
  GROW_T.forEach((g, k) => {
    add(g - 0.12, 'pluck', 260 - k * 15, 0.25, 0.22)
    add(g, 'sweep', mtof(60 + k * 2), 0.9, 0.06)
    ;[0, 1, 2].forEach((j) => add(g + 0.05 + j * 0.09, 'bell', mtof(PENT[4 + k + j] + 12), 1.8, 0.1))
  })

  /* final egg */
  const f0 = A[11]
  add(A[10] + 12.8, 'sweep', 440, 1.8, 0.05)
  for (let tt = f0 + 1.0; tt < T_HATCH2 - 0.3; tt += 0.85) {
    const g = 0.2 + 0.2 * ((tt - f0 - 1) / 3)
    add(tt, 'thump', 62, 0.35, g)
    add(tt + 0.18, 'thump', 56, 0.3, g * 0.7)
  }
  for (let i = 0; i < 6; i++) add(f0 + 1.9 + i * 0.35, 'tick', 2000 + r() * 900, 0.06, 0.08)
  hatch(add, T_HATCH2, r, 1)
  // greetings
  for (let i = 0; i < 10; i++) {
    const tt = f0 + 7 + i * 1.15
    add(tt, 'bell', mtof(PENT[(i * 2) % 7 + 3] + 12), 1.6, 0.11)
    add(tt + 0.2, 'bell', mtof(PENT[(i * 2) % 7 + 5]), 1.4, 0.06)
  }
  const h = f0 + 18.5
  ;[72, 76, 79, 84, 88].forEach((m, i) => add(h + i * 0.16, 'bell', mtof(m), 3.2, 0.12))
  ;[48, 55, 60, 64].forEach((m) => add(h, 'pad', mtof(m), 5.2, 0.028))
  add(h, 'bell', mtof(48), 4, 0.2)

  return ev.sort((a, b) => a.t - b.t)
}

function hatch(add: (t: number, k: Kind, f: number, d: number, v: number) => void, T: number, r: () => number, big: number) {
  add(T - 0.5, 'sweep', 300, 0.55, 0.08)
  add(T, 'thump', 80, 0.5, 0.5)
  add(T, 'noise', 3000, 0.5, 0.12)
  ;(big ? [67, 72, 76, 79, 84] : [72, 76, 79, 84]).forEach((m, i) => add(T + i * 0.04, 'bell', mtof(m), 3, 0.16))
  for (let i = 0; i < (big ? 14 : 10); i++) add(T + 0.15 + i * 0.075, 'bell', mtof(PENT[(i + (r() > 0.5 ? 1 : 0)) % PENT.length] + 12), 1.4, 0.07)
}

const EVENTS = build()

class Music {
  ctx: AudioContext | null = null
  master: GainNode | null = null
  reverb: ConvolverNode | null = null
  dry: GainNode | null = null
  wet: GainNode | null = null
  noiseBuf: AudioBuffer | null = null
  enabled = false
  cursor = 0
  last = 0

  private init() {
    if (this.ctx) return
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    this.ctx = ctx
    const comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    this.master = ctx.createGain()
    this.master.gain.value = 0.85
    this.master.connect(comp)
    comp.connect(ctx.destination)
    // synthetic reverb
    const len = ctx.sampleRate * 2.6
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    const rr = rng(3)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / len, 2.6)
    }
    this.reverb = ctx.createConvolver()
    this.reverb.buffer = ir
    this.newEpoch()
    const nb = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
    const nd = nb.getChannelData(0)
    const nr = rng(11)
    for (let i = 0; i < nd.length; i++) nd[i] = nr() * 2 - 1
    this.noiseBuf = nb
  }

  private newEpoch() {
    const ctx = this.ctx!
    const oldDry = this.dry
    const oldWet = this.wet
    if (oldDry && oldWet) {
      const now = ctx.currentTime
      oldDry.gain.cancelScheduledValues(now)
      oldDry.gain.setTargetAtTime(0, now, 0.03)
      oldWet.gain.setTargetAtTime(0, now, 0.03)
      setTimeout(() => {
        oldDry.disconnect()
        oldWet.disconnect()
      }, 400)
    }
    this.dry = ctx.createGain()
    this.dry.gain.value = 1
    this.dry.connect(this.master!)
    this.wet = ctx.createGain()
    this.wet.gain.value = 0.55
    this.wet.connect(this.reverb!)
    // each epoch gets its own reverb tail routing into master
    try {
      this.reverb!.disconnect()
    } catch {
      /* noop */
    }
    const wetOut = ctx.createGain()
    wetOut.gain.value = 0.9
    this.reverb!.connect(wetOut)
    wetOut.connect(this.master!)
  }

  setEnabled(on: boolean, songT: number) {
    this.enabled = on
    if (on) {
      this.init()
      if (!this.ctx) return
      this.ctx.resume()
      this.newEpoch()
      this.cursor = songT
      this.last = songT
    } else if (this.ctx) {
      this.ctx.suspend()
    }
  }

  setPlaying(p: boolean) {
    if (!this.ctx || !this.enabled) return
    if (p) this.ctx.resume()
    else this.ctx.suspend()
  }

  /** call every frame with the current song time */
  update(songT: number, playing: boolean) {
    if (!this.enabled || !this.ctx || !playing) return
    if (this.ctx.state === 'suspended') this.ctx.resume()
    if (songT < this.last - 0.05 || songT > this.last + 0.6) {
      this.newEpoch()
      this.cursor = songT
    }
    this.last = songT
    const horizon = songT + 0.4
    if (horizon <= this.cursor) return
    const now = this.ctx.currentTime
    // binary search first event >= cursor
    let lo = 0
    let hi = EVENTS.length
    while (lo < hi) {
      const mid = (lo + hi) >> 1
      if (EVENTS[mid].t < this.cursor) lo = mid + 1
      else hi = mid
    }
    for (let i = lo; i < EVENTS.length && EVENTS[i].t < horizon; i++) {
      const e = EVENTS[i]
      this.play(e, now + Math.max(0, e.t - songT))
    }
    this.cursor = horizon
  }

  private out(g: GainNode, wet: number) {
    g.connect(this.dry!)
    if (wet > 0) {
      const s = this.ctx!.createGain()
      s.gain.value = wet
      g.connect(s)
      s.connect(this.wet!)
    }
  }

  private play(e: Ev, at: number) {
    const ctx = this.ctx!
    const stopAt = at + e.d + 0.1
    const osc = (type: OscillatorType, f: number) => {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = f
      return o
    }
    switch (e.k) {
      case 'bell': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.006)
        g.gain.exponentialRampToValueAtTime(0.0001, at + e.d)
        const parts: [OscillatorType, number, number][] = [
          ['sine', 1, 1],
          ['sine', 2, 0.28],
          ['triangle', 3.01, 0.08],
          ['sine', 5.4, 0.03],
        ]
        parts.forEach(([ty, m, gm]) => {
          const o = osc(ty, e.f * m)
          const pg = ctx.createGain()
          pg.gain.value = gm
          o.connect(pg)
          pg.connect(g)
          o.start(at)
          o.stop(stopAt)
        })
        this.out(g, e.f < 150 ? 0.1 : 0.45)
        break
      }
      case 'pad': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.9)
        g.gain.setValueAtTime(e.v, at + Math.max(1, e.d - 1.1))
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 900
        ;[-5, 5].forEach((dt) => {
          const o = osc('triangle', e.f)
          o.detune.value = dt
          o.connect(lp)
          o.start(at)
          o.stop(at + e.d + 0.1)
        })
        lp.connect(g)
        this.out(g, 0.5)
        break
      }
      case 'thump': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.008)
        g.gain.exponentialRampToValueAtTime(0.0001, at + e.d)
        const o = osc('sine', e.f * 1.6)
        o.frequency.exponentialRampToValueAtTime(e.f, at + 0.09)
        o.connect(g)
        o.start(at)
        o.stop(stopAt)
        this.out(g, 0.15)
        break
      }
      case 'pluck': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.005)
        g.gain.exponentialRampToValueAtTime(0.0001, at + e.d)
        const o = osc('triangle', e.f)
        o.frequency.exponentialRampToValueAtTime(e.f * 0.5, at + e.d)
        o.connect(g)
        o.start(at)
        o.stop(stopAt)
        this.out(g, 0.2)
        break
      }
      case 'sweep': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + e.d * 0.8)
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        const o = osc('sine', e.f)
        o.frequency.exponentialRampToValueAtTime(e.f * 3, at + e.d)
        o.connect(g)
        o.start(at)
        o.stop(stopAt)
        this.out(g, 0.5)
        break
      }
      case 'tick': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.003)
        g.gain.exponentialRampToValueAtTime(0.0001, at + e.d)
        const o = osc('sine', e.f)
        o.connect(g)
        o.start(at)
        o.stop(stopAt)
        this.out(g, 0.3)
        break
      }
      case 'noise': {
        const src = ctx.createBufferSource()
        src.buffer = this.noiseBuf
        src.loop = true
        const bp = ctx.createBiquadFilter()
        bp.type = 'bandpass'
        bp.frequency.setValueAtTime(e.f, at)
        bp.frequency.exponentialRampToValueAtTime(e.f * (e.f > 1000 ? 1.5 : 4), at + e.d)
        bp.Q.value = 0.7
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + Math.min(0.5, e.d * 0.3))
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        src.connect(bp)
        bp.connect(g)
        src.start(at)
        src.stop(stopAt)
        this.out(g, 0.3)
        break
      }
    }
  }
}

export const music = new Music()
