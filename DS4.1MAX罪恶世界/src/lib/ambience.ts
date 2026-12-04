/**
 * Procedural room rain for atmosphere. No external media file is used.
 * The graph is intentionally quiet: filtered noise at a low gain, with two
 * decorrelated channels and a very low room tone underneath.
 */
export interface RainEngine {
  stop: () => void;
}

export function startRain(): RainEngine | null {
  const AudioCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtor) return null;

  const ctx = new AudioCtor();
  const master = ctx.createGain();
  master.gain.setValueAtTime(0.0001, ctx.currentTime);
  master.gain.exponentialRampToValueAtTime(0.055, ctx.currentTime + 1.4);
  master.connect(ctx.destination);

  const far = ctx.createBiquadFilter();
  far.type = "lowpass";
  far.frequency.value = 5800;
  const near = ctx.createBiquadFilter();
  near.type = "highpass";
  near.frequency.value = 420;
  far.connect(near);
  near.connect(master);

  const sources: AudioBufferSourceNode[] = [];
  for (let channel = 0; channel < 2; channel += 1) {
    const seconds = 4;
    const buffer = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    let last = 0;
    for (let i = 0; i < data.length; i += 1) {
      const white = Math.random() * 2 - 1;
      // A light brown noise filter removes the harsh hiss of raw white noise.
      last = (last + 0.018 * white) / 1.018;
      data[i] = last * 3.4;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    const pan = ctx.createStereoPanner();
    pan.pan.value = channel === 0 ? -0.45 : 0.45;
    source.connect(pan);
    pan.connect(far);
    source.start(ctx.currentTime + channel * 0.11);
    sources.push(source);
  }

  const rumble = ctx.createOscillator();
  rumble.type = "sine";
  rumble.frequency.value = 54;
  const rumbleGain = ctx.createGain();
  rumbleGain.gain.value = 0.012;
  rumble.connect(rumbleGain);
  rumbleGain.connect(master);
  rumble.start();

  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.value = 0.055;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.007;
  lfo.connect(lfoGain);
  lfoGain.connect(master.gain);
  lfo.start();

  if (ctx.state === "suspended") void ctx.resume();

  return {
    stop: () => {
      const now = ctx.currentTime;
      master.gain.cancelScheduledValues(now);
      master.gain.setValueAtTime(Math.max(0.0001, master.gain.value), now);
      master.gain.exponentialRampToValueAtTime(0.0001, now + 0.6);
      window.setTimeout(() => {
        sources.forEach((s) => {
          try {
            s.stop();
          } catch {
            /* already stopped */
          }
        });
        try {
          rumble.stop();
          lfo.stop();
        } catch {
          /* already stopped */
        }
        void ctx.close();
      }, 700);
    },
  };
}
