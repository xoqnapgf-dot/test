import {
  LYRIC_LINES,
  MIDI_TRACKS,
  SONG_ACTS,
  SONG_DURATION,
  WAVEFORM_DATA,
  type LyricLine,
  type MidiNoteTuple,
  type SongAct,
  type WordTuple,
} from '../data/songData';

export interface ActiveNote {
  pitch: number;
  normPitch: number;
  velocity: number;
  age: number;
  duration: number;
  decay: number;
  isSustained: boolean;
}

export interface WordRenderState {
  text: string;
  start: number;
  end: number;
  progress: number;   // 0 = upcoming, 0..1 = active, 1 = spoken
  sinceStart: number; // seconds since onset (can be negative if upcoming)
  isActive: boolean;
  isPast: boolean;
}

export interface SampledMusicState {
  t: number;
  progress: number;
  act: SongAct;
  actIndex: number;
  actProgress: number;
  /** Exact 88 BPM phase (0..1 per quarter note beat) aligned to verse/chorus downbeats */
  beatPhase: number;
  barIndex: number;
  /** -1 = pure Marx (amber/crimson DE), 0 = balanced/choir, +1 = pure Dmitri (Prussian blue RU) */
  polarity: number;
  waveAmp: number;
  kick: number;
  kickAge: number;
  /** Damped harmonic spring pulse for tactile camera punch */
  kickRecoil: number;
  snare: number;
  snareAge: number;
  timpani: number;
  crash: number;
  hihat: number;
  hihatCount: number;
  pianoEnergy: number;
  pianoNotes: ActiveNote[];
  bassEnergy: number;
  bassPitch: number;
  choirEnergy: number;
  choirNotes: ActiveNote[];
  stringsEnergy: number;
  stringStab: number;
  stringNotes: ActiveNote[];
  totalEnergy: number;
  /** Primary active lyric line */
  activeLine: LyricLine | null;
  activeLineIndex: number;
  activeLineAlpha: number;
  activeLineEnter: number; // 0..1 fast arrival right at onset
  activeLineExit: number;  // 0..1 fast departure right at holdEnd
  activeLineAge: number;   // seconds since line.start
  activeLineSpan: number;  // total vocal duration line.end - line.start
  activeWords: WordRenderState[];
  /** Previous line with smooth velocity exit progress (0 = just left, 1 = gone) */
  prevLine: LyricLine | null;
  prevLineAlpha: number;
  prevLineExit: number;
  nextLine: LyricLine | null;
  /** Bridge dual-line duel tracking (lines 46..53) */
  bridgeMarxLine: LyricLine | null;
  bridgeMarxAlpha: number;
  bridgeMarxWords: WordRenderState[];
  bridgeDmitriLine: LyricLine | null;
  bridgeDmitriAlpha: number;
  bridgeDmitriWords: WordRenderState[];
  /** -1 = Marx expands right, 0 = 50/50 equilibrium, +1 = Dmitri expands left */
  bridgeSpeakerBias: number;
  bridgeActiveSpeaker: 'marx' | 'dmitri' | 'both';
}

