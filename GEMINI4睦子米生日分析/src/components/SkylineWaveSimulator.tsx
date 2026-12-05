import React, { useEffect, useRef, useState } from 'react';
import { Radio, ShieldAlert, CheckCircle2, Ban, Clock } from 'lucide-react';
import { CurrencyCode, PersonaMode } from '../types/project';
import { LANDMARK_LEGAL_CASES } from '../data/auditData';
import { formatMillionUSD } from '../utils/format';

interface SkylineWaveSimulatorProps {
  currency: CurrencyCode;
  persona: PersonaMode;
  motionReduced: boolean;
}

type BroadcastStateKey =
  | 'WAVE_SYNC'
  | 'PUBLIC_WELFARE'
  | 'HIGHWAY_STATIC'
  | 'CURFEW_NIGHT';

const BROADCAST_MODES: Record<
  BroadcastStateKey,
  {
    label: string;
    nitSpec: string;
    syncSpec: string;
    legalNote: string;
    sceneExample: string;
  }
> = {
  WAVE_SYNC: {
    label: '01 · 跨楼波浪起伏全速联动',
    nitSpec: '4,800',
    syncSpec: 'IEEE 1588 PTP 帧同步误差 < 1.1 ms',
    legalNote: '适用法定豁免不夜城商圈：跨大厦外立面连续传递七弦金色声波与若叶藤蔓裸眼3D。',
    sceneExample: '纽约时代广场 78 屏 / 东京涩谷 14 面（日间至24:00）',
  },
  PUBLIC_WELFARE: {
    label: '02 · 市政心理公益柔光联名态',
    nitSpec: '1,650',
    syncSpec: 'GPS 授时慢速呼吸联动（0.25 Hz）',
    legalNote: '规避景观照明严禁纯个人商业霸屏红线：联名青年心理关怀艺术周，零商业字样纯美学展演。',
    sceneExample: '上海外滩震旦+浦江两岸 / 广州塔珠江24栋（18:00–23:00）',
  },
  HIGHWAY_STATIC: {
    label: '03 · 干线道路防追尾8秒静态态',
    nitSpec: '600',
    syncSpec: '硬切零过渡 · 8.0s 定格防眩光',
    legalNote: '严格遵守欧美 DOT《公路美化法》及国内交管条例：严禁高速及路口50m内播放动态视频或红绿诱导色。',
    sceneExample: '全球城际高速龙门架及城市主干道交叉口 45 万块屏',
  },
  CURFEW_NIGHT: {
    label: '04 · 午夜光污染宵禁静音休眠态',
    nitSpec: '65',
    syncSpec: '00:00 自动降亮熄屏 · 零分贝静音',
    legalNote: '遵守《东京都屋外广告物条例》及住宅区夜间光环境国标：午夜准时谢幕休眠，杜绝扰民投诉。',
    sceneExample: '居民区 200m 内商超外墙屏 / 东京 00:00–07:00 时段',
  },
};

const TOWER_HEIGHTS = [0.76, 0.88, 0.68, 0.94, 0.81, 0.72, 0.96, 0.85, 0.66, 0.90, 0.78, 0.83, 0.70, 0.62];

