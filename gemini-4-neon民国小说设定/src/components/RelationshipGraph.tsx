import React, { useState } from 'react';
import { FileText, Link2 } from 'lucide-react';
import { CHARACTERS, RELATIONSHIP_EDGES } from '../data/characters';
import type { RelationType } from '../types/archive';

interface RelationshipGraphProps {
  onOpenDossier: (id: string) => void;
}

const RELATION_META: Record<RelationType, { label: string; color: string; dash?: string }> = {
  ally: { label: '地下同盟', color: '#D9483B' },
  rival: { label: '交锋/分歧', color: '#E8A838', dash: '6 4' },
  mentor: { label: '师承/庇护', color: '#6FA2E0' },
  secret: { label: '秘密暗线', color: '#5EC4A0', dash: '3 4' },
  bond: { label: '情感/血脉', color: '#E093B5' }
};

// Carefully spaced percentage coordinates (x%, y%) in a 1000x560 desktop board — 18 nodes, zero overlaps
const BOARD_NODES: Record<string, { x: number; y: number }> = {
  johnston: { x: 9, y: 13 },
  luxiaoman: { x: 27, y: 11 },
  caiyuanpei: { x: 49, y: 11 },
  meilanfang: { x: 70, y: 12 },
  liangqichao: { x: 89, y: 14 },

  puyi: { x: 10, y: 38 },
  hushi: { x: 30, y: 33 },
  zhaoyuanren: { x: 49, y: 32 },
  qianxuantong: { x: 69, y: 34 },
  liangsicheng: { x: 89, y: 40 },

  meiyiqi: { x: 25, y: 58 },
  xuzhimo: { x: 50, y: 56 },
  linhuiyin: { x: 86, y: 65 },

  guhongming: { x: 10, y: 76 },
  zhuziqing: { x: 26, y: 85 },
  liyaotang: { x: 43, y: 86 },
  wenyiduo: { x: 60, y: 85 },
  zhoushuren: { x: 78, y: 84 }
};

const graphChars = CHARACTERS.filter((c) => BOARD_NODES[c.id]);

