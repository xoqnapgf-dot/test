import musicUrl from './plates/lawless.mp3';
import { DURATION } from './sequence';

// The playhead is independent of frame rate. Start the score at that same
// offset on every seek, including when the listener unmutes mid-shot.
export class Transport {
  private offset = 0;
  private origin = 0;
  private running = false;
  private audible = false;
  private context?: AudioContext;
  private recording?: Promise<AudioBuffer>;
  private decoded?: AudioBuffer;
  private gain?: GainNode;
  private source?: AudioBufferSourceNode;

  private now() {
    return this.source ? this.source.context.currentTime : performance.now() / 1000;
  }

  get time() {
    return this.running ? (this.offset + this.now() - this.origin) % DURATION : this.offset;
  }

  play(running: boolean) {
    if (running === this.running) return;
    const at = this.time;
    this.running = running;
    this.seek(at);
  }

  seek(time: number) {
    this.offset = Math.min(DURATION, Math.max(0, time));
    this.source?.stop();
    this.source = undefined;
    if (this.running && this.audible && this.context && this.decoded && this.gain) {
      const source = this.context.createBufferSource();
      source.buffer = this.decoded;
      source.loop = true;
      source.loopEnd = DURATION;
      source.connect(this.gain);
      this.source = source;
    }
    this.origin = this.now();
    this.source?.start(this.origin, this.offset % DURATION);
  }

  async sound(on: boolean) {
    this.audible = on;
    if (on) {
      const ctx = this.context ??= new AudioContext();
      if (ctx.state === 'suspended') await ctx.resume();
      if (!this.gain) {
        this.gain = ctx.createGain();
        this.gain.gain.value = .62;
        this.gain.connect(ctx.destination);
      }
      this.recording ??= fetch(musicUrl).then(r => r.arrayBuffer()).then(bytes => ctx.decodeAudioData(bytes));
      this.decoded = await this.recording;
      if (!this.audible) return;
    }
    // Switch clock sources at the current frame, not the frame at which the
    // audio request started. This keeps long-running loops sample-locked.
    this.seek(this.time);
  }

  dispose() {
    this.audible = false;
    this.source?.stop();
    this.context?.close();
  }
}