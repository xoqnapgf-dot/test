import React, { useState, useEffect } from 'react';
import {
  Play,
  Square,
  RotateCcw,
  Zap,
  Bell,
  Volume2,
  Lock,
  Unlock,
  KeyRound,
  Crosshair,
  UserCheck,
  ChevronUp,
  ChevronDown,
  ZoomIn
} from 'lucide-react';
import { EVIDENCE_ITEMS, LYRIC_SAMPLES, SECRET_HOOKS } from '../data/world';
import { CHARACTERS } from '../data/characters';
import { audioEngine, BEAT_PRESETS, type BeatPresetId } from '../utils/audioEngine';
import type { ViewMode } from '../types/archive';
import type { LightboxImage } from './LightboxModal';
import { SectionHeader, SealStamp } from './SealStamp';

interface EvidenceAndSoundSectionProps {
  viewMode: ViewMode;
  selectedEvId: string;
  onSelectEvidence: (id: string) => void;
  onSelectCharacter: (id: string) => void;
  onOpenLightbox: (img: LightboxImage) => void;
  isAudioPlaying: boolean;
  activePreset: BeatPresetId;
  onStartAudio: (preset?: BeatPresetId) => void;
  onStopAudio: () => void;
  onChangePreset: (preset: BeatPresetId) => void;
}

const VALID_CODES = new Set(['1919', '1010', '0504']);

