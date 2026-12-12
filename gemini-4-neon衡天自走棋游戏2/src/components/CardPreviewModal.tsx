import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ALL_COSTS,
  CHARACTERS,
  CHARACTER_MAP,
  COST_FRAME_PALETTE,
  WEAPON_MAP,
  WUKONG_CLONE_STATS,
  getReductionPct,
  scaleStats,
} from '../data/characters';
import { ArenaRenderer } from '../game/arenaRenderer';
import { sfx } from '../game/audio';
import { CombatEngine } from '../game/combatEngine';
import type { CharacterDef, CostTier, StarLevel } from '../game/types';
import { CardArtFrame, StarGems } from './CardArtFrame';
import { CornerBrackets, DiamondDivider, IconStat, SquarePortrait } from './OrnateFrame';
import { TierText } from './TierText';

interface CardPreviewModalProps {
  open: boolean;
  initialCharId: string | null; // null = 打开全卡图鉴；指定 id = 直接打开单卡典藏预览
  initialStar?: StarLevel;
  onClose: () => void;
}

/** 1 费卡专属机制与射程示意图（直观展示无格子距离与技能范围） */
const SkillRangeDiagram: React.FC<{ char: CharacterDef; altMode: boolean }> = ({ char, altMode }) => {
  const accent = char.cardTheme?.accent ?? '#c6cfd9';

  return (
    <div className="rounded-lg bg-[#11141a] border border-white/10 p-3 flex items-center gap-4">
      <svg viewBox="0 0 280 104" className="w-[260px] h-[96px] shrink-0">
        {/* 极淡无格子距离参考轴 */}
        <line x1="26" y1="56" x2="256" y2="56" stroke="rgba(210,218,228,0.22)" strokeWidth="1" strokeDasharray="3 4" />
        {[0, 1, 2, 3, 4].map((d) => {
          const x = 44 + d * 48;
          return (
            <g key={d}>
              <circle cx={x} cy="56" r="2.2" fill="rgba(210,218,228,0.45)" />
              <text x={x} y="90" textAnchor="middle" fill="#a8a49c" fontSize="11" fontFamily="Noto Sans SC, sans-serif">
                {d === 0 ? '自身' : `${d}格`}
              </text>
            </g>
          );
        })}

        {char.id === 'wukong' && !altMode && (
          <>
            <line x1="44" y1="56" x2="140" y2="56" stroke="#e5a94c" strokeWidth="3" strokeLinecap="round" />
            <circle cx="140" cy="56" r="18" fill="rgba(245,190,88,0.18)" stroke="#ffd26b" strokeWidth="1.5" />
            <line x1="140" y1="12" x2="140" y2="48" stroke="#ffe599" strokeWidth="5" strokeLinecap="round" />
            <text x="140" y="20" dx="10" fill="#ffe599" fontSize="11" fontWeight="600">定海重砸</text>
          </>
        )}

        {char.id === 'wukong' && altMode && (
          <>
            <circle cx="92" cy="56" r="28" fill="rgba(255,224,130,0.1)" stroke="#f5c767" strokeDasharray="4 3" />
            {[
              [68, 42],
              [116, 42],
              [92, 68],
            ].map(([cx, cy], i) => (
              <circle key={i} cx={cx} cy={cy} r="9" fill="#d9a54a" stroke="#fff2c2" strokeWidth="1.5" />
            ))}
            <text x="190" y="52" textAnchor="middle" fill="#ffe396" fontSize="12" fontWeight="600">原地化出 3 分身</text>
            <text x="190" y="68" textAnchor="middle" fill="#b8b4aa" fontSize="11">1/10 基础数值 · 射程 2 格</text>
          </>
        )}

        {char.id === 'throne' && (
          <>
            <circle cx="92" cy="56" r="14" fill={!altMode ? 'rgba(180,208,238,0.28)' : 'rgba(180,208,238,0.08)'} stroke="#c5d6ea" strokeWidth={!altMode ? 2 : 1} />
            <text x="92" y="32" textAnchor="middle" fill={!altMode ? '#eef5fc' : '#8a94a2'} fontSize="11" fontWeight="600">拳 · 6%血</text>
            <line x1="44" y1="56" x2="188" y2="56" stroke={altMode ? '#ffd466' : 'rgba(255,212,102,0.35)'} strokeWidth={altMode ? 4 : 2} strokeDasharray={altMode ? '' : '5 4'} />
            <circle cx="188" cy="56" r="15" fill={altMode ? 'rgba(255,212,102,0.28)' : 'rgba(255,212,102,0.06)'} stroke="#ffd466" strokeWidth={altMode ? 2 : 1} />
            <text x="188" y="32" textAnchor="middle" fill={altMode ? '#ffe89c' : '#8a94a2'} fontSize="11" fontWeight="600">炮 · 8%血</text>
          </>
        )}

        {char.id === 'izanagi' && (
          <>
            {/* 自身周围1格治疗 */}
            <circle cx="44" cy="56" r="32" fill={altMode ? 'rgba(82,227,182,0.22)' : 'rgba(82,227,182,0.1)'} stroke="#52e3b6" strokeWidth="1.5" strokeDasharray="4 3" />
            <text x="58" y="18" textAnchor="middle" fill="#7df5ce" fontSize="11" fontWeight="600">净化治疗 1格</text>
            {/* 3格目标及周围1格潮汐伤害 */}
            <line x1="44" y1="56" x2="188" y2="56" stroke="rgba(94,242,230,0.45)" strokeWidth="1.5" />
            <circle cx="188" cy="56" r="34" fill={!altMode ? 'rgba(62,199,194,0.24)' : 'rgba(62,199,194,0.1)'} stroke="#63f2e6" strokeWidth="1.6" />
            <text x="188" y="16" textAnchor="middle" fill="#9cfaf2" fontSize="11" fontWeight="600">神潮法伤 1格</text>
          </>
        )}

        {char.id === 'yutu' && (
          <>
            {!altMode ? (
              <>
                <path d="M44,54 Q140,12 236,54" fill="none" stroke="#f09042" strokeWidth="2.4" strokeDasharray="5 4" />
                <circle cx="236" cy="56" r="10" fill="rgba(240,144,66,0.26)" stroke="#ff9d47" strokeWidth="1.6" />
                <text x="140" y="24" textAnchor="middle" fill="#ffb36b" fontSize="11" fontWeight="600">常态 4格抛掷胡萝卜</text>
              </>
            ) : (
              <>
                <path d="M44,52 Q116,10 188,52" fill="none" stroke="#ff5c4d" strokeWidth="2.6" />
                <path d="M188,62 Q116,84 44,62" fill="none" stroke="#d8dee8" strokeWidth="1.6" strokeDasharray="4 3" />
                <circle cx="188" cy="56" r="13" fill="rgba(255,88,74,0.3)" stroke="#ffd26b" strokeWidth="1.8" />
                <text x="116" y="20" textAnchor="middle" fill="#ff9688" fontSize="11" fontWeight="600">跃击最近敌 · 1格近战</text>
                <text x="116" y="75" textAnchor="middle" fill="#c9d2de" fontSize="10.5">怒尽后跳约 4 格</text>
              </>
            )}
          </>
        )}

        {char.id === 'pangu' && (
          <>
            <circle cx="44" cy="56" r="24" fill="rgba(126,242,218,0.14)" stroke="#8ff0dc" strokeWidth="1.4" strokeDasharray="5 3" />
            <text x="48" y="22" textAnchor="middle" fill="#9ff5e4" fontSize="11" fontWeight="600">霸体免控</text>
            <line x1="44" y1="56" x2="236" y2="56" stroke="#8ff0dc" strokeWidth="2.4" strokeDasharray="7 4" />
            <path d="M220,34 Q246,56 220,78" fill="none" stroke="#fff0bd" strokeWidth="3.2" strokeLinecap="round" />
            <text x="196" y="24" textAnchor="middle" fill="#ffe89e" fontSize="11" fontWeight="600">全图遥斩最远敌</text>
          </>
        )}

        {char.id === 'tianshi' && (
          <>
            <path d="M44,54 Q118,30 192,54" fill="none" stroke="#c9a8ff" strokeWidth="2.2" />
            <path d="M44,58 Q118,80 192,58" fill="none" stroke="#ffe39a" strokeWidth="1.5" strokeDasharray="4 3" />
            <circle cx="192" cy="56" r="21" fill="rgba(198,160,255,0.18)" stroke="#7cf2c8" strokeWidth="1.8" strokeDasharray="6 3" />
            <text x="98" y="24" textAnchor="middle" fill="#ffe39a" fontSize="10.5">血低则同化</text>
            <text x="196" y="24" textAnchor="middle" fill="#e6d4ff" fontSize="11" fontWeight="600">锁最低血敌</text>
          </>
        )}

        {/* 自身节点 */}
        {!(char.id === 'wukong' && altMode) && (
          <circle cx="44" cy="56" r="8.5" fill={accent} stroke="#f5f7fa" strokeWidth="1.8" />
        )}
      </svg>

      <div className="text-xs text-[#c7c3ba] leading-relaxed space-y-1">
        {char.id === 'wukong' && (
          <>
            <div className="text-[#f3efe6] font-semibold">站位与节奏要点</div>
            <p>2 格中近距可隔着前排至高王座安全输出，每 8 次普攻释放一次「定海重砸」。</p>
            <p className="text-[#e8c67e]">升至 3★ 后阵亡化为 3 只小悟空继续缠斗。</p>
          </>
        )}
        {char.id === 'throne' && (
          <>
            <div className="text-[#f3efe6] font-semibold">双态交替要点</div>
            <p>无蓝条、攻速恒定 0.50、移速 1.0；严格按「1格拳击 → 3格炮击」交替出手。</p>
            <p className="text-[#b8d0eb]">所有额外攻速转化为拳击附加伤害，法强转化为炮击伤害。</p>
          </>
        )}
        {char.id === 'izanagi' && (
          <>
            <div className="text-[#f3efe6] font-semibold">邻格协同要点</div>
            <p>部署在前排身后相邻 1 格内（含斜向），满蓝时可同时净化并治疗自身与该友军。</p>
            <p className="text-[#7ef2d4]">神潮对目标及周围 1 格敌军造成范围魔法伤害。</p>
          </>
        )}
        {char.id === 'yutu' && (
          <>
            <div className="text-[#f3efe6] font-semibold">双形态切换要点</div>
            <p>常态置入后排（4 格）安全抛掷胡萝卜蓄满 150 法力；满蓝后跃向最近敌军挥出怒拳。</p>
            <p className="text-[#ff9c8a]">怒气期间全基础数值翻倍强化，结束后自动后跳约 4 格脱战。</p>
          </>
        )}
        {char.id === 'pangu' && (
          <>
            <div className="text-[#f3efe6] font-semibold">切后排与霸体要点</div>
            <p>顶在前排承伤加速受击回蓝，满蓝后清空负面并开启免控霸体（可免疫同化控制）。</p>
            <p className="text-[#8ff2dc]">开天斩波无视距离直接劈向最远敌军，专克后排脆皮输出。</p>
          </>
        )}
        {char.id === 'tianshi' && (
          <>
            <div className="text-[#f3efe6] font-semibold">成长与同化要点</div>
            <p>尽早上阵参战叠加「万分日进」（每轮 +2.5% 血/攻，满 10 层 +25%），提升同化斩杀线。</p>
            <p className="text-[#d9c2ff]">配合前排或伊邪那岐保护自身高血量，读条结束即可将残血强敌化为己方分身。</p>
          </>
        )}
      </div>
    </div>
  );
};

