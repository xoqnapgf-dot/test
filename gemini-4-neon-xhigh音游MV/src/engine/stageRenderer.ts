import { AudioSample, SONG_META } from '../data/songData';
import { MVImageAssets, drawCoverImage } from './assets';
import { clamp, easeInOutQuart, easeOutCubic, easeOutExpo, hash11, lerp, smoothstep, springOut } from './easings';
import {
  FONT_DISPLAY,
  FONT_IMPACT,
  FONT_KAKU,
  FONT_MINCHO,
  FONT_MONO,
  drawDiagonalArtPane,
  drawEditorialChinese,
  drawGradedBackdrop,
  drawHalftoneBand,
  drawImageMaskedText,
  drawKineticPhrase,
  drawKineticTape,
  drawMangaTriptych,
  drawRadialBurst,
  drawRegistrationMark,
  drawRetroArcadeWindow,
  drawRetryVectorIcon,
  drawSparkStar,
  drawSpeedLines,
  drawVerticalPhrase,
  drawWireframePrism3D,
  fillCrispGlyph,
  splitLinePhrases,
} from './graphicPrimitives';
import { CameraMoveVec, ShotPlan, isShotDark, queryShotsAt } from './shotDirector';

export interface RenderOptions {
  showChinese: boolean;
  showTelemetry: boolean;
  reducedMotion: boolean;
  cinemaScope?: boolean;
  isIdlePreview?: boolean;
}

// Compute camera whip-pan transform offset for seamless shot entry/exit continuity
function applyCameraMomentum(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  vec: CameraMoveVec,
  amount01: number, // 0 = centered rest, 1 = fully offscreen along vector
  isEntry: boolean
) {
  if (vec === 'none' || amount01 <= 0.001) return;
  const dir = isEntry ? 1 : -1;
  let dx = 0;
  let dy = 0;
  let rot = 0;
  let sc = 1;

  switch (vec) {
    case 'pan-left':
      dx = dir * amount01 * w * 0.52;
      break;
    case 'pan-right':
      dx = -dir * amount01 * w * 0.52;
      break;
    case 'whip-up':
      dy = dir * amount01 * h * 0.45;
      break;
    case 'whip-down':
      dy = -dir * amount01 * h * 0.45;
      break;
    case 'zoom-in':
      sc = isEntry ? lerp(1, 0.78, amount01) : lerp(1, 1.32, amount01);
      break;
    case 'zoom-out':
      sc = isEntry ? lerp(1, 1.24, amount01) : lerp(1, 0.80, amount01);
      break;
    case 'rot-cw':
      rot = dir * amount01 * 0.14;
      sc = lerp(1, 0.92, amount01);
      break;
    case 'rot-ccw':
      rot = -dir * amount01 * 0.14;
      sc = lerp(1, 0.92, amount01);
      break;
  }

  ctx.translate(w * 0.5 + dx, h * 0.5 + dy);
  if (rot !== 0) ctx.rotate(rot);
  if (sc !== 1) ctx.scale(sc, sc);
  ctx.translate(-w * 0.5, -h * 0.5);
}

// Clean Swiss-Japanese editorial paper background with drafting grid
function drawPorcelainEditorialGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  accent: string,
  kick: number
) {
  const grad = ctx.createLinearGradient(0, 0, w, h);
  grad.addColorStop(0, '#FAFCFF');
  grad.addColorStop(0.55, '#F0F5FC');
  grad.addColorStop(1, '#E7EFFA');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const cell = Math.max(46, Math.round(Math.min(w, h) / 13));
  const ox = (t * 22) % cell;
  const oy = (t * 14) % cell;
  ctx.save();
  ctx.strokeStyle = 'rgba(11, 16, 36, 0.055)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -cell + ox; x < w + cell; x += cell) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = -cell + oy; y < h + cell; y += cell) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();
  ctx.restore();

  drawHalftoneBand(ctx, 0, h * 0.72, w, h * 0.28, accent, Math.max(14, Math.round(w / 72)), kick, 0.09);
}

// Deep obsidian cyber-blueprint grid for Chorus 2 & Overdrive
function drawCyberBlueprintGrid(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  accent: string,
  kick: number
) {
  ctx.fillStyle = '#050914';
  ctx.fillRect(0, 0, w, h);

  const cell = Math.max(42, Math.round(Math.min(w, h) / 12));
  const ox = (t * 48) % cell;
  const oy = (t * 24) % cell;
  ctx.save();
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.09)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = -cell + ox; x < w + cell; x += cell) {
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
  }
  for (let y = -cell + oy; y < h + cell; y += cell) {
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
  }
  ctx.stroke();

  // Accent pulsing horizon crosshair
  ctx.strokeStyle = accent;
  ctx.globalAlpha = 0.24 + kick * 0.25;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(0, h * 0.5);
  ctx.lineTo(w, h * 0.5);
  ctx.stroke();
  ctx.restore();
}

