import { FILM_LENGTH, INTRO, SCENE_LENGTH } from '../beat/timeline';
import { drum, fmNote, frequency, impulse, noiseBed, note, Timbre } from './synth';

const RATE = 32000;
const TAPE_RATE = 0.7937;
const MELODY: { beat: number; midi: number; length: number }[] = [
  { beat: 0, midi: 74, length: 0.9 }, { beat: 1, midi: 77, length: 0.45 },
  { beat: 1.5, midi: 81, length: 0.93 }, { beat: 2.5, midi: 77, length: 0.45 },
  { beat: 3, midi: 76, length: 0.95 }, { beat: 4, midi: 74, length: 0.43 },
  { beat: 4.5, midi: 77, length: 0.43 }, { beat: 5, midi: 79, length: 0.9 },
  { beat: 6, midi: 81, length: 0.45 }, { beat: 6.5, midi: 84, length: 0.43 },
  { beat: 7, midi: 81, length: 0.92 }, { beat: 8, midi: 82, length: 0.68 },
  { beat: 8.75, midi: 81, length: 0.65 }, { beat: 9.5, midi: 79, length: 0.44 },
  { beat: 10, midi: 77, length: 0.68 }, { beat: 10.75, midi: 76, length: 0.44 },
  { beat: 11.25, midi: 74, length: 0.62 },
];

const PITCHES: Timbre[] = [
  'voice', 'harp', 'bell', 'pipa', 'guqin', 'flute', 'ocarina', 'sitar', 'xiao', 'gamelan',
  'shamisen', 'strings', 'strings', 'piano', 'sine', 'chipA', 'chime', 'synth', 'synth', 'piano',
];

