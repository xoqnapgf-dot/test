import React from 'react';
import { X } from 'lucide-react';
import type {
  AspectMode,
  OverlayDensity,
  RenderOptions,
  SubtitleMode,
} from '../engine/mvRenderer';

interface SettingsDrawerProps {
  open: boolean;
  onClose: () => void;
  options: RenderOptions;
  onChangeOptions: (next: RenderOptions) => void;
  playbackRate: number;
  onChangePlaybackRate: (rate: number) => void;
  immersive: boolean;
  onChangeImmersive: (v: boolean) => void;
}

export const SettingsDrawer: React.FC<SettingsDrawerProps> = ({
  open,
  onClose,
  options,
  onChangeOptions,
  playbackRate,
  onChangePlaybackRate,
  immersive,
  onChangeImmersive,
}) => {
  if (!open) return null;

  const set = <K extends keyof RenderOptions>(key: K, val: RenderOptions[K]) => {
    onChangeOptions({ ...options, [key]: val });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        role="dialog"
        aria-label="画面与导演设定"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-sm flex-col border-l border-white/15 bg-[#080b11]/98 text-[#ebe5da] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
          <div>
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.2em] text-[#7ad3f7]">
              CINEMA CONTROLS
            </div>
            <h2 className="mt-0.5 font-serif-zh text-lg font-bold tracking-wide text-[#f5f0e6]">
              画面与放映设定
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭设定"
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-5 custom-scroll">
          {/* Subtitle Mode */}
          <div className="space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/55">
              字幕排版模式
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  ['bilingual', '双语对照'],
                  ['original', '仅原文'],
                  ['clean', '无字纯净'],
                ] as Array<[SubtitleMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => set('subtitleMode', mode)}
                  className={`border py-2 font-serif-zh text-[12px] transition-colors cursor-pointer ${
                    options.subtitleMode === mode
                      ? 'border-[#e6a54b] bg-[#e6a54b]/14 text-[#fff3dd] font-bold'
                      : 'border-white/12 text-white/65 hover:border-white/30'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Aspect Framing */}
          <div className="space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/55">
              银幕遮幅比例
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['16:9', '16:9 呼吸宽银幕'],
                  ['2.39:1', '2.39:1 变形宽画幅'],
                ] as Array<[AspectMode, string]>
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => set('aspectMode', mode)}
                  className={`border py-2 font-serif-zh text-[12px] transition-colors cursor-pointer ${
                    options.aspectMode === mode
                      ? 'border-[#7ad3f7] bg-[#7ad3f7]/14 text-white font-bold'
                      : 'border-white/12 text-white/65 hover:border-white/30'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Procedural Blueprint Density */}
          <div className="space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/55">
              几何公理与粒子层
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  ['full', '完整铜版蓝图'],
                  ['minimal', '极简凝练'],
                ] as Array<[OverlayDensity, string]>
              ).map(([d, label]) => (
                <button
                  key={d}
                  type="button"
                  onClick={() => set('overlayDensity', d)}
                  className={`border py-2 font-serif-zh text-[12px] transition-colors cursor-pointer ${
                    options.overlayDensity === d
                      ? 'border-[#7ad3f7] bg-[#7ad3f7]/14 text-white font-bold'
                      : 'border-white/12 text-white/65 hover:border-white/30'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggles */}
          <div className="space-y-2">
            <label className="flex items-center justify-between border border-white/12 px-3.5 py-2.5 cursor-pointer hover:border-white/25">
              <div>
                <div className="font-serif-zh text-[13px] font-bold text-[#f2ece0]">
                  35mm 铜版胶片颗粒
                </div>
                <div className="font-serif-zh text-[12px] text-white/50">
                  24fps 实时微粒织纹叠印
                </div>
              </div>
              <input
                type="checkbox"
                checked={options.filmGrain}
                onChange={(e) => set('filmGrain', e.target.checked)}
                className="h-4 w-4 accent-[#e6a54b]"
              />
            </label>

            <label className="flex items-center justify-between border border-white/12 px-3.5 py-2.5 cursor-pointer hover:border-white/25">
              <div>
                <div className="font-serif-zh text-[13px] font-bold text-[#f2ece0]">
                  五轨 MIDI 实时地震仪
                </div>
                <div className="font-serif-zh text-[12px] text-white/50">
                  在底部遮幅内显示 4,761 音符驱动电平
                </div>
              </div>
              <input
                type="checkbox"
                checked={options.showMidiHud}
                onChange={(e) => set('showMidiHud', e.target.checked)}
                className="h-4 w-4 accent-[#7ad3f7]"
              />
            </label>
          </div>

          {/* Playback speed */}
          <div className="space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/55">
              预览倍速
            </div>
            <div className="grid grid-cols-4 gap-1.5">
              {[0.75, 1, 1.25, 1.5].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => onChangePlaybackRate(r)}
                  className={`border py-1.5 font-mono-draft text-[12px] transition-colors cursor-pointer ${
                    playbackRate === r
                      ? 'border-white/75 bg-white/12 text-white font-semibold'
                      : 'border-white/12 text-white/60 hover:border-white/30'
                  }`}
                >
                  {r}×
                </button>
              ))}
            </div>
          </div>

          {/* Immersive cinema mode */}
          <div className="space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/55">
              放映界面
            </div>
            <label className="flex items-center justify-between border border-white/12 px-3.5 py-2.5 cursor-pointer hover:border-white/25">
              <div>
                <div className="font-serif-zh text-[13px] font-bold text-[#f2ece0]">
                  沉浸放映 · 隐藏全部控件
                </div>
                <div className="font-serif-zh text-[12px] text-white/50">
                  画面独占银幕 · 按 H 或点击右上角标记返回
                </div>
              </div>
              <input
                type="checkbox"
                checked={immersive}
                onChange={(e) => onChangeImmersive(e.target.checked)}
                className="h-4 w-4 accent-[#e8c47a]"
              />
            </label>
          </div>

          {/* Keyboard shortcuts */}
          <div className="border-t border-white/12 pt-4 space-y-2">
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.15em] text-white/50">
              快捷键
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[12px] text-white/70 font-serif-zh">
              <div className="flex justify-between"><span>播放 / 暂停</span><kbd className="font-mono-draft text-[11px] text-[#e6a54b]">Space</kbd></div>
              <div className="flex justify-between"><span>快退 / 快进</span><kbd className="font-mono-draft text-[11px] text-[#e6a54b]">← / →</kbd></div>
              <div className="flex justify-between"><span>切换字幕</span><kbd className="font-mono-draft text-[11px] text-[#7ad3f7]">C</kbd></div>
              <div className="flex justify-between"><span>全屏放映</span><kbd className="font-mono-draft text-[11px] text-[#7ad3f7]">F</kbd></div>
              <div className="flex justify-between"><span>沉浸放映</span><kbd className="font-mono-draft text-[11px] text-white/80">H</kbd></div>
              <div className="flex justify-between"><span>静音</span><kbd className="font-mono-draft text-[11px] text-white/80">M</kbd></div>
              <div className="flex justify-between"><span>词谱 / 导出</span><kbd className="font-mono-draft text-[11px] text-white/80">L / E</kbd></div>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
