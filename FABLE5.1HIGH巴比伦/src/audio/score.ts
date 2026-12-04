import { Mix, SR, pluck, flute, drum, drone, chime, makeReverb, setSeed } from "./dsp";

export const MUSIC_LEN = 158; // seconds incl. tail

// D hijaz (Phrygian dominant): D Eb F# G A Bb C
const SCALE = [0, 1, 4, 5, 7, 8, 10];
const D3 = 146.832;
export function degFreq(deg: number, base = D3): number {
  const oct = Math.floor(deg / 7);
  const st = SCALE[((deg % 7) + 7) % 7] + oct * 12;
  return base * Math.pow(2, st / 12);
}

type NoteEv = { t: number; kind: "pluck" | "flute" | "drum" | "chime" | "drone"; freq?: number; dur: number; vel: number; pan: number; extra?: string | number };

export async function renderScore(onProgress: (p: number, label: string) => void): Promise<{ L: Float32Array; R: Float32Array }> {
  setSeed(777);
  const mix = new Mix(MUSIC_LEN);
  const ev: NoteEv[] = [];
  const BPM = 66;
  const beat = 60 / BPM;

  // ---------- helpers ----------
  const P = (t: number, deg: number, dur: number, vel: number, pan = 0, base = D3) => ev.push({ t, kind: "pluck", freq: degFreq(deg, base), dur, vel, pan });
  const F = (t: number, deg: number, dur: number, vel: number, pan = 0.15) => ev.push({ t, kind: "flute", freq: degFreq(deg, D3 * 2), dur, vel, pan });
  const D = (t: number, kind: "dum" | "tek" | "slap", vel: number, pan = -0.25) => ev.push({ t, kind: "drum", dur: 0.5, vel, pan, extra: kind });

  /** melody: [deg, beats, vel]; rests have deg = null */
  const melody = (t0: number, notes: ([number | null, number, number?] | [number | null, number])[], voice: "flute" | "pluck", pan = 0.15, legato = 0.95) => {
    let t = t0;
    for (const nn of notes) {
      const [deg, b, v] = nn as [number | null, number, number | undefined];
      if (deg !== null) {
        const d = b * beat * legato;
        if (voice === "flute") F(t, deg, d, v ?? 0.6, pan);
        else P(t, deg, Math.max(1.2, d + 0.8), v ?? 0.6, pan, D3 * 2);
      }
      t += b * beat;
    }
    return t;
  };

  /** arpeggio pattern repeated until t1; pattern degrees per 8th note (null = rest) */
  const arp = (t0: number, t1: number, pattern: (number | null)[], vel: number, pan = -0.2, swing = 0.0) => {
    let t = t0,
      i = 0;
    while (t < t1 - 0.05) {
      const d = pattern[i % pattern.length];
      const sw = i % 2 === 1 ? swing * beat * 0.5 : 0;
      if (d !== null) P(t + sw, d, 1.6, vel * (0.85 + 0.15 * Math.sin(i * 1.3)) * (i % 4 === 0 ? 1.1 : 0.9), pan + Math.sin(i * 0.7) * 0.15);
      t += beat / 2;
      i++;
    }
  };

  /** drum pattern per 8th: 'D' dum, 't' tek, 's' slap, '.' rest */
  const drums = (t0: number, t1: number, pattern: string, vel: number) => {
    let t = t0,
      i = 0;
    while (t < t1 - 0.05) {
      const ch = pattern[i % pattern.length];
      if (ch === "D") D(t, "dum", vel);
      else if (ch === "t") D(t, "tek", vel * 0.8, 0.3);
      else if (ch === "s") D(t, "slap", vel * 0.7, 0.1);
      t += beat / 2;
      i++;
    }
  };

  // ---------- drone (whole piece) ----------
  ev.push({ t: 0.5, kind: "drone", freq: D3 / 2, dur: 146, vel: 0.9, pan: -0.1 });
  ev.push({ t: 0.5, kind: "drone", freq: D3, dur: 146, vel: 0.55, pan: 0.12 });
  ev.push({ t: 28, kind: "drone", freq: degFreq(4, D3), dur: 118, vel: 0.3, pan: 0.3 }); // A

  // ---------- I. blocking in (0–13.5): sparse lyre ----------
  P(1.4, 0, 3, 0.55, -0.1);
  P(4.2, 4, 3, 0.45, 0.1);
  P(6.6, 2, 3, 0.4, -0.2);
  P(8.8, 7, 3, 0.45, 0.2);
  P(10.4, 4, 3, 0.4, 0.0);
  P(12.0, 0, 3, 0.5, -0.1);

  // ---------- II. ziggurat (13.5–27.5): rising arpeggio ----------
  arp(13.6, 27.0, [0, 2, 4, 7, 4, 2, 0, null], 0.42, -0.25);
  P(13.6, -7, 4, 0.5, -0.4);
  P(20.9, -7, 4, 0.5, -0.4);
  // small lyre answer in upper register
  melody(21.0, [[7, 1, 0.5], [9, 1, 0.45], [8, 2, 0.5], [7, 1, 0.42], [11, 3, 0.55]], "pluck", 0.25);

  // ---------- III. gate (27.5–42.5): flute phrase A, soft drum ----------
  arp(27.6, 42.0, [0, 4, 7, 4, 2, 4, 0, 4], 0.38, -0.3);
  drums(27.6, 42.0, "D...t...D.t.t...", 0.32);
  melody(29.0, [[0, 1, 0.55], [1, 0.5, 0.5], [2, 0.5, 0.55], [3, 1, 0.6], [2, 1, 0.55], [1, 0.5, 0.5], [0, 2.5, 0.6], [null, 1], [4, 1, 0.62], [3, 0.5, 0.55], [2, 0.5, 0.55], [1, 1, 0.52], [2, 1, 0.55], [0, 3, 0.62]], "flute");

  // ---------- IV. gardens & river (42.5–53.5): phrase B, flowing ----------
  arp(42.6, 53.2, [7, 4, 2, 4, 0, 4, 2, 4], 0.36, -0.3, 0.12);
  drums(42.6, 53.2, "D.t.t.D.t...D.t.", 0.3);
  melody(43.6, [[7, 1, 0.6], [6, 0.5, 0.55], [5, 0.5, 0.55], [4, 1, 0.6], [5, 1, 0.58], [3, 1, 0.55], [2, 1, 0.55], [1, 0.5, 0.5], [2, 0.5, 0.52], [0, 2, 0.6], [null, 0.5], [4, 0.5, 0.55], [5, 0.5, 0.58], [7, 2, 0.62]], "flute");

  // ---------- V. foreground (53.5–64.5): ostinato + long flute ----------
  arp(53.6, 63.8, [0, 2, 4, 7, 9, 7, 4, 2], 0.4, -0.25);
  drums(53.6, 63.8, "D...t.t.D...t...", 0.3);
  F(55.0, 4, 3.2, 0.5, 0.2);
  F(58.6, 2, 2.4, 0.48, 0.2);
  F(61.2, 0, 3.0, 0.52, 0.2);

  // ---------- VI. transition (64.5–68.5): a breath ----------
  P(64.9, -7, 4, 0.5, -0.3);
  P(65.0, 0, 4, 0.42, -0.1);
  P(65.1, 4, 4, 0.4, 0.1);
  P(65.2, 7, 4, 0.42, 0.3);

  // ---------- VII. sky wash (68.5–79.5): airy, 3/4 feel ----------
  {
    let t = 68.7;
    const pat = [0, 4, 7, 11, 7, 4];
    let i = 0;
    while (t < 79.2) {
      P(t, pat[i % 6], 2.2, 0.36, -0.3 + (i % 6) * 0.1);
      t += beat * 0.75;
      i++;
    }
    F(70.0, 7, 4.0, 0.5, 0.2);
    F(74.6, 8, 1.6, 0.48, 0.2);
    F(76.3, 7, 3.0, 0.5, 0.2);
  }

  // ---------- VIII. washes (79.5–107.5): call and response ----------
  arp(79.6, 100.2, [0, 4, 7, 4, 2, 4, 7, 4], 0.38, -0.3);
  drums(79.6, 107.0, "D.t.t.D.s.t.D.t.", 0.34);
  melody(81.0, [[4, 1, 0.58], [5, 1, 0.58], [7, 1.5, 0.6], [5, 0.5, 0.55], [4, 1, 0.55], [2, 1, 0.55], [1, 1, 0.52], [0, 2, 0.6]], "flute");
  melody(88.5, [[7, 1, 0.5], [8, 1, 0.5], [7, 0.5, 0.5], [5, 0.5, 0.5], [4, 2, 0.55]], "pluck", 0.3);
  melody(92.0, [[9, 1, 0.6], [8, 0.5, 0.56], [7, 0.5, 0.56], [8, 1, 0.58], [7, 1, 0.56], [5, 1, 0.55], [4, 2, 0.58], [null, 1], [2, 1, 0.55], [3, 1, 0.55], [1, 1, 0.52], [0, 3, 0.6]], "flute");
  arp(100.3, 107.0, [0, 2, 4, 7, 9, 7, 4, 2], 0.4, -0.25);
  F(102.0, 4, 2.4, 0.5, 0.2);
  F(104.6, 7, 2.6, 0.52, 0.2);

  // ---------- IX. detail (107.5–138.5): fullest texture ----------
  ev.push({ t: 108.6, kind: "chime", freq: degFreq(14, D3), dur: 5, vel: 0.5, pan: 0.35 });
  arp(107.6, 120.2, [0, 4, 7, 11, 7, 4, 2, 4], 0.42, -0.3);
  drums(107.6, 129.2, "D.t.t.D.t.D.t.s.", 0.36);
  melody(109.4, [[7, 1, 0.6], [8, 0.5, 0.58], [9, 0.5, 0.6], [11, 1.5, 0.64], [9, 0.5, 0.58], [8, 1, 0.56], [7, 1, 0.58], [5, 0.5, 0.52], [7, 0.5, 0.55], [4, 2, 0.6], [null, 0.5], [7, 0.5, 0.55], [8, 0.5, 0.56], [7, 0.5, 0.55], [5, 1, 0.55], [4, 1, 0.55], [2, 1, 0.52], [0, 3, 0.62]], "flute");
  arp(120.3, 129.2, [7, 4, 2, 4, 0, 4, 2, 4], 0.38, -0.3, 0.12);
  melody(121.6, [[4, 1, 0.58], [5, 1, 0.58], [7, 1, 0.6], [8, 1, 0.6], [7, 0.5, 0.56], [5, 0.5, 0.56], [4, 2, 0.6], [null, 1], [2, 1, 0.55], [1, 1, 0.52], [0, 1, 0.55], [-3, 3, 0.6]], "flute");
  arp(129.3, 137.6, [0, 2, 4, 7, 9, 7, 4, 2], 0.4, -0.25);
  drums(129.3, 137.6, "D...t.t.D...t...", 0.3);
  melody(130.4, [[7, 2, 0.6], [9, 1, 0.6], [8, 1, 0.58], [7, 2, 0.6], [4, 1, 0.55], [5, 1, 0.55], [7, 3, 0.62]], "flute");

  // ---------- X. finale (138.5–152): cadence ----------
  melody(138.7, [[11, 0.5, 0.5], [9, 0.5, 0.48], [7, 0.5, 0.48], [4, 0.5, 0.46], [2, 0.5, 0.44], [0, 2, 0.5]], "pluck", 0.1);
  ev.push({ t: 140.4, kind: "chime", freq: degFreq(7, D3 * 2), dur: 6, vel: 0.45, pan: 0.4 });
  ev.push({ t: 142.2, kind: "chime", freq: degFreq(4, D3 * 2), dur: 6, vel: 0.35, pan: -0.3 });
  F(141.4, 4, 2.6, 0.5, 0.2);
  F(144.2, 2, 1.8, 0.48, 0.2);
  F(146.2, 0, 4.5, 0.55, 0.2);
  D(141.4, "dum", 0.3);
  D(146.2, "dum", 0.26);
  P(146.2, -7, 6, 0.55, -0.4);
  P(146.3, 0, 6, 0.45, -0.1);
  P(146.4, 4, 6, 0.42, 0.1);
  P(146.5, 7, 6, 0.42, 0.3);
  P(148.6, 14, 5, 0.35, 0.2);

  // ---------- render events ----------
  ev.sort((a, b) => a.t - b.t);
  const total = ev.length;
  let done = 0;
  const yieldNow = () => new Promise<void>((r) => setTimeout(r, 0));
  for (const e of ev) {
    let sig: Float32Array;
    switch (e.kind) {
      case "pluck":
        sig = pluck(e.freq!, e.dur, 0.45 + (e.freq! > 300 ? 0.2 : 0), 0.16 + (e.freq! / 2000));
        mix.add(sig, e.t, e.vel * 0.55, e.pan);
        break;
      case "flute":
        sig = flute(e.freq!, e.dur, e.vel, 0.3);
        mix.add(sig, e.t, 0.42, e.pan);
        break;
      case "drum":
        sig = drum(e.extra as "dum" | "tek" | "slap", e.vel);
        mix.add(sig, e.t, 0.7, e.pan);
        break;
      case "chime":
        sig = chime(e.freq!, e.dur, e.vel);
        mix.add(sig, e.t, 0.5, e.pan);
        break;
      case "drone":
        sig = drone(e.freq!, e.dur, e.vel);
        mix.add(sig, e.t, 0.5, e.pan);
        break;
    }
    done++;
    if (done % 10 === 0) {
      onProgress((done / total) * 0.7, "作曲中 · composing");
      await yieldNow();
    }
  }

  // ---------- reverb + master ----------
  const rvL = makeReverb(0),
    rvR = makeReverb(23);
  const n = mix.n;
  const outL = new Float32Array(n),
    outR = new Float32Array(n);
  const chunk = SR * 2;
  const wet = 0.3;
  for (let s = 0; s < n; s += chunk) {
    const e = Math.min(n, s + chunk);
    for (let i = s; i < e; i++) {
      const dl = mix.L[i],
        dr = mix.R[i];
      const m = (dl + dr) * 0.5;
      const wl = rvL(m + (dl - dr) * 0.2),
        wr = rvR(m - (dl - dr) * 0.2);
      outL[i] = dl + wl * wet;
      outR[i] = dr + wr * wet;
    }
    onProgress(0.7 + (e / n) * 0.3, "混响与母带 · reverb");
    await yieldNow();
  }
  // soft limiter + fade-out
  let peak = 0;
  for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(outL[i]), Math.abs(outR[i]));
  const g = peak > 0 ? Math.min(1.6, 0.82 / peak) : 1;
  const fadeStart = (MUSIC_LEN - 6) * SR;
  for (let i = 0; i < n; i++) {
    const f = i > fadeStart ? Math.max(0, 1 - (i - fadeStart) / (6 * SR)) : 1;
    outL[i] = Math.tanh(outL[i] * g * 1.15) * 0.95 * f;
    outR[i] = Math.tanh(outR[i] * g * 1.15) * 0.95 * f;
  }
  return { L: outL, R: outR };
}