/** 实时招式特效演示小画布 */
const LiveShowcaseCanvas: React.FC<{
  char: CharacterDef;
  star: StarLevel;
}> = ({ char, star }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const engineRef = useRef<CombatEngine | null>(null);
  const rendererRef = useRef<ArenaRenderer | null>(null);
  const [activeAction, setActiveAction] = useState<'attack' | 'skill' | 'alt'>('skill');

  useEffect(() => {
    if (!rendererRef.current) rendererRef.current = new ArenaRenderer();
    const eng = new CombatEngine();
    engineRef.current = eng;
    eng.setupShowcase(char.id, star, 'skill');
    setActiveAction('skill');

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (engineRef.current) {
        engineRef.current.step(dt);
        // 仅对标记为不死木桩的目标自动回血（不影响天师同化演示里的低血敌军）
        for (const u of engineRef.current.units) {
          if (u.isShowcaseDummy && u.hp < 4500) {
            u.hp = 9999;
            u.displayHp = 9999;
          }
        }
      }
      const cv = canvasRef.current;
      if (cv && rendererRef.current && engineRef.current) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const w = cv.clientWidth;
        const h = cv.clientHeight;
        if (w > 0 && h > 0) {
          if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
            cv.width = Math.round(w * dpr);
            cv.height = Math.round(h * dpr);
          }
          const ctx = cv.getContext('2d');
          if (ctx) {
            ctx.save();
            ctx.scale(dpr, dpr);
            rendererRef.current.renderShowcase(ctx, w, h, now / 1000, engineRef.current);
            ctx.restore();
          }
        }
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [char.id, star]);

  const trigger = (mode: 'attack' | 'skill' | 'alt') => {
    sfx.unlock();
    setActiveAction(mode);
    engineRef.current?.setupShowcase(char.id, star, mode);
  };

  const buttons: Array<{ key: 'attack' | 'skill' | 'alt'; label: string }> =
    char.id === 'wukong'
      ? [
          { key: 'attack', label: '普攻 · 金箍横扫' },
          { key: 'skill', label: '主动 · 定海重砸' },
          { key: 'alt', label: '3★ · 毫毛分身' },
        ]
      : char.id === 'throne'
        ? [
            { key: 'attack', label: '拳击态 · 1格' },
            { key: 'skill', label: '炮击态 · 3格' },
          ]
        : char.id === 'izanagi'
          ? [
              { key: 'attack', label: '普攻 · 玉刃水波' },
              { key: 'skill', label: '主动 · 禊祓潮汐' },
            ]
          : char.id === 'pangu'
            ? [
                { key: 'attack', label: '普攻 · 开天斧劈' },
                { key: 'skill', label: '主动 · 开天遥斩' },
              ]
            : char.id === 'tianshi'
              ? [
                  { key: 'attack', label: '普攻 · 剑印符箓' },
                  { key: 'skill', label: '主动 · 同化印记' },
                ]
              : [
                  { key: 'attack', label: '常态 · 投掷胡萝卜' },
                  { key: 'skill', label: '狂暴 · 怒拳与后跳' },
                ];

  return (
    <div className="rounded-lg overflow-hidden border border-white/15 bg-[#101319]">
      <div className="relative h-[152px] w-full">
        <canvas ref={canvasRef} className="w-full h-full block" />
        <div className="absolute top-2 left-2.5 px-2 py-0.5 rounded bg-black/70 border border-white/15 text-xs text-[#d6d2c9]">
          实时引擎演武 · {star}★
        </div>
        <div className="absolute bottom-2 left-2.5 right-2.5 flex items-center gap-1.5 flex-wrap">
          {buttons.map((b) => (
            <button
              key={b.key}
              type="button"
              onClick={() => trigger(b.key)}
              className={`px-2.5 py-1 rounded text-xs font-semibold border transition-colors cursor-pointer ${
                activeAction === b.key
                  ? 'bg-[#d9b262]/25 border-[#e8c67e] text-[#fff3d1]'
                  : 'bg-[#14171e]/88 border-white/20 text-[#d0ccc4] hover:border-white/40 hover:text-white'
              }`}
            >
              {b.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

export const CardPreviewModal: React.FC<CardPreviewModalProps> = ({
  open,
  initialCharId,
  initialStar = 1,
  onClose,
}) => {
  const [selectedId, setSelectedId] = useState<string | null>(initialCharId);
  const [star, setStar] = useState<StarLevel>(initialStar);
  const [altMode, setAltMode] = useState(false);
  const [costFilter, setCostFilter] = useState<CostTier | 'all'>('all');
  const [search, setSearch] = useState('');
  const [subTab, setSubTab] = useState<'diagram' | 'showcase'>('showcase');

  useEffect(() => {
    if (open) {
      setSelectedId(initialCharId);
      setStar(initialStar);
      setAltMode(false);
    }
  }, [open, initialCharId, initialStar]);

  useEffect(() => {
    setAltMode(false);
  }, [selectedId]);

  const filteredChars = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CHARACTERS.filter((c) => {
      if (costFilter !== 'all' && c.cost !== costFilter) return false;
      if (!q) return true;
      return (
        c.name.toLowerCase().includes(q) ||
        c.origin.toLowerCase().includes(q) ||
        c.tier.toLowerCase().includes(q) ||
        (c.skillName?.toLowerCase().includes(q) ?? false)
      );
    });
  }, [costFilter, search]);

  const costCounts = useMemo(() => {
    const map = new Map<CostTier, number>();
    for (const c of CHARACTERS) {
      map.set(c.cost, (map.get(c.cost) ?? 0) + 1);
    }
    return map;
  }, []);

  if (!open) return null;

  const selectedChar = selectedId ? CHARACTER_MAP.get(selectedId) ?? null : null;

  const navigateChar = (dir: -1 | 1) => {
    if (!selectedChar) return;
    const list = CHARACTERS;
    const idx = list.findIndex((c) => c.id === selectedChar.id);
    const next = list[(idx + dir + list.length) % list.length];
    sfx.playClick();
    setSelectedId(next.id);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/78 backdrop-blur-[4px] p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="plate-obsidian relative w-full max-w-[1180px] max-h-[93vh] flex flex-col !border-[#d9b872]/50 shadow-[0_32px_90px_rgba(0,0,0,0.88)] overflow-hidden">
        <CornerBrackets tone="gold" size={11} inset={0} />
        {/* 顶部栏 */}
        <div className="flex items-center justify-between px-5 py-3 bg-[#101319] border-b border-[#c9b282]/25 shrink-0">
          <div className="flex items-center gap-3">
            {selectedChar ? (
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setSelectedId(null);
                }}
                className="px-3 py-1 rounded-md text-xs font-semibold bg-white/8 hover:bg-white/14 border border-white/15 text-[#e6e2d8] transition-colors cursor-pointer"
              >
                ← 全卡图鉴（41）
              </button>
            ) : (
              <div className="flex items-center gap-2.5">
                <span className="font-serif-display text-lg font-bold text-[#f4efe4] tracking-wide">
                  万界牌库 · 卡牌典藏预览
                </span>
                <span className="px-2 py-0.5 rounded text-xs bg-[#c6cfd9]/15 border border-[#c6cfd9]/40 text-[#dce3ec]">
                  共 41 位 · 现役实装 6 位（1费×4 · 2费×2）
                </span>
              </div>
            )}

            {selectedChar && (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => navigateChar(-1)}
                  className="px-2.5 py-1 rounded text-xs bg-white/5 hover:bg-white/12 border border-white/12 text-[#d0ccc3] cursor-pointer"
                  title="上一张"
                >
                  ‹ 上一张
                </button>
                <button
                  type="button"
                  onClick={() => navigateChar(1)}
                  className="px-2.5 py-1 rounded text-xs bg-white/5 hover:bg-white/12 border border-white/12 text-[#d0ccc3] cursor-pointer"
                  title="下一张"
                >
                  下一张 ›
                </button>
              </div>
            )}
          </div>

          {/* 右侧星级切换 + 关闭 */}
          <div className="flex items-center gap-3">
            <div className="flex items-center bg-[#0d1015] border border-white/12 rounded-md p-0.5">
              {([1, 2, 3] as StarLevel[]).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => {
                    sfx.playClick();
                    setStar(st);
                  }}
                  className={`px-2.5 py-1 rounded text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                    star === st
                      ? 'bg-[#c9a45c]/25 text-[#fff2d1] border border-[#d9b262]/60'
                      : 'text-[#a8a49c] hover:text-[#ebe7de] border border-transparent'
                  }`}
                >
                  <span>{st}★</span>
                  <span className="text-[12px] opacity-75">
                    {st === 1 ? '1.0×' : st === 2 ? '1.8×' : '3.24×'}
                  </span>
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-md bg-white/6 hover:bg-white/15 border border-white/15 text-[#e4e0d8] flex items-center justify-center cursor-pointer"
              aria-label="关闭预览"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                <line x1="2.5" y1="2.5" x2="11.5" y2="11.5" />
                <line x1="11.5" y1="2.5" x2="2.5" y2="11.5" />
              </svg>
            </button>
          </div>
        </div>

        {/* 主体内容 */}
        {selectedChar ? (
          <CardDetailView
            char={selectedChar}
            star={star}
            altMode={altMode}
            setAltMode={setAltMode}
            subTab={subTab}
            setSubTab={setSubTab}
          />
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-5 custom-scroll">
            {/* 费用筛选与搜索 */}
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setCostFilter('all')}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                    costFilter === 'all'
                      ? 'bg-[#c9a45c]/25 border-[#e2be70] text-[#fff2d1]'
                      : 'bg-white/5 border-white/12 text-[#bdb9b0] hover:text-white'
                  }`}
                >
                  全部 ({CHARACTERS.length})
                </button>
                {ALL_COSTS.map((c) => {
                  const pal = COST_FRAME_PALETTE[c];
                  const active = costFilter === c;
                  return (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setCostFilter(c)}
                      style={
                        active
                          ? { borderColor: pal.rimLight, color: pal.rimLight, backgroundColor: `${pal.rimDark}55` }
                          : undefined
                      }
                      className={`px-2.5 py-1.5 rounded-md text-xs font-semibold border transition-colors cursor-pointer ${
                        active
                          ? ''
                          : 'bg-white/5 border-white/12 text-[#bdb9b0] hover:border-white/30 hover:text-white'
                      }`}
                    >
                      {c}费 ({costCounts.get(c) ?? 0})
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="搜索角色、出处、位格或技能..."
                className="w-60 px-3 py-1.5 rounded-md bg-[#0f1218] border border-white/15 text-xs text-[#f0ece3] placeholder-[#7f7c75] focus:outline-none focus:border-[#d9b262]"
              />
            </div>

            {/* 1费已完善区与 2~10 费保留档案区分组展示 */}
            {(() => {
              const completeList = filteredChars.filter((c) => c.status === 'complete');
              const archiveList = filteredChars.filter((c) => c.status !== 'complete');
              if (filteredChars.length === 0) {
                return (
                  <div className="py-16 text-center text-sm text-[#9c988f]">
                    未找到符合条件的卡牌
                  </div>
                );
              }
              return (
                <>
                  {completeList.length > 0 && (
                    <section>
                      <div className="flex items-center gap-2.5 mb-3">
                        <span className="w-2 h-2 rounded-full bg-[#dce4ee]" />
                        <h3 className="font-serif-display text-sm font-bold text-[#eef2f7] tracking-wide">
                          现役 · 已完全实装（1费四将 + 2费盘古 / 天师，当前商店与战场开放）
                        </h3>
                        <span className="flex-1 h-px bg-gradient-to-r from-[#c6cfd9]/40 to-transparent" />
                      </div>
                      <div className="grid grid-cols-6 gap-3">
                        {completeList.map((c) => (
                          <div key={c.id} className="group transition-transform duration-200 hover:-translate-y-1">
                            <CardArtFrame
                              char={c}
                              star={star}
                              size="grid"
                              onClick={() => {
                                sfx.playCardPickup();
                                setSelectedId(c.id);
                              }}
                            />
                            <div className="mt-1.5 flex items-center justify-between text-xs text-[#b8b4ab] px-1">
                              <span>{c.cardTheme?.roleTag}</span>
                              <span className="text-[#dce4ee] group-hover:text-[#ffe39c] transition-colors">
                                详情 ›
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </section>
                  )}

                  {archiveList.length > 0 && (
                    <section className={completeList.length > 0 ? 'pt-3 border-t border-white/10' : ''}>
                      <div className="flex items-center gap-2.5 mb-3">
                        <span className="w-2 h-2 rounded-full bg-[#c9a45c]/75" />
                        <h3 className="font-serif-display text-sm font-bold text-[#dcd6c8] tracking-wide">
                          二费～十费 · 半成品保留档案（完整保留原始数值与技能，暂不进入当前战场）
                        </h3>
                        <span className="flex-1 h-px bg-gradient-to-r from-[#c9a45c]/35 to-transparent" />
                      </div>
                      <div className="grid grid-cols-5 gap-4">
                        {archiveList.map((c) => (
                          <div key={c.id} className="transition-transform duration-200 hover:-translate-y-1">
                            <CardArtFrame
                              char={c}
                              star={star}
                              size="grid"
                              onClick={() => {
                                sfx.playClick();
                                setSelectedId(c.id);
                              }}
                            />
                          </div>
                        ))}
                      </div>
                    </section>
                  )}
                </>
              );
            })()}
          </div>
        )}
      </div>
    </div>
  );
};

const CardDetailView: React.FC<{
  char: CharacterDef;
  star: StarLevel;
  altMode: boolean;
  setAltMode: (v: boolean) => void;
  subTab: 'diagram' | 'showcase';
  setSubTab: (t: 'diagram' | 'showcase') => void;
}> = ({ char, star, altMode, setAltMode, subTab, setSubTab }) => {
  const palette = COST_FRAME_PALETTE[char.cost];
  const isComplete = char.status === 'complete' && !!char.cardTheme;
  const isWukongClone = char.id === 'wukong' && altMode;
  const isYutuRage = char.id === 'yutu' && altMode;
  const isThroneCannon = char.id === 'throne' && altMode;
  const isTianshiMax = char.id === 'tianshi' && altMode;

  const base = isWukongClone ? WUKONG_CLONE_STATS : scaleStats(char.stats1, star);
  const rageMult = isYutuRage ? (char.skillTiers?.[star]?.rageMult ?? 1) : 1;
  const growthMult = isTianshiMax ? 1.25 : 1;

  const hp = isYutuRage
    ? Math.round(base.hp * rageMult)
    : isTianshiMax
      ? Math.round(base.hp * growthMult)
      : base.hp;
  const atk = isYutuRage
    ? Math.round(base.atk * rageMult)
    : isTianshiMax
      ? Math.round(base.atk * growthMult)
      : base.atk;
  const armor = isYutuRage ? Math.round(base.armor * rageMult) : base.armor;
  const mr = isYutuRage ? Math.round(base.mr * rageMult) : base.mr;
  const asVal = isYutuRage ? +(base.as * rageMult).toFixed(2) : base.as;
  const msVal = isYutuRage ? +(base.ms * rageMult).toFixed(2) : base.ms;
  const rangeText =
    char.id === 'throne'
      ? isThroneCannon
        ? '3 格（炮）'
        : '1 格（拳）'
      : isYutuRage
        ? '1 格（近战）'
        : `${base.range} 格`;
  const manaText =
    char.id === 'throne' || isWukongClone
      ? '无蓝条'
      : isYutuRage
        ? `怒气 ${char.skillTiers?.[star]?.rageSec ?? 3} 秒`
        : `0 / ${base.mana}`;

  const weapon = char.weaponId ? WEAPON_MAP.get(char.weaponId) : null;

  const toggleLabels: [string, string] | null =
    char.id === 'wukong'
      ? ['本体 · 孙悟空', '3★ 衍生 · 小悟空']
      : char.id === 'throne'
        ? ['拳击态 · 1格（物理）', '炮击态 · 3格（魔法）']
        : char.id === 'izanagi'
          ? ['神潮伤害（敌周1格）', '禊祓治疗（己周1格）']
          : char.id === 'yutu'
            ? ['常态 · 4格玩偶', `狂暴 · ×${char.skillTiers?.[star]?.rageMult.toFixed(2)}`]
            : char.id === 'tianshi'
              ? ['0层 · 初始面板', '10层 · 满额+25%']
              : null;

  const statsGrid: Array<{
    kind: 'hp' | 'atk' | 'ap' | 'armor' | 'mr' | 'as' | 'ms' | 'mana' | 'range';
    label: string;
    value: string;
    note?: string;
    highlight?: boolean;
  }> = [
    {
      kind: 'hp',
      label: '生命值',
      value: `${hp}`,
      note: isYutuRage ? `常态 ${base.hp}` : isTianshiMax ? `0层 ${base.hp}` : isWukongClone ? '3★本体 1/10' : undefined,
      highlight: isYutuRage || isTianshiMax,
    },
    {
      kind: 'atk',
      label: '攻击力',
      value: char.id === 'throne' ? '0' : `${atk}`,
      note:
        char.id === 'throne'
          ? isThroneCannon
            ? `炮击 ${Math.round(hp * 0.08)}`
            : `拳击 ${Math.round(hp * 0.06)}`
          : isYutuRage
            ? `常态 ${base.atk}`
            : isTianshiMax
              ? `0层 ${base.atk}`
              : undefined,
      highlight: isYutuRage || isTianshiMax || char.id === 'throne',
    },
    { kind: 'ap', label: '法术强度', value: `${base.ap}`, note: '默认 0' },
    { kind: 'armor', label: '护甲', value: `${armor}`, note: `减伤 ${getReductionPct(armor).toFixed(1)}%`, highlight: isYutuRage },
    { kind: 'mr', label: '魔抗', value: `${mr}`, note: `减伤 ${getReductionPct(mr).toFixed(1)}%`, highlight: isYutuRage },
    { kind: 'as', label: '攻击速度', value: `${asVal.toFixed(2)}`, note: char.id === 'throne' ? '恒定不加速' : '次 / 秒', highlight: isYutuRage },
    { kind: 'ms', label: '移动速度', value: isYutuRage ? `${msVal.toFixed(2)}` : `${base.ms.toFixed(1)}`, note: '格 / 秒', highlight: isYutuRage },
    { kind: 'mana', label: '法力值', value: manaText, note: base.mana > 0 && !isYutuRage ? '普攻+10 · 受击回蓝' : undefined, highlight: isYutuRage },
    { kind: 'range', label: '攻击距离', value: rangeText, note: char.rangeNote ? '双态射程' : undefined, highlight: isYutuRage || isThroneCannon },
  ];

  const rightScrollRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    if (rightScrollRef.current) rightScrollRef.current.scrollTop = 0;
  }, [char.id]);

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden">
      {/* 左侧：固定典藏 3D 交互卡牌 + 专属双态切换（永不随右侧滚动裁切） */}
      <div className="w-[336px] shrink-0 p-5 border-r border-white/8 bg-[#13161d]/60 flex flex-col items-center justify-start overflow-y-auto custom-scroll">
        <div className="w-[288px]">
          <CardArtFrame char={char} star={star} size="hero" altMode={altMode} interactive3D />
        </div>

        {toggleLabels && (
          <div className="mt-3.5 w-[288px] grid grid-cols-2 gap-1.5 bg-[#0f1218] p-1 rounded-lg border border-white/12">
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setAltMode(false);
                }}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  !altMode
                    ? 'bg-[#c6cfd9]/22 text-[#f7f4ed] border border-[#dce4ee]/55'
                    : 'text-[#9e9a91] hover:text-[#e2ded5] border border-transparent'
                }`}
              >
                {toggleLabels[0]}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.playClick();
                  setAltMode(true);
                }}
                className={`py-1.5 px-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  altMode
                    ? 'bg-[#d9a443]/25 text-[#fff2d1] border border-[#e6c278]/65'
                    : 'text-[#9e9a91] hover:text-[#e2ded5] border border-transparent'
                }`}
              >
                {toggleLabels[1]}
              </button>
            </div>
          )}

          {isComplete && (
            <div className="mt-3 w-[288px] px-3 py-2 bg-[#0d1016]/90 border border-[#c6cfd9]/28 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div
                  className="w-11 h-11 p-[2px] rounded-[5px] shrink-0 shadow"
                  style={{
                    background: `linear-gradient(140deg, ${palette.rimLight}, ${palette.rimMid}, ${palette.rimDark})`,
                  }}
                >
                  <SquarePortrait
                    artKey={isWukongClone ? 'wukong_clone' : isYutuRage ? 'yutu_rage' : char.id}
                    alt={char.name}
                    className="w-full h-full rounded-[2.5px]"
                  />
                </div>
                <div className="leading-tight">
                  <div className="text-xs font-semibold text-[#eef2f7]">战场方棋视图</div>
                  <div className="text-xs text-[#9b968c] mt-0.5">头部精准裁切 · 独立碰撞</div>
                </div>
              </div>
            </div>
          )}

          <DiamondDivider tone="silver" className="w-[220px] mt-3 mb-1.5 opacity-60" />
          <p className="text-xs text-[#8f8b82] text-center">
            悬停牌面可检视金属光泽与 3D 倾角
          </p>
      </div>

      {/* 右侧：独立滚动的精确九维数值 + 技能原稿 + 实时演武/范围图解 */}
      <div ref={rightScrollRef} className="flex-1 min-w-0 overflow-y-auto px-5 py-3.5 space-y-2.5 custom-scroll">
          {/* 抬头信息 */}
          <div className="border-b border-white/10 pb-3">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span
                style={{
                  borderColor: `${palette.rimLight}88`,
                  color: palette.rimLight,
                  backgroundColor: palette.badgeBg,
                }}
                className="px-2.5 py-0.5 rounded-full text-xs font-semibold border"
              >
                {palette.label}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full text-xs font-medium border ${
                  isComplete
                    ? 'bg-[#255945]/45 border-[#52d9a8]/55 text-[#9ef2d0]'
                    : 'bg-white/6 border-white/15 text-[#c2beb5]'
                }`}
              >
                {isComplete ? '已完全实装 · 战场可用' : char.status === 'skill_ready' ? '技能定稿 · 暂不入场' : '数值档案 · 暂不入场'}
              </span>
              {!isWukongClone && <StarGems star={star} size={13} className="ml-1" />}
            </div>

            <div className="flex items-baseline gap-3 flex-wrap">
              <h2 className="font-serif-display text-3xl font-bold text-[#f7f4ed] tracking-wide">
                {isWukongClone ? '小悟空（毫毛分身）' : char.name}
              </h2>
              <span className="text-sm text-[#c8c3b8]">{char.origin}</span>
            </div>

            <div className="mt-1.5 text-xs text-[#b8b2a6] flex items-center gap-3 flex-wrap">
              <span>
                位格：<TierText text={char.tier} className="text-[#e6d5b2] font-medium" />
              </span>
              {char.rangeNote && <span className="text-[#a5c2de]">· {char.rangeNote}</span>}
            </div>
          </div>

          {/* 九维属性网格 */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold text-[#dcd6c8] tracking-wider">
                九维基础属性（{isWukongClone ? '3★ 本体 1/10' : isYutuRage ? `${star}★ 狂暴态 ×${rageMult.toFixed(2)}` : `${star}★ 面板`}）
              </span>
              <span className="text-xs text-[#8f8b82]">减伤 = 抗性 / (100 + 抗性)</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {statsGrid.map((item) => (
                <div
                  key={item.label}
                  className={`rounded-lg px-2.5 py-1.5 border flex items-center justify-between gap-2 ${
                    item.highlight
                      ? 'bg-[#36241b]/65 border-[#e8a45c]/55'
                      : 'bg-[#11141b] border-white/10'
                  }`}
                >
                  <span className="text-xs text-[#b5b0a6] shrink-0 inline-flex items-center gap-1.5">
                    <IconStat kind={item.kind} size={13} />
                    {item.label}
                  </span>
                  <div className="text-right">
                    <span className="font-num font-bold text-sm text-[#f4f1ea]">{item.value}</span>
                    {item.note && <div className="text-[12px] text-[#9b968c] leading-tight">{item.note}</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* 常驻被动（如天师） */}
          {char.passiveName && char.passiveText && (
            <div className="rounded-lg bg-[#12161e] border border-[#c9a45c]/30 px-3 py-2">
              <div className="text-sm font-serif-display font-bold text-[#f2d38a] mb-0.5">{char.passiveName}</div>
              <p className="text-xs text-[#d6d2c9] leading-snug">{char.passiveText}</p>
            </div>
          )}

          {/* 主动 / 唯一技能 */}
          {char.skillName && char.skillText ? (
            <div className="rounded-lg bg-[#12161e] border border-white/12 p-3 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <div className="text-sm font-serif-display font-bold text-[#f5f1e8]">{char.skillName}</div>
                {isComplete && (
                  <span className="text-xs text-[#b9c6d6]">{char.cardTheme?.resourceLabel}</span>
                )}
              </div>
              <p className="text-xs text-[#d6d2c9] leading-relaxed">{char.skillText}</p>

              {char.skillTierLines && (
                <div className="grid grid-cols-1 gap-1.5 pt-1">
                  {([1, 2, 3] as StarLevel[]).map((st) => (
                    <div
                      key={st}
                      className={`px-3 py-1.5 rounded text-xs flex items-center gap-2.5 border ${
                        star === st
                          ? 'bg-[#c9a45c]/18 border-[#e2be70]/65 text-[#fff4d6] font-semibold'
                          : 'bg-black/25 border-white/8 text-[#a6a29a]'
                      }`}
                    >
                      <span className="w-8 shrink-0 font-num">{st}★</span>
                      <span>{char.skillTierLines![st - 1]}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-lg bg-[#12161e] border border-dashed border-white/15 p-4 text-xs text-[#9f9b92]">
              该高费角色当前处于「数值档案」阶段，已完整保留原始九维属性与位格定级，专属技能与立绘待后续版本补完。
            </div>
          )}

          {/* 3★ 解锁被动（孙悟空） */}
          {char.passive3Name && char.passive3Text && (
            <div
              className={`rounded-lg p-3.5 border ${
                star === 3
                  ? 'bg-[#292011]/75 border-[#f2c15a]/70'
                  : 'bg-[#12161e] border-white/12'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-serif-display font-bold text-[#ffe08e]">{char.passive3Name}</span>
                <span className="text-xs text-[#d6b972]">{star === 3 ? '当前已激活' : '升至 3★ 解锁'}</span>
              </div>
              <p className="text-xs text-[#d8d3c8] leading-relaxed">{char.passive3Text}</p>
            </div>
          )}

          {/* 1 费卡专属：实时演武画布 / 射程图解切换 */}
          {isComplete && (
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSubTab('showcase')}
                  className={`px-3 py-1 rounded text-xs font-semibold border cursor-pointer ${
                    subTab === 'showcase'
                      ? 'bg-[#dce4ee]/18 border-[#dce4ee]/60 text-[#f5f7fa]'
                      : 'bg-transparent border-white/12 text-[#9e9a91] hover:text-white'
                  }`}
                >
                  实时招式特效演武
                </button>
                <button
                  type="button"
                  onClick={() => setSubTab('diagram')}
                  className={`px-3 py-1 rounded text-xs font-semibold border cursor-pointer ${
                    subTab === 'diagram'
                      ? 'bg-[#dce4ee]/18 border-[#dce4ee]/60 text-[#f5f7fa]'
                      : 'bg-transparent border-white/12 text-[#9e9a91] hover:text-white'
                  }`}
                >
                  射程与机制图解
                </button>
              </div>
              {subTab === 'showcase' ? (
                <LiveShowcaseCanvas char={char} star={star} />
              ) : (
                <SkillRangeDiagram char={char} altMode={altMode} />
              )}
            </div>
          )}

          {/* 剥离器物归档附注（不涉装备系统） */}
          {weapon && (
            <div className="text-xs text-[#8f8b82] pt-0.5">
              档案备注 · 原典剥离器物：{weapon.name}（{weapon.note}；装备系统暂未开放）
            </div>
          )}
      </div>
    </div>
  );
};
