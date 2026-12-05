import React from 'react';
import { ShieldCheck, Scale, Lock, Banknote, ArrowUpRight } from 'lucide-react';
import { CurrencyCode, PersonaMode } from '../types/project';
import {
  FOUR_CORE_VERDICTS,
  SAKIKO_VS_MUTSUMI_BENCHMARK,
} from '../data/auditData';
import { formatMillionUSD } from '../utils/format';

interface HeroDossierProps {
  currency: CurrencyCode;
  persona: PersonaMode;
}

export const HeroDossier: React.FC<HeroDossierProps> = ({
  currency,
  persona,
}) => {
  const icons = [ShieldCheck, Banknote, Lock, Scale];

  return (
    <section id="sec-verdict" className="scroll-mt-16 pt-6 pb-14 sm:pt-10 sm:pb-20">
      {/* 绝密家族办公室档案眉头 */}
      <div className="dossier-panel-framed rounded-lg p-5 sm:p-8 lg:p-10">
        <div
          className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b pb-3 text-xs"
          style={{ borderColor: 'var(--border-hairline)' }}
        >
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="font-mono-ledger rounded px-2 py-0.5 font-bold uppercase tracking-widest"
              style={{
                backgroundColor: 'var(--accent-emerald-soft)',
                color: 'var(--accent-emerald)',
              }}
            >
              SINGLE-PATRON FEASIBILITY AUDIT
            </span>
            <span
              className="font-mono-ledger"
              style={{ color: 'var(--ink-muted)' }}
            >
              REF: SFO-MUTSUMI-20270114 · NON-COMMERCIAL ZERO-ROI MANDATE
            </span>
          </div>
          <span
            className="font-mono-ledger font-semibold"
            style={{ color: 'var(--accent-gold)' }}
          >
            第七弦 B1 (61.74 Hz) · 序章与终极裁决
          </span>
        </div>

        {/* 主标题与副标题 */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <p
              className="font-editorial text-sm font-semibold tracking-widest uppercase sm:text-base"
              style={{ color: 'var(--accent-gold)' }}
            >
              Wakaba Mutsumi / Mortis · Global 72-Hour Sovereign Takeover
            </p>
            <h1 className="mt-2 text-2xl font-bold leading-snug tracking-tight sm:text-4xl lg:text-[2.55rem] lg:leading-[1.22]">
              假如为 2027 年若叶睦生贺买断整座地球 72 小时：现实可行性与百亿美元精算尽调
            </h1>
            <p
              className="mt-4 text-sm leading-relaxed sm:text-base"
              style={{ color: 'var(--ink-secondary)' }}
            >
              以 2025–2026 丰川祥子 0214 生贺企划（
              <span className="font-mono-ledger">@togawaskk0214</span> /
              旋律集团等）为现实锚点，推演将其放大至人类商业极限——
              <strong style={{ color: 'var(--ink-primary)' }}>
                单人全额出资、不带任何商业变现或番剧引流目的、连续三天 24 小时买断全球地标与商城大屏、街巷公交快递柜、主流 App 开屏与定制 UI、发放 7,500 万单外卖打车免单及渡濑结月实录免费导航语音包
              </strong>
              ——在真实世界商业刊例、物理产能、各国法典与金融清算框架下的完整答案。
            </p>

            {/* 三个核心指标大字牌 */}
            <div
              className="mt-6 grid grid-cols-1 gap-3 border-t pt-5 sm:grid-cols-3"
              style={{ borderColor: 'var(--border-hairline)' }}
            >
              <div
                className="rounded-md p-3.5"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  全域可达拉满审计总价
                </div>
                <div
                  className="font-mono-ledger mt-1 text-xl font-bold sm:text-2xl"
                  style={{ color: 'var(--accent-emerald)' }}
                >
                  {formatMillionUSD(10320, currency, { compact: true })}
                </div>
                <div
                  className="mt-0.5 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  相当于收购武士道全社 24.5 次
                </div>
              </div>

              <div
                className="rounded-md p-3.5"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  全球可单人调资自然人
                </div>
                <div
                  className="font-mono-ledger mt-1 text-xl font-bold sm:text-2xl"
                  style={{ color: 'var(--accent-gold)' }}
                >
                  28 – 35 人
                </div>
                <div
                  className="mt-0.5 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  需经蓝筹股权质押银团授信
                </div>
              </div>

              <div
                className="rounded-md p-3.5"
                style={{ backgroundColor: 'var(--bg-elevated)' }}
              >
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--ink-muted)' }}
                >
                  72h 物理与媒介独占率
                </div>
                <div
                  className="font-mono-ledger mt-1 text-xl font-bold sm:text-2xl"
                  style={{ color: 'var(--ink-primary)' }}
                >
                  91.4% 覆盖
                </div>
                <div
                  className="mt-0.5 text-xs"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  覆盖约 530 万块屏与 48 亿网民
                </div>
              </div>
            </div>
          </div>

          {/* 右侧主视觉画框：白昼温室若叶睦 ⇄ 子夜剧场 Mortis */}
          <div className="lg:col-span-5">
            <div
              className="overflow-hidden rounded-md border"
              style={{ borderColor: 'var(--border-strong)' }}
            >
              <img
                src="./images/hero-mutsumi-stage.jpg"
                alt="若叶睦白昼温室抚琴与Mortis子夜剧场双生概念主视觉"
                className="block h-auto w-full object-cover"
                width={1600}
                height={1067}
              />
              <div
                className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--bg-elevated)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span>
                  概念母版：白昼温室（07:00–19:00）⇄ 子夜箱庭（19:00–宵禁）
                </span>
                <span className="font-mono-ledger font-semibold" style={{ color: 'var(--accent-gold)' }}>
                  2027.01.14 · CAPRICORN
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 四大核心问题一锤定音裁决矩阵 */}
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
        {FOUR_CORE_VERDICTS.map((item, idx) => {
          const IconComp = icons[idx];
          const badgeStyle =
            item.tone === 'emerald'
              ? {
                  bg: 'var(--accent-emerald-soft)',
                  fg: 'var(--accent-emerald)',
                }
              : item.tone === 'gold'
              ? {
                  bg: 'var(--accent-gold-soft)',
                  fg: 'var(--accent-gold)',
                }
              : {
                  bg: 'var(--accent-crimson-soft)',
                  fg: 'var(--accent-crimson)',
                };

          return (
            <article
              key={item.tag}
              className="dossier-panel rounded-lg p-5 sm:p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className="font-mono-ledger flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider"
                    style={{ color: 'var(--ink-muted)' }}
                  >
                    <IconComp className="h-4 w-4" style={{ color: badgeStyle.fg }} />
                    {item.tag}
                  </span>
                  <span
                    className="font-mono-ledger rounded px-2.5 py-1 text-xs font-bold"
                    style={{
                      backgroundColor: badgeStyle.bg,
                      color: badgeStyle.fg,
                      border: '1px solid var(--border-hairline)',
                    }}
                  >
                    {item.stamp}
                  </span>
                </div>
                <h2 className="mt-3 text-lg font-bold sm:text-xl">
                  {item.question}
                </h2>
                <p
                  className="mt-2.5 text-sm leading-relaxed"
                  style={{ color: 'var(--ink-secondary)' }}
                >
                  {item.answer}
                </p>
              </div>
            </article>
          );
        })}
      </div>

      {/* 基准对照：2026 丰川祥子 0214 生贺 vs 2027 若叶睦 0114 全域企划 */}
      <div className="dossier-panel mt-8 rounded-lg p-5 sm:p-7">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div
              className="font-mono-ledger text-xs font-bold uppercase tracking-widest"
              style={{ color: 'var(--accent-gold)' }}
            >
              BENCHMARK CALIBRATION · SAKIKO 0214 VS. MUTSUMI 0114
            </div>
            <h2 className="mt-1 text-xl font-bold sm:text-2xl">
              现实锚点复盘：从「丰川祥子 0214 粉丝生贺」到「全球注意力总买断」的量级跃迁
            </h2>
          </div>
          <div
            className="font-mono-ledger text-xs"
            style={{ color: 'var(--ink-muted)' }}
          >
            含 2026.02.13 上海南京东路百联单方撤档事件风控启示
          </div>
        </div>

        {/* 桌面端结构化精算对照表（>= md 显示，无横向滚动） */}
        <div className="mt-5 hidden md:block">
          <table className="w-full border-collapse text-left text-sm">
            <thead>
              <tr
                style={{
                  borderBottom: '2px solid var(--border-strong)',
                  backgroundColor: 'var(--bg-elevated)',
                }}
              >
                <th className="py-3 px-3.5 font-bold w-[18%]">评估维度</th>
                <th className="py-3 px-3.5 font-bold w-[33%]">
                  2025–2026 丰川祥子生贺实况基准
                </th>
                <th className="py-3 px-3.5 font-bold w-[33%]">
                  2027 若叶睦 72h 全球霸屏目标案
                </th>
                <th className="py-3 px-3.5 font-bold w-[16%]">量级跃迁本质</th>
              </tr>
            </thead>
            <tbody>
              {SAKIKO_VS_MUTSUMI_BENCHMARK.map((row, idx) => (
                <tr
                  key={row.dimension}
                  style={{
                    borderBottom: '1px solid var(--border-hairline)',
                    backgroundColor:
                      idx % 2 === 1
                        ? persona === 'nocturne'
                          ? 'rgba(255,255,255,0.015)'
                          : 'rgba(0,0,0,0.018)'
                        : 'transparent',
                  }}
                >
                  <td className="py-3 px-3.5 font-bold align-top">
                    {row.dimension}
                  </td>
                  <td
                    className="py-3 px-3.5 align-top"
                    style={{ color: 'var(--ink-secondary)' }}
                  >
                    {row.sakiko2026}
                  </td>
                  <td className="py-3 px-3.5 align-top font-semibold">
                    {row.mutsumi2027}
                  </td>
                  <td className="py-3 px-3.5 align-top">
                    <span
                      className="inline-flex items-center gap-1 rounded px-2 py-0.5 text-xs font-bold"
                      style={{
                        backgroundColor: 'var(--accent-emerald-soft)',
                        color: 'var(--accent-emerald)',
                      }}
                    >
                      <ArrowUpRight className="h-3 w-3 shrink-0" />
                      {row.scaleJump}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* 移动端自适应对比卡片流（< md 显示，杜绝窄屏横向滚动条与小字挤压） */}
        <div className="mt-4 space-y-3 md:hidden">
          {SAKIKO_VS_MUTSUMI_BENCHMARK.map((row) => (
            <div
              key={row.dimension}
              className="rounded-md p-3.5"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                border: '1px solid var(--border-hairline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-sm font-bold">{row.dimension}</span>
                <span
                  className="rounded px-2 py-0.5 text-xs font-bold"
                  style={{
                    backgroundColor: 'var(--accent-emerald-soft)',
                    color: 'var(--accent-emerald)',
                  }}
                >
                  {row.scaleJump}
                </span>
              </div>
              <div
                className="mt-2 border-l-2 pl-2.5 text-xs leading-relaxed"
                style={{
                  borderColor: 'var(--border-strong)',
                  color: 'var(--ink-secondary)',
                }}
              >
                <span className="font-bold">祥子0214基准：</span>
                {row.sakiko2026}
              </div>
              <div
                className="mt-2 border-l-2 pl-2.5 text-xs leading-relaxed font-semibold"
                style={{
                  borderColor: 'var(--accent-emerald)',
                  color: 'var(--ink-primary)',
                }}
              >
                <span className="font-bold" style={{ color: 'var(--accent-emerald)' }}>
                  若叶睦2027全域案：
                </span>
                {row.mutsumi2027}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
