import React, { useEffect, useRef } from 'react';

interface SnowMountainCanvasProps {
  activeChapterId: string;
  themeMode: 'parchment' | 'night' | 'ink';
}

interface Palette {
  skyTop: string;
  skyBottom: string;
  mountainFar: string;
  mountainMid: string;
  mountainNear: string;
  particleColor: string;
  emberRatio: number;
  windSpeed: number;
}

const CHAPTER_PALETTES: Record<string, Palette> = {
  ch1: {
    skyTop: '#0b131e',
    skyBottom: '#1c2b3a',
    mountainFar: 'rgba(26, 41, 56, 0.7)',
    mountainMid: 'rgba(18, 29, 41, 0.85)',
    mountainNear: 'rgba(10, 17, 25, 0.96)',
    particleColor: 'rgba(226, 236, 245, 0.75)',
    emberRatio: 0.18,
    windSpeed: 1.4,
  },
  ch2: {
    skyTop: '#161110',
    skyBottom: '#2d1c15',
    mountainFar: 'rgba(52, 33, 26, 0.68)',
    mountainMid: 'rgba(35, 22, 18, 0.85)',
    mountainNear: 'rgba(20, 13, 11, 0.96)',
    particleColor: 'rgba(244, 228, 210, 0.7)',
    emberRatio: 0.48,
    windSpeed: 0.8,
  },
  ch3: {
    skyTop: '#141f28',
    skyBottom: '#2e414f',
    mountainFar: 'rgba(62, 83, 98, 0.6)',
    mountainMid: 'rgba(36, 52, 65, 0.82)',
    mountainNear: 'rgba(19, 29, 38, 0.95)',
    particleColor: 'rgba(235, 245, 252, 0.8)',
    emberRatio: 0.05,
    windSpeed: 1.8,
  },
  ch4: {
    skyTop: '#090d14',
    skyBottom: '#1a2230',
    mountainFar: 'rgba(32, 42, 58, 0.72)',
    mountainMid: 'rgba(19, 26, 38, 0.88)',
    mountainNear: 'rgba(9, 13, 20, 0.98)',
    particleColor: 'rgba(220, 235, 250, 0.85)',
    emberRatio: 0.12,
    windSpeed: 2.3,
  },
  ch5: {
    skyTop: '#121d24',
    skyBottom: '#283c47',
    mountainFar: 'rgba(48, 70, 82, 0.65)',
    mountainMid: 'rgba(29, 45, 54, 0.85)',
    mountainNear: 'rgba(16, 26, 32, 0.96)',
    particleColor: 'rgba(230, 242, 247, 0.75)',
    emberRatio: 0.15,
    windSpeed: 1.1,
  },
  ch6: {
    skyTop: '#240d11',
    skyBottom: '#5e1d1c',
    mountainFar: 'rgba(45, 58, 78, 0.72)',
    mountainMid: 'rgba(25, 36, 52, 0.88)',
    mountainNear: 'rgba(14, 20, 31, 0.96)',
    particleColor: 'rgba(255, 215, 195, 0.7)',
    emberRatio: 0.55,
    windSpeed: 1.6,
  },
  epilogue: {
    skyTop: '#172627',
    skyBottom: '#334d4b',
    mountainFar: 'rgba(64, 92, 88, 0.6)',
    mountainMid: 'rgba(39, 61, 58, 0.82)',
    mountainNear: 'rgba(21, 35, 34, 0.95)',
    particleColor: 'rgba(250, 252, 245, 0.82)',
    emberRatio: 0.08,
    windSpeed: 0.65,
  },
};

// 1D pseudo-noise for karst mountain ridgelines (Book of Shaders fBM style)
function hash(n: number): number {
  const x = Math.sin(n) * 43758.5453123;
  return x - Math.floor(x);
}

function noise1D(x: number): number {
  const i = Math.floor(x);
  const f = x - i;
  const u = f * f * (3.0 - 2.0 * f);
  return (1.0 - u) * hash(i) + u * hash(i + 1.0);
}

function fbmKarst(x: number, seed: number): number {
  let value = 0.0;
  let amplitude = 0.5;
  let frequency = 1.0;
  for (let i = 0; i < 4; i++) {
    const n = noise1D(x * frequency + seed);
    // Sharpen peaks for Guizhou/Sichuan karst topography
    const ridge = 1.0 - Math.abs(n * 2.0 - 1.0);
    value += amplitude * (ridge * 0.65 + n * 0.35);
    frequency *= 2.12;
    amplitude *= 0.48;
  }
  return value;
}