export const SkylineWaveSimulator: React.FC<SkylineWaveSimulatorProps> = ({
  currency,
  motionReduced,
}) => {
  const [mode, setMode] = useState<BroadcastStateKey>('WAVE_SYNC');
  const [tierFilter, setTierFilter] = useState<string>('ALL');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId = 0;
    let startTs = performance.now();

    const renderFrame = (now: number) => {
      const elapsed = motionReduced ? 2.4 : (now - startTs) / 1000;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(200, Math.floor(rect.height));

      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.save();
      ctx.scale(dpr, dpr);

      // 夜空背景渐变
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h * 0.74);
      if (mode === 'CURFEW_NIGHT') {
        skyGrad.addColorStop(0, '#050807');
        skyGrad.addColorStop(1, '#0c1310');
      } else {
        skyGrad.addColorStop(0, '#081210');
        skyGrad.addColorStop(1, '#132620');
      }
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const horizonY = h * 0.73;
      const padX = w * 0.04;
      const usableW = w - padX * 2;
      const count = TOWER_HEIGHTS.length;
      const slotW = usableW / count;
      const towerW = Math.max(12, slotW * 0.74);

      // 绘制14栋毗邻摩天楼与跨屏连续波浪
      for (let i = 0; i < count; i++) {
        const th = TOWER_HEIGHTS[i] * (horizonY * 0.82);
        const tx = padX + i * slotW + (slotW - towerW) / 2;
        const ty = horizonY - th;

        // 楼体基底
        ctx.fillStyle = '#0d1714';
        ctx.strokeStyle = 'rgba(197, 164, 109, 0.28)';
        ctx.lineWidth = 1;
        ctx.fillRect(tx, ty, towerW, th);
        ctx.strokeRect(tx, ty, towerW, th);

        // 根据合规状态绘制LED幕墙光效
        const phase = i * 0.48;
        if (mode === 'WAVE_SYNC') {
          const waveY =
            horizonY -
            th * 0.48 +
            Math.sin(elapsed * 3.1 - phase) * (th * 0.24);
          const glowGrad = ctx.createLinearGradient(tx, ty, tx, horizonY);
          glowGrad.addColorStop(0, 'rgba(110, 175, 128, 0.25)');
          glowGrad.addColorStop(0.5, 'rgba(132, 198, 148, 0.78)');
          glowGrad.addColorStop(1, 'rgba(216, 183, 120, 0.42)');
          ctx.fillStyle = glowGrad;
          ctx.fillRect(tx + 2, ty + 3, towerW - 4, th - 5);

          // 跨楼金色七弦声波峰谷线
          ctx.fillStyle = '#e7c98a';
          const crestTop = Math.max(ty + 4, Math.min(horizonY - 12, waveY));
          ctx.fillRect(tx + 1, crestTop, towerW - 2, 7);
        } else if (mode === 'PUBLIC_WELFARE') {
          const pulse = 0.42 + 0.22 * Math.sin(elapsed * 1.2 - phase * 0.5);
          ctx.fillStyle = `rgba(122, 168, 134, ${pulse.toFixed(3)})`;
          ctx.fillRect(tx + 2, ty + 4, towerW - 4, th - 6);
          ctx.fillStyle = `rgba(212, 180, 117, ${(pulse * 0.75).toFixed(3)})`;
          ctx.fillRect(tx + 4, ty + th * 0.35, towerW - 8, th * 0.3);
        } else if (mode === 'HIGHWAY_STATIC') {
          // 8秒无过渡静态切换防眩光画框
          const frameIdx = Math.floor(elapsed / 8) % 2;
          ctx.fillStyle =
            frameIdx === 0
              ? 'rgba(102, 138, 112, 0.46)'
              : 'rgba(148, 134, 98, 0.42)';
          ctx.fillRect(tx + 3, ty + 6, towerW - 6, th - 10);
          // 静态肖像几何框线
          ctx.strokeStyle = 'rgba(220, 214, 195, 0.45)';
          ctx.strokeRect(tx + 5, ty + th * 0.2, towerW - 10, th * 0.45);
        } else {
          // 午夜宵禁休眠微光点
          ctx.fillStyle = 'rgba(120, 155, 130, 0.08)';
          ctx.fillRect(tx + 3, ty + 6, towerW - 6, th - 10);
          ctx.fillStyle = 'rgba(216, 183, 120, 0.45)';
          ctx.fillRect(tx + towerW * 0.4, ty + 4, 3, 3);
        }

        // 横向楼层窗格细线
        ctx.fillStyle = 'rgba(8, 14, 11, 0.38)';
        for (let fy = ty + 8; fy < horizonY; fy += 7) {
          ctx.fillRect(tx, fy, towerW, 1.4);
        }

        // 水面倒影
        const reflH = (h - horizonY) * 0.82;
        const reflAlpha =
          mode === 'CURFEW_NIGHT'
            ? 0.05
            : mode === 'HIGHWAY_STATIC'
            ? 0.2
            : 0.38;
        ctx.fillStyle = `rgba(126, 184, 140, ${reflAlpha})`;
        ctx.fillRect(tx + 2, horizonY + 3, towerW - 4, reflH * TOWER_HEIGHTS[i]);
      }

      // 岸际基准线
      ctx.fillStyle = '#c5a46d';
      ctx.fillRect(0, horizonY, w, 1.5);

      ctx.restore();

      if (!motionReduced && (mode === 'WAVE_SYNC' || mode === 'PUBLIC_WELFARE' || mode === 'HIGHWAY_STATIC')) {
        animId = requestAnimationFrame(renderFrame);
      }
    };

    animId = requestAnimationFrame(renderFrame);
    return () => cancelAnimationFrame(animId);
  }, [mode, motionReduced]);

  const activeInfo = BROADCAST_MODES[mode];
  const filteredLandmarks = LANDMARK_LEGAL_CASES.filter(
    (c) => tierFilter === 'ALL' || c.tier === tierFilter
  );

  return (
    <section
      id="sec-dooh"
      className="scroll-mt-16 border-t py-14 sm:py-20"
      style={{ borderColor: 'var(--border-strong)' }}
    >
      <div className="mb-8">
        <div
          className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
          style={{ color: 'var(--accent-gold)' }}
        >
          第五弦 A2 (110.00 Hz) · GLOBAL DOOH, LANDMARKS & SYNCHRONIZED WAVE
        </div>
        <h2 className="mt-1 text-2xl font-bold sm:text-3xl">
          世界地标霸屏、跨大厦波浪同步与光污染/道路安全四态合规工程
        </h2>
        <p
          className="mt-2 max-w-4xl text-sm leading-relaxed sm:text-base"
          style={{ color: 'var(--ink-secondary)' }}
        >
          全球 530 万块商业数字屏并非同质画布：纽约时代广场受州法强制 24h 全亮，东京涩谷 00:00 强制静音熄屏，上海外滩全岸联动严禁纯私人炫富，高速公路严禁动态视频防追尾。要在现行法律框架内实现「只要亮屏就只能是若叶睦」，必须建立<strong>四态智能分级播控架构</strong>。
        </p>
      </div>

      {/* 左：交互式14栋摩天楼波浪起伏与光控模拟器；右：天际线概念实景图与全球同步倒计时 */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="dossier-panel-framed rounded-lg p-4 sm:p-6 lg:col-span-7">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="flex items-center gap-1.5 text-sm font-bold">
              <Radio className="h-4 w-4" style={{ color: 'var(--accent-emerald)' }} />
              跨楼宇大屏帧同步与法规降级实时仿真台
            </span>
            <span
              className="font-mono-ledger rounded px-2 py-0.5 text-xs font-semibold"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--accent-gold)',
              }}
            >
              峰值亮度：{activeInfo.nitSpec} cd/m<sup>2</sup>
            </span>
          </div>

          {/* 四种真实播控模式切换按钮 */}
          <div className="mb-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
            {(Object.keys(BROADCAST_MODES) as BroadcastStateKey[]).map((key) => {
              const active = mode === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  className="rounded px-3 py-2 text-left text-xs font-bold transition-all cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-emerald)'
                      : 'var(--bg-elevated)',
                    color: active ? '#faf9f4' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {BROADCAST_MODES[key].label}
                </button>
              );
            })}
          </div>

          {/* 实时渲染 Canvas（无 WebGL 依赖，纯 2D 硬件加速，零白屏风险） */}
          <div
            className="overflow-hidden rounded border"
            style={{ borderColor: 'var(--border-strong)' }}
          >
            <canvas
              ref={canvasRef}
              className="block h-56 w-full sm:h-64"
              aria-label="毗邻摩天楼跨屏波浪动画与光控状态仿真画布"
            />
          </div>

          {/* 当前模式工程参数读数 */}
          <div
            className="mt-3 rounded p-3 text-xs leading-relaxed"
            style={{ backgroundColor: 'var(--bg-elevated)' }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 font-bold">
              <span style={{ color: 'var(--accent-emerald)' }}>
                同步协议：{activeInfo.syncSpec}
              </span>
              <span style={{ color: 'var(--ink-muted)' }}>
                典型场景：{activeInfo.sceneExample}
              </span>
            </div>
            <p className="mt-1.5" style={{ color: 'var(--ink-secondary)' }}>
              {activeInfo.legalNote}
            </p>
          </div>
        </div>

        {/* 右侧：海湾天际线波浪视觉样张 + 全球双轨倒计时机制 */}
        <div className=" flex flex-col justify-between gap-4 lg:col-span-5">
          <div className="dossier-panel overflow-hidden rounded-lg">
            <img
              src="./images/global-skyline-sync.jpg"
              alt="滨水摩天楼群同步呈现七弦金色声波与翠绿藤蔓光浪效果示意图"
              className="block h-auto w-full object-cover"
              width={1280}
              height={853}
            />
            <div className="p-4">
              <div
                className="font-mono-ledger text-xs font-bold uppercase"
                style={{ color: 'var(--accent-gold)' }}
              >
                ARCHITECTURAL WAVE DESIGN · ZERO COMMERCIAL TEXT
              </div>
              <p
                className="mt-1 text-xs leading-relaxed"
                style={{ color: 'var(--ink-secondary)' }}
              >
                毗邻楼宇群联动设计图：20 栋滨水玻璃幕墙通过光纤 PTP 主钟锁定帧率，使七弦吉他金色驻波与若叶常春藤在整条海岸线上呈正弦波起伏流动。
              </p>
            </div>
          </div>

          <div className="dossier-panel rounded-lg p-4 sm:p-5">
            <h3 className="flex items-center gap-1.5 text-sm font-bold sm:text-base">
              <Clock className="h-4 w-4" style={{ color: 'var(--accent-gold)' }} />
              如何解决时差？「双轨制全球同步倒计时」方案
            </h3>
            <p
              className="mt-2 text-xs leading-relaxed"
              style={{ color: 'var(--ink-secondary)' }}
            >
              若仅按单一时区倒计时，日本 00:00 时纽约正值上午 10:00、伦敦为下午 15:00。最优工程解是<strong>双轨并行</strong>：
            </p>
            <ul
              className="mt-2 space-y-1.5 text-xs leading-relaxed"
              style={{ color: 'var(--ink-primary)' }}
            >
              <li>
                <strong>第一轨（东京标准时 JST 01.14 00:00 全球脉冲）：</strong>
                角色诞生本土零点前 60 秒，全球所有非宵禁亮屏城市（纽约正午、欧洲午后、中东傍晚、东亚子夜）<strong>同一物理秒同步倒数</strong>，实现人类史上首次全球同秒庆生共振。
              </li>
              <li>
                <strong>第二轨（24 时区属地零点接力波）：</strong>
                从新西兰奥克兰（UTC+13）到檀香山（UTC-10），每当一个时区跨入当地 1 月 14 日 00:00，该时区地标单独上演 5 分钟「子夜八音盒开箱盛典」。
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* 世界地标三级法律边界清单：金钱直通 / 公益破局 / 绝对禁区 */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold sm:text-xl">
              “所有地标都能砸钱上吗？”——全球地标准入三级法域审计清单
            </h3>
            <p
              className="mt-1 text-xs sm:text-sm"
              style={{ color: 'var(--ink-secondary)' }}
            >
              金钱可以让商业长约让路，但无法收买主权礼宾法典与《清洁城市法》。以下为真实世界分级实操结论：
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { k: 'ALL', label: '全部地标样本' },
              { k: 'A_DIRECT', label: 'A级 · 金钱直通独占' },
              { k: 'B_PUBLIC_WELFARE', label: 'B级 · 公益/静态破局' },
              { k: 'C_FORBIDDEN', label: 'C级 · 法典绝对禁区' },
            ].map((btn) => {
              const active = tierFilter === btn.k;
              return (
                <button
                  key={btn.k}
                  type="button"
                  onClick={() => setTierFilter(btn.k)}
                  className="rounded px-2.5 py-1 text-xs font-bold cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--accent-emerald)'
                      : 'var(--bg-elevated)',
                    color: active ? '#faf9f4' : 'var(--ink-secondary)',
                    border: '1px solid var(--border-hairline)',
                  }}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredLandmarks.map((lm) => {
            const tierMeta =
              lm.tier === 'A_DIRECT'
                ? {
                    icon: CheckCircle2,
                    tag: 'A级 · 商业高溢价直通',
                    bg: 'var(--accent-emerald-soft)',
                    fg: 'var(--accent-emerald)',
                  }
                : lm.tier === 'B_PUBLIC_WELFARE'
                ? {
                    icon: ShieldAlert,
                    tag: 'B级 · 公益冠名 / 静态降级破局',
                    bg: 'var(--accent-gold-soft)',
                    fg: 'var(--accent-gold)',
                  }
                : {
                    icon: Ban,
                    tag: 'C级 · 多少钱都不可投（主权禁令）',
                    bg: 'var(--accent-crimson-soft)',
                    fg: 'var(--accent-crimson)',
                  };
            const IconC = tierMeta.icon;

            return (
              <div
                key={lm.name}
                className="rounded-md p-4"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid var(--border-hairline)',
                }}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold"
                    style={{ backgroundColor: tierMeta.bg, color: tierMeta.fg }}
                  >
                    <IconC className="h-3.5 w-3.5" />
                    {tierMeta.tag}
                  </span>
                  <span
                    className="font-mono-ledger text-xs font-bold"
                    style={{
                      color:
                        lm.cost3DayMillionUSD !== null
                          ? 'var(--accent-emerald)'
                          : 'var(--accent-crimson)',
                    }}
                  >
                    {lm.cost3DayMillionUSD !== null
                      ? `72h包断：${formatMillionUSD(lm.cost3DayMillionUSD, currency, { compact: true })}`
                      : '非卖品（行贿属刑事犯罪）'}
                  </span>
                </div>

                <h4 className="mt-2.5 text-base font-bold">
                  {lm.name}{' '}
                  <span
                    className="text-xs font-normal"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    ({lm.cityCountry})
                  </span>
                </h4>

                <div
                  className="mt-2 space-y-1.5 text-xs leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  <div>
                    <strong>可亮屏窗口：</strong>
                    {lm.operatingWindow}
                  </div>
                  <div>
                    <strong>现行法规约束：</strong>
                    {lm.legalRule}
                  </div>
                  <div style={{ color: 'var(--ink-primary)' }}>
                    <strong>实操执行策略：</strong>
                    {lm.workaroundStrategy}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
