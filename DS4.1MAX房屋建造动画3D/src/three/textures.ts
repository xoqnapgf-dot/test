import * as THREE from "three";

export type Rng = () => number;

export function rng(seed = 1977): Rng {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function canvasTexture(
  width: number,
  height: number,
  paint: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  colorSpace = true,
): THREE.CanvasTexture {
  const c = document.createElement("canvas");
  c.width = width;
  c.height = height;
  const ctx = c.getContext("2d")!;
  paint(ctx, width, height);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.anisotropy = 8;
  if (colorSpace) tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function grain(ctx: CanvasRenderingContext2D, w: number, h: number, random: Rng, amount = 20, alpha = 0.08) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (random() - 0.5) * amount;
    d[i] = Math.max(0, Math.min(255, d[i] + n));
    d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n));
    d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    d[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  ctx.globalAlpha = alpha;
  for (let i = 0; i < 900; i++) {
    const x = random() * w;
    const y = random() * h;
    const r = random() * 2.2;
    ctx.fillStyle = random() > 0.5 ? "#ffffff" : "#111111";
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function createConcreteMaps() {
  const random = rng(411);
  const albedo = canvasTexture(768, 768, (ctx, w, h) => {
    ctx.fillStyle = "#a6a49d";
    ctx.fillRect(0, 0, w, h);
    const wash = ctx.createLinearGradient(0, 0, w, h);
    wash.addColorStop(0, "rgba(236,234,225,.16)");
    wash.addColorStop(0.48, "rgba(99,102,99,.08)");
    wash.addColorStop(1, "rgba(214,210,198,.12)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, random, 22, 0.09);
    // Formwork joints, cast into the surface.
    ctx.strokeStyle = "rgba(58,59,56,.26)";
    ctx.lineWidth = 1.5;
    for (let y = 128; y < h; y += 192) {
      ctx.beginPath();
      ctx.moveTo(0, y + random());
      ctx.lineTo(w, y + random());
      ctx.stroke();
      ctx.strokeStyle = "rgba(238,235,224,.26)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, y + 3);
      ctx.lineTo(w, y + 3);
      ctx.stroke();
      ctx.strokeStyle = "rgba(58,59,56,.26)";
      ctx.lineWidth = 1.5;
    }
    // Tie-rod cones.
    ctx.strokeStyle = "rgba(52,52,49,.3)";
    for (let y = 128; y < h; y += 192) {
      for (let x = 96; x < w; x += 192) {
        ctx.beginPath();
        ctx.arc(x, y, 7.2, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "rgba(55,56,53,.18)";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    // Subtle rain patina.
    for (let i = 0; i < 16; i++) {
      const x = random() * w;
      const grad = ctx.createLinearGradient(x, 0, x + 3, h);
      grad.addColorStop(0, "rgba(47,52,48,0)");
      grad.addColorStop(0.4, "rgba(47,52,48,.06)");
      grad.addColorStop(1, "rgba(47,52,48,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, 2 + random() * 9, h);
    }
  });
  albedo.repeat.set(1.35, 1.35);

  const roughness = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#a1a1a1";
      ctx.fillRect(0, 0, w, h);
      grain(ctx, w, h, rng(930), 76, 0.18);
      for (let i = 0; i < 20; i++) {
        ctx.fillStyle = `rgba(70,70,70,${0.03 + random() * 0.08})`;
        ctx.fillRect(random() * w, random() * h, 2 + random() * 22, 60 + random() * 230);
      }
    },
    false,
  );
  roughness.repeat.copy(albedo.repeat);

  const bump = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#808080";
      ctx.fillRect(0, 0, w, h);
      grain(ctx, w, h, rng(112), 68, 0.16);
      ctx.strokeStyle = "rgba(30,30,30,.5)";
      ctx.lineWidth = 1;
      for (let y = 128; y < h; y += 192) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    false,
  );
  bump.repeat.copy(albedo.repeat);
  return { albedo, roughness, bump };
}

export function createTravertineMaps() {
  const random = rng(1207);
  const albedo = canvasTexture(768, 768, (ctx, w, h) => {
    ctx.fillStyle = "#c8bfad";
    ctx.fillRect(0, 0, w, h);
    const wash = ctx.createLinearGradient(0, 0, w, 0);
    wash.addColorStop(0, "rgba(241,232,212,.44)");
    wash.addColorStop(0.5, "rgba(198,186,164,.13)");
    wash.addColorStop(1, "rgba(244,236,220,.32)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, w, h);
    // Horizontal sedimentary banding and porous pits.
    for (let i = 0; i < 80; i++) {
      const y = random() * h;
      ctx.strokeStyle = `rgba(${105 + random() * 30},${91 + random() * 28},${74 + random() * 22},${0.025 + random() * 0.095})`;
      ctx.lineWidth = 0.6 + random() * 4;
      ctx.beginPath();
      ctx.moveTo(-20, y);
      for (let x = 0; x < w + 40; x += 28) ctx.lineTo(x, y + Math.sin(x * 0.018 + i) * 4 + (random() - 0.5) * 4);
      ctx.stroke();
    }
    for (let i = 0; i < 760; i++) {
      ctx.fillStyle = `rgba(82,69,54,${0.05 + random() * 0.13})`;
      ctx.beginPath();
      ctx.ellipse(random() * w, random() * h, 0.5 + random() * 3.5, 0.4 + random() * 1.5, random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
    grain(ctx, w, h, random, 9, 0.035);
  });
  albedo.repeat.set(1.5, 1.5);
  const bump = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#7c7c7c";
      ctx.fillRect(0, 0, w, h);
      const rand = rng(44);
      for (let i = 0; i < 500; i++) {
        ctx.fillStyle = `rgba(15,15,15,${0.08 + rand() * 0.2})`;
        ctx.beginPath();
        ctx.ellipse(rand() * w, rand() * h, 1 + rand() * 4, 0.5 + rand() * 2, rand() * 3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.strokeStyle = "rgba(40,40,40,.18)";
      for (let i = 0; i < 24; i++) {
        const y = rand() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y + rand() * 8);
        ctx.stroke();
      }
    },
    false,
  );
  bump.repeat.copy(albedo.repeat);
  return { albedo, bump };
}

export function createWoodMaps(dark = false) {
  const random = rng(dark ? 9173 : 713);
  const albedo = canvasTexture(512, 1024, (ctx, w, h) => {
    const grad = ctx.createLinearGradient(0, 0, w, 0);
    if (dark) {
      grad.addColorStop(0, "#39241a");
      grad.addColorStop(0.35, "#543423");
      grad.addColorStop(0.7, "#422a1e");
      grad.addColorStop(1, "#5b3a27");
    } else {
      grad.addColorStop(0, "#8b5c36");
      grad.addColorStop(0.35, "#ad7749");
      grad.addColorStop(0.65, "#9a693f");
      grad.addColorStop(1, "#bc8553");
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 340; i++) {
      const x = random() * w;
      ctx.strokeStyle = dark ? `rgba(${15 + random() * 22},${10 + random() * 12},${5 + random() * 8},${0.06 + random() * 0.19})` : `rgba(${76 + random() * 45},${40 + random() * 32},${18 + random() * 22},${0.05 + random() * 0.18})`;
      ctx.lineWidth = 0.4 + random() * 2.4;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      for (let y = 0; y <= h; y += 32) {
        ctx.lineTo(x + Math.sin(y * 0.012 + i * 1.4) * (1.5 + random() * 7), y);
      }
      ctx.stroke();
    }
    grain(ctx, w, h, random, 8, 0.02);
  });
  albedo.repeat.set(1, 2.2);
  const roughness = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#858585";
      ctx.fillRect(0, 0, w, h);
      grain(ctx, w, h, rng(90), 60, 0.16);
    },
    false,
  );
  return { albedo, roughness };
}

export function createBrushedMetalMaps() {
  const random = rng(661);
  const roughness = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#777";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 2600; i++) {
        const y = random() * h;
        const a = 0.025 + random() * 0.16;
        ctx.strokeStyle = random() > 0.45 ? `rgba(220,220,220,${a})` : `rgba(30,30,30,${a})`;
        ctx.lineWidth = 0.45 + random() * 0.7;
        ctx.beginPath();
        ctx.moveTo(random() * w, y);
        ctx.lineTo(random() * w, y + random() * 1.2);
        ctx.stroke();
      }
    },
    false,
  );
  roughness.repeat.set(3, 1.4);
  const normal = canvasTexture(
    512,
    512,
    (ctx, w, h) => {
      ctx.fillStyle = "#8080ff";
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 1800; i++) {
        ctx.fillStyle = `rgba(${90 + random() * 40},${100 + random() * 40},255,.2)`;
        ctx.fillRect(0, random() * h, w, 0.5 + random());
      }
    },
    false,
  );
  return { roughness, normal };
}