// =========================================================================
// INDIVIDUAL BESPOKE SHOT RENDERER (ALL 25 DISTINCT ARCHITECTURES!)
// =========================================================================
function renderShot(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: AudioSample,
  plan: ShotPlan,
  assets: MVImageAssets,
  opts: RenderOptions
) {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 1080;
  const line = plan.line;
  const { a: phraseA, b: phraseB, aText, bText } = splitLinePhrases(line);
  const localT = t - line.start;
  const lineDur = Math.max(0.4, line.end - line.start);
  const progress = clamp(localT / lineDur);
  const inBar2 = t >= plan.phraseBStart - 0.05;
  const bar2Age = Math.max(0, t - plan.phraseBStart);
  const img = assets[plan.artKey];
  const rgbKick = !opts.reducedMotion && s.kick > 0.62 ? (s.kick - 0.62) * 14 * scale : 0;
  const beatBump = Math.pow(1 - s.beatPhase, 4);

  switch (plan.layout) {
    // -----------------------------------------------------------------------
    // 1. STACCATO_COUNTDOWN ("Ready, ready, start!" / "Ready, go!")
    // -----------------------------------------------------------------------
    case 'STACCATO_COUNTDOWN': {
      const isFinal = line.motif === 'ready_go';
      const step = isFinal ? (progress < 0.48 ? 0 : 1) : (progress < 0.34 ? 0 : progress < 0.67 ? 1 : 2);
      const word = isFinal ? (step === 0 ? 'READY' : 'GO!!') : (step === 0 ? 'READY' : step === 1 ? 'READY' : 'START!!');
      const stepStart = isFinal ? (step === 0 ? 0 : 0.48) : step * 0.33;
      const stepAge = (progress - stepStart) * lineDur;
      const sp = springOut(stepAge, 30, 0.5);

      // Alternating instant high-contrast graphic polarity cards!
      const bgCol = step === 0 ? '#070B18' : step === 1 ? '#00E5FF' : '#FF1F7A';
      const fgCol = step === 1 ? '#070B18' : '#FFFFFF';
      const offCol = step === 0 ? '#00E5FF' : step === 1 ? '#FFFFFF' : '#D9FF00';
      ctx.fillStyle = bgCol;
      ctx.fillRect(0, 0, w, h);

      drawCoverImage(ctx, img, w, h, 1.12, 0, 0, step === 2 ? 0.24 : 0.14);
      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.5, 34, offCol, fgCol, 0.55);

      // Giant tilted background step number
      ctx.save();
      ctx.globalAlpha = 0.12;
      ctx.font = `900 ${Math.round(h * 0.62)}px ${FONT_DISPLAY}`;
      ctx.fillStyle = fgCol;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(isFinal ? (step === 0 ? '01' : 'GO') : `0${step + 1}`, w * 0.5, h * 0.5);
      ctx.restore();

      // Main impact kinetic lockup
      ctx.save();
      ctx.translate(w * 0.5, h * 0.45);
      ctx.rotate(step === 0 ? -0.07 : step === 1 ? 0.06 : 0);
      const sc = lerp(1.48, 1.0, clamp(sp, 0, 1.25));
      ctx.scale(sc, sc);
      const fs = Math.round(clamp(w * (isPortrait ? 0.16 : 0.135), 52, 200));
      ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      fillCrispGlyph(ctx, word, 0, 0, fgCol, { offsetColor: offCol, ox: 8 * scale, oy: 8 * scale, rgbSplit: rgbKick });
      ctx.restore();

      drawRadialBurst(ctx, w * 0.5, h * 0.45, stepAge, line.id * 10 + step, scale, offCol, fgCol, 22);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, step !== 1, offCol, 'center-clean', { y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 2. TATEGAKI_GLASS_SPLIT ("画面の向こうで きみが指を構えた")
    // Left: Vertical Japanese editorial | Right: Diagonal clipped vocalist glass pane!
    // -----------------------------------------------------------------------
    case 'TATEGAKI_GLASS_SPLIT': {
      drawPorcelainEditorialGrid(ctx, w, h, t, plan.accent, s.kick);

      // Right diagonal clipped glass window revealing vocalist reaching out!
      const splitSlide = easeOutExpo(clamp(localT / 0.55));
      if (!isPortrait) {
        drawDiagonalArtPane(
          ctx,
          img,
          w,
          h,
          'right',
          lerp(0.95, 0.49, splitSlide),
          lerp(0.85, 0.35, splitSlide),
          plan.accent,
          1.06 + progress * 0.06,
          0.06
        );
      } else {
        drawCoverImage(ctx, img, w, h, 1.08 + progress * 0.05, 0.05, -0.04, 0.42);
      }

      // Vertical Japanese (縦書き) cascading cleanly down the left white editorial space!
      const vFs = Math.round(clamp(Math.min(w, h) * (isPortrait ? 0.088 : 0.072), 34, 78));
      const vx = isPortrait ? w * 0.19 : w * 0.16;
      drawVerticalPhrase(ctx, phraseA, t, vx, h * 0.13, vFs, `400 ${vFs}px ${FONT_IMPACT}`, {
        fill: '#0B1024',
        activeFill: '#009BE0',
        ghostColor: '#0B1024',
        offsetColor: 'rgba(0, 200, 255, 0.38)',
        maxHeight: h * 0.62,
      });

      // Vertical cyan editorial hairline + tiny Japanese metadata
      ctx.save();
      ctx.fillStyle = '#FF1F7A';
      ctx.fillRect(vx + vFs * 0.76, h * 0.14, 3, h * 0.48 * splitSlide);
      ctx.font = `800 ${Math.round(clamp(13 * scale, 12, 16))}px ${FONT_MONO}`;
      ctx.fillStyle = '#0B1024';
      ctx.fillText('01 // THROUGH THE GLASS', vx + vFs * 0.98, h * 0.16);
      ctx.restore();

      // Bar 2: Phrase B "きみが指を構えた" slices across with a magenta target bracket!
      if (inBar2 || bar2Age > -0.1) {
        const bSp = springOut(bar2Age, 22, 0.55);
        const bx = isPortrait ? w * 0.56 : w * 0.61;
        const by = isPortrait ? h * 0.56 : h * 0.53;
        const bFs = Math.round(clamp(w * (isPortrait ? 0.074 : 0.052), 28, 76));

        // Clean high-contrast ink bar holding Phrase B over the artwork side!
        const barW = Math.min(w * 0.58, bFs * (bText.length + 1.8)) * clamp(bSp, 0.05, 1.05);
        const barH = bFs * 1.65;
        ctx.save();
        ctx.fillStyle = '#0B1024';
        ctx.fillRect(bx - barW * 0.5, by - barH * 0.5, barW, barH);
        ctx.fillStyle = '#FF1F7A';
        ctx.fillRect(bx - barW * 0.5, by - barH * 0.5, 8 * scale, barH);

        // Lock-on target reticle around the reaching fingertips!
        const retR = 54 * scale * clamp(bSp, 0.1, 1.15);
        ctx.strokeStyle = '#FF1F7A';
        ctx.lineWidth = 2.5 * scale;
        ctx.beginPath();
        ctx.arc(bx, by - barH * 0.92, retR, 0, Math.PI * 2);
        ctx.stroke();
        drawRegistrationMark(ctx, bx, by - barH * 0.92, retR * 0.4, '#00E5FF');
        ctx.restore();

        drawKineticPhrase(ctx, phraseB, t, bx, by + 2 * scale, bFs, `900 ${bFs}px ${FONT_KAKU}`, {
          fill: '#FFFFFF',
          activeFill: '#00E5FF',
          ghostColor: '#FFFFFF',
          maxWidth: barW * 0.92,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, plan.accent, 'left-editorial', { x: w * 0.06, y: h * 0.80 });
      break;
    }

    // -----------------------------------------------------------------------
    // 3. GRAVITY_DROP_CATCH ("落ちてくる光 ひとつずつ受け止めて")
    // Characters physically fall from top with luminous trails onto an optical shelf!
    // -----------------------------------------------------------------------
    case 'GRAVITY_DROP_CATCH': {
      drawPorcelainEditorialGrid(ctx, w, h, t, '#00B8FF', s.kick);

      // Subtle diagonally cropped giant background word "LIGHT"
      ctx.save();
      ctx.globalAlpha = 0.07;
      ctx.translate(w * 0.5, h * 0.42);
      ctx.rotate(-0.14);
      ctx.font = `900 ${Math.round(h * 0.42)}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#0098DB';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('LIGHT', 0, 0);
      ctx.restore();

      // Framed right-top luminous prism art inset (clean graphic collage!)
      if (!isPortrait) {
        const iw = w * 0.28;
        const ih = h * 0.34;
        ctx.save();
        ctx.fillStyle = '#0B1024';
        ctx.fillRect(w * 0.67 + 8, h * 0.08 + 8, iw, ih);
        ctx.save();
        ctx.beginPath();
        ctx.rect(w * 0.67, h * 0.08, iw, ih);
        ctx.clip();
        drawCoverImage(ctx, img, w, h, 1.12, 0.12, -0.08, 0.92);
        ctx.restore();
        ctx.strokeStyle = '#00B8FF';
        ctx.lineWidth = 3;
        ctx.strokeRect(w * 0.67, h * 0.08, iw, ih);
        ctx.restore();
      }

      // Catch shelf line
      const shelfY = h * 0.45;
      ctx.save();
      ctx.strokeStyle = '#0B1024';
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      ctx.moveTo(w * 0.08, shelfY);
      ctx.lineTo(w * 0.92, shelfY);
      ctx.stroke();
      ctx.restore();

      // Phrase A: Each character falls from top of frame with a vertical cyan light streak!
      const fsA = Math.round(clamp(w * (isPortrait ? 0.105 : 0.078), 38, 114));
      ctx.save();
      ctx.font = `400 ${fsA}px ${FONT_IMPACT}`;
      const spreadX = w * (isPortrait ? 0.78 : 0.56);
      const baseX = isPortrait ? w * 0.11 : w * 0.09;
      for (let i = 0; i < phraseA.length; i++) {
        const ch = phraseA[i];
        const cx = baseX + (i + 0.5) * (spreadX / Math.max(1, phraseA.length));
        const age = t - ch.s;
        if (age < -0.18) continue;
        const sp = springOut(age + 0.12, 18, 0.46);
        const dropY = lerp(-fsA * 1.4, shelfY - fsA * 0.56, sp);

        // Luminous vertical trail while falling
        if (age < 0.35) {
          const trailA = clamp(1 - age / 0.35) * 0.55;
          const tg = ctx.createLinearGradient(cx, 0, cx, dropY);
          tg.addColorStop(0, 'rgba(0, 184, 255, 0)');
          tg.addColorStop(1, `rgba(0, 184, 255, ${trailA})`);
          ctx.fillStyle = tg;
          ctx.fillRect(cx - fsA * 0.12, 0, fsA * 0.24, Math.max(0, dropY));
        }

        ctx.save();
        ctx.translate(cx, dropY);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        const isLast = i === phraseA.length - 1; // "光"!
        fillCrispGlyph(ctx, ch.c, 0, 0, isLast ? '#00A8F0' : '#0B1024', {
          offsetColor: isLast ? '#FF1F7A' : 'rgba(0, 184, 255, 0.32)',
          ox: 5 * scale,
          oy: 5 * scale,
        });
        ctx.restore();

        // Tiny spark burst when each letter lands on shelf!
        if (age >= 0 && age < 0.35) {
          drawSparkStar(ctx, cx, shelfY, (1 - age / 0.35) * 18 * scale, '#00B8FF');
        }
      }
      ctx.restore();

      // Bar 2: Phrase B "ひとつずつ受け止めて" caught smoothly beneath the shelf!
      if (inBar2 || bar2Age > -0.12) {
        const fsB = Math.round(clamp(w * (isPortrait ? 0.070 : 0.054), 28, 78));
        drawKineticPhrase(ctx, phraseB, t, isPortrait ? w * 0.5 : w * 0.10, shelfY + fsB * 1.28, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          align: isPortrait ? 'center' : 'left',
          fill: '#FF1F7A',
          activeFill: '#0B1024',
          ghostColor: '#FF1F7A',
          offsetColor: 'rgba(0, 200, 255, 0.28)',
          maxWidth: w * 0.82,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#00A8F0', 'left-editorial', { x: w * 0.09, y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 4. DIAGONAL_RAIN_RIBBON ("ノーツの雨に 声をのせて走るよ")
    // Slanted 14° cosmic rain + kinetic scrolling graphic tape + speed-sheared run!
    // -----------------------------------------------------------------------
    case 'DIAGONAL_RAIN_RIBBON': {
      drawGradedBackdrop(ctx, img, w, h, 1.06 + progress * 0.08, -progress * 0.04, 0, 'rgba(6, 12, 32, 0.62)');

      // Diagonal geometric rain bars streaking across at -14 deg!
      ctx.save();
      ctx.translate(w * 0.5, h * 0.5);
      ctx.rotate(-0.24);
      for (let i = 0; i < 42; i++) {
        const s1 = hash11(i * 11.3 + 4.1);
        const s2 = hash11(i * 5.7 + 9.2);
        const rx = (s1 - 0.5) * w * 1.5;
        const speed = 380 + s2 * 520;
        const ry = (((t * speed + s1 * 1200) % (h * 1.6)) - h * 0.8);
        const rLen = (32 + s2 * 88) * scale;
        ctx.fillStyle = i % 3 === 0 ? '#D9FF00' : '#00E5FF';
        ctx.globalAlpha = 0.25 + s2 * 0.45;
        ctx.fillRect(rx, ry, 2.5 * scale, rLen);
      }
      ctx.restore();

      // Scrolling kinetic graphic ribbon slicing across upper-left -> lower-right
      drawKineticTape(ctx, w, h, h * 0.24, -0.12, t, 220, '#00E5FF', '#050914', 'NOTE RAIN // VOICE RUNNING AT LIGHT SPEED', Math.max(24, h * 0.036));
      drawKineticTape(ctx, w, h, h * 0.78, -0.12, t, -190, '#0B1228', '#D9FF00', '189.11 BPM // LIGHT-SPEED ENCORE', Math.max(22, h * 0.032));

      // Phrase A + Speed-sheared Phrase B riding the tilted wind vector!
      ctx.save();
      ctx.translate(w * 0.5, h * 0.47);
      ctx.rotate(-0.085);
      const fsA = Math.round(clamp(w * (isPortrait ? 0.095 : 0.072), 36, 106));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.082 : 0.066), 32, 96));

      drawKineticPhrase(ctx, phraseA, t, -w * 0.06, -fsA * 0.62, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: '#00E5FF',
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        skewX: -0.16,
        maxWidth: w * 0.84,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.05, fsB * 0.72, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#D9FF00',
          activeFill: '#FFFFFF',
          ghostColor: '#D9FF00',
          offsetColor: '#00B8FF',
          skewX: -0.22,
          maxWidth: w * 0.86,
          charTransform: (_i, _tot, age, act) => {
            const sp = springOut(age + 0.05, 28, 0.52);
            return {
              dx: (1 - sp) * 180 * scale,
              scale: 1 + act * 0.15,
              alpha: smoothstep(-0.08, 0.05, age),
            };
          },
        });
      }
      ctx.restore();

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#00E5FF', 'center-clean', { y: h * 0.68 });
      break;
    }

    // -----------------------------------------------------------------------
    // 5. POP_QUADRANT_TAPS ("タップのたびに わたしは歌になる")
    // Bar 1: 4 Swiss graphic quadrants invert & bounce per tap! Bar 2: Opens into singing wave!
    // -----------------------------------------------------------------------
    case 'POP_QUADRANT_TAPS': {
      if (!inBar2) {
        // BAR 1: 4-Quadrant Pop-Art Tactile Matrix!
        const quadColors = ['#0B1024', '#00D8FF', '#FF1F7A', '#D9FF00'];
        const activeQuad = Math.floor(clamp((t - line.start) / Math.max(0.3, plan.phraseAEnd - line.start)) * 4) % 4;
        const halfW = w * 0.5;
        const halfH = h * 0.5;
        const labels = ['TAP 01', 'TAP 02', 'TAP 03', 'TAP 04'];

        for (let q = 0; q < 4; q++) {
          const qx = (q % 2) * halfW;
          const qy = Math.floor(q / 2) * halfH;
          const isLit = q <= activeQuad;
          ctx.fillStyle = isLit ? quadColors[q] : '#F5F8FD';
          ctx.fillRect(qx, qy, halfW, halfH);
          ctx.strokeStyle = '#0B1024';
          ctx.lineWidth = 3;
          ctx.strokeRect(qx, qy, halfW, halfH);

          // Quadrant label placed at inner-edge away from top-left ACT corner stamp
          ctx.font = `800 ${Math.round(clamp(16 * scale, 12, 20))}px ${FONT_MONO}`;
          ctx.fillStyle = isLit ? (q === 3 || q === 1 ? '#0B1024' : '#FFFFFF') : 'rgba(11,16,36,0.35)';
          const isLeftQ = q % 2 === 0;
          const isTopQ = q < 2;
          ctx.textAlign = isLeftQ ? 'right' : 'left';
          ctx.textBaseline = isTopQ ? 'top' : 'bottom';
          ctx.fillText(
            labels[q],
            isLeftQ ? qx + halfW - 20 * scale : qx + 20 * scale,
            isTopQ ? qy + 20 * scale : qy + halfH - 20 * scale
          );
        }

        // Bold center plate holding Phrase A with key-press bounce!
        const fsA = Math.round(clamp(w * (isPortrait ? 0.105 : 0.082), 38, 120));
        ctx.save();
        ctx.fillStyle = '#FFFFFF';
        const plateW = Math.min(w * 0.88, fsA * (phraseA.length + 1.4));
        const plateH = fsA * 1.62;
        ctx.fillRect(w * 0.5 - plateW * 0.5, h * 0.45 - plateH * 0.5, plateW, plateH);
        ctx.strokeStyle = '#0B1024';
        ctx.lineWidth = 5 * scale;
        ctx.strokeRect(w * 0.5 - plateW * 0.5, h * 0.45 - plateH * 0.5, plateW, plateH);
        ctx.restore();

        drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.45, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
          fill: '#0B1024',
          activeFill: '#FF1F7A',
          ghostColor: '#0B1024',
          offsetColor: '#00D8FF',
          maxWidth: plateW * 0.9,
          charTransform: (_i, _tot, age, act) => {
            const tap = Math.exp(-Math.max(0, age) * 14) * 28 * scale;
            return { dy: age < 0 ? -36 * scale : tap, scale: 1 + act * 0.18, alpha: smoothstep(-0.08, 0.04, age) };
          },
        });
      } else {
        // BAR 2: Quadrants burst open into luminous song stage!
        drawPorcelainEditorialGrid(ctx, w, h, t, '#FF1F7A', s.kick);
        drawCoverImage(ctx, img, w, h, 1.04 + bar2Age * 0.04, 0.08, 0, 0.36);

        // Sweeping 5-line musical stave ribbon radiating behind "わたしは歌になる"
        const staveP = easeOutExpo(clamp(bar2Age / 0.7));
        ctx.save();
        ctx.strokeStyle = 'rgba(0, 184, 255, 0.55)';
        ctx.lineWidth = 2 * scale;
        for (let k = -2; k <= 2; k++) {
          ctx.beginPath();
          for (let j = 0; j <= 40; j++) {
            const u = j / 40;
            const x = lerp(0, w * staveP, u);
            const y = h * 0.45 + k * 14 * scale + Math.sin(u * 9 - t * 7) * 20 * scale;
            if (j === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        ctx.restore();

        const fsB = Math.round(clamp(w * (isPortrait ? 0.095 : 0.078), 36, 114));
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.45, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#0B1024',
          activeFill: '#FF1F7A',
          ghostColor: '#0B1024',
          offsetColor: '#00D8FF',
          maxWidth: w * 0.88,
        });
        drawRadialBurst(ctx, w * 0.5, h * 0.45, bar2Age, line.id, scale, '#FF1F7A', '#00D8FF', 26);
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#FF1F7A', 'center-clean', { y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 6. STROBE_321_TUNNEL ("スリー、ツー、ワンで 世界が加速する")
    // Fullscreen polarity flips: 03 Lime -> 02 Magenta -> 01 Cyan -> Warp Tunnel!
    // -----------------------------------------------------------------------
    case 'STROBE_321_TUNNEL': {
      if (!inBar2) {
        const pA = clamp((t - line.start) / Math.max(0.4, plan.phraseAEnd - line.start));
        const slot = pA < 0.34 ? 0 : pA < 0.67 ? 1 : 2;
        const bgCols = ['#D9FF00', '#FF1F7A', '#00E5FF'];
        const fgCols = ['#070B18', '#FFFFFF', '#070B18'];
        const digits = ['03', '02', '01'];
        const slotAge = (pA - slot * 0.33) * (plan.phraseAEnd - line.start);
        const sp = springOut(slotAge, 28, 0.52);

        ctx.fillStyle = bgCols[slot];
        ctx.fillRect(0, 0, w, h);

        // Giant fullscreen graphic numeral behind the Japanese count
        ctx.save();
        ctx.translate(w * 0.5, h * 0.48);
        const dSc = lerp(1.5, 1.0, clamp(sp, 0, 1.2));
        ctx.scale(dSc, dSc);
        ctx.font = `900 ${Math.round(h * 0.68)}px ${FONT_DISPLAY}`;
        ctx.fillStyle = fgCols[slot];
        ctx.globalAlpha = 0.16;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(digits[slot], 0, 0);
        ctx.restore();

        // Bold crisp Japanese count
        const fsA = Math.round(clamp(w * (isPortrait ? 0.105 : 0.084), 38, 122));
        drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.45, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
          fill: fgCols[slot],
          activeFill: slot === 1 ? '#D9FF00' : '#FFFFFF',
          ghostColor: fgCols[slot],
          offsetColor: slot === 0 ? '#FF1F7A' : '#070B18',
          maxWidth: w * 0.88,
        });
      } else {
        // BAR 2: Rocket into 3D Prism Warp Tunnel ("世界が加速する")!
        drawGradedBackdrop(ctx, img, w, h, 1.08 + bar2Age * 0.25, 0, 0, 'rgba(5, 9, 22, 0.58)');
        drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.46, 54, '#00E5FF', '#D9FF00', 0.85);

        // Expanding octagonal warp frames
        ctx.save();
        for (let i = 0; i < 6; i++) {
          const p = ((t * 2.2 + i / 6) % 1);
          const r = Math.pow(p, 2) * Math.hypot(w, h) * 0.72;
          ctx.strokeStyle = i % 2 === 0 ? '#D9FF00' : '#00E5FF';
          ctx.globalAlpha = Math.sin(p * Math.PI) * 0.55;
          ctx.lineWidth = (2 + p * 5) * scale;
          ctx.strokeRect(w * 0.5 - r, h * 0.46 - r * 0.58, r * 2, r * 1.16);
        }
        ctx.restore();

        const fsB = Math.round(clamp(w * (isPortrait ? 0.105 : 0.088), 38, 130));
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.45, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FFFFFF',
          activeFill: '#D9FF00',
          ghostColor: '#00E5FF',
          offsetColor: '#FF1F7A',
          skewX: -0.18,
          rgbSplit: rgbKick + 2 * scale,
          maxWidth: w * 0.88,
          charTransform: (_i, _tot, age, act) => {
            const sp = springOut(age + 0.05, 30, 0.5);
            return { scale: lerp(0.35, 1.0, clamp(sp, 0, 1.3)) + act * 0.16, alpha: smoothstep(-0.08, 0.04, age) };
          },
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, inBar2, plan.accent, 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 7. STAIRCASE_ASCENT ("もっと速く もっと高く")
    // Escalating kinetic stair blocks climbing upward & scaling larger!
    // -----------------------------------------------------------------------
    case 'STAIRCASE_ASCENT': {
      drawGradedBackdrop(ctx, img, w, h, 1.1 + progress * 0.18, 0, -progress * 0.06, 'rgba(6, 10, 24, 0.68)');
      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.85, 40, plan.accent, plan.secondary, 0.72);

      // Diagonal rising graphic stairs behind the two phrases
      ctx.save();
      ctx.translate(w * 0.5, h * 0.48);
      ctx.rotate(-0.11);

      // Step 1 (lower-left): もっと速く
      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.068), 34, 98));
      drawKineticPhrase(ctx, phraseA, t, -w * (isPortrait ? 0.06 : 0.14), h * 0.06, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#00E5FF',
        activeFill: '#FFFFFF',
        ghostColor: '#00E5FF',
        offsetColor: '#070B18',
        maxWidth: w * 0.78,
      });

      // Step 2 (higher-right & 1.25x BIGGER!): もっと高く
      if (inBar2 || bar2Age > -0.1) {
        const fsB = Math.round(clamp(w * (isPortrait ? 0.105 : 0.086), 40, 126));
        drawKineticPhrase(ctx, phraseB, t, w * (isPortrait ? 0.06 : 0.12), -h * 0.13, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#D9FF00',
          activeFill: '#FF1F7A',
          ghostColor: '#D9FF00',
          offsetColor: '#FF1F7A',
          rgbSplit: rgbKick,
          maxWidth: w * 0.82,
          charTransform: (i, tot, age, act) => {
            const sp = springOut(age + 0.04, 28, 0.5);
            return {
              dy: (1 - sp) * 100 * scale - (i / Math.max(1, tot)) * 24 * scale,
              scale: 1 + act * 0.18,
              alpha: smoothstep(-0.07, 0.05, age),
            };
          },
        });
      }
      ctx.restore();

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, plan.accent, 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 8. SPOTLIGHT_VOID_CALL ("ついてきてね")
    // Hyper-minimal black void with a single breathing white-cyan spotlight before drop!
    // -----------------------------------------------------------------------
    case 'SPOTLIGHT_VOID_CALL': {
      ctx.fillStyle = '#040710';
      ctx.fillRect(0, 0, w, h);

      // Single crisp circular spotlight breathing with vocal
      const cx = w * 0.5;
      const cy = h * 0.45;
      const spotR = lerp(Math.min(w, h) * 0.34, Math.min(w, h) * 0.18, progress) + s.choir * 28 * scale;
      const rad = ctx.createRadialGradient(cx, cy, 4, cx, cy, spotR * 1.45);
      rad.addColorStop(0, 'rgba(0, 229, 255, 0.28)');
      rad.addColorStop(0.55, 'rgba(0, 229, 255, 0.06)');
      rad.addColorStop(1, 'rgba(4, 7, 16, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      // Rotating fine lock-on aperture ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * 1.6);
      ctx.strokeStyle = plan.accent;
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      ctx.arc(0, 0, spotR, 0, Math.PI * 1.35);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(0, 0, spotR * 0.86, Math.PI, Math.PI * 1.85);
      ctx.stroke();
      ctx.restore();

      const fs = Math.round(clamp(w * (isPortrait ? 0.105 : 0.078), 36, 114));
      drawKineticPhrase(ctx, phraseA, t, cx, cy, fs, `400 ${fs}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: plan.accent,
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        tracking: fs * 0.12,
        maxWidth: w * 0.86,
      });

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, plan.accent, 'center-clean', { y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 9. C1_POSTER_MASKED_HOOK (Chorus 1 Hero: "光速アンコール 止まらないで / まだいけるでしょ")
    // Colossal image-masked katakana + graphic poster + whip-in Bar 2 ribbon!
    // -----------------------------------------------------------------------
    case 'C1_POSTER_MASKED_HOOK': {
      const dark = plan.polarity === 'dark';
      if (!dark) {
        drawPorcelainEditorialGrid(ctx, w, h, t, '#FF1F7A', s.kick);
        drawCoverImage(ctx, img, w, h, 1.06 + s.kick * 0.02, 0.04, 0, 0.34);
      } else {
        drawGradedBackdrop(ctx, img, w, h, 1.06 + progress * 0.08, 0, -0.02, 'rgba(6, 12, 34, 0.56)');
      }

      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.44, 34, plan.accent, plan.secondary, 0.48 + s.kick * 0.3);

      // Colossal ghost echo drifting behind
      const fsA = Math.round(clamp(w * (isPortrait ? 0.122 : 0.104), 44, 156));
      ctx.save();
      ctx.globalAlpha = dark ? 0.08 : 0.06;
      ctx.font = `400 ${Math.round(fsA * 2.4)}px ${FONT_IMPACT}`;
      ctx.fillStyle = dark ? '#FFFFFF' : '#0B1024';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(aText, w * 0.5 + Math.sin(t * 0.8) * 32 * scale, h * 0.38);
      ctx.restore();

      // Twin razor-sharp parallel slash bars
      const slashIn = easeOutExpo(clamp(localT / 0.32));
      ctx.save();
      ctx.translate(w * 0.5, h * 0.39);
      ctx.rotate(-0.05);
      ctx.fillStyle = plan.accent;
      ctx.fillRect(-w * 0.65 * slashIn, -fsA * 0.68, w * 1.3 * slashIn, 7 * scale);
      ctx.fillStyle = plan.secondary;
      ctx.fillRect(-w * 0.55 * slashIn, fsA * 0.58, w * 1.1 * slashIn, 5 * scale);
      ctx.restore();

      // ARTWORK-CLIPPED COLOSSAL KATAKANA!
      const revealA = clamp((t - line.start) / Math.max(0.35, plan.phraseAEnd - line.start));
      drawImageMaskedText(ctx, aText, w * 0.5, h * 0.39, fsA, `400 ${fsA}px ${FONT_IMPACT}`, img, revealA, {
        angle: -0.05,
        strokeColor: dark ? '#FFFFFF' : '#0B1024',
        offsetColor: plan.accent,
        tintOverlay: dark ? 'rgba(0, 224, 255, 0.18)' : 'rgba(255, 31, 122, 0.12)',
        maxWidth: w * 0.88,
        beatScale: 1 + beatBump * 0.04,
      });

      // Bar 2: Whip-in angled bold graphic stamp bar ("止まらないで" / "まだいけるでしょ")
      if (inBar2 || bar2Age > -0.14) {
        const bRev = easeOutExpo(clamp((t - plan.phraseBStart + 0.14) / 0.28));
        const fsB = Math.round(clamp(w * (isPortrait ? 0.072 : 0.056), 28, 82));
        ctx.save();
        ctx.translate(w * 0.5, h * 0.575);
        ctx.rotate(-0.05);
        const rw = Math.min(w * 0.88, fsB * (bText.length + 2.4)) * bRev;
        const rh = fsB * 1.56;
        ctx.fillStyle = dark ? '#D9FF00' : '#0B1024';
        ctx.beginPath();
        ctx.moveTo(-rw * 0.5 + 18 * scale, -rh * 0.5);
        ctx.lineTo(rw * 0.5 + 18 * scale, -rh * 0.5);
        ctx.lineTo(rw * 0.5 - 18 * scale, rh * 0.5);
        ctx.lineTo(-rw * 0.5 - 18 * scale, rh * 0.5);
        ctx.closePath();
        ctx.fill();

        drawKineticPhrase(ctx, phraseB, t, 0, 2 * scale, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: dark ? '#070B18' : '#FFFFFF',
          activeFill: dark ? '#FF1F7A' : '#00E5FF',
          ghostColor: dark ? '#070B18' : '#FFFFFF',
          maxWidth: rw * 0.92,
        });
        ctx.restore();
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.39, localT, line.id, scale, plan.accent, plan.secondary, 28);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, dark, plan.accent, 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 10. C1_MANGA_DIPTYCH_DANCE ("判定ラインの上で きみと踊る" / "最後のひとつまで...")
    // Top framed cinema art band + Bottom crisp high-contrast kinetic dance typography!
    // ZERO dark text on dark image!
    // -----------------------------------------------------------------------
    case 'C1_MANGA_DIPTYCH_DANCE': {
      const dark = plan.polarity === 'dark';
      if (!dark) {
        drawPorcelainEditorialGrid(ctx, w, h, t, plan.accent, s.kick);
      } else {
        drawCyberBlueprintGrid(ctx, w, h, t, plan.accent, s.kick);
      }

      // Top Cinema Panel (framed cleanly inside 10%..48% height with crisp border!)
      const bandX = w * 0.06;
      const bandW = w * 0.88;
      const bandY = h * 0.09;
      const bandH = h * 0.37;
      ctx.save();
      ctx.fillStyle = '#070B18';
      ctx.fillRect(bandX + 8 * scale, bandY + 8 * scale, bandW, bandH);
      ctx.save();
      ctx.beginPath();
      ctx.rect(bandX, bandY, bandW, bandH);
      ctx.clip();
      drawCoverImage(ctx, img, w, h, 1.06 + progress * 0.08, Math.sin(t * 0.7) * 0.03, -0.04, 1);
      // Subtle luminous light-ribbon dancing inside the cinema panel
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const rx = lerp(bandX, bandX + bandW, u);
        const ry = bandY + bandH * 0.72 + Math.sin(u * 10 - t * 10) * 14 * scale;
        if (i === 0) ctx.moveTo(rx, ry);
        else ctx.lineTo(rx, ry);
      }
      ctx.stroke();
      ctx.restore();
      ctx.strokeStyle = dark ? '#00E5FF' : '#0B1024';
      ctx.lineWidth = 3.5 * scale;
      ctx.strokeRect(bandX, bandY, bandW, bandH);
      ctx.restore();

      // Clean generous lower stage (54%..74% height) — ultra-high contrast dancing lyrics!
      const fsA = Math.round(clamp(w * (isPortrait ? 0.078 : 0.056), 30, 82));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.092 : 0.070), 34, 102));

      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.555, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: dark ? '#FFFFFF' : '#0B1024',
        activeFill: plan.accent,
        ghostColor: dark ? '#FFFFFF' : '#0B1024',
        offsetColor: dark ? 'rgba(0,224,255,0.4)' : 'rgba(255,31,122,0.22)',
        maxWidth: w * 0.88,
        charTransform: (i, _tot, age, act) => ({
          dy: Math.sin(i * 0.9 - t * 9) * 12 * scale + (1 - easeOutCubic(clamp((age + 0.1) * 4))) * 28 * scale,
          rot: Math.cos(i * 0.9 - t * 9) * 0.07,
          scale: 1 + act * 0.14,
          alpha: smoothstep(-0.1, 0.06, age),
        }),
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.675, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: dark ? '#FFB800' : '#FF1F7A',
          activeFill: '#00E5FF',
          ghostColor: dark ? '#FFB800' : '#FF1F7A',
          offsetColor: dark ? '#FF1F7A' : '#0B1024',
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, dark, plan.accent, 'center-clean', { y: h * 0.79 });
      break;
    }

    // -----------------------------------------------------------------------
    // 11. C1_IRIS_GOLD_PERFECT ("パーフェクトの声 胸に響かせて")
    // Expanding dark circular iris framing golden burst + crisp white/gold type!
    // -----------------------------------------------------------------------
    case 'C1_IRIS_GOLD_PERFECT': {
      ctx.fillStyle = '#060914';
      ctx.fillRect(0, 0, w, h);

      // Circular golden iris expanding from center
      const cx = w * 0.5;
      const cy = h * 0.44;
      const irisR = easeOutExpo(clamp(localT / 0.55)) * Math.hypot(w, h) * 0.48;
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(10, irisR), 0, Math.PI * 2);
      ctx.clip();
      drawCoverImage(ctx, img, w, h, 1.04 + progress * 0.08, 0, 0, 0.88);
      // Deliberate dark radial spotlight core so WHITE/GOLD typography pops with 12:1 contrast!
      const coreScrim = ctx.createRadialGradient(cx, cy, 10, cx, cy, irisR);
      coreScrim.addColorStop(0, 'rgba(6, 10, 22, 0.72)');
      coreScrim.addColorStop(0.55, 'rgba(6, 10, 22, 0.52)');
      coreScrim.addColorStop(1, 'rgba(6, 10, 22, 0.18)');
      ctx.fillStyle = coreScrim;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();

      // Concentric crisp gold & cyan precision rings
      ctx.save();
      ctx.strokeStyle = '#FFB800';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(10, irisR), 0, Math.PI * 2);
      ctx.stroke();
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 1.5 * scale;
      ctx.beginPath();
      ctx.arc(cx, cy, Math.max(10, irisR * 0.86), 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      // Pure vector PERFECT!! emblem above
      const bSp = springOut(localT, 28, 0.5);
      ctx.save();
      ctx.translate(cx, cy - h * 0.16);
      ctx.scale(clamp(bSp, 0.1, 1.25), clamp(bSp, 0.1, 1.25));
      const bfs = Math.round(clamp(28 * scale, 18, 34));
      ctx.font = `900 ${bfs}px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const btw = ctx.measureText('PERFECT!!').width;
      fillCrispGlyph(ctx, 'PERFECT!!', 0, 0, '#FFB800', { offsetColor: '#FF1F7A', ox: 3 * scale, oy: 3 * scale });
      drawSparkStar(ctx, -btw * 0.5 - 24 * scale, 0, 14 * scale, '#FFB800');
      drawSparkStar(ctx, btw * 0.5 + 24 * scale, 0, 14 * scale, '#FFB800');
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.072), 34, 104));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.076 : 0.060), 30, 86));
      drawKineticPhrase(ctx, phraseA, t, cx, cy - fsA * 0.22, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: '#FFB800',
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxWidth: w * 0.86,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, cx, cy + fsB * 1.15, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#00E5FF',
          activeFill: '#FFB800',
          ghostColor: '#00E5FF',
          offsetColor: '#070B18',
          maxWidth: w * 0.86,
        });
      }

      drawRadialBurst(ctx, cx, cy, localT, line.id, scale, '#FFB800', '#00E5FF', 28);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 12. C1_INVERT_WAVE_BEAT ("このビートが 終わるまで歌うよ")
    // Bar 1: Crisp White Left-Stack -> Bar 2: Instant Obsidian Polarity Flip + Cyan Waveform!
    // -----------------------------------------------------------------------
    case 'C1_INVERT_WAVE_BEAT': {
      const darkNow = inBar2;
      if (!darkNow) {
        drawPorcelainEditorialGrid(ctx, w, h, t, '#FF1F7A', s.kick);
        drawKineticTape(ctx, w, h, h * 0.16, 0, t, 260, '#0B1024', '#D9FF00', 'BEAT NEVER STOPS // SINGING ON THE PULSE', Math.max(24, h * 0.036));
        const fsA = Math.round(clamp(w * (isPortrait ? 0.105 : 0.086), 38, 128));
        drawKineticPhrase(ctx, phraseA, t, isPortrait ? w * 0.5 : w * 0.10, h * 0.45, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
          align: isPortrait ? 'center' : 'left',
          fill: '#0B1024',
          activeFill: '#FF1F7A',
          ghostColor: '#0B1024',
          offsetColor: '#00D8FF',
          maxWidth: w * 0.82,
        });
      } else {
        // INSTANT OBSIDIAN POLARITY FLIP ON BAR 2!
        ctx.fillStyle = '#060914';
        ctx.fillRect(0, 0, w, h);
        drawCoverImage(ctx, img, w, h, 1.08, 0.04, 0, 0.2);

        // Giant pulsing cyan-magenta audio waveform slicing across center!
        ctx.save();
        ctx.strokeStyle = '#00E5FF';
        ctx.lineWidth = (4 + s.kick * 6) * scale;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = u * w;
          const amp = (28 + s.bass * 110 + s.kick * 55) * scale * Math.sin(u * Math.PI);
          const y = h * 0.45 + Math.sin(u * 26 - t * 22) * amp;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();

        const fsB = Math.round(clamp(w * (isPortrait ? 0.095 : 0.078), 36, 118));
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.45, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FFFFFF',
          activeFill: '#D9FF00',
          ghostColor: '#FFFFFF',
          offsetColor: '#FF1F7A',
          rgbSplit: rgbKick + 2 * scale,
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, darkNow, darkNow ? '#D9FF00' : '#FF1F7A', darkNow ? 'center-clean' : 'left-editorial', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 13. C1_CONSTELLATION_1000 ("千のノーツを 全部つなげて")
    // Deep indigo starlight + rolling 0000->1000 counter + glowing laser constellation!
    // -----------------------------------------------------------------------
    case 'C1_CONSTELLATION_1000': {
      drawGradedBackdrop(ctx, img, w, h, 1.05 + progress * 0.08, 0, 0, 'rgba(6, 12, 32, 0.56)');

      // Giant kinetic 0000 -> 1000 odometer watermark
      const num = Math.min(1000, Math.floor(easeOutCubic(clamp(localT / 1.35)) * 1000));
      ctx.save();
      ctx.globalAlpha = 0.2;
      ctx.font = `900 ${Math.round(h * 0.36)}px ${FONT_DISPLAY}`;
      ctx.fillStyle = plan.accent;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(num).padStart(4, '0'), w * 0.5, h * 0.43);
      ctx.restore();

      // Laser polyline connecting diamond star nodes
      const nodes = 8;
      const netP = clamp(localT / 1.15);
      ctx.save();
      ctx.strokeStyle = plan.accent;
      ctx.lineWidth = 2.5 * scale;
      ctx.beginPath();
      for (let i = 0; i < nodes; i++) {
        const u = i / (nodes - 1);
        if (u > netP) break;
        const nx = lerp(w * 0.12, w * 0.88, u);
        const ny = h * 0.44 + ((i % 2 === 0 ? -1 : 1) * 52 + Math.sin(t * 4 + i) * 10) * scale;
        if (i === 0) ctx.moveTo(nx, ny);
        else ctx.lineTo(nx, ny);
      }
      ctx.stroke();
      for (let i = 0; i < nodes; i++) {
        const u = i / (nodes - 1);
        if (u > netP) break;
        const nx = lerp(w * 0.12, w * 0.88, u);
        const ny = h * 0.44 + ((i % 2 === 0 ? -1 : 1) * 52 + Math.sin(t * 4 + i) * 10) * scale;
        drawSparkStar(ctx, nx, ny, 9 * scale, '#FFFFFF');
      }
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.092 : 0.074), 36, 108));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.084 : 0.066), 34, 96));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.37, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: plan.accent,
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        maxWidth: w * 0.86,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.54, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: plan.secondary,
          activeFill: '#FFFFFF',
          ghostColor: plan.secondary,
          offsetColor: '#070B18',
          maxWidth: w * 0.86,
        });
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.44, localT, line.id, scale, plan.accent, '#FFFFFF', 24);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, plan.accent, 'center-clean', { y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 14. C1_SKY_HORIZON_ARC ("フルコンボの空へ 手を伸ばして")
    // Arched upward sky typography soaring above a glowing golden horizon!
    // -----------------------------------------------------------------------
    case 'C1_SKY_HORIZON_ARC': {
      drawGradedBackdrop(ctx, img, w, h, 1.06 + progress * 0.1, 0, -progress * 0.05, 'rgba(8, 16, 44, 0.48)');
      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.58, 36, '#FFB800', '#00E5FF', 0.55);

      ctx.save();
      ctx.strokeStyle = 'rgba(255, 184, 0, 0.85)';
      ctx.lineWidth = 3 * scale;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 1.14, h * 0.82, -Math.PI * 0.68, -Math.PI * 0.32);
      ctx.stroke();
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.072), 34, 106));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.080 : 0.064), 32, 92));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.37, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: '#FFB800',
        ghostColor: '#FFFFFF',
        offsetColor: '#00C8FF',
        maxWidth: w * 0.88,
        charTransform: (i, tot, age, act) => {
          const u = tot > 1 ? (i / (tot - 1)) * 2 - 1 : 0;
          const sp = springOut(age + 0.05, 22, 0.54);
          return {
            dy: u * u * 44 * scale + (1 - sp) * 70 * scale,
            rot: u * 0.11,
            scale: 1 + act * 0.15,
            alpha: smoothstep(-0.1, 0.06, age),
          };
        },
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.55, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FFB800',
          activeFill: '#FFFFFF',
          ghostColor: '#FFB800',
          offsetColor: '#070B18',
          maxWidth: w * 0.86,
        });
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.40, localT, line.id, scale, '#FFB800', '#00E5FF', 26);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 15. V2_STICKER_MISS_OK ("ミスしたって 大丈夫 何度でも")
    // Clean airy pastel pop-zine grid + cracking [MISS] -> spring-flip [OK!!] sticker!
    // -----------------------------------------------------------------------
    case 'V2_STICKER_MISS_OK': {
      ctx.fillStyle = '#FFF9FC';
      ctx.fillRect(0, 0, w, h);
      drawCoverImage(ctx, img, w, h, 1.04 + progress * 0.04, 0, 0, 0.58);
      ctx.fillStyle = 'rgba(255, 252, 255, 0.54)';
      ctx.fillRect(0, 0, w, h);

      // Cracking [MISS ?] -> Flipping [OK!! ★] graphic pop sticker!
      const flipped = inBar2 || localT > 0.92;
      const badgeAge = flipped ? Math.max(0, localT - 0.92) : localT;
      const bSp = springOut(badgeAge, 26, 0.46);
      ctx.save();
      ctx.translate(w * 0.5, h * 0.24);
      ctx.rotate(flipped ? -0.05 : 0.07);
      ctx.scale(clamp(bSp, 0.1, 1.28), clamp(bSp, 0.1, 1.28));
      ctx.fillStyle = '#0B1024';
      ctx.fillRect(-118 * scale + 6, -28 * scale + 6, 236 * scale, 56 * scale);
      ctx.fillStyle = flipped ? '#00C4DC' : '#FF3D8A';
      ctx.fillRect(-118 * scale, -28 * scale, 236 * scale, 56 * scale);
      ctx.font = `900 ${Math.round(clamp(28 * scale, 18, 34))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(flipped ? 'OK!!' : 'MISS ?', flipped ? -14 * scale : 0, 2 * scale);
      if (flipped) drawSparkStar(ctx, 58 * scale, 0, 14 * scale, '#D9FF00');
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.092 : 0.072), 34, 102));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.076 : 0.060), 30, 86));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.43, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#0B1024',
        activeFill: '#FF3D8A',
        ghostColor: '#0B1024',
        offsetColor: '#00D8FF',
        maxWidth: w * 0.88,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.57, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FF3D8A',
          activeFill: '#00A8C8',
          ghostColor: '#FF3D8A',
          offsetColor: 'rgba(11,16,36,0.16)',
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#FF3D8A', 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 16. V2_ARCADE_WINDOW_RETRY ("リトライの音で また会えるから")
    // Clean split: Left crisp bold typography + arcade button | Right framed [RETRY.EXE] window!
    // ZERO busy pixel clutter behind the text!
    // -----------------------------------------------------------------------
    case 'V2_ARCADE_WINDOW_RETRY': {
      drawPorcelainEditorialGrid(ctx, w, h, t, '#FF3D8A', s.kick);

      const winSp = springOut(localT, 20, 0.56);
      if (!isPortrait) {
        const bw = w * 0.36;
        const bh = h * 0.48;
        const bx = lerp(w * 1.1, w * 0.57, clamp(winSp, 0, 1.05));
        const by = h * 0.21;
        drawRetroArcadeWindow(ctx, img, bx, by, bw, bh, 'RETRY.EXE', '#FF3D8A', 1.04 + beatBump * 0.04);
      } else {
        const bw = w * 0.76;
        const bh = h * 0.25;
        drawRetroArcadeWindow(ctx, img, w * 0.12, h * 0.10, bw, bh, 'RETRY.EXE', '#FF3D8A', 1.04);
      }

      // Tactile arcade [ RETRY ] button pressing down on left!
      const btnX = isPortrait ? w * 0.5 : w * 0.27;
      const btnY = isPortrait ? h * 0.43 : h * 0.27;
      const press = Math.sin(clamp(localT / 0.42) * Math.PI);
      const dy = press * 9 * scale;
      ctx.save();
      ctx.translate(btnX, btnY);
      ctx.fillStyle = '#0B1024';
      ctx.fillRect(-116 * scale, -24 * scale + 9 * scale, 232 * scale, 50 * scale);
      ctx.fillStyle = '#FF3D8A';
      ctx.fillRect(-116 * scale, -24 * scale + dy, 232 * scale, 50 * scale);
      ctx.font = `900 ${Math.round(clamp(23 * scale, 16, 28))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('RETRY', -16 * scale, 2 * scale + dy);
      drawRetryVectorIcon(ctx, 64 * scale, 1 * scale + dy, 12 * scale, '#FFFFFF');
      ctx.restore();

      // Ultra-legible lyrics in generous clean white space!
      const lx = isPortrait ? w * 0.5 : w * 0.08;
      const alignMode = isPortrait ? 'center' : 'left';
      const maxLyricW = isPortrait ? w * 0.88 : w * 0.44;
      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.058), 32, 84));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.080 : 0.052), 28, 76));

      drawKineticPhrase(ctx, phraseA, t, lx, isPortrait ? h * 0.54 : h * 0.45, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        align: alignMode,
        fill: '#0B1024',
        activeFill: '#FF3D8A',
        ghostColor: '#0B1024',
        offsetColor: '#00D8FF',
        maxWidth: maxLyricW,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, lx, isPortrait ? h * 0.65 : h * 0.59, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          align: alignMode,
          fill: '#FF3D8A',
          activeFill: '#00B8D4',
          ghostColor: '#FF3D8A',
          offsetColor: 'rgba(11,16,36,0.16)',
          maxWidth: maxLyricW,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#FF3D8A', 'left-editorial', { x: w * 0.08, y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 17. V2_SCORE_STRIKEOUT ("スコアじゃなくて 残るのはきっと")
    // Glitching score 998,420 crossed out by a bold magenta slash -> heart spotlight!
    // -----------------------------------------------------------------------
    case 'V2_SCORE_STRIKEOUT': {
      drawPorcelainEditorialGrid(ctx, w, h, t, '#00C4DC', s.kick);

      // Giant faded rolling score crossed out!
      const scoreVal = 994200 + Math.floor(localT * 1800);
      const strikeP = easeOutExpo(clamp((localT - 0.35) / 0.35));
      ctx.save();
      ctx.translate(w * 0.5, h * 0.25);
      ctx.font = `900 ${Math.round(clamp(w * 0.075, 32, 98))}px ${FONT_MONO}`;
      ctx.fillStyle = inBar2 ? 'rgba(11,16,36,0.12)' : 'rgba(11,16,36,0.22)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SCORE ${scoreVal.toLocaleString()}`, 0, 0);

      // Bold magenta slash crossing out the score!
      if (strikeP > 0.01) {
        ctx.strokeStyle = '#FF3D8A';
        ctx.lineWidth = 7 * scale;
        ctx.beginPath();
        ctx.moveTo(-w * 0.32, 18 * scale);
        ctx.lineTo(lerp(-w * 0.32, w * 0.32, strikeP), lerp(18, -18, strikeP) * scale);
        ctx.stroke();
      }
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.066), 34, 96));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.094 : 0.074), 36, 108));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.43, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: inBar2 ? 'rgba(11,16,36,0.45)' : '#0B1024',
        activeFill: '#FF3D8A',
        ghostColor: '#0B1024',
        maxWidth: w * 0.88,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.58, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#00A8C8',
          activeFill: '#FF3D8A',
          ghostColor: '#00A8C8',
          offsetColor: '#0B1024',
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#00B8D4', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 18. V2_DUO_HELIX_RHYTHM ("ふたりで鳴らした このリズム")
    // Twin intertwined cyan + magenta sine ribbons weaving across asymmetric typography!
    // -----------------------------------------------------------------------
    case 'V2_DUO_HELIX_RHYTHM': {
      ctx.fillStyle = '#FFF9FC';
      ctx.fillRect(0, 0, w, h);
      drawCoverImage(ctx, img, w, h, 1.05, 0, 0, 0.45);
      ctx.fillStyle = 'rgba(255, 252, 255, 0.5)';
      ctx.fillRect(0, 0, w, h);

      // Twin intertwined duo-rhythm helix waves!
      ctx.save();
      for (const [phase, col] of [[0, '#FF3D8A'], [Math.PI, '#00C4DC']] as const) {
        ctx.strokeStyle = col;
        ctx.lineWidth = (4 + s.kick * 3) * scale;
        ctx.globalAlpha = 0.65;
        ctx.beginPath();
        for (let i = 0; i <= 60; i++) {
          const u = i / 60;
          const x = u * w;
          const y = h * 0.47 + Math.sin(u * 10 - t * 8 + phase) * 44 * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.068), 34, 98));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.098 : 0.082), 38, 118));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.37, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: '#0B1024',
        activeFill: '#FF3D8A',
        ghostColor: '#0B1024',
        offsetColor: '#00D8FF',
        maxWidth: w * 0.88,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.56, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FF3D8A',
          activeFill: '#00B8D4',
          ghostColor: '#FF3D8A',
          offsetColor: '#D9FF00',
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, false, '#FF3D8A', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 19. C2_CYBER_TATEGAKI_HOOK (Chorus 2 Hero — COMPLETELY DIFFERENT FROM CHORUS 1!)
    // Deep Obsidian Cyber-Blueprint + Giant Vertical Katakana slicing right + Lime Horizontal Bar!
    // -----------------------------------------------------------------------
    case 'C2_CYBER_TATEGAKI_HOOK': {
      drawCyberBlueprintGrid(ctx, w, h, t, plan.accent, s.kick);
      drawCoverImage(ctx, img, w, h, 1.08 + progress * 0.12, 0, 0, 0.34);
      drawSpeedLines(ctx, w, h, t, w * 0.28, h * 0.5, 42, plan.accent, plan.secondary, 0.65);

      // Giant vertical Japanese katakana (縦書き) slicing down right side!
      const vFs = Math.round(clamp(Math.min(w, h) * (isPortrait ? 0.096 : 0.084), 38, 92));
      const vx = isPortrait ? w * 0.82 : w * 0.81;
      drawVerticalPhrase(ctx, phraseA, t, vx, h * 0.08, vFs, `400 ${vFs}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: plan.accent,
        ghostColor: plan.accent,
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxHeight: h * 0.78,
      });

      // Left side architectural blueprint telemetry + colossal hollow echo
      ctx.save();
      ctx.strokeStyle = plan.accent;
      ctx.lineWidth = 2 * scale;
      ctx.strokeRect(w * 0.06, h * 0.14, w * (isPortrait ? 0.58 : 0.60), h * 0.52);
      drawRegistrationMark(ctx, w * 0.06, h * 0.14, 14 * scale, '#FFFFFF');
      drawRegistrationMark(ctx, w * (isPortrait ? 0.64 : 0.66), h * 0.66, 14 * scale, plan.secondary);

      ctx.font = `900 ${Math.round(clamp(w * 0.044, 22, 58))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = plan.accent;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('OVERDRIVE', w * 0.09, h * 0.18);
      ctx.font = `800 ${Math.round(clamp(16 * scale, 12, 20))}px ${FONT_MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.75)';
      ctx.fillText('CHORUS II // CYBER BLUEPRINT MODE', w * 0.09, h * 0.18 + Math.round(clamp(w * 0.052, 28, 66)));
      ctx.restore();

      // Bar 2: Giant bold horizontal neon bar slamming left-to-right!
      if (inBar2 || bar2Age > -0.14) {
        const bRev = easeOutExpo(clamp((t - plan.phraseBStart + 0.14) / 0.28));
        const fsB = Math.round(clamp(w * (isPortrait ? 0.082 : 0.064), 30, 92));
        const barW = w * (isPortrait ? 0.62 : 0.64) * bRev;
        const barY = h * 0.49;
        ctx.save();
        ctx.fillStyle = plan.accent;
        ctx.fillRect(w * 0.06, barY - fsB * 0.85, barW, fsB * 1.7);
        ctx.restore();

        drawKineticPhrase(ctx, phraseB, t, w * 0.09, barY + 2 * scale, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          align: 'left',
          fill: '#050914',
          activeFill: '#FF1F7A',
          ghostColor: '#050914',
          maxWidth: barW * 0.9,
        });
      }

      drawRadialBurst(ctx, vx, h * 0.42, localT, line.id, scale, plan.accent, plan.secondary, 24);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, plan.accent, 'left-editorial', { x: w * 0.06, y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 20. C2_SPLIT_MANGA_DANCE (Chorus 2: Dual Angled Split Screen + Chromatic Kick!)
    // -----------------------------------------------------------------------
    case 'C2_SPLIT_MANGA_DANCE': {
      drawCyberBlueprintGrid(ctx, w, h, t, '#00E5FF', s.kick);

      // Left diagonal art panel (dancing silhouettes!)
      if (!isPortrait) {
        drawDiagonalArtPane(ctx, img, w, h, 'left', 0.48, 0.34, '#00E5FF', 1.08 + progress * 0.06, -0.04, 'rgba(5, 9, 20, 0.25)');
      } else {
        drawCoverImage(ctx, img, w, h, 1.08, 0, 0, 0.36);
      }

      // Right side clean obsidian blueprint typography!
      const rx = isPortrait ? w * 0.5 : w * 0.70;
      const fsA = Math.round(clamp(w * (isPortrait ? 0.080 : 0.054), 30, 78));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.094 : 0.066), 34, 96));

      drawKineticPhrase(ctx, phraseA, t, rx, h * 0.37, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: '#FFFFFF',
        activeFill: '#00E5FF',
        ghostColor: '#00E5FF',
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxWidth: isPortrait ? w * 0.88 : w * 0.48,
      });

      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, rx, h * 0.54, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FF1F7A',
          activeFill: '#D9FF00',
          ghostColor: '#FF1F7A',
          offsetColor: '#00E5FF',
          rgbSplit: rgbKick,
          maxWidth: isPortrait ? w * 0.88 : w * 0.48,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#00E5FF', 'right-editorial', { x: w * 0.94, y: h * 0.74 });
      break;
    }

    // -----------------------------------------------------------------------
    // 21. C2_STROBE_PERFECT_GRID (Chorus 2: Architectural 3x3 Neon Blocks + Hollow Echo!)
    // -----------------------------------------------------------------------
    case 'C2_STROBE_PERFECT_GRID': {
      ctx.fillStyle = '#050914';
      ctx.fillRect(0, 0, w, h);

      // 3x3 modular strobe cells flashing rhythmically on 189 BPM beats!
      const cols = 3;
      const rows = 3;
      const cw = w / cols;
      const ch = h / rows;
      const beatCell = s.beatIndex % 9;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const idx = r * 3 + c;
          const isLit = idx === beatCell || idx === (beatCell + 4) % 9;
          if (isLit) {
            ctx.save();
            ctx.beginPath();
            ctx.rect(c * cw, r * ch, cw, ch);
            ctx.clip();
            drawCoverImage(ctx, img, w, h, 1.06, 0, 0, 0.52);
            ctx.restore();
          }
          ctx.strokeStyle = isLit ? '#FFB800' : 'rgba(255,255,255,0.08)';
          ctx.lineWidth = isLit ? 2.5 : 1;
          ctx.strokeRect(c * cw, r * ch, cw, ch);
        }
      }

      // Dark center vignette band for crisp typography
      ctx.fillStyle = 'rgba(5, 9, 20, 0.62)';
      ctx.fillRect(0, h * 0.24, w, h * 0.46);

      // Giant hollow outline echo behind
      const fsA = Math.round(clamp(w * (isPortrait ? 0.090 : 0.074), 34, 108));
      ctx.save();
      ctx.font = `400 ${Math.round(fsA * 1.45)}px ${FONT_IMPACT}`;
      ctx.strokeStyle = 'rgba(255, 184, 0, 0.24)';
      ctx.lineWidth = 2;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeText(aText, w * 0.5, h * 0.38);
      ctx.restore();

      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.39, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFB800',
        activeFill: '#FFFFFF',
        ghostColor: '#FFB800',
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxWidth: w * 0.88,
      });

      if (inBar2 || bar2Age > -0.1) {
        const fsB = Math.round(clamp(w * (isPortrait ? 0.076 : 0.060), 30, 86));
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.55, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FFFFFF',
          activeFill: '#D9FF00',
          ghostColor: '#FFFFFF',
          offsetColor: '#00E5FF',
          maxWidth: w * 0.88,
        });
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.44, localT, line.id, scale, '#FFB800', '#D9FF00', 26);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 22. C2_DUOTONE_TRIPTYCH (Chorus 2: 3 Angled Manga Art Strips + Slanted Slash Lyrics!)
    // -----------------------------------------------------------------------
    case 'C2_DUOTONE_TRIPTYCH': {
      drawCyberBlueprintGrid(ctx, w, h, t, plan.accent, s.kick);
      drawMangaTriptych(ctx, [img, assets.overdrivePrism, assets.finaleSky], w, h, t, s.kick, plan.accent);

      // Slanted dark kinetic banner cutting cleanly across all 3 manga strips!
      ctx.save();
      ctx.translate(w * 0.5, h * 0.45);
      ctx.rotate(-0.075);
      ctx.fillStyle = 'rgba(5, 9, 20, 0.88)';
      ctx.fillRect(-w * 0.65, -h * 0.16, w * 1.3, h * 0.32);
      ctx.fillStyle = plan.accent;
      ctx.fillRect(-w * 0.65, -h * 0.16, w * 1.3, 4 * scale);
      ctx.fillStyle = plan.secondary;
      ctx.fillRect(-w * 0.65, h * 0.16 - 4 * scale, w * 1.3, 4 * scale);

      const fsA = Math.round(clamp(w * (isPortrait ? 0.088 : 0.068), 32, 98));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.082 : 0.062), 30, 90));
      drawKineticPhrase(ctx, phraseA, t, 0, -fsA * 0.58, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: plan.accent,
        ghostColor: '#FFFFFF',
        offsetColor: plan.secondary,
        rgbSplit: rgbKick,
        maxWidth: w * 0.86,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, 0, fsB * 0.72, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: plan.accent,
          activeFill: '#FFFFFF',
          ghostColor: plan.accent,
          offsetColor: '#050914',
          maxWidth: w * 0.86,
        });
      }
      ctx.restore();

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, plan.accent, 'center-clean', { y: h * 0.77 });
      break;
    }

    // -----------------------------------------------------------------------
    // 23. C2_WIREFRAME_ORBIT (Chorus 2: 3D-Projected Rotating Wireframe Cube + Thousand Counter!)
    // -----------------------------------------------------------------------
    case 'C2_WIREFRAME_ORBIT': {
      drawCyberBlueprintGrid(ctx, w, h, t, '#D9FF00', s.kick);
      drawCoverImage(ctx, img, w, h, 1.06, 0, 0, 0.35);

      // Real 3D rotating wireframe prism in center!
      drawWireframePrism3D(ctx, w * 0.5, h * 0.44, Math.min(w, h) * (0.28 + s.kick * 0.03), t, '#D9FF00', '#00E5FF');

      const fsA = Math.round(clamp(w * (isPortrait ? 0.090 : 0.072), 34, 106));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.084 : 0.066), 32, 96));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.37, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#D9FF00',
        activeFill: '#FFFFFF',
        ghostColor: '#D9FF00',
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxWidth: w * 0.86,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.53, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FFFFFF',
          activeFill: '#00E5FF',
          ghostColor: '#FFFFFF',
          offsetColor: '#00B8FF',
          maxWidth: w * 0.86,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#D9FF00', 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 24. C2_CONVERGE_HORIZON ("最後のひとつまで きみのそばに" -> Leads into CRT Collapse!)
    // -----------------------------------------------------------------------
    case 'C2_CONVERGE_HORIZON': {
      ctx.fillStyle = '#050812';
      ctx.fillRect(0, 0, w, h);
      drawCoverImage(ctx, img, w, h, 1.05, 0, 0, (1 - progress * 0.65) * 0.4);

      // Converging top/bottom neon lines narrowing toward h*0.5 as power prepares to fade!
      const squeeze = easeInOutQuart(progress);
      const gap = lerp(h * 0.42, h * 0.14, squeeze);
      ctx.save();
      ctx.strokeStyle = '#00E5FF';
      ctx.lineWidth = 2 * scale;
      ctx.beginPath();
      ctx.moveTo(0, h * 0.46 - gap);
      ctx.lineTo(w, h * 0.46 - gap);
      ctx.moveTo(0, h * 0.46 + gap);
      ctx.lineTo(w, h * 0.46 + gap);
      ctx.stroke();
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.086 : 0.066), 32, 94));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.088 : 0.070), 34, 100));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.39, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: '#EAF4FF',
        activeFill: '#00E5FF',
        ghostColor: '#EAF4FF',
        offsetColor: '#070B18',
        maxWidth: w * 0.86,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.53, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FFB870',
          activeFill: '#FFFFFF',
          ghostColor: '#FFB870',
          offsetColor: '#070B18',
          maxWidth: w * 0.86,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#00E5FF', 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 25..28. BRIDGE — TRUE 2.39:1 CINEMASCOPE MAKOTO-SHINKAI POETRY!
    // -----------------------------------------------------------------------
    case 'BR_CINEMA_DARK_SCREEN':
    case 'BR_CINEMA_FINGERTIP':
    case 'BR_CINEMA_POWER_FLICKER':
    case 'BR_CINEMA_IGNITION': {
      const isWarm = plan.layout === 'BR_CINEMA_FINGERTIP' || plan.layout === 'BR_CINEMA_IGNITION';
      drawGradedBackdrop(
        ctx,
        img,
        w,
        h,
        1.03 + progress * 0.06,
        0,
        0,
        isWarm ? 'rgba(5, 8, 18, 0.32)' : 'rgba(4, 7, 16, 0.44)',
        '#03050C'
      );

      // Warm fingertip breathing halo & concentric touch ripples
      if (isWarm) {
        const cx = w * 0.51;
        const cy = h * 0.36;
        const glowR = Math.min(w, h) * (0.28 + s.piano * 0.08);
        const rad = ctx.createRadialGradient(cx, cy, 4, cx, cy, glowR);
        rad.addColorStop(0, 'rgba(255, 192, 126, 0.42)');
        rad.addColorStop(0.5, 'rgba(255, 138, 72, 0.14)');
        rad.addColorStop(1, 'rgba(255, 138, 72, 0)');
        ctx.fillStyle = rad;
        ctx.fillRect(0, 0, w, h);

        ctx.save();
        for (let i = 0; i < 3; i++) {
          const rp = ((t * 0.38 + i * 0.33) % 1);
          const rr = easeOutCubic(rp) * Math.min(w, h) * 0.34;
          ctx.strokeStyle = `rgba(255, 198, 140, ${(1 - rp) * 0.4})`;
          ctx.lineWidth = 1.4 * scale;
          ctx.beginPath();
          ctx.arc(cx, cy, rr, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

      // Ignition beam at "きみが押したら" (152.2s -> 156.7s)
      if (plan.layout === 'BR_CINEMA_IGNITION' && t >= 152.2) {
        const ig = smoothstep(152.2, 156.7, t);
        const r = easeOutExpo(ig) * Math.hypot(w, h) * 0.6;
        const beam = ctx.createRadialGradient(w * 0.51, h * 0.36, 0, w * 0.51, h * 0.36, Math.max(8, r));
        beam.addColorStop(0, `rgba(255, 255, 255, ${0.88 * ig})`);
        beam.addColorStop(0.32, `rgba(0, 224, 255, ${0.52 * ig})`);
        beam.addColorStop(1, 'rgba(0, 224, 255, 0)');
        ctx.fillStyle = beam;
        ctx.fillRect(0, 0, w, h);
      }

      // True 2.39:1 Cinemascope black letterbox bars!
      const barH = h * (isPortrait ? 0.11 : 0.135);
      ctx.fillStyle = '#02040A';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);

      const bridgeMotion = (_i: number, _tot: number, age: number) => ({
        alpha: smoothstep(-0.38, 0.45, age),
        dy: (1 - easeOutCubic(clamp((age + 0.38) / 0.85))) * 14 * scale,
        scale: 1,
      });

      const fs = Math.round(clamp(w * (isPortrait ? 0.068 : 0.044), 26, 62));
      const warmFill = isWarm ? '#FFEAD5' : '#ECF3FF';
      const activeWarm = plan.layout === 'BR_CINEMA_IGNITION' ? '#00E5FF' : '#FFB067';

      if (plan.layout === 'BR_CINEMA_FINGERTIP' && !isPortrait) {
        // Vertical poetic Shippori Mincho on left quiet space -> leaves touching fingertips 100% UNOBSTRUCTED!
        drawVerticalPhrase(ctx, phraseA, t, w * 0.14, h * 0.21, fs * 0.96, `600 ${Math.round(fs * 0.96)}px ${FONT_MINCHO}`, {
          fill: warmFill,
          activeFill: activeWarm,
          offsetColor: 'rgba(2, 4, 10, 0.88)',
          offsetDist: 2 * scale,
          lineSpacing: 1.18,
          maxHeight: h * 0.56,
        });
        if (inBar2 || bar2Age > -0.2) {
          drawVerticalPhrase(ctx, phraseB, t, w * 0.86, h * 0.25, fs * 1.04, `800 ${Math.round(fs * 1.04)}px ${FONT_MINCHO}`, {
            fill: '#FFFFFF',
            activeFill: activeWarm,
            ghostColor: 'rgba(255, 234, 213, 0.55)',
            offsetColor: 'rgba(2, 4, 10, 0.88)',
            offsetDist: 2 * scale,
            lineSpacing: 1.22,
            maxHeight: h * 0.52,
          });
        }
      } else {
        // Lower-third refined poetic Mincho with delicate amber/ice hairline
        const ty = isWarm ? h * 0.61 : h * 0.52;
        const ruleW = Math.min(w * 0.42, 440 * scale) * easeOutCubic(clamp(localT / 1.0));
        ctx.strokeStyle = isWarm ? 'rgba(255, 182, 114, 0.55)' : 'rgba(180, 215, 255, 0.35)';
        ctx.lineWidth = 1.4 * scale;
        ctx.beginPath();
        ctx.moveTo(w * 0.5 - ruleW * 0.5, ty + (phraseB.length ? 4 * scale : fs * 0.72));
        ctx.lineTo(w * 0.5 + ruleW * 0.5, ty + (phraseB.length ? 4 * scale : fs * 0.72));
        ctx.stroke();

        if (phraseB.length > 0) {
          drawKineticPhrase(ctx, phraseA, t, w * 0.5, ty - fs * 0.78, fs, `600 ${fs}px ${FONT_MINCHO}`, {
            tracking: fs * 0.18,
            fill: warmFill,
            activeFill: activeWarm,
            offsetColor: 'rgba(3, 5, 12, 0.88)',
            offsetDist: 2 * scale,
            maxWidth: w * 0.84,
            charTransform: bridgeMotion,
          });
          drawKineticPhrase(ctx, phraseB, t, w * 0.5, ty + fs * 0.92, fs * 1.05, `800 ${Math.round(fs * 1.05)}px ${FONT_MINCHO}`, {
            tracking: fs * 0.20,
            fill: '#FFFFFF',
            activeFill: activeWarm,
            offsetColor: 'rgba(3, 5, 12, 0.88)',
            offsetDist: 2 * scale,
            maxWidth: w * 0.84,
            charTransform: bridgeMotion,
          });
        } else {
          drawKineticPhrase(ctx, phraseA, t, w * 0.5, ty, fs * 1.04, `600 ${Math.round(fs * 1.04)}px ${FONT_MINCHO}`, {
            tracking: fs * 0.22,
            fill: warmFill,
            activeFill: activeWarm,
            offsetColor: 'rgba(3, 5, 12, 0.88)',
            offsetDist: 2 * scale,
            maxWidth: w * 0.84,
            charTransform: bridgeMotion,
          });
        }
      }

      // Film-style Chinese subtitle nestled calmly inside bottom Cinemascope letterbox bar!
      if (opts.showChinese) {
        drawEditorialChinese(ctx, w, h, line.zh, 0.95, true, '#FF9F5A', 'cinema-letterbox', { y: h - barH * 0.52 });
      }
      break;
    }

    // -----------------------------------------------------------------------
    // 29. F3_APOTHEOSIS_HOOK (Final Chorus Hero — Sky Apotheosis + Double-Exposure!)
    // -----------------------------------------------------------------------
    case 'F3_APOTHEOSIS_HOOK': {
      drawGradedBackdrop(ctx, img, w, h, 1.06 + progress * 0.1, 0, -progress * 0.04, 'rgba(8, 16, 44, 0.42)');
      // Translucent double-exposure of the virtual singer soaring in light!
      if (assets.heroBright) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        drawCoverImage(ctx, assets.heroBright, w, h, 1.05 + s.kick * 0.02, 0.06, 0, 0.26 + s.choir * 0.14);
        ctx.restore();
      }
      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.45, 48, '#FFB800', '#00E5FF', 0.65);

      // Rising golden starlight diamonds
      ctx.save();
      for (let i = 0; i < 32; i++) {
        const s1 = hash11(i * 19.1 + line.id);
        const x = s1 * w;
        const y = h - (((t * (130 + s1 * 180) + i * 97) % (h + 80)) - 40);
        drawSparkStar(ctx, x, y, (4 + (i % 3) * 3) * scale, i % 2 === 0 ? '#FFB800' : '#FFFFFF');
      }
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.125 : 0.106), 44, 160));
      // Twin stacked vocal echo outlines for Final Chorus double-vocal harmony!
      ctx.save();
      ctx.translate(w * 0.5, h * 0.39);
      ctx.rotate(-0.045);
      ctx.font = `400 ${fsA}px ${FONT_IMPACT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.strokeStyle = 'rgba(0, 229, 255, 0.52)';
      ctx.lineWidth = 2.5 * scale;
      ctx.strokeText(aText, -16 * scale, -22 * scale);
      ctx.strokeStyle = 'rgba(255, 184, 0, 0.48)';
      ctx.strokeText(aText, 16 * scale, 22 * scale);
      ctx.restore();

      // Golden aurora-clipped colossal katakana!
      const revA = clamp((t - line.start) / Math.max(0.32, plan.phraseAEnd - line.start));
      drawImageMaskedText(ctx, aText, w * 0.5, h * 0.39, fsA, `400 ${fsA}px ${FONT_IMPACT}`, img, revA, {
        angle: -0.045,
        strokeColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        tintOverlay: 'rgba(255, 196, 64, 0.22)',
        maxWidth: w * 0.90,
        beatScale: 1 + beatBump * 0.05,
      });

      if (inBar2 || bar2Age > -0.14) {
        const bRev = easeOutExpo(clamp((t - plan.phraseBStart + 0.14) / 0.26));
        const fsB = Math.round(clamp(w * (isPortrait ? 0.074 : 0.058), 28, 84));
        ctx.save();
        ctx.translate(w * 0.5, h * 0.58);
        ctx.rotate(-0.045);
        const rw = Math.min(w * 0.88, fsB * (bText.length + 2.4)) * bRev;
        const rh = fsB * 1.56;
        ctx.fillStyle = '#FF1F7A';
        ctx.fillRect(-rw * 0.5, -rh * 0.5, rw, rh);
        ctx.strokeStyle = '#FFB800';
        ctx.lineWidth = 3 * scale;
        ctx.strokeRect(-rw * 0.5, -rh * 0.5, rw, rh);

        drawKineticPhrase(ctx, phraseB, t, 0, 2 * scale, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FFFFFF',
          activeFill: '#D9FF00',
          ghostColor: '#FFFFFF',
          maxWidth: rw * 0.92,
        });
        ctx.restore();
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.39, localT, line.id, scale, '#FFB800', '#00E5FF', 34);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 30. F3_CALLBACK_MONTAGE (Final Chorus: Rhythmic Memory Flashback Panels!)
    // -----------------------------------------------------------------------
    case 'F3_CALLBACK_MONTAGE': {
      drawGradedBackdrop(ctx, assets.finaleSky, w, h, 1.06 + progress * 0.08, 0, 0, 'rgba(6, 12, 34, 0.52)');
      // Dynamic twin callback cinema panels: touching fingertips + dancing silhouettes!
      if (!isPortrait) {
        drawMangaTriptych(ctx, [assets.bridgeDark, img, assets.heroBright], w, h, t, s.kick, '#FFB800');
      } else {
        drawCoverImage(ctx, img, w, h, 1.06, 0, 0, 0.55);
      }

      // Crisp luminous horizontal veil for maximum legibility
      ctx.fillStyle = 'rgba(6, 10, 24, 0.64)';
      ctx.fillRect(0, h * 0.30, w, h * 0.34);

      const fsA = Math.round(clamp(w * (isPortrait ? 0.086 : 0.064), 32, 92));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.094 : 0.074), 36, 106));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.40, fsA, `900 ${fsA}px ${FONT_KAKU}`, {
        fill: '#FFFFFF',
        activeFill: '#00E5FF',
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        maxWidth: w * 0.88,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.54, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FFB800',
          activeFill: '#FFFFFF',
          ghostColor: '#FFB800',
          offsetColor: '#00C8FF',
          rgbSplit: rgbKick,
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#00E5FF', 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 31. F3_SOLAR_PERFECT_CREST (Final Chorus: Winged Golden Cathedral Rays!)
    // -----------------------------------------------------------------------
    case 'F3_SOLAR_PERFECT_CREST': {
      drawGradedBackdrop(ctx, img, w, h, 1.04 + progress * 0.1, 0, 0, 'rgba(6, 10, 26, 0.60)');

      // Symmetrical golden cathedral wing chevrons fanning out from center!
      const wingIn = easeOutExpo(clamp(localT / 0.45));
      ctx.save();
      ctx.strokeStyle = '#FFB800';
      ctx.lineWidth = 3 * scale;
      for (const dir of [-1, 1]) {
        for (let k = 0; k < 3; k++) {
          const span = (110 + k * 78) * scale * wingIn;
          const yOff = (k - 1) * 34 * scale;
          ctx.beginPath();
          ctx.moveTo(w * 0.5 + dir * 24 * scale, h * 0.44 + yOff);
          ctx.lineTo(w * 0.5 + dir * (span + w * 0.24), h * 0.44 + yOff - 28 * scale);
          ctx.stroke();
        }
      }
      ctx.restore();

      const fsA = Math.round(clamp(w * (isPortrait ? 0.092 : 0.076), 36, 112));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.080 : 0.062), 32, 90));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.39, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: '#FFB800',
        ghostColor: '#FFFFFF',
        offsetColor: '#FF1F7A',
        rgbSplit: rgbKick,
        maxWidth: w * 0.88,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.55, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#FFB800',
          activeFill: '#FFFFFF',
          ghostColor: '#FFB800',
          offsetColor: '#070B18',
          maxWidth: w * 0.88,
        });
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.44, localT, line.id, scale, '#FFB800', '#FFFFFF', 32);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.76 });
      break;
    }

    // -----------------------------------------------------------------------
    // 32. F3_STRATOSPHERE_ASCENT (Final Chorus: Upward Sky Surge!)
    // -----------------------------------------------------------------------
    case 'F3_STRATOSPHERE_ASCENT': {
      drawGradedBackdrop(ctx, img, w, h, 1.06 + progress * 0.14, 0, -progress * 0.08, 'rgba(8, 16, 44, 0.46)');
      drawSpeedLines(ctx, w, h, t, w * 0.5, h * 0.85, 50, '#FFB800', '#00E5FF', 0.7);

      const fsA = Math.round(clamp(w * (isPortrait ? 0.092 : 0.076), 36, 112));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.084 : 0.066), 32, 96));

      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.38, fsA, `400 ${fsA}px ${FONT_IMPACT}`, {
        fill: '#FFFFFF',
        activeFill: '#FFB800',
        ghostColor: '#FFFFFF',
        offsetColor: '#00C8FF',
        maxWidth: w * 0.88,
        charTransform: (i, tot, age, act) => {
          const u = tot > 1 ? (i / (tot - 1)) * 2 - 1 : 0;
          const sp = springOut(age + 0.04, 24, 0.52);
          return {
            dy: u * u * 36 * scale + (1 - sp) * 85 * scale,
            rot: u * 0.09,
            scale: 1 + act * 0.16,
            alpha: smoothstep(-0.08, 0.05, age),
          };
        },
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.55, fsB, `900 ${fsB}px ${FONT_KAKU}`, {
          fill: '#D9FF00',
          activeFill: '#FFFFFF',
          ghostColor: '#D9FF00',
          offsetColor: '#FF1F7A',
          maxWidth: w * 0.88,
        });
      }

      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFB800', 'center-clean', { y: h * 0.75 });
      break;
    }

    // -----------------------------------------------------------------------
    // 33. F3_GRAND_EMBRACE ("最後のひとつまで きみのそばに" — Warm Golden Climax!)
    // -----------------------------------------------------------------------
    case 'F3_GRAND_EMBRACE': {
      drawGradedBackdrop(ctx, img, w, h, 1.04 + progress * 0.12, 0, -0.02, 'rgba(8, 14, 34, 0.44)');
      if (assets.bridgeDark) {
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        drawCoverImage(ctx, assets.bridgeDark, w, h, 1.08, 0, 0, 0.34);
        ctx.restore();
      }

      // Radiant central sunrise aura
      const rad = ctx.createRadialGradient(w * 0.5, h * 0.44, 10, w * 0.5, h * 0.44, Math.min(w, h) * 0.55);
      rad.addColorStop(0, 'rgba(255, 224, 138, 0.32)');
      rad.addColorStop(1, 'rgba(255, 224, 138, 0)');
      ctx.fillStyle = rad;
      ctx.fillRect(0, 0, w, h);

      const fsA = Math.round(clamp(w * (isPortrait ? 0.086 : 0.068), 34, 98));
      const fsB = Math.round(clamp(w * (isPortrait ? 0.102 : 0.084), 38, 124));
      drawKineticPhrase(ctx, phraseA, t, w * 0.5, h * 0.38, fsA, `800 ${fsA}px ${FONT_MINCHO}`, {
        fill: '#FFF6E5',
        activeFill: '#FFB800',
        ghostColor: '#FFF6E5',
        offsetColor: 'rgba(6, 10, 24, 0.8)',
        tracking: fsA * 0.1,
        maxWidth: w * 0.88,
      });
      if (inBar2 || bar2Age > -0.1) {
        drawKineticPhrase(ctx, phraseB, t, w * 0.5, h * 0.55, fsB, `400 ${fsB}px ${FONT_IMPACT}`, {
          fill: '#FFFFFF',
          activeFill: '#FFB800',
          ghostColor: '#FFFFFF',
          offsetColor: '#FF1F7A',
          maxWidth: w * 0.88,
        });
      }

      drawRadialBurst(ctx, w * 0.5, h * 0.44, localT, line.id, scale, '#FFE08A', '#00E5FF', 36);
      if (opts.showChinese) drawEditorialChinese(ctx, w, h, line.zh, 1, true, '#FFE08A', 'center-clean', { y: h * 0.76 });
      break;
    }
  }
}

