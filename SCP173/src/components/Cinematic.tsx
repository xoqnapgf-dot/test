import { useEffect, useRef } from "react";
import { Corridor } from "./Corridor";
import { Sculpture } from "./Sculpture";
import { DustField } from "./Overlays";
import { useScrollProgress, clamp, range } from "../hooks/useScroll";
import { sfxScrape, sfxSnap, sfxHeart, sfxAlarm } from "../lib/audio";

/** 关键帧插值：接近度 a（0 = 走廊尽头，1.2 = 贴脸） */
const KEYS: [number, number][] = [
  [0.0, 0.0],
  [0.13, 0.03],
  [0.25, 0.07],
  [0.285, 0.30],
  [0.4, 0.33],
  [0.435, 0.58],
  [0.56, 0.61],
  [0.6, 0.86],
  [0.73, 0.9],
  [0.765, 1.18],
  [1.0, 1.24],
];
/** 瞬移瞬间（黑暗峰值） */
const JUMPS = [0.285, 0.435, 0.6, 0.765];

function approach(p: number) {
  for (let i = 0; i < KEYS.length - 1; i++) {
    const [p0, a0] = KEYS[i];
    const [p1, a1] = KEYS[i + 1];
    if (p <= p1) {
      const t = clamp((p - p0) / (p1 - p0));
      return a0 + (a1 - a0) * t;
    }
  }
  return KEYS[KEYS.length - 1][1];
}

const SUBS: { from: number; to: number; tc: string; text: string; note?: string }[] = [
  {
    from: 0.01,
    to: 0.14,
    tc: "16:12:39",
    text: "1993 年 6 月，Site-19，收容单元 231 的例行清理作业。",
    note: "档案影像 · 已数字化修复",
  },
  {
    from: 0.15,
    to: 0.26,
    tc: "16:12:41",
    text: "现场三名 D 级人员。程序要求：任何时刻至少两人保持直接视线。",
  },
  {
    from: 0.27,
    to: 0.4,
    tc: "16:12:44",
    text: "主照明回路短路。黑暗持续了 0.4 秒。",
    note: "它不需要更多。",
  },
  {
    from: 0.43,
    to: 0.55,
    tc: "16:12:46",
    text: "D-9341 报告称听见「石头在地面上拖行的声音」。此时它已在六米之内。",
  },
  {
    from: 0.58,
    to: 0.72,
    tc: "16:12:51",
    text: "第二次断电。两名人员同时转身。没有人再看着它。",
  },
  {
    from: 0.76,
    to: 0.86,
    tc: "16:12:53",
    text: "录音最后一句可辨识的话：「别——」",
    note: "颅底颈椎断裂。死亡为瞬时。",
  },
  {
    from: 0.88,
    to: 1.0,
    tc: "16:13:02",
    text: "机动特遣队 ε-11 于 18 秒后重新建立视线。收容恢复。",
    note: "损失：D 级人员 3 名。项目未受损。",
  },
];