export const RelationshipGraph: React.FC<RelationshipGraphProps> = ({ onOpenDossier }) => {
  const [focusedId, setFocusedId] = useState<string>('puyi');
  const [activeType, setActiveType] = useState<'all' | RelationType>('all');

  const focusedChar = CHARACTERS.find((c) => c.id === focusedId) || CHARACTERS[0];

  const visibleEdges = RELATIONSHIP_EDGES.filter(
    (e) =>
      BOARD_NODES[e.from] &&
      BOARD_NODES[e.to] &&
      (activeType === 'all' || e.type === activeType)
  );

  const focusedEdges = visibleEdges.filter(
    (e) => e.from === focusedId || e.to === focusedId
  );

  const connectedIds = new Set<string>([focusedId]);
  focusedEdges.forEach((e) => {
    connectedIds.add(e.from);
    connectedIds.add(e.to);
  });

  const getChar = (id: string) => CHARACTERS.find((c) => c.id === id);

  return (
    <div className="bg-[#1A1613] text-[#FAF6ED] border-2 border-[#3D352E] p-4 sm:p-6 shadow-xl">
      {/* Top Legend & Relation Type Filter */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-4 border-b border-[#3D352E]">
        <div>
          <div className="font-mono text-[12px] text-brass-bright tracking-[0.12em]">
            EVIDENCE BOARD · 涉案人物红线关系图谱（18位核心与新增人物）
          </div>
          <p className="text-[13.5px] text-[#D6C9B8] mt-0.5">
            点击任意人物名牌聚焦其直接连线，或在下方详栏直接调阅完整案卷。
          </p>
        </div>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="关系类型筛选">
          <button
            type="button"
            onClick={() => setActiveType('all')}
            className={`px-2.5 py-1 text-[12px] font-serif font-bold border cursor-pointer transition-colors ${
              activeType === 'all'
                ? 'bg-[#FAF6ED] text-[#171412] border-[#FAF6ED]'
                : 'bg-[#26211D] text-[#D6C9B8] border-[#4A4036] hover:border-[#FAF6ED]/60'
            }`}
          >
            全部连线
          </button>
          {(Object.keys(RELATION_META) as RelationType[]).map((rt) => {
            const meta = RELATION_META[rt];
            const active = activeType === rt;
            return (
              <button
                key={rt}
                type="button"
                onClick={() => setActiveType(rt)}
                className={`px-2.5 py-1 text-[12px] font-serif font-bold border inline-flex items-center gap-1.5 cursor-pointer transition-colors ${
                  active
                    ? 'bg-[#352E28] text-[#FAF6ED] border-[#FAF6ED]'
                    : 'bg-[#26211D] text-[#D6C9B8] border-[#4A4036] hover:border-[#8C7B68]'
                }`}
              >
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: meta.color }}
                />
                <span>{meta.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Desktop Interactive Evidence Board (SVG lines + crisp >=12px HTML pinned tags) */}
      <div
        className="hidden lg:block relative w-full h-[560px] mt-4 border border-[#3D352E] overflow-hidden"
        style={{
          backgroundImage:
            'radial-gradient(rgba(214,168,79,0.09) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
          backgroundColor: '#211C18'
        }}
      >
        {/* SVG Red-String Threads */}
        <svg
          viewBox="0 0 1000 560"
          preserveAspectRatio="none"
          className="absolute inset-0 w-full h-full pointer-events-none"
          aria-hidden="true"
        >
          {visibleEdges.map((edge) => {
            const a = BOARD_NODES[edge.from];
            const b = BOARD_NODES[edge.to];
            const x1 = a.x * 10;
            const y1 = a.y * 5.6;
            const x2 = b.x * 10;
            const y2 = b.y * 5.6;
            const mx = (x1 + x2) / 2;
            const sameRowLong = Math.abs(y1 - y2) < 42 && Math.abs(x1 - x2) > 240;
            const my =
              (y1 + y2) / 2 +
              (sameRowLong ? (y1 < 140 ? 96 : -56) : Math.abs(x1 - x2) > 260 ? -22 : 14);
            const isHighlighted = edge.from === focusedId || edge.to === focusedId;
            const meta = RELATION_META[edge.type];
            return (
              <path
                key={`${edge.from}-${edge.to}-${edge.type}`}
                d={`M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`}
                fill="none"
                stroke={meta.color}
                strokeWidth={isHighlighted ? 2.8 : 1.2}
                strokeDasharray={meta.dash}
                strokeOpacity={isHighlighted ? 0.95 : 0.22}
              />
            );
          })}
        </svg>

        {/* Pinned HTML Character Nameplates (always >=12px, never scaled down) */}
        {graphChars.map((ch) => {
          const pos = BOARD_NODES[ch.id];
          const isFocused = ch.id === focusedId;
          const isLinked = connectedIds.has(ch.id);
          const isNew = ch.group === 'new';
          const shortName = ch.id === 'puyi' ? '溥仪' : ch.name;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setFocusedId(ch.id)}
              style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-1.5 min-w-[96px] text-center border transition-all cursor-pointer shadow-md ${
                isFocused
                  ? 'z-20 bg-vermilion text-[#FAF6ED] border-[#FAF6ED] scale-105 ring-2 ring-brass-bright'
                  : isLinked
                  ? 'z-10 bg-[#F4EDE0] text-[#1A1714] border-brass-bright hover:bg-[#FAF6ED]'
                  : 'z-0 bg-[#2B2520] text-[#D6C9B8] border-[#5C5044] opacity-85 hover:opacity-100'
              }`}
            >
              {/* Brass Pushpin Dot */}
              <span
                aria-hidden="true"
                className={`block w-2 h-2 rounded-full mx-auto -mt-3 mb-1 border border-black/50 ${
                  isFocused ? 'bg-brass-bright' : isNew ? 'bg-[#5EC4A0]' : 'bg-vermilion-bright'
                }`}
              />
              <div className="font-serif font-bold text-[13px] leading-tight whitespace-nowrap">
                {shortName}
              </div>
              <div
                className={`font-mono text-[12px] leading-tight mt-0.5 whitespace-nowrap ${
                  isFocused ? 'text-[#FCE8E6]' : isLinked ? 'text-ink-soft' : 'text-[#C2B4A3]'
                }`}
              >
                {isNew
                  ? '新增'
                  : ch.id === 'liyaotang'
                  ? '原巴金'
                  : ch.stageCode.replace(/^(MC|DJ)\s+/, '').split(/\s*\/\s*/)[0].slice(0, 4)}
              </div>
            </button>
          );
        })}
      </div>

      {/* Mobile & Tablet Accessible Selector (<1024px — zero tiny text, zero horizontal scroll) */}
      <div className="lg:hidden mt-4">
        <div className="text-[12px] font-mono text-[#C7B8A5] mb-2">
          选择中心人物查看关系连线：
        </div>
        <div className="flex flex-wrap gap-1.5">
          {graphChars.map((ch) => {
            const active = ch.id === focusedId;
            return (
              <button
                key={ch.id}
                type="button"
                onClick={() => setFocusedId(ch.id)}
                className={`px-2.5 py-1 text-[13px] font-serif font-bold border cursor-pointer ${
                  active
                    ? 'bg-vermilion text-[#FAF6ED] border-[#FAF6ED]'
                    : 'bg-[#26211D] text-[#E7DCC6] border-[#4A4036]'
                }`}
              >
                {ch.id === 'puyi' ? '溥仪' : ch.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* Focused Character Relationship Readout Panel */}
      <div className="mt-5 p-4 sm:p-5 bg-[#25201B] border border-[#4A4036]">
        <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-[#3D352E]">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-[12px] text-brass-bright">{focusedChar.fileNo}</span>
              <h4 className="font-serif font-bold text-[20px] text-[#FAF6ED]">
                {focusedChar.name}
              </h4>
              <span className="text-[12px] font-mono px-2 py-0.5 bg-[#383029] text-[#E7DCC6]">
                {focusedChar.stageCode}
              </span>
            </div>
            <p className="text-[14px] text-[#D6C9B8] mt-1">{focusedChar.oneLiner}</p>
          </div>
          <button
            type="button"
            onClick={() => onOpenDossier(focusedChar.id)}
            className="shrink-0 px-3.5 py-2 bg-[#E7DCC6] hover:bg-[#FAF6ED] text-[#1A1714] font-serif font-bold text-[13px] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <FileText className="w-4 h-4 text-vermilion" />
            <span>调阅完整档案</span>
          </button>
        </div>

        <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {focusedEdges.length === 0 ? (
            <div className="text-[13px] text-[#B8AA99] col-span-full">
              当前筛选的关系类型下无直接连线，可切换至“全部连线”查看。
            </div>
          ) : (
            focusedEdges.map((edge) => {
              const otherId = edge.from === focusedId ? edge.to : edge.from;
              const other = getChar(otherId);
              if (!other) return null;
              const meta = RELATION_META[edge.type];
              return (
                <button
                  key={`${edge.from}-${edge.to}-${edge.label}`}
                  type="button"
                  onClick={() => setFocusedId(other.id)}
                  className="text-left p-3 bg-[#1B1714] hover:bg-[#2F2822] border border-[#3D352E] transition-colors cursor-pointer flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-serif font-bold text-[14px] text-[#FAF6ED] inline-flex items-center gap-1.5">
                      <Link2 className="w-3.5 h-3.5" style={{ color: meta.color }} />
                      {other.name}
                    </span>
                    <span
                      className="text-[12px] font-serif font-bold px-1.5 py-0.5"
                      style={{
                        color: meta.color,
                        border: `1px solid ${meta.color}`
                      }}
                    >
                      {meta.label}
                    </span>
                  </div>
                  <div className="text-[13px] text-[#D6C9B8] leading-snug">{edge.label}</div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
