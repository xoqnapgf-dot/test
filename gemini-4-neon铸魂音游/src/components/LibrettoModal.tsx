import React, { useEffect, useState } from 'react';
import { BAR_ENERGY, PORTRAIT_URLS, SONG_META, SONG_SECTIONS } from '../data/songMeta';
import { LYRIC_LINES } from '../data/lyricsData';
import { BookIcon, CloseIcon, PauseIcon, PlayIcon } from './BrassIcons';

interface LibrettoModalProps {
  previewAudio: HTMLAudioElement | null;
  previewPlaying: boolean;
  onJumpPreview: (sec: number) => void;
  onTogglePreview: () => void;
  onClose: () => void;
}

function fmt(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

export const LibrettoModal: React.FC<LibrettoModalProps> = ({
  previewAudio,
  previewPlaying,
  onJumpPreview,
  onTogglePreview,
  onClose,
}) => {
  const [curTime, setCurTime] = useState(0);
  const [tab, setTab] = useState<'libretto' | 'midi'>('libretto');

  useEffect(() => {
    const id = window.setInterval(() => {
      if (previewAudio) setCurTime(previewAudio.currentTime);
    }, 120);
    return () => window.clearInterval(id);
  }, [previewAudio]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/76 p-3 sm:p-5 backdrop-blur-md"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
    >
      <div
        className="animate-drawer-in folio-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl text-[#F5EFE3]"
        style={{ boxShadow: 'inset 0 0 0 1px rgba(143,210,246,0.34), 0 38px 100px rgba(0,0,0,0.88)' }}
      >
        {/* Subtle vertical bookbinding crease on desktop */}
        <div className="book-gutter pointer-events-none absolute inset-y-0 left-1/2 hidden w-12 -translate-x-1/2 opacity-25 lg:block" />

        {/* Book Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 px-6 pt-5 pb-3.5" style={{ borderBottom: '1px solid rgba(255,248,232,0.12)' }}>
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#4AB6F2]/16 text-[#9EE2FF]">
              <BookIcon size={18} />
            </span>
            <div>
              <div className="font-editorial text-xs italic tracking-[0.22em] text-[#9EE2FF]">
                Das Blaue Buch · 门前蓝书手稿
              </div>
              <h2 className="text-xl font-black tracking-wide">《铸魂者》三语剧本与乐谱图录</h2>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-full bg-black/40 p-1">
              <button
                type="button"
                onClick={() => setTab('libretto')}
                className="rounded-full px-3.5 py-1.5 text-xs font-bold transition"
                style={{
                  background: tab === 'libretto' ? 'rgba(227,194,122,0.26)' : 'transparent',
                  color: tab === 'libretto' ? '#FFF8E4' : 'rgba(235,225,208,0.65)',
                }}
              >
                三语歌本 (70句)
              </button>
              <button
                type="button"
                onClick={() => setTab('midi')}
                className="rounded-full px-3.5 py-1.5 text-xs font-bold transition"
                style={{
                  background: tab === 'midi' ? 'rgba(122,208,252,0.24)' : 'transparent',
                  color: tab === 'midi' ? '#E8F7FF' : 'rgba(235,225,208,0.65)',
                }}
              >
                五轨 MIDI (4,761音)
              </button>
            </div>
            <button
              type="button"
              onClick={onTogglePreview}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#2E220E]/90 px-3.5 py-1.5 font-mono text-xs font-bold text-[#FCE192] hover:bg-[#3F2F14]"
              style={{ boxShadow: 'inset 0 0 0 1px rgba(245,206,107,0.5)' }}
            >
              {previewPlaying ? <PauseIcon size={12} /> : <PlayIcon size={12} />}
              <span>{previewPlaying ? fmt(curTime) : '试听原曲'}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="关闭典籍"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-[#EFE5D2] hover:bg-white/[0.16]"
            >
              <CloseIcon size={17} />
            </button>
          </div>
        </div>

        {/* Scrollable Folio Content */}
        <div className="relative z-10 overflow-y-auto px-6 py-5">
          {/* Cameo Portrait Header */}
          <div className="mb-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-r from-[#2D1510]/70 to-transparent p-3.5">
              <img
                src={PORTRAIT_URLS.marx}
                alt="Marx"
                className="h-16 w-16 shrink-0 rounded-full object-cover shadow-lg"
                style={{ boxShadow: '0 0 0 2px #E46342' }}
              />
              <div>
                <div className="font-display text-sm font-bold tracking-[0.22em] text-[#F59373]">MARX · DE</div>
                <p className="mt-0.5 font-editorial text-sm italic text-[#F8DFD6]">
                  „Wem gehört die Fabrik, und wem gehört das Licht?“
                </p>
              </div>
            </div>

            <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-l from-[#0F2334]/75 to-transparent p-3.5 sm:flex-row-reverse sm:text-right">
              <img
                src={PORTRAIT_URLS.dmitri}
                alt="Dmitri"
                className="h-16 w-16 shrink-0 rounded-full object-cover shadow-lg"
                style={{ boxShadow: '0 0 0 2px #4AB6F2' }}
              />
              <div>
                <div className="font-display text-sm font-bold tracking-[0.22em] text-[#8AD6FF]">DMITRI · RU</div>
                <p className="mt-0.5 font-editorial text-sm italic text-[#D9F2FF]">
                  «Я не стреляю, доктор. Я просто считаю.»
                </p>
              </div>
            </div>
          </div>

          {tab === 'libretto' ? (
            <div className="flex flex-col gap-6">
              <p className="font-editorial text-sm italic text-[#E8DEC8]/68">
                点击任意一句原文或乐章标题，即可从 Suno 逐词对齐时间戳直接跳转试听。
              </p>
              {SONG_SECTIONS.map((sec) => {
                const lines = LYRIC_LINES.filter((ln) => ln.start >= sec.start - 0.15 && ln.start < sec.end - 0.05);
                const col =
                  sec.faction === 'marx' ? '#E46342' :
                  sec.faction === 'dmitri' ? '#4AB6F2' :
                  sec.faction === 'chorus' ? '#E8C778' : '#9AAEB8';
                return (
                  <section key={sec.id} className="pl-4" style={{ borderLeft: `2px solid ${col}` }}>
                    <div className="mb-2 flex flex-wrap items-baseline justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onJumpPreview(sec.start)}
                        className="flex flex-wrap items-baseline gap-2.5 text-left hover:underline"
                      >
                        <span className="font-display text-xs font-bold tracking-[0.22em]" style={{ color: col }}>
                          {sec.name.toUpperCase()}
                        </span>
                        <span className="text-base font-bold text-[#FFF9EC]">{sec.zh}</span>
                      </button>
                      <span className="font-mono text-xs text-[#E8DEC8]/58">
                        {fmt(sec.start)} – {fmt(sec.end)}
                      </span>
                    </div>
                    {lines.length === 0 ? (
                      <div className="font-editorial text-sm italic text-[#E8DEC8]/55">
                        [ 器乐尾声 · 雾中汽笛与降B小调钢琴渐隐 ]
                      </div>
                    ) : (
                      <div className="flex flex-col gap-1">
                        {lines.map((ln, li) => {
                          const isPlayingLine = previewPlaying && curTime >= ln.start - 0.1 && curTime <= ln.end + 0.15;
                          const spCol = ln.speaker === 'marx' ? '#F59373' : ln.speaker === 'dmitri' ? '#8AD6FF' : ln.speaker === 'chorus' ? '#F8DA82' : '#C2CED6';
                          return (
                            <button
                              key={li}
                              type="button"
                              onClick={() => onJumpPreview(ln.start)}
                              className="flex flex-col gap-0.5 rounded-xl px-3 py-2 text-left transition sm:flex-row sm:items-baseline sm:justify-between sm:gap-5"
                              style={{
                                background: isPlayingLine ? 'rgba(227,194,122,0.18)' : 'transparent',
                                boxShadow: isPlayingLine ? 'inset 0 0 0 1px rgba(248,218,130,0.55)' : 'none',
                              }}
                            >
                              <div className="min-w-0 flex-1">
                                <span className="mr-2 font-mono text-xs text-[#E8DEC8]/45">{fmt(ln.start)}</span>
                                <span className="mr-2 font-mono text-xs font-bold uppercase" style={{ color: spCol }}>
                                  {ln.lang}
                                </span>
                                <span className="font-editorial text-[17px] italic text-[#FFFBF2]">{ln.text}</span>
                              </div>
                              <div className="pl-12 text-xs text-[#EDE3CE]/80 sm:max-w-[42%] sm:pl-0 sm:text-right">
                                {ln.zh}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
                {SONG_META.midiTracks.map((tr) => (
                  <div key={tr.name} className="folio-soft rounded-2xl p-3.5 text-center">
                    <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FFF9EC]">
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: tr.color }} />
                      <span>{tr.zh}</span>
                    </div>
                    <div className="mt-1 font-mono text-xl font-extrabold tabular-nums" style={{ color: tr.color }}>
                      {tr.count.toLocaleString()}
                    </div>
                    <div className="text-xs text-[#E8DEC8]/58">MIDI 音符</div>
                  </div>
                ))}
              </div>

              <div className="folio-soft rounded-2xl p-4 sm:p-5">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#F6DA8E]">93 小节分轨真实能量谱 · 点击任意小节直跳试听</span>
                  <span className="font-mono text-[#E8DEC8]/68">回归实测 BPM 87.998（均误差 2.50ms）</span>
                </div>
                <div className="flex flex-col gap-2.5">
                  {(
                    [
                      ['p', '三角钢琴 Piano', '#E3C27A'],
                      ['s', '弦乐合奏 Strings', '#E46342'],
                      ['c', '男声合唱 Choir', '#9EE6FF'],
                      ['d', '鼓组 / 定音鼓 Drums', '#F0B35A'],
                      ['b', '低音贝斯 Bass', '#4AB6F2'],
                    ] as const
                  ).map(([key, label, color]) => (
                    <div key={key}>
                      <div className="mb-1 flex items-center justify-between text-xs">
                        <span className="font-semibold" style={{ color }}>{label}</span>
                        <span className="font-mono text-[#E8DEC8]/50">Bar 1 → 93</span>
                      </div>
                      <div className="flex h-6 w-full items-end gap-[1.2px] rounded-md bg-black/38 px-1 py-0.5">
                        {BAR_ENERGY.map((be, bi) => {
                          const barStart = Math.max(0, SONG_META.t0 + bi * SONG_META.barSec);
                          const isNow = previewPlaying && curTime >= barStart && curTime < barStart + SONG_META.barSec;
                          return (
                            <button
                              key={bi}
                              type="button"
                              onClick={() => onJumpPreview(barStart)}
                              title={`Bar ${bi + 1} (${fmt(barStart)})`}
                              className="flex-1 rounded-t-full transition-opacity hover:opacity-100"
                              style={{
                                height: `${Math.max(8, Math.round(be[key] * 100))}%`,
                                backgroundColor: isNow ? '#FFFFFF' : color,
                                opacity: isNow ? 1 : 0.34 + be[key] * 0.66,
                              }}
                            />
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