// =========================================================================
// 7 INSTRUMENTAL SHOWPIECE CHAPTERS (BETWEEN VOCAL PHRASES — ZERO DEAD AIR!)
// =========================================================================
function renderInstrumentalShowpiece(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: AudioSample,
  assets: MVImageAssets,
  opts: RenderOptions
) {
  const isPortrait = h > w;
  const scale = Math.min(w, h) / 1080;
  const cx = w * 0.5;
  const cy = h * 0.45;

  // --- A. ACT 01: OPTICAL AWAKENING (0.00s - 10.35s) ---
  if (t < 10.35) {
    drawPorcelainEditorialGrid(ctx, w, h, t, '#00B8FF', s.kick);
    const artOp = smoothstep(2.0, 9.5, t) * 0.32;
    drawCoverImage(ctx, assets.heroBright, w, h, 1.04 + s.kick * 0.015, 0.06, 0, artOp);
    if (opts.isIdlePreview) return;

    const exit = 1 - smoothstep(9.6, 10.35, t);
    const reveal = easeOutExpo(clamp(t / 1.8));
    ctx.save();
    ctx.globalAlpha = exit;

    ctx.strokeStyle = 'rgba(11, 16, 36, 0.14)';
    ctx.lineWidth = 1.5 * scale;
    ctx.beginPath();
    ctx.arc(cx, cy, 185 * scale * reveal, 0, Math.PI * 2);
    ctx.stroke();

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 0.9);
    ctx.strokeStyle = '#00B8FF';
    ctx.lineWidth = 4 * scale;
    ctx.beginPath();
    ctx.arc(0, 0, (205 + s.piano * 22) * scale * reveal, -0.5, 1.3);
    ctx.stroke();
    ctx.strokeStyle = '#FF1F7A';
    ctx.beginPath();
    ctx.arc(0, 0, (205 + s.kick * 24) * scale * reveal, Math.PI - 0.5, Math.PI + 1.2);
    ctx.stroke();
    ctx.restore();

    const fs = Math.round(clamp(w * 0.068, 34, 98));
    ctx.font = `400 ${fs}px ${FONT_IMPACT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const titleIn = easeOutCubic(clamp((t - 1.1) / 1.3));
    if (titleIn > 0.01) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, titleIn);
      fillCrispGlyph(ctx, '光速アンコール', 0, 0, '#0B1024', { offsetColor: 'rgba(0, 208, 255, 0.45)', ox: 5 * scale, oy: 5 * scale });
      ctx.restore();
      ctx.font = `900 ${Math.round(clamp(w * 0.018, 14, 24))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#FF1F7A';
      ctx.fillText('LIGHT-SPEED ENCORE', cx, cy + fs * 0.8);
    }

    ctx.font = `800 ${Math.round(clamp(16 * scale, 12, 20))}px ${FONT_MONO}`;
    ctx.fillStyle = '#0088C7';
    ctx.fillText('KINETIC MV // BPM 189.11 · 12 ACTS', cx, cy - fs * 0.96);
    ctx.restore();
    return;
  }

  // --- B. ACT 02: OPENING ANIME TITLE SEQUENCE (11.70s - 24.40s) ---
  if (t >= 11.7 && t < 24.4) {
    drawPorcelainEditorialGrid(ctx, w, h, t, '#00C8FF', s.kick);
    if (!isPortrait) {
      drawDiagonalArtPane(ctx, assets.heroBright, w, h, 'right', 0.56, 0.40, '#FF1F7A', 1.05 + s.kick * 0.018, 0.06);
    } else {
      drawCoverImage(ctx, assets.heroBright, w, h, 1.06, 0.04, 0, 0.52);
    }
    if (opts.isIdlePreview) return;

    const local = t - 11.708;
    const exit = 1 - smoothstep(23.6, 24.38, t);
    ctx.save();
    ctx.globalAlpha = exit;

    drawKineticTape(ctx, w, h, h * 0.14, -0.06, t, 220, '#0B1024', '#00E5FF', 'LIGHT-SPEED ENCORE // OFFICIAL KINETIC MV', Math.max(24, h * 0.036));

    // Centered-left bold tilted Japanese Title Card
    const barIn = easeOutExpo(clamp(local / 0.6));
    ctx.save();
    ctx.translate(w * (isPortrait ? 0.5 : 0.43), h * 0.48);
    ctx.rotate(-0.075);

    const panelW = w * (isPortrait ? 0.90 : 0.72) * barIn;
    const panelH = (isPortrait ? 150 : 190) * scale;
    ctx.fillStyle = '#0B1024';
    ctx.fillRect(-panelW * 0.5, -panelH * 0.5, panelW, panelH);
    ctx.fillStyle = '#00E5FF';
    ctx.fillRect(-panelW * 0.5, -panelH * 0.5 - 9 * scale, panelW * 0.75, 7 * scale);
    ctx.fillStyle = '#D9FF00';
    ctx.fillRect(-panelW * 0.2, panelH * 0.5 + 4 * scale, panelW * 0.7, 7 * scale);

    const titleChars = '光速アンコール'.split('');
    const fs = Math.round(clamp(w * (isPortrait ? 0.105 : 0.082), 38, 124));
    ctx.font = `400 ${fs}px ${FONT_IMPACT}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const rawW = ctx.measureText('光速アンコール').width * 1.04;
    const fit = Math.min(1, (panelW * 0.9) / Math.max(1, rawW));
    let xPos = -(rawW * fit) * 0.5;
    for (let i = 0; i < titleChars.length; i++) {
      const ch = titleChars[i];
      const cw = ctx.measureText(ch).width * 1.04 * fit;
      const sp = springOut(local - i * 0.06, 22, 0.52);
      const jump = Math.pow(1 - s.beatPhase, 4) * (i % 2 === 0 ? -9 : 7) * scale;
      ctx.save();
      ctx.translate(xPos + cw * 0.5, (1 - sp) * 65 * scale + jump);
      ctx.scale(clamp(sp, 0.01, 1.3) * fit, clamp(sp, 0.01, 1.3) * fit);
      fillCrispGlyph(ctx, ch, 0, 0, i < 2 ? '#00E5FF' : '#FFFFFF', {
        offsetColor: i < 2 ? '#FF1F7A' : '#00D8FF',
        ox: 5 * scale,
        oy: 5 * scale,
      });
      ctx.restore();
      xPos += cw;
    }

    ctx.font = `900 ${Math.round(clamp(w * 0.022, 14, 28))}px ${FONT_DISPLAY}`;
    ctx.fillStyle = '#0B1024';
    ctx.textAlign = 'left';
    ctx.fillText('LIGHT-SPEED ENCORE', -panelW * 0.46, panelH * 0.5 + 40 * scale);
    ctx.restore();
    ctx.restore();
    return;
  }

  // --- C. PRE-DROP SINGULARITY IMPLOSION (54.05s..57.52s & 110.0s..113.44s) ---
  if ((t >= 54.0 && t < 57.54) || (t >= 109.95 && t < 113.45)) {
    const startT = t < 80 ? 54.05 : 109.96;
    const endT = t < 80 ? 57.54 : 113.45;
    const prog = clamp((t - startT) / (endT - startT));
    drawGradedBackdrop(ctx, assets.overdrivePrism, w, h, 1.08 + prog * 0.22, 0, 0, 'rgba(5, 8, 18, 0.65)');
    drawSpeedLines(ctx, w, h, t, cx, cy, 52, '#D9FF00', '#00E5FF', 0.8 + prog * 0.4);

    // Converging lock-on chevrons
    const spread = lerp(w * 0.34, 26 * scale, easeInOutQuart(prog));
    ctx.save();
    ctx.strokeStyle = prog > 0.7 ? '#D9FF00' : '#00E5FF';
    ctx.lineWidth = (4 + prog * 5) * scale;
    for (const dir of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(cx + dir * (spread + 48 * scale), cy - 58 * scale);
      ctx.lineTo(cx + dir * spread, cy);
      ctx.lineTo(cx + dir * (spread + 48 * scale), cy + 58 * scale);
      ctx.stroke();
    }

    const pct = Math.min(100, Math.floor(prog * 104));
    const fs = Math.round(clamp(w * 0.098, 48, 134) * (0.88 + prog * 0.26 + s.snare * 0.08));
    ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fillCrispGlyph(ctx, `${pct}%`, cx, cy, '#FFFFFF', { offsetColor: '#FF1F7A', ox: 6 * scale, oy: 6 * scale });

    ctx.font = `800 ${Math.round(clamp(18 * scale, 13, 22))}px ${FONT_MONO}`;
    ctx.fillStyle = '#D9FF00';
    ctx.fillText('SYNCHRONIZING // CHORUS DROP INCOMING', cx, cy + fs * 0.7);
    ctx.restore();
    return;
  }

  // --- D. ACT 06: DISTORTION GUITAR MANGA SHRED (78.5s - 90.80s) ---
  if (t >= 78.5 && t < 90.82) {
    drawCyberBlueprintGrid(ctx, w, h, t, '#FF1F7A', s.kick);
    drawMangaTriptych(ctx, [assets.overdrivePrism, assets.heroBright, assets.finaleSky], w, h, t, s.guitar, '#FF1F7A');

    // Live MIDI Distortion Guitar jagged lightning oscilloscope!
    ctx.save();
    ctx.strokeStyle = '#FF1F7A';
    ctx.lineWidth = (4 + s.guitar * 5) * scale;
    ctx.beginPath();
    for (let i = 0; i <= 48; i++) {
      const u = i / 48;
      const x = u * w;
      const env = Math.sin(u * Math.PI);
      const jag = (hash11(i * 11.7 + Math.floor(t * 28)) - 0.5) * 2;
      const y = cy + jag * env * (40 + s.guitar * 170) * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.restore();

    const local = Math.max(0, t - 80.2);
    const cards = [
      { main: 'OVERDRIVE', sub: 'DISTORTION GUITAR // ONLINE', col: '#D9FF00', off: '#FF1F7A' },
      { main: '189 BPM', sub: 'LIGHT-SPEED ACCELERATION', col: '#00E5FF', off: '#FF1F7A' },
      { main: 'NO LIMIT', sub: 'THOUSAND NOTES INCOMING', col: '#FFFFFF', off: '#00E5FF' },
      { main: 'GLITCH >> 02', sub: 'ENTERING VERSE 02', col: '#FF1F7A', off: '#D9FF00' },
    ];
    const slot = Math.min(cards.length - 1, Math.floor(local / 2.55));
    const slotT = local - slot * 2.55;
    const item = cards[slot];
    const sp = springOut(slotT, 24, 0.55);

    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate((slot % 2 === 0 ? -1 : 1) * 0.055);
    const fs = Math.round(clamp(w * 0.098, 40, 140));
    ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.scale(lerp(1.3, 1, clamp(sp, 0, 1.2)), lerp(1.3, 1, clamp(sp, 0, 1.2)));
    const tw = Math.min(w * 0.86, ctx.measureText(item.main).width);
    ctx.fillStyle = 'rgba(5, 9, 20, 0.90)';
    ctx.fillRect(-tw * 0.58, -fs * 0.62, tw * 1.16, fs * 1.24);
    ctx.strokeStyle = item.col;
    ctx.lineWidth = 3 * scale;
    ctx.strokeRect(-tw * 0.58, -fs * 0.62, tw * 1.16, fs * 1.24);
    fillCrispGlyph(ctx, item.main, 0, 0, item.col, { offsetColor: item.off, ox: 6 * scale, oy: 6 * scale, rgbSplit: s.guitar * 4 * scale });
    ctx.font = `800 ${Math.round(clamp(18 * scale, 13, 22))}px ${FONT_MONO}`;
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(item.sub, 0, fs * 0.88);
    ctx.restore();
    return;
  }

  // --- E. ACT 11: FIVE-STEM IGNITION REACTOR (156.75s - 165.42s) ---
  if (t >= 156.75 && t < 165.45) {
    const prog = clamp((t - 156.76) / (165.42 - 156.76));
    drawGradedBackdrop(ctx, assets.overdrivePrism, w, h, 1.06 + prog * 0.2, 0, 0, 'rgba(5, 8, 20, 0.62)');
    drawSpeedLines(ctx, w, h, t, cx, cy, 48, '#FFB800', '#00E5FF', 0.6 + prog * 0.5);

    if (prog > 0.35) {
      const echoes = ['TOUCH', 'TAP', 'PERFECT', 'FULL COMBO', 'ENCORE'];
      const idx = Math.floor(((prog - 0.35) / 0.65) * echoes.length) % echoes.length;
      ctx.save();
      ctx.globalAlpha = 0.22;
      ctx.font = `900 ${Math.round(clamp(w * 0.13, 50, 190))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#D9FF00';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(echoes[idx], cx, cy - h * 0.24);
      ctx.restore();
    }

    const ringColors = ['#00E5FF', '#FF1F7A', '#FFB800', '#D9FF00', '#FFFFFF'];
    const energies = [s.piano, s.guitar, s.bass, s.kick, s.choir];
    for (let i = 0; i < 5; i++) {
      const r = (lerp(330 - i * 40, 150 + i * 16, easeInOutQuart(prog)) + energies[i] * 24) * scale;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(t * (1.2 + i * 0.55) * (i % 2 === 0 ? 1 : -1));
      ctx.strokeStyle = ringColors[i];
      ctx.lineWidth = (3 + prog * 4) * scale;
      ctx.globalAlpha = 0.6 + prog * 0.4;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * (0.7 + prog * 0.9));
      ctx.stroke();
      ctx.restore();
    }

    const charge = Math.min(100, Math.floor(prog * 100));
    const fs = Math.round(clamp(w * 0.09, 42, 128));
    ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    fillCrispGlyph(ctx, `${charge}%`, cx, cy - 10 * scale, '#FFFFFF', { offsetColor: '#00E5FF', ox: 5 * scale, oy: 5 * scale });

    const lfs = Math.round(clamp(19 * scale, 13, 24));
    ctx.font = `800 ${lfs}px ${FONT_MONO}`;
    const ltxt = 'POWER RESTORED // FINAL ENCORE IGNITION';
    const lw = Math.min(w * 0.88, ctx.measureText(ltxt).width + 32 * scale);
    ctx.fillStyle = 'rgba(5, 9, 20, 0.88)';
    ctx.fillRect(cx - lw * 0.5, cy + fs * 0.72 - lfs * 0.9, lw, lfs * 1.8);
    ctx.strokeStyle = '#FFB800';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(cx - lw * 0.5, cy + fs * 0.72 - lfs * 0.9, lw, lfs * 1.8);
    ctx.fillStyle = '#FFB800';
    ctx.fillText(ltxt, cx, cy + fs * 0.72, lw - 16);
    return;
  }

  // --- F. ACT 12 OUTRO & GRAND FINALE (187.75s - 202.61s) ---
  if (t >= 187.7) {
    drawGradedBackdrop(ctx, assets.finaleSky, w, h, 1.05 + s.kick * 0.025, 0, -0.02, 'rgba(6, 12, 32, 0.52)');
    if (assets.heroBright && t < 194.5) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      drawCoverImage(ctx, assets.heroBright, w, h, 1.05, 0.05, 0, 0.25);
      ctx.restore();
    }

    const local = t - 187.75;
    ctx.save();
    if (t < 194.2) {
      const sp = springOut(local, 18, 0.52);
      ctx.globalAlpha = 1 - smoothstep(193.3, 194.2, t);
      const wingSpan = lerp(60, w * 0.36, easeOutExpo(clamp(local / 0.8)));
      ctx.strokeStyle = '#FFB800';
      ctx.lineWidth = 4 * scale;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(cx + dir * 24 * scale, cy - 110 * scale);
        ctx.lineTo(cx + dir * wingSpan, cy - 110 * scale);
        ctx.lineTo(cx + dir * (wingSpan - 32 * scale), cy - 82 * scale);
        ctx.stroke();
      }
      const fs = Math.round(clamp(w * 0.084, 38, 120));
      ctx.font = `900 ${fs}px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.save();
      ctx.translate(cx, cy - 18 * scale);
      ctx.scale(clamp(sp, 0.1, 1.25), clamp(sp, 0.1, 1.25));
      fillCrispGlyph(ctx, 'FULL COMBO', 0, 0, '#FFFFFF', { offsetColor: '#FFB800', ox: 6 * scale, oy: 6 * scale });
      ctx.restore();
      ctx.font = `800 ${Math.round(clamp(w * 0.024, 14, 30))}px ${FONT_MONO}`;
      ctx.fillStyle = '#00E5FF';
      ctx.fillText('1000 NOTES CONNECTED // ALL PERFECT', cx, cy + fs * 0.72);
    } else if (t < 201.7) {
      ctx.globalAlpha = smoothstep(194.2, 195.0, t) * (1 - smoothstep(201.0, 201.7, t));
      const fs = Math.round(clamp(w * 0.074, 36, 112));
      ctx.font = `400 ${fs}px ${FONT_IMPACT}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      fillCrispGlyph(ctx, '光速アンコール', cx, cy - 26 * scale, '#FFFFFF', { offsetColor: '#FF1F7A', ox: 5 * scale, oy: 5 * scale });
      ctx.font = `900 ${Math.round(clamp(w * 0.02, 14, 26))}px ${FONT_DISPLAY}`;
      ctx.fillStyle = '#00E5FF';
      ctx.fillText('LIGHT-SPEED ENCORE', cx, cy + fs * 0.48);
      ctx.font = `600 ${Math.round(clamp(w * 0.015, 13, 20))}px ${FONT_MONO}`;
      ctx.fillStyle = 'rgba(255,255,255,0.88)';
      ctx.fillText('BPM 189.11  ·  KINETIC LYRIC MV  ·  THANK YOU FOR WATCHING', cx, cy + fs * 0.96);
    } else {
      ctx.globalAlpha = smoothstep(201.75, 202.45, t);
      ctx.font = `600 ${Math.round(clamp(w * 0.044, 26, 58))}px ${FONT_MINCHO}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('光速アンコール', cx, cy - 16 * scale);
      ctx.font = `800 ${Math.round(clamp(w * 0.016, 14, 22))}px ${FONT_MONO}`;
      ctx.fillStyle = '#00E5FF';
      ctx.fillText('FIN. // READY FOR ANOTHER ENCORE?', cx, cy + 44 * scale);
    }
    ctx.restore();
    return;
  }

  // Fallback short bridge breath (0.2s..0.8s between Verse 1 lines) — keeps current mood continuous!
  const dark = isShotDark(t, s.act.id);
  if (dark) {
    drawCyberBlueprintGrid(ctx, w, h, t, s.act.accent, s.kick);
  } else {
    drawPorcelainEditorialGrid(ctx, w, h, t, s.act.accent, s.kick);
  }
}

// =========================================================================
// CONTINUOUS CINEMATIC TRANSITIONS (SLASHES, SUPERNOVAS, CRT POWER-OFF!)
// =========================================================================
function drawTransitions(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: AudioSample,
  reducedMotion: boolean
) {
  const flashScale = reducedMotion ? 0.35 : 1.0;

  // Diagonal graphic shutter slashes at major act landmarks
  const slashTimes = [11.708, 24.45, 34.719, 44.807, 67.865, 80.578, 100.968, 123.771, 189.359];
  for (const st of slashTimes) {
    const dt = t - st;
    if (dt >= -0.16 && dt <= 0.28) {
      const p = clamp((dt + 0.16) / 0.44);
      const xSweep = lerp(-w * 0.4, w * 1.4, easeInOutQuart(p));
      const bandW = w * 0.22 * Math.sin(p * Math.PI);
      ctx.save();
      ctx.fillStyle = dt < 0 ? '#00E5FF' : '#FF1F7A';
      ctx.globalAlpha = 0.78 * Math.sin(p * Math.PI) * flashScale;
      ctx.beginPath();
      ctx.moveTo(xSweep - bandW, 0);
      ctx.lineTo(xSweep + bandW, 0);
      ctx.lineTo(xSweep + bandW - h * 0.3, h);
      ctx.lineTo(xSweep - bandW - h * 0.3, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  // Supernova implosion & shockwave flash on the 3 massive Chorus Drops
  const dropTimes = [57.57, 113.488, 166.729];
  for (const dt0 of dropTimes) {
    const pre = dt0 - t;
    if (pre > 0 && pre < 1.8) {
      const prog = 1 - pre / 1.8;
      const r = lerp(Math.hypot(w, h) * 0.62, 6, easeInOutQuart(prog));
      ctx.save();
      ctx.strokeStyle = prog > 0.72 ? '#FFFFFF' : '#00E5FF';
      ctx.lineWidth = (2 + prog * 14) * (w / 1280);
      ctx.globalAlpha = prog * 0.85;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    const post = t - dt0;
    if (post >= 0 && post < 0.6) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 255, 255, ${Math.exp(-post * 6.5) * 0.88 * flashScale})`;
      ctx.fillRect(0, 0, w, h);
      const rr = easeOutExpo(post / 0.6) * Math.hypot(w, h) * 0.75;
      ctx.strokeStyle = dt0 > 150 ? '#FFB800' : '#00E5FF';
      ctx.lineWidth = (18 * (1 - post / 0.6)) * (w / 1280);
      ctx.globalAlpha = (1 - post / 0.6) * 0.9;
      ctx.beginPath();
      ctx.arc(w * 0.5, h * 0.5, rr, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Glitch Slice into Verse 2 (90.55s .. 91.10s)
  if (t >= 90.55 && t <= 91.1 && !reducedMotion) {
    const p = Math.sin(((t - 90.55) / 0.55) * Math.PI);
    ctx.save();
    for (let i = 0; i < 10; i++) {
      const sy = hash11(i * 17 + Math.floor(t * 40)) * h;
      const sh = (8 + hash11(i * 9.3) * 34) * (h / 1080);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(0, 224, 255, 0.6)' : 'rgba(255, 61, 138, 0.6)';
      ctx.globalAlpha = p * 0.85;
      ctx.fillRect(0, sy, w, sh);
    }
    ctx.restore();
  }

  // Signature CRT Power-Off Collapse into Bridge (135.95s .. 136.75s)
  if (t >= 135.95 && t <= 136.75) {
    ctx.save();
    if (t < 136.443) {
      const closeP = easeInOutQuart(clamp((t - 135.95) / 0.493));
      const barH = h * 0.496 * closeP;
      ctx.fillStyle = '#03050C';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);
      ctx.fillStyle = `rgba(220, 244, 255, ${closeP})`;
      ctx.fillRect(0, h * 0.5 - 2, w, 4);
    } else {
      const fadeP = clamp((t - 136.443) / 0.3);
      const halfW = w * 0.5 * (1 - easeOutCubic(fadeP));
      ctx.fillStyle = `rgba(255, 225, 195, ${(1 - fadeP) * 0.95})`;
      ctx.fillRect(w * 0.5 - halfW, h * 0.5 - 2, halfW * 2, 4);
    }
    ctx.restore();
  }

  // Fingertip Ignition Burst out of Bridge (156.55s .. 157.35s)
  if (t >= 156.55 && t <= 157.35) {
    const p = clamp((t - 156.55) / 0.8);
    ctx.save();
    const r = easeOutExpo(p) * Math.hypot(w, h) * 0.85;
    ctx.strokeStyle = '#00E5FF';
    ctx.lineWidth = (24 * (1 - p)) * (w / 1280);
    ctx.globalAlpha = (1 - p) * 0.9 * flashScale;
    ctx.beginPath();
    ctx.arc(w * 0.5, h * 0.42, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = `rgba(255, 255, 255, ${Math.exp(-p * 5) * 0.72 * flashScale})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // Final Ending Crash Fade (201.75s .. 202.608s)
  if (t >= 201.75) {
    const p = clamp((t - 201.75) / 0.858);
    ctx.save();
    ctx.fillStyle = `rgba(5, 8, 18, ${smoothstep(0.15, 0.95, p) * 0.88})`;
    ctx.fillRect(0, 0, w, h);
    if (p < 0.35) {
      ctx.fillStyle = `rgba(255, 255, 255, ${(1 - p / 0.35) * 0.7 * flashScale})`;
      ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  // Subtle crash edge accent flash
  if (s.crashPulse > 0.25 && t > 1 && t < 201) {
    ctx.save();
    ctx.strokeStyle = s.act.accent;
    ctx.globalAlpha = (s.crashPulse - 0.25) * 0.42 * flashScale;
    ctx.lineWidth = Math.max(4, Math.min(w, h) * 0.011);
    ctx.strokeRect(0, 0, w, h);
    ctx.restore();
  }
}

// Subtle minimal corner Act indicator (pure editorial cinema stamp — NO game counters!)
function drawCornerStamp(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: AudioSample,
  opts: RenderOptions
) {
  if (!opts.showTelemetry || opts.isIdlePreview || s.act.id === 'bridge' || t >= 201.6) return;
  const dark = isShotDark(t, s.act.id);
  const scale = Math.min(w, h) / 1080;
  const padX = Math.max(20, w * 0.032);
  const padY = Math.max(18, h * 0.030);
  const actFs = Math.round(clamp(14 * scale, 12, 17));
  const subFs = Math.round(clamp(12 * scale, 11, 14));

  ctx.save();
  ctx.font = `800 ${actFs}px ${FONT_MONO}`;
  ctx.textBaseline = 'top';
  ctx.textAlign = 'left';
  ctx.fillStyle = s.act.accent;
  ctx.fillText(`${s.act.code} // ${s.act.jpName}`, padX, padY);

  ctx.font = `600 ${subFs}px ${FONT_MONO}`;
  ctx.fillStyle = dark ? 'rgba(255,255,255,0.65)' : 'rgba(11,16,36,0.58)';
  ctx.fillText(`BPM ${SONG_META.bpm.toFixed(1)} · BAR ${String(s.barIndex + 1).padStart(3, '0')}`, padX, padY + Math.round(actFs * 1.42));
  ctx.restore();
}

// =========================================================================
// MASTER STAGE ENTRY — Continuous 2.5D Camera + Whip-Pan Handoffs!
// =========================================================================
export function renderStageWorld(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  t: number,
  s: AudioSample,
  assets: MVImageAssets,
  opts: RenderOptions
) {
  const { current, outgoing, outgoingT } = queryShotsAt(t);
  const m = opts.reducedMotion ? 0.18 : 1.0;

  // Global subtle musical camera breath
  const breathZoom = 1 + s.kick * 0.014 * m + s.crashPulse * 0.032 * m;
  const breathRoll = s.act.id === 'bridge' ? 0 : Math.sin(t * 1.6) * 0.008 * m;

  ctx.save();
  ctx.translate(w * 0.5, h * 0.5);
  if (breathRoll !== 0) ctx.rotate(breathRoll);
  const overscan = breathZoom * (breathRoll !== 0 ? 1.02 : 1);
  ctx.scale(overscan, overscan);
  ctx.translate(-w * 0.5, -h * 0.5);

  if (current) {
    // 1. Outgoing shot whipping away along continuous momentum vector (zero awkward overlap!)
    if (outgoing && !opts.reducedMotion && outgoingT < 0.85) {
      ctx.save();
      ctx.globalAlpha = 1 - easeOutCubic(outgoingT);
      applyCameraMomentum(ctx, w, h, outgoing.exitVec, easeOutCubic(outgoingT), false);
      renderShot(ctx, w, h, outgoing.shotEnd - 0.01, s, outgoing, assets, opts);
      ctx.restore();
    }

    // 2. Current shot whipping into center on exact matched momentum!
    const enterDur = current.enterVec === 'none' ? 0.01 : 0.24;
    const enterAmt = opts.reducedMotion ? 0 : 1 - easeOutExpo(clamp((t - current.shotStart) / enterDur));
    ctx.save();
    applyCameraMomentum(ctx, w, h, current.enterVec, enterAmt, true);
    renderShot(ctx, w, h, t, s, current, assets, opts);
    ctx.restore();
  } else {
    renderInstrumentalShowpiece(ctx, w, h, t, s, assets, opts);
  }

  ctx.restore();

  // Optional global 2.39:1 Cinemascope framing toggle
  if (opts.cinemaScope && h < w && s.act.id !== 'bridge') {
    const barH = Math.max(0, (h - w / 2.39) * 0.5);
    if (barH > 4) {
      ctx.fillStyle = '#03050C';
      ctx.fillRect(0, 0, w, barH);
      ctx.fillRect(0, h - barH, w, barH);
    }
  }

  // Seamless full-frame transitions & minimal corner editorial stamp
  drawTransitions(ctx, w, h, t, s, opts.reducedMotion);
  drawCornerStamp(ctx, w, h, t, s, opts);
}
