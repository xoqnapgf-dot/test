import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, RotateCw, Sparkles } from 'lucide-react';

interface RedUmbrellaBaguaSimProps {
  reversed: boolean;
  onToggleReverse: () => void;
}

// Early Heaven Bagua (先天八卦：天地定位，山泽通气，雷风相薄，水火不相射)
const BAGUA_LIST = [
  { name: '乾', yao: [1, 1, 1], corr: '南极实陆 · 天道金刚' },
  { name: '兑', yao: [1, 1, 0], corr: '乌尤尼镜 · 西方庚金' },
  { name: '离', yao: [1, 0, 1], corr: '东非裂谷 · 丙丁真火' },
  { name: '震', yao: [0, 0, 1], corr: '屋久神杉 · 东方甲木' },
  { name: '巽', yao: [1, 1, 0], corr: '黑潮风脉 · 东极迎日' },
  { name: '坎', yao: [0, 1, 0], corr: '归墟深渊 · 太阴寒水' },
  { name: '艮', yao: [1, 0, 0], corr: '东岳泰山 · 覆碗镇狱' },
  { name: '坤', yao: [0, 0, 0], corr: '北极虚渊 · 西极纳暮' }
];

export const RedUmbrellaBaguaSim: React.FC<RedUmbrellaBaguaSimProps> = ({
  reversed,
  onToggleReverse
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [speedLevel, setSpeedLevel] = useState<number>(38); // 10..100
  const [wipeWave, setWipeWave] = useState<number>(reversed ? 1 : 0);

  const simRef = useRef({
    angle: 0,
    angVel: 1.2,
    reversed,
    speedLevel,
    pauseTimer: 0,
    wipeProgress: reversed ? 1 : 0,
    lastWaveInt: reversed ? 100 : 0
  });

  simRef.current.speedLevel = speedLevel;

  // Trigger dramatic "骤然停住，而后反向旋转" pause & snow-wipe wave on toggle!
  useEffect(() => {
    const s = simRef.current;
    if (s.reversed !== reversed) {
      s.reversed = reversed;
      s.pauseTimer = 0.28; // brief dramatic halt ("右手动作一顿，红伞骤然停住")
    }
  }, [reversed]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d')!;
    let raf = 0;
    let lastT = performance.now();

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;

      const s = simRef.current;
      const W = canvas.width;
      const H = canvas.height;
      const cx = W * 0.5;
      const cy = H * 0.5;
      const R = Math.min(W, H) * 0.39;

      // Update pause & angular velocity
      const targetSpeed = (0.55 + (s.speedLevel / 100) * 11.5) * (s.reversed ? -1 : 1);
      if (s.pauseTimer > 0) {
        s.pauseTimer -= dt;
        s.angVel *= 0.72;
      } else {
        s.angVel += (targetSpeed - s.angVel) * Math.min(1, dt * 6.5);
      }
      s.angle += s.angVel * dt;

      // Update red-mist snow-wipe progress
      const targetWipe = s.reversed ? 1.0 : 0.0;
      s.wipeProgress += (targetWipe - s.wipeProgress) * Math.min(1, dt * 2.8);
      const nextWaveInt = Math.round(s.wipeProgress * 100);
      if (nextWaveInt !== s.lastWaveInt) {
        s.lastWaveInt = nextWaveInt;
        setWipeWave(nextWaveInt);
      }

      // Persistence trail alpha: faster rotation leaves stronger ink ring illusion ("连成一条黑圈的错觉")
      const absSpeed = Math.abs(s.angVel);
      const clearAlpha = absSpeed > 5.0 ? 0.22 : 0.48;

      ctx.fillStyle = `rgba(11, 9, 14, ${clearAlpha})`;
      ctx.fillRect(0, 0, W, H);

      // Ambient split background: Left/Outer dark red mist vs Right/Cleared warm golden clearing when reversed
      const splitX = W * (1.0 - s.wipeProgress);
      if (s.wipeProgress < 0.99) {
        const mistGrad = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.45);
        mistGrad.addColorStop(0, 'rgba(140, 22, 28, 0.0)');
        mistGrad.addColorStop(1, 'rgba(155, 24, 30, 0.22)');
        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, splitX, H);
        ctx.clip();
        ctx.fillStyle = mistGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }
      if (s.wipeProgress > 0.01) {
        const clearGrad = ctx.createRadialGradient(cx, cy, R * 0.8, cx, cy, R * 1.45);
        clearGrad.addColorStop(0, 'rgba(230, 180, 80, 0.0)');
        clearGrad.addColorStop(1, 'rgba(212, 168, 83, 0.16)');
        ctx.save();
        ctx.beginPath();
        ctx.rect(splitX, 0, W - splitX, H);
        ctx.clip();
        ctx.fillStyle = clearGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.restore();
      }

      // Outer protective boundary circle (伞沿庇护结界)
      ctx.beginPath();
      ctx.arc(cx, cy, R * 1.06, 0, Math.PI * 2);
      ctx.strokeStyle = s.reversed ? 'rgba(240, 201, 120, 0.45)' : 'rgba(201, 59, 54, 0.35)';
      ctx.lineWidth = 1.2;
      ctx.setLineDash([5, 5]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Draw Crimson Oil-Paper Umbrella 16-gon Canopy
      const ribs = 16;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(s.angle);

      const canopyGrad = ctx.createRadialGradient(0, 0, R * 0.05, 0, 0, R);
      canopyGrad.addColorStop(0, '#b5262b');
      canopyGrad.addColorStop(0.68, '#8a171c');
      canopyGrad.addColorStop(1, '#580d11');

      ctx.beginPath();
      for (let i = 0; i < ribs; i++) {
        const a = (i / ribs) * Math.PI * 2;
        const px = Math.cos(a) * R;
        const py = Math.sin(a) * R;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = canopyGrad;
      ctx.fill();
      ctx.strokeStyle = 'rgba(240, 201, 120, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Draw 16 Bamboo Ribs
      ctx.strokeStyle = 'rgba(24, 12, 12, 0.55)';
      ctx.lineWidth = 1.1;
      for (let i = 0; i < ribs; i++) {
        const a = (i / ribs) * Math.PI * 2;
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(Math.cos(a) * R, Math.sin(a) * R);
        ctx.stroke();
      }

      // Draw Eight Trigrams (八卦墨纹) on the umbrella surface!
      // When angVel is high, motion-blur arc smear connects them into a continuous black ring!
      const blurArc = Math.min(0.42, absSpeed * 0.032);
      for (let i = 0; i < 8; i++) {
        const baseA = (i / 8) * Math.PI * 2;
        const trigram = BAGUA_LIST[i];

        for (let yIdx = 0; yIdx < 3; yIdx++) {
          const rLine = R * (0.48 + yIdx * 0.085);
          const isYang = trigram.yao[yIdx] === 1;
          const halfSpan = 0.21 + blurArc;

          ctx.strokeStyle = 'rgba(14, 11, 13, 0.92)';
          ctx.lineWidth = R * 0.045;
          ctx.lineCap = 'butt';

          if (isYang) {
            ctx.beginPath();
            ctx.arc(0, 0, rLine, baseA - halfSpan, baseA + halfSpan);
            ctx.stroke();
          } else {
            const gap = Math.max(0.01, 0.048 - blurArc * 0.09);
            ctx.beginPath();
            ctx.arc(0, 0, rLine, baseA - halfSpan, baseA - gap);
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(0, 0, rLine, baseA + gap, baseA + halfSpan);
            ctx.stroke();
          }
        }
      }

      // Central bronze-gold umbrella finial (伞顶铜鎏金轴：对应泰山阵眼)
      ctx.beginPath();
      ctx.arc(0, 0, R * 0.13, 0, Math.PI * 2);
      ctx.fillStyle = '#1b1210';
      ctx.fill();
      ctx.strokeStyle = '#e6b450';
      ctx.lineWidth = 2.2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, R * 0.045, 0, Math.PI * 2);
      ctx.fillStyle = '#f5d27a';
      ctx.fill();

      ctx.restore();
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="rounded-2xl card-lacquer p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-xs font-mono-tech uppercase tracking-wider text-[#e6b450]">
            法器与阵枢同构 · 八卦红伞推演仪
          </span>
          <span className="text-[11px] px-2 py-0.5 rounded seal-stamp">
            序章原景复现
          </span>
        </div>
        <h3 className="font-serif-cn text-lg font-bold text-[#f7e7c4] mb-1">
          “似慢实快连黑圈 · 逆转拭雪隐人间”
        </h3>
        <p className="text-xs text-[#b8ab96] leading-relaxed mb-3">
          拉高转速可直观验证序章描写：<span className="text-[#e8d5b5]">“伞面上八卦的变化似慢实快，若是离得较远，会有种它们连成一条黑圈的错觉”</span>；点击逆转则模拟晏辰立于泰山阵眼切换生克流向。
        </p>
      </div>

      <div className="relative flex items-center justify-center my-1 rounded-xl overflow-hidden border border-[#d4a853]/15 bg-[#0b090e]">
        <canvas
          ref={canvasRef}
          width={340}
          height={250}
          className="w-full max-w-[340px] h-[230px] object-contain"
        />
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[11px] font-mono-tech text-[#cbbd9f]/85 pointer-events-none">
          <span>{reversed ? '逆转·相克拭雾态' : '顺转·相生庇护态'}</span>
          <span>拭雾净界度: {wipeWave}%</span>
        </div>
      </div>

      <div className="mt-3 space-y-3">
        <div>
          <div className="flex items-center justify-between text-xs text-[#cfc2ad] mb-1">
            <span>伞面周天转速（验证“黑圈错觉”）</span>
            <span className="font-mono-tech text-[#e6b450]">
              {speedLevel > 72 ? '疾转成黑圈' : speedLevel > 35 ? '似慢实快' : '悠悠缓转'}
            </span>
          </div>
          <input
            type="range"
            min={10}
            max={100}
            value={speedLevel}
            onChange={(e) => setSpeedLevel(Number(e.target.value))}
            className="w-full accent-[#c93b36] cursor-pointer"
          />
        </div>

        <button
          type="button"
          onClick={onToggleReverse}
          className="w-full py-2.5 px-4 rounded-xl font-serif-cn text-sm font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer border bg-gradient-to-r from-[#6d171a] via-[#8c1f24] to-[#6d171a] border-[#e6b450]/50 text-[#fff3d6] hover:border-[#f5d589] shadow-[0_6px_20px_rgba(158,31,36,0.35)]"
        >
          {reversed ? <RotateCw className="w-4 h-4" /> : <RotateCcw className="w-4 h-4" />}
          <span>{reversed ? '恢复顺转：开启五行相生化怨循环' : '骤停并反向旋转：激发相克拭去红雾'}</span>
          <Sparkles className="w-3.5 h-3.5 text-[#f0c978]" />
        </button>
      </div>
    </div>
  );
};
