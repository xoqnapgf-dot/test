import React, { useEffect, useRef } from 'react';
import { ISLAND_HALF_SIZE, POIS } from '../game/constants';
import { getRoadFactor, getTerrainHeight, initTerrainLut } from '../game/noise';
import { HudSnapshot, MapBuildingFootprint } from '../game/types';

let cachedIslandBitmap: HTMLCanvasElement | null = null;

function getIslandBaseMap(footprints: MapBuildingFootprint[]): HTMLCanvasElement {
  if (cachedIslandBitmap) return cachedIslandBitmap;
  initTerrainLut();

  const res = 320;
  const c = document.createElement('canvas');
  c.width = res;
  c.height = res;
  const ctx = c.getContext('2d')!;
  const img = ctx.createImageData(res, res);
  const worldSpan = (ISLAND_HALF_SIZE + 20) * 2; // 400m span (-200..+200)

  for (let py = 0; py < res; py++) {
    const wz = ((py / res) - 0.5) * worldSpan;
    for (let px = 0; px < res; px++) {
      const wx = ((px / res) - 0.5) * worldSpan;
      const h = getTerrainHeight(wx, wz);
      const idx = (py * res + px) * 4;

      let r = 14, g = 116, b = 188;
      if (h < -0.5) {
        // Shallow -> deep ocean
        const t = Math.max(0, Math.min(1, (h + 3.4) / 2.9));
        r = Math.round(12 + t * 22);
        g = Math.round(92 + t * 88);
        b = Math.round(168 + t * 48);
      } else if (h < 1.85) {
        // Sandy beach
        r = 228;
        g = 204;
        b = 142;
      } else {
        // Lush Fortnite emerald hills with subtle directional hillshade
        const hEast = getTerrainHeight(wx + 2.0, wz);
        const shade = Math.max(-18, Math.min(22, (h - hEast) * 14));
        const elevTint = Math.min(1, (h - 2) / 14);
        r = Math.max(0, Math.min(255, Math.round(52 + elevTint * 38 + shade)));
        g = Math.max(0, Math.min(255, Math.round(158 + elevTint * 36 + shade)));
        b = Math.max(0, Math.min(255, Math.round(54 + elevTint * 16 + shade * 0.5)));

        const road = getRoadFactor(wx, wz);
        if (road > 0.25) {
          r = Math.round(r * (1 - road) + 172 * road);
          g = Math.round(g * (1 - road) + 138 * road);
          b = Math.round(b * (1 - road) + 94 * road);
        }
      }

      img.data[idx] = r;
      img.data[idx + 1] = g;
      img.data[idx + 2] = b;
      img.data[idx + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  // Stamp building footprints on top
  for (const fp of footprints) {
    const px = ((fp.x / worldSpan) + 0.5) * res;
    const py = ((fp.z / worldSpan) + 0.5) * res;
    const pw = Math.max(3, (fp.w / worldSpan) * res);
    const pd = Math.max(3, (fp.d / worldSpan) * res);
    ctx.fillStyle = fp.color;
    ctx.fillRect(px - pw * 0.5, py - pd * 0.5, pw, pd);
    ctx.strokeStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.lineWidth = 1;
    ctx.strokeRect(px - pw * 0.5, py - pd * 0.5, pw, pd);
  }

  cachedIslandBitmap = c;
  return c;
}

export const Minimap: React.FC<{
  hud: HudSnapshot;
  footprints: MapBuildingFootprint[];
  mode: 'corner' | 'full';
}> = ({ hud, footprints, mode }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pixelSize = mode === 'full' ? 500 : 184;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const base = getIslandBaseMap(footprints);
    const worldSpan = (ISLAND_HALF_SIZE + 20) * 2; // 400m

    ctx.clearRect(0, 0, pixelSize, pixelSize);
    ctx.save();

    // In corner mode, show a zoomed 190m x 190m window centered on player; in full mode show entire 400m island
    const viewMeters = mode === 'full' ? worldSpan : 195;
    const centerX = mode === 'full' ? 0 : hud.playerX;
    const centerZ = mode === 'full' ? 0 : hud.playerZ;
    const pxPerMeter = pixelSize / viewMeters;

    const worldToCanvas = (wx: number, wz: number): [number, number] => [
      pixelSize * 0.5 + (wx - centerX) * pxPerMeter,
      pixelSize * 0.5 + (wz - centerZ) * pxPerMeter,
    ];

    // Draw ocean background + base island bitmap
    ctx.fillStyle = '#0c5c9e';
    ctx.fillRect(0, 0, pixelSize, pixelSize);

    const [tlX, tlY] = worldToCanvas(-worldSpan * 0.5, -worldSpan * 0.5);
    const mapDrawSize = worldSpan * pxPerMeter;
    ctx.drawImage(base, tlX, tlY, mapDrawSize, mapDrawSize);

    // Subtle Fortnite map coordinate grid lines
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1;
    for (let g = -160; g <= 160; g += 80) {
      const [gx] = worldToCanvas(g, 0);
      const [, gz] = worldToCanvas(0, g);
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, pixelSize);
      ctx.moveTo(0, gz);
      ctx.lineTo(pixelSize, gz);
      ctx.stroke();
    }

    // Purple Storm Overlay outside current storm circle (evenodd rule!)
    const [scX, scY] = worldToCanvas(hud.storm.currentCenter.x, hud.storm.currentCenter.z);
    const scRad = Math.max(1, hud.storm.currentRadius * pxPerMeter);

    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, pixelSize, pixelSize);
    ctx.arc(scX, scY, scRad, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(147, 32, 224, 0.42)';
    ctx.fill('evenodd');
    ctx.restore();

    // Storm Perimeter Ring
    ctx.beginPath();
    ctx.arc(scX, scY, scRad, 0, Math.PI * 2);
    ctx.strokeStyle = '#e855ff';
    ctx.lineWidth = 2.4;
    ctx.stroke();

    // Next White Safe Zone Ring
    const [tcX, tcY] = worldToCanvas(hud.storm.targetCenter.x, hud.storm.targetCenter.z);
    const tcRad = Math.max(1, hud.storm.targetRadius * pxPerMeter);
    ctx.beginPath();
    ctx.arc(tcX, tcY, tcRad, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Fortnite White Shortest-Path Line if player is outside next safe zone!
    const distToSafeCenter = Math.hypot(
      hud.playerX - hud.storm.targetCenter.x,
      hud.playerZ - hud.storm.targetCenter.z
    );
    const [plX, plY] = worldToCanvas(hud.playerX, hud.playerZ);
    if (distToSafeCenter > hud.storm.targetRadius + 1) {
      const dirX = (hud.storm.targetCenter.x - hud.playerX) / distToSafeCenter;
      const dirZ = (hud.storm.targetCenter.z - hud.playerZ) / distToSafeCenter;
      const edgeWorldX = hud.storm.targetCenter.x - dirX * hud.storm.targetRadius;
      const edgeWorldZ = hud.storm.targetCenter.z - dirZ * hud.storm.targetRadius;
      const [ex, ey] = worldToCanvas(edgeWorldX, edgeWorldZ);

      ctx.save();
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(plX, plY);
      ctx.lineTo(ex, ey);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1.8;
      ctx.stroke();
      ctx.restore();
    }

    // Nearby Unopened Chest Golden Glints (within 40m in corner mode, or all in full map)
    for (const ch of hud.chestDots) {
      if (ch.opened) continue;
      if (mode === 'corner' && Math.hypot(ch.x - hud.playerX, ch.z - hud.playerZ) > 42) continue;
      const [cx, cy] = worldToCanvas(ch.x, ch.z);
      ctx.fillStyle = '#fde047';
      ctx.beginPath();
      ctx.arc(cx, cy, mode === 'full' ? 3 : 2.3, 0, Math.PI * 2);
      ctx.fill();
    }

    // Red Enemy Firing Dots on Radar!
    for (const bd of hud.botFiringDots) {
      const [bx, by] = worldToCanvas(bd.x, bd.z);
      ctx.fillStyle = '#ef4444';
      ctx.beginPath();
      ctx.arc(bx, by, mode === 'full' ? 4.2 : 3.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Named POI Labels
    ctx.font =
      mode === 'full'
        ? '800 11px "Barlow Condensed", sans-serif'
        : '800 9.5px "Barlow Condensed", sans-serif';
    ctx.textAlign = 'center';
    for (const poi of POIS) {
      const [px, py] = worldToCanvas(poi.x, poi.z);
      if (px < -20 || px > pixelSize + 20 || py < -10 || py > pixelSize + 10) continue;
      const label = mode === 'full' ? poi.name : poi.name.split(' ')[0];
      ctx.fillStyle = 'rgba(7, 11, 20, 0.85)';
      ctx.fillText(label, px + 1, py + 1);
      ctx.fillStyle = '#ffffff';
      ctx.fillText(label, px, py);
    }

    // Player Camera View Cone + Crisp White Directional Arrow
    const rad = (hud.cameraYawDeg * Math.PI) / 180;
    ctx.save();
    ctx.translate(plX, plY);
    ctx.rotate(rad);

    // View FOV cone
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 26, -Math.PI * 0.5 - 0.42, -Math.PI * 0.5 + 0.42);
    ctx.closePath();
    const coneGrad = ctx.createRadialGradient(0, 0, 2, 0, 0, 26);
    coneGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
    coneGrad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    ctx.fillStyle = coneGrad;
    ctx.fill();

    // Player arrow
    ctx.beginPath();
    ctx.moveTo(0, -7.5);
    ctx.lineTo(5.6, 5.5);
    ctx.lineTo(0, 2.6);
    ctx.lineTo(-5.6, 5.5);
    ctx.closePath();
    ctx.fillStyle = '#fde047';
    ctx.fill();
    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 1.8;
    ctx.stroke();

    ctx.restore();
    ctx.restore();
  }, [hud, footprints, mode, pixelSize]);

  return (
    <canvas
      ref={canvasRef}
      width={pixelSize}
      height={pixelSize}
      className={
        mode === 'full'
          ? 'rounded-xl border-2 border-cyan-300/70 shadow-2xl'
          : 'block rounded-md border-2 border-slate-900/90 shadow-lg'
      }
    />
  );
};