function applyScore(ctx: OfflineAudioContext, tape: AudioBuffer) {
  const output = ctx.createGain();
  output.gain.value = 1.24;
  const compressor = ctx.createDynamicsCompressor();
  compressor.threshold.value = -11;
  compressor.knee.value = 9;
  compressor.ratio.value = 3.5;
  compressor.attack.value = 0.006;
  compressor.release.value = 0.28;
  output.connect(compressor).connect(ctx.destination);

  const intro = ctx.createGain(); intro.gain.value = 0.8; intro.connect(output);
  for (const midi of [38, 45, 50, 53]) note(ctx, intro, 0.05, 3.9, midi, 'strings', 0.031);
  for (const [time, pitch] of [[0.15, 62], [1.05, 69], [2.02, 65], [3.05, 64]]) {
    note(ctx, intro, time, 1.2, pitch, 'organ', 0.035);
  }
  note(ctx, intro, 4.0, 0.85, 50, 'strings', 0.075);
  drum(ctx, intro, 4, 'gong', 0.045);

  for (let scene = 0; scene < 20; scene++) {
    const start = INTRO + scene * SCENE_LENGTH;
    const bus = ctx.createGain();
    bus.gain.setValueAtTime(0.0001, start);
    bus.gain.linearRampToValueAtTime(0.98, start + 0.11);
    bus.gain.setValueAtTime(0.98, start + 5.74);
    bus.gain.linearRampToValueAtTime(0.0001, start + 6.01);
    bus.connect(output);

    if (scene === 17) {
      scheduleTape(ctx, bus, tape, start);
      continue;
    }

    const lead = PITCHES[scene];
    const smallRegister = scene === 4 || scene === 8 ? -12 : 0;
    for (const [i, entry] of MELODY.entries()) {
      const at = start + entry.beat * 0.5;
      let pitch = entry.midi + smallRegister;
      if (scene === 12 && i >= 7 && i <= 10) pitch += i % 2 ? 1 : -1;
      const length = entry.length * 0.5;
      note(ctx, bus, at, length, pitch, lead,
        scene === 14 ? 0.067 : scene === 15 ? 0.043 : lead === 'strings' ? 0.042 : 0.066);
      if (scene === 11 || scene === 12) note(ctx, bus, at + 0.012, length, pitch - 12, 'strings', 0.018, -8);
      if (scene === 15 && i % 2 === 0) note(ctx, bus, at, length * 0.65, pitch - 12, 'chipB', 0.02);
    }

    // The same harmonic turn survives changes of material and orchestration.
    const chords = [
      [50, 53, 57, 64], [46, 50, 53, 57], [43, 46, 50, 53], [45, 49, 52, 55],
    ];
    for (let bar = 0; bar < 3; bar++) {
      const chord = chords[bar];
      const at = start + bar * 2;
      if (scene === 15) {
        note(ctx, bus, at, 1.77, chord[0] - 12, 'triangle', 0.053);
        for (let n = 0; n < 4; n++) note(ctx, bus, at + n * 0.5, 0.44, chord[n] + 12, 'chipB', 0.021);
      } else {
        const pad: Timbre = scene === 13 ? 'organ' : scene < 11 ? scene === 2 || scene === 9 ? 'bell' : 'guqin' : scene === 19 ? 'synth' : 'strings';
        for (const pitch of chord) note(ctx, bus, at, scene < 11 ? 0.87 : 1.75, pitch, pad, scene < 11 ? 0.014 : 0.016);
        const bass: Timbre = scene === 14 ? 'sine' : 'triangle';
        note(ctx, bus, at, 0.9, chord[0] - 12, bass, 0.043);
        note(ctx, bus, at + 1, 0.62, chord[2] - 12, bass, 0.029);
      }
    }
    if (scene !== 8 && scene !== 4 && scene !== 13) {
      for (let beat = 0; beat < 12; beat++) {
        const at = start + beat * 0.5;
        const kind = scene === 2 || scene === 9 ? 'gong' : scene === 6 ? 'wood' : scene === 15 ? 'kick' : scene === 16 ? 'hat' : scene >= 18 ? 'kick' : 'hand';
        if (beat % 2 === 0) drum(ctx, bus, at, kind, scene === 15 ? 0.049 : beat % 4 === 0 ? 0.044 : 0.027);
        if (scene === 15) drum(ctx, bus, at + 0.25, 'hat', 0.022);
        if (scene === 16 && beat % 2) note(ctx, bus, at, 0.16, 90, 'chime', 0.014);
        if (scene >= 18 && beat % 4 === 2) drum(ctx, bus, at, 'snare', 0.034);
      }
    }
    if (scene === 0) {
      // A wordless synthesized vowel, never a sampled or synthesized spoken line.
      for (let b = 0; b < 3; b++) note(ctx, bus, start + b * 2 + 0.15, 1.4, 62 + (b % 2) * 3, 'voice', 0.026);
    }
    if (scene === 5) drum(ctx, bus, start + 2.8, 'gong', 0.07);
    if (scene === 12) {
      const scream = ctx.createOscillator(); const amp = ctx.createGain();
      scream.type = 'sawtooth';
      scream.frequency.setValueAtTime(650, start + 2.3);
      scream.frequency.exponentialRampToValueAtTime(1110, start + 2.85);
      scream.frequency.exponentialRampToValueAtTime(495, start + 3.28);
      amp.gain.setValueAtTime(0.0001, start + 2.3);
      amp.gain.linearRampToValueAtTime(0.038, start + 2.78);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + 3.3);
      scream.connect(amp).connect(bus);
      scream.start(start + 2.3); scream.stop(start + 3.32);
    }
    if (scene === 13) {
      for (const pitch of [38, 45, 50]) note(ctx, bus, start + 0.05, 5.3, pitch, 'organ', 0.029);
    }
    if (scene === 14) {
      const wobble = ctx.createOscillator(); const amp = ctx.createGain();
      wobble.type = 'sine'; wobble.frequency.value = 211;
      wobble.frequency.setValueAtTime(211, start + 2.2);
      wobble.frequency.exponentialRampToValueAtTime(864, start + 2.7);
      wobble.frequency.exponentialRampToValueAtTime(211, start + 3.24);
      amp.gain.setValueAtTime(0.0001, start + 2.2);
      amp.gain.linearRampToValueAtTime(0.048, start + 2.55);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + 3.3);
      wobble.connect(amp).connect(bus); wobble.start(start + 2.2); wobble.stop(start + 3.31);
      noiseBed(ctx, bus, start, 6, 0.0032, 180);
    }
    if (scene === 15) {
      note(ctx, bus, start + 3.55, 0.17, 91, 'chipA', 0.082);
      for (const [k, midi] of [81, 86, 93].entries()) note(ctx, bus, start + 3.72 + k * 0.12, 0.18, midi, 'chipA', 0.059);
    }
    if (scene === 16) {
      drum(ctx, bus, start + 2.5, 'ring', 0.062);
      for (let i = 0; i < 3; i++) note(ctx, bus, start + i * 2 + 0.25, 0.25, 86, 'chime', 0.034);
    }
    if (scene === 19) for (const pitch of [62, 65, 69]) note(ctx, bus, start + 0.03, 4.6, pitch, 'piano', 0.022);
  }

  // Chain clicks and picture-frame impacts are a recurring percussion line.
  for (let s = 5; s < 125; s += 1) drum(ctx, output, s + 0.34, 'chain', 0.006);
  for (let boundary = 5; boundary <= 125; boundary += 6) {
    drum(ctx, output, boundary, 'wood', 0.046);
    if (boundary === 89) drum(ctx, output, boundary, 'ring', 0.17);
  }

  const outroStart = INTRO + SCENE_LENGTH * 20;
  const tutti = ctx.createGain();
  tutti.gain.setValueAtTime(0.57, outroStart);
  tutti.gain.setValueAtTime(0.57, outroStart + 3.2);
  tutti.gain.linearRampToValueAtTime(0.12, outroStart + 6.7);
  tutti.gain.linearRampToValueAtTime(0.0001, outroStart + 9.0);
  tutti.connect(output);
  const colors: Timbre[] = ['harp', 'bell', 'pipa', 'flute', 'gamelan', 'shamisen', 'strings', 'synth'];
  for (const [i, item] of MELODY.entries()) {
    if (item.beat > 7.8) continue;
    const at = outroStart + item.beat * 0.5;
    for (let v = 0; v < colors.length; v++) {
      note(ctx, tutti, at + (v % 3) * 0.009, item.length * 0.5, item.midi - (v % 3 === 0 ? 12 : 0), colors[v], 0.013);
    }
    if (i % 3 === 0) drum(ctx, tutti, at, 'gong', 0.041);
  }
  for (const midi of [38, 45, 50]) note(ctx, tutti, outroStart, 7.5, midi, 'strings', 0.028);
  for (const shot of [4, 6, 8]) drum(ctx, output, outroStart + shot, 'wood', 0.075);
  drum(ctx, output, 136.56, 'ring', 0.2);
}