export function createPavingTexture() {
  const random = rng(919);
  const tex = canvasTexture(512, 512, (ctx, w, h) => {
    ctx.fillStyle = "#a29a8a";
    ctx.fillRect(0, 0, w, h);
    grain(ctx, w, h, random, 34, 0.18);
    for (let i = 0; i < 85; i++) {
      ctx.fillStyle = `rgba(${62 + random() * 50},${59 + random() * 46},${52 + random() * 40},${0.025 + random() * 0.1})`;
      ctx.beginPath();
      ctx.ellipse(random() * w, random() * h, 2 + random() * 20, 1 + random() * 5, random() * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  tex.repeat.set(2, 2);
  return tex;
}

export function createPebbleTexture() {
  const random = rng(866);
  const tex = canvasTexture(768, 768, (ctx, w, h) => {
    ctx.fillStyle = "#172522";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      const x = random() * w;
      const y = random() * h;
      const r = 2 + random() * 11;
      const c = 40 + random() * 55;
      ctx.fillStyle = `rgb(${c * 0.8},${c},${c * 0.92})`;
      ctx.beginPath();
      ctx.ellipse(x, y, r, r * (0.45 + random() * 0.55), random() * 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(220,255,245,.09)";
      ctx.beginPath();
      ctx.ellipse(x - r * 0.25, y - r * 0.25, r * 0.35, r * 0.18, random() * 2, 0, Math.PI * 2);
      ctx.fill();
    }
  });
  tex.repeat.set(7, 7);
  return tex;
}

export function createLeafTexture() {
  const random = rng(9812);
  return canvasTexture(512, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const palette = ["#3c5c2f", "#557a3a", "#6f9349", "#42682f", "#82a257", "#294526"];
    for (let i = 0; i < 240; i++) {
      const angle = random() * Math.PI * 2;
      const r = Math.pow(random(), 0.58) * 205;
      const x = w / 2 + Math.cos(angle) * r;
      const y = h / 2 + Math.sin(angle) * r * 0.72;
      const size = 7 + random() * 15;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(random() * Math.PI * 2);
      ctx.fillStyle = palette[Math.floor(random() * palette.length)];
      ctx.beginPath();
      ctx.moveTo(0, -size);
      ctx.bezierCurveTo(size * 0.66, -size * 0.3, size * 0.54, size * 0.45, 0, size);
      ctx.bezierCurveTo(-size * 0.52, size * 0.35, -size * 0.6, -size * 0.28, 0, -size);
      ctx.fill();
      ctx.strokeStyle = "rgba(193,214,142,.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, -size * 0.8);
      ctx.lineTo(0, size * 0.78);
      ctx.stroke();
      ctx.restore();
    }
  });
}

export function createGrassTexture() {
  const random = rng(723);
  return canvasTexture(256, 512, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    for (let i = 0; i < 110; i++) {
      const x = w * 0.5 + (random() - 0.5) * w * 0.8;
      const len = h * (0.32 + random() * 0.6);
      const bend = (random() - 0.5) * 68;
      ctx.strokeStyle = `rgba(${68 + random() * 55},${99 + random() * 60},${54 + random() * 30},${0.55 + random() * 0.42})`;
      ctx.lineWidth = 1 + random() * 2.2;
      ctx.beginPath();
      ctx.moveTo(x, h);
      ctx.bezierCurveTo(x + bend * 0.25, h - len * 0.4, x + bend * 0.9, h - len * 0.75, x + bend, h - len);
      ctx.stroke();
    }
  });
}

export function createSignTexture() {
  const tex = canvasTexture(1024, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = "rgba(232,226,211,.86)";
    ctx.font = "300 54px Georgia, serif";
    ctx.letterSpacing = "16px";
    ctx.fillText("MERIDIAN", 32, 105);
    ctx.fillStyle = "rgba(218,178,120,.92)";
    ctx.font = "400 22px Arial, sans-serif";
    ctx.fillText("TIDELINE  ·  CULTURAL PAVILION", 34, 158);
  });
  return tex;
}

export function createEnvironmentTexture(): THREE.Texture {
  const random = rng(511);
  return canvasTexture(1024, 512, (ctx, w, h) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#395d7c");
    sky.addColorStop(0.34, "#89a8bc");
    sky.addColorStop(0.5, "#d7d4c7");
    sky.addColorStop(0.54, "#7d796c");
    sky.addColorStop(0.68, "#454d45");
    sky.addColorStop(1, "#171b19");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);
    const sun = ctx.createRadialGradient(w * 0.76, h * 0.38, 0, w * 0.76, h * 0.38, 120);
    sun.addColorStop(0, "rgba(255,246,220,1)");
    sun.addColorStop(0.045, "rgba(255,226,177,.98)");
    sun.addColorStop(0.2, "rgba(255,202,139,.28)");
    sun.addColorStop(1, "rgba(255,190,120,0)");
    ctx.fillStyle = sun;
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 34; i++) {
      const x = random() * w;
      const y = h * (0.18 + random() * 0.28);
      const cw = 70 + random() * 260;
      const ch = 5 + random() * 26;
      const cloud = ctx.createRadialGradient(x, y, 0, x, y, cw);
      cloud.addColorStop(0, "rgba(245,242,231,.14)");
      cloud.addColorStop(1, "rgba(245,242,231,0)");
      ctx.fillStyle = cloud;
      ctx.beginPath();
      ctx.ellipse(x, y, cw, ch, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}
