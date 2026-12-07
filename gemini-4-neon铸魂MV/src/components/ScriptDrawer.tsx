import React, { useEffect, useMemo, useRef, useState } from 'react';
import { X, Compass } from 'lucide-react';
import {
  LYRIC_LINES,
  SONG_ACTS,
  type LyricLine,
} from '../data/songData';
import { getLineStoryboard, LAYOUT_LABELS } from '../data/choreography';
import { formatTimecode } from '../engine/midiSampler';

interface ScriptDrawerProps {
  open: boolean;
  onClose: () => void;
  currentTime: number;
  onSeek: (sec: number) => void;
}

type FilterKey = 'all' | 'marx' | 'dmitri' | 'choir';

export const ScriptDrawer: React.FC<ScriptDrawerProps> = ({
  open,
  onClose,
  currentTime,
  onSeek,
}) => {
  const [filter, setFilter] = useState<FilterKey>('all');
  const [autoFollow, setAutoFollow] = useState(true);
  const activeRef = useRef<HTMLButtonElement | null>(null);

  const activeLineId = useMemo(() => {
    for (let i = LYRIC_LINES.length - 1; i >= 0; i--) {
      if (currentTime >= LYRIC_LINES[i].start - 0.15) {
        return LYRIC_LINES[i].id;
      }
    }
    return -1;
  }, [currentTime]);

  const filteredLines = useMemo(() => {
    if (filter === 'all') return LYRIC_LINES;
    return LYRIC_LINES.filter((l) => l.speaker === filter);
  }, [filter]);

  useEffect(() => {
    if (open && autoFollow && activeRef.current) {
      activeRef.current.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }
  }, [open, autoFollow, activeLineId]);

  if (!open) return null;

  const badgeStyle = (sp: LyricLine['speaker']) => {
    if (sp === 'marx') return 'text-[#e6a54b] border-[#e6a54b]/40 bg-[#e6a54b]/8';
    if (sp === 'dmitri') return 'text-[#7ad3f7] border-[#7ad3f7]/40 bg-[#7ad3f7]/8';
    if (sp === 'choir') return 'text-[#e8c47a] border-[#e8c47a]/35 bg-[#e8c47a]/8';
    return 'text-[#cfc6b6] border-white/20 bg-white/5';
  };

  const speakerLabel = (sp: LyricLine['speaker']) => {
    if (sp === 'marx') return 'MARX · DE';
    if (sp === 'dmitri') return 'DMITRI · RU';
    if (sp === 'choir') return 'CHOIR · EN';
    return 'INTRO · DE';
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/55 backdrop-blur-[2px]" onClick={onClose}>
      <aside
        role="dialog"
        aria-label="章节与三语词谱"
        onClick={(e) => e.stopPropagation()}
        className="flex h-full w-full max-w-md flex-col border-l border-white/15 bg-[#080b11]/98 text-[#ebe5da] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/12 px-5 py-4">
          <div>
            <div className="font-mono-draft text-[11px] uppercase tracking-[0.2em] text-[#7ad3f7]">
              LIBRETTO · 70 LINES
            </div>
            <h2 className="mt-0.5 font-serif-zh text-lg font-bold tracking-wide text-[#f5f0e6]">
              乐章与三语词谱
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭词谱"
            className="flex h-8 w-8 items-center justify-center border border-white/15 text-white/70 transition-colors hover:border-white/40 hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Compact Act Jump Grid */}
        <div className="border-b border-white/10 px-5 py-3">
          <div className="mb-2 flex items-center justify-between text-[12px] text-white/55">
            <span className="font-serif-zh">快速跳转乐章</span>
            <span className="font-mono-draft text-[11px]">键盘 0–9</span>
          </div>
          <div className="grid grid-cols-3 gap-1.5">
            {SONG_ACTS.filter((a) => a.id !== 'overture').map((act) => {
              const isCur = currentTime >= act.start && currentTime < act.end;
              const col =
                act.speaker === 'marx'
                  ? isCur ? 'border-[#e6a54b] bg-[#e6a54b]/15 text-[#ffd58a]' : 'border-white/10 text-white/70 hover:border-[#e6a54b]/50'
                  : act.speaker === 'dmitri'
                    ? isCur ? 'border-[#7ad3f7] bg-[#7ad3f7]/15 text-[#e4f6ff]' : 'border-white/10 text-white/70 hover:border-[#7ad3f7]/50'
                    : isCur ? 'border-[#e8c47a] bg-white/10 text-white' : 'border-white/10 text-white/70 hover:border-white/35';
              return (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => onSeek(act.start + 0.02)}
                  className={`flex flex-col items-start border px-2 py-1.5 text-left transition-colors cursor-pointer ${col}`}
                >
                  <div className="flex w-full items-center justify-between font-mono-draft text-[10px] opacity-75">
                    <span>{act.roman}</span>
                    <span>{formatTimecode(act.start)}</span>
                  </div>
                  <span className="mt-0.5 truncate font-serif-zh text-[12px] font-bold">
                    {act.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Speaker filter + auto-follow */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 px-5 py-2.5">
          <div className="flex items-center gap-1">
            {(
              [
                ['all', '全部'],
                ['marx', '马克思 DE'],
                ['dmitri', '德米特里 RU'],
                ['choir', '合唱 EN'],
              ] as Array<[FilterKey, string]>
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setFilter(k)}
                className={`border px-2 py-1 text-[12px] font-serif-zh transition-colors cursor-pointer ${
                  filter === k
                    ? k === 'marx'
                      ? 'border-[#e6a54b] bg-[#e6a54b]/16 text-[#ffd58a]'
                      : k === 'dmitri'
                        ? 'border-[#7ad3f7] bg-[#7ad3f7]/16 text-[#e4f6ff]'
                        : 'border-white/60 bg-white/12 text-white'
                    : 'border-white/10 text-white/55 hover:border-white/30 hover:text-white/85'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => setAutoFollow((v) => !v)}
            className={`flex items-center gap-1 border px-2 py-1 text-[11px] font-mono-draft transition-colors cursor-pointer ${
              autoFollow
                ? 'border-[#7ad3f7]/50 text-[#7ad3f7]'
                : 'border-white/12 text-white/45'
            }`}
          >
            <Compass className="h-3 w-3" />
            <span>{autoFollow ? '跟随' : '自由'}</span>
          </button>
        </div>

        {/* Scrollable 70-line trilingual script */}
        <div className="flex-1 overflow-y-auto px-4 py-3 space-y-1.5 custom-scroll">
          {filteredLines.map((ln) => {
            const isActive = ln.id === activeLineId;
            const sb = getLineStoryboard(ln.id);
            return (
              <button
                key={ln.id}
                ref={isActive ? activeRef : null}
                type="button"
                onClick={() => onSeek(ln.start + 0.01)}
                className={`block w-full border-l-2 px-3 py-2 text-left transition-all cursor-pointer ${
                  isActive
                    ? ln.speaker === 'marx'
                      ? 'border-[#e6a54b] bg-[#e6a54b]/10'
                      : ln.speaker === 'dmitri'
                        ? 'border-[#7ad3f7] bg-[#7ad3f7]/10'
                        : 'border-[#e8c47a] bg-white/10'
                    : 'border-transparent hover:border-white/25 hover:bg-white/[0.03]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className={`border px-1.5 py-0.5 font-mono-draft text-[10px] tracking-wider ${badgeStyle(ln.speaker)}`}>
                    {speakerLabel(ln.speaker)}
                  </span>
                  <span className="font-mono-draft text-[11px] text-white/45">
                    {formatTimecode(ln.start, true)}
                  </span>
                </div>
                <p
                  className={`mt-1.5 font-serif-display text-[15px] leading-snug ${
                    isActive ? 'text-white font-bold' : 'text-[#e5dfd4]/85'
                  }`}
                >
                  {ln.text}
                </p>
                <p className="mt-0.5 font-serif-zh text-[12px] leading-relaxed text-white/60">
                  {ln.zh}
                </p>
                <div className="mt-1.5 flex items-start gap-2 border-t border-white/8 pt-1.5">
                  <span className="shrink-0 border border-[#e8c47a]/40 bg-[#e8c47a]/6 px-1.5 py-0.5 font-serif-zh text-[11px] text-[#f0d598]">
                    {LAYOUT_LABELS[sb.layout]}
                  </span>
                  <span className="font-serif-zh text-[12px] leading-snug text-white/55">
                    {sb.note}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    </div>
  );
};
