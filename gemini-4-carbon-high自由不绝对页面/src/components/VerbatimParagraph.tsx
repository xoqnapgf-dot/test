import React from 'react';
import { EssayParagraph, MarginalNote } from '../data/essayData';

interface VerbatimTextProps {
  text: string;
  keyPhrases?: string[];
  enableHighlight: boolean;
  darkSurface?: boolean;
}

/**
 * Splits `text` by `keyPhrases` without altering a single character.
 * `element.textContent` remains 100% identical to `text`.
 */
export const VerbatimInlineText: React.FC<VerbatimTextProps> = ({
  text,
  keyPhrases,
  enableHighlight,
  darkSurface = false,
}) => {
  if (!enableHighlight || !keyPhrases || keyPhrases.length === 0) {
    return <>{text}</>;
  }

  type Segment = { str: string; highlighted: boolean };
  let segments: Segment[] = [{ str: text, highlighted: false }];

  for (const phrase of keyPhrases) {
    if (!phrase) continue;
    const nextSegments: Segment[] = [];
    for (const seg of segments) {
      if (seg.highlighted || !seg.str.includes(phrase)) {
        nextSegments.push(seg);
        continue;
      }
      const parts = seg.str.split(phrase);
      parts.forEach((part, idx) => {
        if (part) nextSegments.push({ str: part, highlighted: false });
        if (idx < parts.length - 1) {
          nextSegments.push({ str: phrase, highlighted: true });
        }
      });
    }
    segments = nextSegments;
  }

  return (
    <>
      {segments.map((seg, i) =>
        seg.highlighted ? (
          <span
            key={i}
            className={
              darkSurface
                ? 'border-b border-[#D96B43]/75 text-[#FAF7F0] pb-[1px]'
                : 'border-b border-[#B84A27]/65 text-[#111110] pb-[1px] bg-[#B84A27]/[0.045]'
            }
          >
            {seg.str}
          </span>
        ) : (
          <React.Fragment key={i}>{seg.str}</React.Fragment>
        )
      )}
    </>
  );
};

interface MarginalCardProps {
  note: MarginalNote;
  sectionNum: string;
  darkSurface?: boolean;
  onJump: (targetId: string, fromId: string, fromLabel: string) => void;
  fromId: string;
}

export const MarginalNoteCard: React.FC<MarginalCardProps> = ({
  note,
  sectionNum,
  darkSurface = false,
  onJump,
  fromId,
}) => {
  const accentMap: Record<MarginalNote['category'], string> = {
    axiom: darkSurface ? 'border-[#D96B43] text-[#E6825C]' : 'border-[#B84A27] text-[#B84A27]',
    physical: darkSurface ? 'border-[#D96B43] text-[#E6825C]' : 'border-[#9E4224] text-[#9E4224]',
    construct: darkSurface ? 'border-[#7BA3B8] text-[#8FB4C9]' : 'border-[#2E4A5B] text-[#2E4A5B]',
    critique: darkSurface ? 'border-[#C9B38C] text-[#D8C4A0]' : 'border-[#5C4D3C] text-[#5C4D3C]',
    restoration: darkSurface ? 'border-[#D96B43] text-[#E6825C]' : 'border-[#B84A27] text-[#B84A27]',
  };

  return (
    <aside
      aria-label={`${sectionNum} 页边批注`}
      className={`border-l-2 pl-3.5 py-1 text-xs leading-relaxed ${
        accentMap[note.category]
      } ${darkSurface ? 'bg-[#1D1C1A]/70 p-3' : ''}`}
    >
      <div className="flex items-center justify-between gap-2 mb-1">
        <span className="font-mono text-[11px] font-semibold tracking-wider uppercase">
          {sectionNum} · {note.tag}
        </span>
      </div>
      <p className={darkSurface ? 'text-[#B8B2A6]' : 'text-[#57534E]'}>{note.summary}</p>
      {note.crossRef && (
        <button
          type="button"
          onClick={() => onJump(note.crossRef!.targetId, fromId, sectionNum)}
          className={`mt-2 inline-flex items-center gap-1 font-mono text-[11px] underline-offset-4 hover:underline cursor-pointer ${
            darkSurface ? 'text-[#E6825C]' : 'text-[#B84A27]'
          }`}
        >
          <span>⇄ {note.crossRef.relation}：</span>
          <span className="font-semibold">{note.crossRef.targetLabel}</span>
        </button>
      )}
    </aside>
  );
};

