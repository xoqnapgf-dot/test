import { B } from './timeline'
import { rng } from './util'

type Kind = 'bell' | 'pad' | 'pluck' | 'reed' | 'square' | 'bass' | 'kick' | 'hat' | 'noise' | 'horn' | 'thump'
interface Ev { t: number; k: Kind; f: number; d: number; v: number }

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const PROG = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]]
const MEL = [76, 74, 72, 74, 76, 79, 77, 74]

function build(): Ev[] {
  const ev: Ev[] = []
  const add = (t: number, k: Kind, f: number, d: number, v: number) => ev.push({ t, k, f, d, v })
  const r = rng(5)
  const BPM = [76, 132, 118, 136, 100, 116, 88, 70]
  for (let e = 0; e < 8; e++) {
    const t0 = B[e] + (e === 0 ? 1.0 : 0)
    const t1 = B[e + 1]
    const beat = 60 / BPM[e]
    const per = e === 1 ? 3 : 4
    let i = 0
    for (let t = t0; t < t1 - 0.05; t += beat, i++) {
      const bar = Math.floor(i / per)
      const bi = i % per
      const ch = PROG[bar % 4]
      const fade = Math.min(1, (t1 - t) / 1.2, (t - B[e] + 1.2) / 1.2)
      const v = Math.max(0, fade)
      switch (e) {
        case 0:
        case 7: {
          if (bi === 0) ch.forEach((m) => add(t, 'pad', mtof(m - 12), beat * 4.2, 0.012 * v))
          add(t, 'bell', mtof(ch[(i * 2) % 3] + 12), 2.2, (bi === 0 ? 0.09 : 0.055) * v)
          if (bi === 2) add(t + beat * 0.5, 'bell', mtof(MEL[bar % 8] + 12), 2.4, 0.07 * v)
          break
        }
        case 1: {
          if (bi === 0) add(t, 'bass', mtof(ch[0] - 24), beat * 0.9, 0.2 * v)
          else ch.forEach((m) => add(t, 'reed', mtof(m), beat * 0.7, 0.028 * v))
          if (bi === 0) add(t, 'reed', mtof(MEL[bar % 8]), beat * 2.6, 0.04 * v)
          break
        }
        case 2: {
          add(t, 'bass', mtof(bi % 2 ? ch[2] - 24 : ch[0] - 24), beat * 0.6, 0.18 * v)
          if (bi % 2) ch.forEach((m) => add(t, 'pluck', mtof(m), 0.4, 0.05 * v))
          const m = MEL[(i + bar) % 8] + (i % 3 === 0 ? 12 : 0)
          add(t + beat * 0.5, 'pluck', mtof(m), 0.35, 0.06 * v)
          if (bi === 3) add(t + beat * 0.75, 'pluck', mtof(m - 3), 0.3, 0.05 * v)
          break
        }
        case 3: {
          const walk = [0, 4, 7, 9]
          add(t, 'bass', mtof(ch[0] - 24 + walk[bi]), beat * 0.9, 0.2 * v)
          if (bi % 2) {
            ch.forEach((m) => add(t, 'bell', mtof(m + 12), 0.9, 0.035 * v))
            add(t, 'hat', 8000, 0.08, 0.05 * v)
          }
          if (bi === 0) add(t, 'bell', mtof(MEL[bar % 8] + 12), 1.4, 0.08 * v)
          break
        }
        case 4: {
          const smog = Math.min(1, Math.max(0, (t - B[4] - 4) / 6))
          const arp = [0, 1, 2, 1]
          add(t, 'pluck', mtof(ch[arp[bi]] - (smog > 0.6 ? 1 : 0) * 0), 1.2, 0.07 * v)
          add(t + beat / 2, 'pluck', mtof(ch[arp[(bi + 2) % 4]] + 12), 1.0, 0.05 * v * (1 - smog * 0.5))
          if (bi === 0) add(t, 'bass', mtof(ch[0] - 24), beat * 3.5, 0.15 * v)
          if (bi === 0) ch.forEach((m) => add(t, 'pad', mtof(m - 12), beat * 4, 0.01 * v * (1 + smog)))
          break
        }
        case 5: {
          const jam = t > B[5] + 1.5 && t < 70.8
          if (bi === 0) ch.forEach((m) => add(t, 'pad', mtof(m - 12), beat * 4, 0.012 * v))
          if (!jam) {
            add(t, 'kick', 60, 0.3, 0.3 * v)
            add(t + beat / 2, 'hat', 9000, 0.05, 0.05 * v)
            for (let s = 0; s < 4; s++) add(t + (s * beat) / 4, 'square', mtof(ch[s % 3] + 12 + (s === 3 ? 12 : 0)), 0.16, 0.022 * v)
          } else if (bi === 0) add(t, 'square', mtof(ch[0]), 0.4, 0.02 * v)
          break
        }
        case 6: {
          if (bi === 0) ch.forEach((m) => add(t, 'pad', mtof(m), beat * 4.3, 0.014 * v))
          add(t, 'bell', mtof(ch[i % 3] + 24), 2.6, 0.045 * v)
          add(t + beat / 2, 'bell', mtof(ch[(i + 1) % 3] + 19), 2.2, 0.03 * v)
          if (bi === 0) add(t, 'bass', mtof(ch[0] - 24), beat * 4, 0.12 * v)
          break
        }
      }
    }
  }
  /* sfx */
  for (let t = 2.6; t < 11.6; t += 0.32) add(t, 'noise', 1200, 0.18, 0.045) // steam chuffs
  add(11.6, 'thump', 90, 0.5, 0.45)
  for (let k = 0; k < 3; k++) add(11.75 + k * 0.12, 'bell', mtof(84 + k * 3), 0.8, 0.06)
  add(1.0, 'bell', mtof(72), 2, 0.1)
  add(1.15, 'bell', mtof(79), 2.4, 0.08)
  add(B[2] + 8.2, 'horn', 330, 0.45, 0.12)
  add(B[2] + 8.75, 'horn', 250, 0.55, 0.12)
  for (let k = 0; k < 6; k++) add(B[2] + 2.5 + k * 0.9, 'thump', 180, 0.12, 0.12) // cars stamping in
  for (let k = 0; k < 9; k++) add(B[5] + 1.2 + k * 0.45 + r() * 0.2, 'horn', 420 + r() * 120, 0.18, 0.05)
  ;[84, 88, 91, 96].forEach((m, i) => add(69.6 + i * 0.09, 'bell', mtof(m), 2.4, 0.09))
  add(69.6, 'pad', mtof(72), 2.5, 0.03)
  ;[72, 76, 79, 84].forEach((m, i) => add(B[6] + 1.6 + i * 0.5, 'bell', mtof(m + 12), 1, 0.05)) // charging
  for (let k = 0; k < 8; k++) add(100 + k * 0.35, 'bell', mtof([79, 84, 88, 91][k % 4]), 1.6, 0.07)
  ;[60, 64, 67, 72, 76].forEach((m, i) => add(105.6 + i * 0.12, 'bell', mtof(m), 4, 0.1))
  ;[48, 55, 64].forEach((m) => add(105.6, 'pad', mtof(m), 5, 0.025))
  // transition whooshes
  for (let k = 1; k < 8; k++) add(B[k] - 0.9, 'noise', 600, 1.8, 0.05)
  return ev.sort((a, b) => a.t - b.t)
}
const EVENTS = build()

