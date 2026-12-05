import { CurrencyCode } from '../types/project';

/**
 * 2026Q4–2027Q1 跨国媒介清算基准汇率（锁汇远期中间价）
 * 1 USD = 7.25 CNY = 150.0 JPY
 */
export const FX_RATES: Record<CurrencyCode, number> = {
  USD: 1,
  CNY: 7.25,
  JPY: 150.0,
};

export const CURRENCY_META: Record<
  CurrencyCode,
  { symbol: string; label: string; unitLarge: string }
> = {
  USD: { symbol: '$', label: 'USD 美元', unitLarge: '亿美元' },
  CNY: { symbol: '¥', label: 'CNY 人民币', unitLarge: '亿人民币' },
  JPY: { symbol: '¥', label: 'JPY 日元', unitLarge: '亿日元' },
};

/**
 * 将以「百万美元 (Million USD)」为单位的精算值格式化为目标币种可读字符串
 */
export function formatMillionUSD(
  millionUSD: number,
  currency: CurrencyCode,
  options?: { compact?: boolean; showCode?: boolean }
): string {
  const compact = options?.compact ?? false;
  const showCode = options?.showCode ?? false;

  if (currency === 'USD') {
    if (millionUSD >= 1000) {
      const billions = millionUSD / 1000;
      const numStr = billions.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      return compact
        ? `$${numStr}B`
        : `$${numStr}B（${(millionUSD / 100).toFixed(2)}亿美元）`;
    }
    const mStr = millionUSD.toLocaleString('en-US', {
      minimumFractionDigits: millionUSD < 10 ? 2 : 1,
      maximumFractionDigits: millionUSD < 10 ? 2 : 1,
    });
    return showCode ? `$${mStr}M USD` : `$${mStr}M`;
  }

  if (currency === 'CNY') {
    // 1 Million USD = 7.25 Million CNY = 0.0725 亿人民币
    const yiCNY = (millionUSD * FX_RATES.CNY) / 100;
    if (yiCNY >= 1) {
      const str = yiCNY.toLocaleString('zh-CN', {
        minimumFractionDigits: yiCNY >= 100 ? 1 : 2,
        maximumFractionDigits: yiCNY >= 100 ? 1 : 2,
      });
      return compact ? `¥${str}亿` : `¥${str}亿人民币`;
    }
    const wanCNY = millionUSD * FX_RATES.CNY * 100;
    return `¥${Math.round(wanCNY).toLocaleString('zh-CN')}万`;
  }

  // JPY: 1 Million USD = 150 Million JPY = 1.5 亿日元; 10,000 亿日元 = 1 兆日元
  const okuJPY = millionUSD * (FX_RATES.JPY / 100);
  if (okuJPY >= 10000) {
    const cho = okuJPY / 10000;
    return compact
      ? `¥${cho.toFixed(2)}兆円`
      : `¥${cho.toFixed(3)}兆日元（${Math.round(okuJPY).toLocaleString('en-US')}億円）`;
  }
  return compact
    ? `¥${Math.round(okuJPY).toLocaleString('en-US')}億円`
    : `¥${Math.round(okuJPY).toLocaleString('en-US')}亿日元`;
}

/**
 * 纯 Web Audio API 合成若叶睦 7弦电吉他（Schecter 7-String: B1-E2-A2-D3-G3-B3-E4）清亮泛音
 * 零外部音频文件依赖，双击 file:// 100% 离线可用
 */
let sharedAudioCtx: AudioContext | null = null;

export function pluckSevenString(freqHz: number, isNocturne: boolean, enabled: boolean): void {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;
    const masterGain = sharedAudioCtx.createGain();
    masterGain.gain.setValueAtTime(0.0001, now);
    masterGain.gain.exponentialRampToValueAtTime(0.11, now + 0.012);
    masterGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.45);

    const filter = sharedAudioCtx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isNocturne ? 1850 : 2600, now);
    filter.frequency.exponentialRampToValueAtTime(380, now + 1.3);

    // 基频 + 二次/三次泛音模拟清澈拾音器与箱体共鸣
    const harmonics = isNocturne ? [1, 2, 3, 4.01] : [1, 2, 3];
    const weights = isNocturne ? [0.65, 0.28, 0.14, 0.06] : [0.7, 0.24, 0.09];

    harmonics.forEach((h, idx) => {
      if (!sharedAudioCtx) return;
      const osc = sharedAudioCtx.createOscillator();
      const hGain = sharedAudioCtx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freqHz * h, now);
      hGain.gain.setValueAtTime(weights[idx], now);
      osc.connect(hGain);
      hGain.connect(filter);
      osc.start(now);
      osc.stop(now + 1.5);
    });

    filter.connect(masterGain);
    masterGain.connect(sharedAudioCtx.destination);
  } catch {
    // 浏览器自动播放受限时静默降级，绝不报错
  }
}
