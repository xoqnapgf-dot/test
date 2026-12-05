import { useMemo, useRef } from 'react';
import { Caption, Scene } from '../Stage';
import { useTick } from '../../components/Reveal';
import { clamp, easeOutCubic } from '../../lib/ease';
import { LIBRARY, STATS } from '../../data/site';

const F_SERIF = '"Noto Serif SC", "Songti SC", serif';
const F_SANS = '"Noto Sans SC", "PingFang SC", "Microsoft YaHei", sans-serif';
const F_NUM = 'Oswald, "Noto Sans SC", sans-serif';

const COLS = 16;
const ROWS = 9;
const TOTAL = COLS * ROWS; // 144

export function Scale() {
  const dots = useRef<(HTMLSpanElement | null)[]>([]);
  const titleRef = useRef<HTMLDivElement>(null);
  const nums = useRef<(HTMLSpanElement | null)[]>([]);
  const dirRowRef = useRef<HTMLDivElement>(null);

  // 为 144 个文件分配真实目录颜色与点亮顺序
  const cellColors = useMemo(() => {
    const palette: string[] = [];
    // 00_剧情区 31
    for (let i = 0; i < 31; i++) palette.push('#79aede');
    // 10 位角色 + 真奈
    for (const d of LIBRARY) {
      if (d.name === '00_剧情区') continue;
      const c = d.color || '#c9a227';
      for (let i = 0; i < d.count; i++) palette.push(c);
    }
    while (palette.length < TOTAL) palette.push('#c9a227');
    return palette.slice(0, TOTAL);
  }, []);

  useTick((t) => {
    const L = t - 41;
    const out = clamp((53 - t) / 0.8);

    if (titleRef.current) {
      const p = easeOutCubic(clamp(L / 1.0));
      titleRef.current.style.opacity = String(p * out);
      titleRef.current.style.transform = `translate3d(0, ${(1 - p) * 18}px, 0)`;
    }

    const fill = clamp((L - 0.35) / 5.4);
    for (let i = 0; i < TOTAL; i++) {
      const el = dots.current[i];
      if (!el) continue;
      const p = clamp((fill * (TOTAL + 18) - i) / 12);
      const e = easeOutCubic(p);
      const col = cellColors[i];
      el.style.opacity = String((0.14 + e * 0.86) * out);
      el.style.transform = `scale(${(0.55 + e * 0.45).toFixed(3)})`;
      el.style.background = e > 0.05 ? col : 'rgba(255,255,255,0.12)';
      el.style.boxShadow = e > 0.2 ? `0 0 ${10 * e}px ${col}88` : 'none';
    }

    const targets = [
      STATS.files,
      STATS.dirs,
      Number(STATS.mb),
      STATS.gameChapters + STATS.englishChapters,
    ];
    const starts = [0.5, 2.0, 3.3, 4.5];
    for (let i = 0; i < 4; i++) {
      const el = nums.current[i];
      if (!el) continue;
      const p = easeOutCubic(clamp((L - starts[i]) / 1.6));
      const v = targets[i] * p;
      el.textContent = i === 2 ? v.toFixed(1) : String(Math.round(v));
      el.style.opacity = String(clamp((L - starts[i]) / 0.4) * out);
    }

    if (dirRowRef.current) {
      const p = easeOutCubic(clamp((L - 3.8) / 1.2));
      dirRowRef.current.style.opacity = String(p * out);
      dirRowRef.current.style.transform = `translate3d(0, ${(1 - p) * 14}px, 0)`;
    }
  }, [cellColors]);

  return (
    <Scene start={41} end={53}>
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-[clamp(10px,2vh,22px)] px-4">
        <div ref={titleRef} className="text-center" style={{ opacity: 0 }}>
          <div
            className="text-[clamp(10px,1vw,12px)] uppercase tracking-[0.34em] text-[#79aede]"
            style={{ fontFamily: F_NUM }}
          >
            ARCHIVE TELEMETRY · MANIFEST.JSON
          </div>
          <div
            className="mt-1 text-[clamp(20px,3.3vw,42px)] text-white"
            style={{ fontFamily: F_SERIF, letterSpacing: '0.16em' }}
          >
            144 个文件的结构重量
          </div>
        </div>

        {/* 16×9 = 144 档案矩阵 */}
        <div
          className="grid w-[min(680px,90vw)] gap-[clamp(4px,0.55vw,7px)] rounded-xl border border-white/12 bg-black/45 p-3 backdrop-blur-md sm:p-4"
          style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0,1fr))` }}
        >
          {Array.from({ length: TOTAL }, (_, i) => (
            <span
              key={i}
              ref={(el) => {
                dots.current[i] = el;
              }}
              className="block aspect-square w-full rounded-[3px] bg-white/10"
              style={{ opacity: 0.14, transform: 'scale(0.55)' }}
            />
          ))}
        </div>

        {/* 目录染色图例 */}
        <div
          ref={dirRowRef}
          className="flex max-w-[820px] flex-wrap items-center justify-center gap-1.5 text-[clamp(9.5px,0.95vw,12px)]"
          style={{ fontFamily: F_SANS, opacity: 0 }}
        >
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-black/50 px-2.5 py-0.5 text-white/80">
            <i className="h-2 w-2 rounded-full bg-[#79aede]" />
            00_剧情区 (31)
          </span>
          {LIBRARY.slice(1, 11).map((d) => (
            <span
              key={d.name}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-0.5 text-white/75"
            >
              <i className="h-2 w-2 rounded-full" style={{ background: d.color }} />
              {d.name.slice(3)} ({d.count})
            </span>
          ))}
        </div>

        {/* 四个核心统计读数 */}
        <div className="mt-1 grid grid-cols-2 gap-x-[clamp(20px,4.5vw,60px)] gap-y-2 sm:grid-cols-4">
          {[
            { l: '个核验文件' },
            { l: '个专题目录' },
            { l: 'MB 纯文本' },
            { l: '章英/中手游剧情' },
          ].map((s, i) => (
            <div key={i} className="flex items-baseline justify-center gap-2">
              <span
                ref={(el) => {
                  nums.current[i] = el;
                }}
                className="text-[clamp(24px,3.8vw,48px)] leading-none text-white"
                style={{ fontFamily: F_NUM, opacity: 0 }}
              >
                0
              </span>
              <span
                className="text-[clamp(10.5px,1.2vw,14.5px)] tracking-[0.1em] text-white/65"
                style={{ fontFamily: F_SANS }}
              >
                {s.l}
              </span>
            </div>
          ))}
        </div>
      </div>

      <Caption start={42} end={52}>
        纯静态站点 · 没有构建步骤 · 没有外部依赖 · 下载后双击 index.html 即可离线阅读
      </Caption>
    </Scene>
  );
}
