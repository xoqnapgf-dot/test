import React, { useEffect, useRef } from 'react';
import { SONG_META, type BuiltChart, type HoldNote, type SingleNote } from '../data/chartData';
import type { GameSettings } from '../types/game';
import { ParticleSystem } from '../engine/particles';
import { type HoldRuntimeState, computeGeometry, laneToX, renderStage } from '../engine/renderer';

interface MiniStagePreviewProps {
  settings: GameSettings;
}

// Build a seamless 3.2s looping mini showcase chart containing Tap, Crit, Flick, C-Flick, Trace & Curved Hold!
function makeDemoChart(): BuiltChart {
  const singles: SingleNote[] = [
    { id: 1, time: 0.4, beat: 1, lane: 1, width: 2, kind: 'tap', dir: 'none', finger: 'L3', simCount: 1 },
    { id: 2, time: 0.65, beat: 1.5, lane: 4, width: 2, kind: 'tap', dir: 'none', finger: 'L1', simCount: 1 },
    { id: 3, time: 0.9, beat: 2, lane: 7, width: 2, kind: 'crit', dir: 'none', finger: 'R1', simCount: 2 },
    { id: 4, time: 0.9, beat: 2, lane: 2, width: 2, kind: 'crit', dir: 'none', finger: 'L2', simCount: 2 },
    { id: 5, time: 1.3, beat: 3, lane: 9, width: 2, kind: 'flick', dir: 'right', finger: 'R3', simCount: 2 },
    { id: 6, time: 1.3, beat: 3, lane: 1, width: 2, kind: 'flick', dir: 'left', finger: 'L3', simCount: 2 },
    { id: 7, time: 1.65, beat: 3.5, lane: 5, width: 2, kind: 'trace', dir: 'none', finger: 'L1', simCount: 1 },
    { id: 8, time: 1.9, beat: 4, lane: 3, width: 2, kind: 'tap', dir: 'none', finger: 'L2', simCount: 1 },
    { id: 9, time: 2.1, beat: 4.5, lane: 7, width: 2, kind: 'tap', dir: 'none', finger: 'R1', simCount: 1 },
    // 6-finger showcase chord at 2.55s!
    { id: 10, time: 2.55, beat: 5.5, lane: 0, width: 2, kind: 'cflick', dir: 'left', finger: 'L3', simCount: 6 },
    { id: 11, time: 2.55, beat: 5.5, lane: 2, width: 2, kind: 'crit', dir: 'none', finger: 'L2', simCount: 6 },
    { id: 12, time: 2.55, beat: 5.5, lane: 4, width: 2, kind: 'crit', dir: 'none', finger: 'L1', simCount: 6 },
    { id: 13, time: 2.55, beat: 5.5, lane: 6, width: 2, kind: 'crit', dir: 'none', finger: 'R1', simCount: 6 },
    { id: 14, time: 2.55, beat: 5.5, lane: 8, width: 2, kind: 'crit', dir: 'none', finger: 'R2', simCount: 6 },
    { id: 15, time: 2.55, beat: 5.5, lane: 10, width: 2, kind: 'cflick', dir: 'right', finger: 'R3', simCount: 6 },
  ];
  const holds: HoldNote[] = [
    {
      id: 100, finger: 'L3', crit: false, headType: 'tap', tailType: 'release', tailDir: 'none', traceRibbon: false,
      startTime: 1.5, endTime: 2.25,
      points: [
        { time: 1.5, beat: 3, lane: 0, width: 2, ease: 'inout' },
        { time: 1.9, beat: 4, lane: 1, width: 2, ease: 'inout' },
        { time: 2.25, beat: 5, lane: 0, width: 2, ease: 'linear' },
      ],
      ticks: [{ id: 101, time: 1.85, beat: 4, lane: 1, width: 2 }],
    },
    {
      id: 102, finger: 'R3', crit: true, headType: 'crit', tailType: 'cflick', tailDir: 'right', traceRibbon: false,
      startTime: 1.5, endTime: 2.25,
      points: [
        { time: 1.5, beat: 3, lane: 10, width: 2, ease: 'inout' },
        { time: 1.9, beat: 4, lane: 9, width: 2, ease: 'inout' },
        { time: 2.25, beat: 5, lane: 10, width: 2, ease: 'linear' },
      ],
      ticks: [{ id: 103, time: 1.85, beat: 4, lane: 9, width: 2 }],
    },
  ];
  return {
    singles,
    holds,
    guides: [],
    simLines: [
      { time: 0.9, leftX: 3, rightX: 8, count: 2, hasCrit: true },
      { time: 1.3, leftX: 2, rightX: 10, count: 2, hasCrit: false },
      { time: 2.55, leftX: 1, rightX: 11, count: 6, hasCrit: true },
    ],
    totalCombo: 21,
    maxScoreWeight: 30,
  };
}

const LOOP_LEN = 3.2;

