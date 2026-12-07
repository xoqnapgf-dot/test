import { LYRIC_LINES, LyricLine, SONG_META } from '../data/songData';

export type ShotLayout =
  | 'STACCATO_COUNTDOWN'      // Full-frame giant tilted punch cards (Ready, ready, start! / Ready, go!)
  | 'TATEGAKI_GLASS_SPLIT'    // Left vertical Japanese + right diagonal-clipped vocalist glass panel
  | 'GRAVITY_DROP_CATCH'      // Staggered falling characters with vertical light trails + catch shelf
  | 'DIAGONAL_RAIN_RIBBON'    // 14-deg slanted rain corridor + scrolling kinetic graphic tape + speed shear
  | 'POP_QUADRANT_TAPS'       // 4-panel Swiss graphic grid lighting up per syllable -> musical wave burst
  | 'STROBE_321_TUNNEL'       // Fullscreen polarity-flipping 03/02/01 -> 3D warp tunnel rush
  | 'STAIRCASE_ASCENT'        // Climbing staggered scale typography rising left-to-right
  | 'SPOTLIGHT_VOID_CALL'     // Hyper-minimal black void spotlight + rotating cyan reticle ("ついてきてね")
  // Chorus 1 (ACT 05) — Bright Editorial Mika-Pikazo Pop-Art!
  | 'C1_POSTER_MASKED_HOOK'   // High-key white poster + colossal image-masked katakana + whip-in ribbon
  | 'C1_MANGA_DIPTYCH_DANCE'  // Top cinema art band (dancing silhouettes) + bottom clean white kinetic wave
  | 'C1_IRIS_GOLD_PERFECT'    // Expanding dark circular iris framing golden burst + razor-crisp white/gold type
  | 'C1_INVERT_WAVE_BEAT'     // Bar 1 white left-stack -> Bar 2 instant obsidian inversion + cyan waveform
  | 'C1_CONSTELLATION_1000'   // Deep indigo star map + rolling 0000->1000 odometer + laser constellation
  | 'C1_SKY_HORIZON_ARC'      // Arched soaring typography + golden dawn beam + diagonal art shard
  // Verse 2 (ACT 07) — Cute Crisp Pop-Zine & Floating Retro Window!
  | 'V2_STICKER_MISS_OK'      // Clean airy grid + cracking [MISS] -> spring-flip [OK!!] + pastel panel
  | 'V2_ARCADE_WINDOW_RETRY'  // Floating retro OS window framing pixel art on right + crisp lyrics on left
  | 'V2_SCORE_STRIKEOUT'      // Glitching 998,420 score struck out by magenta slash -> bold spotlight reveal
  | 'V2_DUO_HELIX_RHYTHM'     // Twin intertwined cyan/magenta sine waves weaving across asymmetric type
  // Chorus 2 (ACT 09) — Cyber-Blueprint Neon Overdrive (Totally different from Chorus 1!)
  | 'C2_CYBER_TATEGAKI_HOOK'  // Obsidian blueprint + giant vertical right katakana + neon lime horizontal bar
  | 'C2_SPLIT_MANGA_DANCE'    // Dual angled split screen (art left / neon wireframe right) + chromatic kick
  | 'C2_STROBE_PERFECT_GRID'  // Architectural 3x3 strobe graphic blocks + giant hollow outline echo
  | 'C2_DUOTONE_TRIPTYCH'     // 3 vertical manga art slices panning on beat + blazing diagonal word slash
  | 'C2_WIREFRAME_ORBIT'      // Rotating 3D-projected wireframe cube/prism + rolling neon thousand counter
  | 'C2_CONVERGE_HORIZON'     // All neon vectors narrowing into a glowing power line before CRT collapse!
  // Bridge (ACT 10) — 2.39:1 Cinemascope Makoto-Shinkai Poetry!
  | 'BR_CINEMA_DARK_SCREEN'   // Letterbox + power-off phosphor glow + ultra-wide tracked Shippori Mincho
  | 'BR_CINEMA_FINGERTIP'     // Letterbox + vertical/offset poetic Mincho keeping touching fingertips completely unobstructed
  | 'BR_CINEMA_POWER_FLICKER' // Subtle power-down flicker + horizontal thin amber rule + poetic pause
  | 'BR_CINEMA_IGNITION'      // Touch ripple blooming from fingertips -> shatters darkness into cyan ignition!
  // Final Chorus (ACT 12) — Grand Theatrical Aurora Apotheosis (Totally different from C1 & C2!)
  | 'F3_APOTHEOSIS_HOOK'      // Full-bleed sky + colossal double-exposure art-clipped katakana + twin vocal echoes
  | 'F3_CALLBACK_MONTAGE'     // Dramatic rapid flash-cut framing vocalist + dancing light + golden aurora sweep
  | 'F3_SOLAR_PERFECT_CREST'  // Radiant golden cathedral light beams + symmetrical winged crest typography
  | 'F3_STRATOSPHERE_ASCENT'  // Vertical upward camera rush through starlight diamonds + soaring sky arc
  | 'F3_GRAND_EMBRACE';       // Emotional full-bleed warm-gold climax ("最後のひとつまで きみのそばに")

