import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { Icon } from './Art';
import { takeMaster as readMaster, traceTake, TAKE_LENGTH, TAKE_RATE } from './score';

function counter(value: number) {
  return `00:${String(Math.floor(value + .001)).padStart(2, '0')}`;
}

export default function RecordPlayer({ playing, onPlaying }: { playing: boolean; onPlaying: (playing: boolean) => void }) {
  const [trace] = useState(() => traceTake(readMaster(), 61));
  const [second, setSecond] = useState(0);
  const [muted, setMuted] = useState(false);
  const [error, setError] = useState(false);
  const sound = useRef<AudioContext | null>(null);
  const buffer = useRef<AudioBuffer | null>(null);
  const gain = useRef<GainNode | null>(null);
  const source = useRef<AudioBufferSourceNode | null>(null);
  const startedAt = useRef(0);
  const offset = useRef(0);
  const busy = useRef(false);
  const epoch = useRef(0);

  function position() {
    return source.current && sound.current ? Math.min(TAKE_LENGTH, sound.current.currentTime - startedAt.current) : offset.current;
  }

  function stop(next = position()) {
    epoch.current += 1;
    busy.current = false;
    if (source.current) {
      source.current.onended = null;
      source.current.stop();
      source.current.disconnect();
      source.current = null;
    }
    offset.current = next;
    setSecond(next);
    onPlaying(false);
  }

  async function play(from = offset.current >= TAKE_LENGTH - .03 ? 0 : offset.current) {
    if (source.current || busy.current) return;
    const playId = ++epoch.current;
    busy.current = true;
    window.dispatchEvent(new CustomEvent('archive-audio', { detail: 'disc' }));
    try {
      const ctx = sound.current ?? new AudioContext();
      sound.current = ctx;
      await Promise.race([ctx.resume(), new Promise((resolve) => setTimeout(resolve, 600))]);
      if (playId !== epoch.current) return;
      if (ctx.state !== 'running') throw new Error('audio unavailable');
      if (!buffer.current) {
        const samples = readMaster();
        buffer.current = ctx.createBuffer(1, samples.length, TAKE_RATE);
        buffer.current.getChannelData(0).set(samples);
        gain.current = ctx.createGain();
        gain.current.connect(ctx.destination);
      }
      const level = gain.current!;
      const node = ctx.createBufferSource();
      node.buffer = buffer.current;
      node.connect(level);
      level.gain.value = muted ? 0 : .56;
      node.onended = () => {
        if (source.current !== node) return;
        source.current = null;
        node.disconnect();
        offset.current = TAKE_LENGTH;
        setSecond(TAKE_LENGTH);
        onPlaying(false);
      };
      source.current = node;
      offset.current = from;
      startedAt.current = ctx.currentTime - from;
      node.start(0, from);
      setSecond(from);
      onPlaying(true);
    } catch {
      if (playId === epoch.current) setError(true);
    } finally {
      if (playId === epoch.current) busy.current = false;
    }
  }

  useEffect(() => {
    if (!playing) return;
    let frame = 0;
    function tick() {
      setSecond(position());
      if (source.current) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);

  useEffect(() => {
    const other = (event: Event) => { if ((event as CustomEvent).detail !== 'disc' && source.current) stop(); };
    window.addEventListener('archive-audio', other);
    return () => window.removeEventListener('archive-audio', other);
  });

  useEffect(() => () => {
    epoch.current += 1;
    busy.current = false;
    if (source.current) source.current.onended = null;
    const ctx = sound.current;
    if (ctx && ctx.state !== 'closed') void ctx.close().catch(() => {});
    sound.current = null;
    source.current = null;
    buffer.current = null;
    gain.current = null;
  }, []);

  function seek(next: number) {
    const wasPlaying = Boolean(source.current);
    stop(next);
    if (wasPlaying && next < TAKE_LENGTH - .03) void play(next);
  }

  function toggleMute() {
    const next = !muted;
    if (gain.current && sound.current) gain.current.gain.setTargetAtTime(next ? 0 : .56, sound.current.currentTime, .016);
    setMuted(next);
  }

  const percent = second / TAKE_LENGTH * 100;
  return (
    <div className="player" role="group" aria-label="空槽母盘试听">
      <div className="player-track">
        <div className="sound-trace" aria-hidden="true">
          {trace.map((height, i) => <i key={i} style={{ '--amp': `${height}%` } as CSSProperties} data-played={(i / trace.length) * 100 < percent} />)}
        </div>
        <input aria-label="试听进度" aria-valuetext={`${counter(second)} / ${counter(TAKE_LENGTH)}`} type="range" min={0} max={TAKE_LENGTH} step="0.05" value={second} onChange={(event) => seek(event.currentTarget.valueAsNumber)} style={{ '--percent': `${percent}%` } as CSSProperties}/>
      </div>
      <div className="player-actions">
        <button type="button" className="listen-action" onClick={() => playing ? stop() : void play()} disabled={error}>
          <Icon name={playing ? 'pause' : 'play'} />{playing ? '暂停摹本' : second >= TAKE_LENGTH ? '重听摹本' : '试听摹本'}
        </button>
        <span className="player-time mono">{counter(second)} / {counter(TAKE_LENGTH)}</span>
        <button type="button" className="bare-icon" aria-label="回到起点" onClick={() => seek(0)} title="回到起点"><Icon name="reset" /></button>
        <button type="button" className="bare-icon" aria-label={muted ? '取消静音' : '静音'} aria-pressed={muted} onClick={toggleMute} title={muted ? '取消静音' : '静音'}><Icon name={muted ? 'mute' : 'sound'} /></button>
      </div>
      {error && <p role="status" className="player-error">当前浏览器无法播放音频；节拍波形与物证文字仍可查阅。</p>}
    </div>
  );
}