export const MiniStagePreview: React.FC<MiniStagePreviewProps> = ({ settings }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const demo = makeDemoChart();
    const particles = new ParticleSystem();
    const laneGlow = new Float32Array(12);
    const laneGlowColor = Array.from({ length: 12 }, () => 'rgba(125,211,252,0.8)');
    const laneTouch = new Uint8Array(12);
    const singleJudged = new Uint8Array(demo.singles.length);
    const holdStates: HoldRuntimeState[] = demo.holds.map((h) => ({
      headJudged: false, headMissed: false, tailJudged: false, active: false, everHit: false,
      ticksJudged: new Uint8Array(h.ticks.length),
    }));

    const imgs: { day: HTMLImageElement | null; bridge: HTMLImageElement | null; midnight: HTMLImageElement | null } = {
      day: null, bridge: null, midnight: null,
    };
    const loadImg = (src: string, k: 'day' | 'bridge' | 'midnight') => {
      const im = new Image();
      im.src = src;
      im.onload = () => { imgs[k] = im; };
      if (im.complete) imgs[k] = im;
    };
    loadImg(SONG_META.stageBgSrc, 'day');
    loadImg(SONG_META.bridgeBgSrc, 'bridge');
    loadImg(SONG_META.resultBgSrc, 'midnight');

    let simT = 0;
    let combo = 128;
    let last = performance.now();
    let raf = 0;

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = Math.max(240, Math.floor(rect.width));
      const h = Math.max(120, Math.floor(rect.height));
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const geo = computeGeometry(w, h);
      const s = settingsRef.current;

      simT += dt;
      if (simT >= LOOP_LEN) {
        simT -= LOOP_LEN;
        singleJudged.fill(0);
        for (const hs of holdStates) {
          hs.headJudged = false; hs.tailJudged = false; hs.active = false; hs.ticksJudged.fill(0);
        }
      }

      for (let l = 0; l < 12; l++) laneGlow[l] = Math.max(0, laneGlow[l] - dt * 5.2);

      for (let i = 0; i < demo.singles.length; i++) {
        if (singleJudged[i]) continue;
        const n = demo.singles[i];
        if (simT >= n.time) {
          singleJudged[i] = 1;
          combo++;
          particles.comboPop = 1;
          const cx = laneToX(geo.cx, geo.botHalfW, n.lane + n.width * 0.5);
          const nw = (n.width / 12) * geo.botHalfW * 2;
          const pal = n.kind === 'cflick' ? 'cflick' : (n.kind === 'flick' ? 'flick' : (n.kind === 'crit' ? 'crit' : (n.kind === 'trace' ? 'trace' : 'tap')));
          particles.spawnHit(cx, geo.judgeY, nw, pal, s.visual.hitFx, s.visual.particleQuality, s.visual.fxScale * 0.72, n.dir);
          for (let l = n.lane; l < n.lane + n.width; l++) {
            laneGlow[l] = 0.9;
            laneGlowColor[l] = n.kind === 'crit' || n.kind === 'cflick' ? 'rgba(253,224,71,0.85)' : (n.kind === 'flick' ? 'rgba(251,113,133,0.85)' : 'rgba(125,211,252,0.85)');
          }
        }
      }

      for (let i = 0; i < demo.holds.length; i++) {
        const hld = demo.holds[i];
        const hs = holdStates[i];
        hs.active = simT >= hld.startTime && simT < hld.endTime;
        if (simT >= hld.startTime) hs.headJudged = true;
        if (simT >= hld.endTime && !hs.tailJudged) {
          hs.tailJudged = true;
          const pe = hld.points[hld.points.length - 1];
          const cx = laneToX(geo.cx, geo.botHalfW, pe.lane + pe.width * 0.5);
          particles.spawnHit(cx, geo.judgeY, 36, hld.crit ? 'cflick' : 'hold', s.visual.hitFx, s.visual.particleQuality, s.visual.fxScale * 0.7, hld.tailDir);
        }
      }

      particles.update(dt, 'chorus');

      renderStage(ctx, geo, {
        chart: demo,
        time: simT,
        approachTime: 6.2 / Math.max(4, s.gameplay.noteSpeed),
        settings: s,
        mood: 'chorus',
        combo,
        comboTier: 'ap',
        singleJudged,
        holdStates,
        laneGlow,
        laneGlowColor,
        laneTouch,
        recentDeltas: [-8, 3, -2, 6, 0, -4, 2, -1],
        particles,
        bgImages: imgs,
        isAuto: true,
        bridgeBlend: s.visual.stageTheme === 'twilight' ? 1 : 0,
      });
    };

    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="relative w-full aspect-[16/7.6] rounded-2xl overflow-hidden border border-slate-300/80 shadow-inner bg-[#0f172a]">
      <canvas ref={canvasRef} className="block w-full h-full" />
      <div className="absolute top-2 left-2.5 px-2 py-0.5 rounded-full bg-slate-950/60 backdrop-blur-sm border border-white/15 text-[10px] font-mono text-white/90 flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
        LIVE PREVIEW · SPD {settings.gameplay.noteSpeed.toFixed(1)}
      </div>
    </div>
  );
};