export type CameraMoveVec =
  | 'none'
  | 'pan-left'
  | 'pan-right'
  | 'whip-up'
  | 'whip-down'
  | 'zoom-in'
  | 'zoom-out'
  | 'rot-cw'
  | 'rot-ccw';

export interface ShotPlan {
  line: LyricLine;
  shotStart: number;
  shotEnd: number;
  phraseAEnd: number;
  phraseBStart: number;
  layout: ShotLayout;
  polarity: 'light' | 'dark';
  enterVec: CameraMoveVec;
  exitVec: CameraMoveVec;
  accent: string;
  secondary: string;
  artKey:
    | 'heroBright'
    | 'overdrivePrism'
    | 'verse2Candy'
    | 'bridgeDark'
    | 'finaleSky'
    | 'judgeDance'
    | 'perfectRing'
    | 'thousandNotes'
    | 'powerOff'
    | 'retryPixel';
}

// Bespoke art direction blueprint for EVERY SINGLE ONE of the 44 lyric lines!
const LINE_SPECS: Array<{
  layout: ShotLayout;
  polarity: 'light' | 'dark';
  enterVec: CameraMoveVec;
  exitVec: CameraMoveVec;
  accent: string;
  secondary: string;
  artKey: ShotPlan['artKey'];
}> = [
  // 0: Intro — Ready, ready, start!
  { layout: 'STACCATO_COUNTDOWN', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'zoom-out', accent: '#00E5FF', secondary: '#FF1F7A', artKey: 'heroBright' },

  // 1..4: Verse 1 — High-Key Porcelain & Glass Editorial Pop!
  { layout: 'TATEGAKI_GLASS_SPLIT', polarity: 'light', enterVec: 'pan-right', exitVec: 'whip-down', accent: '#00A8F0', secondary: '#FF1F7A', artKey: 'heroBright' },
  { layout: 'GRAVITY_DROP_CATCH', polarity: 'light', enterVec: 'whip-down', exitVec: 'pan-left', accent: '#00B8FF', secondary: '#FF1F7A', artKey: 'heroBright' },
  { layout: 'DIAGONAL_RAIN_RIBBON', polarity: 'dark', enterVec: 'pan-left', exitVec: 'whip-up', accent: '#00E5FF', secondary: '#D9FF00', artKey: 'thousandNotes' },
  { layout: 'POP_QUADRANT_TAPS', polarity: 'light', enterVec: 'whip-up', exitVec: 'zoom-in', accent: '#FF1F7A', secondary: '#00C8FF', artKey: 'heroBright' },

  // 5..7: Pre-Chorus 1 — Strobe Overdrive Acceleration
  { layout: 'STROBE_321_TUNNEL', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'whip-up', accent: '#D9FF00', secondary: '#FF1F7A', artKey: 'overdrivePrism' },
  { layout: 'STAIRCASE_ASCENT', polarity: 'dark', enterVec: 'whip-up', exitVec: 'zoom-out', accent: '#00E5FF', secondary: '#D9FF00', artKey: 'overdrivePrism' },
  { layout: 'SPOTLIGHT_VOID_CALL', polarity: 'dark', enterVec: 'zoom-out', exitVec: 'zoom-in', accent: '#00E5FF', secondary: '#FFFFFF', artKey: 'overdrivePrism' },

  // 8..15: Chorus 1 — Bright Pop-Art Poster Explosion (First 4 bright-contrast -> Next 4 cosmic indigo!)
  { layout: 'C1_POSTER_MASKED_HOOK', polarity: 'light', enterVec: 'zoom-in', exitVec: 'pan-left', accent: '#FF1F7A', secondary: '#00C8FF', artKey: 'heroBright' },
  { layout: 'C1_MANGA_DIPTYCH_DANCE', polarity: 'light', enterVec: 'pan-left', exitVec: 'rot-cw', accent: '#00B8FF', secondary: '#FF1F7A', artKey: 'judgeDance' },
  { layout: 'C1_IRIS_GOLD_PERFECT', polarity: 'dark', enterVec: 'rot-cw', exitVec: 'pan-right', accent: '#FFB800', secondary: '#00E5FF', artKey: 'perfectRing' },
  { layout: 'C1_INVERT_WAVE_BEAT', polarity: 'light', enterVec: 'pan-right', exitVec: 'zoom-in', accent: '#FF1F7A', secondary: '#D9FF00', artKey: 'heroBright' },
  { layout: 'C1_POSTER_MASKED_HOOK', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'whip-up', accent: '#00E5FF', secondary: '#FFB800', artKey: 'finaleSky' },
  { layout: 'C1_CONSTELLATION_1000', polarity: 'dark', enterVec: 'whip-up', exitVec: 'pan-left', accent: '#D9FF00', secondary: '#00E5FF', artKey: 'thousandNotes' },
  { layout: 'C1_SKY_HORIZON_ARC', polarity: 'dark', enterVec: 'pan-left', exitVec: 'whip-up', accent: '#FFB800', secondary: '#00E5FF', artKey: 'finaleSky' },
  { layout: 'C1_MANGA_DIPTYCH_DANCE', polarity: 'dark', enterVec: 'whip-up', exitVec: 'zoom-out', accent: '#FF1F7A', secondary: '#00E5FF', artKey: 'heroBright' },

  // 16..19: Verse 2 — Playful Crisp Pop-Zine & Retro Window (Cute, airy, ultra-legible!)
  { layout: 'V2_STICKER_MISS_OK', polarity: 'light', enterVec: 'pan-right', exitVec: 'whip-down', accent: '#FF3D8A', secondary: '#00C4DC', artKey: 'verse2Candy' },
  { layout: 'V2_ARCADE_WINDOW_RETRY', polarity: 'light', enterVec: 'whip-down', exitVec: 'pan-left', accent: '#FF3D8A', secondary: '#FFB800', artKey: 'retryPixel' },
  { layout: 'V2_SCORE_STRIKEOUT', polarity: 'light', enterVec: 'pan-left', exitVec: 'rot-ccw', accent: '#00B8D4', secondary: '#FF3D8A', artKey: 'verse2Candy' },
  { layout: 'V2_DUO_HELIX_RHYTHM', polarity: 'light', enterVec: 'rot-ccw', exitVec: 'zoom-in', accent: '#FF3D8A', secondary: '#00C4DC', artKey: 'verse2Candy' },

  // 20..22: Pre-Chorus 2 — Faster Escalation
  { layout: 'STROBE_321_TUNNEL', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'rot-cw', accent: '#00E5FF', secondary: '#FF1F7A', artKey: 'overdrivePrism' },
  { layout: 'STAIRCASE_ASCENT', polarity: 'dark', enterVec: 'rot-cw', exitVec: 'zoom-out', accent: '#FF1F7A', secondary: '#D9FF00', artKey: 'overdrivePrism' },
  { layout: 'SPOTLIGHT_VOID_CALL', polarity: 'dark', enterVec: 'zoom-out', exitVec: 'zoom-in', accent: '#D9FF00', secondary: '#00E5FF', artKey: 'overdrivePrism' },

  // 23..30: Chorus 2 — CYBER-BLUEPRINT NEON OVERDRIVE (100% distinct from Chorus 1!)
  { layout: 'C2_CYBER_TATEGAKI_HOOK', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'pan-right', accent: '#D9FF00', secondary: '#00E5FF', artKey: 'overdrivePrism' },
  { layout: 'C2_SPLIT_MANGA_DANCE', polarity: 'dark', enterVec: 'pan-right', exitVec: 'whip-down', accent: '#00E5FF', secondary: '#FF1F7A', artKey: 'judgeDance' },
  { layout: 'C2_STROBE_PERFECT_GRID', polarity: 'dark', enterVec: 'whip-down', exitVec: 'pan-left', accent: '#FFB800', secondary: '#D9FF00', artKey: 'perfectRing' },
  { layout: 'C2_DUOTONE_TRIPTYCH', polarity: 'dark', enterVec: 'pan-left', exitVec: 'rot-ccw', accent: '#FF1F7A', secondary: '#00E5FF', artKey: 'heroBright' },
  { layout: 'C2_CYBER_TATEGAKI_HOOK', polarity: 'dark', enterVec: 'rot-ccw', exitVec: 'whip-up', accent: '#00E5FF', secondary: '#FF1F7A', artKey: 'overdrivePrism' },
  { layout: 'C2_WIREFRAME_ORBIT', polarity: 'dark', enterVec: 'whip-up', exitVec: 'pan-right', accent: '#D9FF00', secondary: '#00E5FF', artKey: 'thousandNotes' },
  { layout: 'C2_DUOTONE_TRIPTYCH', polarity: 'dark', enterVec: 'pan-right', exitVec: 'zoom-out', accent: '#FFB800', secondary: '#00E5FF', artKey: 'finaleSky' },
  { layout: 'C2_CONVERGE_HORIZON', polarity: 'dark', enterVec: 'zoom-out', exitVec: 'none', accent: '#00E5FF', secondary: '#FF9F5A', artKey: 'overdrivePrism' },

  // 31..34: Bridge — 2.39:1 Cinemascope Makoto-Shinkai Silence & Warmth
  { layout: 'BR_CINEMA_DARK_SCREEN', polarity: 'dark', enterVec: 'none', exitVec: 'none', accent: '#9CC8FF', secondary: '#FF9F5A', artKey: 'powerOff' },
  { layout: 'BR_CINEMA_FINGERTIP', polarity: 'dark', enterVec: 'none', exitVec: 'none', accent: '#FFAD66', secondary: '#FFE4C4', artKey: 'bridgeDark' },
  { layout: 'BR_CINEMA_POWER_FLICKER', polarity: 'dark', enterVec: 'none', exitVec: 'none', accent: '#FF9F5A', secondary: '#7AB8FF', artKey: 'powerOff' },
  { layout: 'BR_CINEMA_IGNITION', polarity: 'dark', enterVec: 'none', exitVec: 'zoom-in', accent: '#00E5FF', secondary: '#FFB85C', artKey: 'bridgeDark' },

  // 35: Build — Ready, go!
  { layout: 'STACCATO_COUNTDOWN', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'zoom-in', accent: '#FFB800', secondary: '#FF1F7A', artKey: 'overdrivePrism' },

  // 36..43: Final Chorus — GRAND THEATRICAL AURORA APOTHEOSIS!
  { layout: 'F3_APOTHEOSIS_HOOK', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'whip-up', accent: '#FFB800', secondary: '#00E5FF', artKey: 'finaleSky' },
  { layout: 'F3_CALLBACK_MONTAGE', polarity: 'dark', enterVec: 'whip-up', exitVec: 'pan-left', accent: '#00E5FF', secondary: '#FF1F7A', artKey: 'judgeDance' },
  { layout: 'F3_SOLAR_PERFECT_CREST', polarity: 'dark', enterVec: 'pan-left', exitVec: 'rot-cw', accent: '#FFB800', secondary: '#FFFFFF', artKey: 'perfectRing' },
  { layout: 'F3_STRATOSPHERE_ASCENT', polarity: 'dark', enterVec: 'rot-cw', exitVec: 'zoom-in', accent: '#FF1F7A', secondary: '#FFB800', artKey: 'heroBright' },
  { layout: 'F3_APOTHEOSIS_HOOK', polarity: 'dark', enterVec: 'zoom-in', exitVec: 'pan-right', accent: '#00E5FF', secondary: '#FFB800', artKey: 'finaleSky' },
  { layout: 'C1_CONSTELLATION_1000', polarity: 'dark', enterVec: 'pan-right', exitVec: 'whip-up', accent: '#FFB800', secondary: '#00E5FF', artKey: 'thousandNotes' },
  { layout: 'F3_STRATOSPHERE_ASCENT', polarity: 'dark', enterVec: 'whip-up', exitVec: 'zoom-out', accent: '#FFB800', secondary: '#FF1F7A', artKey: 'finaleSky' },
  { layout: 'F3_GRAND_EMBRACE', polarity: 'dark', enterVec: 'zoom-out', exitVec: 'none', accent: '#FFE08A', secondary: '#00E5FF', artKey: 'finaleSky' },
];

