// Procedural Web Audio Synthesizer for White Light Transfinite Atlas
// Generates tactile brass clicks, π-tumbler ticks, Scarlatti ℵ₀ arpeggio harmonics, and ambient cosmic drones

class TransfiniteSoundEngine {
  private ctx: AudioContext | null = null;
  private isMuted: boolean = true;
  private ambientGain: GainNode | null = null;
  private oscNodes: OscillatorNode[] = [];
  private isAmbientRunning: boolean = false;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public toggleAmbient(): boolean {
    const ctx = this.ensureContext();
    if (!ctx) return false;

    this.isMuted = !this.isMuted;

    if (!this.isAmbientRunning && !this.isMuted) {
      this.startAmbientDrone(ctx);
    }

    if (this.ambientGain && ctx) {
      const now = ctx.currentTime;
      this.ambientGain.gain.cancelScheduledValues(now);
      this.ambientGain.gain.setTargetAtTime(this.isMuted ? 0.0 : 0.08, now, 0.4);
    }

    if (!this.isMuted) {
      this.playHarmonicChime(528);
    }

    return !this.isMuted;
  }

  public getEnabled(): boolean {
    return !this.isMuted;
  }

  private startAmbientDrone(ctx: AudioContext) {
    try {
      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.06;
      masterGain.connect(ctx.destination);
      this.ambientGain = masterGain;

      // Fundamental harmonic series representing ℵ₀ overtones
      const freqs = [110, 164.81, 220, 329.63, 440];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();

        osc.type = idx % 2 === 0 ? 'sine' : 'triangle';
        osc.frequency.value = f;

        filter.type = 'lowpass';
        filter.frequency.value = 600 + idx * 180;

        gain.gain.value = 0.18 / (idx + 1);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(masterGain);
        osc.start();
        this.oscNodes.push(osc);
      });

      this.isAmbientRunning = true;
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  public playMechanicalClick(pitch = 880) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 0.35, now + 0.045);

      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.05);
    } catch {
      // ignore
    }
  }

  public playHarmonicChime(baseFreq = 440) {
    if (this.isMuted) return;
    const ctx = this.ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      [1, 1.25, 1.5, 2].forEach((ratio, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq * ratio, now + i * 0.04);

        gain.gain.setValueAtTime(0.001, now + i * 0.04);
        gain.gain.linearRampToValueAtTime(0.05 / (i + 1), now + i * 0.04 + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.04 + 0.65);

        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.7);
      });
    } catch {
      // ignore
    }
  }
}

export const soundEngine = new TransfiniteSoundEngine();
