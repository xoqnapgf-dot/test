import { useCallback, useEffect, useRef, useState } from 'react';
import { LINES, SCENES, TOTAL, sceneAt, wordTime } from './timeline';
import { Score } from './audio';
import { AUD } from '../assets';

export type CueType = 'bell' | 'stamp' | 'whoosh' | 'click' | 'deep';
export interface Cue { t: number; type: CueType; v?: number; x?: number; y?: number; fx?: 'shard' | 'spark' }

function L(scene: string, i: number) { return SCENES.find((s) => s.id === scene)!.lines[i]; }

export const CUES: Cue[] = (() => {
  const c: Cue[] = [];
  SCENES.forEach((s, i) => { if (i > 0 && s.id !== 'cities') c.push({ t: s.start - 0.25, type: 'whoosh' }); c.push({ t: s.start + 0.4, type: 'bell', v: i === 0 ? 0.08 : 0.1 }); });
  c.push({ t: L('open', 1).start + L('open', 1).dur + 0.4, type: 'deep', x: 960, y: 540 });
  c.push({ t: wordTime(L('moxu', 1), '墨序'), type: 'stamp', x: 960, y: 540 });
  c.push({ t: L('moxu', 4).start + 0.2, type: 'stamp', v: 0.35, x: 960, y: 200, fx: 'shard' });
  [1, 2, 3].forEach((i) => c.push({ t: L('laws', i).start + 0.1, type: 'stamp', x: 332 + (i - 1) * 510, y: 272 }));
  c.push({ t: wordTime(L('laws', 4), '除夕'), type: 'deep', x: 1200, y: 640 });
  c.push({ t: wordTime(L('pillars', 1), '实在'), type: 'stamp', v: 0.35, x: 1290, y: 620 });
  c.push({ t: L('pillars', 3).start + L('pillars', 3).dur - 0.3, type: 'bell', v: 0.14 });
  c.push({ t: wordTime(L('five', 2), '何必') - 0.6, type: 'stamp', x: 960, y: 560 });
  c.push({ t: wordTime(L('levels', 2), '墨序'), type: 'deep', x: 1690, y: 300 });
  c.push({ t: wordTime(L('eras', 2), '被撕'), type: 'click', x: 960, y: 520, fx: 'shard' });
  c.push({ t: wordTime(L('eras', 3), '未结'), type: 'stamp', x: 960, y: 950 });
  c.push({ t: L('end', 2).start + L('end', 2).dur + 0.3, type: 'stamp', v: 0.6, x: 1330, y: 500, fx: 'spark' });
  c.push({ t: L('end', 2).start + L('end', 2).dur + 0.6, type: 'deep', x: 960, y: 540 });
  return c.sort((a, b) => a.t - b.t);
})();

export function usePlayer() {
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [voiceOn, setVoiceOn] = useState(true);
  const [musicOn, setMusicOn] = useState(true);
  const tRef = useRef(0);
  const playRef = useRef(false);
  const last = useRef(0);
  const score = useRef<Score | null>(null);
  const audios = useRef<HTMLAudioElement[]>([]);
  const voiceRef = useRef(true);
  const unlocked = useRef(false);

  useEffect(() => {
    audios.current = LINES.map((l) => { const a = new Audio(); a.preload = 'auto'; a.src = AUD(l.file); return a; });
    return () => audios.current.forEach((a) => a.pause());
  }, []);

  const syncVoice = useCallback((time: number, force = false) => {
    const arr = audios.current;
    let active = -1;
    for (let i = 0; i < LINES.length; i++) { const l = LINES[i]; if (time >= l.start && time < l.start + l.dur + 0.35) { active = i; break; } }
    arr.forEach((a, i) => {
      if (i !== active || !playRef.current || !voiceRef.current) { if (!a.paused) a.pause(); return; }
      const want = time - LINES[i].start;
      if (a.paused) { try { a.currentTime = want; } catch { /* not ready */ } a.play().catch(() => {}); }
      else if (force || Math.abs(a.currentTime - want) > 0.3) { try { a.currentTime = want; } catch { /* */ } }
    });
    score.current?.duck(active >= 0 && voiceRef.current);
  }, []);

  useEffect(() => {
    let raf = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - (last.current || now)) / 1000);
      last.current = now;
      if (playRef.current) {
        const prev = tRef.current;
        let nt = prev + dt;
        if (nt >= TOTAL) { nt = TOTAL; playRef.current = false; setPlaying(false); }
        const sc = score.current;
        if (sc) {
          for (const c of CUES) if (c.t > prev && c.t <= nt) {
            if (c.type === 'bell') sc.bell(c.v ?? 0.12); else if (c.type === 'deep') sc.bell(c.v ?? 0.22, 55);
            else if (c.type === 'stamp') sc.stamp(c.v ?? 0.5); else if (c.type === 'whoosh') sc.whoosh(); else sc.click();
          }
          sc.setMood(SCENES[sceneAt(nt)].id); sc.tick();
        }
        tRef.current = nt; setT(nt); syncVoice(nt);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [syncVoice]);

  const play = useCallback(() => {
    if (!score.current) { try { score.current = new Score(); } catch { /* no webaudio */ } }
    if (!unlocked.current) { // iOS: unlock every media element inside the user gesture
      unlocked.current = true;
      audios.current.forEach((a) => { a.muted = true; const pr = a.play(); if (pr) pr.then(() => { a.pause(); a.currentTime = 0; a.muted = false; }).catch(() => { a.muted = false; }); else { a.pause(); a.muted = false; } });
    }
    if (tRef.current >= TOTAL - 0.05) { tRef.current = 0; setT(0); }
    playRef.current = true; setPlaying(true); setStarted(true);
    score.current?.setRunning(true);
    syncVoice(tRef.current, true);
  }, [syncVoice]);
  const pause = useCallback(() => { playRef.current = false; setPlaying(false); score.current?.setRunning(false); syncVoice(tRef.current); }, [syncVoice]);
  const seek = useCallback((time: number) => {
    const nt = Math.max(0, Math.min(TOTAL - 0.01, time)); tRef.current = nt; setT(nt); syncVoice(nt, true);
  }, [syncVoice]);
  const toggleVoice = useCallback(() => { voiceRef.current = !voiceRef.current; setVoiceOn(voiceRef.current); syncVoice(tRef.current, true); }, [syncVoice]);
  const toggleMusic = useCallback(() => { setMusicOn((m) => { score.current?.setMusicLevel(m ? 0 : 1); return !m; }); }, []);
  const getScore = useCallback(() => score.current, []);
  const step = useCallback((dt: number) => { const prev = tRef.current; const nt = Math.min(TOTAL, prev + dt); tRef.current = nt; setT(nt); }, []);

  return { t, playing, started, play, pause, seek, voiceOn, musicOn, toggleVoice, toggleMusic, getScore, step };
}