// Build strict non-overlapping shot windows so two consecutive lines NEVER smudge on top of each other!
export const SHOT_PLANS: ShotPlan[] = LYRIC_LINES.map((line, i) => {
  const spec = LINE_SPECS[i] ?? LINE_SPECS[0];
  const prevEnd = i > 0 ? LYRIC_LINES[i - 1].end : 0;
  const nextStart = i < LYRIC_LINES.length - 1 ? LYRIC_LINES[i + 1].start : SONG_META.duration;

  // Give crisp breathing lead-in without EVER overlapping the previous shot's core
  const gapBefore = line.start - prevEnd;
  const gapAfter = nextStart - line.end;

  const shotStart = i === 0 ? line.start - 0.05 : gapBefore < 0.25 ? (prevEnd + line.start) * 0.5 : line.start - 0.10;
  let shotEnd: number;
  if (i === LYRIC_LINES.length - 1) {
    shotEnd = line.end + 0.45;
  } else if (gapAfter < 0.25) {
    shotEnd = (line.end + nextStart) * 0.5;
  } else if (gapAfter < 1.3) {
    shotEnd = Math.min(nextStart - 0.12, line.end + 0.28);
  } else {
    // Major break follows (instrumental showpiece takes over immediately!)
    shotEnd = line.end + 0.18;
  }

  // Compute exact Phrase A / Phrase B split point for Bar-2 kinetic cut!
  const spIdx = line.chars.findIndex((c) => c.c === '\u3000');
  const phraseAEnd = spIdx > 0 ? line.chars[spIdx - 1].e : line.end;
  const phraseBStart = spIdx > 0 && spIdx + 1 < line.chars.length ? line.chars[spIdx + 1].s : line.end + 99;

  return {
    line,
    shotStart,
    shotEnd,
    phraseAEnd,
    phraseBStart,
    ...spec,
  };
});

