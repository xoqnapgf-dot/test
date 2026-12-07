import React from 'react';
import { ACTS, ActInfo } from '../data/songData';
import { formatTimeShort } from '../engine/easings';
import { CloseIcon } from './Icons';

interface ActDrawerProps {
  open: boolean;
  currentAct: ActInfo;
  currentTime: number;
  onSelectAct: (startSec: number) => void;
  onClose: () => void;
}

export const ActDrawer: React.FC<ActDrawerProps> = ({
  open,
  currentAct,
  currentTime,
  onSelectAct,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#050814]/65 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="12 幕章节直达目录"
    >
      <aside
        className="relative flex h-full w-full max-w-[390px] flex-col border-l border-[#00D8FF]/30 bg-[#080D1C]/96 text-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div>
            <div className="font-mono text-xs font-bold tracking-[0.18em] text-[#00D8FF]">
              DIRECTOR&apos;S INDEX // 12 ACTS
            </div>
            <h2 className="mt-0.5 font-zh text-lg font-black tracking-wide text-white">
              全曲十二幕直达导航
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center border border-white/15 bg-white/5 text-white/80 transition hover:border-[#00D8FF] hover:text-white cursor-pointer"
            aria-label="关闭目录"
          >
            <CloseIcon size={16} />
          </button>
        </div>

        {/* Act List */}
        <div className="flex-1 overflow-y-auto px-3 py-3 space-y-1.5">
          {ACTS.map((act) => {
            const isActive = act.id === currentAct.id;
            const segProgress = isActive
              ? Math.max(0, Math.min(1, (currentTime - act.start) / Math.max(0.5, act.end - act.start)))
              : 0;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  onSelectAct(act.start);
                  onClose();
                }}
                className={`group relative w-full overflow-hidden border px-3.5 py-2.5 text-left transition cursor-pointer ${
                  isActive
                    ? 'border-[#00D8FF] bg-[#00D8FF]/14'
                    : 'border-white/8 bg-white/[0.025] hover:border-white/25 hover:bg-white/[0.06]'
                }`}
              >
                {/* Left accent strip */}
                <span
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: act.accent }}
                />

                {/* Active progress wash */}
                {isActive && (
                  <span
                    className="pointer-events-none absolute inset-y-0 left-0 bg-[#00D8FF]/12"
                    style={{ width: `${(segProgress * 100).toFixed(1)}%` }}
                  />
                )}

                <div className="relative flex items-center justify-between gap-2 pl-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-mono text-xs font-extrabold tracking-wider"
                        style={{ color: act.accent }}
                      >
                        {act.code}
                      </span>
                      <span className="truncate font-zh text-sm font-bold text-white">
                        {act.name}
                      </span>
                      {isActive && (
                        <span className="bg-[#00D8FF] px-1.5 py-0.5 font-mono text-xs font-extrabold text-[#060B18]">
                          NOW
                        </span>
                      )}
                    </div>
                    <div className="mt-0.5 truncate font-mono text-xs text-white/60">
                      {act.jpName}
                    </div>
                  </div>

                  <div className="shrink-0 text-right font-mono text-xs font-semibold text-white/75">
                    {formatTimeShort(act.start)}
                  </div>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer legend */}
        <div className="border-t border-white/10 px-5 py-3 font-mono text-xs text-white/60 flex items-center justify-between">
          <span>BPM 189.11 · 5-STEM SYNC</span>
          <span>点击任意幕立即切镜</span>
        </div>
      </aside>
    </div>
  );
};
