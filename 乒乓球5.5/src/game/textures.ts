import * as THREE from "three";

function canvas(w: number, h: number) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  return { c, ctx };
}

function noise(ctx: CanvasRenderingContext2D, w: number, h: number, amt: number, mono = true) {
  const img = ctx.getImageData(0, 0, w, h);
  const d = img.data;
  for (let i = 0; i < d.length; i += 4) {
    const n = (Math.random() - 0.5) * amt;
    if (mono) {
      d[i] += n;
      d[i + 1] += n;
      d[i + 2] += n;
    } else {
      d[i] += (Math.random() - 0.5) * amt;
      d[i + 1] += (Math.random() - 0.5) * amt;
      d[i + 2] += (Math.random() - 0.5) * amt;
    }
  }
  ctx.putImageData(img, 0, 0);
}

function tex(c: HTMLCanvasElement, srgb = true, aniso = 8) {
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = aniso;
  t.needsUpdate = true;
  return t;
}

/** Table top: width (x) = 1.525m, length (z) = 2.74m */
export function tableTopTexture() {
  const W = 1024,
    H = 1840;
  const { c, ctx } = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, W, H);
  g.addColorStop(0, "#1c4a8c");
  g.addColorStop(0.5, "#1a4585");
  g.addColorStop(1, "#1b4889");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  noise(ctx, W, H, 10);
  // subtle roller marks
  ctx.globalAlpha = 0.035;
  for (let i = 0; i < 120; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#fff" : "#000";
    ctx.fillRect(0, Math.random() * H, W, 1 + Math.random() * 3);
  }
  ctx.globalAlpha = 1;
  const px = W / 1.525;
  const edge = 0.02 * px;
  ctx.fillStyle = "#f4f6f8";
  ctx.fillRect(0, 0, W, edge);
  ctx.fillRect(0, H - edge, W, edge);
  ctx.fillRect(0, 0, edge, H);
  ctx.fillRect(W - edge, 0, edge, H);
  ctx.fillRect(W / 2 - 0.0015 * px, 0, 0.003 * px + 1, H);
  // net shadow band (ambient occlusion) under net
  const ng = ctx.createLinearGradient(0, H / 2 - 30, 0, H / 2 + 30);
  ng.addColorStop(0, "rgba(0,0,0,0)");
  ng.addColorStop(0.5, "rgba(0,0,0,0.18)");
  ng.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = ng;
  ctx.fillRect(0, H / 2 - 30, W, 60);
  // brand print at the table side near net
  ctx.save();
  ctx.translate(W - 60, H / 2 + 160);
  ctx.rotate(Math.PI / 2);
  ctx.font = "600 34px Arial";
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.fillText("APEX  TOUR  ITTF", 0, 0);
  ctx.restore();
  return tex(c, true, 16);
}

export function tableSideTexture() {
  const { c, ctx } = canvas(512, 16);
  ctx.fillStyle = "#16386c";
  ctx.fillRect(0, 0, 512, 16);
  noise(ctx, 512, 16, 8);
  return tex(c);
}

export function netTexture() {
  const W = 2048,
    H = 176;
  const { c, ctx } = canvas(W, H);
  ctx.clearRect(0, 0, W, H);
  const band = 18;
  const cell = 12.5;
  ctx.strokeStyle = "rgba(20,28,48,0.95)";
  ctx.lineWidth = 2.2;
  for (let x = 0; x <= W; x += cell) {
    ctx.beginPath();
    ctx.moveTo(x, band);
    ctx.lineTo(x, H);
    ctx.stroke();
  }
  for (let y = band; y <= H; y += cell) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(W, y);
    ctx.stroke();
  }
  ctx.fillStyle = "#f2f2f2";
  ctx.fillRect(0, 0, W, band);
  ctx.fillStyle = "rgba(0,0,0,0.15)";
  ctx.fillRect(0, band - 3, W, 3);
  ctx.fillStyle = "#1b2a4a";
  ctx.fillRect(0, H - 6, W, 6);
  return tex(c, true, 8);
}