export default function Cinematic() {
  const { ref, p } = useScrollProgress<HTMLDivElement>();
  const shakeRef = useRef<HTMLDivElement | null>(null);
  const last = useRef(0);
  const beatRef = useRef(0);
  const inited = useRef(false);

  /** 重启抖动动画，而不重挂载场景 */
  const shake = () => {
    const el = shakeRef.current;
    if (!el) return;
    el.style.animation = "none";
    void el.offsetWidth;
    el.style.animation = "shake 420ms cubic-bezier(.36,.07,.19,.97) both";
  };

  // 事件触发（瞬移声 / 断颈声 / 警报）
  useEffect(() => {
    const prev = last.current;
    last.current = p;
    beatRef.current = p;
    if (!inited.current) {
      inited.current = true;
      return; // 首帧（可能是刷新后的中途位置）不触发音效
    }
    JUMPS.forEach((j) => {
      if ((prev < j && p >= j) || (prev > j && p <= j)) {
        sfxScrape(0.6 + j);
        shake();
      }
    });
    if (prev < 0.79 && p >= 0.79) {
      sfxSnap();
      shake();
    }
    if (prev < 0.9 && p >= 0.9) sfxAlarm();
  }, [p]);

  // 心跳：自调度循环，节奏随接近度加快
  useEffect(() => {
    let id = 0;
    const tick = () => {
      const pp = beatRef.current;
      const aa = approach(pp);
      if (pp > 0.1 && pp < 0.9) sfxHeart(0.35 + aa * 0.65);
      const bpm = 56 + aa * 78;
      id = window.setTimeout(tick, (60 / bpm) * 1000);
    };
    id = window.setTimeout(tick, 900);
    return () => clearTimeout(id);
  }, []);

  const a = approach(p);

  // 黑暗脉冲
  let dark = 0;
  JUMPS.forEach((j) => {
    dark = Math.max(dark, Math.exp(-Math.pow((p - j) / 0.016, 2)));
  });
  const endBlack = range(p, 0.8, 0.875) - range(p, 0.9, 0.955);

  // 变换（使用 GPU transform，避免每帧重排 + 滤镜重栅格化）
  // 以 140vh 为基准栅格化，再缩小 —— 避免放大造成的模糊
  const scale = (11 * Math.exp(a * 2.45)) / 140;
  const rise = 34 - a * 40; // vh
  const drift = Math.sin(a * 5.2) * (4 + a * 8);
  const lit = clamp(0.25 + a * 0.85);
  const blurScreen = clamp((1 - a * 3.2) * 1.6, 0, 1.6);
  // 滤镜在 transform 之前生效，因此需按缩放反算模糊半径
  const blur = Math.min(12, Math.round(blurScreen / Math.max(0.05, scale)));
  const q = (v: number, s = 0.05) => Math.round(v / s) * s;

  const sub = SUBS.find((s) => p >= s.from && p <= s.to);
  const subOpacity = sub ? Math.min(range(p, sub.from, sub.from + 0.02), 1 - range(p, sub.to - 0.02, sub.to)) : 0;

  const tc = sub?.tc ?? "16:13:0█";
  const redFlash = Math.max(0, Math.exp(-Math.pow((p - 0.785) / 0.012, 2)));

  return (
    <section ref={ref} id="incident" className="relative h-[620vh] bg-black">
      <div className="sticky top-0 h-screen overflow-hidden bg-black">
        <div ref={shakeRef} className="absolute inset-0">
          {/* 走廊 */}
          <div
            className="absolute inset-0"
            style={{
              transform: `scale(${(1 + a * 0.35).toFixed(3)})`,
              transformOrigin: "50% 52%",
              willChange: "transform",
            }}
          >
            <Corridor lights={Math.round((1 - dark * 0.92) * 20) / 20} />
            <DustField count={26} />
          </div>

          {/* SCP-173 */}
          <div
            className="absolute bottom-0 left-1/2 h-[140vh] w-[87.5vh]"
            style={{
              transformOrigin: "50% 100%",
              transform: `translate(calc(-50% + ${drift.toFixed(1)}px), ${(-rise).toFixed(2)}vh) scale(${scale.toFixed(3)})`,
              filter: `brightness(${lit.toFixed(2)}) contrast(${(1 + a * 0.25).toFixed(2)}) blur(${blur.toFixed(2)}px) drop-shadow(0 22px 44px rgba(0,0,0,0.92))`,
              willChange: "transform",
            }}
          >
            <Sculpture uid="cine" className="h-full w-full" blood={q(0.35 + a * 0.5)} menace={q(clamp(a * 0.95), 0.1)} />
          </div>

          {/* 应急照明 */}
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background: "radial-gradient(ellipse at 50% 42%, rgba(255,190,120,0.10), transparent 60%)",
              mixBlendMode: "screen",
              opacity: 1 - dark,
            }}
          />
        </div>

        {/* 黑暗脉冲 */}
        <div className="pointer-events-none absolute inset-0 bg-black" style={{ opacity: Math.max(dark * 0.97, endBlack) }} />
        {/* 血红闪光 */}
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: "radial-gradient(circle at 50% 50%, #d63a22, #4a0d06)", opacity: redFlash * 0.75, mixBlendMode: "screen" }}
        />

        {/* 血溅（终末） */}
        <svg className="pointer-events-none absolute inset-0 h-full w-full" viewBox="0 0 1000 600" preserveAspectRatio="none" style={{ opacity: range(p, 0.78, 0.83) * 0.85 }}>
          <defs>
            <filter id="splat">
              <feTurbulence type="fractalNoise" baseFrequency="0.05" numOctaves="4" seed="17" result="t" />
              <feDisplacementMap in="SourceGraphic" in2="t" scale="60" />
            </filter>
          </defs>
          <g filter="url(#splat)" fill="#6d1109" opacity="0.8">
            <circle cx="500" cy="300" r="120" />
            <circle cx="360" cy="240" r="60" />
            <circle cx="660" cy="350" r="70" />
            <circle cx="470" cy="430" r="45" />
            <circle cx="740" cy="210" r="30" />
            <circle cx="250" cy="380" r="34" />
          </g>
        </svg>

        {/* 录像 HUD */}
        <div className="pointer-events-none absolute inset-0 z-30 p-5 font-mono text-[10px] uppercase tracking-[0.28em] text-ash-300 sm:p-8">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-2 text-blood-bright">
              <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-blood-bright" />
              incident 173-b · 影像重建
            </div>
            <div className="tabular-nums text-ash-100">{tc}</div>
          </div>
        </div>

        {/* 字幕 */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-40 px-6 pb-16 sm:pb-20">
          <div
            className="mx-auto max-w-3xl text-center transition-opacity duration-200"
            style={{ opacity: subOpacity }}
          >
            {sub?.note && (
              <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.4em] text-blood-bright glow-blood">
                {sub.note}
              </div>
            )}
            <p className="font-sans text-lg font-medium leading-relaxed text-ash-50 text-shadow-hard sm:text-2xl">
              {sub?.text}
            </p>
          </div>
        </div>

        {/* 距离读数 */}
        <div className="pointer-events-none absolute bottom-5 left-5 z-40 font-mono text-[10px] uppercase tracking-[0.3em] text-ash-400 sm:bottom-8 sm:left-8">
          <div>距离 {(Math.max(0.2, 12 - a * 11.6)).toFixed(1)} m</div>
          <div className="mt-2 h-[3px] w-28 bg-ash-800">
            <div className="h-full bg-blood-bright" style={{ width: `${clamp(a / 1.24) * 100}%` }} />
          </div>
        </div>

        {/* 终幕文字 */}
        <div
          className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center"
          style={{ opacity: range(p, 0.955, 1) }}
        >
          <div className="text-center">
            <div className="font-stamp text-3xl tracking-[0.35em] text-blood-bright glow-blood sm:text-5xl">
              收 容 恢 复
            </div>
            <div className="mt-4 font-mono text-[10px] uppercase tracking-[0.5em] text-ash-400">
              containment re-established
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
