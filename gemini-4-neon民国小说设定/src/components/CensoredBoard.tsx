import React, { useState } from 'react';
import { Eye, EyeOff, MessageSquare, PhoneCall, UserCheck } from 'lucide-react';
import { BULLETIN_RECORDS } from '../data/world';
import type { ViewMode } from '../types/archive';
import { SealStamp } from './SealStamp';

interface CensoredBoardProps {
  viewMode: ViewMode;
  onSelectCharacter: (id: string) => void;
}

export const CensoredBoard: React.FC<CensoredBoardProps> = ({
  viewMode,
  onSelectCharacter
}) => {
  const [revealAll, setRevealAll] = useState<boolean>(false);
  const [revealedKeys, setRevealedKeys] = useState<Record<string, boolean>>({});

  const toggleSegment = (key: string) => {
    setRevealedKeys((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const isSegmentShown = (key: string) =>
    revealAll || viewMode === 'audit' || !!revealedKeys[key];

  return (
    <div className="mt-14">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h3 className="font-serif font-bold text-[19px] sm:text-[22px] text-[#FAF6ED]">
            肆 · 电讯公论板与养心殿监听原件
          </h3>
          <p className="text-[14px] text-[#D6C9B8] mt-1">
            还原世界观中的“民国微博骂战”与“宫禁私装电话”：点击任意黑色墨涂审查条可揭开被警厅抹去的原文。
          </p>
        </div>

        <button
          type="button"
          onClick={() => setRevealAll((r) => !r)}
          aria-pressed={revealAll}
          className={`self-start sm:self-auto shrink-0 px-3.5 py-2 border text-[13px] font-serif font-bold inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
            revealAll
              ? 'bg-[#FAF6ED] text-[#1A1613] border-[#FAF6ED]'
              : 'bg-[#2B241E] text-brass-bright border-brass-bright/70 hover:bg-[#3A3027]'
          }`}
        >
          {revealAll ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          <span>{revealAll ? '恢复警厅墨涂' : '一键揭开全部墨涂'}</span>
        </button>
      </div>

      <div className="space-y-5">
        {BULLETIN_RECORDS.map((rec) => {
          const isPhone = rec.channel.includes('电话');
          return (
            <article
              key={rec.id}
              className="mimeo-slip border-2 border-[#3F362E] p-4 sm:p-6"
            >
              {/* Top Mimeograph Stamp Strip */}
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3.5 border-b-2 border-ink/25">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-[12px] font-semibold bg-ink text-[#FAF6ED] px-2 py-0.5">
                    {isPhone ? (
                      <PhoneCall className="w-3.5 h-3.5 text-brass-bright" />
                    ) : (
                      <MessageSquare className="w-3.5 h-3.5 text-brass-bright" />
                    )}
                    {rec.docNo}
                  </span>
                  <span className="font-serif font-bold text-[13px] text-vermilion">
                    {rec.channel}
                  </span>
                  <span className="font-mono text-[12px] text-ink-muted">
                    {rec.timestamp}
                  </span>
                </div>
                <SealStamp
                  text={rec.stampText}
                  variant={rec.stampVariant}
                  size="sm"
                  rotate={-3}
                />
              </div>

              {/* Author + Headline */}
              <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                <h4 className="font-serif font-bold text-[18px] sm:text-[19px] text-ink leading-snug">
                  {rec.headline}
                </h4>
                <button
                  type="button"
                  onClick={() => onSelectCharacter(rec.characterId)}
                  className="inline-flex items-center gap-1 text-[12.5px] font-serif font-bold text-cobalt hover:text-vermilion underline underline-offset-4 cursor-pointer"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{rec.realIdentity}</span>
                </button>
              </div>
              <div className="font-mono text-[12px] text-ink-soft mb-3">
                来源账号：{rec.authorHandle}
              </div>

              {/* Body with Interactive Click-to-Lift Ink Redaction Bars */}
              <p className="text-[15px] leading-[1.85] text-ink bg-[#FAF6ED]/80 p-3.5 border border-ink/20">
                {rec.segments.map((seg, sIdx) => {
                  if (!seg.redacted) {
                    return <span key={sIdx}>{seg.text}</span>;
                  }
                  const key = `${rec.id}-${sIdx}`;
                  const shown = isSegmentShown(key);
                  return (
                    <span
                      key={sIdx}
                      role="button"
                      tabIndex={0}
                      aria-pressed={shown}
                      aria-label={shown ? `隐藏审查文字：${seg.text}` : '点击揭开警厅墨涂审查内容'}
                      title={shown ? '点击重新涂黑' : '点击揭开墨涂原文'}
                      onClick={() => toggleSegment(key)}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          toggleSegment(key);
                        }
                      }}
                      className={`mx-0.5 ${shown ? 'redacted-revealed' : 'redacted-hidden'}`}
                    >
                      {seg.text}
                    </span>
                  );
                })}
              </p>

              {/* Replies / Transcript Responses */}
              {rec.replies.length > 0 && (
                <div className="mt-3 pl-3.5 border-l-2 border-ink/30 space-y-2">
                  {rec.replies.map((rep, rIdx) => (
                    <div key={rIdx} className="text-[13.5px] leading-[1.65] text-ink">
                      {rep.characterId ? (
                        <button
                          type="button"
                          onClick={() => onSelectCharacter(rep.characterId!)}
                          className="font-mono text-[12.5px] font-semibold text-vermilion hover:underline cursor-pointer mr-1.5"
                        >
                          {rep.handle}：
                        </button>
                      ) : (
                        <span className="font-mono text-[12.5px] font-semibold text-vermilion mr-1.5">
                          {rep.handle}：
                        </span>
                      )}
                      <span className="text-ink-soft">{rep.text}</span>
                    </div>
                  ))}
                </div>
              )}

              {/* Censor / Audit Footnote */}
              <div className="mt-3.5 pt-2.5 border-t border-dashed border-ink/25 text-[13px] text-cobalt leading-relaxed">
                <strong className="font-bold">【档案批注】</strong> {rec.censorNote}
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
};