export const SnowMountainCanvas: React.FC<SnowMountainCanvasProps> = ({
  activeChapterId,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || window.innerWidth);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 360);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = canvas.parentElement?.clientWidth || window.innerWidth;
      height = canvas.height = canvas.parentElement?.clientHeight || 360;
    };

    window.addEventListener('resize', handleResize);

    const palette = CHAPTER_PALETTES[activeChapterId] || CHAPTER_PALETTES.ch1;

    // Create particles (snowflakes + warm torch/charcoal embers)
    const particleCount = 95;
    const particles = Array.from({ length: particleCount }, (_, i) => {
      const isEmber = i < particleCount * palette.emberRatio;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        radius: isEmber ? 1.2 + Math.random() * 2.0 : 1.0 + Math.random() * 2.4,
        vx: (0.4 + Math.random() * 0.9) * palette.windSpeed,
        vy: isEmber ? -(0.35 + Math.random() * 0.75) : 0.55 + Math.random() * 1.15,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        isEmber,
      };
    });

    let time = 0;

    const drawMountainLayer = (
      baseYRatio: number,
      ampRatio: number,
      scale: number,
      seed: number,
      drift: number,
      fillStyle: string
    ) => {
      ctx.beginPath();
      ctx.moveTo(0, height);
      const step = 6;
      for (let x = 0; x <= width + step; x += step) {
        const nx = (x + drift) * scale;
        const h = fbmKarst(nx, seed) * height * ampRatio;
        const y = height * baseYRatio - h;
        ctx.lineTo(x, y);
      }
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fillStyle = fillStyle;
      ctx.fill();
    };

    const render = () => {
      time += 0.012;

      // Sky gradient
      const skyGrad = ctx.createLinearGradient(0, 0, 0, height);
      skyGrad.addColorStop(0, palette.skyTop);
      skyGrad.addColorStop(1, palette.skyBottom);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, width, height);

      // Optional crimson sun / frosty moon glow
      if (activeChapterId === 'ch6') {
        const sunGrad = ctx.createRadialGradient(
          width * 0.72,
          height * 0.34,
          8,
          width * 0.72,
          height * 0.34,
          height * 0.55
        );
        sunGrad.addColorStop(0, 'rgba(235, 78, 52, 0.55)');
        sunGrad.addColorStop(0.4, 'rgba(180, 42, 34, 0.22)');
        sunGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, width, height);
      } else {
        const moonGrad = ctx.createRadialGradient(
          width * 0.78,
          height * 0.26,
          4,
          width * 0.78,
          height * 0.26,
          height * 0.38
        );
        moonGrad.addColorStop(0, 'rgba(220, 235, 250, 0.22)');
        moonGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
        ctx.fillStyle = moonGrad;
        ctx.fillRect(0, 0, width, height);
      }

      // Three karst mountain layers with subtle parallax mist
      drawMountainLayer(0.86, 0.42, 0.0045, 11.3, time * 8, palette.mountainFar);

      // Canyon mist band
      const mistGrad = ctx.createLinearGradient(0, height * 0.45, 0, height * 0.88);
      mistGrad.addColorStop(0, 'rgba(220, 230, 238, 0)');
      mistGrad.addColorStop(0.5, 'rgba(205, 218, 228, 0.11)');
      mistGrad.addColorStop(1, 'rgba(220, 230, 238, 0)');
      ctx.fillStyle = mistGrad;
      ctx.fillRect(0, height * 0.45, width, height * 0.43);

      drawMountainLayer(0.92, 0.34, 0.0062, 27.8, time * 15, palette.mountainMid);
      drawMountainLayer(0.98, 0.24, 0.0085, 54.1, time * 24, palette.mountainNear);

      // Draw snow & ember particles
      for (const p of particles) {
        p.x += p.vx + Math.sin(time * 2 + p.phase) * 0.35;
        p.y += p.vy;

        if (p.x > width + 10) p.x = -10;
        if (p.x < -10) p.x = width + 10;
        if (!p.isEmber && p.y > height + 10) {
          p.y = -10;
          p.x = Math.random() * width;
        }
        if (p.isEmber && p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        if (p.isEmber) {
          const glow = 0.45 + 0.45 * Math.sin(time * 5 + p.phase);
          ctx.fillStyle = `rgba(245, 148, 66, ${glow})`;
        } else {
          ctx.fillStyle = palette.particleColor;
        }
        ctx.fill();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', handleResize);
    };
  }, [activeChapterId]);

  return (
    <canvas
      ref={canvasRef}
      className="w-full h-full block pointer-events-none"
      aria-hidden="true"
    />
  );
};