export function rubberTexture(color: string) {
  const S = 512;
  const { c, ctx } = canvas(S, S);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, S, S);
  noise(ctx, S, S, 18);
  // fine pip pattern hint
  ctx.globalAlpha = 0.08;
  for (let y = 0; y < S; y += 6) {
    for (let x = (y / 6) % 2 ? 3 : 0; x < S; x += 6) {
      ctx.fillStyle = "#000";
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
  // brand print
  ctx.font = "bold 40px Arial";
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.textAlign = "center";
  ctx.fillText("APEX", S / 2, S * 0.88);
  ctx.font = "22px Arial";
  ctx.fillText("TOURNAMENT 2.1", S / 2, S * 0.94);
  return tex(c);
}

export function roughNoiseTexture(size = 256, base = 200, amt = 60) {
  const { c, ctx } = canvas(size, size);
  ctx.fillStyle = `rgb(${base},${base},${base})`;
  ctx.fillRect(0, 0, size, size);
  noise(ctx, size, size, amt);
  const t = tex(c, false);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function woodTexture() {
  const W = 256,
    H = 1024;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#c8a070";
  ctx.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = Math.random() * W;
    ctx.strokeStyle = `rgba(${90 + Math.random() * 40},${55 + Math.random() * 30},${25},${0.15 + Math.random() * 0.25})`;
    ctx.lineWidth = 1 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    for (let y = 0; y <= H; y += 32) {
      ctx.lineTo(x + Math.sin(y * 0.01 + i) * 6 + (Math.random() - 0.5) * 2, y);
    }
    ctx.stroke();
  }
  noise(ctx, W, H, 10);
  return tex(c);
}

export function handleTexture() {
  const W = 256,
    H = 512;
  const { c, ctx } = canvas(W, H);
  const wood = woodTexture().image as HTMLCanvasElement;
  ctx.drawImage(wood, 0, 0, W, H);
  // dark cork/lacquer bands + logo
  ctx.fillStyle = "rgba(20,20,26,0.85)";
  ctx.fillRect(0, H * 0.38, W, H * 0.22);
  ctx.fillStyle = "#d8b25a";
  ctx.font = "bold 34px Arial";
  ctx.textAlign = "center";
  ctx.save();
  ctx.translate(W / 2, H * 0.49);
  ctx.fillText("APEX", 0, 12);
  ctx.restore();
  ctx.fillStyle = "rgba(216,178,90,0.8)";
  ctx.fillRect(0, H * 0.38, W, 4);
  ctx.fillRect(0, H * 0.6 - 4, W, 4);
  return tex(c);
}

export function floorTexture() {
  const S = 1024;
  const { c, ctx } = canvas(S, S);
  ctx.fillStyle = "#6e1a20";
  ctx.fillRect(0, 0, S, S);
  noise(ctx, S, S, 22, false);
  ctx.globalAlpha = 0.05;
  for (let i = 0; i < 4000; i++) {
    ctx.fillStyle = Math.random() > 0.5 ? "#000" : "#ff8080";
    ctx.fillRect(Math.random() * S, Math.random() * S, 2, 2);
  }
  ctx.globalAlpha = 1;
  const t = tex(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  return t;
}

export function barrierTexture(text: string, sub: string, accent: string) {
  const W = 1024,
    H = 192;
  const { c, ctx } = canvas(W, H);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#0d1a3a");
  g.addColorStop(1, "#060c1e");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = accent;
  ctx.fillRect(0, H - 10, W, 10);
  ctx.font = "900 italic 78px 'Arial Black', Arial";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(text, W / 2, H * 0.42);
  ctx.font = "600 28px Arial";
  ctx.fillStyle = accent;
  ctx.fillText(sub, W / 2, H * 0.78);
  return tex(c);
}

export function ballTexture(color: string) {
  const W = 512,
    H = 256;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, W, H);
  noise(ctx, W, H, 4);
  ctx.fillStyle = "rgba(40,40,40,0.85)";
  ctx.font = "bold 22px Arial";
  ctx.textAlign = "center";
  ctx.fillText("★★★", W * 0.25, H * 0.5);
  ctx.font = "bold 14px Arial";
  ctx.fillText("APEX 40+", W * 0.25, H * 0.5 + 18);
  ctx.fillStyle = "rgba(200,40,40,0.8)";
  ctx.font = "bold 18px Arial";
  ctx.fillText("ITTF", W * 0.75, H * 0.52);
  // faint seam
  ctx.fillStyle = "rgba(0,0,0,0.08)";
  ctx.fillRect(0, H / 2 - 1, W, 2);
  return tex(c);
}

export function radialTexture(inner: string, outer: string, size = 128) {
  const { c, ctx } = canvas(size, size);
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  g.addColorStop(0, inner);
  g.addColorStop(1, outer);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  return tex(c);
}

export function lightPanelTexture() {
  const W = 256,
    H = 128;
  const { c, ctx } = canvas(W, H);
  ctx.fillStyle = "#111";
  ctx.fillRect(0, 0, W, H);
  for (let y = 0; y < 3; y++)
    for (let x = 0; x < 6; x++) {
      const cx = 22 + x * 42,
        cy = 22 + y * 42;
      const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, 20);
      g.addColorStop(0, "#ffffff");
      g.addColorStop(0.5, "#fff6e8");
      g.addColorStop(1, "#222");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(cx, cy, 18, 0, Math.PI * 2);
      ctx.fill();
    }
  return tex(c);
}