async function renderTape(): Promise<AudioBuffer> {
  const tempo = 151.2;
  const beat = 60 / tempo;
  const originalLength = (12 * beat) + 1.22;
  const ctx = new OfflineAudioContext(2, Math.ceil(originalLength * RATE), RATE);
  const bus = ctx.createGain(); bus.gain.value = 0.76; bus.connect(ctx.destination);
  const chordNotes = [
    [54, 57, 61, 64, 68], // F# minor ninth
    [47, 51, 54, 58], // B major seventh
    [50, 54, 57, 61], // D major seventh
  ];
  for (let bar = 0; bar < 3; bar++) {
    const at = bar * 4 * beat;
    for (const midi of chordNotes[bar]) fmNote(ctx, bus, at, beat * 3.7, midi, 0.027, 'epiano');
    for (let j = 0; j < 4; j++) {
      const pitch = chordNotes[bar][j % chordNotes[bar].length] - 12;
      fmNote(ctx, bus, at + j * beat, beat * 0.87, pitch, 0.053, 'epiano', j ? pitch - 2 : pitch);
    }
  }
  let previous = 78;
  for (const entry of MELODY) {
    const pitch = entry.midi + 4;
    fmNote(ctx, bus, entry.beat * beat + 0.03, entry.length * beat * 0.88, pitch, 0.047, 'sax', previous);
    previous = pitch;
  }
  for (let b = 0; b < 12; b++) {
    const at = b * beat;
    const root = chordNotes[Math.floor(b / 4)][0] - 24;
    fmNote(ctx, bus, at, beat * 0.85, root + (b % 4 === 3 ? 7 : 0), 0.07, 'epiano', root - 2);
    if (b % 4 === 0) drum(ctx, bus, at, 'kick', 0.074);
    if (b % 4 === 2) drum(ctx, bus, at, 'snare', 0.055);
    drum(ctx, bus, at + beat * 0.5, 'hat', 0.018);
  }
  return ctx.startRendering();
}