export interface ActiveShotQuery {
  current: ShotPlan | null;
  outgoing: ShotPlan | null;
  outgoingT: number; // 0..1 exit progress for continuous camera momentum
}

// Fast lookup returning active shot + brief momentum handoff from previous shot (0.20s max)
export function queryShotsAt(t: number): ActiveShotQuery {
  let current: ShotPlan | null = null;
  let curIdx = -1;
  for (let i = 0; i < SHOT_PLANS.length; i++) {
    const sp = SHOT_PLANS[i];
    if (t >= sp.shotStart && t < sp.shotEnd) {
      current = sp;
      curIdx = i;
      break;
    }
  }

  let outgoing: ShotPlan | null = null;
  let outgoingT = 1;
  if (curIdx > 0 && current) {
    const prev = SHOT_PLANS[curIdx - 1];
    const dt = t - prev.shotEnd;
    if (dt >= 0 && dt < 0.22 && current.shotStart - prev.shotEnd < 0.15) {
      outgoing = prev;
      outgoingT = dt / 0.22;
    }
  }
  return { current, outgoing, outgoingT };
}

export function isShotDark(t: number, actId: string): boolean {
  const { current } = queryShotsAt(t);
  if (current) return current.polarity === 'dark';
  if (
    actId === 'pre-1' ||
    actId === 'pre-2' ||
    actId === 'inst-break' ||
    actId === 'bridge' ||
    actId === 'build-up' ||
    actId === 'final-chorus'
  ) {
    return true;
  }
  if (actId === 'chorus-1' && t >= 67.86) return true;
  if (actId === 'chorus-2' && t >= 123.77) return true;
  return false;
}
