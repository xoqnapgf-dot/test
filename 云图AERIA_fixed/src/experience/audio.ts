let ctx: AudioContext | null = null
let wind: AudioBufferSourceNode | null = null
let windGain: GainNode | null = null
let chord: OscillatorNode[] = []
let chirpTimer: number | null = null

function birdCall(context: AudioContext) {
  const now = context.currentTime
  const tone = context.createOscillator()
  const gain = context.createGain()
  tone.type = 'sine'
  tone.frequency.setValueAtTime(1800, now)
  tone.frequency.exponentialRampToValueAtTime(2600 + Math.random() * 650, now + 0.08)
  tone.frequency.exponentialRampToValueAtTime(1200, now + 0.32)
  gain.gain.setValueAtTime(0.0001, now)
  gain.gain.exponentialRampToValueAtTime(0.015, now + 0.06)
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.33)
  tone.connect(gain).connect(context.destination)
  tone.start(now)
  tone.stop(now + 0.35)
}

export async function startSound() {
  if (ctx) { await ctx.resume(); return }
  ctx = new AudioContext()
  const context = ctx

  const seconds = 3
  const buffer = context.createBuffer(1, context.sampleRate * seconds, context.sampleRate)
  const samples = buffer.getChannelData(0)
  let brown = 0
  for (let i = 0; i < samples.length; i++) {
    brown = (brown + (Math.random() * 2 - 1) * 0.05) / 1.05
    samples[i] = brown * 2.2
  }
  wind = context.createBufferSource()
  wind.buffer = buffer
  wind.loop = true
  const filter = context.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 430
  windGain = context.createGain()
  windGain.gain.value = 0.075
  wind.connect(filter).connect(windGain).connect(context.destination)
  wind.start()

  ;[174.61, 261.63, 349.23].forEach((frequency, index) => {
    const osc = context.createOscillator()
    const gain = context.createGain()
    osc.type = 'sine'
    osc.frequency.value = frequency
    gain.gain.value = [0.006, 0.003, 0.002][index]
    osc.connect(gain).connect(context.destination)
    osc.start()
    chord.push(osc)
  })
  chirpTimer = window.setInterval(() => {
    if (ctx && ctx.state === 'running') birdCall(ctx)
  }, 3900)
}

export async function stopSound() {
  if (!ctx) return
  if (chirpTimer !== null) window.clearInterval(chirpTimer)
  wind?.stop()
  chord.forEach((osc) => osc.stop())
  await ctx.close()
  ctx = null
  wind = null
  windGain = null
  chord = []
  chirpTimer = null
}