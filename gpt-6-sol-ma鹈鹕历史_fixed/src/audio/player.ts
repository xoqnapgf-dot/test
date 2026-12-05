import { FILM_LENGTH, clamp } from '../beat/timeline';
import previewScore from './score.base64.txt?raw';

async function decodeLocalScore(context: AudioContext) {
  const binary = atob(previewScore.trim());
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return context.decodeAudioData(bytes.buffer);
}

export class SoundtrackPlayer {
  private context: AudioContext | null = null;
  private buffer: AudioBuffer | null = null;
  private source: AudioBufferSourceNode | null = null;
  private offset = 0;
  private startClock = 0;
  private playing = false;
  private muted = false;
  private generation = 0;

  async play(from: number) {
    const token = ++this.generation;
    if (!this.context) this.context = new AudioContext();
    await this.context.resume();
    if (!this.buffer) this.buffer = await decodeLocalScore(this.context);
    if (token !== this.generation) return false;
    this.start(from);
    return true;
  }

  private start(from: number) {
    if (!this.context || !this.buffer) return;
    this.source?.stop();
    this.offset = clamp(from, 0, FILM_LENGTH - 0.02);
    this.source = this.context.createBufferSource();
    this.source.buffer = this.buffer;
    const gain = this.context.createGain();
    gain.gain.value = this.muted ? 0 : 1;
    this.source.connect(gain).connect(this.context.destination);
    this.startClock = this.context.currentTime + 0.035;
    this.source.start(this.startClock, this.offset);
    this.playing = true;
  }

  pause() {
    ++this.generation;
    this.offset = this.time();
    if (this.source) { try { this.source.stop(); } catch { /* already stopped */ } }
    this.source = null;
    this.playing = false;
  }

  seek(to: number) {
    const next = clamp(to, 0, FILM_LENGTH - 0.02);
    if (this.playing) this.start(next);
    else this.offset = next;
  }

  time() {
    if (this.playing && this.context) {
      return clamp(this.offset + Math.max(0, this.context.currentTime - this.startClock), 0, FILM_LENGTH);
    }
    return this.offset;
  }

  setMute(muted: boolean) {
    this.muted = muted;
    if (this.playing) this.start(this.time());
  }

  isPlaying() { return this.playing; }

  dispose() {
    this.pause();
    void this.context?.close();
    this.context = null;
  }
}