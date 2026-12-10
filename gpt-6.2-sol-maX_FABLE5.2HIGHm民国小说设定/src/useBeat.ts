import { useEffect, useRef, useState } from 'react';
import { BEAT, LEAD, TAKE_LENGTH, TAKE_RATE, takeMaster } from './score';

/**
 * Drives the verse grid from the same synthesized take as exhibit E-01.
 * One pass is 16 beats; `beat` runs from -1 (lead-in) to 16 × passes (finished).
 * If audio is unavailable the grid still steps through silently.
 */
export function useBeat(passes: number, resetKey: string) {
  const [beat, setBeat] = useState(-1);
  const [playing, setPlaying] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  const node = useRef<AudioBufferSourceNode | null>(null);
  const frame = useRef(0);
  const run = useRef(0);

  function halt() {
    run.current += 1;
    cancelAnimationFrame(frame.current);
    if (node.current) {
      try { node.current.stop(); } catch { /* the source had already ended */ }
      node.current.disconnect();
      node.current = null;
    }
    setPlaying(false);
  }

  function stop() {
    halt();
    setBeat(-1);
  }

  async function start() {
    halt();
    const id = run.current;
    window.dispatchEvent(new CustomEvent('archive-audio', { detail: 'bout' }));
    const total = TAKE_LENGTH * passes;
    try {
      const context = audio.current ?? new AudioContext();
      audio.current = context;
      // A context that never resumes (no output device, blocked autoplay) must not stall the grid.
      await Promise.race([context.resume(), new Promise((resolve) => setTimeout(resolve, 450))]);
      if (id !== run.current) return;
      if (context.state === 'running') {
        const samples = takeMaster();
        const buffer = context.createBuffer(1, samples.length, TAKE_RATE);
        buffer.getChannelData(0).set(samples);
        const source = context.createBufferSource();
        const gain = context.createGain();
        gain.gain.value = .5;
        source.buffer = buffer;
        source.loop = passes > 1;
        source.connect(gain);
        gain.connect(context.destination);
        source.start();
        source.stop(context.currentTime + total);
        node.current = source;
      }
    } catch {
      if (id !== run.current) return;
    }
    // The grid follows the wall clock, so it steps identically with or without sound.
    const begin = performance.now();
    const clock = () => (performance.now() - begin) / 1000;
    setPlaying(true);
    const tick = () => {
      if (id !== run.current) return;
      const time = clock();
      if (time >= total) {
        halt();
        setBeat(16 * passes);
        return;
      }
      const pass = Math.max(0, Math.floor(time / TAKE_LENGTH));
      const local = Math.min(15, Math.floor((time - pass * TAKE_LENGTH - LEAD) / BEAT));
      setBeat(pass * 16 + Math.max(local, pass ? 0 : -1));
      frame.current = requestAnimationFrame(tick);
    };
    tick();
  }

  useEffect(() => {
    stop();
    // Selecting another bout always returns the grid to its resting state.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);

  useEffect(() => {
    const other = (event: Event) => { if ((event as CustomEvent).detail !== 'bout') stop(); };
    window.addEventListener('archive-audio', other);
    return () => {
      window.removeEventListener('archive-audio', other);
      halt();
      const context = audio.current;
      audio.current = null;
      if (context && context.state !== 'closed') void context.close().catch(() => {});
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { beat, playing, start, stop };
}
