import React from 'react';
import { Disc3, Play, Pause, Volume2, VolumeX, ArrowUpRight } from 'lucide-react';
import { MIXTAPE_TRACKS } from '../data/archive';
import type { BeatPresetId } from '../data/novel';
import { BEAT_PRESETS, audioEngine } from '../utils/audioEngine';
import { VinylDisc } from './VinylDisc';

interface MixtapeSectionProps {
  isPlaying: boolean;
  activePreset: BeatPresetId;
  audioStep: number;
  volume: number;
  vinylEnabled: boolean;
  onPlayPreset: (preset: BeatPresetId) => void;
  onStopAudio: () => void;
  onVolumeChange: (v: number) => void;
  onToggleVinyl: () => void;
  onJumpTo: (id: string) => void;
}

export const MixtapeSection: React.FC<MixtapeSectionProps> = ({
  isPlaying,
  activePreset,
  audioStep,
  volume,
  vinylEnabled,
  onPlayPreset,
  onStopAudio,
  onVolumeChange,
  onToggleVinyl,
  onJumpTo,
}) => {
  const cfg = BEAT_PRESETS[activePreset];

  return (
    <section
      id="mixtape-section"
      className="scroll-mt-14 max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-10 py-14 sm:py-20"
    >
      <div className="broadsheet-rule-top pt-4 pb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <Disc3 className="w-4 h-4" style={{ color: 'var(--vermilion)' }} />
            <span className="font-mono-code text-xs font-bold tracking-[0.2em]" style={{ color: 'var(--vermilion)' }}>
              ARCHIVE 03 · 离线 Web Audio 合成母带
            </span>
          </div>
          <h2 className="font-serif-display text-2xl sm:text-4xl" style={{ color: 'var(--ink-primary)' }}>
            五道口私录黑胶 · 放碟台
          </h2>
        </div>
        <p className="text-xs sm:text-sm max-w-md" style={{ color: 'var(--ink-muted)' }}>
          零外链音频文件，全部鼓点、黑胶炒豆噪点、京韵板鼓与水滴泛音均由浏览器实时合成，配读正文与词谱皆宜。
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Console Deck */}
        <div className="lg:col-span-5 bg-[#141210] text-[#F2EBD9] border-2 border-[#141210] p-6 sm:p-7 flex flex-col justify-between gap-6 vinyl-groove-bg">
          <div className="flex items-center gap-5">
            <button
              type="button"
              onClick={() => (isPlaying ? onStopAudio() : onPlayPreset(activePreset))}
              className="relative shrink-0 rounded-full focus-visible:outline-offset-4"
              aria-label={isPlaying ? '暂停播放' : '开始播放'}
            >
              <VinylDisc
                spinning={isPlaying}
                size={104}
                labelChar={activePreset === 'sharpwater' ? '水' : activePreset === 'cambridge' ? '雪' : activePreset === 'newyork' ? '赢' : '窖'}
              />
            </button>
            <div className="min-w-0 flex-1">
              <div className="font-mono-code text-xs tracking-widest text-[#E6B93D]">
                {isPlaying ? '● PLAYING · 唱针已落' : '○ STANDBY · 待命'}
              </div>
              <div className="font-serif-display text-2xl text-[#FAF4E8] mt-1 truncate">
                {cfg.name}
              </div>
              <div className="text-xs text-[#C7BBA2] mt-0.5">{cfg.subtitle}</div>
              <div className="mt-2 font-mono-code text-xs inline-block px-2 py-0.5 border border-[#E6B93D]/45 text-[#E6B93D]">
                {cfg.bpm} BPM · 压缩防削波
              </div>
            </div>
          </div>

          {/* 4 Preset Switcher */}
          <div className="grid grid-cols-2 gap-2">
            {(Object.keys(BEAT_PRESETS) as BeatPresetId[]).map((id) => {
              const p = BEAT_PRESETS[id];
              const act = activePreset === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => (isPlaying && act ? onStopAudio() : onPlayPreset(id))}
                  className="px-3 py-2.5 text-left border transition-colors"
                  style={{
                    borderColor: act ? '#E6B93D' : 'rgba(242,235,217,0.2)',
                    backgroundColor: act ? '#B5261E' : '#1E1A16',
                    color: '#FAF4E8',
                  }}
                >
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span>{p.name}</span>
                    <span className="font-mono-code opacity-85">{p.bpm}</span>
                  </div>
                  <div className="text-xs opacity-80 truncate mt-0.5">{p.subtitle}</div>
                </button>
              );
            })}
          </div>

          {/* 16-Step Sequencer LED Bar */}
          <div>
            <div className="flex items-center justify-between font-mono-code text-xs text-[#B8AC95] mb-1.5">
              <span>16-STEP GROOVE</span>
              <span>STEP {String(audioStep + 1).padStart(2, '0')}/16</span>
            </div>
            <div className="grid grid-cols-16 gap-1">
              {Array.from({ length: 16 }).map((_, i) => {
                const isNow = isPlaying && audioStep === i;
                const isBeat = i % 4 === 0;
                return (
                  <div
                    key={i}
                    className="h-3 border border-[#F2EBD9]/15 transition-colors"
                    style={{
                      backgroundColor: isNow
                        ? '#E6B93D'
                        : isBeat
                        ? 'rgba(181,38,30,0.55)'
                        : 'rgba(242,235,217,0.08)',
                    }}
                  />
                );
              })}
            </div>
          </div>

          {/* Volume & Vinyl Crackle */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#F2EBD9]/15">
            <label className="flex items-center gap-2 text-xs font-mono-code text-[#D6CBB4] flex-1 min-w-[150px]">
              {volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#E6B93D]" />}
              <span className="sr-only">音量调节</span>
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onVolumeChange(parseFloat(e.target.value))}
                className="w-full accent-[#E6B93D]"
              />
              <span className="w-9 text-right">{Math.round(volume * 100)}%</span>
            </label>

            <button
              type="button"
              onClick={onToggleVinyl}
              className="px-2.5 py-1 text-xs font-mono-code border transition-colors"
              style={{
                borderColor: vinylEnabled ? '#E6B93D' : 'rgba(242,235,217,0.25)',
                color: vinylEnabled ? '#E6B93D' : '#A89C85',
              }}
            >
              黑胶底噪：{vinylEnabled ? '开' : '关'}
            </button>
          </div>

          {/* Live One-Shot SFX Pads */}
          <div>
            <div className="font-mono-code text-xs text-[#B8AC95] mb-2">
              即兴音效打击垫 · LIVE PADS（随点随响）
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { label: '刷碟', sub: 'SCRATCH', fn: () => audioEngine.padScratch() },
                { label: '京韵板鼓', sub: 'BANGU', fn: () => audioEngine.padClapper() },
                { label: '康桥口技', sub: 'B-BOX', fn: () => audioEngine.padBeatbox() },
                { label: '暗河水滴', sub: 'DROP', fn: () => audioEngine.padWaterDrop() },
              ].map((pad) => (
                <button
                  key={pad.sub}
                  type="button"
                  onClick={pad.fn}
                  className="py-2.5 px-2 border border-[#F2EBD9]/25 bg-[#241F19] hover:border-[#E6B93D] active:bg-[#B5261E] transition-colors text-center"
                >
                  <div className="text-xs font-bold text-[#FAF4E8]">{pad.label}</div>
                  <div className="font-mono-code text-xs text-[#E6B93D] mt-0.5">{pad.sub}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Tracklist Sheet */}
        <div
          className="lg:col-span-7 border-2 divide-y"
          style={{
            borderColor: 'var(--rule-strong)',
            backgroundColor: 'var(--bg-elevated)',
          }}
        >
          {MIXTAPE_TRACKS.map((track) => {
            const isTrackActive = isPlaying && activePreset === track.preset;
            return (
              <div
                key={track.no}
                className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors"
                style={{
                  borderColor: 'var(--rule-soft)',
                  backgroundColor: isTrackActive ? 'rgba(181,38,30,0.06)' : 'transparent',
                }}
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <button
                    type="button"
                    onClick={() =>
                      isTrackActive ? onStopAudio() : onPlayPreset(track.preset)
                    }
                    className="w-10 h-10 shrink-0 flex items-center justify-center border font-mono-code text-xs font-bold transition-colors mt-0.5"
                    style={{
                      borderColor: isTrackActive ? 'var(--vermilion)' : 'var(--rule-strong)',
                      backgroundColor: isTrackActive ? 'var(--vermilion)' : 'var(--bg-surface)',
                      color: isTrackActive ? '#FAF4E8' : 'var(--ink-primary)',
                    }}
                    aria-label={isTrackActive ? `暂停 ${track.title}` : `试听 ${track.title} 伴奏`}
                  >
                    {isTrackActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code text-xs font-bold" style={{ color: 'var(--vermilion)' }}>
                        {track.no}
                      </span>
                      <h3 className="font-serif-display text-base sm:text-lg" style={{ color: 'var(--ink-primary)' }}>
                        {track.title}
                      </h3>
                      <span
                        className="text-xs px-1.5 py-0.5 border font-mono-code"
                        style={{ borderColor: 'var(--rule-soft)', color: 'var(--ink-muted)' }}
                      >
                        {track.styleTag}
                      </span>
                    </div>
                    <div className="text-xs mt-1" style={{ color: 'var(--ink-secondary)' }}>
                      {track.performers} · {track.scene}
                    </div>
                    <p className="text-xs sm:text-sm italic mt-1.5" style={{ color: 'var(--ink-muted)' }}>
                      {track.hook}
                    </p>
                  </div>
                </div>

                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0 pl-13 sm:pl-0">
                  <span className="font-mono-code text-xs" style={{ color: 'var(--ink-muted)' }}>
                    {track.bpm} BPM · {track.duration}
                  </span>
                  <button
                    type="button"
                    onClick={() => onJumpTo(track.chapterId)}
                    className="inline-flex items-center gap-1 text-xs font-bold underline underline-offset-4"
                    style={{ color: 'var(--vermilion)' }}
                  >
                    <span>看现场正文</span>
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