class Music {
  ctx: AudioContext | null = null
  master!: GainNode
  bus!: GainNode
  wet!: GainNode
  rev!: ConvolverNode
  noiseBuf!: AudioBuffer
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
    comp.threshold.value = -16
    comp.ratio.value = 4
    this.master = ctx.createGain()
    this.master.gain.value = 0.9
    this.master.connect(comp)
    comp.connect(ctx.destination)
    const len = ctx.sampleRate * 2.4
    const ir = ctx.createBuffer(2, len, ctx.sampleRate)
    const rr = rng(3)
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c)
      for (let i = 0; i < len; i++) d[i] = (rr() * 2 - 1) * Math.pow(1 - i / len, 2.8)
    }
    this.rev = ctx.createConvolver()
    this.rev.buffer = ir
    const rg = ctx.createGain()
    rg.gain.value = 0.8
    this.rev.connect(rg)
    rg.connect(this.master)
    const nb = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
    const nd = nb.getChannelData(0)
    const nr = rng(9)
    for (let i = 0; i < nd.length; i++) nd[i] = nr() * 2 - 1
    this.noiseBuf = nb
    this.epoch()
  }
  private epoch() {
    const ctx = this.ctx!
    if (this.bus) {
      const ob = this.bus
      const ow = this.wet
      ob.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      ow.gain.setTargetAtTime(0, ctx.currentTime, 0.03)
      setTimeout(() => { ob.disconnect(); ow.disconnect() }, 400)
    }
    this.bus = ctx.createGain()
    this.bus.connect(this.master)
    this.wet = ctx.createGain()
    this.wet.gain.value = 0.5
    this.wet.connect(this.rev)
  }
  setEnabled(on: boolean, t: number) {
    this.enabled = on
    if (on) {
      this.init()
      if (!this.ctx) return
      this.ctx.resume()
      this.epoch()
      this.cursor = t
      this.last = t
    } else this.ctx?.suspend()
  }
  setPlaying(p: boolean) {
    if (!this.ctx || !this.enabled) return
    if (p) this.ctx.resume()
    else this.ctx.suspend()
  }
  update(t: number, playing: boolean) {
    if (!this.enabled || !this.ctx || !playing) return
    if (t < this.last - 0.05 || t > this.last + 0.6) {
      this.epoch()
      this.cursor = t
    }
    this.last = t
    const hz = t + 0.35
    if (hz <= this.cursor) return
    const now = this.ctx.currentTime
    let lo = 0
    let hi = EVENTS.length
    while (lo < hi) {
      const m = (lo + hi) >> 1
      if (EVENTS[m].t < this.cursor) lo = m + 1
      else hi = m
    }
    for (let i = lo; i < EVENTS.length && EVENTS[i].t < hz; i++) this.play(EVENTS[i], now + Math.max(0, EVENTS[i].t - t))
    this.cursor = hz
  }
  private out(g: GainNode, wet: number) {
    g.connect(this.bus)
    if (wet > 0) {
      const s = this.ctx!.createGain()
      s.gain.value = wet
      g.connect(s)
      s.connect(this.wet)
    }
  }
  private env(at: number, v: number, a: number, d: number) {
    const g = this.ctx!.createGain()
    g.gain.setValueAtTime(0.0001, at)
    g.gain.linearRampToValueAtTime(v, at + a)
    g.gain.exponentialRampToValueAtTime(0.0001, at + d)
    return g
  }
  private osc(type: OscillatorType, f: number, at: number, end: number, dest: AudioNode) {
    const o = this.ctx!.createOscillator()
    o.type = type
    o.frequency.value = f
    o.connect(dest)
    o.start(at)
    o.stop(end)
    return o
  }
  private play(e: Ev, at: number) {
    const ctx = this.ctx!
    const end = at + e.d + 0.1
    switch (e.k) {
      case 'bell': {
        const g = this.env(at, e.v, 0.005, e.d)
        const parts: [number, number][] = [[1, 1], [2, 0.3], [3.01, 0.1], [5.4, 0.04]]
        parts.forEach(([m, gm]) => {
          const pg = ctx.createGain()
          pg.gain.value = gm
          pg.connect(g)
          this.osc('sine', e.f * m, at, end, pg)
        })
        this.out(g, 0.45)
        break
      }
      case 'pad': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + Math.min(0.8, e.d * 0.3))
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 1000
        lp.connect(g)
        ;[-6, 6].forEach((dt) => { const o = this.osc('triangle', e.f, at, end, lp); o.detune.value = dt })
        this.out(g, 0.6)
        break
      }
      case 'pluck': {
        const g = this.env(at, e.v, 0.004, e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.setValueAtTime(4000, at)
        lp.frequency.exponentialRampToValueAtTime(500, at + e.d)
        lp.connect(g)
        this.osc('triangle', e.f, at, end, lp)
        this.osc('sawtooth', e.f * 1.002, at, end, lp).detune.value = 3
        this.out(g, 0.25)
        break
      }
      case 'reed': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.05)
        g.gain.setValueAtTime(e.v, at + e.d * 0.7)
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 1800
        lp.connect(g)
        const o1 = this.osc('sawtooth', e.f, at, end, lp)
        const o2 = this.osc('sawtooth', e.f, at, end, lp)
        o2.detune.value = 12
        const lfo = ctx.createOscillator()
        lfo.frequency.value = 5.5
        const lg = ctx.createGain()
        lg.gain.value = 6
        lfo.connect(lg)
        lg.connect(o1.detune)
        lfo.start(at)
        lfo.stop(end)
        this.out(g, 0.3)
        break
      }
      case 'square': {
        const g = this.env(at, e.v, 0.003, e.d)
        this.osc('square', e.f, at, end, g)
        this.out(g, 0.35)
        break
      }
      case 'bass': {
        const g = this.env(at, e.v, 0.01, e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 600
        lp.connect(g)
        this.osc('triangle', e.f, at, end, lp)
        this.osc('sine', e.f, at, end, g)
        this.out(g, 0.08)
        break
      }
      case 'kick':
      case 'thump': {
        const g = this.env(at, e.v, 0.005, e.d)
        const o = this.osc('sine', e.f * 2.2, at, end, g)
        o.frequency.exponentialRampToValueAtTime(e.f * 0.7, at + 0.12)
        this.out(g, 0.1)
        break
      }
      case 'hat':
      case 'noise': {
        const s = ctx.createBufferSource()
        s.buffer = this.noiseBuf
        s.loop = true
        const f = ctx.createBiquadFilter()
        f.type = e.k === 'hat' ? 'highpass' : 'bandpass'
        f.frequency.value = e.f
        f.Q.value = 0.8
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + (e.k === 'hat' ? 0.003 : e.d * 0.35))
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        s.connect(f)
        f.connect(g)
        s.start(at, Math.random())
        s.stop(end)
        this.out(g, 0.3)
        break
      }
      case 'horn': {
        const g = ctx.createGain()
        g.gain.setValueAtTime(0.0001, at)
        g.gain.linearRampToValueAtTime(e.v, at + 0.03)
        g.gain.setValueAtTime(e.v, at + e.d - 0.05)
        g.gain.linearRampToValueAtTime(0.0001, at + e.d)
        const lp = ctx.createBiquadFilter()
        lp.type = 'lowpass'
        lp.frequency.value = 1400
        lp.connect(g)
        const o = this.osc('sawtooth', e.f, at, end, lp)
        o.frequency.linearRampToValueAtTime(e.f * 1.06, at + e.d)
        this.osc('square', e.f * 1.5, at, end, lp)
        this.out(g, 0.2)
        break
      }
    }
  }
}
export const music = new Music()