function scheduleTape(ctx: OfflineAudioContext, bus: GainNode, tape: AudioBuffer, start: number) {
  const dry = ctx.createGain();
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass'; filter.frequency.value = 3900; filter.Q.value = 0.7;
  const reverb = ctx.createConvolver(); reverb.buffer = impulse(ctx, 3.7);
  const wet = ctx.createGain(); wet.gain.value = 0.47;
  const tapeBus = ctx.createGain();
  tapeBus.gain.value = 0.8;
  tapeBus.connect(filter);
  filter.connect(dry).connect(bus);
  filter.connect(reverb).connect(wet).connect(bus);
  const base = ctx.createBufferSource(); base.buffer = tape;
  base.playbackRate.setValueAtTime(1, start);
  base.playbackRate.linearRampToValueAtTime(TAPE_RATE, start + 0.63);
  base.playbackRate.setValueAtTime(TAPE_RATE, start + 5.5);
  base.playbackRate.linearRampToValueAtTime(1, start + 5.94);
  const mainGain = ctx.createGain();
  mainGain.gain.setValueAtTime(1, start);
  mainGain.gain.setValueAtTime(1, start + 2.48);
  mainGain.gain.linearRampToValueAtTime(0.0001, start + 2.53);
  mainGain.gain.setValueAtTime(0.0001, start + 3.43);
  mainGain.gain.linearRampToValueAtTime(1, start + 3.51);
  base.connect(mainGain).connect(tapeBus);
  const wow = ctx.createOscillator(); const depth = ctx.createGain();
  wow.frequency.value = 0.5; depth.gain.value = 8.5;
  wow.connect(depth).connect(base.detune); wow.start(start); wow.stop(start + 6.01);
  base.start(start); base.stop(start + 6.01);
  // Four repeated quarter-second slices are the half-beat tape skip.
  for (let i = 0; i < 4; i++) {
    const slice = ctx.createBufferSource(); slice.buffer = tape;
    slice.playbackRate.value = TAPE_RATE;
    slice.connect(tapeBus);
    slice.start(start + 2.5 + i * 0.25, 2.02);
    slice.stop(start + 2.5 + (i + 1) * 0.25);
  }
  noiseBed(ctx, bus, start, 5.99, 0.0035, 1300);
}

let shared: Promise<AudioBuffer> | null = null;

export function renderSoundtrack(): Promise<AudioBuffer> {
  if (!shared) {
    shared = (async () => {
      const tape = await renderTape();
      const ctx = new OfflineAudioContext(2, Math.ceil(FILM_LENGTH * RATE), RATE);
      applyScore(ctx, tape);
      return ctx.startRendering();
    })().catch((error) => { shared = null; throw error; });
  }
  return shared;
}

export function encodeWav(buffer: AudioBuffer): Uint8Array {
  const channels = Math.min(2, buffer.numberOfChannels);
  const samples = buffer.length;
  const bytes = new Uint8Array(44 + samples * channels * 2);
  const view = new DataView(bytes.buffer);
  const write = (offset: number, text: string) => {
    for (let i = 0; i < text.length; i++) view.setUint8(offset + i, text.charCodeAt(i));
  };
  write(0, 'RIFF'); view.setUint32(4, bytes.length - 8, true);
  write(8, 'WAVE'); write(12, 'fmt ');
  view.setUint32(16, 16, true); view.setUint16(20, 1, true);
  view.setUint16(22, channels, true); view.setUint32(24, buffer.sampleRate, true);
  view.setUint32(28, buffer.sampleRate * channels * 2, true);
  view.setUint16(32, channels * 2, true); view.setUint16(34, 16, true);
  write(36, 'data'); view.setUint32(40, samples * channels * 2, true);
  let index = 44;
  const data = Array.from({ length: channels }, (_, i) => buffer.getChannelData(i));
  for (let i = 0; i < samples; i++) {
    for (let channel = 0; channel < channels; channel++) {
      const value = Math.max(-1, Math.min(1, data[channel][i]));
      view.setInt16(index, value < 0 ? value * 32768 : value * 32767, true);
      index += 2;
    }
  }
  return bytes;
}

export function audioReport(buffer: AudioBuffer) {
  let peak = 0;
  let clipped = 0;
  let square = 0;
  const data = buffer.getChannelData(0);
  for (let i = 0; i < data.length; i++) {
    const value = Math.abs(data[i]);
    peak = Math.max(peak, value);
    square += value * value;
    if (value >= 0.999) clipped++;
  }
  return { seconds: buffer.duration, sampleRate: buffer.sampleRate, peak, rms: Math.sqrt(square / data.length), clipped };
}

export function pitchCorrectionProof() {
  return { sourceBpm: 151.2, playbackRate: TAPE_RATE, finalBpm: 151.2 * TAPE_RATE, semitones: 12 * Math.log2(TAPE_RATE), a4: frequency(69) };
}