export const EvidenceAndSoundSection: React.FC<EvidenceAndSoundSectionProps> = ({
  viewMode,
  selectedEvId,
  onSelectEvidence,
  onSelectCharacter,
  onOpenLightbox,
  isAudioPlaying,
  activePreset,
  onStartAudio,
  onStopAudio,
  onChangePreset
}) => {
  const [showPins, setShowPins] = useState<boolean>(false);
  const [selectedLyricId, setSelectedLyricId] = useState<string>('lyr-xu');
  const [volume, setVolume] = useState<number>(0.65);
  const [vinylFx, setVinylFx] = useState<'none' | 'scratch' | 'rewind'>('none');
  const [metrics, setMetrics] = useState<{
    rms: number;
    peak: number;
    clipped: boolean;
    step: number;
    bands: number[];
  }>({
    rms: 0,
    peak: 0,
    clipped: false,
    step: 0,
    bands: new Array(12).fill(0)
  });

  // Phone-booth 4-digit cipher lock state
  const [digits, setDigits] = useState<number[]>([1, 9, 1, 0]);
  const [unlocked, setUnlocked] = useState<boolean>(false);
  const [lockMsg, setLockMsg] = useState<string>(
    '拨动四位黄铜转盘（线索：五四年份 1919 / 武昌首义 1010 / 五四月日 0504）'
  );

  useEffect(() => {
    if (!isAudioPlaying) {
      setMetrics((prev) => ({ ...prev, rms: 0, peak: 0, bands: new Array(12).fill(0) }));
      return;
    }
    const id = window.setInterval(() => {
      setMetrics(audioEngine.getMetrics());
    }, 60);
    return () => window.clearInterval(id);
  }, [isAudioPlaying]);

  const selectedEv =
    EVIDENCE_ITEMS.find((e) => e.id === selectedEvId) || EVIDENCE_ITEMS[0];
  const selectedLyric =
    LYRIC_SAMPLES.find((l) => l.id === selectedLyricId) || LYRIC_SAMPLES[0];
  const currentPresetObj =
    BEAT_PRESETS.find((p) => p.id === activePreset) || BEAT_PRESETS[0];

  const getCharName = (id: string) =>
    CHARACTERS.find((c) => c.id === id)?.name || id;

  const handleVolumeChange = (v: number) => {
    setVolume(v);
    audioEngine.setVolume(v);
  };

  const handleScratch = () => {
    audioEngine.triggerScratch();
    setVinylFx('scratch');
    window.setTimeout(() => setVinylFx('none'), 350);
  };

  const handleRewind = () => {
    audioEngine.triggerRewind();
    setVinylFx('rewind');
    window.setTimeout(() => setVinylFx('none'), 480);
  };

  const handleGong = () => {
    audioEngine.triggerGongHit();
  };

  const stepDigit = (idx: number, delta: number) => {
    setDigits((prev) => {
      const next = [...prev];
      next[idx] = (next[idx] + delta + 10) % 10;
      return next;
    });
  };

  const tryUnlock = (codeStr?: string) => {
    const code = codeStr ?? digits.join('');
    if (VALID_CODES.has(code)) {
      if (codeStr) {
        setDigits(codeStr.split('').map(Number));
      }
      setUnlocked(true);
      setLockMsg(`暗码 ${code} 验证通过 · 电话亭底板已开启，绝密附卷已启封。`);
    } else {
      setLockMsg(`暗码 ${code} 未匹配。可尝试 1919、1010、0504，或点击“直接启封”。`);
    }
  };

  const rhymeColorCls = (g?: 'A' | 'B' | 'C') => {
    if (g === 'A') return 'bg-[#F3DFDC] text-vermilion border-b-2 border-vermilion px-1 font-bold';
    if (g === 'B') return 'bg-[#E1EAF5] text-cobalt border-b-2 border-cobalt px-1 font-bold';
    if (g === 'C') return 'bg-[#E0ECE7] text-emerald border-b-2 border-emerald px-1 font-bold';
    return '';
  };

  return (
    <section
      id="vol-6"
      className="paper-surface py-16 sm:py-22 px-4 sm:px-6 lg:px-10 xl:pr-16 border-b-2 border-ink/25"
    >
      <div className="max-w-[1280px] mx-auto">
        <SectionHeader
          folioGlyph="陆"
          volumeNo="卷六 · 物证室与核心机制"
          serial="VOL.06 / EVIDENCE LOCKER · SOUND LAB · CIPHER"
          title="扣押物证台、留声机打碟与电话亭机关"
          subtitle="汇集八件串联全卷的关键证物（含御花园罂粟干花标本与天安门喷漆罐），并内置纯离线合成的“留声机×打碟机”声浪台、严格多音节押韵拆解器及电话亭升降密码锁。"
          stamp="物证与互动专卷"
        />

        {/* Part A: Forensic Evidence Locker */}
        <div className="mb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
            <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-ink">
              壹 · 特务科扣押物证展柜（8件）
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPins((p) => !p)}
                aria-pressed={showPins}
                className={`px-3 py-1.5 text-[12px] font-serif font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showPins
                    ? 'bg-vermilion text-[#FAF6ED] border-vermilion'
                    : 'bg-[#FAF6ED] text-ink border-ink/35 hover:border-vermilion'
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>{showPins ? '隐藏图上标号' : '显示图上定位点'}</span>
              </button>
              <button
                type="button"
                onClick={() =>
                  onOpenLightbox({
                    src: './images/evidence-poppy.jpg',
                    alt: '京师警察厅扣押物证俯拍：压制在玻璃片中的干罂粟花标本、无标白铁皮喷漆罐、回纹黄铜挂锁与钥匙、无标黑色虫胶唱片及黑钢自来水笔',
                    plateNo: 'PLATE 06 · 扣押物证总览',
                    caption: '证物 #01–#05 实物俯拍 · 罂粟干花标本、喷漆罐、回纹铜锁、虫胶母盘与黑钢笔'
                  })
                }
                className="px-3 py-1.5 text-[12px] font-serif font-bold border border-ink/35 bg-[#FAF6ED] text-ink hover:border-vermilion inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ZoomIn className="w-3.5 h-3.5 text-brass" />
                <span>放大物证图</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: Clean Evidence Flat-Lay Photo */}
            <div className="lg:col-span-6 flex flex-col">
              <div className="archival-photo-frame relative">
                <img
                  src="./images/evidence-poppy.jpg"
                  alt="京师警察厅扣押物证俯拍：压制在玻璃片中的干罂粟花标本、无标白铁皮喷漆罐、回纹黄铜挂锁与钥匙、无标黑色虫胶唱片及黑钢自来水笔"
                  className="w-full aspect-[3/2] object-cover block"
                />
                {showPins &&
                  EVIDENCE_ITEMS.filter((e) => e.photoSpot).map((ev) => {
                    const active = ev.id === selectedEv.id;
                    return (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={() => onSelectEvidence(ev.id)}
                        style={{
                          left: `${ev.photoSpot!.x}%`,
                          top: `${ev.photoSpot!.y}%`
                        }}
                        aria-label={`选择 ${ev.tagNo} ${ev.name}`}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 rounded-full font-mono text-[12px] font-semibold border-2 cursor-pointer transition-transform shadow-md ${
                          active
                            ? 'bg-vermilion text-[#FAF6ED] border-[#FAF6ED] scale-110'
                            : 'bg-[#FAF6ED]/95 text-ink border-ink hover:scale-105'
                        }`}
                      >
                        {ev.tagNo.replace('证物 #', '')}
                      </button>
                    );
                  })}
              </div>

              {/* Tag Switcher Grid */}
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EVIDENCE_ITEMS.map((ev) => {
                  const active = ev.id === selectedEv.id;
                  return (
                    <button
                      key={ev.id}
                      type="button"
                      onClick={() => onSelectEvidence(ev.id)}
                      className={`px-2.5 py-2 text-left border transition-colors cursor-pointer ${
                        active
                          ? 'bg-ink text-[#FAF6ED] border-ink'
                          : 'bg-[#FAF6ED] text-ink border-ink/30 hover:border-vermilion'
                      }`}
                    >
                      <div
                        className={`font-mono text-[12px] font-semibold ${
                          active ? 'text-brass-bright' : 'text-vermilion'
                        }`}
                      >
                        {ev.tagNo}
                      </div>
                      <div className="text-[12.5px] font-serif truncate mt-0.5">
                        {ev.shortName}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Active Forensic Tag Slip with brass eyelet */}
            <div className="lg:col-span-6 lined-slip border-2 border-ink/75 p-5 sm:p-6 flex flex-col justify-between">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-4 border-b-2 border-vermilion">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="w-3.5 h-3.5 rounded-full bg-[#2B221B] ring-2 ring-brass/80"
                    />
                    <span className="font-mono text-[14px] font-semibold bg-vermilion text-[#FAF6ED] px-2.5 py-0.5">
                      {selectedEv.tagNo}
                    </span>
                  </div>
                  <SealStamp
                    text={selectedEv.classification.split(' · ')[0]}
                    variant="cobalt"
                    size="sm"
                    rotate={-2}
                  />
                </div>

                <h4 className="font-serif font-bold text-[24px] text-ink leading-snug">
                  {selectedEv.name}
                </h4>

                <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px] bg-paper/90 p-3.5 border border-ink/20">
                  <div>
                    <dt className="font-serif font-bold text-ink-muted">起获地点</dt>
                    <dd className="text-ink mt-0.5">{selectedEv.source}</dd>
                  </div>
                  <div>
                    <dt className="font-serif font-bold text-ink-muted">登记日期</dt>
                    <dd className="font-mono text-[13px] text-ink mt-0.5">
                      {selectedEv.dateSeized}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-[15px] leading-[1.82] text-ink">
                  {selectedEv.description}
                </p>

                {/* Linked Characters */}
                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 text-[12px] font-serif font-bold text-ink-soft">
                    <UserCheck className="w-3.5 h-3.5 text-vermilion" />
                    关联人物：
                  </span>
                  {selectedEv.linkedCharacterIds.map((cid) => (
                    <button
                      key={cid}
                      type="button"
                      onClick={() => onSelectCharacter(cid)}
                      className="px-2.5 py-0.5 text-[13px] font-serif bg-kraft hover:bg-vermilion hover:text-[#FAF6ED] text-ink border border-ink/30 transition-colors cursor-pointer"
                    >
                      {getCharName(cid)}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-6">
                {viewMode === 'all' && (
                  <div className="p-3.5 margin-note-card">
                    <p className="font-hand text-[15px] leading-[1.6] text-emerald">
                      “{selectedEv.marginNote}”
                    </p>
                  </div>
                )}
                <div className="mt-3 pt-2.5 border-t border-dashed border-ink/25 flex items-center justify-between font-mono text-[12px] text-ink-muted">
                  <span>保管状态：五道口 L2 铁皮柜封存</span>
                  <span>{selectedEv.tagNo.replace('证物 ', 'EV-')} / 08</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Part B: Interactive Phonograph × Turntable Beat Deck + Rhyme Breakdown */}
        <div className="mb-16">
          <div className="flex flex-wrap items-baseline justify-between gap-2 mb-4">
            <h3 className="font-serif font-bold text-[20px] sm:text-[22px] text-ink">
              贰 · 留声机打碟台与声韵押韵拆解
            </h3>
            <span className="font-mono text-[12px] text-ink-soft">
              纯本地 Web Audio 实时合成 · 无需外链音频
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Dark Walnut Phonograph / Turntable Deck */}
            <div className="lg:col-span-6 bg-[#1A1512] text-[#FAF6ED] border-2 border-[#5A4633] p-5 sm:p-6 flex flex-col justify-between shadow-xl">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#3D3329]">
                  <span className="font-mono text-[12px] text-brass-bright tracking-[0.12em]">
                    TURNTABLE // {currentPresetObj.catalogNo}
                  </span>
                  <span className="font-mono text-[12px] text-[#D6C9B8]">
                    {currentPresetObj.bpm} BPM · {isAudioPlaying ? '运行中' : '待机'}
                  </span>
                </div>

                {/* Preset Track Buttons */}
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {BEAT_PRESETS.map((p) => {
                    const active = p.id === activePreset;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => onChangePreset(p.id)}
                        className={`p-2 text-left border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#352B22] border-brass-bright text-[#FAF6ED]'
                            : 'bg-[#241E1A] border-[#4A3B2C] text-[#C7B8A5] hover:border-[#8C7458]'
                        }`}
                      >
                        <div className="font-serif font-bold text-[13px] leading-tight">
                          {p.title}
                        </div>
                        <div className="font-mono text-[12px] text-brass-bright mt-0.5">
                          {p.bpm} BPM
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Vinyl Record & Controls */}
                <div className="mt-5 flex flex-col sm:flex-row items-center gap-5">
                  <div className="relative w-36 h-36 shrink-0">
                    <svg
                      viewBox="0 0 160 160"
                      className={`w-full h-full ${
                        vinylFx === 'scratch'
                          ? 'vinyl-scratch'
                          : vinylFx === 'rewind'
                          ? 'vinyl-rewind'
                          : isAudioPlaying
                          ? 'vinyl-spinning'
                          : ''
                      }`}
                      aria-hidden="true"
                    >
                      <circle cx="80" cy="80" r="76" fill="#0F0D0C" stroke="#6B553E" strokeWidth="2" />
                      <circle cx="80" cy="80" r="65" fill="none" stroke="#2A2420" strokeWidth="1.2" />
                      <circle cx="80" cy="80" r="54" fill="none" stroke="#2A2420" strokeWidth="1.2" />
                      <circle cx="80" cy="80" r="43" fill="none" stroke="#3B322A" strokeWidth="1" />
                      <circle cx="80" cy="80" r="26" fill="#A3221A" stroke="#D9AC54" strokeWidth="2" />
                      <line x1="80" y1="56" x2="80" y2="70" stroke="#FAF6ED" strokeWidth="2" />
                      <circle cx="80" cy="80" r="5" fill="#D9AC54" />
                    </svg>
                    {/* Brass Tonearm */}
                    <svg
                      viewBox="0 0 60 120"
                      className="absolute -right-2 top-1 w-10 h-24 pointer-events-none"
                      aria-hidden="true"
                    >
                      <circle cx="42" cy="18" r="8" fill="#3B2F24" stroke="#D9AC54" strokeWidth="2" />
                      <path
                        d={isAudioPlaying ? 'M 42 18 L 32 76 L 16 96' : 'M 42 18 L 42 78 L 34 100'}
                        fill="none"
                        stroke="#D9AC54"
                        strokeWidth="3"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  <div className="flex-1 w-full space-y-3">
                    <p className="text-[13.5px] leading-relaxed text-[#D6C9B8]">
                      {currentPresetObj.description}
                    </p>

                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => (isAudioPlaying ? onStopAudio() : onStartAudio(activePreset))}
                        className={`px-3.5 py-2 font-serif font-bold text-[13.5px] inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                          isAudioPlaying
                            ? 'bg-vermilion hover:bg-[#891B14] text-[#FAF6ED]'
                            : 'bg-brass-bright hover:bg-[#E6BE6B] text-[#171412]'
                        }`}
                      >
                        {isAudioPlaying ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                        <span>{isAudioPlaying ? '停止播放' : '试听节拍'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleScratch}
                        className="px-2.5 py-2 bg-[#2D251E] hover:bg-[#3E332A] border border-brass-bright/60 text-[#FAF6ED] font-serif font-bold text-[13px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Zap className="w-3.5 h-3.5 text-brass-bright" />
                        <span>刷碟</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleRewind}
                        className="px-2.5 py-2 bg-[#2D251E] hover:bg-[#3E332A] border border-[#6E5C49] text-[#FAF6ED] font-serif font-bold text-[13px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-[#D6C9B8]" />
                        <span>倒带</span>
                      </button>

                      <button
                        type="button"
                        onClick={handleGong}
                        className="px-2.5 py-2 bg-[#2D251E] hover:bg-[#3E332A] border border-[#6E5C49] text-[#FAF6ED] font-serif font-bold text-[13px] inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Bell className="w-3.5 h-3.5 text-[#F2D28B]" />
                        <span>小锣</span>
                      </button>
                    </div>

                    {/* Volume Slider */}
                    <label className="flex items-center gap-2.5 text-[12px] font-mono text-[#C9B9A6]">
                      <Volume2 className="w-4 h-4 text-brass-bright shrink-0" />
                      <span>音量</span>
                      <input
                        type="range"
                        min={0}
                        max={1}
                        step={0.05}
                        value={volume}
                        onChange={(e) => handleVolumeChange(Number(e.target.value))}
                        className="flex-1 accent-[#D9AC54] cursor-pointer"
                      />
                      <span className="w-10 text-right">{Math.round(volume * 100)}%</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* 12-Band Warm Amber Spectrum + VU Bar + 16-Step Sequencer */}
              <div className="mt-5 pt-3.5 border-t border-[#3D3329] space-y-2.5">
                <div className="h-10 bg-[#110E0C] border border-[#3F3327] px-2.5 py-1.5 flex items-end gap-1.5" aria-hidden="true">
                  {metrics.bands.map((b, idx) => {
                    const hPct = isAudioPlaying ? Math.max(12, Math.round(b * 100)) : 10;
                    return (
                      <span
                        key={idx}
                        className="flex-1 bg-gradient-to-t from-[#7B5716] via-[#D9AC54] to-[#DC4A3D] transition-[height] duration-75"
                        style={{ height: `${hPct}%`, opacity: isAudioPlaying ? 0.92 : 0.3 }}
                      />
                    );
                  })}
                </div>

                <div className="grid grid-cols-16 gap-1" aria-hidden="true">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <span
                      key={i}
                      className={`h-2 ${
                        isAudioPlaying && metrics.step === i
                          ? 'bg-vermilion-bright'
                          : i % 4 === 0
                          ? 'bg-brass-bright/45'
                          : 'bg-[#332B24]'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[12px] text-[#C9B9A6]">
                  <span>
                    电平 RMS {(metrics.rms * 100).toFixed(0)}% · 峰值 {(metrics.peak * 100).toFixed(0)}%
                  </span>
                  <span className={metrics.clipped ? 'text-vermilion-bright' : 'text-[#7CD6B4]'}>
                    {metrics.clipped ? '削波警告' : '限幅正常 · 无削波'}
                  </span>
                </div>
              </div>
            </div>

            {/* Right: Interactive Rhyme-Scheme Visualizer (严格多音节押韵拆解) */}
            <div className="lg:col-span-6 bg-[#FAF6ED] border-2 border-ink/75 p-5 sm:p-6 flex flex-col justify-between shadow-sm">
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-ink/20">
                  <span className="font-serif font-bold text-[14px] text-vermilion tracking-[0.1em]">
                    声韵档案 · 歌词押韵示范（5首节选）
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">
                    {selectedLyric.trackRef}
                  </span>
                </div>

                {/* Performer Tabs */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {LYRIC_SAMPLES.map((ls) => {
                    const active = ls.id === selectedLyric.id;
                    const shortLabel = ls.performer.split(' · ')[0].replace('（鲁迅）', '');
                    return (
                      <button
                        key={ls.id}
                        type="button"
                        onClick={() => setSelectedLyricId(ls.id)}
                        className={`px-2.5 py-1 text-[13px] font-serif font-bold border cursor-pointer transition-colors ${
                          active
                            ? 'bg-vermilion text-[#FAF6ED] border-vermilion'
                            : 'bg-paper text-ink border-ink/30 hover:border-vermilion'
                        }`}
                      >
                        {shortLabel}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4">
                  <h4 className="font-serif font-bold text-[19px] text-ink">
                    {selectedLyric.performer}
                  </h4>
                  <div className="text-[13px] font-mono text-brass mt-0.5">
                    {selectedLyric.style}
                  </div>
                </div>

                {/* Highlighted 4-Bar Lyric Sample */}
                <div className="mt-4 p-4 bg-paper border border-ink/20 space-y-2.5">
                  {selectedLyric.lines.map((line, lIdx) => (
                    <p key={lIdx} className="text-[15.5px] sm:text-[16px] leading-[1.7] text-ink">
                      <span className="font-mono text-[12px] text-ink-muted mr-2">
                        0{lIdx + 1}
                      </span>
                      {line.map((tok, tIdx) => (
                        <span key={tIdx} className={rhymeColorCls(tok.rhymeGroup)}>
                          {tok.text}
                        </span>
                      ))}
                    </p>
                  ))}
                </div>
              </div>

              <div className="mt-4 space-y-2.5">
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-[12.5px]">
                  {selectedLyric.rhymeLegend.map((leg) => (
                    <span
                      key={leg.group}
                      className={
                        leg.group === 'A'
                          ? 'text-vermilion font-bold'
                          : leg.group === 'B'
                          ? 'text-cobalt font-bold'
                          : 'text-emerald font-bold'
                      }
                    >
                      ■ {leg.label}
                    </span>
                  ))}
                </div>
                <p className="text-[13.5px] text-ink-soft leading-relaxed pt-2 border-t border-dashed border-ink/25">
                  {selectedLyric.phoneticNote}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Part C: Phone-Booth Vertical Elevator Cipher Lock (绝密附卷) */}
        <div className="bg-[#E6DAC2] border-2 border-ink/80 p-5 sm:p-8 shadow-sm">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-vermilion font-mono text-[12px] font-semibold tracking-[0.12em]">
                {unlocked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                <span>APPENDIX · 五道口电话亭升降机暗码验证</span>
              </div>
              <h3 className="font-serif font-bold text-[22px] sm:text-[24px] text-ink mt-1">
                叁 · 绝密附卷：夜涂行动复盘与后续拓展钩子
              </h3>
              <p className="mt-2 text-[14px] leading-[1.7] text-ink-soft">
                {lockMsg}
              </p>
            </div>

            {/* 4-Digit Brass Mechanical Dial */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-2" role="group" aria-label="四位密码拨盘">
                {digits.map((d, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col items-center bg-[#1A1512] border-2 border-[#7B5716] p-1 w-13 shadow-inner"
                  >
                    <button
                      type="button"
                      onClick={() => stepDigit(idx, 1)}
                      aria-label={`第${idx + 1}位加一`}
                      className="w-full py-0.5 flex items-center justify-center text-[#D6C9B8] hover:text-brass-bright cursor-pointer"
                    >
                      <ChevronUp className="w-4 h-4" />
                    </button>
                    <span className="font-mono font-semibold text-[22px] leading-tight text-[#FAF6ED] py-0.5">
                      {d}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepDigit(idx, -1)}
                      aria-label={`第${idx + 1}位减一`}
                      className="w-full py-0.5 flex items-center justify-center text-[#D6C9B8] hover:text-brass-bright cursor-pointer"
                    >
                      <ChevronDown className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  onClick={() => tryUnlock()}
                  className="px-4 py-2 bg-vermilion hover:bg-[#891B14] text-[#FAF6ED] font-serif font-bold text-[14px] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <KeyRound className="w-4 h-4" />
                  <span>验证暗码</span>
                </button>
                {!unlocked && (
                  <button
                    type="button"
                    onClick={() => tryUnlock('1919')}
                    className="px-3 py-1 bg-[#FAF6ED] hover:bg-paper border border-ink/40 text-ink font-serif text-[12.5px] cursor-pointer"
                  >
                    直接启封（1919）
                  </button>
                )}
              </div>
            </div>
          </div>

          {unlocked && (
            <div className="mt-6 pt-6 border-t-2 border-vermilion/50 grid grid-cols-1 md:grid-cols-2 gap-4">
              {SECRET_HOOKS.map((hook, idx) => (
                <article
                  key={hook.code}
                  className={`folio-card p-4 sm:p-5 border border-ink/30 ${
                    idx === 0 ? 'md:col-span-2 border-l-4 border-l-vermilion' : ''
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                    <span className="font-mono text-[12px] font-semibold text-vermilion">
                      {hook.code}
                    </span>
                    <span className="font-mono text-[12px] text-ink-muted">
                      涉及：{hook.involved}
                    </span>
                  </div>
                  <h4 className="font-serif font-bold text-[18px] text-ink">
                    {hook.title}
                  </h4>
                  <p className="mt-2 text-[14.5px] leading-[1.72] text-ink-soft">
                    {hook.summary}
                  </p>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};