function upperBoundNotes(notes: MidiNoteTuple[], t: number): number {
  let lo = 0;
  let hi = notes.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (notes[mid][0] <= t) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

function clamp01(v: number): number {
  return v < 0 ? 0 : v > 1 ? 1 : v;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  if (edge1 <= edge0) return x >= edge1 ? 1 : 0;
  const t = clamp01((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

// Pre-split any fused multi-word Suno tokens (e.g. "theorem, can't", "zerlegt, Bakunin, Dühring,")
// proportionally by character length + natural comma/period breath weight.
function splitFusedWords(rawWords: WordTuple[]): WordTuple[] {
  const out: WordTuple[] = [];
  for (const [text, ws, we] of rawWords) {
    const parts = text.trim().split(/\s+/).filter(Boolean);
    if (parts.length <= 1) {
      if (parts.length === 1) out.push([parts[0], ws, we]);
      continue;
    }
    const span = Math.max(0.08, we - ws);
    const weights = parts.map((p, idx) => {
      const base = Math.max(1.8, p.replace(/[.,!?;:…"'—–-]/g, '').length);
      // Slight breath gap attached to punctuation mid-token
      const pause = idx < parts.length - 1 && /[.!?]$/.test(p) ? 3.2 : idx < parts.length - 1 && /[,;:]$/.test(p) ? 1.8 : 0;
      return { base, pause, total: base + pause };
    });
    const sum = weights.reduce((a, b) => a + b.total, 0);
    let cursor = ws;
    for (let i = 0; i < parts.length; i++) {
      const wSpeak = (weights[i].base / sum) * span;
      const wTotal = (weights[i].total / sum) * span;
      const s0 = cursor;
      const e0 = i === parts.length - 1 ? we : Math.min(we, s0 + Math.max(0.05, wSpeak));
      out.push([parts[i], s0, e0]);
      cursor += wTotal;
    }
  }
  return out;
}

const ATOMIC_WORDS: WordTuple[][] = LYRIC_LINES.map((ln) => splitFusedWords(ln.words));

// Pre-split drum arrays once at module init
const KICKS: MidiNoteTuple[] = [];
const SNARES: MidiNoteTuple[] = [];
const TIMPANI: MidiNoteTuple[] = [];
const HIHATS: MidiNoteTuple[] = [];
const CRASHES: MidiNoteTuple[] = [];

for (const n of MIDI_TRACKS.drums) {
  const p = n[2];
  if (p === 36) KICKS.push(n);
  else if (p === 38) SNARES.push(n);
  else if (p === 41 || p === 50) TIMPANI.push(n);
  else if (p === 42) HIHATS.push(n);
  else if (p === 49) CRASHES.push(n);
}

// Compute exact hold windows once per line for crisp, pause-honoring choreography
const LINE_WINDOWS: Array<{ leadStart: number; holdEnd: number }> = LYRIC_LINES.map((ln, i) => {
  const nextStart = i + 1 < LYRIC_LINES.length ? LYRIC_LINES[i + 1].start : SONG_DURATION;
  const gapAfter = Math.max(0, nextStart - ln.end);
  const leadIn =
    ln.id === 0 || ln.id === 2 || ln.id === 12 || ln.id === 20 || ln.id === 36 || ln.id === 62
      ? 0.16
      : 0.08;

  // Custom musical breath holds honoring real orchestral pockets
  let hold = 0.22;
  if (ln.id === 0) hold = Math.min(gapAfter - 0.18, 2.25);       // lingers over timpani roll 13.54s
  else if (ln.id === 1) hold = 1.65;                              // hands cleanly into 20.35s prelude build
  else if (ln.id === 11) hold = Math.min(gapAfter - 0.12, 2.25);  // holds "KEIN PLATZ." across 2.41s vacuum
  else if (ln.id === 45) hold = Math.min(gapAfter - 0.12, 1.05);  // holds "Fluch." into bridge drop
  else if (ln.id >= 66 && ln.id <= 68) hold = Math.max(0.2, gapAfter - 0.1); // full 5.45s cathedral breath!
  else if (ln.id === 69) hold = 2.65;                             // dissolves gently into foghorn outro
  else hold = Math.min(0.45, Math.max(0.01, gapAfter - 0.04));

  return {
    leadStart: ln.start - leadIn,
    holdEnd: Math.min(nextStart - 0.01, ln.end + hold),
  };
});

function sampleTransient(
  notes: MidiNoteTuple[],
  t: number,
  decaySec: number,
  lookbackCount = 4
): { energy: number; age: number } {
  const idx = upperBoundNotes(notes, t);
  if (idx === 0) return { energy: 0, age: 99 };
  const latestAge = t - notes[idx - 1][0];
  let best = 0;
  const startIdx = Math.max(0, idx - lookbackCount);
  for (let i = idx - 1; i >= startIdx; i--) {
    const dt = t - notes[i][0];
    if (dt > decaySec * 4) break;
    const e = notes[i][3] * Math.exp(-dt / decaySec);
    if (e > best) best = e;
  }
  return { energy: clamp01(best * 1.28), age: latestAge };
}

function sampleMelodicTrack(
  notes: MidiNoteTuple[],
  t: number,
  minPitch: number,
  maxPitch: number,
  tailSec: number,
  maxOut: number,
  lookbackWindowSec = 4.2
): { energy: number; stab: number; active: ActiveNote[] } {
  const idx = upperBoundNotes(notes, t);
  const active: ActiveNote[] = [];
  let sumEnergy = 0;
  let maxStab = 0;
  const span = Math.max(1, maxPitch - minPitch);

  for (let i = idx - 1; i >= 0; i--) {
    const [ns, ne, pitch, vel] = notes[i];
    const age = t - ns;
    if (age > lookbackWindowSec) break;
    const isSustained = t <= ne;
    const sinceEnd = t - ne;
    if (!isSustained && sinceEnd > tailSec) continue;

    const decay = isSustained
      ? Math.max(0.35, Math.exp(-age / Math.max(0.9, tailSec * 2.2)))
      : Math.exp(-sinceEnd / Math.max(0.08, tailSec * 0.45));

    const env = clamp01(decay * vel * 1.45);
    sumEnergy += env * 0.42;

    if (age < 0.22) {
      const s = vel * Math.exp(-age / 0.08) * 1.55;
      if (s > maxStab) maxStab = s;
    }

    if (active.length < maxOut) {
      active.push({
        pitch,
        normPitch: clamp01((pitch - minPitch) / span),
        velocity: vel,
        age,
        duration: Math.max(0.05, ne - ns),
        decay: env,
        isSustained,
      });
    }
  }

  return { energy: clamp01(sumEnergy), stab: clamp01(maxStab), active };
}

function sampleWaveform(t: number): number {
  const n = WAVEFORM_DATA.length;
  const f = clamp01(t / SONG_DURATION) * (n - 1);
  const i0 = Math.floor(f);
  const i1 = Math.min(n - 1, i0 + 1);
  const raw = WAVEFORM_DATA[i0] + (WAVEFORM_DATA[i1] - WAVEFORM_DATA[i0]) * (f - i0);
  return clamp01(raw / 0.7756);
}

function computePolarity(t: number): number {
  if (t < 15) return -0.35 + smoothstep(0, 15, t) * 0.4;
  if (t < 31.5) return 0.05 + smoothstep(15, 24, t) * 0.42 - smoothstep(28.5, 31.5, t) * 1.25;
  if (t < 61.5) {
    const iceFlash = t > 37 && t < 40 ? 0.65 * Math.sin(((t - 37) / 3) * Math.PI) : 0;
    const blueEncroach = smoothstep(56.2, 61.5, t) * 0.9;
    return -0.82 + iceFlash + blueEncroach;
  }
  if (t < 84.2) return 0.42;
  if (t < 116.4) return 0.94;
  if (t < 127.2) return 0.28 - smoothstep(123.2, 127.2, t) * 1.05;
  if (t < 156.0) return -0.98;
  if (t < 177.2) return 0;
  if (t < 198.2) return 0.86;
  if (t < 231.6) return 0.35;
  return 0.52;
}

function findAct(t: number): { act: SongAct; index: number; progress: number } {
  for (let i = 0; i < SONG_ACTS.length; i++) {
    const a = SONG_ACTS[i];
    if (t < a.end || i === SONG_ACTS.length - 1) {
      return { act: a, index: i, progress: clamp01((t - a.start) / Math.max(0.001, a.end - a.start)) };
    }
  }
  const last = SONG_ACTS[SONG_ACTS.length - 1];
  return { act: last, index: SONG_ACTS.length - 1, progress: 1 };
}

function buildWordStates(lineId: number, t: number): WordRenderState[] {
  const atoms = ATOMIC_WORDS[lineId] ?? [];
  return atoms.map(([text, ws, we]) => {
    const span = Math.max(0.055, we - ws);
    const prog = clamp01((t - ws) / span);
    return {
      text,
      start: ws,
      end: we,
      progress: prog,
      sinceStart: t - ws,
      isActive: t >= ws - 0.03 && t <= we + 0.04,
      isPast: t > we + 0.03,
    };
  });
}

export function getAtomicWordsForLine(lineId: number): WordTuple[] {
  return ATOMIC_WORDS[lineId] ?? [];
}

// 88 BPM exact grid anchored to Verse 1 drop (31.865s)
const BEAT_SEC = 60 / 88; // 0.6818s

export function sampleMusicState(rawTime: number): SampledMusicState {
  const t = Math.max(0, Math.min(SONG_DURATION, rawTime));
  const { act, index: actIndex, progress: actProgress } = findAct(t);

  const relBeats = (t - 31.865) / BEAT_SEC;
  const beatPhase = ((relBeats % 1) + 1) % 1;
  const barIndex = Math.floor(relBeats / 4);

  const kickS = sampleTransient(KICKS, t, 0.14);
  const snareS = sampleTransient(SNARES, t, 0.10);
  const timpaniS = sampleTransient(TIMPANI, t, 0.38);
  const crashS = sampleTransient(CRASHES, t, 1.25);
  const hihatS = sampleTransient(HIHATS, t, 0.055);
  const hihatCount = upperBoundNotes(HIHATS, t);

  // Tactile damped harmonic spring recoil triggered on kick
  const kickRecoil =
    kickS.age < 0.45
      ? Math.exp(-kickS.age * 9.5) * Math.cos(kickS.age * 22) * kickS.energy
      : 0;

  const pianoS = sampleMelodicTrack(MIDI_TRACKS.piano, t, 29, 84, 0.9, 12, 2.8);
  const bassS = sampleMelodicTrack(MIDI_TRACKS.bass, t, 29, 42, 0.5, 3, 2.4);
  const choirS = sampleMelodicTrack(MIDI_TRACKS.choir, t, 34, 66, 0.8, 10, 3.0);
  const stringsS = sampleMelodicTrack(MIDI_TRACKS.strings, t, 39, 82, 0.52, 10, 2.5);

  const waveAmp = sampleWaveform(t);
  const totalEnergy = clamp01(
    waveAmp * 0.38 +
    kickS.energy * 0.28 +
    snareS.energy * 0.16 +
    choirS.energy * 0.22 +
    stringsS.energy * 0.18 +
    timpaniS.energy * 0.26
  );

  // Locate active line + outgoing prevLine for continuous overlapping MG motion
  let activeLine: LyricLine | null = null;
  let activeLineIndex = -1;
  let activeLineAlpha = 0;
  let activeLineEnter = 1;
  let activeLineExit = 0;
  let prevLine: LyricLine | null = null;
  let prevLineAlpha = 0;
  let prevLineExit = 1;
  let nextLine: LyricLine | null = null;

  for (let i = 0; i < LYRIC_LINES.length; i++) {
    const ln = LYRIC_LINES[i];
    const win = LINE_WINDOWS[i];
    if (t >= win.leadStart && t <= win.holdEnd) {
      activeLine = ln;
      activeLineIndex = i;
      const enterDur = ln.id <= 1 || ln.id >= 66 ? 0.48 : 0.22;
      activeLineEnter = clamp01((t - win.leadStart) / enterDur);
      const exitDur = ln.id <= 1 || ln.id === 11 || ln.id >= 66 ? 0.52 : 0.16;
      const exitStart = Math.max(ln.start + 0.2, win.holdEnd - exitDur);
      activeLineExit = win.holdEnd > exitStart ? clamp01((t - exitStart) / exitDur) : 0;
      activeLineAlpha = clamp01(smoothstep(0, 0.85, activeLineEnter) * (1 - smoothstep(0, 1, activeLineExit)));

      if (i > 0) {
        prevLine = LYRIC_LINES[i - 1];
        const dtPrev = t - prevLine.end;
        if (dtPrev >= 0 && dtPrev < 0.42 && prevLine.act === ln.act) {
          prevLineExit = clamp01(dtPrev / 0.42);
          prevLineAlpha = (1 - prevLineExit) * (1 - prevLineExit) * 0.55;
        }
      }
      if (i + 1 < LYRIC_LINES.length) nextLine = LYRIC_LINES[i + 1];
      break;
    }
  }

  // Bridge dual-line duel tracking (lines 46..53, 156.28..177.28s)
  let bridgeMarxLine: LyricLine | null = null;
  let bridgeMarxAlpha = 0;
  let bridgeMarxWords: WordRenderState[] = [];
  let bridgeDmitriLine: LyricLine | null = null;
  let bridgeDmitriAlpha = 0;
  let bridgeDmitriWords: WordRenderState[] = [];
  let bridgeSpeakerBias = 0;
  let bridgeActiveSpeaker: 'marx' | 'dmitri' | 'both' = 'marx';

  if (t >= 155.8 && t <= 178.0) {
    for (let i = 46; i <= 53; i++) {
      const ln = LYRIC_LINES[i];
      if (t >= ln.start - 0.14) {
        const isCurrent = t <= ln.end + 0.55;
        const fi = smoothstep(ln.start - 0.14, ln.start + 0.1, t);
        const fo = 1 - smoothstep(176.7, 177.6, t);
        if (ln.speaker === 'marx') {
          bridgeMarxLine = ln;
          bridgeMarxAlpha = fi * fo * (isCurrent ? 1 : 0.34);
          bridgeMarxWords = buildWordStates(ln.id, t);
          if (isCurrent) bridgeActiveSpeaker = 'marx';
        } else {
          bridgeDmitriLine = ln;
          bridgeDmitriAlpha = fi * fo * (isCurrent ? 1 : 0.34);
          bridgeDmitriWords = buildWordStates(ln.id, t);
          if (isCurrent) bridgeActiveSpeaker = 'dmitri';
        }
      }
    }
    if (t >= 175.65) bridgeActiveSpeaker = 'both';

    // Crisp whip cues holding on the active speaker, snapping dead center at 175.65s ("Вы и я.")
    const cues: Array<[number, number]> = [
      [155.8, 0.0],
      [156.18, -0.88], // Marx: Produktionsmittel?
      [158.78, 0.88],  // Dmitri: создал их.
      [161.62, -0.92], // Marx: Märchen!
      [164.26, 0.92],  // Dmitri: сказка.
      [167.12, -0.96], // Marx: Geschichte!
      [169.72, 0.96],  // Dmitri: не судья.
      [172.36, -0.80], // Marx: Wer richtet?
      [174.56, 0.80],  // Dmitri: Каждый сам.
      [175.65, 0.0],   // "Вы и я." -> dead center 50/50 lock!
    ];
    let curBias = 0;
    for (let k = 1; k < cues.length; k++) {
      const [cueT, targetV] = cues[k];
      const prevV = cues[k - 1][1];
      if (t < cueT) break;
      const trans = clamp01((t - cueT) / 0.28);
      // Fast expo-like whip curve for razor courtroom snap
      const ease = 1 - Math.pow(1 - trans, 4);
      curBias = prevV + (targetV - prevV) * ease;
    }
    bridgeSpeakerBias = curBias;
  }

  return {
    t,
    progress: clamp01(t / SONG_DURATION),
    act,
    actIndex,
    actProgress,
    beatPhase,
    barIndex,
    polarity: act.id === 'bridge' ? bridgeSpeakerBias * 0.9 : computePolarity(t),
    waveAmp,
    kick: kickS.energy,
    kickAge: kickS.age,
    kickRecoil,
    snare: snareS.energy,
    snareAge: snareS.age,
    timpani: timpaniS.energy,
    crash: crashS.energy,
    hihat: hihatS.energy,
    hihatCount,
    pianoEnergy: pianoS.energy,
    pianoNotes: pianoS.active,
    bassEnergy: bassS.energy,
    bassPitch: bassS.active[0]?.normPitch ?? 0.3,
    choirEnergy: choirS.energy,
    choirNotes: choirS.active,
    stringsEnergy: stringsS.energy,
    stringStab: stringsS.stab,
    stringNotes: stringsS.active,
    totalEnergy,
    activeLine,
    activeLineIndex,
    activeLineAlpha,
    activeLineEnter,
    activeLineExit,
    activeLineAge: activeLine ? t - activeLine.start : 0,
    activeLineSpan: activeLine ? Math.max(0.25, activeLine.end - activeLine.start) : 1,
    activeWords: activeLine ? buildWordStates(activeLine.id, t) : [],
    prevLine,
    prevLineAlpha,
    prevLineExit,
    nextLine,
    bridgeMarxLine,
    bridgeMarxAlpha,
    bridgeMarxWords,
    bridgeDmitriLine,
    bridgeDmitriAlpha,
    bridgeDmitriWords,
    bridgeSpeakerBias,
    bridgeActiveSpeaker,
  };
}

export function formatTimecode(sec: number, showTenths = false): string {
  const s = Math.max(0, sec);
  const mins = Math.floor(s / 60);
  const rem = s - mins * 60;
  const whole = Math.floor(rem);
  const base = `${String(mins).padStart(2, '0')}:${String(whole).padStart(2, '0')}`;
  if (!showTenths) return base;
  const tenths = Math.floor((rem - whole) * 10);
  return `${base}.${tenths}`;
}