interface ParagraphRowProps {
  paragraph: EssayParagraph;
  studyMode: boolean;
  fontSizeScale: 'sm' | 'md' | 'lg';
  isHighlighted: boolean;
  darkSurface?: boolean;
  onJump: (targetId: string, fromId: string, fromLabel: string) => void;
}

export const ClassicalAnnotatedRow: React.FC<ParagraphRowProps> = ({
  paragraph,
  studyMode,
  fontSizeScale,
  isHighlighted,
  darkSurface = false,
  onJump,
}) => {
  const fontSizeClass =
    fontSizeScale === 'sm'
      ? 'text-[16.5px] sm:text-[17px] leading-[1.95]'
      : fontSizeScale === 'lg'
      ? 'text-[19px] sm:text-[20.5px] leading-[2.05]'
      : 'text-[17.5px] sm:text-[18.5px] leading-[2.0]';

  const isCore = paragraph.role === 'body-core';

  return (
    <div
      id={paragraph.id}
      className={`scroll-mt-28 transition-colors duration-700 grid grid-cols-1 xl:grid-cols-12 gap-4 xl:gap-8 items-start ${
        isHighlighted
          ? darkSurface
            ? 'bg-[#D96B43]/15 ring-1 ring-[#D96B43]/60 p-3 -mx-3'
            : 'bg-[#B84A27]/10 ring-1 ring-[#B84A27]/45 p-3 -mx-3'
          : ''
      }`}
    >
      {/* Main Reading Column (8 of 12 cols on xl) */}
      <div className="xl:col-span-8 flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-4">
        <span
          aria-hidden="true"
          className={`font-mono text-[11px] shrink-0 select-none sm:w-8 sm:text-right ${
            darkSurface ? 'text-[#787268]' : 'text-[#8C8578]'
          }`}
          title={`原文第 ${paragraph.sourceLine} 行`}
        >
          {paragraph.sectionNum}
        </span>

        <div
          className={`flex-1 min-w-0 ${
            isCore
              ? darkSurface
                ? 'border-l-2 border-[#D96B43] pl-3.5 sm:pl-4 py-0.5'
                : 'border-l-2 border-[#B84A27] pl-3.5 sm:pl-4 py-0.5 bg-[#FAF8F3]/70'
              : ''
          }`}
        >
          <p
            data-verbatim="paragraph"
            data-verbatim-id={paragraph.id}
            data-source-line={paragraph.sourceLine}
            className={`font-serif-essay tracking-[0.015em] break-words ${fontSizeClass} ${
              darkSurface ? 'text-[#EAE5DC]' : 'text-[#181715]'
            }`}
          >
            <VerbatimInlineText
              text={paragraph.text}
              keyPhrases={paragraph.keyPhrases}
              enableHighlight={studyMode}
              darkSurface={darkSurface}
            />
          </p>
        </div>
      </div>

      {/* Right Marginalia Column (4 of 12 cols on xl) */}
      <div className="xl:col-span-4 pl-0 sm:pl-12 xl:pl-0">
        {studyMode && paragraph.marginalNote && (
          <MarginalNoteCard
            note={paragraph.marginalNote}
            sectionNum={paragraph.sectionNum}
            darkSurface={darkSurface}
            onJump={onJump}
            fromId={paragraph.id}
          />
        )}
      </div>
    </div>
  );
};
