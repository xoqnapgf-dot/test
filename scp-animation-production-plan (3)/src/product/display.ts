import * as THREE from "three";

/** A tiny procedural game world on the phone: topographic drift / telemetry UI. */
export function createDisplay() {
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 600;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 12;

  const draw = (t: number) => {
    const w = canvas.width;
    const h = canvas.height;
    const phase = t * 0.72;

    const bg = ctx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, "#071016");
    bg.addColorStop(0.56, "#0b1d25");
    bg.addColorStop(1, "#14292e");
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    const aurora = ctx.createLinearGradient(0, 50, 0, 390);
    aurora.addColorStop(0, "rgba(82,190,177,0)");
    aurora.addColorStop(0.52, "rgba(81,196,172,.19)");
    aurora.addColorStop(1, "rgba(72,124,188,0)");
    ctx.fillStyle = aurora;
    ctx.beginPath();
    ctx.moveTo(0, 270);
    for (let x = 0; x <= w; x += 12) {
      const y = 205 + Math.sin(x * 0.006 + phase) * 60 + Math.sin(x * 0.013 - phase * 0.8) * 28;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(w, 380);
    ctx.lineTo(0, 380);
    ctx.closePath();
    ctx.fill();

    // Fine instrument grid.
    ctx.lineWidth = 1;
    for (let x = 0; x < w; x += 48) {
      ctx.strokeStyle = x % 192 === 0 ? "rgba(145,213,205,.11)" : "rgba(145,213,205,.045)";
      ctx.beginPath();
      ctx.moveTo(x, 34);
      ctx.lineTo(x, h - 28);
      ctx.stroke();
    }
    for (let y = 48; y < h; y += 40) {
      ctx.strokeStyle = y % 160 === 8 ? "rgba(145,213,205,.1)" : "rgba(145,213,205,.04)";
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }

    // Distant stratified ridges.
    const ridges = [
      { base: 395, amp: 60, freq: 0.009, color: "#102229", speed: 0.35 },
      { base: 435, amp: 48, freq: 0.012, color: "#142c31", speed: 0.5 },
      { base: 470, amp: 40, freq: 0.016, color: "#1c3838", speed: 0.72 },
    ];
    ridges.forEach((r, ri) => {
      ctx.beginPath();
      ctx.moveTo(0, h);
      for (let x = 0; x <= w; x += 9) {
        const y = r.base + Math.sin(x * r.freq + phase * r.speed) * r.amp + Math.sin(x * r.freq * 2.35 - phase * 0.5) * r.amp * 0.24;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fillStyle = r.color;
      ctx.fill();
      if (ri === 2) {
        ctx.strokeStyle = "rgba(139,227,202,.43)";
        ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 9) {
          const y = r.base + Math.sin(x * r.freq + phase * r.speed) * r.amp + Math.sin(x * r.freq * 2.35 - phase * 0.5) * r.amp * 0.24;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
    });

    // Floating beacon and its orbital reticle.
    const px = w * 0.56 + Math.sin(phase * 0.55) * 42;
    const py = 246 + Math.cos(phase * 0.8) * 18;
    ctx.save();
    ctx.translate(px, py);
    ctx.strokeStyle = "rgba(142,232,213,.55)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 42, phase, phase + Math.PI * 1.48);
    ctx.stroke();
    ctx.globalAlpha = 0.34;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.fillStyle = "#d9f3da";
    ctx.shadowBlur = 26;
    ctx.shadowColor = "#69e3cb";
    ctx.beginPath();
    ctx.arc(0, 0, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Instrument HUD.
    ctx.fillStyle = "rgba(206,232,222,.72)";
    ctx.font = "500 13px monospace";
    ctx.letterSpacing = "3px";
    ctx.fillText("LÁN / FIELD SIMULATION", 38, 37);
    ctx.fillStyle = "rgba(206,232,222,.46)";
    ctx.font = "11px monospace";
    ctx.fillText("SECTOR 04 · LOW ORBIT", 38, 57);
    ctx.textAlign = "right";
    ctx.fillStyle = "#86ddcb";
    ctx.fillText("LATENCY  006 ms", w - 38, 39);
    ctx.fillStyle = "rgba(206,232,222,.48)";
    ctx.fillText("FRAME  120 Hz", w - 38, 59);
    ctx.textAlign = "left";

    // Bottom speed ribbon.
    const sx = 36;
    const sy = h - 35;
    for (let i = 0; i < 72; i++) {
      const hh = 5 + Math.abs(Math.sin(i * 0.44 + phase * 2)) * (i > 42 ? 16 : 9);
      ctx.fillStyle = i > 60 ? "rgba(213,178,120,.75)" : "rgba(122,210,190,.5)";
      ctx.fillRect(sx + i * 13, sy - hh, 2, hh);
    }
    ctx.fillStyle = "rgba(206,232,222,.65)";
    ctx.font = "10px monospace";
    ctx.fillText("INPUT TRACE  //  HAPTIC RESPONSE", sx, h - 9);

    // Film grain and subtle scanlines.
    ctx.fillStyle = "rgba(238,255,248,.025)";
    for (let y = 2; y < h; y += 4) ctx.fillRect(0, y, w, 1);
  };

  draw(0);
  texture.needsUpdate = true;
  return {
    texture,
    draw(t: number) {
      draw(t);
      texture.needsUpdate = true;
    },
    dispose() {
      texture.dispose();
    },
  };
}